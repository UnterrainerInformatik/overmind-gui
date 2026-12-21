const assert = require('assert')
const n = require('../../src/utils/audioNames.ts')

const STANDIN = 'https://overmindserver.unterrainer.info:443/audio/image?path=55fac4899e170b4ccae3ea5552da97da61c9ceb46494d1625964e86d8f354368&size=256'
const COVER = 'https://overmindserver.unterrainer.info:443/audio/image?path=37c367d5138fa5160a0955236faac464faf25ad66196ea03d585dfb64e91c6e8&size=256'

test('stand-in: Music Assistant\'s logo is no picture', () => {
  assert.strictEqual(n.isStandInImage(STANDIN), true)
  assert.strictEqual(n.ownImage(STANDIN), null)
})

test('stand-in: a real cover, a remote URL and nothing are told apart', () => {
  assert.strictEqual(n.isStandInImage(COVER), false)
  assert.strictEqual(n.ownImage(COVER), COVER)
  assert.strictEqual(n.isStandInImage('https://cdn.example/logo.png'), false)
  assert.strictEqual(n.isStandInImage(null), false)
  assert.strictEqual(n.ownImage(null), null)
})

test('station name: cut at the first " | "', () => {
  assert.strictEqual(n.stationName('Hitradio Ö3 | ORF | HQ'), 'Hitradio Ö3')
  assert.strictEqual(n.stationName('FM4 | ORF | HQ'), 'FM4')
  assert.strictEqual(n.stationName('ORF Hitradio Ö3 | HQ'), 'ORF Hitradio Ö3')
})

test('station name: names without " | " stay whole', () => {
  assert.strictEqual(n.stationName('Austrian Rock Radio'), 'Austrian Rock Radio')
  assert.strictEqual(n.stationName('WELLE 1 - Oberösterreich - HQ'), 'WELLE 1 - Oberösterreich - HQ')
  assert.strictEqual(n.stationName('AC|DC Radio'), 'AC|DC Radio')
  assert.strictEqual(n.stationName('  Life Radio  '), 'Life Radio')
})

test('station name: a name that would be empty stays whole', () => {
  assert.strictEqual(n.stationName(' | ORF'), '| ORF')
  assert.strictEqual(n.stationName(''), '')
  assert.strictEqual(n.stationName(null), '')
})

test('speaker label: room prefix dropped, brackets gone, capital first letter', () => {
  assert.strictEqual(n.speakerLabel('Wohn-Esszimmer (rechts)', 'Wohn-Esszimmer'), 'Rechts')
  assert.strictEqual(n.speakerLabel('Wohn-Esszimmer (Küche)', 'Wohn-Esszimmer'), 'Küche')
  assert.strictEqual(n.speakerLabel('Wohn-Esszimmer Sub', 'Wohn-Esszimmer'), 'Sub')
  assert.strictEqual(n.speakerLabel('Wohn-Esszimmer Rechts', 'Wohn-Esszimmer'), 'Rechts')
  assert.strictEqual(n.speakerLabel('Bad - links', 'Bad'), 'Links')
})

test('speaker label: other names stay whole', () => {
  assert.strictEqual(n.speakerLabel('Küche', 'Wohn-Esszimmer'), 'Küche')
  assert.strictEqual(n.speakerLabel('Badezimmer links', 'Bad'), 'Badezimmer links')
  assert.strictEqual(n.speakerLabel('Wohn-Esszimmer', 'Wohn-Esszimmer'), 'Wohn-Esszimmer')
  assert.strictEqual(n.speakerLabel('Wohn-Esszimmer ()', 'Wohn-Esszimmer'), 'Wohn-Esszimmer ()')
  assert.strictEqual(n.speakerLabel('Rechts', ''), 'Rechts')
})
