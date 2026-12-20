<template>
  <div v-if="armed" class="kiosk-armed-frame" aria-hidden="true"></div>
</template>

<script lang="js">
import { acquireAwayState, awayState } from '@/utils/awayState'
import { acquire as acquireIntrusionAlarm, release as releaseIntrusionAlarm, intrusionAlarmStore } from '@/utils/intrusionAlarmState'
import { armDelayOf, armingRemaining, formatCountdown } from '@/utils/arming'
import { setMessage, clearMessage, PRIORITY_HIGH } from '@/utils/kioskInfoBar'

const MESSAGE_ID = 'arming'
const TICK_MS = 1000

/**
 * The arming countdown of all kiosk pages, mounted once in App.vue. After
 * "Alle WEG" the info bar shows a yellow "armed in m:ss" for as long as the
 * server waits before it arms the intrusion alarm (its `armDelaySeconds`, 5
 * minutes until a state has arrived); afterwards the bar is back to normal and
 * a red frame around the screen shows that the house is armed.
 * The start is the away plan's `editedOn` (`awayState.since`), so every device
 * counts the same, also after a reload, and the switch at the entrance counts
 * as well as the kiosk tile.
 */
export default {
  name: 'KioskArmingCountdown',

  data: () => ({
    now: Date.now()
  }),

  computed: {
    // Changes when away starts and when it is switched again.
    awayKey () {
      return awayState.away ? String(awayState.since) : null
    },
    // The server's delay; a newer state may change it while counting.
    delayMs () {
      return armDelayOf(intrusionAlarmStore.state)
    },
    remaining () {
      return armingRemaining(awayState.away, awayState.since, this.now, this.delayMs)
    },
    counting () {
      return this.remaining !== null && this.remaining > 0
    },
    armed () {
      return this.remaining === 0
    },
    countdownText () {
      return this.counting ? this.$t('page.kiosk.arming.countdown', { time: formatCountdown(this.remaining) }) : ''
    }
  },

  watch: {
    countdownText: {
      immediate: true,
      handler (text) {
        if (!text) {
          clearMessage(MESSAGE_ID)
          return
        }
        setMessage(MESSAGE_ID, {
          severity: 'warning',
          pulse: false,
          icon: 'timer',
          text,
          priority: PRIORITY_HIGH
        })
      }
    },
    // The clock only runs from a switch to away until armed.
    awayKey: {
      immediate: true,
      handler (key) {
        if (key !== null) {
          this.startTick()
        } else {
          this.stopTick()
        }
      }
    },
    // A longer delay can end "armed" again, so the clock must run once more.
    delayMs () {
      if (this.awayKey !== null) {
        this.startTick()
      }
    }
  },

  methods: {
    startTick () {
      this.now = Date.now()
      if (this.tick) {
        return
      }
      this.tick = setInterval(() => {
        this.now = Date.now()
        if (this.armed) {
          this.stopTick()
        }
      }, TICK_MS)
    },
    stopTick () {
      clearInterval(this.tick)
      this.tick = null
    }
  },

  created () {
    this.tick = null
  },

  mounted () {
    this.releaseAway = acquireAwayState()
    // Ref-counted: shares the SSE listener and poll with KioskIntrusionAlarm.
    acquireIntrusionAlarm()
  },

  beforeDestroy () {
    this.stopTick()
    this.releaseAway()
    releaseIntrusionAlarm()
    clearMessage(MESSAGE_ID)
  }
}
</script>

<style lang="scss">
// Around the whole screen, over the info bar and dialogs, but never in the way of a touch.
.kiosk-armed-frame {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: var(--z-alarm);
  border: 4px solid var(--c-error);
  pointer-events: none;
}
</style>
