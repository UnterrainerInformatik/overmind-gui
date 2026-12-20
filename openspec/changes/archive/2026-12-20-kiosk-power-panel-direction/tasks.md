## 1. Check the signs on the live system (read-only)

- [x] 1.1 Read `/setup/appliances/145` and confirm that the sum of `relays[0..2].power` is positive while the house imports (PV at 0); note the result in design.md if it differs from 2026-12-20
- [ ] 1.2 Read `/setup/appliances/177` twice, some minutes apart, while `inverterStatus` is not `Offline` and `batteryPower` is not 0: confirm that `battery` (state of charge) rises with a positive `batteryPower`. If the inverter is offline, keep "positive is charging", tell the user and leave this task open
  - Deferred by the user on 2026-12-20: inverter was in `Idle Mode` (batteryPower 0, SoC 10 %); archive with this task open and check the sign on the first sunny day.

## 2. Pure mapping function

- [x] 2.1 Add `src/utils/powerBar.ts` with the function from design decision 3 (direction, clamped percent, reverse, colour with the opacity ramp from decision 2)
- [x] 2.2 Add `tests/unit/powerBar.test.js`: supply and draw for both `drawWhen` values, maximum per sign, clamping above the maximum, zero, no samples, missing maximum, tile without `drawWhen`
- [x] 2.3 Run `npm run test:unit`

## 3. Panel and configuration

- [x] 3.1 `KioskPowerPanel.vue`: replace the two half-width bars of the directional branch by one `v-progress-linear` with `reverse`, `value` and `color` from `powerBar`; icons left, value centred; keep height, classes, ripple and the click handler
- [x] 3.2 `KioskPowerPanel.vue`: show the magnitude on directional tiles, remove `getNegativeColor` and the cell fields that only served the split (`isNegativeEnabled`, `negativeColor`, `negativeGradient`)
- [x] 3.3 `KioskOverview.vue`: grid tile `drawWhen: 'positive'`, battery tile `drawWhen: 'negative'` (per the result of 1.2); remove `isNegativeEnabled`, `gradient` and `negativeGradient` from these two tiles, keep `max` and `negativeMax`

## 4. Verify

- [x] 4.1 `npm run lint` and `npm run build`
- [x] 4.2 Headless Puppeteer against `npm run serve` at 1024x600, writes blocked: screenshot the overview, check that the panel is 350 px wide as before and the other tiles are unchanged
- [x] 4.3 In the same run feed the grid and battery cells readings for both directions through the panel's update handler and check per case: one bar, side, colour, length, value text without sign, state-of-charge segments present
- [x] 4.4 Tap the grid tile: the panel flips and the detail list shows signed values
- [x] 4.5 Repeat the screenshot at 390x844 and 1920x1080
