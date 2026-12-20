## Purpose

What makes the GUI readable on the wall tablet and for people who see colours differently: enough
contrast, text that is large enough, and states that are told by more than a colour.

## ADDED Requirements

### Requirement: Text contrast

Every text SHALL have a contrast of at least 4.5:1 against its background; text of 24 px and more
(or 19 px bold and more) SHALL have at least 3:1. This holds on every page, in every state of an
element (on, off, selected, not reachable) and for text on state colours. Text of a disabled
control is exempt. The dark red page background shown while the server connection is lost
(`sse-connection-indicator`) is not a page state in this sense.

#### Scenario: Caption on an off tile
- **WHEN** a switch tile on the overview is off
- **THEN** its label and its caption have at least 4.5:1 against the tile

#### Scenario: Last time reachable
- **WHEN** the camera page or a classic list shows "Zuletzt erreichbar" with a date
- **THEN** that text has at least 4.5:1 against its background

#### Scenario: Automatic check
- **WHEN** the automatic accessibility check runs on any of the pages at 1024x600
- **THEN** it reports no contrast failure

### Requirement: Contrast of icons and control borders

An icon that carries meaning or is a control, and the visible edge of a control (the border of an
outlined chip or button, the track of a slider, the frame of an input), SHALL have a contrast of
at least 3:1 against what is behind it. An enabled control SHALL NOT look like a disabled one.

#### Scenario: Delete icon
- **WHEN** a row shows a delete icon
- **THEN** the icon has at least 3:1 against the row

#### Scenario: Outlined chip
- **WHEN** a page shows an outlined chip that can be tapped
- **THEN** its border and its text reach 3:1 and 4.5:1, and it does not look greyed out

### Requirement: Minimum text size

No text SHALL be smaller than 12 px. Text that is read on the wall tablet at arm's length SHALL be
at least 14 px: the labels and values on the plans, the labels and values of tiles, the main line
of a list row, and the status row under the map. 12 px is allowed for secondary text only: a
timestamp, an id, a unit, the second line of a row. Where the labels of a plan do not fit at 14 px,
the label SHALL be shortened or left to the detail dialog; it SHALL NOT be made smaller.

#### Scenario: Labels on the plan
- **WHEN** the tool Fenster / Klima shows the region Haus at 1024x600
- **THEN** every label and value on the map is at least 14 px and no two labels overlap

#### Scenario: Timestamps
- **WHEN** a classic list shows a timestamp under a name
- **THEN** the timestamp is at least 12 px

### Requirement: State not by colour alone

A state SHALL NOT be told by colour alone. Next to its colour, every state SHALL differ by a
symbol, a shape or a word: on and off of a light, a plug or a switch tile; open, tilted and closed
of a window; the mode of a climate unit and of the heat pump; ok, warning and error of a status;
reachable and not reachable. The areas of the climate plan that are filled in a colour SHALL be
explained by the status row under the map (`kiosk-plan-tools`). With all colours removed
(greyscale), every state named here SHALL still be told apart.

#### Scenario: Switch tile on and off
- **WHEN** the overview is shown in greyscale with one switch tile on and one off
- **THEN** the two can be told apart by their symbol or a word

#### Scenario: Light on the plan
- **WHEN** the tool Licht is shown in greyscale with lights on and off
- **THEN** a light that is on differs from one that is off by more than its shade of grey

#### Scenario: Climate modes
- **WHEN** one climate card is heating and another is cooling
- **THEN** each shows its mode by a symbol as well as by its colour

#### Scenario: Legend
- **WHEN** the tool Fenster / Klima fills rooms in different colours
- **THEN** the status row under the map names each of these colours in words

### Requirement: Red means alarm or error

Red SHALL be used only for an alarm (water, intrusion, a window open while the house is left, a
heat pump alarm), for an error that needs action, for a destructive action, and for the lost
server connection. A normal state, a device symbol or a decoration SHALL NOT be red. Colours that
are data (the temperature colour scale, the colour of a lamp) are not meant here.

#### Scenario: Normal state
- **WHEN** a plan shows devices that are on, off and not reachable, and no alarm is active
- **THEN** nothing on the map is red

#### Scenario: Alarm
- **WHEN** a flood sensor reports water
- **THEN** its card on the plan and the message in the info bar are red

### Requirement: Marker for a device that is not reachable

A device that is not reachable SHALL be shown in the offline colour of the colour set with a symbol
that means "no connection", on the plans, on the overview and in the classic lists. It SHALL NOT be
shown in red and SHALL NOT be shown with a symbol that could be read as the device's normal
function. The offline colour SHALL differ from the off colour, and the marker SHALL have a contrast
of at least 3:1 against the map.

#### Scenario: Light that is not reachable
- **WHEN** the tool Licht shows a light that is not reachable
- **THEN** the light is drawn in the offline colour with the no-connection symbol, not as a red
  circle with a bolt

#### Scenario: Not the same as off
- **WHEN** one light is off and another one is not reachable
- **THEN** the two differ by colour and by symbol

#### Scenario: Tap still works
- **WHEN** the user taps the marker of a device that is not reachable
- **THEN** the same dialog opens as before this change
