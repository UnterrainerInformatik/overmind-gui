const assert = require('assert')
const { cronText } = require('../../src/utils/cronText.ts')
const de = require('../../src/locales/de-AT.json')
const en = require('../../src/locales/en-US.json')

function translator (texts) {
  return (key, params = {}) => {
    const text = key.split('.').reduce((o, k) => o && o[k], texts)
    return String(text).replace(/\{(\w+)\}/g, (_, name) => params[name])
  }
}
const tDe = translator(de)
const tEn = translator(en)
const say = (expr) => cronText(expr, tDe, 'de-AT')

// The forms the live plans use (design, Context).
test('daily', () => {
  assert.deepStrictEqual(say('0 11 * * *'), { text: 'täglich 11:00', raw: false })
  assert.deepStrictEqual(say('5 7 * * *'), { text: 'täglich 07:05', raw: false })
  assert.deepStrictEqual(say('0 0 * * *'), { text: 'täglich 00:00', raw: false })
})

test('every minute', () => {
  assert.deepStrictEqual(say('* * * * *'), { text: 'jede Minute', raw: false })
})

test('months as a range', () => {
  assert.deepStrictEqual(say('30 7 * 4,5,6,7,8,9 *'), { text: 'täglich 07:30, April bis September', raw: false })
  assert.deepStrictEqual(say('30 7 * 4-9 *'), { text: 'täglich 07:30, April bis September', raw: false })
})

test('single months', () => {
  assert.deepStrictEqual(say('0 18 * 1,6,12 *'), { text: 'täglich 18:00, Jänner, Juni, Dezember', raw: false })
})

test('all months is daily', () => {
  assert.deepStrictEqual(say('0 18 * 1-12 *'), { text: 'täglich 18:00', raw: false })
})

test('weekdays', () => {
  assert.deepStrictEqual(say('30 7 * * 1-5'), { text: 'Mo–Fr 07:30', raw: false })
  assert.deepStrictEqual(say('30 7 * * 0,6'), { text: 'Sa, So 07:30', raw: false })
  assert.deepStrictEqual(say('30 7 * * 1,3,5'), { text: 'Mo, Mi, Fr 07:30', raw: false })
  assert.deepStrictEqual(say('30 7 * * 0-6'), { text: 'täglich 07:30', raw: false })
})

test('weekdays and months', () => {
  assert.deepStrictEqual(say('30 7 * 4-9 1-5'), { text: 'Mo–Fr 07:30, April bis September', raw: false })
})

test('english', () => {
  assert.deepStrictEqual(cronText('0 11 * * *', tEn, 'en-US'), { text: 'daily 11:00', raw: false })
  assert.deepStrictEqual(cronText('30 7 * 4,5,6,7,8,9 *', tEn, 'en-US'), { text: 'daily 07:30 in April to September', raw: false })
  assert.deepStrictEqual(cronText('* * * * *', tEn, 'en-US'), { text: 'every minute', raw: false })
  assert.deepStrictEqual(cronText('30 7 * * 1-5', tEn, 'en-US'), { text: 'Mon–Fri at 07:30', raw: false })
})

test('not readable: as stored', () => {
  for (const expr of ['*/5 * * * *', '0 */2 * * *', '0 8 1 * *', '0 8 * JAN *', '0 0 8 * * *', '61 8 * * *', '0 8 * 13 *', '* 8 * * *', 'nonsense', '* * * 4 *']) {
    assert.deepStrictEqual(say(expr), { text: expr, raw: true }, expr)
  }
})

test('empty', () => {
  assert.deepStrictEqual(say(''), { text: '', raw: true })
  assert.deepStrictEqual(say(null), { text: '', raw: true })
})
