## ADDED Requirements

### Requirement: Personen page reachable from the settings menu

The kiosk settings menu (capability `kiosk-frame`) SHALL have an entry
"Personen" that opens the Personen page. The kiosk overview SHALL show
no "Personen" tile. The
Personen page SHALL be left through the back button of the kiosk page
header, which returns to the kiosk overview, as on the other `Kiosk*`
pages; it SHALL NOT show a back link of its own.

The navigation buttons of the Personen page (management, events,
archive) SHALL always be laid out as a column spanning the full height
of the page's content row, positioned to the left of the video, at any
window or viewport size. The column SHALL NOT wrap onto its own row
above the video at any size.

#### Scenario: Entry in the settings menu
- **WHEN** a user opens the settings menu on any kiosk page
- **THEN** an entry "Personen" is shown
- **AND** the kiosk overview shows no "Personen" tile

#### Scenario: Navigating to the Personen page
- **WHEN** the user taps "Personen" in the settings menu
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

## REMOVED Requirements

### Requirement: Personen page reachable from the kiosk overview
**Reason**: The page is opened from the kiosk settings menu; its tile left the overview (decided by the user on 2026-12-20).
**Migration**: See "Personen page reachable from the settings menu".
