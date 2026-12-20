## Why

The UI/UX review of 2026-12-20 (points E.1 to E.6 and F2) found that the GUI says too little about
the state of its data and that its older pages do not work like the audio parts people cope well
with. A list that failed to load says "konnte nicht geladen werden" with no reason and no way to
try again; an empty list shows nothing; `KioskCameras` writes "Zuletzt erreichbar (04.09.2026)" in
green. The device list has 193 rows on about 10 000 px without a search; the plans list shows
`999999` and `0 11 * * *`. Camera management, migrations and Personen management are pages of
their own although they are side functions, and the System page is one button on an empty page.
The audio operation is the model the user decided on (2026-12-20): popups over the page, one kind
of row, one kind of dialog head.

## What Changes

- **Loading in place.** A list that is loading shows placeholder rows where its content will
  stand; the rest of the page stays usable. `ModalLoading`, the dialog that blocks the whole app,
  goes (nothing opens it any more).
- **Empty, error, out of date.** Every list gets the same three states: an empty state that says
  so in a sentence; an error state that names the reason (no answer, no connection, server error
  with its number) and has a "Erneut versuchen" button; and, when a refresh fails while content is
  on screen, the content stays with "Stand 08:50" and the same button.
- **Age decides colour and wording.** A camera or node that was reachable three months ago is not
  shown in green as "Zuletzt erreichbar"; a recent check reads as reachable, an old one as an old
  check in neutral colour, a failed one as not reachable.
- **Device list.** Search field (name, number, type, tag), filters for type and for state (not
  reachable, battery low, disabled), grouped by type with a count per group; groups can be folded.
- **Plans list.** The priority is shown as a rank (1 = wins) instead of the raw number, the cron
  expression as a sentence ("täglich 11:00"), the number of the plan in readable size; a search
  field is added.
- **Shared kiosk parts.** The list row, the tile with picture and the dialog head with title and X
  of the audio parts become general kiosk parts. All dialogs get the same head; the plans list,
  the people list and the link rows use the shared row. `KioskLinkPanel` keeps only its form as
  the overview's navigation tile.
- **Popups instead of pages.** Camera management, migrations and Personen management open as a
  popup with an X over the page the user is on, like queue, radio and audiobooks. Closing returns
  to that page. **BREAKING**: the pages `/app/kioskcameras`, `/app/kioskmigrations` and
  `/app/kioskpersonenverwaltung` are no pages any more; their addresses open the popup over the
  overview (over the Personen page for Personen management).
- **System.** A new popup "System" in the settings menu shows GUI and server versions, whether the
  server answers, the state of the live connection and the language, and holds the "Geräte neu
  laden" action (now with a confirmation). The classic System page shows the same content.

The 1024x600 tablet comes first; info bar and audio bar keep their height, the info bar stays
visible over a popup; the overview tiles and the power panel are not touched. Phone layouts of the
lists are proposal 4.

## Capabilities

### New Capabilities

- `list-states`: loading placeholders, empty state, error state with reason and retry, out-of-date
  mark with time, for every list of the GUI; wording and colour of a value follow its age.
- `kiosk-popups`: side functions as popups over the current page: which ones, how they open and
  close, their head, their place between info bar and screen edge, their addresses.
- `kiosk-system-popup`: content of the System popup and of the classic System page.
- `appliance-list`: search, filters and grouping of the device list.
- `plans-list`: rank, schedule as a sentence and search on the plans list.

### Modified Capabilities

- `kiosk-frame`: camera management, Personen management and migrations are no pages any more
  (frame, header, titles); the settings menu opens popups and gets the entry "System".
- `kiosk-migrations-overview`: opened as a popup; sized to the popup instead of the page; a failed
  refresh keeps the last content with its time.
- `camera-connections-page`: opened as a popup; reachability is worded and coloured by age.
- `kiosk-personen-management-page`: opened as a popup over the Personen page.
- `kiosk-personen-page`: the "Personen" button opens the management popup.

## Impact

- New: `src/components/kiosk/` with `KioskListRow`, `KioskCoverTile`, `KioskDialogHead`,
  `KioskListState`, `KioskPopupHost`, `SystemPanel`; `src/utils/loadError.ts`,
  `src/utils/freshness.ts`, `src/utils/cronText.ts`, `src/utils/kioskPopup.ts`,
  `src/utils/applianceFilter.ts` with unit tests.
- `src/App.vue`, `src/router/index.ts`: popup host, redirects of the three old addresses, the
  `popup` query; `ModalLoading` and its store field removed.
- `src/views/KioskCameras.vue`, `KioskMigrations.vue`, `KioskPersonenVerwaltung.vue`: become popup
  content (moved to `src/components/`); `System.vue` shows `SystemPanel`.
- `src/components/KioskSettingsMenu.vue`, `KioskPageHeader.vue`, `KioskLinkPanel.vue`,
  `src/utils/planTools.ts` (page titles).
- `src/views/Appliances.vue`, `Plans.vue`, `Switches.vue`, `WindowContacts.vue`,
  `KioskPersonen.vue`, `KioskPersonenEvents.vue`, `KioskPersonenArchiv.vue`;
  `src/components/PlanPanel.vue`, `AppliancePanel.vue`, `src/mixins/cameraDisplay.js`.
- All 18 dialogs get `KioskDialogHead`; the audio dialogs and `AudioListRow` / `AudioCoverTile`
  move to the shared parts.
- `src/utils/axiosUtils.ts`: errors carry the kind of failure for the reason text.
- `src/locales/de-AT.json`, `src/locales/en-US.json`: reasons, retry, "Stand", filter and group
  names, schedule sentences, System popup; the per-page "konnte nicht geladen werden" texts stay
  as the first half of the message.
- No backend change, no new dependency.
