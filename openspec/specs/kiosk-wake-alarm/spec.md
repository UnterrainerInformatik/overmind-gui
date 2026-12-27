# kiosk-wake-alarm Specification

## Purpose
Shows the wake alarms of the rooms on a map of the house and lets people set, mute, delete and stop them.

## Requirements

### Requirement: Alarm page with room map

The kiosk SHALL have a page "Wecker" at `/app/kioskalarm` that shows the house with its rooms. A room with an enabled alarm
SHALL show, centred on its area, the time of its next ring in 28 px type and the time left until then, and the number
of further alarms if there are any. A muted alarm SHALL be marked with a crossed bell. A room whose alarms are all switched
off SHALL show its earliest time marked as off by more than colour. A room that accepts alarms but has none SHALL show a
plus sign. The rooms that accept alarms SHALL be those the server names. Other rooms SHALL be dimmed and not react to a
tap. The page SHALL follow live changes and SHALL read the state again after the live connection was restored.

#### Scenario: Bedroom at night
- **WHEN** it is 22:38 and the bedroom's next alarm rings at 05:50
- **THEN** its area shows "05:50" in the centre and "in 7 Std 12 Min" below

#### Scenario: Several alarms
- **WHEN** the bedroom has three enabled alarms
- **THEN** the one that rings first is shown, with "+2"

#### Scenario: All off
- **WHEN** the bedroom's only alarm, 05:50, is switched off
- **THEN** its area shows "05:50" struck through with "aus"

#### Scenario: Room without colour lamps
- **WHEN** the user taps the room "Bad"
- **THEN** nothing happens

### Requirement: Alarms of a room

A tap on a room that accepts alarms SHALL open the list of its alarms with time, days and theme. Each SHALL be switched
on and off with one tap, muted and unmuted with one tap (it then wakes with light only), deleted after a confirmation,
and changed after a tap on it. Switching on or off and muting SHALL keep the alarm's volume and lead time. An alarm
without days that has rung SHALL stay in the list, switched off. A new one SHALL be offered while there are fewer than
five.

#### Scenario: Mute for tomorrow
- **WHEN** the user taps the bedroom and then the bell of 05:50
- **THEN** the alarm shows a crossed bell and keeps its next ring

#### Scenario: Switch off
- **WHEN** the user switches the alarm of 05:50 off
- **THEN** its next ring is gone, while time, days, volume and lead time stay

#### Scenario: Rang once
- **WHEN** an alarm without days rang this morning
- **THEN** the list shows it switched off, and it can be switched on again

#### Scenario: Five alarms
- **WHEN** a room has five alarms
- **THEN** no new one is offered and the list says that five is the limit

#### Scenario: Refused by the server
- **WHEN** the server refuses a change
- **THEN** the reason is shown and the list shows the stored state

### Requirement: Alarms on the phone

Below 600 px width the page SHALL show only the floors that have rooms accepting alarms and, below them, the list of a
room's alarms without a tap: the room with the next ring, else the first. A tap on another room SHALL change the list.
Deleting SHALL be offered in the editor there instead of in the row.

#### Scenario: In bed
- **WHEN** the page is opened at 390 x 844 px and only the bedroom accepts alarms
- **THEN** the first floor and the bedroom's alarms are visible without a tap and without scrolling

### Requirement: Set an alarm

The editor SHALL offer hour and minute, the weekdays (none = once), the theme, the volume and the lead time of the
light from 1 to 45 minutes. The themes SHALL be those the server lists, named "Meer", "Dschungel" and "Regen" for
`ocean-breeze`, `jungle` and `rainy-morning` and by the server's name otherwise. The editor SHALL say at which clock
times the light and the sound begin and when they are at full strength. It SHALL work without a keyboard, and every
control SHALL be at least 44 px high. A new alarm SHALL start with 05:50, Monday to Friday, "Meer" and the server's
defaults. After saving, a message SHALL tell how long it is until the alarm rings. A preview of the chosen theme SHALL
be startable from the editor, with the room named on the button.

#### Scenario: Change the time
- **WHEN** the user changes 05:50 to 06:10 and saves at 22:00
- **THEN** the message reads "Läutet in 8 Std 10 Min" and the map shows "06:10"

#### Scenario: Lead time
- **WHEN** the time is 06:10 and the lead time is 10 minutes
- **THEN** the editor reads "Licht ab 06:00, Ton ab 06:08, volle Stärke um 06:10"

#### Scenario: Preview
- **WHEN** the user chooses "Dschungel" and taps "Vorschau im Schlafzimmer"
- **THEN** light and sound of that theme run in the bedroom

### Requirement: Stop a running alarm

While the server reports an alarm or a preview as running in a room, the room on the page SHALL show a button "Stopp"
that ends it. The button SHALL NOT be red.

#### Scenario: Stop
- **WHEN** the alarm rings and the user taps "Stopp"
- **THEN** it ends and the room shows its next ring

#### Scenario: Before the light
- **WHEN** the server lists the alarm of 05:50 as running two minutes before its first light
- **THEN** the bedroom shows "Stopp"

#### Scenario: Preview
- **WHEN** a preview runs in the bedroom
- **THEN** the bedroom shows "Stopp" until the preview ends

### Requirement: Alarms suspended while away

While the server reports that alarms are suspended because the house is set to away, the page SHALL say so and SHALL NOT
show a time left.

#### Scenario: Away
- **WHEN** the house is set to "Weg"
- **THEN** the page reads "Alle weg: Wecker pausiert" and the bedroom shows "05:50" with "pausiert"
