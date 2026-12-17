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

The card SHALL show an air-conditioner icon, whether the unit is on or off, and the room temperature measured by the unit with one decimal (e.g. "23,0 °C") as its main value. While the unit is on, the card SHALL also show the set temperature with one decimal, in smaller type and after an arrow that points from the room temperature to the set temperature (e.g. "23,0 → 25,0 °C"). While the unit is off, the card SHALL NOT show the set temperature. While the unit is on in mode "heat" and the room temperature is at or above the set temperature, or on in mode "cool" and the room temperature is at or below the set temperature, the card SHALL NOT show the set temperature or the arrow either; mode icon and colour stay. While on, the card SHALL show the mode by icon and colour: heat warm, cool cold, auto/dry/fan neutral. While off, the card SHALL be shown in a muted colour. The card SHALL NOT show the outside temperature.

#### Scenario: Unit on in cooling mode
- **WHEN** the state shows `power` true, `mode` "cool", `roomTemperature` 24.5 and `setTemperature` 22.0
- **THEN** the card SHALL show the cool style, "24,5" as its main value and "22,0" smaller after an arrow

#### Scenario: Unit off
- **WHEN** the state shows `power` false, `roomTemperature` 23.0 and `setTemperature` 25.0
- **THEN** the card SHALL show the off style and "23,0 °C"
- **AND** SHALL show neither "25,0" nor an arrow

#### Scenario: Heating with the room already warmer than the set point
- **WHEN** the state shows `power` true, `mode` "heat", `roomTemperature` 23.0 and `setTemperature` 22.0
- **THEN** the card SHALL show the heat style and "23,0 °C"
- **AND** SHALL show neither "22,0" nor an arrow

#### Scenario: Cooling with the room already colder than the set point
- **WHEN** the state shows `power` true, `mode` "cool", `roomTemperature` 23.0 and `setTemperature` 24.5
- **THEN** the card SHALL show the cool style and "23,0 °C"
- **AND** SHALL show neither "24,5" nor an arrow

#### Scenario: Room temperature equal to the set point
- **WHEN** the unit is on in mode "heat" or "cool" and `roomTemperature` equals `setTemperature`
- **THEN** the card SHALL show the room temperature only, with neither the set temperature nor an arrow

#### Scenario: Value not yet known
- **WHEN** `roomTemperature` is missing from the state
- **THEN** the card SHALL show "–" as its main value, SHALL NOT show the set temperature in its place, and SHALL NOT throw

#### Scenario: Set temperature not yet known
- **WHEN** the unit is on and `setTemperature` is missing from the state
- **THEN** the card SHALL show the room temperature without an arrow and SHALL NOT throw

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
- two switches, "swing vertically" and "swing horizontally", each on exactly when the device reports `swingV` / `swingH` as true
- read-only: the room temperature, the humidity, and a "compressor running" hint that is visible only while `compressorFrequency` is greater than 0

The dialog SHALL show the current device state and SHALL follow live state changes while it is open.

#### Scenario: Open dialog
- **WHEN** the user taps the KlimaStefan card
- **THEN** a dialog titled with its name SHALL open and show its power, set temperature, mode, fan, both swing switches, room temperature and humidity

#### Scenario: Compressor hint
- **WHEN** the state shows `compressorFrequency` 34
- **THEN** the dialog SHALL show the "compressor running" hint
- **AND** with `compressorFrequency` 0 the hint SHALL be hidden

#### Scenario: Swing changed at the remote control
- **GIVEN** the dialog is open and both swing switches are off
- **WHEN** someone switches on vertical swing with the Daikin remote and the device reports `swingV` true
- **THEN** the "swing vertically" switch SHALL turn on without reopening the dialog
- **AND** the "swing horizontally" switch SHALL stay off

#### Scenario: Swing not reported yet
- **WHEN** the state has no `swingV` value
- **THEN** the "swing vertically" switch SHALL be shown off

#### Scenario: Unit offline
- **WHEN** the unit is offline
- **THEN** both swing switches SHALL be disabled

### Requirement: Climate commands

The dialog SHALL send each change as a command to the appliance's `climate` actor:
- on/off as `on` / `off`
- the set temperature as `temperature` with a number in 0.5 °C steps
- the mode as `mode` with `heat`/`cool`/`auto`/`fan`/`dry`
- the fan as `fan` with `auto`/`quiet`/`1`–`5`
- vertical swing as `swingV` with a boolean
- horizontal swing as `swingH` with a boolean

The set temperature SHALL be kept within 10–32 °C: the − button SHALL be disabled at 10 and the + button at 32. Several quick −/+ taps SHALL be combined into one `temperature` command with the final value.

Each swing switch SHALL command only its own direction; switching one SHALL NOT change the other.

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

#### Scenario: Switch on horizontal swing
- **GIVEN** both swing switches are off
- **WHEN** the user switches on "swing horizontally"
- **THEN** one `swingH` command with true SHALL be sent to actor `climate`
- **AND** no `swingV` command SHALL be sent

#### Scenario: Swing not confirmed
- **WHEN** the user switches on "swing vertically" and the device does not report `swingV` true within the confirmation time
- **THEN** the switch SHALL show the value the device last reported and the dialog SHALL show the "not confirmed" hint

#### Scenario: Command fails
- **WHEN** the `/execute` call fails
- **THEN** the dialog SHALL show the value the device last reported, not the requested one, and SHALL show an error hint

### Requirement: Device-confirmed state

The plan card and the dialog SHALL show what the device reports, not what was requested. While a requested value has not yet been confirmed, the dialog MAY show it as pending. The confirmed value SHALL replace it once the device reports it over SSE, which can take several seconds (a mode change takes up to about 7 s).

#### Scenario: Confirmation arrives
- **WHEN** the user switches the unit on and the device reports `power` true 2 s later
- **THEN** the card and the dialog SHALL show "on" from that report

### Requirement: Live updates of climate state

The floor plan SHALL receive these state values of climate appliances live, without a page reload: `power`, `mode`, `fan`, `setTemperature`, `roomTemperature`, `humidity`, `compressorFrequency`, `online` and `lastTimeOnline`. A change of the set temperature or the room temperature by 0.5 °C SHALL reach the plan.

#### Scenario: Set point changed at the remote control
- **GIVEN** the unit is on
- **WHEN** someone changes the set point from 22.0 to 22.5 with the Daikin remote
- **THEN** the plan card SHALL show "22,5" as the set temperature without a reload

#### Scenario: Room temperature changes
- **WHEN** the unit reports a room temperature of 23.5 after 23.0
- **THEN** the plan card SHALL show "23,5" as its main value without a reload

#### Scenario: Unit switched off
- **WHEN** a unit that is on reports `power` false
- **THEN** the set temperature and the arrow SHALL disappear from the card without a reload
