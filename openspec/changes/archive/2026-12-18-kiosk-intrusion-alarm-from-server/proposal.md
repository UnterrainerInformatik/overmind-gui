## Why

Today every kiosk device detects intrusions on its own (change `kiosk-intrusion-alarm`): each one
keeps its own entries in `localStorage` and must be confirmed one by one, and a device that was
offline or reloaded at the wrong moment misses a trigger. The server now owns the alarm
(java-overmind-server change `server-intrusion-alarm`, deployed and archived 2026-12-18): one
shared entry list, one confirmation for all devices, and the push to the phone via ntfy. The GUI
should show that alarm instead of its own.

## What Changes

- The kiosk pages read the alarm from `GET /intrusionalarm` (on start, on every SSE (re)connect,
  on wake and as a periodic safety poll) and follow the SSE event `intrusion-alarm`.
- Confirming the message posts `POST /intrusionalarm/confirm` with the shown `revision`; this ends
  the alarm on every kiosk device. A 409 (an entry the person has not seen yet) or a failed post
  keeps the alarm on screen with the current state.
- The message (red, blinking, confirmable, priority below the water alarm, tap opens the detectors
  page), its texts and the alarm tone stay as they are.
- **BREAKING** (behaviour): the local detection goes away: the trigger rules in
  `src/utils/intrusionAlarm.ts`, the `LiveApplianceList` of the alarm, the use of `awayState` for
  arming and the `localStorage` key `kioskIntrusion`. Arming, triggers and entries are the
  server's; a confirmation is no longer per device.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `kiosk-intrusion-alarm`: arming and triggers are no longer judged by the GUI but taken from the
  server; the alarm is shared by all devices and one confirmation clears it everywhere; it no
  longer survives in `localStorage` but comes back from the server after a reload; the tone runs
  while the server reports entries.

## Impact

- `src/components/KioskIntrusionAlarm.vue`: rewritten to follow the server state; tone and
  message kept.
- `src/utils/intrusionAlarm.ts` and `tests/unit/intrusionAlarm.test.js`: the detection rules go;
  what remains is the pure handling of the server state (normalising, UTC times).
- New `src/utils/webservices/intrusionAlarmService.ts` and two endpoints in `src/store/rest.ts`
  (`intrusionAlarm`, `intrusionAlarmConfirm`).
- `src/utils/awayState.ts` stays (the open-window message still uses it).
- Server API (already live): `GET /intrusionalarm`, `POST /intrusionalarm/confirm`, SSE event
  `intrusion-alarm`. No server change needed.
- `ai/open-proposals.md`: the entry is removed.
