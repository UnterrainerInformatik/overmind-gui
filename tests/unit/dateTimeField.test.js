const assert = require('assert')
const f = require('../../src/utils/dateTimeField.ts')

test('a value is written in the GUI language, 24-hour', () => {
  assert.strictEqual(f.formatValue('2026-12-20T14:05', 'de'), '20.12.2026, 14:05')
  assert.strictEqual(f.formatValue('2026-12-20T00:05', 'de'), '20.12.2026, 00:05')
  assert.strictEqual(f.formatValue('2026-12-20T14:05', 'en'), '12/20/2026, 14:05')
})

test('no value gives an empty text', () => {
  assert.strictEqual(f.formatValue('', 'de'), '')
  assert.strictEqual(f.formatValue(null, 'de'), '')
})

test('value split, joined and built from a date round-trip', () => {
  assert.deepStrictEqual(f.splitValue('2026-01-02T03:04'), { date: '2026-01-02', time: '03:04' })
  assert.strictEqual(f.joinValue('2026-01-02', '03:04'), '2026-01-02T03:04')
  assert.strictEqual(f.valueFromDate(new Date(2026, 0, 2, 3, 4, 59)), '2026-01-02T03:04')
  assert.strictEqual(f.splitValue('garbage'), null)
})
