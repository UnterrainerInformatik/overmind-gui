# kiosk-energy-panel-direction Specification

## Purpose

How the kiosk energy panel shows the direction of a power flow on its two-directional tiles, the grid connection and the battery: one bar per tile whose colour and growth direction tell whether the house supplies energy to that source or draws energy from it.

## Requirements

### Requirement: A directional tile shows one bar over the whole tile width

A tile of the energy panel that is configured as directional SHALL show its reading as a single bar spanning the full width of the tile. It SHALL NOT be split into two halves with zero in the middle. The bar SHALL run along the bottom edge of the tile, below the value. The tile's icon, name and value SHALL keep their places whichever direction the flow has, and the value SHALL NOT be drawn on the bar.

#### Scenario: Grid tile at half of its maximum
- **WHEN** the grid tile has a maximum of 5000 W for import and the house imports 2500 W
- **THEN** one bar fills half of the full tile width
- **AND** no second bar and no centre line are shown in that tile

#### Scenario: Direction flips
- **WHEN** the reading of a directional tile changes from one direction to the other
- **THEN** the icon, the name and the value stay where they were
- **AND** only the bar's colour, side and length and the direction word (see `kiosk-energy-panel-layout`) change

### Requirement: Supplying is green from the left, drawing is orange from the right

When the house supplies energy to the source (feeding into the grid, charging the battery), the bar SHALL be green and SHALL grow from the tile's left edge to the right. When the house draws energy from the source (importing from the grid, discharging the battery), the bar SHALL be orange and SHALL grow from the tile's right edge to the left. Both directional tiles SHALL use the same green and the same orange.

#### Scenario: Feeding into the grid
- **WHEN** the house feeds 2100 W into the grid
- **THEN** the grid tile's bar is green and starts at the left edge

#### Scenario: Importing from the grid
- **WHEN** the house imports 1240 W from the grid
- **THEN** the grid tile's bar is orange and starts at the right edge

#### Scenario: Charging the battery
- **WHEN** the battery charges with 1800 W
- **THEN** the battery tile's bar is green and starts at the left edge

#### Scenario: Discharging the battery
- **WHEN** the battery discharges with 480 W
- **THEN** the battery tile's bar is orange and starts at the right edge
- **AND** it is not yellow

### Requirement: The configuration states which sign means drawing

Each directional tile SHALL state in the panel configuration whether a positive or a negative reading means that the house draws from the source. The grid tile SHALL treat the sign that the main meter reports for import as drawing, and the battery tile SHALL treat the sign that the inverter reports for discharge as drawing. A tile without this statement SHALL be rendered as a one-directional tile exactly as before this change.

#### Scenario: Grid meter reports import as positive
- **WHEN** the grid tile is configured with positive meaning drawing and the reading is +1240 W
- **THEN** the tile shows drawing (orange, from the right)

#### Scenario: Inverter reports discharge as negative
- **WHEN** the battery tile is configured with negative meaning drawing and the reading is -480 W
- **THEN** the tile shows drawing (orange, from the right)

#### Scenario: One-directional tiles are untouched
- **WHEN** a tile such as PV production or a consumer group has no direction configured
- **THEN** its bar, colour, icon and value are rendered as before this change

### Requirement: The bar length follows the magnitude against the maximum of its sign

The fill of a directional tile's bar SHALL be the absolute reading divided by the maximum configured for the reading's sign, limited to the range from empty to full. With a reading of zero, with no samples, or with no maximum configured for that sign, the bar SHALL be empty.

#### Scenario: Reading above the maximum
- **WHEN** the maximum for the reading's sign is 5000 W and the reading has a magnitude of 7000 W
- **THEN** the bar fills the whole tile and does not overflow it

#### Scenario: No flow
- **WHEN** the reading is 0 W
- **THEN** the bar is empty and the tile shows `0 W`

#### Scenario: No samples
- **WHEN** no reading has arrived for the tile
- **THEN** the bar is empty

### Requirement: A directional tile shows the magnitude of its reading

A directional tile SHALL show the magnitude of its reading in the panel's usual power format, without a minus sign; the bar alone carries the direction. The detail list on the panel's back face SHALL keep showing signed values.

#### Scenario: Battery discharging
- **WHEN** the inverter reports a battery power of -480 W
- **THEN** the battery tile shows `480 W`

#### Scenario: Detail list keeps the sign
- **WHEN** the user opens the details of a directional tile whose appliance reports -480 W
- **THEN** the detail entry shows `-480 W`

### Requirement: Everything else on the panel stays

The six state-of-charge segments of the battery tile, the icons, the maxima and the detail view on the back face SHALL be unchanged by the direction display. In the battery tile the segments SHALL run along the bottom edge and the direction bar directly above them. Tapping a directional tile SHALL still flip the panel to that tile's details.

#### Scenario: State of charge under the battery tile
- **WHEN** the battery tile shows a discharge bar
- **THEN** the six state-of-charge segments are shown at the tile's bottom edge and the orange bar directly above them

#### Scenario: Tapping a directional tile
- **WHEN** the user taps the grid tile
- **THEN** the panel flips to the details of the grid tile
