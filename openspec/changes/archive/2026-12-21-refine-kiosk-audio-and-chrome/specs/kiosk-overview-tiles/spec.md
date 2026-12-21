## MODIFIED Requirements

### Requirement: Compact action tiles on the overview

On the kiosk overview (`/app/kioskoverview`) every switch tile, multi-state tile and plan tile SHALL
be 78 px high (±2 px), and the navigation tiles of the overview SHALL have the same height. Each
switch and plan tile SHALL show its round icon on the left and its text to the right of it. The
icon SHALL be 32 px. The tile text SHALL use 16 px type and SHALL stay fully readable for the texts
the overview uses today, up to three lines; a longer text SHALL be cut at the tile's bottom edge
rather than make the tile taller. A multi-state tile SHALL show its label in a line at the top and
below it all its states side by side (see `multi-state-button`, "Inline display"); it SHALL have no
list hint icon. The tap behaviour of switch and plan tiles SHALL stay as it is; their colours follow
`design-tokens`. Tiles of one row SHALL all have the same height.

#### Scenario: Tile height on the tablet
- **WHEN** the kiosk overview is shown at 1024 × 600 px
- **THEN** every switch, multi-state, plan and navigation tile is 78 px high (±2 px)

#### Scenario: Icon beside the text
- **WHEN** the tile "Rollos Erdgeschoß runter" is shown
- **THEN** its icon is left of its text, and all three lines of the text are visible inside the tile

#### Scenario: Multi-state tile
- **WHEN** the multi-state tile "Rollos 1.Stock" in state "Auto" is shown
- **THEN** its label is shown at the top and "Auto", "Rauf" and "Runter" side by side below it, with "Auto" marked as active

## ADDED Requirements

### Requirement: Labels in sentence case

The labels of the overview's tiles and of the states of its multi-state tiles SHALL be written
with a capital first letter only where German writes one, never in capitals throughout: "Auto",
"Rauf", "Runter", "Weg", "Urlaub", "Sunblocker", next to "daheim", "schlafen" and "Nickerchen".
The accessible names SHALL use the same writing.

#### Scenario: States of the shutters
- **WHEN** the overview is open
- **THEN** the tile "Rollos 1. Stock" offers "Auto", "Rauf" and "Runter"

#### Scenario: Leaving
- **WHEN** the overview is open
- **THEN** the tile "Alle" offers "daheim", "schlafen" and "Weg", and the vacation tile reads "Urlaub"

### Requirement: Switch tiles show the symbol of their thing

A switch or plan tile of the section "Häufig" SHALL show in its round icon the symbol of what it
switches instead of the general power symbol, where the icon font of the GUI has a fitting one:
a shutter for "Rollos Erdgeschoß runter", a television for "TV", a suitcase for "Urlaub", a bin
for "Biomüll auf", a door for "Terrassentüre auf". A tile without a fitting symbol keeps the power
symbol. On and off SHALL still be told by fill and edge, and by the form of the round icon as
before (`readable-display`, "State not by colour alone").

#### Scenario: TV
- **WHEN** the overview is open
- **THEN** the tile "TV" shows a television symbol, not the power symbol

#### Scenario: State still told in greyscale
- **WHEN** the overview is shown in greyscale with "TV" on and "Urlaub" off
- **THEN** the two states can be told apart

### Requirement: Navigation tiles show the state of the house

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
