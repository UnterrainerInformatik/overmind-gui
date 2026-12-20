## MODIFIED Requirements

### Requirement: Cameras page reachable from the kiosk overview

The Kameras page SHALL be reachable from the kiosk overview, and from every other kiosk page,
through the entry "Kameras" of the kiosk settings menu; the overview SHALL NOT show a link tile
for it. The page SHALL offer a way back to the overview through the back button of the kiosk page
header.

#### Scenario: Opening the page
- **WHEN** the user opens the settings menu on the kiosk overview and selects "Kameras"
- **THEN** the Kameras page opens

#### Scenario: Going back
- **WHEN** the user selects the back button in the page header of the Kameras page
- **THEN** the kiosk overview is shown again
