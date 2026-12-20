## Context

`KioskPowerPanel` renders a grid of tiles from the `data` prop set in `KioskOverview.vue`. A tile with `isNegativeEnabled` renders two `v-progress-linear` side by side: a reversed one on the left for negative readings (`negativeGradient`, `negativeMax`) and a normal one on the right for positive readings (`gradient`, `max`). The value text and icons sit in whichever half is active. Two tiles use this: the grid (Shelly 3EM, appliance 145, sum of `relays[0..2].power`) and the battery (Solax inverter, appliance 177, `batteryPower`).

Signs, read from the live backend on 2026-12-20 around 17:00 local time:

- Appliance 145: the three phases summed to about +1.1 kW while PV produced nothing, so **positive is grid import**. This matches today's configuration (positive gradient orange to red).
- Appliance 177: the inverter reported `inverterStatus: Offline` and every value 0.0, so the sign of `batteryPower` could not be observed. Today's configuration treats **positive as charging** (green), which is also the Solax convention. It has to be confirmed while the battery is moving (task 1.2).

The same sign therefore means opposite things on the two tiles: positive is "the house draws" on the grid tile and "the house supplies" on the battery tile. The configuration has to say which is which.

## Goals / Non-Goals

**Goals:**

- One full-width bar per directional tile, direction and colour as in the spec.
- The reading-to-bar mapping is testable without a browser.
- The other tiles render exactly as before.

**Non-Goals:**

- No change to the panel's size, the tile grid, the state-of-charge segments, the flip card or the detail list.
- No colour tokens (proposal D) and no touch-target work (proposal C).
- No change to how readings are subscribed or aggregated.

## Decisions

### 1. Configuration names the drawing sign: `drawWhen: 'positive' | 'negative'`

A tile is directional when it has `drawWhen`. It replaces `isNegativeEnabled`. Grid: `drawWhen: 'positive'`. Battery: `drawWhen: 'negative'`.

Alternative: keep `isNegativeEnabled` and decide the direction from the colour configured per sign. Rejected: direction would hang on a colour value, and a wrong sign assumption (see Context) should be a one-word fix.

Alternative: negate the reading for one of the tiles so that both share a convention. Rejected: the detail list on the back shows the same readings and must keep its signs.

### 2. Colours are fixed per direction, not configured per tile

Supply: green `76, 217, 100`. Draw: orange `255, 152, 0`. Both taken from the mock. Opacity rises with the fill from 0.3 at 0 % to 0.7 at 100 %, the same idea the PV and battery tiles use today. The directional tiles lose `gradient` and `negativeGradient`; `max` (positive readings) and `negativeMax` (negative readings) stay.

Consequence: grid import no longer shifts from orange to red as it approaches 5 kW. The user's decision names orange; red is being reserved for alarms (proposal C.6).

### 3. Pure function `powerBar(value, sampleCount, config)` in `src/utils/powerBar.ts`

Returns `direction` (`'supply' | 'draw' | 'none'`), `percent` (0 to 100, clamped, from the absolute reading and the maximum of the reading's sign), `reverse` (true for draw) and `color`. `direction` is `'none'` and `percent` 0 when there are no samples, the reading is 0 or the maximum is missing. Unit tests in `tests/unit/powerBar.test.js`, run by `npm run test:unit`, like `planPosition`.

This also removes a defect of today's `getNegativeColor`, which interpolates the colour with a negative fraction.

### 4. One `v-progress-linear` with `reverse` bound

The directional branch of the template becomes a single bar with `:reverse`, `:value` and `:color` from the function. Icons stay at the left, the value centred, as on the non-directional tiles, so the content no longer jumps between halves when the direction flips. Height, classes, ripple, striping and the click handler are unchanged.

### 5. Directional tiles show the magnitude

The text is `formatPower(Math.abs(value))`. The mock shows it this way, and with the minus sign the two tiles would contradict each other (import positive, discharge negative). The back-face detail list keeps signed values.

## Risks / Trade-offs

- [The battery sign is the other way round] → `drawWhen` of the battery tile is one word in `KioskOverview.vue`; task 1.2 checks it before the configuration is written, and if the inverter stays offline the tile ships with today's assumption and the check is repeated on the first sunny day.
- [A reader used to the centre zero misreads the new bar] → colour and direction change together and match the mock the user approved.
- [Orange draw bar next to the orange consumer tiles] → the consumer tiles grow from the left, draw grows from the right; accepted by the user's decision, a common colour rule comes with proposal D.

## Migration Plan

Front-end only; deploy is the usual push to master. Rollback is reverting the commit.
