# floorplan-icon-anchor Specification

## Purpose

Lets a plan position say which point of its drawn element (corner, edge middle or centre) sits on the plan point, so that an element of fixed size stays at its wall or corner at every plan scale.

## Requirements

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

### Requirement: Anchored placement

The plan SHALL place each element drawn at a plan position so that the element's anchor point lies on the scaled plan point: a corner for `TL`, `TR`, `BL` and `BR`, the middle of an edge for `T`, `R`, `B` and `L`, and the centre for `C`. This SHALL hold for cards (temperature sensor, air conditioner), round icons, the battery icon and the error icon, at every plan scale and after a window resize.

#### Scenario: Corner anchor at two scales
- **GIVEN** a climate card with `iconPos` "1009,240,TR"
- **WHEN** the plan is shown at 1024 × 600 and at 1920 × 1080
- **THEN** at both sizes the card's top-right corner SHALL lie on the plan point 1009,240 times the plan scale

#### Scenario: Centre anchor
- **WHEN** an element has the anchor `C`
- **THEN** its centre SHALL lie on the scaled plan point

#### Scenario: Offline unit keeps its anchor
- **WHEN** a climate unit with the anchor `TR` goes offline and is drawn as the error icon
- **THEN** the error icon's top-right corner SHALL lie on the same scaled plan point

### Requirement: Positions without an anchor stay where they are

An element whose position has no anchor SHALL be drawn at the same place as before this capability existed: its top-left corner on the scaled plan point.

#### Scenario: Existing plans unchanged
- **WHEN** the lights, plugs and "Fenster / Klima" plans are shown with positions that carry no anchor
- **THEN** every element SHALL be at the same screen position as before
