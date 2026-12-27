## Context

The server lists both vacuums as appliances of type `ROBOT_VACUUM`: 222 "Saugroboter EG" (Deebot, tag "Erdgeschoss")
and 221 "Saugroboter OG" (Dreame, tag "1. Stock"). Live today, over the normal transports: `activity` (`docked`,
`stopped`, `active` or missing), `connected` and `paused`. Live with `vacuum-commands` since 2026-12-27 (contract:
`ai/draft-robot-vacuum-for-frontend.md` in java-overmind-server): the commands `clean`, `cleanEntrance` (only with
`entranceRoom` in the config, so 222 only), `pause`, `resume` and `dock` through `POST /execute` with the actor path
`vacuum`. A vacuum without `commandTopic` in its config is read-only. `/execute` answers 204 also when the command
was not sent or was refused; only the state tells. There is no on/off on the server and none will be built. Battery
level, error text, current room and cleaning time do not exist.

Measured in the server's trial (2026-12-27): the Dreame's state follows each command within about 3 s. The Deebot
fills its mop first: after a start it stays `docked` for about 2 minutes (108 s and 112 s), and it ignores a start
for some minutes after a job. When a push is missed the state follows up to 2 min (Deebot) or 5 min (Dreame) late.
The Deebot reports no pause itself: paused in its app, lifted or stuck in a room it reads `active`; `paused` is true
only for a pause sent by overmind, and one sent while it still prepares in its station is not kept.

## Goals / Non-Goals

**Goals:** everything on one screen at 1024 x 600 px, two taps from the overview; nothing new to learn.

**Non-Goals:** a cleaning map, single rooms of the upper floor, schedules, battery level, a switch on the overview.

## Decisions

- **A page, not a tool of the plan.** There are two devices and few buttons, no places to tap. The plan's tool bar has
  no room for another name at 1024 px either.
- **One tab per floor, not two cards side by side** (Gerald, 2026-12-27): half the width is too little for two buttons.
  The ground floor is first and chosen when the page opens. A tab shows symbol and state of its vacuum also while it is
  not chosen, so nothing is hidden; the chosen one looks like the active tool of the plan's tool bar.
- **The main control is the known switch tile** (Gerald, 2026-12-27: "could be a switch"). On sends `clean`, off sends
  `dock`. It is drawn by the GUI over the commands; the server has no on/off.
- **On means out of the station:** `active`, `stopped` or `paused`. Off means `docked`. A missing state is neither: the
  tile is offline grey with `link_off` and does nothing.
- **No switch on the overview.** One tap less, but it would lose pause, the entrance area and "Nicht erreichbar", and
  put switches into the row of links.
- **Shown state:** `paused` → "Pausiert"; else `docked` → "In der Station", `stopped` → "Steht", `active` →
  "Unterwegs"; missing or offline → "Nicht erreichbar".
- **Two smaller buttons, always in the same place,** disabled when they do not apply: "Eingangsbereich" on the ground
  floor's tab, usable in the station only; "Pause" while on its way, which reads "Weiter" while paused or standing.
- **The entrance button** is shown for the vacuum with `entranceRoom` in its config, not by its id; the floor's name
  comes from the appliance's tag (`Erdgeschoss` reads "Erdgeschoß").
- **Read-only vacuum:** without `commandTopic` the tab shows the state, and its controls are disabled in their places.
- **No confirmation dialogs.** Every action can be taken back with one tap.
- **Feedback:** after a tap the switch or button turns its symbol, says "gesendet, warte auf den Roboter" and takes no
  tap until the state follows, at most 30 s; then the snackbar says that the vacuum did not react.
- **A start of the Deebot waits 4 minutes and can be cancelled** (Gerald, 2026-12-27, after the server's trial): it
  fills its mop for about 2 minutes and reads `docked` until it leaves, so 30 s would report a failure on every start.
  For `clean` and `cleanEntrance` on a vacuum of the class `…ecovacs.DeebotVacuumAppliance` the wait is 4 minutes (the
  server's advice), and a tap on the switch in this time sends `dock`, so a start by mistake can be taken back at
  once. The other buttons stay locked: a pause in this time would not be kept. The Dreame follows within 3 s and
  keeps 30 s. Both times are constants; the class is the only thing that tells the two apart.
- **The way home gets 4 minutes too.** Nothing in the state tells that a vacuum turned home: the Deebot reads `active`
  until it is docked, the Dreame `stopped` for a moment and then `active`. So `dock` is waited for until `docked`, with
  the switch still on and its controls locked; after 4 minutes the message says that it did not react. Found while
  building (2026-12-27): 30 s would report a failure on every way home longer than that.
- **Sent is not obeyed:** `/execute` answers 204 for a lost command too, so only the state ends the wait. The wait for
  a `dock` ends with `docked`, for `pause` with `paused`, for `resume` and a start with `active` and not paused.

## Risks / Trade-offs

- [A pause made in the Ecovacs app, or a stuck Deebot, shows as "Unterwegs" with the switch on] → off still sends it
  home.
- [The switch says on while the vacuum stands] → the state line above says "Steht" with a warning symbol.
- [Seven navigation tiles in one row, nine with the debug mode on] → measured at 1024 px (2026-12-27): with seven
  tiles every label fits at 14 px. With nine a tile is 96 px wide; "Saugroboter" fits (82 px), "Fenster / Klima"
  does not (102 px), so with nine tiles the labels step down to 12 px, a step of the type scale. "Sauger" is not
  needed.
