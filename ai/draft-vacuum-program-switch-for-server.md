# Draft for java-overmind-server: switch a vacuum's program off and on

Primer for an OpenSpec change in `java-overmind-server`. It builds on the server's `robot-vacuum` (commands live
since 2026-12-27, contract in `ai/draft-robot-vacuum-for-frontend.md`). The GUI side is the kiosk page "Saugroboter"
(`/app/kioskvacuum`, spec `kiosk-vacuum-page` in `overmind-gui`). Nothing in the GUI is built before the answer to
this.

**Answered 2026-12-27:** the server proposed its change `vacuum-programs`. Gerald decided there that the server
holds the programs for both vacuums and that the GUI edits the times too, so the parts below about the vendors'
schedules and "times are not edited" no longer hold. The planned contract is in the GUI change
`kiosk-vacuum-program` (`openspec/changes/kiosk-vacuum-program/design.md`).

## Why

Gerald, 2026-12-27: "ich will bei den Staubsaugern noch sagen können: Programm aus/ein". He wants to switch a
vacuum's program off and on from the kiosk, without the vendors' apps.

## What "Programm" means here

Read by the GUI side, not confirmed by Gerald: the timed cleaning that each vacuum runs by itself, set up in the
vendor's app (Dreame 221 upper floor, Deebot 222 ground floor). The server has no schedule of its own for the
vacuums, so nothing else fits. If the server side knows better, or ioBroker shows something else under that name,
ask Gerald before building.

## What the server should do

- **State:** each `ROBOT_VACUUM` tells whether its program is on, for example `state.programEnabled` (boolean,
  missing while unknown or when the vacuum has no program).
- **Commands:** two more commands of the actor `vacuum`, for example `programOn` and `programOff`, per vacuum, sent
  through `POST /execute` like the others.
- **Off means:** the vacuum does not start by itself. A job that runs is not touched, and `clean`, `cleanEntrance`,
  `pause`, `resume` and `dock` work as before.
- **On means:** the program as it was set up runs again. The times themselves are not edited from the kiosk.
- If a vendor has several timed entries, one switch covers all of them. If a vendor has no way to switch them, the
  field stays missing for that vacuum and the GUI hides the switch.

## Open on the server side

- What ioBroker offers for this at the Dreame and at the Deebot, and whether both can be read back.
- If a vendor cannot switch its own program: whether the server should then hold the program itself (start times in
  the server, vendor schedule emptied). That is a bigger change; ask Gerald first.

## What the GUI needs back

The names of the state field and of the commands, for which of the two vacuums they work, how long the state takes
to follow a command (the answer to `/execute` is 204 also when a command was lost), and whether the field is in the
compact paths or must be subscribed.
