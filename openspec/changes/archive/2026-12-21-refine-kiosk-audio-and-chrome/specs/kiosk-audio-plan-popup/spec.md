## MODIFIED Requirements

### Requirement: Mute is drawn as hatching

In every tool, a room SHALL show its mute state as hatching over its fill: a manual mute as lines
from bottom left to top right, a mute by the lights as lines from top left to bottom right, and
both as crossed lines. A room that is not muted SHALL show no hatching. A muted room SHALL also show the mute symbol
in its label (requirement "Room labels"), whoever muted it; a room that is not muted SHALL NOT. The hatching SHALL be
stronger while the Mute tool is active. When the audio state does not tell manual and light mute
apart, a muted room SHALL be drawn as manually muted.

#### Scenario: Muted by the lights
- **WHEN** a room is reported light-muted and not manually muted
- **THEN** it shows only top-left-to-bottom-right hatching

#### Scenario: Both
- **WHEN** a room is reported manually muted and light-muted
- **THEN** it shows crossed hatching

#### Scenario: Older server
- **WHEN** the state reports a room as muted without saying by whom
- **THEN** it shows bottom-left-to-top-right hatching

#### Scenario: Symbol in the label
- **WHEN** "Bad" is muted and the Overview tool is shown
- **THEN** the area of "Bad" is hatched and its label shows the mute symbol before the name

### Requirement: Way back from the Audio tool

The back arrow at the start of the audio tool bar SHALL lead to where the user came from: to the
tool that was active when Audio was chosen inside the plan, or to the page that was open when the
target selector was tapped. The arrow SHALL carry the visible label "Zurück" and SHALL be set apart from the tools of the
bar by a gap or a dividing line, so it does not read as one of them. Its accessible name SHALL
say where it leads. The device's back action
SHALL do the same. After a reload, or when the Audio tool was opened by its address, the arrow
SHALL lead to the remembered tool. The back button of the page header SHALL open the overview as
on every tool. Tapping the target selector while the Audio tool is shown SHALL change nothing.

#### Scenario: Back to the tool
- **WHEN** the user chose Audio from the tool Fenster / Klima in the region Haus and taps the back arrow
- **THEN** the tool Fenster / Klima shows the region Haus

#### Scenario: Back to the page
- **WHEN** the user tapped the target selector on the overview and taps the back arrow
- **THEN** the overview opens

#### Scenario: After a reload
- **WHEN** the Audio tool is reloaded and the remembered tool is Licht
- **THEN** the back arrow leads to the tool Licht and is named accordingly

#### Scenario: Label
- **WHEN** the Audio tool is shown at 1024 px width
- **THEN** the arrow reads "Zurück", not "Audio", and a gap or line separates it from the first tool

### Requirement: One chip per stream

Under the map the Audio tool SHALL show one row of stream chips, in every view: one chip for the
main group first, then one for every available solo room, then one for every available web
player (capability `kiosk-audio-bar`). A chip SHALL show its stream's colour, the speaker or web
player icon, the stream's name, what it plays as title and artist or a "nothing playing" text,
and, for the main group, the number of rooms that play it ("6 Räume") instead of their names. A chip SHALL be at least 44 px high and SHALL
have no controls of its own. The chip of the bar's current target SHALL be marked as selected by an edge in the light blue of
a playing radio station (`#4FC3F7`, `kiosk-audio-bar`); no other chip SHALL have that edge.
Tapping a chip SHALL select it as the bar's target; the plan SHALL stay as it is. Playback and
volume of a stream are operated in the audio bar. When the chips do not fit the width, the row
SHALL scroll horizontally on its own, without the page scrolling sideways, and SHALL show at its
cut edge that more chips follow. Chips SHALL appear and disappear with their streams while the
tool is shown. The row is the legend of the room colours: every fill colour of a room on the map
SHALL be the colour of one chip.

#### Scenario: Pick a solo stream
- **WHEN** the user taps the chip of the solo room "Atrium"
- **THEN** the bar controls "Atrium", the chip is marked as selected and the plan stays in the Audio tool

#### Scenario: Volume of a stream
- **WHEN** the user taps the chip of the main group and drags the audio bar's volume slider to 40
- **THEN** the last request sent is `PUT /audio/targets/{mainGroup.targetId}/volume` with `{level: 40}`

#### Scenario: Web player chips after the rooms
- **WHEN** the state has the solo rooms "Atrium" and "Workshop" and the web players "Web (Firefox on Linux)" and "Web (Chrome on Windows)"
- **THEN** the row shows the main group, "Atrium", "Workshop", then the two web player chips with the web player icon in the web player colour

#### Scenario: Web player appears
- **WHEN** the Audio tool is shown and the server adds a web player to the state
- **THEN** a chip for that web player appears at the end of the row

#### Scenario: More chips than fit
- **WHEN** six streams exist at 390 px width
- **THEN** the row scrolls sideways, the page does not, and the cut edge shows that more chips follow

#### Scenario: Legend
- **WHEN** "Bad" is filled yellow on the map
- **THEN** one chip is yellow and names the stream "Bad" plays

#### Scenario: Room count
- **WHEN** six rooms play the main group
- **THEN** the main group's chip reads "6 Räume" and lists no room names

#### Scenario: Selected chip
- **WHEN** the main group is the bar's target
- **THEN** its chip has a light blue edge and the other chips do not

## ADDED Requirements

### Requirement: Room labels

A room's name on the map SHALL stand on a dark, partly transparent ground in light text of at
least 14 px, not on a white label, so that the room's fill colour stays the strongest colour of
the room. The label SHALL have a text contrast of at least 4.5:1 on its ground.

#### Scenario: Label on a coloured room
- **WHEN** the Overview tool shows "Wohn-Esszimmer" filled in the main group's colour
- **THEN** its name is light text on a dark ground and no label has a white ground

### Requirement: Form of the Balance and EQ panels

The Balance panel and the EQ panel SHALL show the room's name once, in their head, after the
tool's name ("Balance · Wohn-Esszimmer"). A row SHALL be named by the speaker's position only: a
speaker name that starts with the room's name SHALL be shown without it ("Rechts", "Sub"); any
other name SHALL be shown whole. A row with a horizontal slider SHALL be at least 52 px high.
Every slider of the two panels SHALL have a 6 px track and a 24 px thumb in the colours of
`kiosk-audio-bar`, "Volume slider colours". The disabled slider of a speaker that is not
reachable or has no known level SHALL be drawn without a thumb, with the word "fehlt" in the
disabled text colour in place of the level.

#### Scenario: Head and rows
- **WHEN** the balance panel of "Wohn-Esszimmer" opens with the speakers "Wohn-Esszimmer Rechts", "Wohn-Esszimmer Sub" and "Küche"
- **THEN** the head reads "Balance · Wohn-Esszimmer" and the rows read "Rechts", "Sub" and "Küche"

#### Scenario: Finger size
- **WHEN** the balance panel is open at 1024 x 600 px
- **THEN** each row is at least 52 px high and each slider has a 6 px track and a 24 px thumb

#### Scenario: Speaker missing
- **WHEN** the left speaker is reported unavailable
- **THEN** its row shows "fehlt" in grey and a track without a thumb, and dragging on it sends nothing

#### Scenario: EQ
- **WHEN** the EQ panel of "Wohn-Esszimmer" is open
- **THEN** the room's name stands once in the head and its sliders have a 6 px track and a 24 px thumb

### Requirement: Cut edge of the audio tool bar

When the tools of the audio tool bar do not fit the width, the bar SHALL scroll sideways on its
own and SHALL show at its cut edge that more tools follow, by the same fade as the row of stream
chips. No tool SHALL be cut in half without that sign.

#### Scenario: Phone
- **WHEN** the Audio tool is shown at 390 px width and the tool EQ does not fit
- **THEN** the bar's right edge fades, the bar scrolls sideways to EQ and the page does not scroll sideways

#### Scenario: Everything fits
- **WHEN** the Audio tool is shown at 1024 px width
- **THEN** no fade is shown
