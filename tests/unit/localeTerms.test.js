// One term per thing (openspec change `accessible-controls-and-locale`): a
// text that is the same in de-AT.json and en-US.json is a proper name, a
// unit, a number or a word both languages use. A new identical text has to be
// added here on purpose; anything else is an untranslated text.
const assert = require('assert')
const en = require('../../src/locales/en-US.json')
const de = require('../../src/locales/de-AT.json')

const SAME_IN_BOTH = [
  'page.about.fax', // Fax
  'page.about.version', // Version
  'page.appliances.DEBUGGER', // Debugger
  'page.appliances.DIMMER', // Dimmer
  'page.appliances.PLAN_MANIPULATOR', // Plan-Manipulator
  'page.kiosk.intrusion.other', // {name} ({time})
  'page.kiosk.alarmPin.placeholder', // PIN
  'page.kiosk.alarmPin.ok', // OK
  'page.kiosk.climate.modes.auto', // Auto
  'page.kiosk.energy.pv', // PV
  'page.kiosk.climate.fans.auto', // Auto
  'page.kiosk.climate.fans.1', // 1
  'page.kiosk.climate.fans.2', // 2
  'page.kiosk.climate.fans.3', // 3
  'page.kiosk.climate.fans.4', // 4
  'page.kiosk.climate.fans.5', // 5
  'page.kiosk.heatPump.cardOffline', // offline
  'page.kiosk.heatPump.ok', // ok
  'page.kiosk.audioPlaylists', // Playlists
  'page.kiosk.audio.playlists', // Playlists
  'page.kiosk.audio.radio', // Radio
  'page.kiosk.audio.editor.name', // Name
  'page.kiosk.audio.editor.ok', // OK
  'page.kiosk.audio.kindRadio', // Radio
  'page.kiosk.audio.live', // Live
  'page.kiosk.audio.tooltip.pause', // Pause
  'page.kiosk.vacuum.pause', // Pause
  'page.kiosk.vacuum.tab', // {floor} – {state}
  'page.kiosk.vacuum.program.when', // {day} {time}
  'page.kiosk.audio.tooltip.seek', // Position
  'page.kiosk.audio.plan.tools.balance', // Balance
  'page.kiosk.audio.plan.tools.eq', // EQ
  'page.kiosk.audio.plan.eq.roleSub', // Sub
  'page.kiosk.audio.plan.eq.resetCrossover', // 80 Hz
  'page.kiosk.audio.books.tabPodcasts', // Podcasts
  'page.kiosk.cameras.assistant.stepStreams', // Streams
  'page.kiosk.cameras.fieldNodeName', // Name
  'page.kiosk.cameras.streams.bitrateKbps', // Bitrate (kbit/s)
  'page.kiosk.cameras.streams.streamName', // Name
  'page.kiosk.cameras.streams.streamsTitle', // Streams
  'page.kiosk.migrations.applianceId', // ID
  'page.kiosk.migrations.applianceIp', // IP
  'page.kiosk.migrations.applianceMac', // MAC
  'page.kiosk.migrations.applianceOnline', // Online
  'page.kiosk.personenVerwaltung.createName', // Name
  'page.kiosk.personenArchiv.filterName', // Person
  'page.kiosk.personenEvents.filterName', // Person
  'page.kiosk.wattsShort', // W
  'page.kiosk.zamg.tempDesc5', // warm
  'page.kiosk.zamg.wind', // Wind
  'page.kiosk.frame.menuAudio', // Audio
  'pageTitle.kioskAudio', // Audio
  'pageTitle.kioskPlan.audio', // Audio
  'pageTitle.system', // System
  'page.kiosk.frame.menuSystem', // System
  'page.system.languages.de', // Deutsch
  'page.system.languages.en', // English
  'page.system.server', // Server
  'plan.tool.audio', // Audio
  'plan.details', // Details
  'plan.status.streams', // Streams
  'control.musicAssistant', // Music Assistant
  'control.info.id' // ID:
]

function flat (obj, prefix = '') {
  return Object.entries(obj).flatMap(([key, value]) =>
    value !== null && typeof value === 'object'
      ? flat(value, prefix + key + '.')
      : [[prefix + key, value]]
  )
}

test('texts the same in both languages are exactly the allowed ones', () => {
  const enTexts = new Map(flat(en))
  const same = flat(de)
    .filter(([key, value]) => enTexts.get(key) === value)
    .map(([key]) => key)
  assert.deepStrictEqual(same.sort(), [...SAME_IN_BOTH].sort())
})
