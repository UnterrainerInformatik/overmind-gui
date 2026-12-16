## 1. Position parsing

- [x] 1.1 Add a pure function that parses a position text into the number pair and the anchor (nine codes, case and spaces tolerated, missing or unknown → `TL`)
- [x] 1.2 Add unit tests for it: with anchor, without, unknown, lower case, empty text
- [x] 1.3 Use it in `Floorplan.vue` when building the areas, so each area carries `iconAnchor` beside `iconPos` (also for `iconPos1` of dual relays)

## 2. Placement

- [x] 2.1 Add one helper in `Floorplan.vue` that builds the placement style (top, left, and the anchor's translate) for an area
- [x] 2.2 Use it for the battery icon, the HT card, the climate card, the round icon and the error icon

## 3. Verification

- [x] 3.1 Run lint, the unit tests and the build
- [x] 3.2 In headless Puppeteer against `npm run serve` with writes blocked: at 1024 × 600, 1280 × 800 and 1920 × 1080 check that every element on the lights, plugs and "Fenster / Klima" plans is at the same position as before the change
- [x] 3.3 In the same setup, set the loaded position of Klima Stefan to the room corner with `TR` in the page (no write) and check at the three sizes that the card's top-right corner stays on the corner, that a tap still opens the dialog, and that the error icon keeps the anchor
- [x] 3.4 Pick the positions for Klima Stefan and the HT card of Zimmer Stefan from screenshots at the three sizes (no overlap at 1024 × 600) and show them to the user

## 4. Data and rollout

- [x] 4.1 Deploy after the user's go (git push to master)
- [x] 4.2 With the user's go: write `iconPos` of Klima Stefan (216) and of HT Stefan (124, 169) on the production server, and read the rows back after a few minutes
- [x] 4.3 Check the "Fenster / Klima" plan at 1024 × 600 against the live data
