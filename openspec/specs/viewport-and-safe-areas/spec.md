# viewport-and-safe-areas Specification

## Purpose
Keeps the GUI inside what a mobile browser actually shows: the visible viewport height, the area
free of notches and gesture bars, and the viewport width, so no fixed part is cut off or covered.

## Requirements

### Requirement: App fills the visible viewport

The app SHALL be as high as the visible viewport, also while a mobile browser shows its address or
tool bar, and SHALL follow when that bar hides or shows. Everything sized from the viewport height
(the events timeline, the event detail dialog, the audio plan, the audio bar's volume popup) SHALL
use the same height. A browser without dynamic viewport units SHALL get the layout viewport height
as before.

#### Scenario: Audio bar with the browser bar shown
- **WHEN** a kiosk page is opened in a mobile browser at 390 px width while the browser's address bar is visible
- **THEN** the whole audio bar is inside the visible area, without scrolling

#### Scenario: Browser bar hides
- **WHEN** the browser's address bar hides
- **THEN** the audio bar is at the new bottom edge of the visible area

#### Scenario: Tablet
- **WHEN** a kiosk page is shown at 1024 x 600 px
- **THEN** the info bar is at the top edge, the audio bar at the bottom edge, and their heights are 32 px and 60 px as before

### Requirement: Fixed parts stay clear of safe areas

The page SHALL extend under the device's safe areas, and the parts fixed to a screen edge SHALL
keep their content out of them: the info bar and the page header at the left and right, the audio
bar at the left, right and bottom, and every control anchored to the bottom or a side edge. The
bars' backgrounds SHALL reach the screen edges. On a device without safe areas nothing SHALL move
or change size.

#### Scenario: Gesture bar
- **WHEN** the GUI runs on a phone with a 34 px bottom safe area
- **THEN** the audio bar's buttons are above that area and the bar's background fills it

#### Scenario: Landscape notch
- **WHEN** the GUI runs in landscape on a phone with a 47 px left safe area
- **THEN** the back button of the page header and the audio bar's first control are right of that area

#### Scenario: Kiosk tablet
- **WHEN** the GUI runs on a device without safe areas at 1024 x 600 px
- **THEN** every fixed part has the position and size it had before

### Requirement: No sideways scrolling

At widths from 360 px on, no page of the GUI SHALL scroll sideways, and no bar or fixed part SHALL
have content wider than itself. This SHALL hold for kiosk pages and classic pages, with and without
loaded data.

#### Scenario: Kiosk pages on the phone
- **WHEN** the overview, a plan tool, the Personen page, the events page and the archive page are opened at 390 x 844 px
- **THEN** on each the page's scroll width equals the viewport width

#### Scenario: Audio bar on the phone
- **WHEN** the audio bar is shown at 390 px width
- **THEN** its content is not wider than the bar

#### Scenario: Classic pages on the phone
- **WHEN** the device list, the window contacts list, the plans list and the system page are opened at 390 x 844 px
- **THEN** on each the page's scroll width equals the viewport width
