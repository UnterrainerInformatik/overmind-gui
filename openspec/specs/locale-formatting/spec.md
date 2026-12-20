# locale-formatting Specification

## Purpose

Makes the GUI speak one language at a time: the document declares the language it shows, each
thing has one term, and dates, times and numbers are written the way that language writes them.

## Requirements

### Requirement: Document language follows the GUI language

The language declared by the document SHALL always be the GUI language: from the first paint
after loading, and at once when the user changes the language. The texts of the built-in parts of
the component library (pickers, pagination, "no data") SHALL be in the GUI language too.

#### Scenario: German GUI
- **WHEN** the GUI is loaded with German as its language
- **THEN** the document declares the language `de`

#### Scenario: Language change
- **WHEN** the user switches the language to English
- **THEN** the document declares `en` without a reload

#### Scenario: Built-in texts
- **WHEN** the GUI runs in German and a date picker is open
- **THEN** month and weekday names are German

### Requirement: One term per thing

In each language, the GUI SHALL use one term for one thing on all pages, in menus, titles, buttons
and messages. The German GUI SHALL NOT show English words where a German term is in use elsewhere
in the GUI; proper names, units and technical abbreviations (Audio, Radio, Stream, ID, IP, MAC, EQ)
stay.

#### Scenario: Events
- **WHEN** the German GUI names the events of the person detection in the menu, the page title and
  the link tile
- **THEN** all three say "Ereignisse"

#### Scenario: Nodes
- **WHEN** the German camera management names a camera node
- **THEN** it uses the same German term in the list title, the fields, the assistant and the
  messages

#### Scenario: English GUI
- **WHEN** the GUI runs in English
- **THEN** no text is German

### Requirement: Dates and times in the GUI language

Every date and time the GUI shows or asks for SHALL be written in the format of the GUI language,
not in the format of the device or browser language. In German this is `20.12.2026` and 24-hour
`14:05`. A field that asks for a date and time SHALL show its value in this format, SHALL let the
user pick date and time by touch, and SHALL let the user clear the value.

#### Scenario: Filter on an English device
- **WHEN** the German GUI is opened in a browser set to English (US) and the event filter has the
  value 20 December 2026, 14:05
- **THEN** the field shows `20.12.2026, 14:05`, not `12/20/2026, 02:05 PM`

#### Scenario: Picking a value
- **WHEN** the user taps the "from" field of the archive filter on the tablet
- **THEN** a picker for date and time opens over the page, in the GUI language and with 24-hour
  time, and the chosen value filters the list as before

#### Scenario: Clearing a value
- **WHEN** the user clears the "to" field of the event filter
- **THEN** the filter has no upper bound

#### Scenario: Same result as before
- **WHEN** the user sets start and end of a recording job with the new field
- **THEN** the job is saved with the same instants as with the former browser field

### Requirement: Numbers in the GUI language

Every number the GUI shows with decimals SHALL use the decimal separator of the GUI language, and
the same value kind SHALL be shown with the same number of decimals wherever it appears.
Temperatures SHALL be shown with one decimal.

#### Scenario: Temperatures on the plan
- **WHEN** the German GUI shows room temperatures on the plan
- **THEN** every temperature has a decimal comma and one decimal, such as `23,8 °C`

#### Scenario: English GUI
- **WHEN** the GUI runs in English
- **THEN** the same value is shown as `23.8 °C`

#### Scenario: Weather and water panels
- **WHEN** the German overview shows temperatures and the water meter value
- **THEN** their decimals are separated by a comma
