## ADDED Requirements

### Requirement: Overview on narrow screens

Below a width of 600 px the kiosk overview SHALL show the section "Häufig" first, directly below
the info bar, then the status panels, then the section "Haus und Garten". Reading order and
keyboard focus order SHALL follow that visual order. The status panels SHALL fill the content
width: the clock, waste and water meter panels two per row, the weather panel and the power panel
over the full width. No status panel SHALL leave unused width beside it, except an odd small panel
at the end of its row. The power panel SHALL show every value it shows at 1024 px. The tile heights
of "Compact action tiles on the overview" SHALL apply unchanged. From 600 px on, the order and
widths SHALL stay as they are today. The limit SHALL depend on the width only and SHALL apply when
the width changes.

#### Scenario: Switches first on the phone
- **WHEN** the kiosk overview is opened at 390 x 844 px
- **THEN** the heading "Häufig" is the first content below the info bar, and the tiles "Alle", "Rollos Erdgeschoß runter" and "TV" are visible without scrolling

#### Scenario: Status panels fill the width
- **WHEN** the kiosk overview is shown at 390 x 844 px and scrolled to the status panels
- **THEN** the power panel spans the content width and shows grid, PV, battery with its charge level and every consumer value, and the clock panel shares its row with another panel

#### Scenario: Focus order
- **WHEN** the user moves through the overview with the Tab key at 390 x 844 px
- **THEN** the controls of "Häufig" get the focus before anything in the status panels

#### Scenario: Tablet unchanged
- **WHEN** the kiosk overview is shown at 1024 x 600 px
- **THEN** the status panels are above the section "Häufig", with the sizes they have today

#### Scenario: Window made narrow
- **WHEN** the overview is shown at 1024 px width and the window is made 500 px wide
- **THEN** the section "Häufig" moves above the status panels without a reload
