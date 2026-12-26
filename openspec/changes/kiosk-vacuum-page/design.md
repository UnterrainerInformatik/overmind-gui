## Context

The server lists both vacuums as appliances of type `ROBOT_VACUUM` with `activity` (`docked`, `stopped`, `active` or
missing), `connected` and, with `vacuum-commands`, `paused`. Commands go through `POST /execute` with the actor path
`vacuum`. The Deebot reports no pause itself: standing in a room it reads `active`.

## Goals / Non-Goals

**Goals:** everything on one screen at 1024 x 600 px, two taps from the overview.

**Non-Goals:** a cleaning map, single rooms of the upper floor, schedules, battery level.

## Decisions

- **A page, not a tool of the plan.** There are two devices and few buttons, no places to tap. The plan's tool bar has
  no room for another name at 1024 px either.
- **Shown state:** `paused` → "Pausiert"; else `docked` → "In der Station", `stopped` → "Steht", `active` →
  "Unterwegs"; missing or offline → "Nicht erreichbar".
- **Buttons follow the state.** Pause while on its way, resume while paused or standing, cancel in both cases. In the
  station a card offers its start buttons instead.
- **One start button per floor**, on the vacuum's card, and no button for both: the ground floor is cleaned more often
  (Gerald, 2026-12-26). It is off while the vacuum is out, so it cannot restart a running job.
- **"Eingangsbereich"** stands on the ground floor's card under the same rule. The card is recognised by `entranceArea`
  in its config, not by its id.
- **No confirmation dialogs.** Every action can be taken back with one tap.
- **Feedback:** after a tap the button is busy until the state follows, at most 30 s; then the snackbar says that the
  vacuum did not react.

## Risks / Trade-offs

- [A pause made in the Ecovacs app shows as "Unterwegs"] → pause and cancel still work.
- [Nine navigation tiles in one row with the debug mode on] → measured at 1024 px; if "Saugroboter" does not fit, the
  tile reads "Sauger".
