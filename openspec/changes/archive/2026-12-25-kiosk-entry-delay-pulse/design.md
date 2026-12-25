## Context

`KioskArmingCountdown.vue` is mounted once for all kiosk pages and draws `.kiosk-armed-frame` (4 px,
`--c-error`) while armed. It already shares `intrusionAlarmStore`. The "Weg" state (`id: 'away'`) is part
of the inline `KioskMultiStatePanel` with `allStateMulti` on the overview, which is a generic component.
The info bar pulses with 0.8 s, alternating between `--c-error` and `--c-error-dark`, and only without
`prefers-reduced-motion: reduce`.

The four wall panels run Fully Kiosk Browser. Read from all of them on 2026-12-25: the screen never
switches off (`timeToScreenOffV2=0`), but after 30 s without use a black screensaver with brightness 0
covers the page (`timeToScreensaverV2=30`). Motion in front of the camera, movement and, except in the
basement, sound end it. The JavaScript interface is enabled (`websiteIntegration=true`). The GUI does not
use it so far.

## Goals / Non-Goals

**Goals:** visible from the door also in the dark, no text, no new poll.

**Non-Goals:** keeping the display lit after the delay; showing the remaining time; the button on other pages.

## Decisions

- **The server's field alone decides.** The pulse runs while `entryDelayUntil` is a valid time, not
  until that time by the device clock, because a tablet's clock may be off. The end arrives as an event,
  or with the 10 s poll when the live connection is down.
- **The frame gets a modifier class** in `KioskArmingCountdown.vue`: it pulses between `--c-error` and
  `--c-error-dark` in the 0.8 s rhythm of the info bar and is 12 px wide instead of 4 px, so it is seen
  from the door. It stays without pointer events. It is drawn whenever the delay runs, even if this
  device has not finished its own arming countdown yet.
- **The button gets an optional prop `pulseStateId`** on `KioskMultiStatePanel`; the overview passes
  `'away'` while the delay runs. The generic component learns nothing about the alarm. Only the active
  state pulses, so a tap on "daheim" ends it with the marking. The button stays tappable all the time.
- **The page wakes the panel itself**, with the display helper of change `kiosk-wake-on-warning`. The
  entry delay shows no message, so it holds the display on its own. The camera alone is not reliable
  enough: it sees little in the dark and only what is in front of it.
- **All panels wake**, not only the one at the entrance: nobody is disturbed while the house is away.
- **Reduced motion:** wide frame and red button without animation.

## Risks / Trade-offs

- [The wider frame covers the edge of the page for a minute] → no control is blocked, touches pass.
- [Event lost] → the poll starts the pulse at most 10 s late.
