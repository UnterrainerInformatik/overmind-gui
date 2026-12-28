<template>
  <div
    class="kiosk-vacation-paused ma-1"
    role="group"
    :aria-label="since ? $t('page.kiosk.vacationPaused.name', { time: since }) : $t('page.kiosk.vacationPaused.nameNoTime')"
  >
    <div class="kiosk-vacation-paused-head">
      <v-icon>luggage</v-icon>
      <span>{{ since ? $t('page.kiosk.vacationPaused.head', { time: since }) : $t('page.kiosk.vacationPaused.headNoTime') }}</span>
    </div>
    <div class="kiosk-vacation-paused-actions" :class="{ 'kiosk-vacation-paused-actions--blocked': running !== null }">
      <button
        type="button"
        class="kiosk-vacation-paused-action kiosk-vacation-paused-action--resume"
        :aria-disabled="String(running !== null)"
        @click="run('resume')"
      >
        <v-icon :class="{ 'kiosk-vacation-paused-spin': running === 'resume' }">{{ running === 'resume' ? 'sync' : 'play_arrow' }}</v-icon>
        <span>{{ $t('page.kiosk.vacationPaused.resume') }}</span>
      </button>
      <button
        type="button"
        class="kiosk-vacation-paused-action kiosk-vacation-paused-action--end"
        :aria-label="$t('page.kiosk.vacationPaused.endName')"
        :aria-disabled="String(running !== null)"
        @click="run('end')"
      >
        <v-icon :class="{ 'kiosk-vacation-paused-spin': running === 'end' }">{{ running === 'end' ? 'sync' : 'close' }}</v-icon>
        <span>{{ $t('page.kiosk.vacationPaused.end') }}</span>
      </button>
    </div>
  </div>
</template>

<script lang="js">
import { sinceText } from '@/utils/intrusionAlarm'
import { intrusionAlarmStore, resumeVacation, endVacation } from '@/utils/intrusionAlarmState'
import { setMessage, clearMessage, PRIORITY_HIGH } from '@/utils/kioskInfoBar'

const CLOCK_MS = 60000
const MESSAGE_ID = 'vacation-paused'
const MESSAGE_MS = 8000

/**
 * The tile "Urlaub pausiert" of the overview (openspec change
 * `kiosk-intrusion-alarm-vacation-and-pin`, D7): shown in place of the tile
 * "Urlaub", in its size, while a PIN given during a vacation has paused it.
 * "Fortsetzen" switches the vacation on again, "Beenden" ends the pause;
 * neither asks for a PIN or a confirmation, an ended vacation can be switched
 * on again. The overview shares the alarm state and removes this tile as soon
 * as the pause is over, wherever it was ended. A failure is told in the info bar.
 */
export default {
  name: 'KioskVacationPaused',

  data: () => ({
    // 'resume' or 'end' while its request runs; both are blocked then
    running: null,
    // for "today or not" of the time shown
    now: Date.now()
  }),

  computed: {
    // "14:20", or "Mo 14:20" when that was not today
    since () {
      const state = intrusionAlarmStore.state
      if (state === null || state.vacationPausedSince === null) {
        return ''
      }
      const locale = this.$i18n.locale === 'de' ? 'de-AT' : this.$i18n.locale
      return sinceText(state.vacationPausedSince, this.now, locale)
    }
  },

  methods: {
    // True also when another device was faster: then the state says so and
    // nothing is to tell. False: both can be tried again.
    async run (action) {
      if (this.running !== null) {
        return
      }
      this.running = action
      this.clearFailure()
      let done = false
      try {
        done = await (action === 'resume' ? resumeVacation() : endVacation())
      } catch (e) {
        done = false
      }
      this.running = null
      if (!done && !this.gone) {
        setMessage(MESSAGE_ID, {
          severity: 'warning',
          pulse: false,
          icon: 'cloud_off',
          text: this.$t('page.kiosk.vacationPaused.failed'),
          priority: PRIORITY_HIGH
        })
        this.messageTimer = setTimeout(() => clearMessage(MESSAGE_ID), MESSAGE_MS)
      }
    },
    clearFailure () {
      clearTimeout(this.messageTimer)
      this.messageTimer = null
      clearMessage(MESSAGE_ID)
    }
  },

  beforeCreate () {
    this.messageTimer = null
    this.gone = false
  },

  mounted () {
    this.clock = setInterval(() => { this.now = Date.now() }, CLOCK_MS)
  },

  beforeDestroy () {
    this.gone = true
    clearInterval(this.clock)
    this.clearFailure()
  }
}
</script>

<style lang="scss">
// The frame of an inline multi-state tile (KioskMultiStatePanel.vue): head
// line, then the buttons. Told apart from "Urlaub" by text, sign and edge,
// not by colour alone.
.kiosk-vacation-paused {
  height: var(--kiosk-action-tile-height);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 3px 5px 5px;
  border: 1px solid var(--c-warning);
  border-radius: var(--radius-m);
  background-color: var(--c-accent-dark);
  overflow: hidden;
}

.kiosk-vacation-paused-head {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: var(--sp-1);
  height: 18px;
  font-size: var(--fs-14);
  line-height: 18px;
  color: var(--c-text-high);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;

  // doubled: Vuetify's theme colour of an icon has the same weight
  .v-icon.v-icon {
    flex: none;
    font-size: var(--fs-16);
    color: var(--c-warning-text);
  }
}

.kiosk-vacation-paused-actions {
  flex: 1 1 auto;
  display: flex;
  gap: var(--sp-1);
  min-height: 0;
}

// Under the actions, so the colours win over the reset of `button`.
.kiosk-vacation-paused-actions .kiosk-vacation-paused-action {
  flex: 1 1 0;
  min-width: 0;
  min-height: 44px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  padding: 0;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-m);
  background-color: var(--c-surface-2);
  color: var(--c-text-on-fill);
  font-size: var(--fs-14);
  line-height: 16px;
  white-space: nowrap;
  cursor: pointer;
  touch-action: manipulation;

  .v-icon.v-icon {
    font-size: var(--fs-20);
    color: inherit;
  }

  &:active {
    filter: brightness(1.3);
  }

  // The usual way on: leaving the house again.
  &.kiosk-vacation-paused-action--resume {
    border-color: var(--c-accent);
    background-color: var(--c-accent-fill);
  }
}

// A request runs: pale, and a tap does nothing.
.kiosk-vacation-paused-actions.kiosk-vacation-paused-actions--blocked .kiosk-vacation-paused-action {
  border-color: var(--c-divider);
  background-color: var(--c-surface-1);
  color: var(--c-text-disabled);
  cursor: default;

  &:active {
    filter: none;
  }
}

@keyframes kiosk-vacation-paused-spin {
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: no-preference) {
  .kiosk-vacation-paused-spin {
    animation: kiosk-vacation-paused-spin 1.2s linear infinite;
  }
}
</style>
