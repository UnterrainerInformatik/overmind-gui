## 1. Plan card

- [x] 1.1 `Floorplan.vue`: add a getter for the formatted room temperature and use it as the card's main value ("–" when missing)
- [x] 1.2 `Floorplan.vue`: show the arrow and the set point only while the unit is on and `setTemperature` is known (design D3, D4)
- [x] 1.3 `Floorplan.vue`: keep the values on one non-wrapping row and add the smaller style for arrow and set point (design D1, D2)

## 2. Verification

- [x] 2.1 Run `npm run lint`, `npm run test:unit` and `npm run build` clean
- [x] 2.2 Headless browser against `npm run serve` with writes blocked: check the card for unit off, unit on (heat and cool), missing `roomTemperature` and missing `setTemperature`, using stubbed states
- [x] 2.3 In the same setup, check that a live change of `power`, `roomTemperature` and `setTemperature` updates the card without a reload
- [x] 2.4 Take a screenshot at kiosk resolution and check that the wider card is readable and covers no neighbouring card

## 3. Rollout

- [x] 3.1 Ask the user before the deploy-triggering push, then commit and push
- [x] 3.2 Compare the live card of Klima Stefan with its `roomTemperature` in the backend

## 4. No set point once it is passed

- [x] 4.1 `Floorplan.vue`: hide arrow and set point in `heat` with room at or above set point and in `cool` with room at or below it (design D6)
- [x] 4.2 Lint, unit tests, build; headless browser check of both cases, the equal case and the live change across the set point
- [x] 4.3 Ask the user before the deploy-triggering push, then commit and push
