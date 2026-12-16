## MODIFIED Requirements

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
