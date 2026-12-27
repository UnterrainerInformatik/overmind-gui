## Context

The server lists both vacuums as appliances of type `ROBOT_VACUUM`: 222 "Saugroboter EG" (Deebot, tag "Erdgeschoss")
and 221 "Saugroboter OG" (Dreame, tag "1. Stock"). Live today, over the normal transports: `activity` (`docked`,
`stopped`, `active` or missing) and `connected`. Planned with `vacuum-commands` (answer of the server's session,
2026-12-27): `paused`, and the commands `clean`, `cleanEntrance` (222 only), `pause`, `resume` and `dock` through
`POST /execute` with the actor path `vacuum`. There is no on/off on the server and none will be built. Battery level,
error text, current room and cleaning time do not exist.

The state follows a command late: seconds with a push, up to 2 min (Deebot) or 5 min (Dreame) when a push is missed.
The Deebot reports no pause itself: paused in its app, lifted or stuck in a room it reads `active`.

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
- **The entrance button** is shown for the vacuum with `entranceArea` in its config, not by its id; the floor's name
  comes from the appliance's tag.
- **No confirmation dialogs.** Every action can be taken back with one tap.
- **Feedback:** after a tap the switch or button turns its symbol, says "gesendet, warte auf den Roboter" and takes no
  tap until the state follows, at most 30 s; then the snackbar says that the vacuum did not react. Whether 30 s are
  enough for the Dreame shows in the server's trial; the time is one constant.

## Risks / Trade-offs

- [A pause made in the Ecovacs app, or a stuck Deebot, shows as "Unterwegs" with the switch on] → off still sends it
  home.
- [The switch says on while the vacuum stands] → the state line above says "Steht" with a warning symbol.
- [Seven navigation tiles in one row, nine with the debug mode on] → measured at 1024 px; if "Saugroboter" does not
  fit, the tile reads "Sauger".
