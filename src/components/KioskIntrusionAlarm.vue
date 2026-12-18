<script lang="js">
import { LiveApplianceList } from '@/utils/liveApplianceList'
import { acquireAwayState, awayState } from '@/utils/awayState'
import { setMessage, clearMessage, PRIORITY_INTRUSION } from '@/utils/kioskInfoBar'
import {
  ALARM_PATHS, ALARM_TYPES, addEntry, entryName, isAlarmAppliance, isArmed, triggerOf, validEntries
} from '@/utils/intrusionAlarm'

const MESSAGE_ID = 'intrusion'
const DETECTORS_ROUTE = '/app/kioskmovement'
const STORAGE_KEY = 'kioskIntrusion'

// The tone: two short beeps, high then low, every 2 s.
const BEEP_EVERY_MS = 2000
const BEEPS = [{ hz: 880, at: 0, length: 0.18 }, { hz: 660, at: 0.22, length: 0.18 }]
const VOLUME = 0.4

function loadEntries () {
  try {
    return validEntries(JSON.parse(localStorage.getItem(STORAGE_KEY)))
  } catch (e) {
    return []
  }
}

function saveEntries (entries) {
  try {
    if (entries.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  } catch (e) {
    // No storage: it then only lasts until the next reload.
  }
}

/**
 * The intrusion alarm of all kiosk pages (openspec change
 * `kiosk-intrusion-alarm`), mounted once in App.vue and renderless like
 * `KioskWindowAlerts.vue`. Armed from 5 minutes after the house was set to
 * "Alle WEG" (`awayState`); from then on motion on a staircase or in the
 * basement, a basement light switching on, or a window being opened raises it
 * (rules in `src/utils/intrusionAlarm.ts`). The red message names every trigger
 * with its time and stays, with a repeating tone, until it is confirmed on this
 * device, also after away ends and after a reload (localStorage).
 */
export default {
  name: 'KioskIntrusionAlarm',

  data: () => ({
    entries: []
  }),

  computed: {
    alarmText () {
      if (this.entries.length === 0) {
        return ''
      }
      const items = this.entries.map(e => this.$t(`page.kiosk.intrusion.${e.kind}`, {
        name: e.name,
        time: new Date(e.time).toLocaleTimeString(this.$i18n.locale, { hour: '2-digit', minute: '2-digit' })
      }))
      return `${this.$t('page.kiosk.intrusion.title')} ${items.join(' · ')}`
    }
  },

  watch: {
    alarmText: {
      immediate: true,
      handler (text) {
        if (!text) {
          clearMessage(MESSAGE_ID)
          return
        }
        setMessage(MESSAGE_ID, {
          severity: 'error',
          pulse: true,
          icon: 'security',
          text,
          route: DETECTORS_ROUTE,
          priority: PRIORITY_INTRUSION,
          onAcknowledge: () => this.setEntries([])
        })
      }
    },
    'entries.length' (length) {
      if (length > 0) {
        this.startTone()
      } else {
        this.stopTone()
      }
    }
  },

  methods: {
    setEntries (entries) {
      this.entries = entries
      saveEntries(entries)
    },
    onChange (app, path, value, previous) {
      if (!isArmed(awayState.away, awayState.since, Date.now())) {
        return
      }
      const kind = triggerOf(app, path, value, previous)
      if (kind) {
        this.setEntries(addEntry(this.entries, { id: app.id, kind, name: entryName(app, kind), time: Date.now() }))
      }
    },

    startTone () {
      if (this.toneTimer) {
        return
      }
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      if (!AudioContextClass) {
        return
      }
      try {
        this.audio = this.audio || new AudioContextClass()
      } catch (e) {
        return
      }
      // The browser may not allow sound before the first touch on the page.
      window.addEventListener('pointerdown', this.resumeAudio, true)
      window.addEventListener('keydown', this.resumeAudio, true)
      this.resumeAudio()
      this.beep()
      this.toneTimer = setInterval(() => this.beep(), BEEP_EVERY_MS)
    },
    stopTone () {
      clearInterval(this.toneTimer)
      this.toneTimer = null
      window.removeEventListener('pointerdown', this.resumeAudio, true)
      window.removeEventListener('keydown', this.resumeAudio, true)
    },
    resumeAudio () {
      if (this.audio && this.audio.state === 'suspended') {
        this.audio.resume().catch(() => {
          // Still not allowed; the next touch tries again.
        })
      }
    },
    beep () {
      const ctx = this.audio
      if (!ctx || ctx.state !== 'running') {
        return
      }
      const start = ctx.currentTime
      for (const { hz, at, length } of BEEPS) {
        const oscillator = ctx.createOscillator()
        const gain = ctx.createGain()
        oscillator.type = 'square'
        oscillator.frequency.value = hz
        // Short ramps, so the beep does not click.
        gain.gain.setValueAtTime(0, start + at)
        gain.gain.linearRampToValueAtTime(VOLUME, start + at + 0.01)
        gain.gain.setValueAtTime(VOLUME, start + at + length - 0.01)
        gain.gain.linearRampToValueAtTime(0, start + at + length)
        oscillator.connect(gain)
        gain.connect(ctx.destination)
        oscillator.start(start + at)
        oscillator.stop(start + at + length)
      }
    }
  },

  created () {
    // Nothing renders these, so they are not reactive.
    this.audio = null
    this.toneTimer = null
    this.live = new LiveApplianceList({
      types: ALARM_TYPES,
      filter: isAlarmAppliance,
      paths: ALARM_PATHS,
      // A motion may be over in a moment; 0 keeps the server from merging it away.
      minInterval: 0,
      onChange: (...args) => this.onChange(...args)
    })
    this.entries = loadEntries()
  },

  mounted () {
    this.live.start()
    this.releaseAway = acquireAwayState()
    if (this.entries.length > 0) {
      this.startTone()
    }
  },

  beforeDestroy () {
    this.live.stop()
    this.releaseAway()
    this.stopTone()
    if (this.audio) {
      this.audio.close().catch(() => {
        // Already closed.
      })
      this.audio = null
    }
    clearMessage(MESSAGE_ID)
  },

  // Renderless: an empty placeholder, the alarm is drawn by KioskInfoBar.
  render (h) {
    return h()
  }
}
</script>
