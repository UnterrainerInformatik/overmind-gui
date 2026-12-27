## Why

Wake alarms work only in a room with a colour lamp, so only in the bedroom, and only with the three natural sounds.
Gerald wants them in rooms with a dimmer or a plain switched light too, and with a song of his own (2026-12-27).

## What Changes

- A room with a speaker and any light accepts alarms. What its light does depends on what it has:
  - colour lamp: the theme's colours, as today;
  - dimmer only: the brightness fades in over the lead time, without colours;
  - switched light only (Shelly 1PM): the light is switched on when the sound is at full strength.
- An alarm wakes with a theme or with a song of the music library. A song starts at the speaker's lowest volume
  (1 %) and rises to the alarm's volume.
- The editor offers "Eigene Musik" beside the themes, with a search to choose the song, and says in words what the
  room's light will do. The lead time is not offered in a room with a switched light.
- The list and the preview work with a song as with a theme.

## Capabilities

### New Capabilities

none

### Modified Capabilities

- `kiosk-wake-alarm`: rooms by kind of light, a song in place of a theme, the editor's texts.

## Impact

- **Server first:** java-overmind-server has to offer the rooms' kind of light, the song of an alarm, its volume rise
  and the preview of a song. Primer: `ai/draft-wake-alarm-rooms-and-music-for-server.md`. Nothing here is built before
  its answer.
- `kiosk-wake-alarm` is archived before this change, so its spec exists to be modified.
- `src/components/alarm/AlarmEditor.vue`, `AlarmList.vue`, `alarmText.js`, a new song picker built on
  `AudioLibrarySearch.vue`; `src/utils/wakeAlarm.ts` and its tests; `wakeAlarmService.ts`; both locale files.
- The map needs no change: it already draws the rooms the server names.
- A mock of the editor's new parts at 1024x600 and 390x844 before building.
