## Why

A tap on "Vorschau" in the wake alarm editor closes the editor and the room's list. Nobody expects that: the user
wants to hear and see the theme and then go on setting the alarm, and unsaved values are lost with the closed editor
(Gerald, 2026-12-28). While the preview runs the button can also be tapped again, which starts it anew.

## What Changes

- A tap on "Vorschau" leaves the editor and the room's list open, with all values as they are.
- While the server reports a preview or an alarm as running in the editor's room, "Vorschau" is greyed out and
  cannot be tapped, and reads "Vorschau läuft" while it is a preview. It is offered again when the run is over.
- Not part of this change: how the preview itself runs (light from the lowest step, as a time lapse, with the sound
  from the start). That is the server's; it is noted in `java-overmind-server/ai/open-proposals.md`. This change
  does not depend on it, because the page takes the end of the preview from the server's state.

## Capabilities

### New Capabilities

none

### Modified Capabilities

- `kiosk-wake-alarm`: the preview keeps the editor open and is not offered while something runs in the room

## Impact

- `src/views/KioskWakeAlarm.vue` (no closing after the preview; passes on whether something runs in the room)
- `src/components/alarm/AlarmEditor.vue` (state of the button)
- `src/utils/wakeAlarm.ts` (a helper for "what runs in this room") and its unit test
- `src/locales/de-AT.json`, `src/locales/en-US.json`
- No change of the server's interface
