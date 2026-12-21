## 1. Reference and suite

- [x] 1.1 New suite `phone-and-small-screens.mjs` in the verification harness (from the probes `phone-probe.mjs` / `phone-probe2.mjs`, which are then deleted): screenshots of overview, lights tool, Personen page, device list and window contacts list at 1024x600 and 390x844 as the "before" reference; verify the files are in `out/`
- [x] 1.2 Add a mock for the window contacts list so its rows load in the suite; verify the 390x844 screenshot shows rows, not the load error

## 2. Viewport height and safe areas

- [x] 2.1 Tokens in `src/styles/tokens/`: `--app-height` (`100vh`, `100dvh` under `@supports`) and `--safe-top/right/bottom/left`; verify with computed style on `:root` in the suite
- [x] 2.2 Replace the 10 uses of `100vh` (`App.vue`, `EventMediaDialog.vue`, `EventsTimeline.vue`, `PlanAudioLayer.vue`, `KioskAudioBar.vue`) with `var(--app-height)` and override Vuetify's `min-height` on the application wrap; verify `grep -rn "100vh" src` finds only the token and that the app's computed height equals `innerHeight` at 390x844 and 1024x600
- [x] 2.3 `viewport-fit=cover` in `public/index.html`; side padding from the safe-area tokens on info bar, page header, audio bar and main content; verify with the tokens overridden to 47 px left that the header's back button and the audio bar's first control start right of 47 px while the bars' backgrounds start at 0
- [x] 2.4 Bottom: `padding-bottom` on the audio bar and `--kiosk-bottom-inset` including `--safe-bottom` (with and without the bar); verify with the token overridden to 34 px that the bar's buttons end 34 px above the viewport bottom and the settings gear and a page's back button sit above the bar
- [x] 2.5 Verify at 1024x600 without overrides: info bar 32 px at the top, audio bar 60 px at the bottom, content height 508 px, as before

## 3. Overview below 600 px

- [x] 3.1 `KioskOverview.vue`: move the status panels' configuration to `data` and the panels into one block rendered before or after "Häufig" by `xsOnly`; verify at 390x844 that the heading "Häufig" is the first content below the info bar and that "Alle", "Rollos Erdgeschoß runter" and "TV" are inside the viewport
- [x] 3.2 Narrow grid for the status block: two columns, weather and power panel over both, fixed panel widths lifted; verify by computed width that the power panel spans the content width, the clock shares its row, and the power panel shows the same number of values as at 1024 px
- [x] 3.3 Verify focus order at 390x844 (Tab reaches "Häufig" before the status block) and that resizing from 1024 px to 500 px moves the block without a reload
- [x] 3.4 Verify at 1024x600 against the reference of 1.1: status panels above "Häufig", tile heights 78 px, no visible difference; run the suite `kiosk-overview-room-for-audio-bar`

## 4. Personen page and device rows below 600 px

- [x] 4.1 `KioskPersonen.vue`: row of three links above the video, camera selector, video and state cards at content width; verify at 390x844 that the three links share one row at 48 px height or more, the error card ends inside the viewport and the page's scroll width is 390
- [x] 4.2 Verify the Personen page at 1024x600 against the reference: links in a 220 px column left of the video
- [x] 4.3 Shared narrow row styles in `src/styles/` and their use in `AppliancePanel.vue`: name on at most two lines without indent, second line with state icon, battery and time; verify at 390x844 with a 45-character name that the row has two lines and the bounding boxes of battery and time do not intersect
- [x] 4.4 The same in `WindowContactPanel.vue`; verify as 4.3 on the window contacts list
- [x] 4.5 Verify both lists at 1024x600 against the reference (one-line rows) and that the expand control is 48x48 px at both sizes

## 5. Width

- [x] 5.1 Size the plan box from its container instead of the viewport width and remove `overflow-x: clip` from `.kiosk-plan` if nothing else needs it; verify on the lights and climate tools at 1024x600, 1280x800 and 1920x1080 that the plan's right margin equals its left margin and `.kiosk-plan` has scroll width = client width
- [x] 5.2 Verify after 5.1 that a light's marker still lies inside its click area and a tap on the area switches that light (suite `floorplan-second-area` stays green), also for a floor at 390x844
- [x] 5.3 Sweep at 390x844 over every kiosk page and classic page of the spec `viewport-and-safe-areas` ("No sideways scrolling"): fix the audio bar's 4 px and whatever else the sweep finds at its source; verify page scroll width = 390 on each and the bar's content width <= its width

## 6. Installable

- [x] 6.1 Icons 192 px, 512 px and 512 px maskable in `public/` (from a larger logo source if the user has one, else redrawn from the 228 px favicon); verify sizes with `file` and the maskable one's logo inside the inner 80 %
- [x] 6.2 `public/manifest.webmanifest` as in design D8, its link and `theme-color` in `public/index.html`; verify in the suite that the manifest is served as JSON with name, `start_url`, `display` and three icons that load, and that Chrome's `Page.getAppManifest` / `Page.getInstallabilityErrors` report no error

## 7. Whole change

- [x] 7.1 Run `npm run lint`, the unit tests and the production build (`npm run build`, the dev server does not type check); all pass
- [x] 7.2 Run the suites `phone-and-small-screens`, `kiosk-audio-bar`, `kiosk-page-bottoms` and `kiosk-light-and-sound`; all green
  - `phone-and-small-screens` 95/95, `kiosk-page-bottoms` all clear. `kiosk-audio-bar` and `kiosk-light-and-sound` fail, but identically on cfec19d (before this change): the suites are stale (kiosk routes and kiosk mode changed), not the app.
- [x] 7.3 User: on a kiosk tablet, check overview, a plan tool and the audio bar: nothing moved, the plan's right edge is visible
- [ ] 7.4 User: on a phone in the browser, check that the audio bar is fully visible with the address bar shown, and that overview, Personen and the device list look as specified
- [x] 7.5 User: install the GUI to the home screen of a phone or tablet and open it: no address bar, dark system bars, nothing under the notch or gesture bar
