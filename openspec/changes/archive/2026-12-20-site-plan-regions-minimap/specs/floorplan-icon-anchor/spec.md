## MODIFIED Requirements

### Requirement: Anchor in a plan position

A plan position (`iconPos`, `iconPos1`) SHALL accept an optional anchor as a comma-separated part after x and y: the third part of a position without sheet mark, the fourth part of a position that starts with the sheet mark `G`. The valid anchors are `TL`, `T`, `TR`, `L`, `C`, `R`, `BL`, `B` and `BR`. Upper and lower case and spaces around the part SHALL be accepted. A position without an anchor, or with an unknown one, SHALL be treated as `TL` and SHALL NOT cause an error.

#### Scenario: Position with an anchor
- **WHEN** an appliance has `iconPos` "1009,240,TR"
- **THEN** the plan SHALL use the point 1009,240 and the anchor `TR`

#### Scenario: Position without an anchor
- **WHEN** an appliance has `iconPos` "910, 288"
- **THEN** the plan SHALL use the point 910,288 and the anchor `TL`

#### Scenario: Unknown anchor
- **WHEN** an appliance has `iconPos` "910,288,XX"
- **THEN** the plan SHALL draw the element as with `TL` and SHALL NOT throw

#### Scenario: Anchor after a sheet mark
- **WHEN** an appliance has `iconPos` "G,975,80,C"
- **THEN** the plan SHALL use the point 975,80 on the site map and the anchor `C`

#### Scenario: Sheet mark without an anchor
- **WHEN** an appliance has `iconPos` "G,975,80"
- **THEN** the plan SHALL use the point 975,80 on the site map and the anchor `TL`
