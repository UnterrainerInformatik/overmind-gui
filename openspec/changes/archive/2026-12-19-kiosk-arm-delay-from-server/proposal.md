## Why

The arming countdown after "Alle WEG" (yellow info bar, then the red frame once armed) hard-codes
the server's arm delay as 5 minutes in `src/utils/arming.ts`. If the server's
`OVERMIND_INTRUSION_ARM_DELAY_SECONDS` changes, the kiosk counts wrong. The server now sends the
delay it uses as `armDelaySeconds` in every intrusion alarm state (java-overmind-server change
`intrusion-alarm-expose-arm-delay`, deployed and checked live: `armDelaySeconds: 300`), so the GUI
can take it from there.

## What Changes

- The intrusion alarm state the GUI reads (`GET /intrusionalarm`, `intrusion-alarm` SSE event)
  keeps the server's `armDelaySeconds`.
- The arming countdown counts with that delay instead of the fixed 5 minutes; while no state with
  a valid delay has arrived yet (first load, old server), it falls back to 5 minutes.
- The countdown and the red frame, so far without a spec, become a requirement of
  `kiosk-intrusion-alarm`.
- Unchanged: the countdown still starts at the away plan's `editedOn`, polled every 2 s, and the
  red frame still follows the local countdown.

## Capabilities

### New Capabilities

### Modified Capabilities
- `kiosk-intrusion-alarm`: new requirement "Arming countdown" — the countdown after "Alle WEG"
  uses the arm delay the server sends, with a 5-minute fallback.

## Impact

- `src/utils/intrusionAlarm.ts` (state type, normalisation), `src/utils/arming.ts` (delay as a
  parameter), `src/components/KioskArmingCountdown.vue` (reads the delay from the intrusion alarm
  store), `src/utils/webservices/intrusionAlarmService.ts` (contract comment).
- Unit tests `tests/unit/arming.test.js` and the intrusion alarm normalisation tests.
- No new endpoints, no backend writes, no dependencies.
