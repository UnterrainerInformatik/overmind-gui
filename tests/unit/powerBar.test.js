const assert = require('assert')
const pb = require('../../src/utils/powerBar.ts')

const GRID = { drawWhen: 'positive', max: 5000, negativeMax: 4000 }
const BATTERY = { drawWhen: 'negative', max: 5500, negativeMax: 5500 }

test('grid: positive reading is drawing, orange from the right', () => {
  const b = pb.powerBar(2500, 1, GRID)
  assert.strictEqual(b.direction, 'draw')
  assert.strictEqual(b.reverse, true)
  assert.strictEqual(b.percent, 50)
  assert.strictEqual(b.color, 'rgba(255, 152, 0, 0.5)')
})

test('grid: negative reading is supplying, green from the left, against negativeMax', () => {
  const b = pb.powerBar(-2000, 3, GRID)
  assert.strictEqual(b.direction, 'supply')
  assert.strictEqual(b.reverse, false)
  assert.strictEqual(b.percent, 50)
  assert.strictEqual(b.color, 'rgba(76, 217, 100, 0.5)')
})

test('battery: negative reading is drawing (discharge)', () => {
  const b = pb.powerBar(-550, 1, BATTERY)
  assert.strictEqual(b.direction, 'draw')
  assert.strictEqual(b.reverse, true)
  assert.strictEqual(b.percent, 10)
  assert.ok(b.color.startsWith('rgba(255, 152, 0,'))
})

test('battery: positive reading is supplying (charge)', () => {
  const b = pb.powerBar(1100, 1, BATTERY)
  assert.strictEqual(b.direction, 'supply')
  assert.strictEqual(b.reverse, false)
  assert.strictEqual(b.percent, 20)
})

test('magnitude above the maximum is clamped to a full bar with full opacity', () => {
  const b = pb.powerBar(7000, 1, GRID)
  assert.strictEqual(b.percent, 100)
  assert.strictEqual(b.color, 'rgba(255, 152, 0, 0.7)')
  assert.strictEqual(pb.powerBar(-9000, 1, GRID).percent, 100)
})

test('zero, no samples, missing reading give an empty bar', () => {
  for (const [v, n] of [[0, 1], [1200, 0], [null, 1], [undefined, 1], [NaN, 1]]) {
    const b = pb.powerBar(v, n, GRID)
    assert.strictEqual(b.direction, 'none')
    assert.strictEqual(b.percent, 0)
    assert.strictEqual(b.reverse, false)
  }
})

test('missing maximum for the reading\'s sign gives an empty bar', () => {
  assert.strictEqual(pb.powerBar(-500, 1, { drawWhen: 'positive', max: 5000 }).direction, 'none')
  assert.strictEqual(pb.powerBar(500, 1, { drawWhen: 'positive', negativeMax: 5000 }).direction, 'none')
  assert.strictEqual(pb.powerBar(500, 1, { drawWhen: 'positive', max: 0 }).percent, 0)
})

test('a tile without drawWhen is not directional', () => {
  assert.strictEqual(pb.isDirectional({ max: 9500 }), false)
  assert.strictEqual(pb.isDirectional(null), false)
  assert.strictEqual(pb.isDirectional({ drawWhen: 'sideways' }), false)
  assert.strictEqual(pb.isDirectional(GRID), true)
  assert.strictEqual(pb.isDirectional(BATTERY), true)
})

const WORDS = { draw: 'import', supply: 'export' }

test('the direction word follows the same sign as the bar', () => {
  const grid = { ...GRID, words: WORDS }
  assert.strictEqual(pb.powerBar(1240, 1, grid).word, 'import')
  assert.strictEqual(pb.powerBar(-2100, 1, grid).word, 'export')
  const battery = { ...BATTERY, words: { draw: 'discharging', supply: 'charging' } }
  assert.strictEqual(pb.powerBar(1800, 1, battery).word, 'charging')
  assert.strictEqual(pb.powerBar(-480, 1, battery).word, 'discharging')
})

test('no direction word at 0 W, without samples, without words or without drawWhen', () => {
  const grid = { ...GRID, words: WORDS }
  assert.strictEqual(pb.powerBar(0, 1, grid).word, null)
  assert.strictEqual(pb.powerBar(1240, 0, grid).word, null)
  assert.strictEqual(pb.powerBar(null, 1, grid).word, null)
  assert.strictEqual(pb.powerBar(1240, 1, GRID).word, null)
  const pv = pb.powerBar(5400, 1, { max: 9500, words: WORDS })
  assert.strictEqual(pv.word, null)
  assert.strictEqual(pv.direction, 'none')
})

test('the word stays when the bar is clamped above the maximum', () => {
  assert.strictEqual(pb.powerBar(7000, 1, { ...GRID, words: WORDS }).word, 'import')
})
