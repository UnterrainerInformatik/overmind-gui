# kiosk-heat-pump-floorplan Specification

## Purpose

Shows the Viessmann heat pump with its ventilation unit on the "Fenster / Klima"
kiosk plan, next to the air conditioners: its state on a card, its heating
settings in a dialog, and the write brake that stops a faulty automation, with a
way to release it.

## Requirements

### Requirement: Heat pump on the "Fenster / Klima" plan

The "Fenster / Klima" kiosk floor plan SHALL show every enabled Viessmann heat pump appliance (class `ViessmannAppliance`) that has a plan position (`iconPos`) as a card at that position. A heat pump without a plan position SHALL NOT be drawn and SHALL NOT cause an error. The card SHALL NOT fill a room polygon.

#### Scenario: Heat pump with a position
- **WHEN** the plan loads and appliance 178 is enabled with `iconPos` "x,y"
- **THEN** a heat pump card SHALL appear at x,y

#### Scenario: Heat pump without a position
- **WHEN** the heat pump has no `iconPos`
- **THEN** no card SHALL be drawn and the rest of the plan SHALL work as before

### Requirement: Heat pump card content

The card SHALL show a heat pump icon, the operating program (heating + hot water, or hot water only), the room temperature with one decimal and the room set temperature, and the ventilation level (0–4) when the state carries it. While the write brake is engaged the card SHALL be shown in the plan's error style with a lock symbol. While the bridge reports its last cycle as failed, or the appliance is offline by the appliance-offline-threshold rule (by default `lastTimeOnline` older than the 2-minute threshold for mains-powered devices; `offlineAfterSeconds` overrides it, `0` meaning never offline), the card SHALL be shown in the error style. A card in the error style SHALL name its reason: the lock symbol for the brake, "Brücke gestört" for the bridge, "offline seit" with the time of the last heartbeat for an offline appliance. A value missing from the state SHALL be shown as "–" and SHALL NOT throw.

#### Scenario: Normal operation
- **WHEN** the state shows `operatingProgram` "heating", `tempInsideCurrent` 24.6, `tempInsideTargetNormal` 24 and `ventilationLevel` 2
- **THEN** the card SHALL show heating, "24,6 → 24,0 °C" and level 2

#### Scenario: Brake engaged
- **WHEN** the state shows `writeBrake.engaged` true
- **THEN** the card SHALL be shown in the error style with a lock symbol

#### Scenario: Heartbeat missed
- **WHEN** the heat pump has no `offlineAfterSeconds` and its `lastTimeOnline` is 3 minutes old
- **THEN** the card SHALL be shown in the error style and SHALL say since when it is offline

#### Scenario: Own offline threshold
- **WHEN** the heat pump has `offlineAfterSeconds` 900 and its `lastTimeOnline` is 3 minutes old
- **THEN** the card SHALL NOT be shown in the error style for staleness

#### Scenario: Bridge failure
- **WHEN** the state shows `bridgeOk` false
- **THEN** the card SHALL be shown in the error style and SHALL name the bridge as the reason

### Requirement: Heat pump dialog controls

Tapping the card SHALL open a detail dialog with these controls, each sending one command through `/execute` to the actor `heatPump` of the appliance:

| Control | Command | Values |
|---|---|---|
| operating program | `operatingProgram` | `heating` (heating + hot water), `hotWater` (hot water only) |
| room set temperature | `roomTemperature` | whole °C from 18 to 26, in steps of 1 |
| ventilation program | `ventilationProgram` | `basic`, `automatic`, `boost`, `quiet` |
| ventilation set temperature | `ventilationTemperature` | whole °C from 10 to 30, in steps of 1 |
| one-time hot water | `hotWaterOnce` | start (`true`), stop (`false`) |

The dialog SHALL NOT offer any other value (no "off", no manual operation). A control whose value the state shows SHALL show the current value; a value just sent SHALL be shown as pending until the state reports it or 90 seconds pass, after which the control SHALL show the state's value again. A command that `/execute` reports as failed SHALL show an error message. The room set temperature control SHALL be hidden while the state has no `tempInsideTargetNormal`.

#### Scenario: Switch to hot water only
- **WHEN** the user selects "nur Warmwasser"
- **THEN** the dialog SHALL execute `operatingProgram` with `hotWater` once
- **AND** SHALL show the selection as pending until the state shows `operatingProgram` "hotWater"

#### Scenario: Boost
- **WHEN** the user selects Boost
- **THEN** the dialog SHALL execute `ventilationProgram` with `boost`

#### Scenario: Room set temperature at its limit
- **GIVEN** the shown room set temperature is 26
- **WHEN** the user looks at the plus button
- **THEN** it SHALL be disabled

#### Scenario: Command refused
- **WHEN** `/execute` answers with an error
- **THEN** the dialog SHALL show an error message and the control SHALL show the state's value

### Requirement: Heat pump dialog information

The dialog SHALL show read-only: the effective ventilation program and level with the supply air flow, whether the compressor runs, the hot water temperature, whether one-time hot water is active, the bridge health, and the last command result (setting, stage, success and reason). While the state shows `manualOperation` true, the dialog SHALL show a warning that the heat pump runs in manual operation (unregulated, time programs off) and must be ended at the control panel.

#### Scenario: Manual operation
- **WHEN** the state shows `manualOperation` true
- **THEN** the dialog SHALL show the manual-operation warning

#### Scenario: Refused write shown
- **WHEN** `lastCommandResult` shows `ok` false with a reason
- **THEN** the dialog SHALL show the setting, the stage and the reason

### Requirement: Write brake banner and release

While the state shows `writeBrake.engaged` true, the dialog SHALL show at the top an error banner saying that remote changes are locked because a setting was written too often (naming the setting and the time), and a button "Sperre lösen". The button SHALL ask for confirmation and then execute `releaseBrake` on the actor `heatPump`. While the brake is engaged the other controls SHALL be disabled. The banner SHALL disappear when the state shows the brake released.

#### Scenario: Release
- **GIVEN** the brake is engaged
- **WHEN** the user taps "Sperre lösen" and confirms
- **THEN** the dialog SHALL execute `releaseBrake` once
- **AND** the banner SHALL disappear once the state shows `writeBrake.engaged` false

#### Scenario: Release cancelled
- **WHEN** the user taps "Sperre lösen" and cancels the confirmation
- **THEN** no command SHALL be executed
