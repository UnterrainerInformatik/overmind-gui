# Open proposals

Draft primers waiting to be turned into an OpenSpec change (`/opsx:propose`).

As soon as an item is turned into a change (a directory exists under
`openspec/changes/`), **delete its entry here** — do not tick it off, do not
keep it as a done marker. OpenSpec is the record from that point on; this file
stays short and only ever lists work that is still un-proposed.

## Kiosk intrusion alarm from the server (confirm on all devices)

Follow-up of `kiosk-intrusion-alarm`, once the server change
`server-intrusion-alarm` (java-overmind-server, proposed 2026-12-18, not yet
implemented) is deployed. The user wants one confirmation to end the alarm on
all kiosk devices.

- Show the alarm from `GET /intrusionalarm` (on start and on every SSE
  reconnect) and from the SSE event `intrusion-alarm` (same JSON, no
  registration). Contract: the server's `openspec/changes/server-intrusion-alarm/`
  (`specs/intrusion-alarm/spec.md`, design "API contract"). Times are UTC
  without a suffix.
- Confirm with `POST /intrusionalarm/confirm` `{revision}`; a 409 carries the
  current state (new entries since) and clears nothing.
- Drop the local detection (`KioskIntrusionAlarm.vue` triggers,
  `localStorage` `kioskIntrusion`, the alarm `LiveApplianceList`); keep the
  message, the priority and the tone. Push goes via ntfy from the server.
