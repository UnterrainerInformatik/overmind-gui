## MODIFIED Requirements

### Requirement: Personen management button below the back button

The `KioskPersonen` page SHALL show a navigation button, labeled
"Personen", as the first button of the column left of the video.
Tapping it SHALL open the person/face management as a popup over the
Personen page (capability `kiosk-popups`).

#### Scenario: Button shown below the back button
- **WHEN** the user views the `KioskPersonen` page
- **THEN** a "Personen" button is the first button of the column left of the video,
  the same width as the buttons below it

#### Scenario: Opening the management page
- **WHEN** the user taps the "Personen" button
- **THEN** the person/face management opens in a popup and the Personen page stays below it
