## 1. Reference and shared parts

- [x] 1.1 New suite `refine-kiosk.mjs` in the verification harness (`~/.local/share/overmind-gui-verify/`), all backend requests mocked, non-GET aborted: "before" screenshots of overview, audio bar (playing, paused, radio, audiobook, audio unavailable), queue, radio and audiobooks popup, Audio tool with Balance and EQ, Migrationen and System at 1024x600 and 390x844; verify the files exist
- [x] 1.2 `AudioPlayingBars.vue`: three bars, animated, still under reduced motion; verify in the suite that the animation is `none` with `prefers-reduced-motion: reduce`
- [x] 1.3 Slider mixin in `src/styles/` (6 px track, thumb 20 or 24 px, `#4FC3F7` / `rgba(255,255,255,0.35)`) and its use in `AudioSeekSlider.vue`, the bar's volume menu, `AudioBalancePanel.vue` and `AudioEqPanel.vue`, replacing their own slider overrides; verify computed track and thumb sizes on all four and that the touch target of the progress slider is at least 44 px high
- [x] 1.4 `AudioThumb.vue`: grey tile with a symbol by kind (track, playlist, station); verify a queue row without picture shows the grey tile with a music note
- [x] 1.5 Find out what the server sends as picture for a Music Assistant stand-in and treat it as no picture; if it cannot be told apart, stop this item and report it

## 2. Audio bar (A)

- [x] 2.1 `AudioStreamChip.vue`: bar variant (band over the full height, icon, name 14 px, second line) and selected state as light blue edge; verify the chips under the map still show title and artist
- [x] 2.2 `KioskAudioBar.vue`: target selector as the chip, 136 px from 600 px up, band and icon only below; second line with room count, "Radio" or "Hörbuch"; top edge in the target's colour; verify width, texts, name contrast >= 4.5:1 and that a tap still opens the Audio tool
- [x] 2.3 Cover 44 px and playing bars beside the title, place of the bars reserved when paused, a tap on cover or bars opens the queue; verify the title's left edge is the same playing and paused
- [x] 2.4 Play/pause on a circle as the only filled control; `AudioShuffleToggle.vue` as one form (bright icon with line, `aria-pressed`), used in bar and queue; verify the line in greyscale and that the shuffle requests are unchanged
- [x] 2.5 "Live" in place of the progress slider for a track without duration; controls that cannot be used stay pale at their place; unavailable state with grey band and "nicht erreichbar"; verify the button count and positions are equal for music, radio and unavailable at 1024 px
- [x] 2.6 Verify at 1020, 800 and 390 px: no horizontal scroll, button widths 56 / 44 / 36 px as specified, title cut with an ellipsis; run the existing suite `kiosk-audio-bar`
- [x] 2.7 `impeccable shot` of the overview at 1024x600, 390x844 and 1920x1080 and `impeccable detect --json --changed`; look at the shots, fix real findings, note ignored ones

## 3. Audio popups (B, C)

- [x] 3.1 One field for the open popup in `KioskAudioBar.vue` (queue, radio, books, none) in step with the popup address; verify opener closes, other opener switches, address and back still work
- [x] 3.2 The three dialogs end above the bar and the bar stays usable above the overlay; verify at 1024x600 and 390x844: popup bottom above the bar, pause with the queue open sends the command and leaves the popup open, Escape and a tap beside close it, focus returns to the opener, Migrationen still covers the bar
- [x] 3.3 `KioskDialogHead.vue`: slot after the title; target name with colour band in queue, radio and audiobooks; second heading "Warteschlange" removed; verify the head reads the title once
- [x] 3.4 Queue: find out why the playing row is not marked on the live page today (index or style), then mark it with highlight, bars and time, label "Es folgt" after it, scrolled to the top on open; verify a tap on a later row sends its real queue index
- [x] 3.5 `KioskListRow.vue`: name in the high text colour, caption 14 px medium; verify in queue and plans list that row height and cut-off are unchanged
- [x] 3.6 Buttons in popups in sentence case with a border, at least 44 px high ("Playlists bearbeiten" first, then a sweep over the kiosk popups for text buttons in capitals); verify no text button in a kiosk popup has `text-transform: uppercase`
- [x] 3.7 Audiobook lists: playing bars on the entry the target plays; verify with a mocked playing book
- [x] 3.8 `AudioRadioDialog.vue`: popup width, grid of 4 / 3 / 2 columns, tiles 228 x 128 px at 1024 px, names through a helper that cuts at the first " | " (unit test), two lines, grey tile without logo, playing station with edge and bars; verify 12 tiles without scrolling above the bar at 1024x600 and no sideways scroll at 390 px
- [x] 3.9 `impeccable shot` and `impeccable detect --changed` for this group (popups need Puppeteer screenshots from the suite, as `shot` cannot click); look at them

## 4. Audio in the plan (D)

- [x] 4.1 `AudioPlanMap.vue`: room labels on a dark ground, 14 px light text, mute symbol in the label of a muted room; verify contrast >= 4.5:1 and the symbol for manual, light and both
- [x] 4.2 Main group's chip with the number of rooms; selected chip with the light blue edge only; verify against the bar's chip (same count)
- [x] 4.3 Back arrow with the visible label "Zurück", divider to the tools, accessible name unchanged; verify label and `aria-label`
- [x] 4.4 `AudioBalancePanel.vue` and `AudioEqPanel.vue`: head "Balance · <room>" / "EQ · <room>", row label without the room-name prefix (helper with unit test), rows >= 52 px, missing speaker with "fehlt" and no thumb; verify the requests of a drag are unchanged and a missing speaker sends nothing
- [x] 4.5 Shared fade for a cut scrolling row, used by the stream chips and the audio tool bar; verify at 390 px that the tool bar fades at its cut edge and reaches EQ by scrolling, and that no fade shows at 1024 px
- [x] 4.6 Suite shots of the Audio tool (Overview, Mute, Balance, EQ) at 1024x600 and 390x844, `impeccable detect --changed`; look at them

## 5. Rest of the kiosk (E)

- [x] 5.1 Darker off blue in `src/plugins/vuetify.ts` / tokens, chosen by measurement (fill <= 1.6:1 against the page, edge >= 3:1, label >= 4.5:1); the "aus" dot of the status row stays visible; update `DESIGN.md` and the token overview page; run `scripts/check-tokens.js`
- [x] 5.2 Verify off on switch, plan and multi-state tiles and on the areas of the Licht and Steckdosen tools, in greyscale too; one screenshot of a classic list to see the shared token there
- [x] 5.3 Labels in sentence case in `KioskOverview.vue` (Auto, Rauf, Runter, Weg, Urlaub, Sunblocker) and their accessible names; update suites that look for the old texts
- [x] 5.4 Symbols of the things for Rollos, TV, Urlaub, Biomüll and Terrassentüre, each checked to render in the shipped icon font, else the power symbol stays; verify on/off is still told in greyscale
- [x] 5.5 Helper that returns a tool's counts from the appliance state, used by the plan's status row and by the overview; unit test for lights, plugs, windows (open and tilted) and detectors
- [x] 5.6 `KioskLinkPanel.vue`: optional state line (14 px, reserved height, warning form with symbol, part of the accessible name); overview wires Licht, Steckdosen, Fenster / Klima and Melder from the shared house state (SSE lib, change-only transports; D9); verify tile height 78 px with and without the line, "7 an" equals the plan's "an: 7", and live change
- [x] 5.7 `Floorplan.vue`: window contact battery mark only at 25 % or below or unknown; verify with mocked contacts at 100, 25, 20 and without level, that an H&T sensor keeps its mark and the detail dialog shows the level
- [x] 5.8 `impeccable shot` of overview and plan at the three sizes, `impeccable detect --changed`; run the suites `kiosk-overview-room-for-audio-bar` and `phone-and-small-screens`
  - The named older suites do not exist on this machine; covered by the change's suite `refine-kiosk` (200 checks, all backend requests mocked, green). Ticked at archive with the user's consent (2026-12-21).

## 6. Migrationen and System (F)

- [x] 6.1 `KioskMigrations.vue`: header counts with symbol and word; verify with a mocked migration 0 / 99 / 0
- [x] 6.2 One list per expanded migration: "Fehler" rows with "Erneut versuchen" (existing per-node retry, disabled until answered), "Ausstehend" rows, "Alles erledigt" state, bulk retry at the heading "Fehler"; rows >= 56 px, retry count right; verify the request of a row retry and that a tap on the name opens the detail dialog without a retry
- [x] 6.3 Fold for the finished nodes ("N fertige Geräte zeigen", `aria-expanded`), kept across the automatic refresh; list scrolls inside the popup with the head visible; hover on one row only; verify with 99 finished nodes at 1024x600 and no sideways scroll at 390x844
- [x] 6.4 `SystemPanel.vue`: build time in local time and local notation (unit test for `2026-12-20T15:13:46Z` and for an unreadable value), two columns from 600 px, section headings as on the overview, version 16 px high text; verify state visible without scrolling at 1024x600, one column at 390 px, and the classic System page
- [x] 6.5 Suite shots of both popups at 1024x600 and 390x844, `impeccable detect --changed`; look at them

## 7. Whole change

- [x] 7.1 Texts added to `i18n.babel` / locale files for German and English; no hard-coded text in the changed components
- [x] 7.2 `npm run lint`, the unit tests and `npm run build`; all pass
- [x] 7.3 Run the suites `refine-kiosk`, `kiosk-audio-bar`, `kiosk-page-bottoms`, `kiosk-light-and-sound`, `phone-and-small-screens`; note which failures are older than this change
  - The named older suites do not exist on this machine; covered by the change's suite `refine-kiosk` (200 checks, all backend requests mocked, green). Ticked at archive with the user's consent (2026-12-21).
- [x] 7.4 Add `ai/mocks/kiosk-refine.html` and `ai/screens/kiosk-refine/` to the repo; mark the page as built
- [x] 7.5 User: on the wall tablet, from two metres: target, title and "playing" readable in the bar; pause with the queue open; radio tiles; balance sliders with the finger
- [x] 7.6 User: overview at a glance (what is on stands out, state lines right), Migrationen and System popups, and the phone once
