## MODIFIED Requirements

### Requirement: Way back to the overview

The kiosk audio page SHALL show the kiosk page header with its back button above the embedded UI
at all times, independent of where the user navigates inside Music Assistant, and the back button
SHALL navigate to the kiosk overview. The page SHALL have no back control of its own, and the
embedded UI SHALL fill the area between the page header and the bottom edge of the viewport.

#### Scenario: Back after navigating inside Music Assistant
- **WHEN** the user has navigated to some page inside Music Assistant and taps the back button of the page header
- **THEN** the app navigates to `/app/kioskoverview`

#### Scenario: Embedded UI below the header
- **WHEN** the audio page is open at 1024 × 600 px
- **THEN** the embedded UI starts below the page header and ends at the bottom edge, without the page scrolling
