# kiosk-audio-bar Specification

## Purpose

Gives every kiosk page a compact music player bar at the bottom, so everyday control of the house
audio (what plays where, how loud, which track, which station) is one tap away without opening the
full Music Assistant UI.

## Requirements

### Requirement: Bar on every kiosk page except the audio page

While the kiosk frame is shown, the app SHALL show the audio bar fixed to the bottom edge of the
viewport on every kiosk page, except on the kiosk audio page (`/app/kioskaudio`), which keeps the
full embedded Music Assistant UI without the bar. Outside the kiosk frame the bar SHALL NOT be
shown. Page content SHALL NOT be hidden behind the bar: the scrollable content area SHALL end
above it. Nothing SHALL float between page content and bar: the settings button has its place in
the page header and in the overview's last row (see `kiosk-frame`).

#### Scenario: Bar on the overview
- **WHEN** the user is on `/app/kioskoverview`
- **THEN** the audio bar is visible at the bottom of the viewport

#### Scenario: Bar hidden on the audio page
- **WHEN** the user opens `/app/kioskaudio`
- **THEN** the audio bar is not shown and the embedded Music Assistant UI keeps its full area

#### Scenario: Bar hidden outside kiosk mode
- **WHEN** a classic page is open
- **THEN** the audio bar is not shown

#### Scenario: Bar after a reload
- **WHEN** a kiosk sub page such as the events page is reloaded
- **THEN** the audio bar is shown

#### Scenario: Last content stays reachable
- **WHEN** a kiosk page is scrolled to its end
- **THEN** its last element is fully visible above the bar
- **AND** no button covers it

### Requirement: Lower link tiles and bar height

Every kiosk link tile outside the overview SHALL be 60 px high (it was 82 px before change
`kiosk-audio-bar`), with its icon placed beside the text instead of above it, and its text still
readable on one line where it fit before. The navigation tiles of the overview follow
`kiosk-overview-tiles` instead. The audio bar SHALL be 60 px high (it was 41 px before change
`kiosk-overview-room-for-audio-bar`), on every screen width.

#### Scenario: Link tile height lowered
- **WHEN** a kiosk page other than the overview with link tiles is shown
- **THEN** each link tile is 60 px high (±2 px)
- **AND** the audio bar is 60 px high (±2 px)

#### Scenario: Overview still fits the tablet
- **WHEN** the kiosk overview is shown at 1024 × 600 px
- **THEN** the last row of tiles ends above the audio bar
- **AND** the page does not scroll

### Requirement: Bar controls

The bar SHALL show, in this order from left to right: the target selector, the cover of the current item, the
current title and artist, previous track, back 10 s, play/pause, forward 10 s, next track, the shuffle toggle, a
draggable progress slider, a volume control, a radio button and an audiobooks button. All commands SHALL go to the
currently selected target. The ±10 s buttons SHALL seek to the current interpolated position
±10 s, clamped to `0..duration`. Releasing the progress slider SHALL seek to the released
position. The volume control SHALL set the target's volume (the main group's volume for the main
group, the room's volume for a solo room). Play/pause SHALL show "pause" while the target is
playing and "play" otherwise. When the target has no track, the title area SHALL show a neutral
"nothing playing" text and the seek controls SHALL be disabled. When the track has no duration
(e.g. a radio stream), the ±10 s buttons SHALL be disabled and the place of the progress slider
SHALL show the word "Live" instead of a slider.

While the current item is an audiobook (its track URI starts with `library://audiobook/`) or a
podcast episode (its track URI's scheme is followed by `podcast_episode/`), the skip buttons SHALL skip ±30 s instead of
±10 s, clamped to `0..duration`. While the current item is an audiobook with at least two
chapters, once its chapter list is loaded:
- the title area SHALL show the current chapter's name, and its subtitle SHALL show the book's
  name and authors;
- the current chapter SHALL be the last chapter whose `start` is at or before the interpolated
  position;
- the progress slider SHALL span the current chapter and show the position within it, and
  releasing it SHALL seek to the chapter's `start` plus the released value;
- previous SHALL seek to the start of the current chapter when the position is more than 3 s
  into it, and otherwise to the start of the previous chapter (on the first chapter: to 0);
- next SHALL seek to the start of the next chapter, and SHALL be disabled on the last chapter.

A chapter without `end` SHALL end at the book's `duration`. While the chapter list is not
loaded, or could not be loaded, or for a book with fewer than two chapters, the bar SHALL behave
as for a plain track, with ±30 s, except that previous SHALL seek to 0 instead of sending the
queue command. For a podcast episode, previous and next SHALL stay queue commands.

The shuffle toggle SHALL show the selected target's shuffle mode (`playback.shuffle` in the audio
state), not a choice stored on the device. Tapping it SHALL send
`PUT /audio/targets/{targetId}/shuffle` with `{enabled: <the opposite of the shown mode>}` at
once, whether or not the target is playing. After the tap the toggle SHALL show the requested
mode until a state reports that mode or about 3 s have passed, and then SHALL show the state's
mode again. The toggle SHALL be disabled while the audio state is unavailable. It SHALL stay
usable while a radio station plays. A failed switch SHALL show a short error message, and the
toggle SHALL show the state's mode again.

#### Scenario: Pause the main group
- **WHEN** the main group is the target and is playing, and the user taps pause
- **THEN** the GUI sends `POST /audio/targets/{mainGroup.targetId}/pause`
- **AND** the button shows "play" once the next state reports `paused`

#### Scenario: Skip forward 10 seconds
- **WHEN** the interpolated position is 62 s of a 200 s track and the user taps +10 s
- **THEN** the GUI sends `POST /audio/targets/{targetId}/seek` with `{position: 72}`

#### Scenario: Skip forward near the end
- **WHEN** the interpolated position is 195 s of a 200 s track and the user taps +10 s
- **THEN** the GUI sends a seek with `{position: 200}`

#### Scenario: Seek with the slider
- **WHEN** the user drags the progress slider to 1:30 and releases it
- **THEN** the GUI sends one seek with `{position: 90}`

#### Scenario: Radio stream without duration
- **WHEN** the target plays a track whose `duration` is `null`
- **THEN** the ±10 s buttons are disabled and "Live" stands in the place of the progress slider
- **AND** play/pause, previous, next, shuffle and volume remain usable

#### Scenario: Command fails
- **WHEN** a playback command answers with an error
- **THEN** the GUI shows a short error message and the bar keeps showing the last known state

#### Scenario: Shuffle shows the player's mode
- **WHEN** the selected target's state reports `shuffle: true`, set from another device or the MA UI
- **THEN** the bar's shuffle toggle is on

#### Scenario: Turn shuffle on while playing
- **WHEN** the target plays a playlist unshuffled and the user taps the shuffle toggle
- **THEN** the GUI sends `PUT /audio/targets/{targetId}/shuffle` with `{enabled: true}`
- **AND** the toggle is on at once and stays on when the next state reports `shuffle: true`

#### Scenario: Switch not confirmed
- **WHEN** the user turned shuffle on and no state reports `shuffle: true` within about 3 s
- **THEN** the toggle shows the state's mode (off) again

#### Scenario: Switch fails
- **WHEN** the shuffle switch answers with an error
- **THEN** the GUI shows a short error message and the toggle shows the state's mode

#### Scenario: Other target selected
- **WHEN** the main group shuffles, a solo room does not, and the user selects that room as the target
- **THEN** the bar's shuffle toggle is off

#### Scenario: Skip forward 30 seconds in an audiobook
- **WHEN** an audiobook plays at an interpolated position of 600 s and the user taps forward
- **THEN** the GUI sends a seek with `{position: 630}`

#### Scenario: Chapter shown in the bar
- **WHEN** an audiobook with chapters starting at 0, 900 and 1800 s plays at 1000 s
- **THEN** the title area shows the second chapter's name and the book's name and authors
- **AND** the progress slider spans 900..1800 and shows 100 s

#### Scenario: Previous within a chapter
- **WHEN** that audiobook plays at 1000 s and the user taps previous
- **THEN** the GUI sends a seek with `{position: 900}` and no `previous` command

#### Scenario: Previous at a chapter start
- **WHEN** that audiobook plays at 902 s and the user taps previous
- **THEN** the GUI sends a seek with `{position: 0}`

#### Scenario: Next chapter
- **WHEN** that audiobook plays at 1000 s and the user taps next
- **THEN** the GUI sends a seek with `{position: 1800}` and no `next` command

#### Scenario: Last chapter
- **WHEN** that audiobook plays at 2000 s
- **THEN** the next button is disabled

#### Scenario: Chapters not available
- **WHEN** an audiobook plays and its chapter list request fails
- **THEN** the bar shows the track title, the slider spans the whole book, and the skip buttons skip ±30 s

#### Scenario: Previous on a book without chapter mode
- **WHEN** an audiobook whose chapter list could not be loaded plays at 600 s and the user taps previous
- **THEN** the GUI sends a seek with `{position: 0}` and no `previous` command

#### Scenario: Podcast episode
- **WHEN** a podcast episode plays and the user taps next
- **THEN** the GUI sends `POST /audio/targets/{targetId}/next`
- **AND** the skip buttons skip ±30 s

### Requirement: Target selector opens the Audio tool of the plan

The target selector SHALL show the colour and name of the selected target. Tapping it SHALL open
the Audio tool of the kiosk plan (capability `kiosk-audio-plan-popup`), which lists one stream
chip for the main group, one for every available solo room and one for every web player, and
lets the user pick one of them as the target. The main group SHALL have its own fixed colour that is distinct
from all room colours; each room SHALL be shown in its `color` from the server. Web players SHALL
share one fixed web player colour that is distinct from the main group colour, the room fallback
colours and the unavailable grey, and SHALL be shown with a web player icon instead of the
speaker or speaker-group icon. A web player SHALL be named by its `name` from the server (the name
MA gives it, which can be changed in MA). Only the main group, rooms that are currently solo and
available, and web players that are currently in the state and available SHALL be selectable as
target. Room volume, group membership, mute and light link SHALL be changed on the plan of the
Audio tool, not in a list.

A web player is a Music Assistant player that is not configured for any room and that the server
reports in the audio state's `players` list (browser tabs running the MA web UI, the MA mobile app
or the MA PWA). Web players SHALL always be solo targets; the GUI SHALL NOT offer to group them.
When the server sends no `players` list, there SHALL be no web players.

#### Scenario: Pick a solo room
- **WHEN** the room "Küche" is solo and available and the user taps its stream chip in the Audio tool
- **THEN** the bar shows "Küche" in Küche's colour
- **AND** following commands go to Küche's `targetId`

#### Scenario: Grouped room is not a target
- **WHEN** the room "Bad" is grouped
- **THEN** the Audio tool shows no stream chip for "Bad" and "Bad" is filled in the main group's colour on the plan

#### Scenario: Main group colour is distinct
- **WHEN** the selected target is the main group
- **THEN** the bar shows the main group's colour, which differs from every room colour in the state

#### Scenario: Pick a web player
- **WHEN** the state lists the web player "Web (Firefox on Linux)" and the user taps its stream chip in the Audio tool
- **THEN** the bar shows "Web (Firefox on Linux)" with the web player icon in the web player colour
- **AND** play, pause, next, previous, seek, volume, the queue popup and the playlist editor's play button act on that player's `targetId`

#### Scenario: Server without web players
- **WHEN** the server's audio state has no `players` field
- **THEN** the Audio tool shows the main group and the solo rooms only and the bar works as before

### Requirement: Target remembered per device

The selected target SHALL be remembered on the device across page changes and reloads, and SHALL
NOT be shared with other devices. When nothing is remembered, when the remembered room no longer
exists, is grouped again or is not available, the bar SHALL control the main group. When browser
storage is unavailable the bar SHALL still work and default to the main group.

When the remembered target is a web player that is not in the state or not available, the bar
SHALL control the main group without any notice, and a queue popup open for that web player SHALL
switch to the main group's queue. Unlike a room, the remembered web player SHALL be kept: as soon
as a web player with the same `targetId` is in the state and available again, the bar SHALL
control it again. Choosing another target SHALL replace the remembered web player.

#### Scenario: Selection survives a reload
- **WHEN** the user selected the solo room "Küche" and reloads the page
- **THEN** the bar controls "Küche" again

#### Scenario: Remembered room rejoined the group
- **WHEN** the remembered room is put back into the main group (from any device)
- **THEN** the bar switches to the main group

#### Scenario: Storage blocked
- **WHEN** reading or writing browser storage throws
- **THEN** the bar controls the main group and selecting a target still works for the current page session

#### Scenario: Web player tab closed
- **WHEN** the bar controls the web player "Web (Firefox on Linux)" and its browser tab is closed, so the server drops it from `players`
- **THEN** the bar controls the main group and shows its name and colour, without a message
- **AND** a queue popup open at that moment shows the main group's queue

#### Scenario: Web player comes back
- **WHEN** the remembered web player was gone and a web player with the same `targetId` appears in the state again
- **THEN** the bar controls that web player again

#### Scenario: Web player gone at reload
- **WHEN** the remembered target is a web player and the page is reloaded while that player is not in the state
- **THEN** the bar controls the main group and the remembered web player is kept

#### Scenario: Another choice replaces the web player
- **WHEN** the remembered web player is gone, the bar controls the main group and the user taps the main group's card
- **THEN** the main group is remembered and the web player is not selected again when it comes back

### Requirement: Queue and playlist popup

Tapping the title area SHALL open a popup showing the selected target's current queue with the
playing entry highlighted, and a list of playlists. Tapping a queue entry SHALL play that entry
(`POST /audio/targets/{targetId}/queue/play` with its index). The queue section SHALL have a
shuffle toggle at its top, on every width, which behaves like the bar's shuffle toggle
(requirement "Bar controls"): it shows the selected target's `playback.shuffle` and switches the
target's shuffle mode at once. The playlist section SHALL have no shuffle toggle. Tapping a
playlist SHALL replace the queue with that playlist (`POST /audio/targets/{targetId}/playMedia`
with `{uri: <the playlist's URI>}`, without a `shuffle` field), so the target's current shuffle
mode applies. The playlist the target plays SHALL be marked in the list: the playlist whose URI
equals the target's `playback.sourceUri`; when `sourceUri` is null or matches no listed playlist,
none SHALL be marked. The popup SHALL reload the queue when the target's track, `queueIndex`,
`sourceUri` or `shuffle` changes while it is open. The playlist section SHALL have an
edit-playlists button that opens the playlist editor; when the editor closes, the popup SHALL
reload its queue and its playlist list.

While the popup is open, including while the playlist editor is open over it, it SHALL also
reload the queue when the server sends `audio-queue-changed` with the selected target's
`targetId`, when the server sends `audio-playlist-changed`, and after the SSE connection is
established again; on `audio-playlist-changed` and after a reconnect it SHALL also reload the
playlist list. Events arriving within about 300 ms of each other SHALL lead to one reload. Such a
background reload SHALL keep the shown queue and list while it runs and when it fails.
`audio-queue-changed` for another target SHALL NOT reload the queue.

#### Scenario: Jump to a queue entry
- **WHEN** the popup shows a queue of 12 entries and the user taps entry 5 (index 4)
- **THEN** the GUI sends `POST /audio/targets/{targetId}/queue/play` with `{index: 4}`

#### Scenario: Switch playlist
- **WHEN** the user taps the playlist "Abendessen" in the popup
- **THEN** the GUI sends `playMedia` for the selected target with `{uri: <Abendessen's URI>}` and no `shuffle` field

#### Scenario: Switch playlist shuffled
- **WHEN** the selected target reports `shuffle: true` and the user taps the playlist "Abendessen"
- **THEN** the GUI sends `playMedia` with that playlist's URI and no `shuffle` field
- **AND** the popup's shuffle toggle stays on

#### Scenario: One shuffle choice
- **WHEN** the user turns shuffle on with the bar's toggle and opens the queue popup
- **THEN** the popup's shuffle toggle is on, because both show the same target's mode

#### Scenario: Shuffle in the queue section
- **WHEN** the popup is open at 390 px width and the selected target does not shuffle
- **THEN** the queue section shows the shuffle toggle off
- **AND** tapping it sends `PUT /audio/targets/{targetId}/shuffle` with `{enabled: true}`

#### Scenario: No shuffle toggle at the playlists
- **WHEN** the popup is open
- **THEN** the playlist section shows no shuffle toggle

#### Scenario: Shuffle change reloads the queue
- **WHEN** the popup is open and the target's `shuffle` changes from false to true
- **THEN** the popup reloads the queue

#### Scenario: Empty queue
- **WHEN** the target's queue is empty
- **THEN** the popup shows a short "queue empty" text, still shows the shuffle toggle and still lists the playlists

#### Scenario: Open the playlist editor
- **WHEN** the user taps the edit-playlists button in the popup
- **THEN** the playlist editor opens

#### Scenario: Playlists reloaded after editing
- **WHEN** the user created a playlist in the editor and closes it
- **THEN** the popup's playlist list is reloaded and contains the new playlist

#### Scenario: Queue follows an edit of the playing playlist
- **WHEN** the selected target plays playlist P, the user adds a track to P in the editor and the server sends `audio-queue-changed` for that target
- **THEN** the popup reloads the queue and, once the editor is closed, shows the added track at the end

#### Scenario: Queue reloaded when the editor closes
- **WHEN** the user closes the playlist editor
- **THEN** the popup reloads its queue as well as its playlist list

#### Scenario: Other target
- **WHEN** the server sends `audio-queue-changed` for a target other than the selected one
- **THEN** the popup does not reload its queue

#### Scenario: Burst of events
- **WHEN** `audio-playlist-changed` and `audio-queue-changed` for the selected target arrive within 300 ms
- **THEN** the popup reloads its queue once

#### Scenario: Background reload fails
- **WHEN** a reload triggered by an event fails
- **THEN** the popup keeps showing the queue it had

#### Scenario: Current playlist marked
- **WHEN** the selected target's state has `sourceUri` equal to the URI of the playlist "Abendessen"
- **THEN** "Abendessen" is marked in the popup's playlist list and no other playlist is

#### Scenario: No source
- **WHEN** the selected target's `sourceUri` is null, for example after a track was added to its queue
- **THEN** no playlist is marked

#### Scenario: Source change reloads the queue
- **WHEN** the popup is open and the target's `sourceUri` changes from null to a playlist's URI
- **THEN** the popup reloads the queue

### Requirement: Playlist filter in the queue popup

The playlist section of the queue and playlist popup SHALL have a clearable text field above the
playlist list. While it holds text, the list SHALL show only the playlists whose name contains
that text, ignoring case and leading or trailing whitespace; the filtering SHALL happen on the
client on every keystroke, without a debounce, a minimum length or a server request. An empty
field SHALL show all playlists. The field SHALL be empty every time the popup opens, and it SHALL
NOT take focus by itself when the popup opens. When the filter leaves no playlist, the section
SHALL show a "no matching playlists" text instead of the list. The filter SHALL NOT affect the
queue section.

#### Scenario: Narrow the list
- **WHEN** the popup lists the playlists "Radio", "Abendessen" and "Rock Classics" and the user types "ra" into the filter
- **THEN** only "Radio" is listed

#### Scenario: Case is ignored
- **WHEN** the user types "ROCK"
- **THEN** "Rock Classics" is listed

#### Scenario: Clearing shows all
- **WHEN** the filter holds "ra" and the user taps its clear button
- **THEN** all playlists are listed again

#### Scenario: No match
- **WHEN** the user types "xyz" and no playlist name contains it
- **THEN** the playlist section shows the "no matching playlists" text
- **AND** the queue section still shows the queue

#### Scenario: Reset on reopen
- **WHEN** the user typed "ra", closes the popup and opens it again
- **THEN** the filter is empty and all playlists are listed

#### Scenario: No keyboard on open
- **WHEN** the popup opens
- **THEN** the filter field does not have focus

#### Scenario: Filter survives a reload of the list
- **WHEN** the filter holds "ra" and the playlist list is reloaded after the playlist editor closes
- **THEN** the filter still holds "ra" and applies to the reloaded list

### Requirement: Queue popup layout

At widths of 960 px and more, the queue and playlist popup SHALL show the queue and the playlist
section side by side, the queue on the left and the playlist section on the right, each in its
own column that scrolls on its own. The playlist section's head (heading) and its filter field
SHALL stay visible at the top of their column while the playlist list scrolls. The queue
section's shuffle toggle SHALL stay visible at the top of its column while the queue scrolls.
Below 960 px, the popup SHALL show the queue first, with the shuffle toggle above it, and the
playlist section below it in one scrolling list. At 390, 800 and 1280 px width the popup SHALL
have no horizontal scrolling.

#### Scenario: Wide layout
- **WHEN** the popup is opened at 1280 px width with a queue of 40 entries and 20 playlists
- **THEN** the queue and the playlist list are visible next to each other, the queue on the left

#### Scenario: Columns scroll on their own
- **WHEN** the popup is open at 1280 px width and the user scrolls the queue to its end
- **THEN** the playlist column does not move
- **AND** the queue's shuffle toggle stays visible above the queue

#### Scenario: Playlist head stays visible
- **WHEN** the popup is open at 1280 px width and the user scrolls the playlist list down
- **THEN** the playlist heading and the filter field stay visible above the list

#### Scenario: Narrow layout
- **WHEN** the popup is opened at 800 px width
- **THEN** the shuffle toggle is shown above the queue and the playlist section below the queue, in one scrolling list

#### Scenario: Phone width
- **WHEN** the popup is opened at 390 px width
- **THEN** it shows the queue with the playlist section below and has no horizontal scrolling

### Requirement: Radio quick select popup

Tapping the radio button SHALL open a popup with the stations from `GET /audio/radio` (at most 12,
in server order), each as a tile with its image when present and its name. When the server sends
more than 12 stations, the popup SHALL show the first 12 and drop the rest. The popup SHALL have
the width of the other popups (`kiosk-popups`, "Place of a popup"). At 1024 px width a tile SHALL
be 228 × 128 px (±4 px), four in a row; on narrower screens the tiles SHALL share the width in
fewer columns, at least two. On the kiosk display the popup SHALL show twelve stations without
scrolling. A station's name SHALL be shown without everything from the first " | " on, on at most
two lines, cut with an ellipsis only after the second line; its accessible name SHALL be the
shortened name. A station without image SHALL show a grey tile of the same size with the radio
symbol. The station the selected target plays (its URI equals the target's `playback.sourceUri`
or the URI of its track) SHALL be marked by a light blue edge and by the playing bars of the
requirement "Cover and playing mark". Tapping a station SHALL play it on the selected target via
`playMedia` with the station's URI and close the popup. When the server returns no stations, the
popup SHALL say that no stations are configured.

#### Scenario: Play a station
- **WHEN** the user opens the radio popup and taps "Ö1"
- **THEN** the GUI sends `POST /audio/targets/{targetId}/playMedia` with Ö1's URI
- **AND** the popup closes

#### Scenario: Twelve stations
- **WHEN** `GET /audio/radio` answers 13 stations
- **THEN** the popup shows the first 12 in server order
- **AND** the 13th station is not shown

#### Scenario: Twelve stations fit on the kiosk display
- **WHEN** the popup shows 12 stations at 1024 × 600 px
- **THEN** all 12 tiles are fully visible without scrolling the popup, four in a row, each 228 × 128 px (±4 px)
- **AND** the popup ends above the audio bar

#### Scenario: Shortened name
- **WHEN** the server names a station "Hitradio Ö3 | ORF | HQ"
- **THEN** its tile reads "Hitradio Ö3"

#### Scenario: Long name
- **WHEN** a station is named "Austrian Rock Radio"
- **THEN** the name is fully readable on one or two lines

#### Scenario: Station without image
- **WHEN** a station has no image
- **THEN** its tile is grey, shows the radio symbol and has the size of the other tiles

#### Scenario: Playing station
- **WHEN** the selected target plays "FM4" and the user opens the radio popup
- **THEN** the tile of "FM4" has a light blue edge and the playing bars, and no other tile has them

#### Scenario: No stations
- **WHEN** `GET /audio/radio` answers an empty list
- **THEN** the popup shows that no radio stations are configured

### Requirement: Locally interpolated position

While the target is `playing`, the bar SHALL advance the shown position every second as
`elapsed + (now − elapsedAt)`, clamped to `0..duration`; while `paused` or `idle` it SHALL show
`elapsed` unchanged. While the user drags the progress slider, incoming state updates SHALL NOT
move the knob; after release the knob SHALL stay at the released position until a newer state
arrives or 3 seconds pass.

#### Scenario: Position advances without events
- **WHEN** the last state reported `playing`, `elapsed: 30` and no further event arrives for 5 s
- **THEN** the bar shows about 0:35

#### Scenario: Drag is not disturbed
- **WHEN** the user is dragging the slider and an `audio-state` event arrives
- **THEN** the knob stays under the user's finger

### Requirement: Live state with fallback

The bar SHALL take its state from `audio-state` SSE events and SHALL additionally load
`GET /audio/state` when it first appears, when the SSE connection is (re)established, when the
display wakes up, and periodically as a safety net. When no state can be loaded (audio backend not
reachable or not deployed), the bar SHALL stay visible in a disabled "audio unavailable" look,
without error popups on every retry, and SHALL recover by itself once state arrives.

#### Scenario: Track change from another device
- **WHEN** another device skips to the next track on the main group
- **THEN** the bar controlling the main group shows the new title within about a second, without a reload

#### Scenario: Backend not reachable
- **WHEN** `GET /audio/state` fails and no `audio-state` event has arrived
- **THEN** the bar shows its "audio unavailable" look with all controls disabled
- **AND** no error message is shown for the repeated background attempts

#### Scenario: Recovery
- **WHEN** the bar is in its "audio unavailable" look and a valid state arrives
- **THEN** the bar shows that state with its controls enabled

### Requirement: Usable on tablet, mobile and PC widths

The bar SHALL fit the viewport width without horizontal scrolling on tablet, mobile and PC
widths. On narrow widths (below 600 px) the ±10 s buttons, previous track and the shuffle toggle
SHALL be omitted and the title SHALL be truncated with an ellipsis; target selector, play/pause,
next, progress slider, volume, radio and the audiobooks button SHALL remain available. On narrow widths shuffle SHALL
stay reachable through the queue popup (requirement "Queue and playlist popup"). The popups SHALL
fit the viewport on every width and be closable with an explicit close control. The plan of the
Audio tool follows the views of `kiosk-site-plan` on every width and SHALL NOT scroll the page
sideways.

#### Scenario: Phone width
- **WHEN** the kiosk is shown at 390 px width
- **THEN** the bar has no horizontal scroll and shows target, title, play/pause, next, slider, volume, radio and the audiobooks button
- **AND** the bar shows no shuffle toggle

#### Scenario: Shuffle on the bar from tablet width
- **WHEN** the kiosk is shown at 800 px width
- **THEN** the bar shows the shuffle toggle between next track and the progress slider

#### Scenario: Popup on phone
- **WHEN** the Audio tool is opened at 390 px width
- **THEN** the ground floor is shown over the width, the page has no horizontal scroll, and the back arrow leaves the Audio tool

### Requirement: Live volume while dragging

Every volume control of the kiosk audio UI - the bar's volume slider and the Volume tool's
room drag on the plan of the Audio tool - SHALL change the volume while
it is being dragged, not only when it is released. While a control is dragged, the GUI SHALL
send the level under the finger to the same endpoint the control uses on release
(`PUT /audio/targets/{targetId}/volume` for the bar,
`PUT /audio/rooms/{roomId}/volume` for a room on the plan), at most one request every 200 ms and
with at most one request of that control in flight at a time. Levels passed over while a request
is in flight or within the 200 ms SHALL be dropped, except that the newest level SHALL be sent as
soon as both allow it. On release the GUI SHALL make sure the released level is the last level
sent for that control; it SHALL NOT send it a second time when it already was. The number shown
for a control SHALL follow the finger while dragging. After release the control SHALL keep
showing the released level until the state reports that level for the target or room, or until
3 s have passed; states reporting other levels in between (echoes of levels sent during the drag)
SHALL NOT move it. A failed request for an intermediate level SHALL NOT show a message; a failed
request for the released level SHALL show the usual short error message.

#### Scenario: Volume changes while dragging
- **WHEN** the user presses the bar's volume slider at 20 and slowly drags it to 60 over one second without releasing
- **THEN** the GUI sends several `PUT /audio/targets/{targetId}/volume` requests with rising levels during the drag
- **AND** no two of them start less than 200 ms apart
- **AND** the shown number follows the finger

#### Scenario: Released level is the last one sent
- **WHEN** the user drags a room on the plan with the Volume tool quickly from 30 to 75 and releases it at 75
- **THEN** the last `PUT /audio/rooms/{roomId}/volume` sent for that room has `{level: 75}`

#### Scenario: No duplicate on release
- **WHEN** the last level sent during the drag was 50 and the user releases the control at 50
- **THEN** the GUI sends no further volume request for that control

#### Scenario: Echo of an intermediate level
- **WHEN** the user released the bar's volume slider at 70 and a state then arrives reporting volume 55 from an earlier request of the drag
- **THEN** the slider keeps showing 70
- **AND** it shows the state's volume again once a state reports 70 or 3 s have passed

#### Scenario: Tap without dragging
- **WHEN** the user taps the bar's volume slider at 40 without dragging
- **THEN** the GUI sends one volume request with `{level: 40}`

#### Scenario: Intermediate request fails
- **WHEN** a volume request sent during a drag answers with an error and the request for the released level succeeds
- **THEN** no error message is shown

### Requirement: Size of the bar's volume slider

The vertical volume slider in the bar's volume menu SHALL be 300 px long, or as long as fits when
the viewport is less than 429 px high (viewport height minus 129 px), so the menu stays fully
visible above the 60 px bar. Its track SHALL be 6 px and its thumb 24 px wide, the form of the sliders of Balance and EQ
(`kiosk-audio-plan-popup`), and the slider 36 px wide.

#### Scenario: Tablet
- **WHEN** the user opens the volume menu on a 1024 × 768 screen
- **THEN** the slider is 300 px long and 36 px wide, with a 6 px track and a 24 px thumb

#### Scenario: Phone landscape
- **WHEN** the user opens the volume menu on an 844 × 390 screen
- **THEN** the slider is 261 px long and the whole menu is visible above the bar

### Requirement: Size of the bar's buttons

Every icon button of the bar (previous, back, play/pause, forward, next, shuffle, volume, radio,
audiobooks) SHALL fill the bar's full height. Its width SHALL be 56 px from 960 px viewport width
up, 44 px from 600 px up to 960 px, and 36 px below 600 px. Its icon SHALL be 28 px from 600 px
viewport width up and 24 px below. The bar SHALL still fit the viewport width without horizontal
scrolling (requirement "Usable on tablet, mobile and PC widths"); the title and the progress slider
SHALL give up width before any button does.

#### Scenario: Tablet
- **WHEN** the kiosk is shown at 1020 × 590 px
- **THEN** each icon button of the bar is 56 px wide and 60 px high (±2 px) with a 28 px icon
- **AND** the bar has no horizontal scroll

#### Scenario: Small tablet
- **WHEN** the kiosk is shown at 800 px width
- **THEN** each icon button of the bar is 44 px wide
- **AND** the bar has no horizontal scroll and still shows the shuffle toggle

#### Scenario: Phone
- **WHEN** the kiosk is shown at 390 px width
- **THEN** each icon button of the bar is 36 px wide
- **AND** the bar has no horizontal scroll

### Requirement: Volume slider colours

The bar's volume slider SHALL use the same colours as the sliders of the balance panel: `#4FC3F7`
for the filled part and the thumb, and a track of `rgba(255,255,255,0.35)`. The number below the
slider SHALL be shown at full text opacity.

#### Scenario: Slider colours
- **WHEN** the user opens the bar's volume menu
- **THEN** the slider's filled part and thumb are `rgb(79, 195, 247)`
- **AND** its unfilled track is white at 35 % opacity

### Requirement: Target selector is a stream chip

From 600 px viewport width up, the target selector SHALL be drawn as a stream chip of the same
form as the chips under the Audio tool's map (`kiosk-audio-plan-popup`, "One chip per stream"):
a band in the target's colour over the bar's full height at its left edge, the target's icon in
white, the target's name in 14 px on the first line and, on a second line below it in a smaller
type, the rooms of the target: the number of rooms for the main group ("6 Räume"), and what plays
there by kind for a solo room or a web player when it is a radio station ("Radio") or an
audiobook ("Hörbuch"), otherwise nothing. Name and second line SHALL be cut with an ellipsis when
they do not fit. The selector SHALL be 136 px wide. Below 600 px it SHALL show only the colour
band and the icon, at most 44 px wide. The top edge of the bar SHALL be drawn in the target's
colour. Tapping anywhere on the selector SHALL open the Audio tool of the plan.

#### Scenario: Chip on the tablet
- **WHEN** the main group "Hauptgruppe" with six rooms is the target and the kiosk is shown at 1024 px width
- **THEN** the selector is 136 px wide and shows the main group's colour band, its icon, "Hauptgruppe" in 14 px and "6 Räume" below it

#### Scenario: Long room name
- **WHEN** a room called "Elternschlafzimmer" is the target
- **THEN** its name is cut with an ellipsis and the selector stays 136 px wide

#### Scenario: Readable name
- **WHEN** the selector is shown on the kiosk display
- **THEN** the name has a contrast of at least 4.5:1 against the bar

#### Scenario: Phone
- **WHEN** the kiosk is shown at 390 px width
- **THEN** the selector shows the colour band and the icon only and the bar has no horizontal scroll

#### Scenario: Colour follows the target
- **WHEN** the user selects the solo room "Bad", whose stream colour is yellow
- **THEN** the selector's band and the bar's top edge are yellow

### Requirement: Cover and playing mark

Between the target selector and the title the bar SHALL show the cover of the current item,
44 × 44 px: the item's picture, or the grey tile of the requirement "Entries without a picture".
While the selected target is playing, three bars SHALL stand next to the cover and move; while it
is paused, stopped or has no track they SHALL be absent, and their place SHALL stay so the title
does not move. With the system setting for reduced motion the bars SHALL be shown without
movement. The bars SHALL be the one sign for "playing right now" in the bar, in the queue, on the
radio tiles and in the audiobook lists. The cover and the bars SHALL NOT be separate tap targets:
a tap on them SHALL act like a tap on the title.

#### Scenario: Playing
- **WHEN** the main group plays a track with a picture
- **THEN** the bar shows that picture at 44 × 44 px and three moving bars next to it

#### Scenario: Station logo
- **WHEN** the main group plays a station whose logo is not square
- **THEN** the whole logo is visible, scaled to fit the 44 × 44 px

#### Scenario: Paused
- **WHEN** the target is paused
- **THEN** the cover stays, no bars are shown and the title stands where it stood while playing

#### Scenario: Reduced motion
- **WHEN** the system asks for reduced motion and the target plays
- **THEN** the three bars are shown and do not move

#### Scenario: Tap on the cover
- **WHEN** the user taps the cover
- **THEN** the queue and playlist popup opens

### Requirement: Play/pause is the emphasised button

Play/pause SHALL be drawn on a filled circle and SHALL be the only control of the bar with a
filled ground. Every other button of the bar, the shuffle toggle included, SHALL be an icon
without a filled ground. Sizes and places of the buttons follow "Size of the bar's buttons".

#### Scenario: One filled control
- **WHEN** the bar is shown with shuffle on
- **THEN** play/pause is the only button with a filled ground

### Requirement: Shuffle sign

The shuffle toggle SHALL show "on" by a bright icon (high text colour) with a line under it, the
sign of the active tool of the plan's tool bar, and "off" by the icon in the medium text colour
without a line. The toggle in the bar and the toggle in the queue popup SHALL have the same form.
The toggle SHALL carry its pressed state for assistive technology.

#### Scenario: On
- **WHEN** the target's state reports `shuffle: true`
- **THEN** the toggle shows a bright icon with a line under it and no filled ground

#### Scenario: Same form in the queue
- **WHEN** the queue popup is open while shuffle is on
- **THEN** its toggle shows the same icon and line as the bar's

#### Scenario: Not by colour alone
- **WHEN** the bar is viewed in greyscale
- **THEN** shuffle on can be told from shuffle off by the line

### Requirement: Progress slider form

The progress slider SHALL have a track 6 px high and a thumb of 20 px, the filled part and the
thumb in `#4FC3F7` and the rest of the track in `rgba(255,255,255,0.35)`, the colours of
"Volume slider colours". Its touch target SHALL stay at least 44 px high.

#### Scenario: Form
- **WHEN** a track with a duration plays
- **THEN** the progress slider's track is 6 px high, its thumb 20 px, and filled part and thumb are `rgb(79, 195, 247)`

### Requirement: Controls that cannot be used keep their place

A control of the bar that cannot be used in the current state (seek buttons without a duration,
next on the last chapter, every playback control while the audio state is unavailable) SHALL stay
at its place, drawn pale and disabled, instead of being removed. While the audio state is
unavailable the target selector's band and the bar's top edge SHALL be grey, the title area SHALL
say that audio is not reachable, and the cover SHALL be the grey tile. Controls left out by width
("Usable on tablet, mobile and PC widths") are not concerned.

#### Scenario: Radio
- **WHEN** a radio station plays at 1024 px width
- **THEN** previous, ±10 s and next are at their places, pale, and play/pause, shuffle, volume, radio and audiobooks are not pale

#### Scenario: Audio not reachable
- **WHEN** the audio state is unavailable
- **THEN** every button of the bar is at its place and pale, the band is grey and the title area says that audio is not reachable

### Requirement: Queue popup names its target and its current track

The head of the queue popup, of the radio popup and of the audiobooks popup SHALL show, after the
title, the name of the selected target with a band in its colour. The title SHALL stand once: the
queue section SHALL have no second heading that repeats it. The playing entry SHALL be
highlighted, with the playing bars (while the target plays) and the position and duration of the
track as time ("2:05 / 3:41"), and the popup SHALL open with it as the first visible row of the
queue; the entries after it SHALL stand under the label "Es folgt". Entries before it SHALL stay
in the list above it, reachable by scrolling up. In an audiobook
list the entry the target plays SHALL carry the playing bars.

#### Scenario: Head
- **WHEN** the main group is the target and the queue popup opens
- **THEN** the head reads "Warteschlange" once and shows "Hauptgruppe" with the main group's colour band

#### Scenario: Current track first
- **WHEN** the target plays entry 5 of 12 at 2:05 of 3:41
- **THEN** the first visible row is entry 5, highlighted, with the bars and "2:05 / 3:41", and entries 6 to 12 follow under "Es folgt"
- **AND** entries 1 to 4 are reached by scrolling up

#### Scenario: Tap keeps its index
- **WHEN** entry 5 (index 4) plays and the user taps the second row below it (index 6)
- **THEN** the GUI sends `POST /audio/targets/{targetId}/queue/play` with `{index: 6}`

#### Scenario: Radio head
- **WHEN** the solo room "Bad" is the target and the radio popup opens
- **THEN** the head shows "Radio" and "Bad" with the colour band of "Bad"

### Requirement: Entries without a picture

In the bar, the queue and the playlist list, an entry without a picture of its own SHALL show a
grey tile with a symbol of its kind (music note for a track, playlist symbol for a playlist,
radio symbol for a station) in the size of a picture. A picture that is only Music Assistant's
stand-in (not a picture of the item) SHALL count as no picture. Playlists of a person and the
audiobook lists keep their placeholders with initials (`kiosk-audiobooks`, "Placeholder cover").

#### Scenario: Track without cover
- **WHEN** a queue entry has no picture
- **THEN** its row shows a grey tile with a music note

#### Scenario: Stand-in picture
- **WHEN** the server sends Music Assistant's stand-in picture for a queue entry
- **THEN** the row shows the grey tile with the music note, not the light blue stand-in
