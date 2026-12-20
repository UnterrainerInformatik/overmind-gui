## 1. Geometry (pure, with unit tests)

- [x] 1.1 Extend `src/utils/planPosition.ts`: a leading `G` part gives `sheet: 'site'`, otherwise `'house'`; the anchor is the part after x and y; add cases to `tests/unit/planPosition.test.js` (mark, lower case, spaces, with and without anchor, unreadable text)
- [x] 1.2 Create `src/utils/planGeometry.ts` (no imports): `SHEETS`, `FLOORS` rectangle pairs, `REGIONS`, `floorOf`, `houseToSite`, `toSheet`, `regionOf`, `viewTransform`, `toScreen`
- [x] 1.3 Add `tests/unit/planGeometry.test.js` covering every scenario of spec `plan-site-coordinates` (corners, basement middle, point between floors, overlap, outside every region, the three sub-map examples)
- [x] 1.4 Run `npm run test:unit`

## 2. Images

- [x] 2.1 Copy site map and minimap (1x, 2x) from `ai/mocks/` to `src/assets/plan/` as `site.png`, `site@2x.png`, `minimap.png`, `minimap@2x.png`
- [x] 2.2 Add `src/assets/plan/README.md`: generator path, image sizes, and that the rectangles in `planGeometry.ts` belong to these images

## 3. Baseline before the refactoring

- [x] 3.1 Write a Puppeteer script (scratchpad, all backend requests mocked, writes blocked) that opens the five plan pages at 1024x600 and 1920x1080 and records the screen rectangle of every plan element
- [x] 3.2 Save the baseline of the current build

## 4. Views in `Floorplan.vue`

- [x] 4.1 Give every area its `sheet` and `region` when the areas are built (appliance areas by the rules of the spec, page areas `house`)
- [x] 4.2 Introduce the view (`id, sheet, rect, image, mode`) and route every `* scale` (placement, area canvas, image map, presence coverage and targets, calibration clicks, page slot) through one transform
- [x] 4.3 Draw the image in a clipping box scaled and shifted by the transform; site images with `srcset`
- [x] 4.4 Compare against the baseline of 3.2: every element of the view Haus within 0.5 px on all five pages and both sizes
- [x] 4.5 Pull the element state into one method `elementState(area)` and use it for the existing fill and icon colour
- [x] 4.6 Garden views: `visibleAreas` of the region drawn and operated as in the house; cut-out fitted per design D7

## 5. View state and header

- [x] 5.1 Create `src/utils/planView.ts` (observable store, `setView`, `localStorage` key `overmind.plan.view`, fallback Haus, narrow mapping Haus ↔ floor)
- [x] 5.2 Mark the five plan routes with `meta.plan` in `src/router/index.ts`
- [x] 5.3 Create `PlanRegionOverlay.vue` (SVG rectangles of floors and regions from `planGeometry`, marking, taps, alarm pulse with reduced-motion fallback)
- [x] 5.4 Create `PlanMinimap.vue` (60x48, `minimap.png` + overlay, accessible name; tap on current region → site overview)
- [x] 5.5 Show minimap, region name and the region action in `KioskPageHeader.vue` on plan pages, without changing its height, back button or title

## 6. Site overview

- [x] 6.1 View `overview`: whole site map 536x436 at tablet size with the overlay; taps open region or house (floor on narrow screens)
- [x] 6.2 Dots for all elements of the page (house elements through `houseToSite`), colour from `elementState`, live
- [x] 6.3 Region list beside the map: name, state text per page, tap opens the region

## 7. Garden extras

- [x] 7.1 House inside a garden cut-out: dots only, frame "Haus öffnen", tap opens Haus
- [x] 7.2 Device tiles right of the cut-out (name, state, tap acts like the map element); text for an empty region
- [x] 7.3 "<Region> aus (n)" on the lights page for gardens and single floors (design D10); not in Haus, overview or on other pages

## 8. Alarm, narrow screens, transition

- [x] 8.1 Alarm targets from flooded appliances and triggered intrusion entries (design D9); flood detector paths in the transport subscription of every plan page; pulse in overview and minimap
- [x] 8.2 Narrow screens (< 600 px): floor views as cut-outs of `plan.png`, floors as tap targets in overview and minimap, stacked layout
- [x] 8.3 Zoom transition ≤ 300 ms on a view change, none with `prefers-reduced-motion`
- [x] 8.4 Show the page's own tiles below the plan only in the view Haus and on a floor

## 9. Texts

- [x] 9.1 Add i18n texts in `de-AT` and `en-US`: region and floor names, "Überblick", "Haus öffnen", "<Region> aus (n)", state texts of the region list, empty region, accessible name of the minimap

## 10. Verification

- [x] 10.1 `npm run test:unit`, `npm run lint`, `npm run build`
- [x] 10.2 Puppeteer, mocked backend with garden appliances (`G` positions) and blocked writes, at 1024x600: every scenario of spec `kiosk-site-plan` on the lights page; views of the other four pages; no scrolling in any view; header 48 px
- [x] 10.3 Same at 1920x1080 and at 390x844 (floors apart, header not overflowing)
- [x] 10.4 Alarm: mocked flooded detector in the basement pulses in overview and minimap; fixed frame with emulated `prefers-reduced-motion`; ends when dry
- [x] 10.5 Remembered view: across pages, after reload, unknown stored value → Haus
- [x] 10.6 Read-only look at the live data (`npm run serve`, writes blocked): Haus unchanged on all five pages, gardens empty with their text
