## Why

The UI/UX review of 2026-12-20 (WCAG 2.2 AA, Material 3 and Apple HIG touch rules, axe-core on
every page) found that many single controls are hard to hit, have no name, show no keyboard focus,
or speak the wrong language. Icon buttons are 20 to 36 px, 26 of 63 icon buttons and all 25
progress indicators have no accessible name, the meaning of several buttons exists only in a hover
tooltip that never appears on touch, `.noFocus` removes the focus mark from every kiosk tile, the
document says `lang="en"` while the GUI runs in German, and the date filters show
`mm/dd/yyyy, hh:mm AM` on an English device next to `20.12.2026` everywhere else. This change
fixes what makes one control usable and understandable, without reordering the look of the pages;
the colour, contrast and font-size work follows in the design-token proposal.

## What Changes

- **Touch targets.** Every control that is tapped has a hit area of at least 44x44 px. A
  destructive action (delete) is at least 8 px away from the nearest other action. The height of the
  info bar and the audio bar and the layout on the 1024x600 tablet do not change.
- **Accessible names.** Every icon-only button and link, every slider, every progress indicator
  that carries a value, the Music Assistant iframe and every form field has an accessible name from
  the translations. Progress indicators that only decorate a value shown as text beside them are
  hidden from assistive technology.
- **Tooltips.** No control depends on a hover tooltip for its meaning; the name sits on the control.
  The tooltips that stay show plain text (the 8 tooltip `v-html` uses go).
- **Keyboard focus.** One visible focus ring for all focusable elements when the keyboard is used;
  the `.noFocus` rules (14 copies) go. Touch and mouse use show no ring.
- **Reduced motion.** With `prefers-reduced-motion: reduce` no animation or transition runs
  (flip card, camera page, audio plan map, Vuetify transitions), in addition to the pulse and
  marquee that already respect it.
- **Document language and headings.** `<html lang>` follows the i18n locale; the Vuetify
  component texts follow it too. The classic pages get an `h1` (the app bar title), as the kiosk
  pages already have through the page header.
- **One term per thing.** The texts that are the same in `de-AT.json` and `en-US.json` (57) are
  reviewed; the German GUI uses German terms for events and nodes, and one term for each thing.
- **Date, time and numbers.** A shared date-time field replaces the five browser
  `datetime-local` inputs (event filter, archive filter, recording job) and shows date and time in
  the GUI language, 24-hour. Every number shown with decimals uses the decimal separator of the GUI
  language.
- **Destructive actions.** In rows that hold delete next to everyday actions, delete stands apart
  (last, with the 8 px gap) and keeps its confirmation dialog. Undo in the snackbar is not part of
  this change: the backend has no restore for the deleted records.

## Capabilities

### New Capabilities

- `accessible-controls`: minimum touch target and spacing of destructive actions, accessible
  names, tooltips as addition only, visible keyboard focus, reduced motion, page heading.
- `locale-formatting`: document language follows the GUI language, one term per thing in each
  language, date-time entry and display and number format in the GUI language.

### Modified Capabilities

None. The event filter, archive filter and recording-job specs do not say how a date is entered.

## Impact

- Styles: `src/styles/` gets the shared rules for touch target, focus ring and reduced motion;
  the `.noFocus` blocks in 14 components and views are removed.
- Components and views with icon buttons, sliders and progress indicators: `KioskCameras`,
  `KioskMigrations`, `KioskPersonenVerwaltung`, `KioskPersonenEvents`, `KioskPersonenArchiv`,
  `KioskAudio`, `AppliancePanel`, `SwitchPanel`, `PlanPanel`, `WindowContactPanel`,
  `BatteryIndicator`, `CopyButton`, `Snackbar`, `AppBarMenu`, `NavDrawer`, `App.vue`,
  `CameraStreamSettings`, the heat-pump and climate dialogs, the audio sliders, the overview
  panels with progress bars.
- New shared component for date-time entry, used by `KioskPersonenEvents`,
  `KioskPersonenArchiv` and `CameraRecordingJobDialog`; new Vuetify components registered in
  `src/plugins/vuetify` (date picker, time picker).
- `src/locales/de-AT.json`, `src/locales/en-US.json`: new names, changed German terms.
- `src/main.ts`, `App.vue`, `public/index.html`: language of the document and of Vuetify.
- `src/utils/overmindUtils.ts` and the panels that format numbers with `toFixed`.
- No backend change, no new dependency.
