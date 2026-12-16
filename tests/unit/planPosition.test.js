const assert = require('assert')
const {
  parsePlanPosition,
  anchorTransform
} = require('../../src/utils/planPosition.ts')

test('position with an anchor', () => {
  assert.deepStrictEqual(parsePlanPosition('1009,240,TR'), { pos: [1009, 240], anchor: 'TR' })
})

test('position without an anchor is TL', () => {
  assert.deepStrictEqual(parsePlanPosition('910, 288'), { pos: [910, 288], anchor: 'TL' })
})

test('unknown anchor is TL and does not throw', () => {
  assert.deepStrictEqual(parsePlanPosition('910,288,XX'), { pos: [910, 288], anchor: 'TL' })
})

test('lower case and spaces around the anchor are accepted', () => {
  assert.deepStrictEqual(parsePlanPosition(' 12 , 34 ,  br '), { pos: [12, 34], anchor: 'BR' })
})

test('all nine anchors are known', () => {
  for (const code of ['TL', 'T', 'TR', 'L', 'C', 'R', 'BL', 'B', 'BR']) {
    assert.strictEqual(parsePlanPosition(`1,2,${code}`).anchor, code)
  }
})

test('empty or missing text has no position', () => {
  for (const text of ['', undefined, null]) {
    assert.deepStrictEqual(parsePlanPosition(text), { pos: undefined, anchor: 'TL' })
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
