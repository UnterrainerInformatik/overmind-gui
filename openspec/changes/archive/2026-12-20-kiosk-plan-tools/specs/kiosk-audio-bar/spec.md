## RENAMED Requirements

- FROM: `### Requirement: Target selector opens the audio plan popup`
- TO: `### Requirement: Target selector opens the Audio tool of the plan`

## MODIFIED Requirements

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

### Requirement: Two-line target selector

From 600 px viewport width up, the target selector SHALL show the target's colour dot and icon on
the first line and the target's name on a second line below them, in a smaller type, cut with an
ellipsis when it does not fit. The selector SHALL be at most 88 px wide. Below 600 px it SHALL
show only the dot and the icon, as before. Tapping anywhere on the selector SHALL open the Audio
tool of the plan.

#### Scenario: Name under the dot
- **WHEN** the main group "Haus" is the target and the kiosk is shown at 1020 px width
- **THEN** the selector shows the dot and the icon, and "Haus" below them
- **AND** the selector is at most 88 px wide

#### Scenario: Long room name
- **WHEN** a room called "Elternschlafzimmer" is the target
- **THEN** its name is cut with an ellipsis and the selector stays at most 88 px wide

### Requirement: Volume slider contrast

The bar's volume slider SHALL use the same colours as the sliders of the balance panel: `#4FC3F7` for the filled part and the thumb on the dark theme, `#1976D2` on the
light theme, and a track of `rgba(255,255,255,0.35)` on the dark theme and `rgba(0,0,0,0.3)` on the
light theme. The number below the slider SHALL be shown at full text opacity.

#### Scenario: Dark theme
- **WHEN** the user opens the bar's volume menu on the dark theme
- **THEN** the slider's filled part and thumb are `rgb(79, 195, 247)`
- **AND** its unfilled track is white at 35 % opacity

#### Scenario: Light theme
- **WHEN** the user opens the bar's volume menu on the light theme
- **THEN** the slider's filled part and thumb are `rgb(25, 118, 210)`
