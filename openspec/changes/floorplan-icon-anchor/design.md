## Context

See [proposal.md](proposal.md) for the measured problem.

- `Floorplan.vue` draws every element at `top: iconPos[1] * scale; left: iconPos[0] * scale`, so the top-left corner sits on the plan point. This holds for all element kinds; none is centred.
- Round icons and the battery and error icons have the size `avatarBaseSize * scale` (46 plan px), so they scale with the plan and keep their place. The HT card and the climate card have a fixed pixel size and do not.
- `parseNumberArray` reads the position text and drops every part that is not a number.
- The occupancy sensor code (coverage ellipse, presence points) takes `iconPos + avatarBaseSize / 2` as the sensor centre.
- Positions are edited in the appliance row on the server (`PUT /setup/appliances/{id}`); the GUI has no position editor. The dev server talks to the production backend.

## Goals / Non-Goals

**Goals:** see the [spec](specs/floorplan-icon-anchor/spec.md).

**Non-Goals:**
- scaling the cards with the plan
- a position editor in the GUI
- anchors for positions hard-coded in views (`additionalAreas` in `KioskLights`, `KioskPlugs`) and for the plain `icons` list
- an anchor-aware centre for occupancy sensors (they keep `TL`)
- overlap on phone widths (at 390 px the cards overlap everywhere today)

## Decisions

- **D1 – Where the anchor is stored.** It is a third part of the position text: `x,y,ANCHOR`.
  - No server change and no DB migration are needed, and `iconPos1` gets it for free.
  - GUI builds before this change drop the part (`parseNumberArray` filters non-numbers), so the data can be written before or after the deploy.
  - *Alternative considered:* new columns `iconAnchor` / `iconAnchor1` on the server. That is a cleaner data model, but it needs a server change, a migration and a second column for dual relays, for one short code.
- **D2 – Default is `TL`, not `C`.** Today every element is placed by its top-left corner. A default of `C` would move every icon and card on all plans and force all positions to be entered again.
- **D3 – What the point means.** With an anchor, `iconPos` is the plan point itself (e.g. the room corner), and the anchor names the element's point that lies on it. For the air conditioner this is the inner corner of the room with `TR`.
- **D4 – Placement by CSS transform.** `top`/`left` stay as they are. The anchor adds `transform: translate(-X%, -Y%)` with X and Y from {0, 50, 100}. Percentages refer to the element's own size, so it works for fixed-size cards and scaled icons alike, with no size measuring and no resize handling. `TL` adds no transform.
  - One helper builds the placement style from the area; the five elements (battery icon, HT card, climate card, round icon, error icon) use it.
  - *Alternative considered:* measuring the element and computing `top`/`left`. It needs a measuring pass after every render and resize.
- **D5 – Area model.** A small pure function parses the position text into `{ pos: [x, y], anchor }`. The area keeps `iconPos` as the number pair and gets `iconAnchor` beside it, so all code that reads `iconPos[0]`/`iconPos[1]` stays untouched. The function is unit-tested.
- **D6 – Data.** The exact values are picked from screenshots at 1024 × 600, 1280 × 800 and 1920 × 1080 during apply and agreed with the user before they are written.
  - Klima Stefan (216): the inner north-east corner of the room, about `1009,240,TR` (room polygon: 870–1011 × 238–401).
  - HT Stefan (124 and 169, both at `910, 288`): a little to the lower left, clear of the climate card and of the two window contacts at 1024 × 600.

## Risks / Trade-offs

- [Writing appliance rows hits production] → Only with the user's go, one row at a time; read the row back after a few minutes to see that the server kept it (server fix `appliance-row-column-ownership`).
- [A transform on the element could clash with Vuetify's own styles] → `v-card` and `v-avatar` set no transform; check the tap ripple and the click target in Puppeteer.
- [An occupancy sensor with an anchor would have its ellipse off-centre] → Not supported (non-goal); no such sensor gets an anchor.

## Migration Plan

1. Implement, lint, build, and check in headless Puppeteer with writes blocked. An anchor can be tried without a write by changing the loaded position in the page.
2. Deploy (git push to master) after the user's go. Without anchors in the data nothing changes.
3. With the user: write the two positions, then check the tablets' size again.
4. Rollback: remove the anchor part from the positions, or revert the commit. Old builds ignore the anchor.
