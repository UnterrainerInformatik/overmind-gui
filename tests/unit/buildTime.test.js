const assert = require('assert')
const { buildTimeText } = require('../../src/utils/buildTime.ts')

test('buildTimeText: ISO with Z in Vienna local time and German notation', () => {
  assert.strictEqual(buildTimeText('2026-12-20T15:13:46Z', 'de-AT', 'Europe/Vienna'), '20.12.2026 16:13')
})

test('buildTimeText: summer time is applied', () => {
  assert.strictEqual(buildTimeText('2026-07-01T10:05:00Z', 'de-AT', 'Europe/Vienna'), '01.07.2026 12:05')
})

test('buildTimeText: English notation', () => {
  assert.strictEqual(buildTimeText('2026-12-20T15:13:46Z', 'en-US', 'Europe/Vienna'), '12/20/2026 04:13 PM')
})

test('buildTimeText: unreadable or missing gives null', () => {
  assert.strictEqual(buildTimeText('gestern', 'de-AT', 'Europe/Vienna'), null)
  assert.strictEqual(buildTimeText('', 'de-AT'), null)
  assert.strictEqual(buildTimeText(null, 'de-AT'), null)
  assert.strictEqual(buildTimeText(undefined, 'de-AT'), null)
  assert.strictEqual(buildTimeText(1734707626, 'de-AT'), null)
})
