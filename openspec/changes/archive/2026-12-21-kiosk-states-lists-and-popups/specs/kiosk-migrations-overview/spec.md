## MODIFIED Requirements

### Requirement: Gear button reachable from any kiosk view

On every kiosk page the Migrations Overview SHALL be reachable through the kiosk settings button
(see `kiosk-frame`, "Settings button and menu"): the settings menu SHALL have an entry
"Migrationen" that opens the Migrations Overview as a popup over the page that is open (capability
`kiosk-popups`). There SHALL be no separate button for the migrations, and outside the kiosk frame
no such entry.

#### Scenario: Button present on any kiosk view
- **WHEN** the settings menu is opened on any kiosk view (overview, plan, camera, Personen, …)
- **THEN** it holds the entry "Migrationen"

#### Scenario: Button absent outside kiosk mode
- **WHEN** a classic page is open
- **THEN** no settings button and no migrations entry are rendered

#### Scenario: Tapping the button opens the overview
- **WHEN** the operator taps "Migrationen" in the settings menu
- **THEN** the Migrations Overview opens in a popup, and closing it shows the page the operator was on

### Requirement: Data-fetch failures are shown, not hidden

If the first status load fails (e.g. the backend is unreachable), the Migrations Overview SHALL
show the error state of `list-states` with the reason and "Erneut versuchen" rather than a blank
screen. If a refresh fails while migrations are shown, they SHALL stay on screen with the time
they are from ("Stand 08:50") and the reason. In both cases the overview SHALL continue attempting
the scheduled refreshes.

#### Scenario: Backend unreachable
- **WHEN** the first status request fails
- **THEN** the overview shows an error state with the reason and "Erneut versuchen"

#### Scenario: Refresh fails with content
- **WHEN** migrations are shown and the following refreshes fail
- **THEN** the migrations stay on screen with "Stand" and the time of the last successful load

#### Scenario: Recovery
- **WHEN** a subsequent scheduled refresh succeeds after a prior failure
- **THEN** the error indication is cleared and current data is shown

### Requirement: Overview fills the kiosk screen with equal columns

On the kiosk tablet's screen (1024x600), the Migrations Overview SHALL use the full width of its
popup, and the expanded migration's pending, done and error columns SHALL be equally wide
regardless of how much content each holds. The expanded panel SHALL fit within the popup without
the popup's body scrolling, with its node lists sized to the height remaining below the popup's
head, the collapsed panel headers, and the expanded panel's own header and column headings. No
control SHALL lie over the node columns: the popup is closed by the X of its head, and all three
columns SHALL end at the same height.

#### Scenario: Single migration entry on the kiosk tablet
- **GIVEN** the backend reports one active migration
- **WHEN** a migration's panel is expanded on the 1024x600 kiosk screen
- **THEN** the expanded panel spans the popup's width, its three columns are equally wide, and neither the popup nor the page behind it scrolls

#### Scenario: Column widths stay stable across refreshes
- **GIVEN** a migration whose pending, done and error lists differ in length
- **WHEN** an automatic refresh changes how many nodes each list holds
- **THEN** the three columns keep the same width as before

#### Scenario: Back button does not hide node rows
- **WHEN** a column holds more nodes than fit
- **THEN** the operator can scroll to its last node row, and no button covers any part of the column
