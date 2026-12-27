# Draft for java-overmind-server: wake alarms in more rooms and with a song

Primer for an OpenSpec change in `java-overmind-server`. The GUI side is the change
`kiosk-wake-alarm-rooms-and-own-music` in `overmind-gui`. It builds on the server's `wake-alarm` (live since
2026-12-27). Nothing in the GUI is built before the answer to this.

## Why

Alarms are accepted only by a room with a speaker and a colour lamp: the bedroom. Gerald wants them in rooms with a
dimmer or a plain switched light, and with a song of his own instead of a theme (2026-12-27).

## What the server should do

- **Rooms:** a room with a speaker and any light accepts alarms. `rooms` of `GET /wakealarm/state` names what its
  light can do, for example `light`: `colour`, `dimmer` or `switch`.
  - `colour`: as today.
  - `dimmer`: the brightness fades in over `lightLeadMinutes`, without colours.
  - `switch` (Shelly 1PM): the light is switched on once, at the wake time, when the sound is at full strength.
- **Song:** an alarm may carry a track of the music library in place of a theme, for example `mediaUri` and, for
  showing it, `mediaName`. `theme` stays: in a `colour` room it names the colours that go with the song; in other
  rooms it is ignored.
  - It starts at the speaker's lowest volume (1 %) and rises to the alarm's `volume`.
  - `POST /wakealarm/rooms/<id>/preview` takes the song too.
  - A song that is gone: refuse the write with a `reason`; at ring time fall back to something that wakes.
- **Unchanged:** `PUT` sends the whole alarm, a refusal is 400 with `reason`, the event `wake-alarm` carries the state.

## Open question

- A song plays to the alarm's end (8 min after the wake time) or to "Stopp", and starts again when it is shorter.
  Proposed by the GUI side; Gerald has not confirmed it yet.

## What the GUI needs back

The names and values of the new fields, the refusals' `reason` texts, and whether `lightLeadMinutes` is ignored or
refused for a `switch` room.
