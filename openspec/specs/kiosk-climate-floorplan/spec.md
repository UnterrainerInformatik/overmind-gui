# kiosk-climate-floorplan Specification

## Purpose

Shows the house's air conditioners (Daikin units with a Faikout module, appliance type `CLIMATE`) on the "Fenster / Klima" kiosk floor plan at their real position, and lets the user switch them on or off and change the set temperature, mode and fan from there.

## Requirements

### Requirement: Climate units on the "Fenster / Klima" plan

The "Fenster / Klima" kiosk floor plan SHALL show every enabled climate appliance (Faikout class, type `CLIMATE`) that has a plan position (`iconPos`) as a card at that position, next to the existing window contacts and HT sensors. A climate appliance without a plan position SHALL NOT be drawn and SHALL NOT cause an error. A climate unit SHALL NOT fill a room polygon of its own; the room keeps the colour of its temperature sensor.

#### Scenario: Unit with a position
- **WHEN** the "Fenster / Klima" plan loads and KlimaStefan is enabled with `iconPos` "x,y"
- **THEN** a climate card SHALL appear at x,y (scaled like the other plan icons)

#### Scenario: Unit without a position
- **WHEN** a climate appliance has no `iconPos`
- **THEN** no card SHALL be drawn for it and the rest of the plan SHALL work as before

### Requirement: Climate card content

The card SHALL show an air-conditioner icon, whether the unit is on or off, and the set temperature with one decimal (e.g. "22,0 °C"). While on, the card SHALL show the mode by icon and colour: heat warm, cool cold, auto/dry/fan neutral. While off, the card SHALL be shown in a muted colour and still show the set temperature. The card SHALL NOT show the outside temperature.

#### Scenario: Unit on in cooling mode
- **WHEN** the state shows `power` true, `mode` "cool", `setTemperature` 22.0
- **THEN** the card SHALL show the cool style and "22,0 °C"

#### Scenario: Unit off
- **WHEN** the state shows `power` false and `setTemperature` 21.5
- **THEN** the card SHALL show the off style and "21,5 °C"

#### Scenario: Value not yet known
- **WHEN** `setTemperature` is missing from the state
- **THEN** the card SHALL show "–" instead of a number and SHALL NOT throw

### Requirement: Offline climate unit

A climate unit SHALL be shown in the plan's existing error style when its `lastTimeOnline` is older than the staleness threshold for mains-powered devices, or when its state reports `online` false (module down or S21 link lost). Tapping an offline unit SHALL still open the detail dialog, which SHALL say that the unit is offline and SHALL disable its controls.

#### Scenario: S21 link lost
- **WHEN** the state reports `online` false
- **THEN** the unit SHALL be drawn in the error style

#### Scenario: Unit back online
- **WHEN** the state then reports `online` true with a fresh `lastTimeOnline`
- **THEN** the card SHALL be drawn normally again without a reload

### Requirement: Climate detail dialog

Tapping a climate card SHALL open a detail dialog titled with the appliance name, showing:
- an on/off control
- the set temperature with − and + buttons
- a mode choice (heat, cool, auto, fan, dry)
- a fan choice (auto, quiet, 1–5)
- read-only: the room temperature, the humidity, and a "compressor running" hint that is visible only while `compressorFrequency` is greater than 0

The dialog SHALL show the current device state and SHALL follow live state changes while it is open.

#### Scenario: Open dialog
- **WHEN** the user taps the KlimaStefan card
- **THEN** a dialog titled with its name SHALL open and show its power, set temperature, mode, fan, room temperature and humidity

#### Scenario: Compressor hint
- **WHEN** the state shows `compressorFrequency` 34
- **THEN** the dialog SHALL show the "compressor running" hint
- **AND** with `compressorFrequency` 0 the hint SHALL be hidden

### Requirement: Climate commands

The dialog SHALL send each change as a command to the appliance's `climate` actor:
- on/off as `on` / `off`
- the set temperature as `temperature` with a number in 0.5 °C steps
- the mode as `mode` with `heat`/`cool`/`auto`/`fan`/`dry`
- the fan as `fan` with `auto`/`quiet`/`1`–`5`

The set temperature SHALL be kept within 10–32 °C: the − button SHALL be disabled at 10 and the + button at 32. Several quick −/+ taps SHALL be combined into one `temperature` command with the final value.

#### Scenario: Raise set temperature
- **GIVEN** the set temperature is 22.0
- **WHEN** the user taps + twice in quick succession
- **THEN** one `temperature` command with 23.0 SHALL be sent

#### Scenario: Lower limit
- **WHEN** the set temperature is 10.0
- **THEN** the − button SHALL be disabled

#### Scenario: Switch mode
- **WHEN** the user picks "heat"
- **THEN** a `mode` command with "heat" SHALL be sent to actor `climate`

#### Scenario: Command fails
- **WHEN** the `/execute` call fails
- **THEN** the dialog SHALL show the value the device last reported, not the requested one, and SHALL show an error hint

### Requirement: Device-confirmed state

The plan card and the dialog SHALL show what the device reports, not what was requested. While a requested value has not yet been confirmed, the dialog MAY show it as pending. The confirmed value SHALL replace it once the device reports it over SSE, which can take several seconds (a mode change takes up to about 7 s).

#### Scenario: Confirmation arrives
- **WHEN** the user switches the unit on and the device reports `power` true 2 s later
- **THEN** the card and the dialog SHALL show "on" from that report

### Requirement: Live updates of climate state

The floor plan SHALL receive these state values of climate appliances live, without a page reload: `power`, `mode`, `fan`, `setTemperature`, `roomTemperature`, `humidity`, `compressorFrequency`, `online` and `lastTimeOnline`. A change of the set temperature by 0.5 °C SHALL reach the plan.

#### Scenario: Set point changed at the remote control
- **WHEN** someone changes the set point from 22.0 to 22.5 with the Daikin remote
- **THEN** the plan card SHALL show "22,5 °C" without a reload
