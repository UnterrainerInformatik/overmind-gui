<template>
  <div
    v-if="armed || entryDelay"
    class="kiosk-armed-frame"
    :class="{ 'kiosk-armed-frame--entry-delay': entryDelay }"
    aria-hidden="true"
  ></div>
</template>

<script lang="js">
import { acquire as acquireIntrusionAlarm, release as releaseIntrusionAlarm, intrusionAlarmStore } from '@/utils/intrusionAlarmState'
import { armingRemaining, countdownKey, formatCountdown } from '@/utils/arming'
import { entryDelayRuns } from '@/utils/intrusionAlarm'
import { hold, release } from '@/utils/kioskDisplay'
import { setMessage, clearMessage, PRIORITY_HIGH } from '@/utils/kioskInfoBar'

const MESSAGE_ID = 'arming'
const TICK_MS = 1000
const DISPLAY_ID = 'entry-delay'

/**
 * The arming countdown of all kiosk pages, mounted once in App.vue. After
 * "Weg" or "Urlaub" the info bar shows a yellow "armed in m:ss" for as long as
 * the server waits before it arms the intrusion alarm (its `armDelaySeconds`);
 * afterwards the bar is back to normal. The red frame around the screen shows
 * what the server says: that the house is armed.
 * The start is the server's `awaySince`, so every device counts the same, also
 * after a reload, and the switch at the entrance counts as well as the tile.
 *
 * While the server's entry delay runs, the frame pulses and is wider, and the
 * wall panel's display is held lit (openspec change `kiosk-entry-delay-pulse`).
 * There is no message for it on purpose.
 */
export default {
  name: 'KioskArmingCountdown',

  data: () => ({
    now: Date.now()
  }),

  computed: {
    alarmState () {
      return intrusionAlarmStore.state
    },
    remaining () {
      return armingRemaining(intrusionAlarmStore.state, this.now)
    },
    counting () {
      return this.remaining !== null && this.remaining > 0
    },
    armed () {
      return intrusionAlarmStore.state !== null && intrusionAlarmStore.state.armed
    },
    // Also before this device has finished its own countdown: the server decides.
    entryDelay () {
      return entryDelayRuns(intrusionAlarmStore.state)
    },
    countdownText () {
      return this.counting ? this.$t(countdownKey(intrusionAlarmStore.state), { time: formatCountdown(this.remaining) }) : ''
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
    entryDelay: {
      immediate: true,
      handler (running) {
        if (running) {
          hold(DISPLAY_ID)
        } else {
          release(DISPLAY_ID)
        }
      }
    },
    // The clock only runs while the server waits. `remaining` is computed with
    // the time of the last tick, so every new state starts the clock afresh.
    alarmState: {
      immediate: true,
      handler (state) {
        if (state !== null && state.awaySince !== null && !state.armed) {
          this.startTick()
        } else {
          this.stopTick()
        }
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
        if (!this.counting) {
          this.stopTick()
        }
      }, TICK_MS)
    },
    stopTick () {
      clearInterval(this.tick)
      this.tick = null
    }
  },

  // Before `created`: the immediate watcher already uses it.
  beforeCreate () {
    this.tick = null
  },

  mounted () {
    // Ref-counted: shares the SSE listener and poll with KioskIntrusionAlarm.
    acquireIntrusionAlarm()
  },

  beforeDestroy () {
    this.stopTick()
    releaseIntrusionAlarm()
    clearMessage(MESSAGE_ID)
    release(DISPLAY_ID)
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

// Wide enough to be seen from the door; the pulse is in styles/_kiosk.scss.
// The top edge stays thin: the info bar's text starts 8 px from the top
// (change `kiosk-intrusion-alarm-vacation-and-pin`, D9).
.kiosk-armed-frame--entry-delay {
  border-width: 4px 12px 12px;
}
</style>
