import { timeLeft, timeLeftKey, daysText } from '@/utils/wakeAlarm'

// The texts the alarm page, its parts and the overview's tile share (openspec
// change `kiosk-wake-alarm`). `vm` is any component, for `$t`.

/** The themes the GUI names itself and their symbols; any other shows the server's name. */
const THEMES = {
  'ocean-breeze': { key: 'sea', icon: 'waves' },
  jungle: { key: 'jungle', icon: 'forest' },
  'rainy-morning': { key: 'rain', icon: 'water_drop' }
}

/** "in 7 Std 12 Min"; empty without a ring ahead. */
export function leftText (vm, ringAt, now) {
  const left = timeLeft(ringAt, now)
  return left ? vm.$t('page.kiosk.alarm.left.' + timeLeftKey(left), { d: left.days, h: left.hours, m: left.minutes }) : ''
}

/** "Mo bis Fr", "Sa, So", "täglich", "einmal". */
export function daysLabel (vm, days) {
  const text = daysText(days)
  const name = d => vm.$t('page.kiosk.alarm.day.' + d)
  if (text.kind === 'range') {
    return vm.$t('page.kiosk.alarm.days.range', { from: name(text.days[0]), to: name(text.days[1]) })
  }
  if (text.kind === 'list') {
    return text.days.map(name).join(', ')
  }
  return vm.$t('page.kiosk.alarm.days.' + text.kind)
}

export function themeLabel (vm, id, themes) {
  if (THEMES[id]) {
    return vm.$t('page.kiosk.alarm.theme.' + THEMES[id].key)
  }
  const theme = (themes || []).find(t => t.id === id)
  return theme ? theme.name : id
}

export function themeIcon (id) {
  return THEMES[id] ? THEMES[id].icon : 'music_note'
}
