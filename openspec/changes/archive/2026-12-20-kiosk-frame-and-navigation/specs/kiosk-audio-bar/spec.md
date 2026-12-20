## MODIFIED Requirements

### Requirement: Bar on every kiosk page except the audio page

While the kiosk frame is shown, the app SHALL show the audio bar fixed to the bottom edge of the
viewport on every kiosk page, except on the kiosk audio page (`/app/kioskaudio`), which keeps the
full embedded Music Assistant UI without the bar. Outside the kiosk frame the bar SHALL NOT be
shown. Page content SHALL NOT be hidden behind the bar: the scrollable content area SHALL end
above it. Nothing SHALL float between page content and bar: the settings button has its place in
the page header and in the overview's last row (see `kiosk-frame`).

#### Scenario: Bar on the overview
- **WHEN** the user is on `/app/kioskoverview`
- **THEN** the audio bar is visible at the bottom of the viewport

#### Scenario: Bar hidden on the audio page
- **WHEN** the user opens `/app/kioskaudio`
- **THEN** the audio bar is not shown and the embedded Music Assistant UI keeps its full area

#### Scenario: Bar hidden outside kiosk mode
- **WHEN** a classic page is open
- **THEN** the audio bar is not shown

#### Scenario: Bar after a reload
- **WHEN** a kiosk sub page such as the events page is reloaded
- **THEN** the audio bar is shown

#### Scenario: Last content stays reachable
- **WHEN** a kiosk page is scrolled to its end
- **THEN** its last element is fully visible above the bar
- **AND** no button covers it

### Requirement: Lower link tiles and bar height

Every kiosk link tile outside the overview SHALL be 60 px high (it was 82 px before change
`kiosk-audio-bar`), with its icon placed beside the text instead of above it, and its text still
readable on one line where it fit before. The navigation tiles of the overview follow
`kiosk-overview-tiles` instead. The audio bar SHALL be 60 px high (it was 41 px before change
`kiosk-overview-room-for-audio-bar`), on every screen width.

#### Scenario: Link tile height lowered
- **WHEN** a kiosk page other than the overview with link tiles is shown
- **THEN** each link tile is 60 px high (±2 px)
- **AND** the audio bar is 60 px high (±2 px)

#### Scenario: Overview still fits the tablet
- **WHEN** the kiosk overview is shown at 1024 × 600 px
- **THEN** the last row of tiles ends above the audio bar
- **AND** the page does not scroll
