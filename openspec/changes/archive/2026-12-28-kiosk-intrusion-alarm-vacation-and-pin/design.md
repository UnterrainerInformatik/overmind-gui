## Context

See `proposal.md` for the motivation. The server decides everything that matters for safety (guard, attempts, lock); the
kiosk only shows it and sends PINs.

- `intrusionAlarmState.ts` already shares the server's state (SSE event, 10 s poll, reread on reconnect), but
  `normalizeAlarmState` drops `awaySince`, `away`, `vacation` and the PIN fields.
- `awayState.ts` polls plan 65 every 2 s for `KioskArmingCountdown` and `KioskWindowAlerts`. `KioskMultiStatePanel`
  resolves the state of "Alle" with a plan request of its own every 500 ms.
- The page keeps running under Fully's black screensaver, and `kioskDisplay.ts` binds `onScreensaverStart`.
- `axiosUtils` throws on every status outside 2xx, drops the body and logs an error. It repeats no request.
- Popups named in the address (`kioskPopup.ts`) survive a reload and are closed by "back".

## Goals / Non-Goals

**Goals:**
- One source for "empty", "armed" and "since when" on every device.
- No PIN is ever sent twice, stored, logged or shown.
- Deployable at once: without a PIN in the database the house works as today.

**Non-Goals:**
- Setting or changing a PIN on the kiosk, a PIN for arming, a guest PIN.
- Closing the admin way: `/plans` and the classic pages stay as they are (decided on the server side).
- A remaining time, a hint or a tone for the entry delay (decided in `kiosk-entry-delay-pulse`).

## Decisions

### D1 — The alarm state replaces the away plan

`IntrusionAlarmState` gets `away`, `vacation`, `awaySince` (ms), `pinRequired`, `pinLocked`, `pinAttemptsLeft`,
`vacationPaused`, `vacationPausedSince` (ms). Missing fields count as false / null / 3. `awayState.ts` is removed.

- House empty: `awaySince !== null`.
- Countdown: `awaySince + armDelay`, while empty and not `armed`. When the device's own time is up and the server has
  not said `armed` yet, the message ends; the frame waits for the server. So the frame never claims more than is true.
- Window check: keyed by `awaySince`. It does not move when the second mode is switched, so a confirmed message stays
  confirmed.

Alternative: poll plan 102 beside 65. Dropped: two more requests every 2 s, and the arming rule would be rebuilt in the
client.

### D2 — "Alle" and "Urlaub" read the state, and send what they sent

States and tiles may bring an `isActive()` of their own in place of a plan id. "Weg" is `away`, "Urlaub" is `vacation`.
While only `vacation` is on, "Alle" marks nothing: "daheim" would be wrong.

While no PIN is required, the tiles send their events as today. New is only that "daheim" also sends the event of
"Urlaub" while `vacation` is on; otherwise the house would stay armed after "daheim" (the gap named in the vacation
brief). `disarm` is not used for that: it would *pause* the vacation, also one that was switched on by mistake a minute
ago.

While `pinRequired`, every tap on a state of "Alle" and on "Urlaub" opens the pad and sends nothing. The tapped state is
not remembered: a right PIN always leads to "daheim". Sending "schlafen" would first run the "off" of "Weg", which the
server refuses, and then switch the sleep plans on in an armed house.

### D3 — The pad is a component of the frame, not an addressed popup

`KioskAlarmPin` is mounted once in `App.vue`, with the shared dialog head and the place of the other popups (below the
info bar), above any open popup. It is not in the address: a link or a reload must not open it, "back" must not bring it
back. Its open state is a small shared store (`alarmPin.ts`), so tiles, menu and wake handling can open it.

### D4 — When it opens by itself

On a wall panel (`window.fully` exists):
- when `pinRequired` becomes true, and on page start while it is true;
- on `onScreensaverStart` while it is true, if it was closed. It is then already there under the screensaver when the
  panel is woken, whatever woke it, and no order of wake events matters.

On every kiosk device: when an entry delay starts while a PIN is required.

A phone or a PC is not asked otherwise: somebody looks at it while away and does not stand in the hall. There the tiles
open it. The input is cleared after 30 s without a key and whenever the pad closes or the screensaver starts.

Alternative: open on `screenOn` / `onScreensaverStop`. Dropped: the user sees the overview first, and only the start
event is proven on the four panels.

### D5 — One attempt, one request

The PIN is sent with OK. The kiosk does not know its length, and every request counts, so sending after four digits
would cost attempts as soon as Gerald sets a longer PIN. While a request runs, all keys are blocked. No automatic retry.

`axiosUtils` gets an option for statuses that are an answer and not an error: 403, 409 and 423 come back as
`{ status, data }`, without a log entry. The state in the body goes through `accept()` like an event. The body of the
request is never part of a log message.

| result | the pad |
|---|---|
| 200 | closes |
| 403 | clears, "falsch", attempts left from the state |
| `pinLocked`, or 423 | "Gesperrt", no keys |
| 400, 500, no answer | clears, "konnte nicht geprüft werden", keys stay usable |

The input is cleared after a failure too: after "no answer" the server may have counted the attempt, and a second OK on
the same wrong PIN would use up another. So the pad says "not checked" and never "not counted". The server may also
have disarmed. The state is read again at once; the pad shows what it says.

The pad closes on every device as soon as a state says `pinRequired: false`; a pad opened by `unlock` when
`pinLocked: false`.

### D6 — Unlock

The entry "Entsperren" stands in the settings menu only while `pinLocked`. It opens the same pad with the title
"Entsperren" and calls `unlock`. It closes after every answer, right or wrong: that is the only brake on guessing. A
wrong PIN or a failed request is told by a message in the info bar for 8 s. Its priority lies between the intrusion
and the water alarm: while locked, the intrusion message usually stands there and would hide it. The locked pad names no way out, since it is
seen by whoever typed three wrong PINs.

### D7 — "Urlaub pausiert"

Same place and size as the tile "Urlaub", which it replaces while `vacationPaused`. Both actions are buttons in the
tile, "Fortsetzen" and "Beenden" (variant A of the mock), without a dialog and without a confirmation. The tile is
159 px wide at 1024 px, so each button is about 71 x 50 px, and the head line is shortened until time and weekday fit.
Alternative: a tap opens a dialog with both actions written out (variant B, chosen at first). Dropped by Gerald on
2026-12-28 while building: it costs a tap, and a slip can be undone, "Fortsetzen" during the arm delay and "Beenden" by
switching "Urlaub" on again.

Both actions post without a body; 409 means that another device was faster, the returned state is taken and nothing is
said. A failure is told by a yellow message in the info bar for 8 s, as the tile has no room for it.

### D8 — Appearance

`ai/mocks/kiosk-alarm-pin.html` is the reference for pad, menu entry, paused tile and countdown.

- The pad is 960 x 536 px and does not grow with the screen; the height rule of the other popups would make it 1016 px
  high on a PC. On a phone it fills the screen below the info bar, keys at the bottom.
- The digits on the keys are 48 px. `scripts/check-tokens.js` allows that size for the wake time only and gets the pad
  as a second exception.
- While only "Urlaub" is on, the head line of "Alle" says "im Urlaub", so that no marked state does not look broken.

### D9 — The wide frame leaves the info bar readable

During the entry delay the frame is 12 px wide and lies over the info bar, whose text starts 8 px from the top. The top
edge therefore stays at the 4 px of the steady frame; the other three sides are 12 px. The mock still shows 12 px on top.
Alternatives: moving the text, dropped because the info bar never changes; starting the frame below the bar, dropped
because it would no longer surround the screen. If 4 px on top look wrong on a panel, up to 7 px are free.

## Confirmed Points

Gerald, 2026-12-28, after seeing the mock:

- "Urlaub pausiert" has both buttons in the tile (D7, variant A; decided while building, in place of the dialog).
- The locked pad does not say where to unlock (D6).
- D9 is fixed in this change.

## Risks / Trade-offs

- [The pad covers the page of a panel somebody uses during the entry delay] → Wanted; the X closes it.
- [A kiosk without a connection has an old state and sends the tile's event] → The server refuses it while armed.
- [The event of a tile toggles, a stale state could switch the wrong way] → As today; the state arrives by event and is
  fresher than the poll it replaces.
- [Two people type at two panels] → Attempts are counted by the server; both pads show the count of the state.
- [A PIN is set while a panel still runs old code] → The panel cannot disarm. All panels are checked before the PINs
  are set.

## Migration Plan

1. Deploy. No PIN is set: part one works, part two is invisible.
2. Check on every panel that the new version runs.
3. With Gerald: set both PINs in the database and run the live checks.

Rollback: set `pin` to `NULL` in the database, then revert the commit.
