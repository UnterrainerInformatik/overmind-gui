# kiosk-overview-tiles Specification

## Purpose

Sets the height and layout of the switch, multi-state and plan tiles on the kiosk overview, so the
overview leaves room for the audio bar while those tiles stay the most prominent controls on it.

## Requirements

### Requirement: Compact action tiles on the overview

On the kiosk overview (`/app/kioskoverview`) every switch tile, multi-state tile and plan tile SHALL
be 78 px high (±2 px), and the navigation tiles of the overview SHALL have the same height. Each
switch and plan tile SHALL show its round icon on the left and its text to the right of it. The
icon SHALL be 32 px. The tile text SHALL use 16 px type and SHALL stay fully readable for the texts
the overview uses today, up to three lines; a longer text SHALL be cut at the tile's bottom edge
rather than make the tile taller. A multi-state tile SHALL show its label in a line at the top and
below it all its states side by side (see `multi-state-button`, "Inline display"); it SHALL have no
list hint icon. Tile colours, borders and the tap behaviour of switch and plan tiles SHALL stay as
they are. Tiles of one row SHALL all have the same height.

#### Scenario: Tile height on the tablet
- **WHEN** the kiosk overview is shown at 1024 × 600 px
- **THEN** every switch, multi-state, plan and navigation tile is 78 px high (±2 px)

#### Scenario: Icon beside the text
- **WHEN** the tile "Rollos Erdgeschoß runter" is shown
- **THEN** its icon is left of its text, and all three lines of the text are visible inside the tile

#### Scenario: Multi-state tile
- **WHEN** the multi-state tile "Rollos 1.Stock" in state "AUTO" is shown
- **THEN** its label is shown at the top and "AUTO", "RAUF" and "RUNTER" side by side below it, with "AUTO" marked as active

### Requirement: Overview in sections

Below the status panels (clock, weather, waste, power, water) the kiosk overview SHALL show two
sections, each under a short heading: "Häufig" with the switch and multi-state tiles, and "Haus
und Garten" with the navigation tiles, then the Sunblocker tile, then the settings button. The
section "Häufig" SHALL hold, in this order: "Alle", "Rollos Erdgeschoß runter", "TV", "Rollos
1. Stock", "Rollos Elternschlafzimmer", "Urlaub", "Biomüll auf", "Terrassentüre auf". There SHALL
be no tile "Kinderzimmer kuscheln". The status panels SHALL keep their content. At 1024 × 600 px
the whole overview SHALL be visible between info bar and audio bar without scrolling.

#### Scenario: Sections on the tablet
- **WHEN** the overview is open at 1024 × 600 px
- **THEN** the headings "Häufig" and "Haus und Garten" are shown, each above its tiles
- **AND** the page does not scroll and its last row ends above the audio bar

#### Scenario: Everyday switches stay one tap away
- **WHEN** the overview is open
- **THEN** "Rollos Erdgeschoß runter" and "TV" are tiles of the section "Häufig" and switch on one tap

#### Scenario: Removed tile
- **WHEN** the overview is open
- **THEN** no tile "Kinderzimmer kuscheln" is shown

#### Scenario: Power panel unchanged
- **WHEN** the overview is open
- **THEN** the power panel shows the same values, icons and bars as before this change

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
