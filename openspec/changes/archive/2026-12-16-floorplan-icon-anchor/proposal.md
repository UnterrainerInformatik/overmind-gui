## Why

The cards on the "Fenster / Klima" plan (temperature sensor, air conditioner) have a fixed pixel size and are placed by their top-left corner, while the plan itself scales with the screen. An air conditioner that belongs in a room corner therefore moves relative to the walls. Measured with Klima Stefan (`iconPos` 968,242, card 43 × 48 px):

- at 1024 × 600 (the house tablets, scale 0.78) the card sticks out through the right wall and overlaps the temperature card of the room
- at 1280 × 800 (scale 0.97) it sits at the wall
- at 1920 × 1080 (scale 1.45) it hangs in the room with a gap to the wall

Four more units will follow, so the position must hold at every scale.

## What Changes

- A plan position can name an anchor: which point of the element sits on the plan point. The values are `TL`, `T`, `TR`, `L`, `C`, `R`, `BL`, `B` and `BR`.
- The anchor is written as an optional third part of the position text, e.g. `1009,240,TR`. It works for `iconPos` and `iconPos1`.
- A position without an anchor is drawn exactly as today (top-left corner on the point), so no existing position moves.
- The anchor applies to every element the plan draws at a position: cards, round icons, the battery icon and the error icon.
- Data: Klima Stefan gets its room corner with `TR`. The temperature card of Zimmer Stefan moves a little to the lower left, so the two do not overlap on the tablets.

## Capabilities

### New Capabilities
- `floorplan-icon-anchor`: an optional anchor per plan position that decides which point of the drawn element stays on the plan point at every scale

### Modified Capabilities

None.

## Impact

- `src/components/floorplan/Floorplan.vue`: reading the position text, and the placement style of the elements drawn at a position
- Appliance rows on the production server: `iconPos` of Klima Stefan (216) and of the temperature sensors of Zimmer Stefan (124, 169)
- No server change: `iconPos` stays a text column. GUI builds before this change ignore the anchor part.
