## Purpose

One named set of colours, text sizes, spacings, corner radii, shadows and stacking levels for the
whole GUI, in a single dark theme, so that a colour or size has one meaning and is changed in one
place.

## ADDED Requirements

### Requirement: Semantic colour set

The GUI SHALL take every colour it shows from one named set, defined in one place. The set SHALL
hold at least: the page background and three surface levels above it, three text levels (high,
medium, disabled), a border colour, an accent colour, on, off, ok, warning, error, info, offline,
and the climate modes heat, cool and neutral. Each name SHALL have one meaning in the whole GUI:
the same state SHALL have the same colour on the overview, on the plans, in the classic lists and
in the dialogs. Changing a value of the set SHALL change it everywhere it is used, without an edit
in a component. Colours that are data and not design are outside the set: the temperature colour
scale, the colour picker of a lamp, the placeholder covers and the tints of album art.

#### Scenario: Same state, same colour
- **WHEN** a light that is on is shown as a tile on the overview, as an element on the plan and as
  a row in the appliance list
- **THEN** all three show it in the same on colour

#### Scenario: One place to change
- **WHEN** the value of the off colour is changed in the set
- **THEN** every off tile, every off element on the plan and the "aus" dot of the status row show
  the new value without any other edit

#### Scenario: Off tile on the page
- **WHEN** the overview is open and a switch tile is off
- **THEN** the tile is clearly a tile: its edge has a contrast of at least 3:1 against the page
  background

#### Scenario: Familiar hues
- **WHEN** a switch tile is on, and another one is off
- **THEN** the first is yellow and the second is blue, as before this change

### Requirement: Dark theme only

The GUI SHALL have one theme, the dark one. There SHALL be no control to switch to a light theme,
and a stored choice of the light theme from before this change SHALL have no effect.

#### Scenario: No switch
- **WHEN** the user opens the settings menu of the classic view
- **THEN** it shows no theme switch

#### Scenario: Stored light theme
- **WHEN** a browser that had the light theme stored opens the GUI after this change
- **THEN** the GUI is shown in the dark theme

### Requirement: Type scale

Text SHALL be set in one of six sizes: 12, 14, 16, 20, 24 and 28 px. No text SHALL be smaller than
12 px. The page SHALL NOT use any other text size, except where a component of the UI library sets
the size of its own text (buttons, inputs) and the clock of the overview, which is sized to its
tile.

#### Scenario: Sizes in use
- **WHEN** any page is open at 1024x600
- **THEN** every text on it has a computed font size of 12, 14, 16, 20, 24 or 28 px, apart from the
  exceptions named above

#### Scenario: Smallest text
- **WHEN** the plans list shows the id next to a plan's name, or a classic list shows a timestamp
- **THEN** that text is at least 12 px

### Requirement: Spacing, radius and elevation

Tiles, list rows, chips and dialogs SHALL take their corner radius, inner spacing and shadow from
one set: three corner radii (small for chips and inputs, medium for tiles and rows, large for
dialogs) plus the full round for circles and pills, spacings in steps of 4 px, and three shadow
levels. Two elements of the same kind SHALL have the same radius and the same inner spacing on
every page.

#### Scenario: Tiles alike
- **WHEN** the overview and a kiosk page with tiles are compared
- **THEN** their tiles have the same corner radius

#### Scenario: Dialogs alike
- **WHEN** an audio dialog and a plan detail dialog are open one after the other
- **THEN** both have the same corner radius and the same inner spacing of their head

### Requirement: Layer scale

The stacking order of the GUI SHALL be defined by named levels in one place, in this order from
bottom to top: content, raised content (markers and labels on a plan), fixed page parts (page
header, back button, settings button), bars (info bar, audio bar), menus, dialogs, connection
notice, alarm. An element of a higher level SHALL never be covered by one of a lower level. Inside
one component, the order of its own parts is the component's own matter.

#### Scenario: Alarm on top
- **WHEN** an intrusion alarm is shown while a dialog is open
- **THEN** the alarm frame and the alarm message are above the dialog

#### Scenario: Dialog over the audio bar
- **WHEN** a dialog is open in kiosk mode
- **THEN** it covers the audio bar, and the info bar stays visible above it

#### Scenario: Menu over fixed parts
- **WHEN** the settings menu is open
- **THEN** it is above the page header and the bars

### Requirement: Token overview page

The GUI SHALL have a page, reached by its address only, that shows every token of the sets: each
colour with its name, its value and its contrast against the surfaces and texts it is used with,
each text size, each radius, spacing step, shadow level and layer name. A colour pair that is used
for text and misses 4.5:1 SHALL be marked on that page.

#### Scenario: Colours listed
- **WHEN** the token overview is open
- **THEN** it shows the on colour with its name, its value and the contrast of the text shown on it

#### Scenario: Failing pair
- **WHEN** a text colour of the set has less than 4.5:1 against a surface it is used on
- **THEN** the overview marks that pair as failing
