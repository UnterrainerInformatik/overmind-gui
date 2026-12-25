## Context

All messages go through `kioskInfoBar.ts`. Producers on 2026-12-25: arming countdown (warning), open
windows while away (error), intrusion alarm (error, `PRIORITY_INTRUSION`), water alarm (error,
`PRIORITY_ALARM`).

The four wall panels run Fully Kiosk Browser. Read from all of them on 2026-12-25: the screen never
switches off (`timeToScreenOffV2=0`), but after 30 s without use a black screensaver with brightness 0
covers the page (`timeToScreensaverV2=30`). The JavaScript interface is enabled
(`websiteIntegration=true`); the GUI does not use it so far. The panels hang in the living room, the
basement, the entrance and on the upper floor, none in a bedroom.

## Goals / Non-Goals

**Goals:** every present and future warning is seen, without each producer caring about it.

**Non-Goals:** sound or spoken announcements; waking phones and PCs; quiet hours (Gerald: always).

## Decisions

- **One watcher on the message list**, not a call in each producer. It looks at all messages, not only
  the shown one, so a second warning behind the first wakes the panel too.
- **A message is new when its `seq` is new**, or when its severity rises from info or success. The
  countdown changes its text every second under the same id and must not count as new each time.
- **Holding the display:** `turnScreenOn()` and `stopScreensaver()` at the start, both again every 5 s and
  at once on Fully's event `onScreensaverStart`, because the screensaver returns after 30 s. The live
  check on 2026-12-25 showed that `stopScreensaver()` alone every 10 s does not keep the display lit.
- **Limit:** messages with a priority of `PRIORITY_INTRUSION` or more hold the display as long as they
  exist. Others hold it for 10 minutes from when they appeared.
- **The helper counts holders** (`hold(id)`, `release(id)`), so messages and the entry delay do not end
  each other's hold. It does nothing without `window.fully` and swallows exceptions of the interface.
- **From the page, not from the server.** The REST interface of Fully would need the panels' addresses
  and password in overmind. It is the fallback if the page turns out not to run under the screensaver.

## Risks / Trade-offs

- [The page is throttled or stopped under the screensaver] → checked live first (3.1).
- [Panels light up at night] → wanted.
- [A reload, e.g. after the nightly reboot, makes every active message new] → lit once more for up to 10 minutes.
