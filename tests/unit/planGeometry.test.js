const assert = require('assert')
const {
  SHEETS,
  FLOORS,
  REGIONS,
  floorOf,
  houseToSite,
  toSheet,
  regionOf,
  viewTransform,
  toScreen,
  boxMiddle,
  fitInto
} = require('../../src/utils/planGeometry.ts')

function near (actual, expected, eps = 0.05) {
  assert.ok(actual, `expected ${expected}, got ${actual}`)
  for (let i = 0; i < expected.length; i++) {
    assert.ok(Math.abs(actual[i] - expected[i]) <= eps, `expected ${expected}, got ${actual}`)
  }
}

const house = REGIONS.find((r) => r.id === 'house')
const pool = REGIONS.find((r) => r.id === 'pool')
const siteView = { sheet: 'site', rect: { x: 0, y: 0, w: SHEETS.site.w, h: SHEETS.site.h } }

test('sheets have the image sizes', () => {
  assert.deepStrictEqual(SHEETS.house, { w: 1276, h: 464 })
  assert.deepStrictEqual(SHEETS.site, { w: 1276, h: 1037 })
})

test('point inside a floor', () => {
  assert.strictEqual(floorOf([600, 200]).id, 'ground')
})

test('point between two floors goes to the nearest one horizontally', () => {
  assert.strictEqual(floorOf([440, 200]).id, 'basement')
})

test('corner maps to corner', () => {
  near(houseToSite([458, 1]), [71.7, 401.4])
})

test('opposite corner', () => {
  near(houseToSite([1276, 420]), [1249.7, 916.1])
})

test('middle of the basement', () => {
  near(houseToSite([213, 228.5]), [750.6, 779.5])
})

test('every floor maps its corners to its site rectangle', () => {
  for (const f of FLOORS) {
    near(houseToSite([f.house.x, f.house.y]), [f.site.x, f.site.y])
    near(houseToSite([f.house.x + f.house.w, f.house.y + f.house.h]), [f.site.x + f.site.w, f.site.y + f.site.h])
  }
})

test('toSheet: same sheet unchanged, house to site converted, site to house none', () => {
  assert.deepStrictEqual(toSheet([5, 6], 'site', 'site'), [5, 6])
  near(toSheet([458, 1], 'house', 'site'), [71.7, 401.4])
  assert.strictEqual(toSheet([5, 6], 'site', 'house'), undefined)
})

test('overlap goes to the first region', () => {
  assert.strictEqual(regionOf([300, 610], 'site'), 'gardenUpper')
})

test('house element belongs to Haus although its site point is in Garten oben', () => {
  assert.strictEqual(regionOf([600, 200], 'house'), 'house')
  const site = houseToSite([600, 200])
  assert.strictEqual(regionOf(site, 'site'), 'gardenUpper')
})

test('outside every region', () => {
  assert.strictEqual(regionOf([700, 700], 'site'), undefined)
})

test('pool garden and lower garden', () => {
  assert.strictEqual(regionOf([975, 80], 'site'), 'pool')
  assert.strictEqual(regionOf([200, 900], 'site'), 'gardenLower')
})

test('garden cut-out', () => {
  near(toScreen([975, 80], 'site', pool, 696), [407, 76.8])
})

test('house element on the site overview', () => {
  near(toScreen([458, 1], 'house', siteView, 536), [30.1, 168.6])
})

test('whole house plan is as before', () => {
  near(toScreen([910, 288], 'house', house, 1024), [730.3, 231.1])
  assert.deepStrictEqual(viewTransform(house, 1024), { scale: 1024 / 1276, offsetX: 0, offsetY: 0 })
})

test('site point on a house view cannot be shown', () => {
  assert.strictEqual(toScreen([975, 80], 'site', house, 1024), undefined)
})

test('middle of the bounding box', () => {
  assert.deepStrictEqual(boxMiddle([600, 165, 780, 165, 780, 420, 600, 420]), [690, 292.5])
  assert.strictEqual(boxMiddle([]), undefined)
})

test('garden cut-outs fitted into 704 x 460', () => {
  const box = (id) => fitInto(REGIONS.find((r) => r.id === id).rect, 704, 460)
  near([box('gardenUpper').w, box('gardenUpper').h], [704, 460], 0.5)
  near([box('gardenLower').w, box('gardenLower').h], [580, 460], 0.5)
  near([box('pool').w, box('pool').h], [702, 460], 0.5)
})
