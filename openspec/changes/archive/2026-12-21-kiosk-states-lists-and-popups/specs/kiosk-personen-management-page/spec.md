## MODIFIED Requirements

### Requirement: Management page reachable from the Personen page

The `KioskPersonen` page SHALL show a "Personen" button in the column left of its video that opens
the Personen management as a popup over the Personen page (capability `kiosk-popups`). The
management SHALL NOT be reachable from the kiosk overview page. It SHALL be closed by the X of the
popup's head, which shows the `KioskPersonen` page again with its video running.

#### Scenario: Opening the management page
- **WHEN** the user taps the "Personen" button on the `KioskPersonen` page
- **THEN** the Personen management opens in a popup over the Personen page

#### Scenario: Not listed on the kiosk overview
- **WHEN** a user views the kiosk overview page
- **THEN** no tile links directly to the Personen management

#### Scenario: Returning to the Personen page
- **WHEN** the user taps the X of the popup
- **THEN** the `KioskPersonen` page is shown again
