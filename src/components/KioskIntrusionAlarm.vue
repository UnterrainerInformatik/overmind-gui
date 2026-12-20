<script lang="js">
import { setMessage, clearMessage, PRIORITY_INTRUSION } from '@/utils/kioskInfoBar'
import { KNOWN_KINDS } from '@/utils/intrusionAlarm'
import { acquire, release, confirm, intrusionAlarmStore } from '@/utils/intrusionAlarmState'

const MESSAGE_ID = 'intrusion'
const DETECTORS_ROUTE = '/app/kioskplan/detectors'
// Where the device kept its own entries before the server owned the alarm;
// removed once on mount so old entries do not linger.
const OLD_STORAGE_KEY = 'kioskIntrusion'

// The tone: two short beeps, high then low, every 2 s.
const BEEP_EVERY_MS = 2000
const BEEPS = [{ hz: 880, at: 0, length: 0.18 }, { hz: 660, at: 0.22, length: 0.18 }]
const VOLUME = 0.4

/**
 * The intrusion alarm of all kiosk pages, mounted once in App.vue and
 * renderless like `KioskWindowAlerts.vue`. The alarm is the server's (openspec
 * change `kiosk-intrusion-alarm-from-server`; arming and triggers in
 * java-overmind-server change `server-intrusion-alarm`): this component shows
 * the entries of `intrusionAlarmState.ts` as a red message naming every
 * trigger with its time, and plays a repeating tone while there are any.
 * Confirming posts to the server and so ends the alarm on every kiosk device;
 * when the server refuses (an entry not seen yet) or the post fails, the
 * message and the tone come back with the current entries.
 */
export default {
  name: 'KioskIntrusionAlarm',

  data: () => ({
    alarm: intrusionAlarmStore
  }),

  computed: {
    entries () {
      const state = this.alarm.state
      return state ? state.entries : []
    },
    alarmText () {
      if (this.entries.length === 0) {
        return ''
      }
      const items = this.entries.map(e => this.$t(
        KNOWN_KINDS.includes(e.kind) ? `page.kiosk.intrusion.${e.kind}` : 'page.kiosk.intrusion.other', {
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
        this.showMessage(text)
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
    showMessage (text) {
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
        onAcknowledge: () => this.onAcknowledge()
      })
    },
    async onAcknowledge () {
      // The person is standing in front of the device: quiet at once.
      this.stopTone()
      const stays = await confirm()
      if (this.destroyed) {
        return
      }
      if (stays) {
        // The watcher does not fire when the text did not change.
        this.showMessage(this.alarmText)
        this.startTone()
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
    this.destroyed = false
  },

  mounted () {
    try {
      localStorage.removeItem(OLD_STORAGE_KEY)
    } catch (e) {
      // No storage, nothing to clean up.
    }
    acquire()
    if (this.entries.length > 0) {
      this.startTone()
    }
  },

  beforeDestroy () {
    this.destroyed = true
    release()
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
