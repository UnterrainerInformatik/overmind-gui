# appliance-list Specification

## Purpose
Lets the user find a device among all appliances of the installation and see which ones need
attention, without scrolling through the whole list.

## Requirements

### Requirement: Search

The device list SHALL have a search field that stays visible while the list scrolls. Typing SHALL
narrow the list, without a submit step, to the devices whose name, number, type name in the app's
language or tag contains the text, ignoring upper and lower case. The field SHALL have a control
that clears it.

#### Scenario: Search by name
- **WHEN** the user types "küche"
- **THEN** only devices with "Küche" in name or tag are shown

#### Scenario: Search by number
- **WHEN** the user types "145"
- **THEN** the device with the number 145 is shown

#### Scenario: Cleared
- **WHEN** the user clears the field
- **THEN** all devices are shown again

### Requirement: Filters for type and state

The device list SHALL offer a filter for the type of device and filters for the states "nicht
erreichbar", "Batterie schwach" and "deaktiviert", each state filter showing how many devices are
in that state. Filters and search SHALL combine: a device is shown when it passes all that are
set. "Nicht erreichbar" SHALL follow the same rule as elsewhere in the GUI (capability
`appliance-offline-threshold`); "Batterie schwach" SHALL mean a battery level below 20 %.

#### Scenario: Not reachable
- **WHEN** the user switches on "nicht erreichbar"
- **THEN** only the devices that are not reachable are shown, and the filter shows their number

#### Scenario: Battery low
- **WHEN** the user switches on "Batterie schwach"
- **THEN** only devices with a battery level below 20 % are shown

#### Scenario: Combined
- **WHEN** the type "Kontaktsensor" and "Batterie schwach" are both set
- **THEN** only contact sensors with a low battery are shown

### Requirement: Grouped by type

The device list SHALL be grouped by type of device, each group with a heading that names the type
in the app's language, the number of its devices and the number of them that are not reachable;
devices without a type SHALL form a group of their own. Within a group the devices SHALL be sorted
by name. A group SHALL be foldable; without search and state filter the groups SHALL start folded,
and one control SHALL unfold all. With a search or a state filter set, the matching devices of
all groups SHALL be shown unfolded and groups without a match SHALL be hidden. Search text,
filters and folded groups SHALL be kept on the device across reloads.

#### Scenario: First view
- **WHEN** the device list is opened for the first time
- **THEN** it shows one folded heading per type with its count, and all headings fit on a few screens

#### Scenario: Unfold a group
- **WHEN** the user taps the heading "Relais"
- **THEN** the relays are listed below it, sorted by name

#### Scenario: Search unfolds
- **WHEN** the user searches for "Rollo" while all groups are folded
- **THEN** the matching devices are listed under their group headings, and groups without a match are not shown

#### Scenario: Remembered
- **WHEN** the user unfolds two groups and reloads the page
- **THEN** the same two groups are unfolded

#### Scenario: Live values still arrive
- **WHEN** a device in an unfolded group changes its state
- **THEN** its row shows the new state without a reload

### Requirement: Two-line rows on narrow screens

Below a width of 600 px a row of the device list and a row of the window contacts list SHALL have
two lines. The first line SHALL show the name with the number over the row's width, on at most two
text lines without a hanging indent, cut with an ellipsis when it is longer. The second line SHALL
show the state icon, the battery level where the device has one, and the time last seen. The
battery level SHALL NOT overlap the time or any other text. The control that opens the row's
details SHALL stay at least 48 x 48 px. From 600 px on, the rows SHALL stay as they are today.

#### Scenario: Long name on the phone
- **WHEN** a device named "Fensterkontakt Wohnzimmer Terrassentuer links" with a battery is listed at 390 x 844 px
- **THEN** its name takes at most two text lines above a second line with state icon, battery level and time

#### Scenario: Battery beside the time
- **WHEN** a battery driven device is listed at 390 x 844 px
- **THEN** the battery level and the time last seen do not overlap and both are fully readable

#### Scenario: Window contacts
- **WHEN** the window contacts list is shown at 390 x 844 px
- **THEN** its rows have the same two lines

#### Scenario: Wide screen unchanged
- **WHEN** the device list is shown at 1024 x 600 px
- **THEN** each row has one line as today
