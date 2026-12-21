## Why

The GUI is laid out for the 1024x600 kiosk tablet, and the phone is the emergency remote: it must
work when nobody is near a tablet. Measured at 390x844 on 2026-12-21, it does not work well. The
overview spends its first 330 px and more on status panels that leave half the width empty, the
Personen page gives the navigation 220 px and pushes its content 37 px off the screen, and device
rows wrap names over four lines with the battery badge on top of the timestamp. On top of that the
page height comes from `100vh`, which mobile browsers make taller than the visible area, and the
GUI cannot be put on a home screen as an app. This is the last open item of the UI/UX review of
2026-12-20; the changes it depended on (lists, popups, plan, tokens) are archived.

## What Changes

- **Overview below 600 px:** the section "Häufig" comes first, the status panels follow and fill
  the width (small panels two per row, weather and power panel over the full width). The power
  panel keeps every value.
- **Personen page below 600 px:** the three links become a row above the video, the camera selector
  and the video take the full width, and status cards stay inside the screen.
- **Device rows below 600 px:** rows of the device list and of the window contacts list get two
  lines, name above, state, battery and time below, without overlap.
- **Visible height instead of `100vh`:** the app and everything sized from the viewport height (10
  places in 5 files) use the dynamic viewport height, with `100vh` as fallback.
- **Safe areas:** `viewport-fit=cover` and the safe-area insets on the fixed parts (info bar, page
  header, audio bar, bottom-anchored controls), so notches and gesture bars cover nothing.
- **No clipped or scrolling width:** the plan box is sized from the page's content width instead
  of the viewport width (today it is 12 px too wide and clipped at the right on every plan tool at
  tablet and desktop size), the audio bar's 4 px inner overflow on the phone goes, and no page
  scrolls sideways at 390 px.
- **Installable:** a web app manifest, a `theme-color` and large icons, so the GUI opens from the
  home screen of a tablet or phone without browser chrome.
- Nothing changes at 1024x600 except the plan box's right edge.

## Capabilities

### New Capabilities
- `viewport-and-safe-areas`: the app fills the visible viewport on mobile browsers, keeps its fixed
  parts clear of device safe areas, and never scrolls sideways.
- `installable-app`: the GUI can be installed to a home screen and opens there as a standalone app
  in the GUI's colours.

### Modified Capabilities
- `kiosk-overview-tiles`: new requirement for the order and widths of the overview below 600 px.
- `kiosk-personen-page`: new requirement for the page layout below 600 px.
- `appliance-list`: new requirement for two-line rows below 600 px, also for the window contacts
  list.
- `kiosk-site-plan`: new requirement that the plan fits the page's content width.

## Impact

- `public/index.html` (viewport, manifest link, `theme-color`), new `public/manifest.webmanifest`
  and icons in `public/`.
- `src/App.vue`, `src/styles/tokens/` and `src/styles/_kiosk.scss` (app height, safe-area tokens,
  insets of fixed parts).
- `src/components/EventsTimeline.vue`, `EventMediaDialog.vue`, `audio/PlanAudioLayer.vue`,
  `audio/KioskAudioBar.vue` (viewport height); `KioskInfoBar.vue`, `KioskPageHeader.vue` and the
  bottom-anchored controls (safe areas).
- `src/views/KioskOverview.vue` and the status panels (`KioskPanel`, `KioskClockPanel`,
  `KioskPowerPanel` and the others) for the narrow layout.
- `src/views/KioskPersonen.vue`, `src/components/AppliancePanel.vue`, `WindowContactPanel.vue`.
- `src/views/KioskPlan.vue`, `src/components/floorplan/Floorplan.vue` (plan box width).
- No server change, no new dependency, no service worker.
