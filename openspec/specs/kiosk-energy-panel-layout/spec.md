# kiosk-energy-panel-layout Specification

## Purpose

What the energy panel of the kiosk overview shows and where: the three sources grid, PV and battery as large cells with name, direction in words and value, the battery's state of charge, the consumer groups in a row below, and the panel's width in the status row. The direction bars follow `kiosk-energy-panel-direction`, the view of a cell's appliances `kiosk-energy-panel-details`.

## Requirements

### Requirement: Sources above consumers

The energy panel SHALL show two rows. The upper row SHALL hold three cells of equal width, in this order: grid, PV, battery. The lower row SHALL hold the six consumer groups as cells of equal width, in the order of the panel's configuration. The panel SHALL show every value it showed before this capability existed: grid power, PV power, battery power, the battery's state of charge and the power of each consumer group, fed by the same appliances and with the same maxima. It SHALL NOT show a value derived from several cells.

#### Scenario: Cells on the tablet
- **WHEN** the overview is open at 1024 × 600 px
- **THEN** the panel shows grid, PV and battery side by side and below them six consumer cells in one row

#### Scenario: Same sources as before
- **WHEN** the grid meter reports an import of 1240 W
- **THEN** the grid cell shows `1,24 kW` in the GUI language's number format

### Requirement: A source cell names itself and its direction

Each source cell SHALL show its icon and its name ("Netz", "PV", "Batterie"), its value with a text size of 20 px, and a bar along its bottom edge. The grid cell SHALL show the word "Bezug" while the house draws from the grid and "Einspeisung" while it feeds in; the battery cell SHALL show "entlädt" while the battery discharges and "lädt" while it charges. The word SHALL follow the same sign evaluation as the bar's colour and side, so that word and bar never disagree. With a reading of 0 W or without samples a cell SHALL show no direction word. The PV cell SHALL show no direction word; its bar SHALL be green and grow from the left with the PV power against its maximum. Names and words SHALL be shown in the GUI language. No text of the panel SHALL be smaller than 12 px.

#### Scenario: Importing
- **WHEN** the house imports 1240 W from the grid
- **THEN** the grid cell shows "Netz", "Bezug" and `1,24 kW`, and its bar is orange from the right

#### Scenario: Feeding in
- **WHEN** the house feeds 2100 W into the grid
- **THEN** the grid cell shows "Einspeisung" and its bar is green from the left

#### Scenario: Battery charging
- **WHEN** the battery charges with 1800 W
- **THEN** the battery cell shows "lädt" and `1,8 kW`

#### Scenario: No flow
- **WHEN** the battery power is 0 W
- **THEN** the battery cell shows `0 W` and neither "lädt" nor "entlädt"

#### Scenario: English
- **WHEN** the GUI language is English and the house imports from the grid
- **THEN** the grid cell shows its name and direction word in English

### Requirement: State of charge as a number and as segments

The battery cell SHALL show the battery's state of charge as a whole percentage beside the battery power, and as the six state-of-charge segments along the cell's bottom edge. The number and the segments SHALL come from the same reading. Without a reading the cell SHALL show no percentage and empty segments.

#### Scenario: Partly charged
- **WHEN** the inverter reports a state of charge of 63
- **THEN** the battery cell shows `63 %` and the segments are filled to 63 %

#### Scenario: No reading
- **WHEN** no state of charge has arrived
- **THEN** the battery cell shows no percentage and all six segments are empty

### Requirement: Consumer cells

Each consumer cell SHALL show the group's icon, its power with a text size of 16 px and a bar along its bottom edge that grows from the left with the power against the group's maximum. All consumer bars SHALL have one colour, which SHALL differ from the green of supplying. A group at 0 W or without samples SHALL be shown dimmed with an empty bar, its value still readable with a contrast of at least 4.5:1. A value SHALL never be drawn on a bar.

#### Scenario: Running consumer
- **WHEN** the laundry group draws 820 W against a maximum of 1500 W
- **THEN** its cell shows `820 W` and a bar over 55 % of the cell's width

#### Scenario: Idle consumer
- **WHEN** the cooking group draws 0 W
- **THEN** its cell shows `0 W` dimmed and an empty bar

#### Scenario: Above the maximum
- **WHEN** a group draws more than its maximum
- **THEN** its bar fills the cell and does not overflow it

### Requirement: Every cell is a named control

Every cell of the panel SHALL be a control that can be reached with the keyboard and is at least 44 px high and 44 px wide. Its accessible name SHALL hold the cell's name, its direction word if it shows one, and its value; the battery cell's name SHALL also hold the state of charge. The consumer groups SHALL have the names "Waschen", "Kühlen", "Kochen", "Heizen", "Netzwerk" and "Licht" in the order of the panel, in the GUI language. A tap on a cell, or Enter or Space while it has the focus, SHALL show that cell's appliances as `kiosk-energy-panel-details` describes.

#### Scenario: Screen reader
- **WHEN** a screen reader reads the grid cell while the house imports 1240 W
- **THEN** it announces "Netz", "Bezug" and the value

#### Scenario: Consumer without a visible name
- **WHEN** a screen reader reads the last consumer cell
- **THEN** it announces "Licht" and the value

#### Scenario: Tap
- **WHEN** the user taps the PV cell
- **THEN** the panel shows the appliances of the PV cell

#### Scenario: Touch size
- **WHEN** the overview is open at 1024 × 600 px
- **THEN** every cell of the panel is at least 44 × 44 px

### Requirement: Panel width and height

From a width of 600 px on the energy panel SHALL take the width of the status row that the weather, waste and water panel leave, and at least 350 px; when less is left it SHALL move to a row of its own and fill it. It SHALL be as high as the tallest panel of its row and SHALL NOT make the row taller than the weather panel is. Below 600 px it SHALL span the content width (see `kiosk-overview-tiles`, "Overview on narrow screens") and show the same two rows, the six consumer cells in one row. The panel SHALL NOT change its size when values change, when a direction word appears or disappears, or when the details are shown.

#### Scenario: Width on the tablet
- **WHEN** the overview is open at 1024 × 600 px
- **THEN** weather, waste, power and water panel stand in one row that fills the content width, and the power panel is at least 480 px wide

#### Scenario: Overview still fits
- **WHEN** the overview is open at 1024 × 600 px
- **THEN** the whole overview is visible between info bar and audio bar without scrolling

#### Scenario: Phone
- **WHEN** the overview is shown at 390 × 844 px and scrolled to the status panels
- **THEN** the power panel spans the content width, shows the three source cells in one row and the six consumer cells in one row, and no value is cut

#### Scenario: Stable size
- **WHEN** the grid reading changes from 0 W to an import of 1240 W
- **THEN** the panel and every cell keep their size and place
