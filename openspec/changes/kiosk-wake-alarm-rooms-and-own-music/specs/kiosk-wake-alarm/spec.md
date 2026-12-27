## ADDED Requirements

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
