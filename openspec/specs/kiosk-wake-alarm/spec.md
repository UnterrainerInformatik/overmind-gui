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

### Requirement: Light by what the room has

The editor SHALL say what the light of the alarm's room will do when the room has no colour lamp: with a dimmer that
its brightness rises without colours, with a switched light that it is switched on when the sound is at full
strength. In a room with a switched light the editor SHALL NOT offer the lead time of the light and SHALL give two
clock times, when the sound begins and when the light is switched on. The kind of light SHALL be the one the server
names for the room; a room without a named kind SHALL be treated as one with a colour lamp.

#### Scenario: Room with a dimmer
- **WHEN** the editor is open for a room with a dimmer, the time is 06:10 and the lead time is 10 minutes
- **THEN** it reads that the light gets brighter without colours
- **AND** "Licht ab 06:00, Ton ab 06:08, volle Stärke um 06:10"

#### Scenario: Room with a switched light
- **WHEN** the editor is open for a room with a switched light and the time is 06:10
- **THEN** no lead time is offered
- **AND** it reads "Ton ab 06:08, Licht an um 06:10"

#### Scenario: Lead time kept
- **WHEN** an alarm of a room with a switched light is saved
- **THEN** its stored lead time is sent unchanged

#### Scenario: Room with a colour lamp
- **WHEN** the editor is open for the bedroom
- **THEN** it shows no sentence about the kind of light, and the lead time is offered

### Requirement: Wake with a song

The editor SHALL offer "Eigene Musik" beside the themes. Choosing it SHALL open a search of the music library that
lists songs only; a tap on a song SHALL take it and return to the editor with everything else as it was. The editor
SHALL show the chosen song's title and SHALL let it be changed. It SHALL say that the song starts quietly and at which
clock time. An alarm with "Eigene Musik" and no song SHALL NOT be saved. The alarms list SHALL show the song's title
in place of the theme's name. The preview SHALL play the chosen song in the alarm's room. In a room with a colour
lamp the editor SHALL offer the themes as the light's colours while a song is chosen; in other rooms it SHALL NOT.

#### Scenario: Choose a song
- **WHEN** the user taps "Eigene Musik", searches "commando" and taps "Commando"
- **THEN** the editor shows "Commando" as the alarm's sound, and time, days and volume are as before

#### Scenario: Starts quietly
- **WHEN** a song is chosen and the time is 06:10
- **THEN** the editor reads that the song starts quietly at 06:08 and reaches the set volume at 06:10

#### Scenario: No song yet
- **WHEN** "Eigene Musik" is chosen and no song is
- **THEN** "Speichern" and "Vorschau" are not offered

#### Scenario: Colours with a song
- **WHEN** "Eigene Musik" is chosen in the bedroom
- **THEN** a row "Farben" offers Meer, Dschungel and Regen, and the theme chosen before is chosen

#### Scenario: No colours without a colour lamp
- **WHEN** "Eigene Musik" is chosen in a room with a dimmer
- **THEN** no row "Farben" is shown

#### Scenario: Back to a theme
- **WHEN** an alarm with a song is opened and the user taps "Regen"
- **THEN** the alarm is saved with the theme and without the song

#### Scenario: In the list
- **WHEN** a room has an alarm with the song "Commando"
- **THEN** its row reads "Commando" where a theme's name would stand

#### Scenario: Preview
- **WHEN** a song is chosen and the user taps "Vorschau im Kinderzimmer"
- **THEN** that song plays in the Kinderzimmer and the room shows "Stopp"

#### Scenario: Search fails
- **WHEN** the music library cannot be reached
- **THEN** the search says so and offers to try again, and the editor keeps its values

### Requirement: Time wheel and closing the editor

On the wheels for hour and minute, "−" SHALL stand above the wheel, beside the smaller neighbour, and "+" below it,
beside the larger one. A held "−" or "+" SHALL go on counting until it is released. A tap beside the editor SHALL NOT
close it; the X and Escape SHALL close it without saving.

#### Scenario: Direction of the buttons
- **WHEN** the wheel shows 05 with 04 above and 06 below, and the user taps the button below
- **THEN** the wheel shows 06

#### Scenario: Held button
- **WHEN** the user holds "+" of the hour at 05
- **THEN** the hour goes on counting until the button is released

#### Scenario: Tap beside the editor
- **WHEN** the user has changed the time and taps beside the editor
- **THEN** the editor stays open with the changed time

#### Scenario: Close without saving
- **WHEN** the user has changed the time and taps the X
- **THEN** the editor closes and the alarm keeps its stored time

### Requirement: Preview keeps the editor open

A tap on the preview button SHALL start the preview and SHALL leave the editor open with every value as it was,
saved or not. While the server reports a preview or an alarm as running in the editor's room, the preview button
SHALL be greyed out and SHALL NOT start anything; while it is a preview, the button SHALL read "Vorschau läuft".
When the server no longer reports it, the button SHALL be offered again without a tap. When the server refuses the
preview, the page SHALL say so and the editor SHALL stay open.

#### Scenario: Editor stays
- **WHEN** the user has changed the time to 06:10 without saving and taps "Vorschau im Schlafzimmer"
- **THEN** the preview starts, the editor is still open and shows 06:10

#### Scenario: Greyed while it runs
- **WHEN** the preview runs in the bedroom and the editor of a bedroom alarm is open
- **THEN** the button reads "Vorschau läuft", is greyed out and a tap on it sends nothing

#### Scenario: Offered again
- **WHEN** the server reports that the preview has ended
- **THEN** the button reads "Vorschau im Schlafzimmer" again and can be tapped

#### Scenario: Started elsewhere
- **WHEN** another panel starts a preview in the bedroom while this editor is open for a bedroom alarm
- **THEN** the button is greyed out here too

#### Scenario: Alarm runs
- **WHEN** an alarm runs in the bedroom and the editor of another bedroom alarm is opened
- **THEN** the preview button is greyed out and keeps its text

#### Scenario: Refused
- **WHEN** the server refuses the preview
- **THEN** a message says so, the editor stays open and the button can be tapped again

### Requirement: Choose an alarm that rings once

The alarm editor SHALL offer a button "Nur einmal" with the weekdays. It SHALL be shown as chosen exactly while no
weekday is chosen, also when the last day was deselected by hand or the opened alarm has no days, and not by colour
alone. A tap on it while days are chosen SHALL deselect all of them. A tap on it while it is chosen SHALL bring back the
days that were chosen last since the editor was opened, and SHALL change nothing when there were none. While it is
chosen, the editor SHALL say "Läutet einmal und schaltet sich dann aus" in the line of the label "Tage"; no other
control SHALL move when this note appears or goes. At 1024 x 600 px the editor SHALL NOT scroll, with or without the
note, also in a room with a colour lamp and with a chosen song.

The button SHALL be at least 44 px high. From 600 px width on it SHALL stand right of the seven days in the same row
where the row has room for both, as at 1024 px and wider, and below them otherwise; below 600 px it SHALL stand on its
own line below them. It SHALL NOT stick out of the editor. The editor of the vacuum program SHALL NOT offer it.

#### Scenario: New alarm for tomorrow only
- **WHEN** the user opens a new alarm, which has Monday to Friday chosen, taps "Nur einmal" and saves
- **THEN** no day is chosen, "Nur einmal" is shown as chosen, and the alarm is saved without days

#### Scenario: Choose a day again
- **WHEN** "Nur einmal" is chosen and the user taps Saturday
- **THEN** only Saturday is chosen, "Nur einmal" is not, and the note is gone

#### Scenario: Tapped by mistake
- **WHEN** Monday to Friday are chosen and the user taps "Nur einmal" twice
- **THEN** Monday to Friday are chosen again

#### Scenario: Last day deselected by hand
- **WHEN** only Monday is chosen and the user taps Monday
- **THEN** "Nur einmal" is shown as chosen, and a tap on it chooses Monday again

#### Scenario: Alarm that already rings once
- **WHEN** the user opens an alarm without days and taps "Nur einmal"
- **THEN** it stays chosen and no day is chosen

#### Scenario: Days of another alarm
- **WHEN** the user closes the editor of an alarm with Monday to Friday, opens one without days and taps "Nur einmal"
- **THEN** no day is chosen

#### Scenario: Tightest editor on the tablet
- **WHEN** the bedroom's alarm with a chosen song is open at 1024 x 600 px and the user taps "Nur einmal"
- **THEN** the note appears beside "Tage", nothing moves and nothing has to be scrolled

#### Scenario: Vacuum program
- **WHEN** the user opens a time of the vacuum program
- **THEN** the weekdays are offered without "Nur einmal"
