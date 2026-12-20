const assert = require('assert')
const {
  parsePlanPosition,
  anchorTransform,
  anchorFraction
} = require('../../src/utils/planPosition.ts')

test('position with an anchor', () => {
  assert.deepStrictEqual(parsePlanPosition('1009,240,TR'), { pos: [1009, 240], sheet: 'house', anchor: 'TR' })
})

test('position without an anchor is TL', () => {
  assert.deepStrictEqual(parsePlanPosition('910, 288'), { pos: [910, 288], sheet: 'house', anchor: 'TL' })
})

test('unknown anchor is TL and does not throw', () => {
  assert.deepStrictEqual(parsePlanPosition('910,288,XX'), { pos: [910, 288], sheet: 'house', anchor: 'TL' })
})

test('lower case and spaces around the anchor are accepted', () => {
  assert.deepStrictEqual(parsePlanPosition(' 12 , 34 ,  br '), { pos: [12, 34], sheet: 'house', anchor: 'BR' })
})

test('all nine anchors are known', () => {
  for (const code of ['TL', 'T', 'TR', 'L', 'C', 'R', 'BL', 'B', 'BR']) {
    assert.strictEqual(parsePlanPosition(`1,2,${code}`).anchor, code)
  }
})

test('empty or missing text has no position', () => {
  for (const text of ['', undefined, null]) {
    assert.deepStrictEqual(parsePlanPosition(text), { pos: undefined, sheet: 'house', anchor: 'TL' })
  }
})

test('names of object members are not anchors', () => {
  assert.strictEqual(parsePlanPosition('1,2,constructor').anchor, 'TL')
  assert.strictEqual(anchorTransform('constructor'), '')
})

test('TL adds no transform', () => {
  assert.strictEqual(anchorTransform('TL'), '')
  assert.strictEqual(anchorTransform(undefined), '')
})

test('corner, edge and centre transforms', () => {
  assert.strictEqual(anchorTransform('TR'), 'translate(-100%, 0)')
  assert.strictEqual(anchorTransform('C'), 'translate(-50%, -50%)')
  assert.strictEqual(anchorTransform('B'), 'translate(-50%, -100%)')
  assert.strictEqual(anchorTransform('BR'), 'translate(-100%, -100%)')
})

test('sheet mark with an anchor', () => {
  assert.deepStrictEqual(parsePlanPosition('G,975,80,C'), { pos: [975, 80], sheet: 'site', anchor: 'C' })
})

test('sheet mark without an anchor is TL', () => {
  assert.deepStrictEqual(parsePlanPosition('G,975,80'), { pos: [975, 80], sheet: 'site', anchor: 'TL' })
})

test('sheet mark in lower case and with spaces', () => {
  assert.deepStrictEqual(parsePlanPosition(' g , 975, 80'), { pos: [975, 80], sheet: 'site', anchor: 'TL' })
  assert.deepStrictEqual(parsePlanPosition('g,1,2, br '), { pos: [1, 2], sheet: 'site', anchor: 'BR' })
})

test('longest marked position fits the stored field', () => {
  const text = 'G,1275.5,1036.5,BR'
  assert.strictEqual(text.length, 18)
  assert.deepStrictEqual(parsePlanPosition(text), { pos: [1275.5, 1036.5], sheet: 'site', anchor: 'BR' })
})

test('unreadable text does not throw and gives no point', () => {
  for (const text of ['G', 'G,', 'abc', 'G,x,y', ',,']) {
    const p = parsePlanPosition(text)
    assert.ok(!p.pos || p.pos.length < 2, text)
  }
})

test('anchor fractions', () => {
  assert.deepStrictEqual(anchorFraction('TL'), [0, 0])
  assert.deepStrictEqual(anchorFraction('C'), [0.5, 0.5])
  assert.deepStrictEqual(anchorFraction('BR'), [1, 1])
  assert.deepStrictEqual(anchorFraction('constructor'), [0, 0])
})
