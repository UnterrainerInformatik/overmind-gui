# installable-app Specification

## Purpose
Lets the GUI be installed on the home screen of a tablet or phone, so it opens like an app,
without the browser's address bar and in the GUI's own colours.

## Requirements

### Requirement: Installable from the browser

The GUI SHALL provide a web app manifest with its name "Overmind", a start address, the display
mode standalone, its background and theme colour, and icons of 192 px and 512 px including a
maskable one. Browsers that support installing SHALL offer the GUI for installation. The installed
app SHALL open the kiosk overview. The GUI SHALL NOT keep working copies of pages or data for
offline use: without the server it shows its connection state as in the browser.

#### Scenario: Install offered
- **WHEN** the GUI is opened in Chrome on an Android device
- **THEN** the browser offers "Install app" or "Add to home screen" with the name Overmind and the Overmind icon

#### Scenario: Opened from the home screen
- **WHEN** the installed app is opened from the home screen
- **THEN** it shows the kiosk overview without the browser's address bar

#### Scenario: Server not reachable
- **WHEN** the installed app is opened while the server cannot be reached
- **THEN** it behaves as the GUI in the browser does and shows no stale data from an earlier visit

### Requirement: Browser chrome in the GUI's colour

The GUI SHALL declare a theme colour equal to its page background, so the browser's or system's
bars around the page take that colour instead of a light default.

#### Scenario: Status bar colour
- **WHEN** the GUI is opened on a phone whose browser colours its bars from the page
- **THEN** the bar above the page has the dark background colour of the GUI
