# Open proposals

Draft primers waiting to be turned into an OpenSpec change (`/opsx:propose`).

As soon as an item is turned into a change (a directory exists under
`openspec/changes/`), **delete its entry here** — do not tick it off, do not
keep it as a done marker. OpenSpec is the record from that point on; this file
stays short and only ever lists work that is still un-proposed.

## Kiosk top bar: slimmer, nicer, and reusable as a general info line

Wanted by the user (2026-12-17, written from the backend session). Today the top bar of the kiosk
pages is the water alarm only: `src/components/KioskFloodAlarm.vue`, a Vuetify `v-system-bar` with
`app`, height **48 px**, red and pulsing (`kiosk-water-pulse`), shown only while a `FLOOD_SENSOR`
reports wet, mounted once in `App.vue` (`v-if="kioskMode"`).

### What to do

1. **Look nicer and slimmer.** Less height than 48 px, calmer typography, icon and text aligned; the
   flood alarm must stay unmistakable (red, pulsing).
2. **Fit it in so nothing leaves the screen.** When the bar appears, the page content must shrink or
   move with it (`--kiosk-top-inset` / `$vuetify.application.bar`), never get pushed below the bottom
   edge or hidden behind the bar. Check every kiosk page with the bar on and off.
3. **Maybe always visible.** If the bar stays permanently, the layout no longer jumps when an alarm
   comes and goes. Decide in the change; a permanent bar needs a sensible idle content.
4. **Make it reusable.** Split the bar (look, layout) from the flood logic: a generic component with
   input parameters for **colour / severity**, **pulsing on/off**, icon and text. The flood alarm is
   one producer and always wins over everything else.

### Why: the bar becomes the house's info line

The backend plans to use it for energy hints (java-overmind-server, `ai/open-proposals.md`,
proposal H "summer climate control"): short messages that steer behaviour, e.g.
- green: "Alles optimal - wenn du was einschalten willst, gerne",
- e.g. "Wäsche: die nächsten 2 h sind gut",
- amber/red: "Gerade ungünstig" / "Jetzt problematisch".

There is **no backend contract for these messages yet**; this item only prepares the bar (look,
layout, parameters). The data source follows with a later backend change, then a draft brief for
the frontend.
