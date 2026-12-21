## ADDED Requirements

### Requirement: Off is quieter than on

The off colour SHALL stay a blue, and SHALL be darker than the on colour so that a screen of
tiles draws the eye to what is on: the fill of an element that is off SHALL have a contrast
against the page background of at most 1.6:1, lower than the contrast of the on fill against the
page background. An element that is off SHALL keep an edge in the off edge colour with a contrast
of at least 3:1 against the page background, and its label SHALL keep a contrast of at least
4.5:1 on the fill. This SHALL hold wherever the off colour is used: switch tiles, plan tiles,
multi-state tiles, and the areas of lights and plugs on the plan. An off switch tile SHALL still
differ from a navigation tile by its blue fill and edge.

#### Scenario: Overview with most switches off
- **WHEN** the overview shows nine tiles off and two on
- **THEN** each off fill has a contrast of at most 1.6:1 against the page background and the on fills have more

#### Scenario: Still a button
- **WHEN** a switch tile is off
- **THEN** its edge has a contrast of at least 3:1 against the page background and its label at least 4.5:1 on its fill

#### Scenario: Plan
- **WHEN** the tool Licht shows a light that is off
- **THEN** its area is filled in the same off colour as an off tile of the overview

#### Scenario: Not a link tile
- **WHEN** an off switch tile stands next to a navigation tile
- **THEN** the switch tile is blue with a blue edge and the navigation tile is neutral grey
