## Why

The top bar of the kiosk pages is the water alarm only: a 48 px red bar that appears while a flood
sensor is wet and pushes the page down when it comes and goes. It is heavier than it needs to be,
and it cannot show anything else. The backend plans to use the top edge as the house's info line
for energy hints ("Wäsche: die nächsten 2 h sind gut", "Gerade ungünstig"), so the bar has to
become a general, reusable component now, before the first such message source exists.

## What Changes

- The kiosk pages get a **permanent info bar** at the top, about 32 px high instead of 48 px, with
  calmer typography and the icon and text aligned on one line. It is visible on every kiosk page,
  also when there is nothing to report, so the layout no longer jumps when a message comes or goes.
- While there is no message, the bar shows **idle content**: today's weekday, date and the current
  time in the selected language, in a neutral colour.
- The bar is split into a **generic bar** (look, layout) and **message producers**. A message has a
  severity (info / success / warning / error, which sets the colour), pulsing on/off, an icon and a
  text, and optionally a target page opened on tap.
- The **water alarm becomes one producer**. It always wins over every other message and keeps its
  current behaviour: red, pulsing, names of all wet sensors, tap opens "Melder", no dismiss.
- **Every kiosk page fits below the bar**: page content, fixed parts (audio page, events timeline,
  back buttons, the Personen live video) and dialogs leave room for the bar's height, so nothing is
  covered and nothing is pushed off the bottom edge.
- **BREAKING (visual)**: the kiosk pages lose about 32 px of height permanently. The flood spec's
  "no alarm → same layout as before" no longer holds and is replaced.

No backend contract for the energy hints exists yet; this change only prepares the bar. No new
message source other than the water alarm is added.

## Capabilities

### New Capabilities
- `kiosk-info-bar`: the permanent top bar of the kiosk pages – its look, idle content, message
  model (severity, pulsing, icon, text, tap target), priority between messages, and how every kiosk
  page makes room for it.

### Modified Capabilities
- `kiosk-flood-alarm`: the alarm is now shown in the info bar instead of its own bar; the
  "Panel stays usable during an alarm" requirement changes (bar height, layout without an alarm,
  bar always present), and the alarm's precedence over other messages is added.

## Impact

- `src/components/KioskFloodAlarm.vue`: loses its template and look; keeps its data source
  (REST + SSE) and publishes the alarm as a message.
- New generic bar component and a small shared message registry under `src/components` /
  `src/utils`; i18n keys for the idle content in `src/locales/de-AT.json` and `en-US.json`.
- `src/App.vue` (mounts the bar, `--kiosk-top-inset`), `src/styles/_kiosk.scss`.
- Every kiosk page has to be checked with the bar; known spots that compute heights themselves:
  `KioskAudio.vue`, `EventsTimeline.vue`, `KioskMigrations.vue`, `KioskPersonen.vue` (live video
  size from `window.innerHeight`), `EventMediaDialog.vue`, the overview tile heights.
- No backend or API change.
