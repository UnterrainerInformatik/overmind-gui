## MODIFIED Requirements

### Requirement: Navigation tiles show where they lead

The section "Haus und Garten" SHALL show the navigation tiles in one row at 1024 px width, in this
order and each with its own icon: Überblick (map), Licht (light bulb), Steckdosen (plug), Fenster /
Klima (window sensor), Melder (sensor), Präsenz (person on a map), Kamera (camera). "Überblick"
SHALL open the plan page (capability `kiosk-plan-tools`) in the site overview with the remembered
tool. Licht, Steckdosen, Fenster / Klima, Melder and Präsenz SHALL open the plan page in their
tool, in the remembered view. The tiles "Präsenz" and "Kamera" lead to what is still in
development: they SHALL be shown only while the debug mode is on (see `kiosk-frame`, "Debug
mode"). No two tiles SHALL share an icon and none SHALL show the general link icon. A navigation
tile SHALL show its icon above its label, on a neutral dark surface with the icon in the accent
colour, so that it differs from a switch tile by more than its border: a switch tile keeps its
blue or yellow fill and its round icon left of the text. Every label SHALL be fully readable, on
at most two lines. There SHALL be no tiles "Kameras", "Personen" and "Audio"; the camera
management, the Personen page and the audio page are reached through the settings menu.

#### Scenario: Own icons
- **WHEN** the overview is open
- **THEN** every navigation tile shows a different icon, and "Licht" shows a light bulb

#### Scenario: Normal operation
- **WHEN** the overview is open and the debug mode is off
- **THEN** the navigation tiles are Überblick, Licht, Steckdosen, Fenster / Klima and Melder
- **AND** no tile "Präsenz", "Kamera", "Personen" or "Audio" is shown

#### Scenario: Debug mode
- **WHEN** the overview is open and the debug mode is on
- **THEN** the tiles "Präsenz" and "Kamera" are shown after "Melder"

#### Scenario: One row on the tablet
- **WHEN** the overview is open at 1024 × 600 px, with the debug mode on or off
- **THEN** the navigation tiles, the Sunblocker tile and the settings button are in one row
- **AND** every label is fully readable

#### Scenario: Told apart from a switch
- **WHEN** a navigation tile is next to a switch tile that is off
- **THEN** they differ in fill colour and in the place of the icon

#### Scenario: Open a page
- **WHEN** the user taps "Fenster / Klima"
- **THEN** the plan page opens with the tool Fenster / Klima

#### Scenario: Open the site overview
- **WHEN** the user last used the tool Licht and taps "Überblick"
- **THEN** the plan page shows the site overview with the tool Licht

## REMOVED Requirements

### Requirement: Other kiosk pages keep their tiles
**Reason**: The lights, plugs and presence pages are tools of one plan page, which has no tiles of its own.
**Migration**: The tile "Details anzeigen" is the "Details" toggle of the tool bar (capability `kiosk-plan-tools`).
