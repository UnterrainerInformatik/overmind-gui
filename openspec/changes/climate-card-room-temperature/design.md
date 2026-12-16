## Context

See proposal.md for the motivation. The card is a `v-card.climate-card` in `Floorplan.vue` with an icon row and one value row, fed by `getClimateSetTemperatureOf(area)`. Its row spacing was tightened on 2026-12-16 so that it covers little of the plan. `COMPACT_PATHS.CLIMATE` already contains `roomTemperature`, and the climate transport has no `minValueDelta`, so 0.5 °C steps arrive.

## Goals / Non-Goals

**Goals:**
- A temperature on the plan reads as a measurement unless an arrow marks it as a target.

**Non-Goals:**
- No change to the detail dialog, the HT card, the SSE subscription or the backend.
- No correction of the unit's reading: it measures at the ceiling and can differ from the HT sensor by about 1 °C.

## Decisions

- **D1 – One value row.** Room temperature, arrow, set point and one shared "°C" stay on a single non-wrapping row, so the card keeps its height and only grows in width while the unit is on. Alternative: a second row for the set point. Rejected because it makes the card taller and change height on every on/off.
- **D2 – Size difference.** The room temperature keeps the 11 px `.small` size that the HT card uses, so both measurements look the same. The arrow and set point use a smaller size (about 9 px) through a class of their own. Alternative: enlarge the room temperature. Rejected because it would outweigh the HT card and cover more of the plan.
- **D3 – Set point in every "on" mode.** The set point is shown whenever `power` is true, including `fan` and `dry`. Alternative: hide it in modes that do not regulate to it. Rejected to keep one simple rule.
- **D6 – No set point once it is passed.** In `heat` with the room at or above the set point, and in `cool` with the room at or below it, the arrow and set point are hidden like while off (user request 2026-12-16): the unit is not working towards the target then. Equal values count as passed ("25 → 25" tells nothing); `auto`, `dry` and `fan` are not affected. Mode icon and colour stay, so the card still shows that the unit is switched on. This narrows D3.
- **D4 – No fallback.** A missing room temperature shows "–", never the set point, because that would bring the confusion back. A missing set point hides the arrow as well.
- **D5 – Formatting.** Both values go through the existing `overmindUtils.formatClimateTemperature`.

## Risks / Trade-offs

- [The card is wider while the unit is on and may cover a neighbouring card] → Check it at the real positions in the kiosk viewport; the anchor in `iconPos` already lets a card grow away from its neighbour.
- [9 px may be hard to read on the kiosk] → Check in a screenshot at kiosk resolution; the dialog still shows the set point large.
