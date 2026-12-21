## MODIFIED Requirements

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

### Requirement: Everything else on the panel stays

The six state-of-charge segments of the battery tile, the icons, the maxima and the detail view on the back face SHALL be unchanged by the direction display. In the battery tile the segments SHALL run along the bottom edge and the direction bar directly above them. Tapping a directional tile SHALL still flip the panel to that tile's details.

#### Scenario: State of charge under the battery tile
- **WHEN** the battery tile shows a discharge bar
- **THEN** the six state-of-charge segments are shown at the tile's bottom edge and the orange bar directly above them

#### Scenario: Tapping a directional tile
- **WHEN** the user taps the grid tile
- **THEN** the panel flips to the details of the grid tile
