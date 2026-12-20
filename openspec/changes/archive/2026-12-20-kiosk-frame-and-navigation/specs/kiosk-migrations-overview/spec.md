## MODIFIED Requirements

### Requirement: Gear button reachable from any kiosk view

On every kiosk page the Migrations Overview SHALL be reachable through the kiosk settings button
(see `kiosk-frame`, "Settings button and menu"): the settings menu SHALL have an entry
"Migrationen" that opens the Migrations Overview page. There SHALL be no separate button for the
migrations, and outside the kiosk frame no such entry.

#### Scenario: Button present on any kiosk view
- **WHEN** the settings menu is opened on any kiosk view (overview, lights, plugs, movement, contact, camera, video, …)
- **THEN** it holds the entry "Migrationen"

#### Scenario: Button absent outside kiosk mode
- **WHEN** a classic page is open
- **THEN** no settings button and no migrations entry are rendered

#### Scenario: Tapping the button opens the overview
- **WHEN** the operator taps "Migrationen" in the settings menu
- **THEN** the Migrations Overview page opens

### Requirement: Overview fills the kiosk screen with equal columns

On the kiosk tablet's screen (1024x600), the Migrations Overview SHALL use the full available width, and the expanded migration's pending, done and error columns SHALL be equally wide regardless of how much content each holds. The expanded panel SHALL fit within the screen height without page-level scrolling, with its node lists sized to the height remaining below the page header, the collapsed panel headers, and the expanded panel's own header and column headings. No back control SHALL lie over the node columns: the way back is the page header's back button, and all three columns SHALL end at the same height.

#### Scenario: Single migration entry on the kiosk tablet
- **GIVEN** the backend reports one active migration
- **WHEN** a migration's panel is expanded on the 1024x600 kiosk screen
- **THEN** the expanded panel spans the screen width, its three columns are equally wide, and the page itself does not scroll

#### Scenario: Column widths stay stable across refreshes
- **GIVEN** a migration whose pending, done and error lists differ in length
- **WHEN** an automatic refresh changes how many nodes each list holds
- **THEN** the three columns keep the same width as before

#### Scenario: Back button does not hide node rows
- **WHEN** a column holds more nodes than fit
- **THEN** the operator can scroll to its last node row, and no button covers any part of the column
