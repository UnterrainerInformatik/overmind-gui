const assert = require('assert')
const nf = require('../../src/utils/numberFormat.ts')

test('decimal comma in German, point in English', () => {
  assert.strictEqual(nf.formatNumber(23.84, 1, false, 'de'), '23,8')
  assert.strictEqual(nf.formatNumber(23.84, 1, false, 'en'), '23.8')
})

test('omitZero drops trailing zeros, precision caps the decimals', () => {
  assert.strictEqual(nf.formatNumber(23, 1, true, 'de'), '23')
  assert.strictEqual(nf.formatNumber(2.5, 2, true, 'de'), '2,5')
  assert.strictEqual(nf.formatNumber(2.5, 2, false, 'en'), '2.50')
})

test('no number gives a dash, strings are parsed', () => {
  assert.strictEqual(nf.formatNumber(undefined, 1, true, 'de'), '–')
  assert.strictEqual(nf.formatNumber('abc', 1, true, 'de'), '–')
  assert.strictEqual(nf.formatNumber('21.25', 1, false, 'en'), '21.3')
})

test('temperatures always have one decimal', () => {
  assert.strictEqual(nf.formatTemperature(23, 'de'), '23,0')
  assert.strictEqual(nf.formatTemperature(23.84, 'en'), '23.8')
  assert.strictEqual(nf.formatTemperature(null, 'de'), '–')
})

test('power in the GUI language', () => {
  assert.strictEqual(nf.formatPower(0.4, true, 'de'), '1 W')
  assert.strictEqual(nf.formatPower(850, false, 'de'), '850 W')
  assert.strictEqual(nf.formatPower(1250, false, 'de'), '1,25 kW')
  assert.strictEqual(nf.formatPower(1250, false, 'en'), '1.25 kW')
  assert.strictEqual(nf.formatPower(-12500, false, 'de'), '-13 kW')
})
