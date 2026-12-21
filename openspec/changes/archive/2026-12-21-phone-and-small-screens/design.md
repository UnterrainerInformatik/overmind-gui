## Context

See proposal.md for the motivation. State measured on 2026-12-21 in headless Chrome against the dev
server, backend answered locally (probe `suites/phone-probe.mjs` and `phone-probe2.mjs` in the
verification harness at `~/.local/share/overmind-gui-verify/`):

- **Overview, 390x844:** the status panels are a wrapping flex row of fixed-width panels
  (`KioskPowerPanel` has `min-width` = `max-width` = 350 px, the clock panel about 140 px). The clock
  stands alone in its row with half the width empty. "Häufig" starts at y = 364 px with only clock
  and power panel loaded; with weather, waste and water meter it starts far lower. A media query at
  759 px already brings the tile grid to 4 columns.
- **Personen, 390x844:** `.personen-nav` is 220 px wide (56 % of the width); the state card beside
  it ends at x = 427, so the page scrolls 37 px sideways.
- **Device list, 390x844:** a row is one `v-expansion-panel` header in `AppliancePanel.vue` with
  Vuetify columns; a long name wraps over four lines with a hanging indent, and the battery badge
  lies on the timestamp. `WindowContactPanel.vue` is built the same way.
- **`100vh`:** 10 uses in `App.vue` (3), `EventMediaDialog.vue` (2), `EventsTimeline.vue` (1),
  `audio/PlanAudioLayer.vue` (2), `audio/KioskAudioBar.vue` (1) and one comment. `KioskMigrations`
  no longer uses it (it became a popup).
- **Plan width:** `.kiosk-plan` has a scroll width 24 px above its client width at every size
  (1024 > 1000); `.plan-layout` and `.plan-box--house` end 12 px right of the viewport.
  `KioskPlan.vue` hides this with `overflow-x: clip` ("the whole house plan's box is 100vw wide
  inside the padded page"). So nothing scrolls, but the box's right border and 12 px of it are cut.
- **Audio bar, 390 px:** the footer's content is 394 px in a 390 px bar.
- **`public/index.html`:** viewport `width=device-width,initial-scale=1.0`, favicons up to 228 px,
  no manifest, no `theme-color`. The largest logo source in the repository is 228 px.

Constraints from the review of 2026-12-20, which stay in force:

- The 1024x600 tablet is the main device; real tablets give about 1020x590 px. Everything is
  checked there first, then PC; the phone is emergency use.
- Info bar (32 px) and audio bar (60 px) are always there and never change their height.
- The frequent actions stay one tap on the overview.
- The power panel keeps all its values; no change simplifies or shrinks it.
- Chat is German; everything in the repository is English.

## Goals / Non-Goals

**Goals:**
- At 390x844 every page named in the specs is usable with one thumb and scrolls in one direction.
- One breakpoint and one source for app height and safe-area insets, used everywhere.
- No visible change at 1024x600 except the plan box's right edge.

**Non-Goals:**
- No redesign of pages for the phone beyond the listed ones (events, archive, audio page and the
  popups already have narrow layouts).
- No offline support and no service worker.
- No light theme, no change to tile heights or bar heights.
- No landscape-phone layouts of their own: landscape gets the safe-area insets and whatever the
  width-based rules give.

## Decisions

### D1. One breakpoint: narrow is below 600 px

Narrow means viewport width < 600 px: `@media (max-width: 599px)` in styles and
`$vuetify.breakpoint.xsOnly` in templates. This is the limit `kiosk-site-plan` ("Floors apart on
narrow screens"), the audio bar and the fullscreen popups already use. The overview's existing
759 px query for the tile grid stays as it is.

*Alternative:* a second limit at 760 px for the overview's reorder. Rejected: between 600 and 760 px
the panels still fit two and three per row, and a second limit means a second set of states to test.

### D2. Overview: "Häufig" first in the DOM, not by CSS `order`

The status panels move into one block in the template (their configuration, today inline in the
template, moves to `data`), and the template renders that block before or after the section
"Häufig" depending on `xsOnly`. Reading order and focus order then match what is seen.

Below 600 px the block is a two-column grid. Clock, waste and water meter take one column each;
weather and power panel span both. The fixed widths of the panels (`min-width`/`max-width` props of
`KioskPanel`, the 350 px of the power panel, 340 px of its inner card) are lifted inside the narrow
grid only, the way `.kiosk-overview-grid > *` already does it for the tiles. The power panel's rows
are percentage based and stretch with it; no value is removed.

*Alternative:* CSS `order` on a flex column. Rejected: focus order would stay "status first", which
fails WCAG 2.4.3 and was just fixed across the GUI. *Alternative:* a collapsible status block.
Rejected: it adds a control and a remembered state for an emergency layout, and the status is still
worth seeing after one scroll.

Re-mounting the status block when the width crosses 600 px restarts its panels' polling once. That
happens on a rotation or window resize only and is accepted.

### D3. Personen: the same three rows, laid out as a row

Below 600 px `.personen-nav` becomes a full-width flex row of three equal `KioskListRow` links with
icon and name and without the chevron; the container switches to a column, so camera selector, video
and state cards follow below at full width (`max-width: 100%` for `.personen-state`). No second set
of controls is rendered; it is the same markup with a narrow style.

### D4. Device rows: a narrow header layout in the two panels

`AppliancePanel.vue` and `WindowContactPanel.vue` get a narrow variant of the expansion header: a
two-line grid, line 1 the name (`-webkit-line-clamp: 2`, no negative margin, no indent), line 2
state icon, battery chip and time in a flex row with a gap. The battery badge, positioned over the
row today, is in the flow there. Both panels share the styles through one partial in `src/styles/`
instead of two copies. The expand control keeps its 48 px target from `styles/controls.scss`.

*Alternative:* replace both panels with `KioskListRow`. Rejected here: the panels are expansion
panels with their own detail content; that would be a rebuild, not a narrow layout.

### D5. App height as one custom property

`src/styles/tokens/` gets `--app-height: 100vh`, overridden with `100dvh` inside
`@supports (height: 100dvh)`. Every one of the 10 `100vh` uses becomes `var(--app-height)`,
including those inside `calc()` and `min()`. `dvh` rather than `svh`: the fixed bars must sit at
the visible bottom edge in both states of the browser bar.

Vuetify sets `min-height: 100vh` on `.v-application--wrap`; that rule is overridden with the same
property, otherwise the wrap stays taller than the app and the page scrolls by the height of the
browser bar. Checked by computed style, not by reading the source (Vuetify's specificity).

*Alternative:* set the height from `window.innerHeight` or `visualViewport` in JS. Rejected: `dvh`
is supported by every browser the tablets and current phones run, and the fallback is today's
behaviour.

### D6. Safe areas as tokens, applied in the fixed parts

`viewport-fit=cover` in the viewport meta. Tokens `--safe-top`, `--safe-right`, `--safe-bottom`,
`--safe-left` = `env(safe-area-inset-*, 0px)`.

- Left and right: padding on the info bar, the page header and the audio bar, so backgrounds run to
  the edge and content does not; the main content gets the same side padding added to its own.
- Bottom: the audio bar keeps its 60 px of content and gets `padding-bottom: var(--safe-bottom)`.
  `--kiosk-bottom-inset` becomes bar height plus `--safe-bottom` while the bar is shown and
  `--safe-bottom` alone otherwise, so the settings gear, back buttons, the events timeline and
  everything else that already uses the inset follow without their own change. Vuetify's footer
  registration gives `v-main` its bottom padding from the footer's measured height, so the content
  ends above the padded bar.
- Top: the manifest uses `display: standalone` (D8), which keeps the system status bar, and a
  browser tab has the browser's bar above the page, so the top inset is 0 in portrait. The info bar
  still adds `--safe-top` as padding so an Android cutout in landscape or a future fullscreen mode
  cannot cover its text; its 32 px of content stay.

On the kiosk tablets all four insets are 0, so no size changes there. That is a requirement of the
spec and is asserted at 1024x600.

Headless Chrome has no safe areas. The suite checks them by overriding the four tokens on `:root`
(34 px bottom, 47 px left), which tests the wiring; the `env()` values themselves are checked on a
real phone.

### D7. Plan box sized from its container

The plan box's width comes from the viewport width today, inside a page with 12 px padding, and the
overflow is clipped. It is sized from the width of its container instead (`100%` of the plan
layout, or the measured content width where the plan's scaling code needs a number), and
`overflow-x: clip` on `.kiosk-plan` goes if nothing else needs it; the sticky tool row keeps its
`-12px` side margins, which stay inside the page. The plan's scale is derived from the box width, so
markers and click areas follow by themselves; the suite checks a marker's position against its
area after the change.

The audio bar's 4 px and any other sideways overflow found by the sweep of task 5.3 are fixed at
their source, not with `overflow: hidden`.

### D8. Manifest as a static file, no service worker

`public/manifest.webmanifest`: `name` and `short_name` "Overmind", `start_url`
`/app/kioskoverview`, `scope` `/`, `display` `standalone`, `background_color` and `theme_color`
`#121212` (`--c-bg`), `lang` `de`. Icons: 192 px and 512 px with purpose `any`, and a 512 px
maskable one with the logo inside the inner 80 % on `#121212`. `index.html` links the manifest with
`<%= BASE_URL %>` and gets `<meta name="theme-color" content="#121212">`.

No service worker: Chrome and Edge no longer need one to offer installation, Safari never did, and
a cached shell would show a GUI that cannot reach the server. `index.html` keeps its no-cache
headers. No `@vue/cli-plugin-pwa`: it brings Workbox for nothing.

`start_url` is the kiosk overview because an installed app on a tablet or phone is the kiosk; the
classic pages stay reachable from its settings menu.

## Risks / Trade-offs

- [The panels' fixed widths are props on `v-card` and Vuetify writes them as inline styles; a media
  query cannot override them without `!important`] → follow the existing pattern
  (`.kiosk-overview-grid > *`), and assert computed widths in the suite.
- [`dvh` changes while the browser bar animates, so the bars may move during a scroll on the phone]
  → accepted; the page itself does not scroll on most kiosk pages, so the bar rarely changes.
- [Sizing the plan box from its container changes the plan's scale by 12/1024] → markers and areas
  derive from the same box; checked in the suite and by eye on the tablet (task 7.2).
- [A 512 px icon upscaled from 228 px looks soft on a home screen] → see Open Questions.
- [Installed PWAs on iOS keep their own storage, so a remembered audio target or plan region does
  not carry over from Safari] → accepted; those settings are per device already.
- [The dev server does not type check] → run the production build before the change is done.

## Migration Plan

Frontend only, deployed with the normal pipeline. Rollback is reverting the commit; a home-screen
icon installed in the meantime keeps opening the address.

## Open Questions

- Is there a logo source of 512 px or more (vector or bitmap) outside the repository? Without one
  the 512 px icons are redrawn from the 228 px favicon. This changes the icon files only.

## Implementation Notes

Found while building it; none changes a requirement.

- **D5:** the scoped `.v-app` rule in `App.vue` (height and a border) never applied: Vuetify's root
  carries `v-application`, not `v-app`. The app's height came from Vuetify's `min-height` on
  `.v-application--wrap` alone; that rule is now the only one, set from `--app-height`, and the dead
  block is gone (so is its never-drawn border).
- **D6, bottom:** Vuetify measures the footer once, at mount. The audio bar re-registers its height
  through a `ResizeObserver` on its border box, so `v-main` follows when the bottom inset changes
  (a phone turning). The two JS readers of `--kiosk-bottom-inset` (`KioskPersonenEvents`,
  `KioskPersonenArchiv`) parsed the property as a number, which a `calc()` breaks; they read
  Vuetify's measured `application.footer` instead.
- **D6, top:** the info bar grows by `--safe-top` and keeps 32 px of content; page header and
  `v-main` move down by it, and `--kiosk-top-inset` includes it in kiosk mode.
- **D6:** the settings gear is in the page header now, not fixed to the bottom; nothing but the
  events timeline used `--kiosk-bottom-inset` in CSS.
- **D4:** the rows keep one markup; below 600 px a shared partial (`styles/_device-row.scss`) lets
  the Vuetify columns step aside (`display: contents`) and wraps their parts into two lines. The
  window contacts list has no expand control; its row's control is the open-web-page button.
- **D7:** the house plan's wrapper was a shrinking flex item whose width came from the 100vw box;
  it takes `width: 100%` now like every other view. The house image is measured from the content
  width, 967 px instead of 990 px at 1024 px; markers and areas follow (checked in the suite).
- **D7:** the audio bar's 4 px came from the 44 px hit area (`::after`) of its last 36 px button;
  that hit area ends at the bar's edge.
- At 1024 px a 45-character device name already wrapped inside its column before this change; the
  row stays one 48 px line, as the requirement asks.
