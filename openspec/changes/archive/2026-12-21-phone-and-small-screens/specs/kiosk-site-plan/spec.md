## ADDED Requirements

### Requirement: Plan fits the content width

On every plan tool and at every width, the plan with its side column SHALL end inside the page's
content area: the distance from the plan's right edge to the right edge of the viewport SHALL equal
the distance from its left edge to the left edge of the viewport. Nothing of the plan SHALL be cut
off at the right, and the page SHALL NOT scroll sideways.

#### Scenario: Tablet
- **WHEN** the lights tool shows the region Haus at 1024 x 600 px
- **THEN** the plan's right edge is 12 px from the right edge of the viewport, as its left edge is from the left

#### Scenario: Desktop
- **WHEN** the climate tool is shown at 1920 x 1080 px
- **THEN** no part of the plan lies beyond the right edge of the content area

#### Scenario: Phone
- **WHEN** a floor is shown at 390 x 844 px
- **THEN** the floor ends inside the content area and the page has no horizontal scroll
