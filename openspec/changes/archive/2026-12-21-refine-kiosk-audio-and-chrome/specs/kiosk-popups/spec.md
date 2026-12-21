## MODIFIED Requirements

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

## ADDED Requirements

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
