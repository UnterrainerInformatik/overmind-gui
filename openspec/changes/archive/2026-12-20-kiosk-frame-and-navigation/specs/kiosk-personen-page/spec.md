## MODIFIED Requirements

### Requirement: Personen page reachable from the kiosk overview

The kiosk overview page SHALL show a navigation tile, alongside the
existing camera tile, that navigates to the Personen page. The
Personen page SHALL be left through the back button of the kiosk page
header, which returns to the kiosk overview, as on the other `Kiosk*`
pages; it SHALL NOT show a back link of its own. The Personen page
SHALL NOT be reachable only via the kiosk settings menu.

The navigation buttons of the Personen page (management, events,
archive) SHALL always be laid out as a column spanning the full height
of the page's content row, positioned to the left of the video, at any
window or viewport size. The column SHALL NOT wrap onto its own row
above the video at any size.

#### Scenario: Tile visible on the kiosk overview
- **WHEN** a user views the kiosk overview page
- **THEN** a "Personen" tile is shown alongside the other navigation tiles

#### Scenario: Navigating to the Personen page
- **WHEN** the user taps the "Personen" tile
- **THEN** the Personen page opens, showing the Keller live feed

#### Scenario: Returning to the overview
- **WHEN** the user taps the back button in the page header of the Personen page
- **THEN** the kiosk overview page opens

#### Scenario: Back link stays a left column while resizing
- **WHEN** the Personen page is open and the window/viewport is resized to
  any width or height
- **THEN** the navigation buttons remain a full-height column positioned to the
  left of the video, and never appear as a bar stacked above the video

#### Scenario: Back link on a narrow viewport
- **WHEN** the Personen page is open on a viewport too narrow to show the
  video at its usual size
- **THEN** the video shrinks to make room, but the navigation buttons still
  render as a full-height left column rather than wrapping above it

### Requirement: Personen management button below the back button

The `KioskPersonen` page SHALL show a navigation button, labeled
"Personen", as the first button of the column left of the video.
Tapping it SHALL open the person/face management page.

#### Scenario: Button shown below the back button
- **WHEN** the user views the `KioskPersonen` page
- **THEN** a "Personen" button is the first button of the column left of the video,
  the same width as the buttons below it

#### Scenario: Opening the management page
- **WHEN** the user taps the "Personen" button
- **THEN** the person/face management page opens
