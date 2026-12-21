# kiosk-popups Specification

## Purpose
Opens the kiosk's side functions (camera management, migrations, Personen management, system) as
popups over the page the user is on, in the way the audio popups work, so that using them does not
mean leaving the page.

## Requirements

### Requirement: Side functions open as popups

Camera management, the migrations overview, Personen management and System SHALL open as a popup
over the kiosk page that is open, without changing that page. Closing the popup SHALL show the
same page in the state it was in. Only one of these popups SHALL be open at a time. Dialogs that a
popup's content opens (an assistant, a detail, a confirmation) SHALL open above the popup and
closing them SHALL return to the popup.

#### Scenario: Open over the plan
- **WHEN** the plan page shows the tool Licht in the region Garten oben and the user opens "Kameras" from the settings menu
- **THEN** the camera management is shown in a popup over the plan

#### Scenario: Close returns to the same state
- **WHEN** the user closes that popup
- **THEN** the plan page shows the tool Licht in the region Garten oben as before

#### Scenario: Dialog of the content
- **WHEN** the user opens the camera assistant in the camera management popup and closes it again
- **THEN** the camera management popup is shown again

### Requirement: Popup head and closing

Every popup SHALL have a head that stays in place while its content scrolls, with the popup's
title as a heading and, at the right end, a close button with an X, at least 44 x 44 px, with the
accessible name "Schließen". The popup SHALL close by that button, by the Escape key, by a tap
beside the popup and by the device's back function. The popup SHALL be announced as a dialog named
by its title, and focus SHALL move into it when it opens and back to the control that opened it
when it closes.

#### Scenario: Close by X
- **WHEN** the user taps the X of the migrations popup
- **THEN** the popup closes

#### Scenario: Close by back
- **WHEN** the System popup is open and the user uses the device's back function
- **THEN** the popup closes and the page below stays open

#### Scenario: Head stays
- **WHEN** the camera list in the popup is scrolled to its end
- **THEN** title and X are still visible

#### Scenario: Name for assistive technology
- **WHEN** the Personen management popup opens
- **THEN** it is announced as the dialog "Personen verwalten"

### Requirement: Place of a popup

A popup SHALL NOT cover the info bar; an alarm message SHALL stay visible while a popup is open,
and opening or closing a popup SHALL NOT move or resize the info bar, the page or the audio bar.
A popup MAY cover the page header. The popups opened from the audio bar (queue and playlists,
radio, audiobooks) SHALL end above the audio bar: the bar SHALL stay fully visible and usable
while one of them is open, a tap on a control of the bar SHALL act on the bar and SHALL NOT close
the popup, a tap on the control that opened the popup SHALL close it, and a tap on the control of
another of these popups SHALL show that popup instead. Every other popup MAY cover the audio bar. At 1024 x 600 px a popup SHALL be at least
900 px wide and use the height between the info bar and the lower screen edge except for a margin,
without the page behind it scrolling. On screens narrower than 600 px a popup SHALL fill the
screen below the info bar; a popup of the audio bar SHALL fill it down to the audio bar.

#### Scenario: Tablet
- **WHEN** the camera management popup is open at 1024 x 600 px
- **THEN** the info bar is fully visible above it and the popup is at least 900 px wide

#### Scenario: Alarm while a popup is open
- **WHEN** a water alarm starts while the migrations popup is open
- **THEN** the alarm message is visible in the info bar and nothing on screen moves

#### Scenario: Phone
- **WHEN** a popup is opened at 390 x 844 px
- **THEN** it fills the screen below the info bar

#### Scenario: Pause with the queue open
- **WHEN** the queue popup is open at 1024 x 600 px and the user taps pause in the audio bar
- **THEN** the pause command is sent and the queue popup stays open
- **AND** the popup's lower edge is above the audio bar

#### Scenario: From queue to radio
- **WHEN** the queue popup is open and the user taps the radio button of the bar
- **THEN** the radio popup is shown and the queue popup is closed

#### Scenario: Title area closes the queue
- **WHEN** the queue popup is open and the user taps the bar's title area
- **THEN** the queue popup closes

#### Scenario: Migrations may cover the bar
- **WHEN** the migrations popup is open at 1024 x 600 px
- **THEN** it may reach down over the audio bar, as before

#### Scenario: Audio popup on the phone
- **WHEN** the audiobooks popup is opened at 390 x 844 px
- **THEN** it fills the screen between the info bar and the audio bar

### Requirement: Popups have an address

An open popup SHALL be part of the page's address, so that a reload, a link and the reload by
connection recovery show the page with the popup open. The former page addresses SHALL keep
working: `/app/kioskcameras` and `/app/kioskmigrations` SHALL open the overview with the popup
open, `/app/kioskpersonenverwaltung` the Personen page with the popup open. An address that names
an unknown popup SHALL open the page without a popup. Changing to another page SHALL close the
popup.

#### Scenario: Reload with a popup
- **WHEN** the page is reloaded while the camera management popup is open over the plan page
- **THEN** the plan page comes back with the camera management popup open

#### Scenario: Former address of the cameras page
- **WHEN** `/app/kioskcameras` is opened
- **THEN** the overview is shown with the camera management popup open

#### Scenario: Former address of Personen management
- **WHEN** `/app/kioskpersonenverwaltung` is opened
- **THEN** the Personen page is shown with the Personen management popup open

#### Scenario: Close after a direct link
- **WHEN** a popup was opened by a direct link and the user closes it
- **THEN** the page below stays open without the popup

#### Scenario: Unknown popup
- **WHEN** an address names a popup that does not exist
- **THEN** the page opens without a popup

### Requirement: One kind of dialog head, row and picture tile

Every dialog of the GUI that can be closed without a decision SHALL have the head described under
"Popup head and closing"; a confirmation SHALL instead end with its two buttons. Lists of the
kiosk that show one entry per line with a name SHALL use one row form: an optional leading symbol
or picture, the name, an optional caption below it, an optional trailing part, at least 48 px
high, with name and caption cut with an ellipsis instead of wrapping. This SHALL hold at least for
the queue, the audiobook lists, the playlist editor, the plans list, the people of Personen
management and the link rows of the Personen page. Grids of entries with a picture SHALL use one
tile form: the picture or a coloured placeholder with the name, the name below it.

#### Scenario: Same head in two dialogs
- **WHEN** the radio popup and the event detail dialog are opened one after the other
- **THEN** both show title and X in the same place and size

#### Scenario: Confirmation
- **WHEN** a confirmation dialog is shown
- **THEN** it has no X and is answered by one of its two buttons

#### Scenario: Row in two lists
- **WHEN** the queue and the plans list are compared
- **THEN** their rows have the same height, type sizes and cut-off of long names

#### Scenario: Link rows of the Personen page
- **WHEN** the Personen page is open
- **THEN** "Personen", "Events" and "Archiv" are rows of this form in the column left of the video, each at least 48 px high

### Requirement: Buttons in popups

A text button in a popup SHALL be written in sentence case, not in capitals, SHALL have a border
or a filled ground so it reads as a button, and SHALL be at least 44 px high. Destructive buttons
keep the rules of `accessible-controls`.

#### Scenario: Edit playlists
- **WHEN** the queue popup is open
- **THEN** its button reads "Playlists bearbeiten", has a border and is at least 44 px high

#### Scenario: No capitals
- **WHEN** any kiosk popup is open
- **THEN** none of its text buttons is rendered in capitals by styling

### Requirement: Row text

In the row form of "One kind of dialog head, row and picture tile" the name SHALL be shown in the
high text colour and the caption in the medium text colour at 14 px.

#### Scenario: Queue row
- **WHEN** the queue shows a track with its artist
- **THEN** the title is in the high text colour and the artist is 14 px in the medium text colour
