## ADDED Requirements

### Requirement: Two-line rows on narrow screens

Below a width of 600 px a row of the device list and a row of the window contacts list SHALL have
two lines. The first line SHALL show the name with the number over the row's width, on at most two
text lines without a hanging indent, cut with an ellipsis when it is longer. The second line SHALL
show the state icon, the battery level where the device has one, and the time last seen. The
battery level SHALL NOT overlap the time or any other text. The control that opens the row's
details SHALL stay at least 48 x 48 px. From 600 px on, the rows SHALL stay as they are today.

#### Scenario: Long name on the phone
- **WHEN** a device named "Fensterkontakt Wohnzimmer Terrassentuer links" with a battery is listed at 390 x 844 px
- **THEN** its name takes at most two text lines above a second line with state icon, battery level and time

#### Scenario: Battery beside the time
- **WHEN** a battery driven device is listed at 390 x 844 px
- **THEN** the battery level and the time last seen do not overlap and both are fully readable

#### Scenario: Window contacts
- **WHEN** the window contacts list is shown at 390 x 844 px
- **THEN** its rows have the same two lines

#### Scenario: Wide screen unchanged
- **WHEN** the device list is shown at 1024 x 600 px
- **THEN** each row has one line as today
