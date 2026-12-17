## MODIFIED Requirements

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
