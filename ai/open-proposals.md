# Open proposals

Draft primers waiting to be turned into an OpenSpec change (`/opsx:propose`).

As soon as an item is turned into a change (a directory exists under
`openspec/changes/`), **delete its entry here** — do not tick it off, do not
keep it as a done marker. OpenSpec is the record from that point on; this file
stays short and only ever lists work that is still un-proposed.

## Vacuum programs: switch and times on the page "Saugroboter"

Waits for the server: its change `vacuum-programs` in `java-overmind-server` is proposed, not built (2026-12-27).
Propose the GUI change when the final contract is in the server's `ai/draft-robot-vacuum-for-frontend.md`.

Gerald, 2026-12-27: "ich will bei den Staubsaugern noch sagen können: Programm aus/ein". Decided by him on the
server side the same day: the server holds the programs for both vacuums (the Deebot's own schedule can be read
through ioBroker but not switched), and the GUI also edits the times with their days.

Planned contract (may still change):

- `GET /vacuumprograms`: one entry per robot vacuum, also without a program:
  `{"applianceId":222,"enabled":true,"slots":[{"time":"09:00","days":"MON,TUE,WED,THU,FRI"}],"nextStart":<epoch ms or null>}`.
  Days in the format of `/wakealarms`, at least one per slot, up to 14 slots.
- `PUT /vacuumprograms/:applianceId` with `enabled`, `slots` or both; a missing field stays unchanged. It answers
  with the stored entry, 400 with `{"reason":...}`, or 404. No `/execute` command for this.
- State field `programEnabled` (boolean) on both vacuums, missing while the program has no times: then hide the
  switch but still offer the time editor. It follows right after the `PUT`. Add it to `COMPACT_PATHS`.
- The times are not in the state: read them by route, again when `programEnabled` changes or the editor opens.
- Off never touches a running job; the existing commands stay.
- Start values: 222 Monday to Friday 09:00, Saturday and Sunday 10:00; 221 none.

For the GUI: a switch "Programm" per tab, the next start, and an editor for the times with days (the wake alarm
page has such an editor). A mock comes first.
