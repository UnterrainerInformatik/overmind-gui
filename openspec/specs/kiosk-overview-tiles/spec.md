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

### Requirement: Overview in sections

Below the status panels (weather, waste, power, water) the kiosk overview SHALL show two
sections, each under a short heading: "Häufig" with the switch and multi-state tiles, and "Haus
und Garten" with the navigation tiles, then the settings button. The
section "Häufig" SHALL hold, in this order: "Alle", "Rollos Erdgeschoß runter", "TV", "Rollos
1. Stock", "Rollos Elternschlafzimmer", "Urlaub", "Biomüll auf", "Terrassentüre auf", "Sunblocker". There SHALL
be no tile "Kinderzimmer kuscheln". The status panels SHALL NOT include a clock or date panel: weekday, date and time stand in the info bar (see `kiosk-info-bar`). The weather, waste and water panel SHALL keep their content and size; the power panel follows `kiosk-energy-panel-layout`. The section "Haus und Garten" SHALL hold no switch. At 1024 × 600 px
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
- **THEN** the power panel shows the same values as before this change: grid, PV, battery, the battery's state of charge and the six consumer groups

#### Scenario: No clock panel
- **WHEN** the overview is open at 1024 × 600 px
- **THEN** the status panels are, from the left, weather, waste, power and water, and no panel shows the time or the date
- **AND** the info bar shows weekday, date and time

#### Scenario: Sunblocker among the switches
- **WHEN** the overview is open at 1024 × 600 px
- **THEN** "Sunblocker" is the last tile of the section "Häufig", in the row of "Terrassentüre auf", two of twelve columns wide
- **AND** the row "Haus und Garten" shows no Sunblocker tile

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

### Requirement: Overview on narrow screens

Below a width of 600 px the kiosk overview SHALL show the section "Häufig" first, directly below
the info bar, then the status panels, then the section "Haus und Garten". Reading order and
keyboard focus order SHALL follow that visual order. The status panels SHALL fill the content
width: the waste and the water meter panel side by side in one row, the weather panel and the power panel
over the full width. No status panel SHALL leave unused width beside it. The power panel SHALL show every value it shows at 1024 px. The tile heights
of "Compact action tiles on the overview" SHALL apply unchanged. From 600 px on, the status panels SHALL stand above the section "Häufig" in one row at 1024 px
width, the power panel taking the width the other three leave. The limit SHALL depend on the width only and SHALL apply when
the width changes.

#### Scenario: Switches first on the phone
- **WHEN** the kiosk overview is opened at 390 x 844 px
- **THEN** the heading "Häufig" is the first content below the info bar, and the tiles "Alle", "Rollos Erdgeschoß runter" and "TV" are visible without scrolling

#### Scenario: Status panels fill the width
- **WHEN** the kiosk overview is shown at 390 x 844 px and scrolled to the status panels
- **THEN** the power panel spans the content width and shows grid, PV, battery with its charge level and every consumer value, and the waste panel shares its row with the water meter panel

#### Scenario: Focus order
- **WHEN** the user moves through the overview with the Tab key at 390 x 844 px
- **THEN** the controls of "Häufig" get the focus before anything in the status panels

#### Scenario: Tablet unchanged
- **WHEN** the kiosk overview is shown at 1024 x 600 px
- **THEN** the status panels are above the section "Häufig" in one row that fills the content width

#### Scenario: Window made narrow
- **WHEN** the overview is shown at 1024 px width and the window is made 500 px wide
- **THEN** the section "Häufig" moves above the status panels without a reload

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

### Requirement: "Alle" and "Urlaub" follow the alarm state

The state "Weg" of the tile "Alle" SHALL be marked while the server reports the mode "Weg", and the tile "Urlaub" SHALL be
on while the server reports the mode "Urlaub"; both MAY be on. While only "Urlaub" is on, the tile "Alle" SHALL mark no
state unless "schlafen" is on, and SHALL say "im Urlaub" in its head line. While no PIN is required, "daheim" SHALL end every mode that is on. What the tiles do while
a PIN is required is defined in `kiosk-alarm-pin`.

#### Scenario: Vacation only
- **WHEN** "Urlaub" is on and "Weg" is off
- **THEN** the tile "Urlaub" SHALL be on, "daheim" SHALL NOT be marked and "Alle" SHALL say "im Urlaub"

#### Scenario: Home from both
- **WHEN** both modes are on, no PIN is required and "daheim" is tapped
- **THEN** both modes SHALL end and "daheim" SHALL be marked

#### Scenario: Switched at the entrance
- **WHEN** "Weg" is set with the switch at the entrance
- **THEN** the overview SHALL mark "Weg" within 2 seconds

### Requirement: Tile for a paused vacation

While the server reports the vacation as paused, the overview SHALL show the pause ("Pause seit …" with the sign of
the tile "Urlaub", "Urlaub pausiert" as its accessible name) in the place and size of the tile "Urlaub", with the local time since when, and with its weekday when that was not today. The tile itself SHALL offer two buttons: "Fortsetzen", which switches the
vacation on again, and "Beenden", which ends the pause; neither SHALL ask for a PIN or a confirmation. Each button SHALL
be at least 44 px high, and neither its label nor the time SHALL be cut off. No other tile SHALL move when it appears or goes. "Weg" SHALL stay usable and SHALL
leave the pause as it is.

#### Scenario: Neighbour in the house
- **WHEN** the PIN was entered during a vacation at 14:05
- **THEN** the overview SHALL show "Pause seit 14:05" on every device, and the vacuum page SHALL still read
  "Urlaub: Programm pausiert"

#### Scenario: Continue
- **WHEN** "Fortsetzen" is chosen
- **THEN** the tile "Urlaub" SHALL be back and on, and the countdown to armed SHALL start

#### Scenario: End
- **WHEN** "Beenden" is chosen
- **THEN** the tile "Urlaub" SHALL be back and off

#### Scenario: Another device was faster
- **WHEN** "Fortsetzen" is chosen after the pause was ended on another device
- **THEN** the overview SHALL show the current state without an error message

#### Scenario: Request fails
- **WHEN** the server does not answer
- **THEN** the info bar SHALL say for a few seconds that it did not work, and both buttons SHALL be usable again
