## Context

The page, list and editor exist (change `kiosk-wake-alarm`). The server names the rooms that accept alarms in `rooms`
of `GET /wakealarm/state`; the GUI never decides that. An alarm has `theme`, `volume`, `lightLeadMinutes`; the sound
starts 2 min before `time`, the light `lightLeadMinutes` before, both at full strength at `time`.

The audio library is searched with `audioService.search()`; `AudioLibrarySearch.vue` shows the results in the playlist
editor. A track is named by its `uri`.

What the server will send is not decided. This design assumes, and the primer asks for:

- `rooms[].light`: `colour`, `dimmer` or `switch`.
- An alarm's `mediaUri` and `mediaName`, null for a theme. `theme` stays required: without a song it is sound and
  colours, with a song it is the colours of a room with a colour lamp.
- `POST /wakealarm/rooms/<id>/preview` takes `mediaUri` in place of `theme`.

## Goals / Non-Goals

**Goals:** an alarm in every room with a speaker and a light; wake with a chosen song; say before saving what light
and sound will do.

**Non-Goals:** colours of their own for a song; playlists, radio stations or audiobooks as wake sound; choosing a start position in the song; setting
the light's kind in the GUI; rooms without any light or without a speaker.

## Decisions

- **The server decides the light's kind** per room, from its appliances. The GUI only words it. A room whose kind it
  does not know is treated as `colour`, so an older server keeps working.
- **Theme or song, one choice.** The theme chips get one more, "Eigene Musik". Choosing it opens the song search;
  the chosen title then stands on the chip's line with a button to change it. Rejected: a separate switch "own music"
  above the themes, which leaves two controls for one question.
- **A song is a track of the library**, found by the existing search, tracks only. A tap takes it. The picker has no
  queue, no playlist tools and does not play on the audio bar's target.
- **Listening first goes through "Vorschau"**, as with a theme: it plays in the alarm's room, named on the button.
- **A song in a room with a colour lamp gets a theme's colours** (Gerald, 2026-12-27). With "Eigene Musik" chosen
  the editor shows a second row "Farben" with the three themes; the one chosen before stays chosen. In a room with a
  dimmer or a switched light the row is left out.
- **A switched light goes on at the wake time**, when the sound is at full strength (Gerald, 2026-12-27).
- **A song plays to the alarm's end**, 8 min after the wake time, or to "Stopp"; a shorter song starts again. A song
  that ends by itself after three minutes does not wake reliably, and a long one would play on (proposed 2026-12-27,
  Gerald asked for a recommendation).
- **The volume slider is the end of the rise**, as today. The editor says where it starts: "leise ab 06:08".
- **One sentence per kind of light** below the lead time, in clock times:
  - colour or dimmer: "Licht ab 06:00, Ton ab 06:08, volle Stärke um 06:10";
  - switch: "Ton ab 06:08, Licht an um 06:10".
- **A line above it names what the room can do** when it is less than colours: "Dieser Raum hat einen Dimmer: das
  Licht wird heller, ohne Farben." / "Dieser Raum hat ein geschaltetes Licht: es geht an, wenn der Ton voll da ist."
- **No lead time in a switch room**: the slider is left out, and the stored value is sent unchanged.
- **Mute in a switch room** stays: the light is switched on at the wake time, without sound.
- **The list** shows the song's title where the theme's name stands. A title that does not fit ends in an ellipsis.
- **A song that is gone** from the library: the server refuses or skips it; the GUI shows the stored name and the
  server's reason. No check of its own.

## Risks / Trade-offs

- [The server chooses other names or shapes] → nothing is built before its answer; the specs here say what is seen,
  not what is sent.
- [A song starts with silence or a slow intro and wakes late] → the preview lets Gerald hear it; no start position.
- [The search opens over the editor on a phone and the editor's state is lost] → the picker is a part of the editor,
  not a page; the draft stays.
- [A switched light at night is harsh] → it is what the room has; the editor says so before saving.

## Open Questions

- Gerald confirms that a song plays to the alarm's end and starts again when it is shorter.
