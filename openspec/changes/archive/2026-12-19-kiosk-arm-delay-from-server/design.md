## Context

- `src/utils/arming.ts` holds `ARM_DELAY_MS = 5 min` and `armingRemaining(away, since, now)`;
  `KioskArmingCountdown.vue` (mounted once in `App.vue` in kiosk mode) uses it with
  `awayState.since` (away plan `editedOn`, polled every 2 s).
- `src/utils/intrusionAlarmState.ts` is a ref-counted shared store (`acquire`/`release`) fed by the
  `intrusion-alarm` SSE event, a 10 s poll and a reread on reconnect; `KioskIntrusionAlarm.vue`
  acquires it. `normalizeAlarmState` in `src/utils/intrusionAlarm.ts` keeps only the fields the GUI
  uses.
- The server sends `armDelaySeconds` (whole seconds) in every state (see proposal.md).

## Goals / Non-Goals

**Goals:**
- One source for the delay: the server; the GUI constant only as fallback.

**Non-Goals:**
- Taking the start from the server's `awaySince` or the red frame from its `armed` flag: the away
  plan poll (2 s) starts the countdown sooner than the 10 s alarm poll, and an SSE gap would
  delay the frame. Both stay as they are.
- Changing the server or its delay.

## Decisions

- **D1 — Delay lives in the normalised alarm state.** `IntrusionAlarmState` gets
  `armDelayMs: number | null`: `armDelaySeconds * 1000` when it is a finite number > 0, otherwise
  `null`. Alternative: a separate store/request for the delay — rejected, the field already arrives
  with every state over the existing paths, and the revision check needs no change (the delay is a
  server constant).
- **D2 — `armingRemaining` takes the delay as a parameter.** Signature
  `armingRemaining(away, since, now, delayMs)`; `ARM_DELAY_MS` is renamed to
  `DEFAULT_ARM_DELAY_MS` and only used as fallback by a small helper
  `armDelayOf(state) = state?.armDelayMs ?? DEFAULT_ARM_DELAY_MS`. Keeps the functions pure for the
  node unit tests.
- **D3 — The countdown acquires the alarm store itself.** `KioskArmingCountdown` calls
  `acquire()` in `mounted` and `release()` in `beforeDestroy` instead of relying on
  `KioskIntrusionAlarm` being mounted; the store is ref-counted, so this adds no second SSE
  listener or poll.

## Risks / Trade-offs

- [The alarm state arrives after the away switch] → The countdown starts with 5 min and corrects
  itself on the first state (computed from the switch time, so no jump beyond the true remaining
  time). With the default server delay nothing visibly changes.
- [Server gives a nonsense delay (0, negative, string)] → Treated as missing, fallback 5 min.

## Migration Plan

Server already deployed with the field. Deploy the GUI by push to master; rollback by revert,
which brings back the fixed 5 minutes.
