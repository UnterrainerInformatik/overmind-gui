# kiosk-audio-plan-popup Specification

## Purpose

Shows every house speaker on the floor plan in one full-screen kiosk popup, so which rooms play
together, which are muted and why, which follow the lights and how loud each is can be seen at a
glance and changed with one tap or one drag.

## Requirements

### Requirement: Rooms are the areas of their lights

Each audio room SHALL be drawn on the floor plan as the areas of the lights configured for it in
the audio state: a whole appliance contributes all of its plan areas, a single channel of an
appliance contributes that channel's area, and an appliance group contributes its own area, or,
when it has none, the areas of its members. A room SHALL be tappable anywhere on its areas; a
room whose areas are smaller than 44 × 44 px on screen SHALL accept taps within 22 px of its
centre as well, as long as that does not cover another room's areas. A room without any area on
the plan SHALL be shown as a labelled room chip in a row below the map and SHALL behave like a room on the
plan for every tool. The room's name SHALL be shown on its area in every tool
(requirement "Room labels"), and in a short label next to the finger while the room is pressed.

#### Scenario: Room of two lights
- **WHEN** the room "Wohn-Esszimmer-Küche" lists three light appliances that each have a plan area
- **THEN** the room is drawn as those three areas and tapping any of them acts on that room

#### Scenario: Small room
- **WHEN** the room "WC" is drawn 30 × 25 px on screen
- **THEN** a tap 18 px from its centre outside its area, but not on another room, acts on "WC"

#### Scenario: Room without area
- **WHEN** a room's configured lights have no plan area, or the server sends no lights for it
- **THEN** the room appears as a room chip below the map and every tool works on the chip

### Requirement: Rooms are filled in the colour of their stream

Every room SHALL be filled in the colour of the stream it plays: the main group's colour while it
is grouped or pinned, its own colour while it is solo. A room whose speaker is unavailable SHALL
be drawn grey and dimmed and SHALL NOT send any request, whatever the tool. Changes in the audio
state SHALL be reflected while the Audio tool is shown.

#### Scenario: Room leaves the group
- **WHEN** the state reports the grouped room "Bad" as solo
- **THEN** "Bad" changes from the main group's colour to its own colour while the Audio tool is shown

#### Scenario: Speaker offline
- **WHEN** the speaker of "Terrasse" is reported unavailable and the user taps it with any tool
- **THEN** "Terrasse" is grey and dimmed and no request is sent

### Requirement: Mute is drawn as hatching

In every tool, a room SHALL show its mute state as hatching over its fill: a manual mute as lines
from bottom left to top right, a mute by the lights as lines from top left to bottom right, and
both as crossed lines. A room that is not muted SHALL show no hatching. In the Group and the Light tool a muted room SHALL also show the mute symbol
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
- **WHEN** "Bad" is muted and the Group tool is shown
- **THEN** the area of "Bad" is hatched and its label shows the mute symbol before the name

### Requirement: The active tool decides what a room does

The audio tool bar SHALL offer Group, Volume, Light, Mute, Balance and EQ, in that order
after the back arrow, exactly one active at a time and marked clearly. Tapping a room SHALL do
what the active audio tool does; switching audio tools SHALL send nothing. The audio tools SHALL
fit without horizontal scrolling at every width from 360 px up. After the six tools, set apart by a
line, the bar SHALL carry the action "Alle zusammen" (capability `audio-regroup`); it is no tool and
SHALL never be marked as active. From 768 px up it SHALL fit without horizontal scrolling as well;
below that it MAY be reached by scrolling the bar.

#### Scenario: Six tools on a phone
- **WHEN** the Audio tool is shown at 360 px width
- **THEN** the back arrow and all six audio tools fit as icons without horizontal scrolling

#### Scenario: Six tools on a tablet in portrait
- **WHEN** the Audio tool is shown at 768 px width
- **THEN** the back arrow and all six audio tools fit without horizontal scrolling

#### Scenario: Action beside the tools
- **WHEN** the Audio tool is shown at 1024 px width
- **THEN** the back arrow, the six audio tools and "Alle zusammen" are visible without scrolling

#### Scenario: Action on a phone
- **WHEN** the Audio tool is shown at 360 px width and "Alle zusammen" does not fit
- **THEN** the six tools are visible, the bar's right edge fades, and the action is reached by scrolling the bar

### Requirement: Mute tool toggles the manual mute

With the Mute tool active, tapping a room SHALL ask the server to switch that room's manual mute:
on when it is not manually muted, off when it is. A light mute SHALL NOT be changed by the Mute
tool.

#### Scenario: Mute by hand
- **WHEN** the Mute tool is active and the user taps a room that is not muted
- **THEN** the GUI sends `PUT /audio/rooms/{roomId}/manualMuted` with `{muted: true}`

#### Scenario: Tap a light-muted room
- **WHEN** the Mute tool is active and the user taps a room that is only light-muted
- **THEN** the GUI sends `{muted: true}` for that room
- **AND** once the state reports it, the room shows crossed hatching

#### Scenario: Unmute by hand
- **WHEN** the Mute tool is active and the user taps a manually muted room
- **THEN** the GUI sends `{muted: false}` for that room

### Requirement: Group tool moves a room in or out of the main group

With the Group tool active, tapping a grouped room SHALL ask the server to set it solo, and
tapping a solo room SHALL ask to set it grouped (`PUT /audio/rooms/{roomId}/grouped`). The pinned
room SHALL carry a pin mark in this tool and SHALL send nothing when tapped.

#### Scenario: Take three rooms out
- **WHEN** the Group tool is active and the user taps "Kizi Alex", "Kizi Stefan" and "Schlafzimmer", all grouped
- **THEN** the GUI sends `{grouped: false}` for each of the three rooms

#### Scenario: Pinned room
- **WHEN** the Group tool is active and the user taps the pinned room
- **THEN** no request is sent

### Requirement: Light tool toggles the light link

With the Light tool active, linked rooms SHALL be marked as linked, and tapping a room SHALL ask
the server to flip its light link (`PUT /audio/rooms/{roomId}/lightLinked`). The GUI SHALL NOT
mute or unmute the speaker itself when the link changes.

#### Scenario: Unlink a dark room
- **WHEN** the Light tool is active and the user taps a linked, light-muted room
- **THEN** the GUI sends `{linked: false}` for it and sends no mute request

### Requirement: Volume tool shows and drags each room's volume

With the Volume tool active, every room with a known volume SHALL be filled from the bottom of its
area up to a height proportional to its volume (0 empty, 100 full) and SHALL show the number.
Pressing a room and dragging up or down SHALL change that room's volume, starting from its current
level, by one level per 2 px of finger travel, clamped to 0..100, independent of the room's size
on screen. While dragging, the level SHALL be shown large next to the finger and sent with the
live-volume rules of `kiosk-audio-bar` to `PUT /audio/rooms/{roomId}/volume`. A tap without
movement SHALL send nothing. A room whose volume is unknown SHALL show no fill and SHALL NOT drag.

#### Scenario: Compare at a glance
- **WHEN** the Volume tool is active, "Bad" reports 30 and "Schlafzimmer" 70
- **THEN** "Bad" is filled to 30 % of its height and "Schlafzimmer" to 70 %

#### Scenario: Drag up
- **WHEN** the user presses "Bad" at volume 30 and drags 40 px upwards and releases
- **THEN** the last volume request for "Bad" has `{level: 50}`

#### Scenario: Tap only
- **WHEN** the Volume tool is active and the user taps a room without moving
- **THEN** no request is sent

### Requirement: Balance tool sets the levels of a room's speakers

With the Balance tool active, every room whose state reports `balanceSupported: true` and at
least two speakers SHALL be marked with a balance icon; every other room SHALL be dimmed and a
tap on it SHALL send nothing. Tapping a marked, available room SHALL open a balance panel for it
over the lower part of the plan, without covering the tool bar or the audio bar. The panel SHALL show the
room's name and, for each speaker in the server's order, the speaker's name and a slider 0..100
at the level the state reports for it. Dragging a speaker's slider SHALL send that speaker's
level to `PUT /audio/rooms/{roomId}/speakers/{playerId}/volume` with the live-volume rules of
`kiosk-audio-bar` (throttling, released level last, echo handling, error message only for the
released level). A speaker reported unavailable, or with an unknown level, SHALL show a disabled
slider. The panel SHALL follow the state while it is open and SHALL close through its own close
control, when another tool is chosen, when another room is tapped (which opens that room's panel
instead), when the room no longer supports a balance, and when the Audio tool is left or the view changes. A state without
`speakers` or `balanceSupported` SHALL count as no balance support.

#### Scenario: Stereo pair marked
- **WHEN** the Balance tool is active and "Wohn-Esszimmer" reports `balanceSupported: true` with two speakers, and "Bad" reports `balanceSupported: false`
- **THEN** "Wohn-Esszimmer" shows the balance icon and "Bad" is dimmed

#### Scenario: Open the panel
- **WHEN** the Balance tool is active and the user taps "Wohn-Esszimmer" whose speakers report left 27 and right 30
- **THEN** a panel titled "Wohn-Esszimmer" shows two sliders named as the speakers, at 27 and 30, and no request is sent

#### Scenario: Turn one speaker down
- **WHEN** the user drags the left speaker's slider from 27 to 24 and releases it
- **THEN** the last request sent is `PUT /audio/rooms/{roomId}/speakers/{leftPlayerId}/volume` with `{level: 24}` and no request is sent for the right speaker

#### Scenario: Room without balance
- **WHEN** the Balance tool is active and the user taps "Bad"
- **THEN** no request is sent and no panel opens

#### Scenario: Older server
- **WHEN** the state carries no `speakers` and no `balanceSupported` for any room
- **THEN** every room is dimmed in the Balance tool and no panel can be opened

#### Scenario: Panel closes on tool switch
- **WHEN** the balance panel of "Wohn-Esszimmer" is open and the user chooses the Volume tool
- **THEN** the panel closes and nothing is sent

### Requirement: EQ tool sets a room's equaliser or crossover

With the EQ tool active, every room whose state reports `eq` as `bands` or `crossover` SHALL be
marked with an EQ icon. A room reporting `unavailable` SHALL be marked as unreachable and SHALL
still open its panel on a tap. Every other room, including a room whose state has no `eq` field
or an unknown value, SHALL be dimmed, and a tap on it SHALL send nothing. A group room SHALL be
one room with one panel.

Tapping a marked room SHALL open an EQ panel for it over the lower part of the plan, without covering
the tool bar or the audio bar, and SHALL outline the room. On opening, the panel SHALL read the
room's EQ once from `GET /audio/rooms/{roomId}/eq` and SHALL show a progress indicator until the
answer arrives. It SHALL NOT poll. It SHALL read again when an SSE `audio-eq-changed` event names
this room and the change did not come from this panel, after an SSE reconnect, after a `400`
answer, and on *retry*. Events for other rooms SHALL be ignored.

For a **bands** room the panel SHALL show one vertical slider per band the server sends, in the
server's order, with the band's range, step and unit, its current desired gain, and a frequency
label (for example `31.5`, `1.25k`, `16k`). The number of bands and their frequencies SHALL come
from the server. Releasing a slider SHALL send `PUT /audio/rooms/{roomId}/eq` with only the bands
that changed, as `{"bands": {"<frequency>": <gain>}}`. Moving a slider SHALL NOT send anything
before it is released. At most one write per room SHALL be in flight. Changes made meanwhile
SHALL be merged and sent together, with the latest value per band, once the running write ends.

For a **crossover** room the panel SHALL offer *Flat* and each frequency the server lists, with
the desired one selected (`crossover: null` is *Flat*). Choosing one SHALL send
`PUT /audio/rooms/{roomId}/eq` with `{"crossover": <frequency>}`, or `{"crossover": null}` for
*Flat*. The panel SHALL list the room's speakers with their role (satellite or sub) and the
presets each one reports now, and SHALL mark a speaker whose reported presets differ from the
desired crossover.

Both kinds SHALL offer a reset (*Hauskurve* for a bands room, *80 Hz* for a crossover room). The
reset SHALL ask for confirmation inside the panel, then send `POST /audio/rooms/{roomId}/eq/reset`
and, after a `204`, read the EQ again. The panel SHALL show each speaker's address as a detail
line and SHALL say that changes made in a speaker's own web UI are overwritten by the server.

Answers SHALL be handled as follows: `503` SHALL show the server's reason in the panel with
*retry* and disabled controls. `502` on a write SHALL keep the shown values and show a warning
with the reason. `400` SHALL show the reason and read again. `404` or `409` SHALL close the
panel. The panel SHALL close through its own close control, when another tool is chosen, when
another room is tapped (which opens that room's panel instead), when the room's `eq` changes to
anything other than `bands`, `crossover` or `unavailable`, and when the Audio tool is left or the view changes. When the
room's `eq` changes between `bands`, `crossover` and `unavailable`, an open panel SHALL read the
EQ again.

#### Scenario: Band rooms marked, Cast room dimmed
- **WHEN** the EQ tool is active and the state reports `eq: "bands"` for "Bad" and `eq: "none"` for "Keller/Hauptraum"
- **THEN** "Bad" carries the EQ icon and "Keller/Hauptraum" is dimmed, and tapping "Keller/Hauptraum" sends nothing

#### Scenario: Older server
- **WHEN** the EQ tool is active and the state's rooms carry no `eq` field
- **THEN** every room is dimmed and no tap opens a panel

#### Scenario: Bands built from the server
- **WHEN** the user taps "Bad" and `GET /audio/rooms/12/eq` answers with 15 bands from 20 Hz to 16 kHz, −15…+15 dB, step 1
- **THEN** a progress indicator shows until the answer arrives, then 15 vertical sliders labelled `20` … `16k` at the desired gains

#### Scenario: Only the released band is sent
- **WHEN** the user drags the 80 Hz slider from 3 to 5 and releases it
- **THEN** nothing is sent while dragging and one `PUT /audio/rooms/12/eq` with `{"bands": {"80": 5}}` is sent on release

#### Scenario: Changes during a running write are merged
- **WHEN** a write for 80 Hz is in flight and the user releases 125 Hz at 4 and then 200 Hz at 2
- **THEN** after the first write ends exactly one more `PUT` is sent with `{"bands": {"125": 4, "200": 2}}`

#### Scenario: Crossover room
- **WHEN** the user taps "Wohn-Esszimmer" and the EQ answers `capability: "crossover"`, `crossover: 80` and one satellite reports `HF 90Hz`
- **THEN** the panel shows *Flat* and 60 … 150 with 80 selected, lists both satellites and the sub with their roles and presets, and marks the satellite at `HF 90Hz`

#### Scenario: Choosing Flat
- **WHEN** the user chooses *Flat* in the crossover panel
- **THEN** `PUT /audio/rooms/13/eq` is sent with `{"crossover": null}`

#### Scenario: Reset asks first
- **WHEN** the user taps *Hauskurve* in the "Bad" panel
- **THEN** nothing is sent until the user confirms in the panel, then `POST /audio/rooms/12/eq/reset` is sent and the EQ is read again after the `204`

#### Scenario: Speaker does not answer
- **WHEN** `GET /audio/rooms/12/eq` answers `503` with reason `10.10.195.67 did not answer`
- **THEN** the panel shows that reason, its controls are disabled, and *retry* reads the EQ again

#### Scenario: Write partly failed
- **WHEN** a `PUT` answers `502` with a reason
- **THEN** the sliders keep the sent values and a warning with the reason is shown

#### Scenario: Change from another kiosk
- **WHEN** the "Bad" panel is open, no write of its own is running, and an SSE `audio-eq-changed` with `roomId: 12` arrives
- **THEN** the panel reads `GET /audio/rooms/12/eq` again and shows the new gains

#### Scenario: Event for another room
- **WHEN** the "Bad" panel is open and an SSE `audio-eq-changed` with `roomId: 13` arrives
- **THEN** nothing is read

#### Scenario: Tool switch closes the panel
- **WHEN** the "Bad" EQ panel is open and the user chooses the Volume tool
- **THEN** the panel closes

### Requirement: The server's state is shown, not the tap

Rooms and stream chips SHALL show the state the server reports. While a request of a room for one tool
is in flight, the same tool SHALL NOT send another request for that room. When a request fails,
the GUI SHALL show one short error message, as for the audio bar's commands, and the room SHALL
keep showing the server's state.

#### Scenario: Double tap
- **WHEN** the user taps a room twice with the Group tool before the first request has answered
- **THEN** only one request is sent

#### Scenario: Request fails
- **WHEN** the server answers a manual-mute request with an error
- **THEN** one error message is shown and the room keeps its hatching as the state reports it

### Requirement: Usable without the plan

When the floor plan image or the light appliances cannot be loaded, the region Haus of the Audio tool SHALL
show every room as a room chip instead, with all audio tools working on the chips and the stream
chips unchanged. When
no audio state is available, the Audio tool SHALL show the same "audio unavailable" look as the bar,
with all controls disabled.

#### Scenario: Appliances fail to load
- **WHEN** loading the light appliances fails
- **THEN** every audio room is shown as a room chip and the Mute tool still mutes a room on tap

### Requirement: Web players are not on the plan

Web players SHALL NOT be drawn on the floor plan, not be shown as room chips below it, and not be
affected by the mute, group, light or volume tools, because they belong to no room. They SHALL be
reachable only through their stream chips.

#### Scenario: No area for a web player
- **WHEN** the state lists a web player
- **THEN** the plan shows no area and no chip for it, and the Group tool cannot put it into the main group

### Requirement: Audio is a tool of the plan

Audio SHALL be a tool of the kiosk plan page (capability `kiosk-plan-tools`), not a popup. Choosing
the tool Audio, or tapping the audio bar's target selector on any kiosk page, SHALL show the plan
with the tool bar replaced by the six audio tools and the action "Alle zusammen", preceded by a back arrow. Chosen inside the
plan, Audio SHALL keep the view shown; opened from another page it SHALL show the region Haus, or
the ground floor on a narrow screen. In the region Haus the audio rooms SHALL be drawn on the three
floors, and under the map SHALL stand the row of room chips, if any, and the row of stream chips.
At 1024 × 600 px tool bar, the whole house plan and both rows SHALL be visible between info bar
and audio bar without scrolling. Each time the Audio tool is entered, the audio tool Group
SHALL be active. An error message SHALL NOT leave the Audio tool.

#### Scenario: Kiosk tablet
- **WHEN** the Audio tool shows the region Haus at 1024 × 600 px
- **THEN** the audio tools, the whole house plan and the stream chips are visible without scrolling, and the audio bar is below them

#### Scenario: From the tool bar
- **WHEN** the tool Licht shows the region Haus and the user taps the tool "Audio"
- **THEN** the same plan shows the audio rooms and the tool bar shows the back arrow and the six audio tools

#### Scenario: From the audio bar
- **WHEN** the Personen page is open and the user taps the target selector of the audio bar
- **THEN** the plan opens in the Audio tool with the region Haus

#### Scenario: Entered on Group
- **WHEN** the user leaves the Audio tool with the audio tool Volume active and enters it again
- **THEN** the audio tool Group is active

#### Scenario: Error message
- **WHEN** an error message is shown in the Audio tool and the user taps the message
- **THEN** the Audio tool stays as it is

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

### Requirement: Audio on the site overview and in the gardens

In the site overview the Audio tool SHALL draw every audio room with a plan area as a filled area
in the colour of its stream on the ground floor or on its inset, display only; a tap SHALL open
the region or floor below it, as for the other tools, and each row of the region list SHALL say
how many rooms of the region play or that it is silent. In a garden region the rooms of the house
inside the cut-out SHALL be shown in the same way under the frame "Haus öffnen". Audio rooms
SHALL be operated only in the region Haus and on the single floors. A garden region without audio
rooms of its own SHALL show its map, the text that the region has no audio zones, and the stream
chips. The audio tools SHALL stay visible in every view.

#### Scenario: Overview
- **WHEN** the Audio tool shows the site overview while three rooms of the house play the main group
- **THEN** these rooms are filled in the main group's colour at their place and the row "Haus" says that three rooms play

#### Scenario: Tap in the overview
- **WHEN** the user taps a room on the basement inset with the audio tool Mute active
- **THEN** the region Haus opens and no request is sent

#### Scenario: Garden without zones
- **WHEN** the Audio tool shows the region Pool-Garten and no audio room lies in it
- **THEN** the map, the text that the region has no audio zones and the stream chips are shown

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

### Requirement: Room labels

A room's name on the map SHALL stand on a dark, partly transparent ground in light text of at
least 14 px, not on a white label, so that the room's fill colour stays the strongest colour of
the room. The label SHALL have a text contrast of at least 4.5:1 on its ground.

The name SHALL always be shown whole, in every audio tool, on the map and on a room chip. In the
Balance tool the map SHALL name only the rooms with a balance, and in the EQ tool only the rooms
with an EQ; a room the tool cannot operate SHALL carry no label there.

In the Group and the Light tool, where one looks why a room does not play, the label SHALL also
show the room's state: the mute symbol while the room is muted and a bulb while the room is
linked to its lights. On the map the symbols SHALL stand in a line above the name, so the label is
never wider than the name; on a room chip they stand before it. The Volume, Mute, Balance and EQ
tools SHALL NOT show these symbols. What a tool marks itself (the pin, the volume level, the
Balance and EQ symbols) SHALL stand beside or below the label.

#### Scenario: Label on a coloured room
- **WHEN** the Group tool shows "Wohn-Esszimmer" filled in the main group's colour
- **THEN** its name is light text on a dark ground and no label has a white ground

#### Scenario: State in the Group and Light tools
- **WHEN** the Group or the Light tool shows the muted, light-linked room "Klo"
- **THEN** its label shows the mute symbol and the bulb in a line above the name "Klo"

#### Scenario: Name only in the Volume tool
- **WHEN** the Volume tool shows "Bad", muted and linked to its lights, at level 40
- **THEN** its label shows the name "Bad" without symbols, and the level 40 stands below it

#### Scenario: Only operable rooms in Balance and EQ
- **WHEN** the Balance tool is shown, "Wohn-Esszimmer" has a balance and "Bad" has none
- **THEN** "Wohn-Esszimmer" is named above the Balance symbol and "Bad" carries no label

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
