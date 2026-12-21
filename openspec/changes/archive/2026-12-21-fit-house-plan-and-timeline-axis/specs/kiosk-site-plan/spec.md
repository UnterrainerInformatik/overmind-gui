## ADDED Requirements

### Requirement: Region Haus fits the height

From 600 px viewport width on, the region Haus SHALL be scaled down when the three floors at the full content width would not fit between the page header and the audio bar together with everything the active tool shows below the plan (its status row and any further rows, such as the Audio tool's row of room chips). It SHALL then be exactly as large as fits, centred in the content area, with every element at the same place relative to the plan. When it fits at the full content width, its size SHALL NOT change. The rows below the plan SHALL keep the width they have at the full content width. Below 600 px the region Haus SHALL keep the sizing of "Floors apart on narrow screens".

#### Scenario: Audio tool with room chips on the tablet
- **WHEN** the Audio tool shows the region Haus at 1024 x 600 px and the audio state has rooms without an area, so a row of room chips stands below the plan
- **THEN** the tool bar, the whole house plan, the room chips and the stream chips are visible above the audio bar
- **AND** the page does not scroll

#### Scenario: Real tablet size
- **WHEN** the Audio tool shows the region Haus with a row of room chips at 1020 x 590 px
- **THEN** the page does not scroll

#### Scenario: Plan that already fits
- **WHEN** the lights tool shows the region Haus at 1024 x 600 px
- **THEN** the plan keeps its size, 12 px from the left and the right edge of the viewport

#### Scenario: A row appears
- **WHEN** a row of room chips appears below the plan while the Audio tool is open
- **THEN** the plan is scaled down so that the page still does not scroll, without a reload
