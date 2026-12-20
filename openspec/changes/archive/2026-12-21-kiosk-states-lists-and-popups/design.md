## Context

See proposal.md for the motivation. What shapes the approach:

- Vue 2 with Vuetify 2, tokens from `design-tokens-and-readability` (`--c-*`, `--fs-*`,
  `--radius-*`, `--z-*`); `npm run lint` fails on colour literals, off-scale font sizes and
  z-index numbers.
- The audio parts are the model: `AudioQueueDialog`, `AudioRadioDialog`, `AudioBooksDialog` are
  `v-dialog`s with a `v-card-title.audio-dialog-title` (title, spacer, X button), full screen on
  `xs`; `AudioListRow` and `AudioCoverTile` are plain buttons with thumbnail, name, caption and
  trailing part. Dialogs already stay below the info bar (`--kiosk-top-inset` in `_kiosk.scss`).
- Error states today: ten views and eight audio components each show their own card or line with
  a fixed text; none names a reason or offers a retry. `axiosUtils` already tells a time-out, a
  cancelled call and a server answer apart internally.
- `ModalLoading` is mounted in `App.vue` and reads `gui/modalLoading`, but nothing sets that flag
  any more. The pages do not block; they start empty and fill later.
- Data (read from the live backend on 2026-12-20, read only): 193 appliances with `type` (17
  values, 6 without), `usageType`, `enabled`, `batteryDriven`, `tags` (comma list such as
  `,Rollo,Erdgeschoss,Küche,`, only on some), no room field. 60 plans from `/orderedplans`, sorted
  by `priority` descending (2000000 first, 10000 last; many share a value); 19 have `cronDefOn` /
  `cronDefOff`, of the forms `m h * * *`, `* * * * *` and `30 7 * 4,5,6,7,8,9 *`.
- `Plans.vue` polls every second; `Appliances.vue` loads once and then follows SSE.
- Cameras and nodes carry `lastStatus` (`ok` / other), `lastStatusAt`, `lastStatusReason`;
  `cameraDisplay.js` turns `ok` into green "Zuletzt erreichbar ({at})" whatever the age.
- Three side pages are routes with `meta.kiosk`: `kioskCameras` (1087 lines, four dialogs of its
  own), `kioskMigrations` (659 lines, sized with `100vh` minus the frame),
  `kioskPersonenVerwaltung` (328 lines, `meta.back: 'kioskPersonen'`).
- The dev server talks to the live backend; a missing-id GET leaks a DB connection there. Bulk
  browser checks answer every backend request locally.

## Goals / Non-Goals

**Goals:**

- One component for the states of a list and one helper for the reason of a failure, used by
  every list, so the wording is the same everywhere.
- Side functions open and close like the audio popups, and a reload or a link still leads to them.
- The device list and the plans list can be searched and read without knowing the raw values.
- Shared parts are introduced by moving the audio parts, not by writing a second set.

**Non-Goals:**

- No phone layouts for the lists (proposal 4), no change to the overview tiles, the power panel or
  the plan page.
- Events, archive, the camera page and the Music Assistant page stay pages.
- No virtual list (see D7), no paging, no backend change.
- The rows of `KioskCameras` and the columns of `KioskMigrations` keep their inner layout; they
  only move into a popup and get the shared states and head.
- The weather panel keeps its own freshness logic and wording; it is the model, not a target.

## Decisions

### D1: `KioskListState` shows the four states; the list decides which

A component `src/components/kiosk/KioskListState.vue` with the props `loading`, `error` (a
`LoadError` or null), `empty`, `emptyText`, `errorText` (the page's "… konnten nicht geladen
werden"), `asOf` (Date or null), `rows` (number of placeholder rows, default 4) and `rowHeight`,
and the event `retry`. It renders, in this order of precedence:

1. content present and `error`: the default slot (the list) and above it one line "Stand 08:50 ·
   {reason}" with the retry button;
2. no content and `error`: a card with warning icon, `errorText`, the reason and the retry button;
3. no content and `loading`: `rows` placeholder rows of `rowHeight` (grey bars on `--c-surface-1`,
   a slow pulse that stops under `prefers-reduced-motion`), `aria-busy` on the list;
4. `empty`: `emptyText` with an optional slot for an action (for example "Kamera hinzufügen");
5. else the default slot.

The page keeps its own data and flags; it only has to record `asOf` (time of the last successful
load) and to keep the old content when a refresh fails.

Alternative: a mixin that also does the loading. Rejected: the pages load in too many ways (once,
by interval, with "load more", per popup open).

### D2: The reason comes from `loadError.ts`

`src/utils/loadError.ts` (pure, unit tested) maps what `axiosUtils` throws to
`{ kind: 'timeout' | 'offline' | 'server' | 'cancelled' | 'unknown', status?: number,
serverMessage?: string }` and to a text key: `timeout` "Der Server antwortet nicht", `offline`
"Keine Verbindung zum Server", `server` "Der Server meldet einen Fehler ({status})", followed by
the server's own message when it sent one. `cancelled` (the client was restarted by connection
recovery) is no error state: the list stays in loading and the page's next load decides.
`axiosUtils` sets the kind on the error it rejects with; nothing else changes there.

### D3: "Stand" text and age states from `freshness.ts`

`src/utils/freshness.ts` (pure, unit tested): `asOfText(date, now, locale)` gives the time for
today ("08:50") and date and time otherwise ("19.12. 08:50"); `ageState(at, now, freshMs)` gives
`fresh`, `old` or `unknown`. Cameras and nodes use it in `cameraDisplay.js`:

| `lastStatus` | age | text | colour, symbol |
|---|---|---|---|
| `ok` | up to 24 h | "Erreichbar (geprüft {at})" | `--c-ok-text`, `check_circle` |
| `ok` | older | "Zuletzt geprüft {at}: erreichbar" | `--c-text-medium`, `history` |
| other | any | "Nicht erreichbar (geprüft {at})" and the reason | `--c-error-text`, `error` |
| none | – | "Noch nicht geprüft" | `--c-text-disabled`, `help_outline` |

24 h is a constant in `cameraDisplay.js`. The symbol is there so that the state is not told by
colour alone (capability `readable-display`).

### D4: Popups are a query parameter on the current page

`?popup=cameras|migrations|persons|system` on any kiosk page opens the popup; without the
parameter it is closed. `KioskPopupHost` in `App.vue` (kiosk frame only) reads the route and
renders one `v-dialog` with `KioskDialogHead` and the content component, loaded lazily.
`src/utils/kioskPopup.ts` holds the table (name, title key, component, width) and
`openPopup(router, name)` / `closePopup(router)`.

- Opening pushes a history entry, so the device's back button closes the popup; X, Esc and a tap
  beside the popup call `closePopup`, which goes back when the entry before is the same page
  without the parameter and replaces the route otherwise (after a reload or a direct link).
- A reload, a link and the reload by connection recovery keep the address and so the popup.
- Redirects: `/app/kioskcameras` to `/app/kioskoverview?popup=cameras`, `/app/kioskmigrations` to
  `/app/kioskoverview?popup=migrations`, `/app/kioskpersonenverwaltung` to
  `/app/kioskpersonen?popup=persons`.
- An unknown name is dropped from the address by the router guard.
- Changing the page (settings menu, alarm) drops the parameter; a popup never survives a page
  change.

Alternatives: a reactive store without address (popup lost on reload and on connection recovery,
no link from the "Kameras" hint of events and archive); child routes per page (every kiosk route
would need the same four children).

### D5: Size and place of a popup

Width `min(960px, 100vw - 32px)`, height from below the info bar to 16 px above the lower screen
edge: at 1024x600 that is about 960x530 px. The popup covers the page header and the audio bar
(allowed for dialogs) but never the info bar, so an alarm stays visible and nothing moves. Under
600 px width it is full screen below the info bar. The head is fixed, the body scrolls. Dialogs
the content opens itself (camera assistant, node dialog, confirmations) stack above it with
Vuetify's own stacking; no new layer token is needed.

`KioskMigrations` sizes its node lists from the popup body (flex column with `min-height: 0`)
instead of `100vh` minus the frame; that also removes one of the `100vh` uses proposal 4 lists.

The main heading of the page stays the page's; the popup is a dialog labelled by its title. The
document title stays the page's.

### D6: The settings menu and the System content

Menu entries in this order: Personen (page), Audio (page), Kameras (popup), Migrationen (popup),
System (popup), Klassische Ansicht (page).

`src/components/kiosk/SystemPanel.vue`, used by the popup and by `System.vue`:

- GUI version (from `package.json`, as on About) and the server modules with version and build
  time (the call About makes).
- Server: "antwortet" / "antwortet nicht" from `axiosUtils.checkHealth()`, asked on open and every
  10 s while open, with the time of the last answer.
- Live connection: connected or not from `SseClient.getInstance().connected`, the same source the
  red background uses.
- Language: the languages of `AppBarMenu`, set with `setLanguage`.
- "Geräte neu laden": the existing `systemService.reloadAppliances()`, behind `ConfirmDialog`,
  with a result line instead of the blinking button colour.

### D7: Device list: grouped and folded, no virtual list

`src/utils/applianceFilter.ts` (pure, unit tested): `matches(app, query)` over name, id, the
translated type name and the tags; `stateOf(app, now)` gives `offline` (from
`applianceOffline.ts`), `batteryLow` (battery level below 20 %), `disabled`; `groupByType(apps)`.

The page shows a sticky bar with the search field, a type select and three state chips with their
counts, and below it one foldable section per type ("Relais · 36 · 2 nicht erreichbar"), devices
without a type under "Ohne Typ". Sections start folded; a search or a state filter shows the
matching rows of all groups unfolded and hides empty groups; "alle öffnen" unfolds everything.
Search text, filters and folded groups are kept in `localStorage` per device.

Folded groups bring the first screen from about 10 000 px to 18 rows and keep the number of
mounted `AppliancePanel`s small, which is what a virtual list would be for. `v-virtual-scroll`
needs one fixed row height and the rows unfold to a form of any height.

Grouping by room is not possible: the appliances have no room, and tags are set on a few only.
Tags are searchable instead.

### D8: Plans list: rank, sentence, search

- Rank: plans with the same `priority` share a rank; ranks count the distinct values from the
  highest down (2000000 is 1, 1000000 is 2, …). The row shows "Rang 3", the raw number in the
  row's `title` and for assistive technology.
- `src/utils/cronText.ts` (pure, unit tested) turns a five-field expression into parts for a
  sentence: `0 11 * * *` "täglich 11:00"; `* * * * *` "jede Minute"; a month list or range
  "täglich 07:30, April bis September"; a weekday list "Mo–Fr 07:30". Anything else is shown as
  it is, in monospace, so nothing is hidden. On and off time are both shown ("ein täglich 19:00 ·
  aus täglich 23:00").
- The row is `KioskListRow` with the on/off button leading, name and number (12 px), the schedule
  as caption and the rank trailing. A search field filters by name and number. The filter
  "aktiv / alle" stays.
- The one-second poll stays; a failed poll keeps the list with "Stand …" (D1) and does not
  replace it by an error card.

### D9: Shared parts by moving the audio parts

- `AudioListRow.vue` becomes `kiosk/KioskListRow.vue`: slots `leading` (default: none) and
  `trailing`, props `name`, `caption`, `to` (renders a link), `compact`; the audio thumbnail,
  progress bar and played mark move into the slots at the audio callers. Class names change from
  `audio-list-row*` to `kiosk-list-row*`.
- `AudioCoverTile.vue` becomes `kiosk/KioskCoverTile.vue` unchanged in behaviour; the people of
  Personen management use it for their first reference picture.
- `kiosk/KioskDialogHead.vue`: optional back button, title as heading, default slot for controls
  (search, tabs), X with the accessible name "Schließen", 48x48 px. All 18 dialogs use it; a
  confirmation dialog passes `closable: false` and keeps its two buttons.
- `KioskLinkPanel` loses its row form; the Personen page's column and the "Kameras" hint of
  events and archive use `KioskListRow` with `to`. The Personen page's column keeps its width.

Done in this order: move and rename with the audio popups unchanged on screen (screenshot
compare), then use elsewhere.

### D10: Where the states go

| Place | Loading | Empty | Error / out of date |
|---|---|---|---|
| Appliances, Switches, WindowContacts | placeholder rows | sentence | card with retry; SSE keeps values fresh, no "Stand" |
| Plans | placeholder rows | sentence (also "kein Treffer") | "Stand" on a failed poll |
| Cameras, nodes (popup) | placeholder rows | existing sentences | card with retry |
| Migrations (popup) | placeholder | existing | "Stand" on a failed refresh |
| People, reference pictures (popup) | placeholder rows / tiles | existing | card with retry |
| Events, archive | placeholder tiles | existing | card with retry; "load more" keeps its own line with retry |
| Queue, radio, audiobooks, playlist editor | placeholder rows / tiles in place of the progress bar | existing | line with reason and retry |

A list filtered to nothing says "Kein Treffer" with a button that clears search and filters; that
is a different sentence from "noch nichts da".

## Risks / Trade-offs

- [Moving three views into a popup breaks their sizing or their nested dialogs] → one view per
  task, each checked at 1024x600 with its dialogs opened; `KioskCameras` first because it is the
  largest.
- [Old bookmarks and the tablet's start address] → redirects (D4); the start address is the
  overview and does not change.
- [Renaming `audio-list-row*` breaks the Puppeteer checks and styles of the audio parts] → rename
  in one commit-sized task with a screenshot compare of queue, radio, audiobooks and editor before
  and after.
- [Folded groups cost one tap more on the device list] → the list is a classic page used at the
  PC with the search; a search unfolds by itself and the folded state is remembered.
- [A flickering "Stand" line on the one-second plans poll] → the line appears after two failed
  polls in a row and goes with the first good one.
- [The 24 h limit for "reachable" does not fit how often the server checks] → one constant; see
  Open Questions.
- [Checks against the live backend] → all browser checks answer every backend request locally;
  "Geräte neu laden" is never pressed against the live server in a test.

## Migration Plan

Deployed with the normal push. No stored data changes; the new `localStorage` keys of the device
list are optional. Rollback is the revert of the commit; the old addresses work before and after.

## Open Questions

- How often does the server refresh `lastStatus` of cameras and nodes? If it only does so on a
  test, 24 h marks most entries as an old check, which is true but may want a "jetzt prüfen" hint
  next to it. The constant and the wording can change without touching the rest.
