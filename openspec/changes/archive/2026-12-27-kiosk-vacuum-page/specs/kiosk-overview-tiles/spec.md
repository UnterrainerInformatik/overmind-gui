## MODIFIED Requirements

### Requirement: Navigation tiles show where they lead

The section "Haus und Garten" SHALL show the navigation tiles in one row at 1024 px width, in this
order and each with its own icon: Überblick (map), Licht (light bulb), Steckdosen (plug), Fenster /
Klima (window sensor), Melder (sensor), Saugroboter (robot vacuum), Wecker (alarm clock), Präsenz (person on a map), Kamera (camera). "Überblick"
SHALL open the plan page (capability `kiosk-plan-tools`) in the site overview with the remembered
tool. Licht, Steckdosen, Fenster / Klima, Melder and Präsenz SHALL open the plan page in their
tool, in the remembered view. Saugroboter SHALL open the vacuum page (capability
`kiosk-vacuum-page`) and Wecker the alarm page (capability `kiosk-wake-alarm`). The tiles "Präsenz" and "Kamera" lead to what is still in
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
- **THEN** the navigation tiles are Überblick, Licht, Steckdosen, Fenster / Klima, Melder, Saugroboter and Wecker
- **AND** no tile "Präsenz", "Kamera", "Personen" or "Audio" is shown

#### Scenario: Debug mode
- **WHEN** the overview is open and the debug mode is on
- **THEN** the tiles "Präsenz" and "Kamera" are shown after "Wecker"

#### Scenario: One row on the tablet
- **WHEN** the overview is open at 1024 × 600 px, with the debug mode on or off
- **THEN** the navigation tiles and the settings button are in one row, and the navigation tiles share its width equally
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

### Requirement: Navigation tiles show the state of the house

The navigation tile Saugroboter SHALL show, on a line below its label, "fährt" while at least one vacuum is on
its way, else "steht" while one stands outside its station, else "in Station"; the line SHALL be empty while the
state of a vacuum is missing and none is on its way.

The navigation tile Wecker SHALL show the time of the next ring of all rooms, with the weekday when it is more than
24 hours away, "läutet" while an alarm or a preview runs, "pausiert" while the alarms are suspended, or "aus" when none is due.

The navigation tiles Licht, Steckdosen, Fenster / Klima and Melder SHALL show, on a line below
their label, the state of what their tool shows over the whole site, counted as the status row of
that tool counts it (`kiosk-plan-tools`, "Status row under the map"):
- Licht and Steckdosen: the number that is on ("7 an"), or "alle aus";
- Fenster / Klima: the number of windows that are not closed ("2 offen"), or "alle zu";
- Melder: the number of detectors that report something ("1 aktiv"), or "ruhig".

The line SHALL be 14 px in the medium text colour. "N offen" SHALL be shown in the warning colour
with a warning symbol, so it is not told by colour alone. The line SHALL follow live state
changes. While the state is not known, the line SHALL be empty; the tile SHALL have the same
height with and without the line, and the heights of "Compact action tiles on the overview" SHALL
hold. Überblick, Präsenz and Kamera SHALL show no state line. The line SHALL be part of the
tile's accessible name. The tile SHALL stay one tap target that opens its tool.

#### Scenario: Lights on
- **WHEN** seven lights of the site are on
- **THEN** the tile "Licht" reads "7 an" below its label

#### Scenario: Live
- **WHEN** a light is switched off elsewhere while the overview is open
- **THEN** the tile reads "6 an" without a reload

#### Scenario: Everything off
- **WHEN** no plug is on
- **THEN** the tile "Steckdosen" reads "alle aus"

#### Scenario: Open windows
- **WHEN** two windows are open or tilted
- **THEN** the tile "Fenster / Klima" reads "2 offen" in the warning colour with a warning symbol

#### Scenario: Closed
- **WHEN** every window is closed
- **THEN** the tile "Fenster / Klima" reads "alle zu" in the medium text colour

#### Scenario: Height unchanged
- **WHEN** the overview is shown at 1024 × 600 px before the states are loaded and after
- **THEN** every navigation tile is 78 px high (±2 px) both times and the page does not scroll

#### Scenario: Same number as the plan
- **WHEN** the tile "Licht" reads "7 an" and the user opens the site overview with the tool Licht
- **THEN** the status row there reads "an: 7"

#### Scenario: Vacuum on its way
- **WHEN** one vacuum cleans and the other is in its station
- **THEN** the tile "Saugroboter" reads "fährt"

#### Scenario: Next alarm on the tile
- **WHEN** it is 22:00 and the next alarm rings at 05:50
- **THEN** the tile "Wecker" reads "05:50"
