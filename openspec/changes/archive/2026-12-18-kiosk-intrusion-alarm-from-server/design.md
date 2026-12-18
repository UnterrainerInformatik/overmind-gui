## Context

`KioskIntrusionAlarm.vue` (mounted once in `App.vue` in kiosk mode, renderless) detects triggers
from a `LiveApplianceList`, arms from `awayState`, keeps its entries in `localStorage`
(`kioskIntrusion`) and puts a message with `onAcknowledge` into the kiosk info bar
(`kioskInfoBar.ts`, `PRIORITY_INTRUSION`); it plays a WebAudio tone while it has entries.

The server contract (java-overmind-server, archived change
`2026-12-18-server-intrusion-alarm`, design "API contract"):

- `GET /intrusionalarm` → `{armed, awaySince, armedSince, active, revision, entries[]}`, entry
  `{applianceId, kind: motion|light|open|tilted, name, time}`; times UTC without offset. Open, no
  database work, safe to poll.
- `POST /intrusionalarm/confirm` with optional `{revision}` → 200 new state, or 409 with the current
  state when the revision is stale.
- SSE `event: intrusion-alarm` on every change with the same JSON, to every connection, without
  registration; not sent on connect.

`audioState.ts` already follows the same pattern for `audio-state` (SSE listener, reload on the
`connected` event, on `visibilitychange` and by a poll timer). `axiosUtils.appendErrorCatcher`
turns every HTTP error into an `Error` with `status`, but drops the response body and logs it.

## Goals / Non-Goals

**Goals:** show the server's alarm on every kiosk device; one confirmation for all; never clear
an entry that was not on screen; keep message, texts, priority and tone unchanged.

**Non-Goals:** showing `armed`/`awaySince` anywhere (possible later); any server change; a
non-kiosk view of the alarm; changing the open-window message or `awayState`.

## Decisions

### D1 One module-level store, like `audioState.ts`
New `src/utils/intrusionAlarmState.ts` holds a `Vue.observable` `{ state }` and owns the SSE
listener (`intrusion-alarm`), the reload on `connected` and on wake, and a poll timer. The
component calls `acquire()`/`release()` in `mounted`/`beforeDestroy`. *Alternative*: put all of it
into the component. Rejected: the store logic (normalising, revision ordering) is testable as pure
functions only outside the `.vue` file, and the pattern is already known from `audioState.ts`.

### D2 Poll every 10 s as the safety net
The SSE event is the primary source. A `GET` every 10 s catches a lost event or a dead connection
(spec: at least every 10 s). 2 s, which the server allows, would make 30 requests per minute per
tablet for a case the event already covers; 30 s like the audio bar is too slow for an alarm.

### D3 Never go back in revision
Each normalised state is accepted only if its `revision` is ≥ the current one, or if no state is
known yet. A slow poll answer must not overwrite a newer SSE event. *Exception*: a server restart
starts `revision` from 0 again. A state whose revision is lower is therefore accepted when it comes
from a fresh read after a reconnect (`connected`), because then the server may be a new process.
The pure helper `acceptState(current, next, afterReconnect)` decides; it is unit-tested.

### D4 Normalising the server JSON
Pure helper `normalizeAlarmState(raw)` in `src/utils/intrusionAlarm.ts` (the file keeps its name,
its detection rules go): returns `null` for anything that is not an object with a numeric
`revision` and an `entries` array; entries without a numeric `applianceId` or a parseable `time`
are dropped; `time` becomes milliseconds via `new Date(str + 'Z')` (backend times are UTC without
suffix; a string that already carries an offset is parsed as is). Unknown `kind` values are kept;
the component then shows `name (time)` without a kind text (fallback key
`page.kiosk.intrusion.other`). `active` is derived from `entries.length`, not trusted alone.

### D5 Confirm: optimistic hide, restore on failure
The info bar removes the message as soon as the confirm button is tapped and calls
`onAcknowledge`. `onAcknowledge` stops the tone at once (the person is standing in front of the
tablet) and posts `{revision}` of the state that was shown. Then:
- 200: the answer becomes the state (empty list) — the same as the SSE event a moment later.
- 409 or any other failure: the body is not available through `axiosUtils`, so the store does a
  fresh `GET`, takes that state, and the component **re-sets** the message (and the tone)
  explicitly, because its `alarmText` watcher does not fire when the text did not change.

*Alternative*: read the 409 body by calling axios directly. Rejected: the extra `GET` costs one
request in a rare case and keeps all calls inside `axiosUtils` (timeouts, recovery, cancel).

### D6 The 409 is not an error for the user
`appendErrorCatcher` logs every failed call as `log.error(..., 'communication')`. A 409 on confirm
is expected behaviour, but it is rare and the log entry is harmless; no change to `axiosUtils`.

### D7 What goes
`KioskIntrusionAlarm.vue` drops `LiveApplianceList`, `acquireAwayState`, `localStorage`
(`kioskIntrusion`; the key is removed once on mount so old entries do not linger) and the trigger
handling. `intrusionAlarm.ts` drops `ARM_DELAY_MS`, the paths and types, `isAlarm*`, `isArmed`,
`triggerOf`, `entryName`, `addEntry`, `validEntries`; the tests for them go and tests for
`normalizeAlarmState` and `acceptState` come. `windowAlerts.ts`/`contactState.ts` stay (used by
the open-window message).

### D8 Endpoints
`src/store/rest.ts` gets `intrusionAlarm: '/intrusionalarm'` and
`intrusionAlarmConfirm: '/intrusionalarm/confirm'` on server `uinf`; a small
`intrusionAlarmService.ts` wraps `axiosUtils.getResponse` and `axiosUtils.post`.

## Risks / Trade-offs

- [Server restart empties the list while a tablet still shows it] → The next read after the
  reconnect (D3) shows the server's empty list; the push on the phone remains. Accepted, as on the
  server side.
- [Tone already stopped on 409, then starts again] → Intended: a new entry the person has not seen
  must be noticed.
- [Old server without `/intrusionalarm`] → Not relevant: the server is deployed; a 404 would just
  show no alarm (D1 keeps the last state, which starts empty).
- [Tests against the live backend] → Browser checks run with every backend request mocked
  (`GET /intrusionalarm`, SSE, confirm), no write reaches production.

## Migration Plan

Deploy the GUI (push to master). The server already runs the alarm. Old `kioskIntrusion` entries
in `localStorage` are deleted on the first start. Rollback: redeploy the previous GUI; it detects
locally again, the server alarm keeps running independently.
