const assert = require('assert')
const { asOfText, ageState } = require('../../src/utils/freshness.ts')

const NOW = new Date(2026, 11, 20, 9, 15)
const H = 60 * 60 * 1000

test('today: only the time', () => {
  assert.strictEqual(asOfText(new Date(2026, 11, 20, 8, 50), NOW, 'de-AT'), '08:50')
})

test('not from today: day, month and time', () => {
  assert.strictEqual(asOfText(new Date(2026, 11, 19, 23, 10), NOW, 'de-AT'), '19.12. 23:10')
})

test('english', () => {
  const text = asOfText(new Date(2026, 11, 19, 23, 10), NOW, 'en-US')
  assert.ok(text.startsWith('12/19 '), text)
  assert.ok(text.includes('11:10'), text)
})

test('no date: empty', () => {
  assert.strictEqual(asOfText(null, NOW), '')
  assert.strictEqual(asOfText(new Date('nope'), NOW), '')
})

test('age within the limit is fresh, exactly at the limit too', () => {
  assert.strictEqual(ageState(new Date(NOW.getTime() - 2 * H), NOW, 24 * H), 'fresh')
  assert.strictEqual(ageState(new Date(NOW.getTime() - 24 * H), NOW, 24 * H), 'fresh')
})

test('older than the limit is old', () => {
  assert.strictEqual(ageState(new Date(2026, 8, 4, 10, 0), NOW, 24 * H), 'old')
})

test('a time in the future is fresh', () => {
  assert.strictEqual(ageState(new Date(NOW.getTime() + 5 * H), NOW, 24 * H), 'fresh')
})

test('no time is unknown', () => {
  assert.strictEqual(ageState(null, NOW, 24 * H), 'unknown')
  assert.strictEqual(ageState(new Date('nope'), NOW, 24 * H), 'unknown')
})
