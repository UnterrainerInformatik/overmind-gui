## Context

See proposal.md for the motivation. State of the code that shapes the approach:

- Vue 2.6 with Vuetify 2.5 (components registered one by one in `src/plugins/vuetify`), vue-i18n 8.
  Shared styles live in `src/styles/` (`_kiosk.scss` already holds the pulse rules with their
  `prefers-reduced-motion` handling).
- 63 of 139 `v-btn` are icon or fab buttons; 26 of them have neither `aria-label` nor `title`.
  Sizes are Vuetify's `x-small` (20 px), `small` (28 px) and default (36 px). The newer kiosk parts
  (`KioskToolButton`, `KioskPageHeader`, `KioskSettingsMenu`, the audio components) already have
  44 px targets, names and a `:focus-visible` style of their own.
- `.noFocus:focus::before { opacity: 0 }` is copied into 14 components; it removes Vuetify's
  grey focus overlay, which otherwise stays on a tile after a tap.
- `main.ts` creates the i18n with `locale: 'en'`; `App.vue` sets `de` or the stored language in
  `mounted`. `public/index.html` has `lang="en"`. Vuetify has no language set.
- Dates are formatted through `dateUtils` with `$i18n.locale` almost everywhere; the exceptions
  are the five `datetime-local` inputs, whose format the browser decides. Their value is the local
  wall-clock string `YYYY-MM-DDTHH:mm`, which the pages convert themselves.
- Numbers: `overmindUtils.formatClimateTemperature` is locale-aware; `formatNumber`, the weather
  panel, the water meter panel and raw state values use `toFixed` or no formatting.
- The tablet is 1024x600; info bar and audio bar never change their height (user rule).
- `page.kiosk.toggleDetails`, named in the review as swapped between the files, no longer exists.

## Goals / Non-Goals

**Goals:**

- Shared rules in one place instead of per-component fixes, so that new controls comply without
  extra work.
- No visible change of layout on the 1024x600 tablet beyond larger gaps where two small buttons
  stood closer than their hit areas allow.

**Non-Goals:**

- Colours, contrast, font sizes and "state not by colour alone": the design-token proposal.
- Size and hit area of the symbols on the plans: they follow the plan scale and belong to the
  plan specs.
- `v-html` in tile labels (`KioskSwitchPanel`, `KioskPlanPanel`, `KioskMultiStatePanel`): these
  render configured labels with line breaks, not tooltips.
- Undo for deletions: the backend deletes for good, and a client-side delay would be a new
  behaviour of its own.
- Search, filters and states of the classic lists: the lists proposal.

## Decisions

### 1. Hit area by pseudo-element, drawn size unchanged

A shared rule in `src/styles/_controls.scss` gives every `.v-btn--icon` and `.v-btn--fab` smaller
than 44 px a centred `::after` of 44x44 px (`position: absolute`, `inset` computed from the size
class). The button keeps its drawn size, so rows, bars and the 508 px content height stay as they
are. Where two such buttons stand closer than their hit areas allow, the gap between them grows
(margin), found per row during the work. Text buttons (`small`, `x-small`) and filter controls
get `min-height: 44px`.

Alternative: make all icon buttons 44 px. Rejected: it widens every row with several actions and
changes the layout of the tablet pages, which the user wants to keep.

Alternative: a wrapper component for icon buttons. Rejected: 63 call sites to rewrite for what one
style rule does, and Vuetify's own buttons (clear icons, pickers) would stay outside.

### 2. Destructive actions: order and gap, by a class

A class `control-destructive` on delete controls adds the 8 px distance on top of the hit area
(margin on the side of the neighbour); the delete control moves to the end of its row where it is
not there yet. The existing `ConfirmDialog` stays the guard. No overflow menu: it would add a tap
to a rarely used action but also hide it, and the rows have the room.

### 3. Names from i18n, tooltip as the same text

Each unnamed control gets `:aria-label="$t(...)"`. Where a tooltip exists, label and tooltip use
the same key, and the tooltip renders `{{ }}` instead of `v-html`; translations that contain
markup are rewritten as plain text. Sliders get `aria-label` through Vuetify's input attributes;
`v-progress-linear` and `v-progress-circular` get `aria-hidden="true"` where the value stands
beside them as text (the overview bars), else `aria-label`; loading spinners get the label
"Loading". The iframe gets `title`.

A unit test over the templates guards the result: every `v-btn` with `icon` or `fab` must carry
`aria-label` or `title` (run by `npm run test:unit`). axe-core in the Puppeteer run checks the
rendered pages.

### 4. One focus ring, `.noFocus` removed

`src/styles/_controls.scss` defines the ring once:
`:focus-visible { outline: 2px solid <light colour>; outline-offset: 2px }` for buttons, tiles
(`.v-card--link`, `.v-sheet` with tabindex), list items, chips, links and SVG plan elements, and
hides Vuetify's `:focus::before` overlay for all of them, so that a tap leaves no grey veil. That
makes the 14 `.noFocus` rule copies and the class itself unnecessary; they are deleted. The
existing `:focus-visible` background styles of the newer kiosk parts stay and get the ring in
addition. Inside elements that clip (`overflow: hidden`), the offset is negative so the ring is
not cut off.

Alternative: keep `.noFocus` and add the ring per component. Rejected: that is how the 14 copies
came about.

### 5. Reduced motion: one blanket rule

One media query in the shared styles sets `animation-duration`, `animation-iteration-count`,
`transition-duration` and `scroll-behavior` to "none" values for `*`, `::before` and `::after`.
It covers Vuetify's transitions, `FlipCard`, `KioskCamera`, `AudioPlanMap` and everything added
later. The existing specific rules (solid colour instead of pulse, standing info bar text) stay,
because they decide what is shown instead of the motion. Code that waits for `transitionend`
still gets the event, since the duration is 0.01 ms and not `none`.

### 6. Language: one function sets all three

A function `setLanguage(lang)` (in `src/locales/`) sets `i18n.locale`, `vuetify.framework.lang.current`
and `document.documentElement.lang`, and stores the choice. `main.ts` calls it before the app is
mounted with the stored language or `de`, so the first paint is right; `App.vue` and the language
menu call it instead of writing `$i18n.locale`. Vuetify's `de` and `en` locale files are
registered in the plugin. `index.html` gets `lang="de"` as the static default.

### 7. Terms

German terms, decided here, applied to all keys that name the thing:

| Thing | German | English |
| --- | --- | --- |
| detection event | Ereignis / Ereignisse | Event / Events |
| stored events | Archiv | Archive |
| camera host (go2rtc machine) | Knoten | Node |
| appliance | Gerät | Appliance |

The remaining identical texts are proper names, units or the same word in both languages (Audio,
Radio, Name, Person, Pause, Balance, Wind, warm, ID, IP, MAC, EQ, W) and stay; "Dark Theme",
"Help Tooltips", "Language", "Relay", "Flat", "Boost", "Quiet" and "Live" get German texts.

### 8. Date-time field: Vuetify pickers in a dialog

A component `DateTimeField` takes and emits the same `YYYY-MM-DDTHH:mm` string as the browser
input, so the three callers keep their conversion code. It shows a read-only `v-text-field` with
the value formatted by `dateUtils.dateToShortDateTime(…, locale)` and a clear button; a tap opens
a `v-dialog` with `v-date-picker` and `v-time-picker` (`format="24hr"`, `locale` from i18n) side
by side at 1024x600 and stacked on narrow screens, with "OK" and "Cancel". The dialog may cover
the audio bar (sub pages may).

Alternative: three selects (day, month, year) plus time. Rejected: more taps and no calendar.
Alternative: keep `datetime-local` and set `lang` on the input. Rejected: browsers ignore it and
follow the browser language.

### 9. Numbers: one helper

`overmindUtils.formatNumber(value, precision, omitZero, locale)` formats with
`toLocaleString(locale, …)`; `formatClimateTemperature` builds on it. The `toFixed` uses that end
up on screen (weather panel, water meter, plan value cards) go through it; `toFixed` for SVG
coordinates and for values sent to the backend stay. Temperatures get one decimal everywhere.
`formatNumber` returns a string after this; callers that calculate with its result are changed to
calculate first.

## Risks / Trade-offs

- [Invisible hit areas cover a neighbouring control] → the rule only applies to icon and fab
  buttons; rows with several of them are checked in Puppeteer by `elementFromPoint` on a grid
  around each button, and get wider gaps.
- [The global focus rule shows a ring where Vuetify focuses programmatically, such as the first
  element of a dialog] → `:focus-visible` follows the browser heuristic, which shows no ring after
  a pointer action; checked on the tablet size with touch emulation.
- [The blanket reduced-motion rule breaks a component that measures during a transition] → all
  pages and dialogs are opened once with the media feature emulated.
- [German terms differ from what the user says at home] → the table in decision 7 is the place to
  change them; it is one edit in `de-AT.json`.
- [`formatNumber` returning a string breaks arithmetic at a caller] → callers are listed and
  checked by the type checker and the unit tests.
- [Two more Vuetify components in the bundle (pickers)] → accepted; they are loaded with the app
  like the rest.

## Migration Plan

Frontend only, deployed by push to master after archive. Rollback is the revert of the commit;
nothing is stored in a new format (the language key in `localStorage` stays as it is).
