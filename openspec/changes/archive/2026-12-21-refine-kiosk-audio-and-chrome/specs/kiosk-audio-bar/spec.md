## MODIFIED Requirements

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

## ADDED Requirements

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

## REMOVED Requirements

### Requirement: Two-line target selector

**Reason**: Dot, icon and a 12 px name in at most 88 px could not be read from across the room.
**Migration**: Replaced by "Target selector is a stream chip" (136 px, colour band, name in 14 px, rooms below).
