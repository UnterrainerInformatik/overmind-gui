<template>
  <div v-if="app && item" class="climate-dialog">
    <v-alert v-if="offline" dense type="error" class="ma-0 mb-3">
      {{ $t('page.kiosk.climate.offline') }}
    </v-alert>
    <v-alert
      v-if="hint"
      dense
      type="warning"
      class="ma-0 mb-3 climate-hint"
    >
      {{ hint }}
    </v-alert>

    <DebouncedOnOffButton
      :item="item"
      :app="app"
      :disabled="offline"
      @error="showCommandFailed"
    ></DebouncedOnOffButton>

    <div class="d-flex align-center justify-center my-4">
      <v-btn
        fab
        small
        class="climate-minus"
        :aria-label="$t('control.temperatureDown')"
        :disabled="offline || !canLower"
        @click="stepTemperature(-1)"
      >
        <v-icon>remove</v-icon>
      </v-btn>
      <div
        class="mx-6 text-center climate-set"
        :class="{ 'climate-pending': pendingTemperature !== null }"
      >
        <span class="text-h4">{{ formatTemperature(shownTemperature) }}&nbsp;°C</span>
        <div class="text-caption">
          {{ pendingTemperature !== null ? $t('page.kiosk.climate.pending') : $t('page.kiosk.climate.setTemperature') }}
        </div>
      </div>
      <v-btn
        fab
        small
        class="climate-plus"
        :aria-label="$t('control.temperatureUp')"
        :disabled="offline || !canRaise"
        @click="stepTemperature(1)"
      >
        <v-icon>add</v-icon>
      </v-btn>
    </div>

    <div class="text-caption mb-1">{{ $t('page.kiosk.climate.mode') }}</div>
    <div class="d-flex climate-choices mb-3">
      <v-btn
        v-for="m in modes"
        :key="'mode-' + m"
        small
        class="flex-grow-1 climate-mode"
        :data-value="m"
        :color="choiceColor(app.state.mode, pendingMode, m)"
        :loading="pendingMode === m"
        :disabled="offline"
        @click="pickMode(m)"
      >
        <v-icon small>{{ overmindUtils.getClimateModeIcon(m) }}</v-icon>
        <span class="ml-1 climate-choice-label">{{ $t('page.kiosk.climate.modes.' + m) }}</span>
      </v-btn>
    </div>

    <div class="text-caption mb-1">{{ $t('page.kiosk.climate.fan') }}</div>
    <div class="d-flex climate-choices mb-3">
      <v-btn
        v-for="f in fans"
        :key="'fan-' + f"
        small
        class="flex-grow-1 climate-fan"
        :data-value="f"
        :color="choiceColor(app.state.fan, pendingFan, f)"
        :loading="pendingFan === f"
        :disabled="offline"
        @click="pickFan(f)"
      >
        {{ $t('page.kiosk.climate.fans.' + f) }}
      </v-btn>
    </div>

    <div :key="'swing-' + swingRenderKey" class="d-flex climate-swings mb-3">
      <v-switch
        v-for="d in swingDirections"
        :key="'swing-' + d"
        dense
        hide-details
        inset
        color="var(--c-neutral)"
        class="ma-0 pa-0 climate-swing"
        :class="'climate-swing-' + d"
        :label="$t('page.kiosk.climate.' + d)"
        :input-value="shownSwing(d)"
        :loading="pendingSwing(d) !== null ? 'var(--c-accent)' : false"
        :disabled="offline"
        @change="pickSwing(d, $event)"
      ></v-switch>
    </div>

    <v-row class="ma-0 pa-0">
      <v-col class="ma-0 mr-1 pa-0">
        <v-text-field
          readonly
          dense
          outlined
          hide-details="true"
          class="ma-0 my-2 pa-0"
          :label="$t('page.kiosk.climate.roomTemperature')"
          :value="formatTemperature(app.state.roomTemperature) + ' °C'"
        ></v-text-field>
      </v-col>
      <v-col class="ma-0 pa-0">
        <v-text-field
          readonly
          dense
          outlined
          hide-details="true"
          class="ma-0 my-2 pa-0"
          :label="$t('page.kiosk.climate.humidity')"
          :value="formatHumidity(app.state.humidity)"
        ></v-text-field>
      </v-col>
    </v-row>
    <v-chip
      v-if="compressorRunning"
      small
      color="var(--c-neutral)"
      class="mt-2 climate-compressor"
    >
      <v-icon small left>settings</v-icon>
      {{ $t('page.kiosk.climate.compressorRunning') }}
    </v-chip>
  </div>
</template>

<script lang="js">
import DebouncedOnOffButton from '@/components/input/DebouncedOnOffButton.vue'
import { SseClient } from '@/utils/sseClient'
import { singleton as overmindUtils, setPathValue } from '@/utils/overmindUtils'
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'

const MIN_TEMPERATURE = 10
const MAX_TEMPERATURE = 32
const STEP = 0.5
const SEND_DEBOUNCE_MS = 800
// No echo by then: give up on the requested value and show the reported one.
const CONFIRM_TIMEOUT_MS = 10000
// A mode change takes up to about 7 s to come back.
const CHOICE_CONFIRM_TIMEOUT_MS = 15000
const HINT_MS = 6000

export default {
  name: 'FloorplanClimateDialog',

  props: {
    item: {},
    app: {}
  },

  components: {
    DebouncedOnOffButton
  },

  data: () => ({
    overmindUtils,
    sub: null,
    unwatchSub: null,
    modes: ['heat', 'cool', 'auto', 'fan', 'dry'],
    fans: ['auto', 'quiet', '1', '2', '3', '4', '5'],
    pendingTemperature: null,
    sendTimer: null,
    temperatureConfirmTimer: null,
    pendingMode: null,
    modeConfirmTimer: null,
    pendingFan: null,
    fanConfirmTimer: null,
    swingDirections: ['swingV', 'swingH'],
    pendingSwingV: null,
    swingVConfirmTimer: null,
    pendingSwingH: null,
    swingHConfirmTimer: null,
    // Bumped to redraw the switches when a click fell back before a render showed the requested value.
    swingRenderKey: 0,
    hint: null,
    hintTimer: null
  }),

  computed: {
    offline () {
      return !this.app || this.app.onOffState === 'error' || !this.app.state || this.app.state.online === false
    },
    reportedTemperature () {
      const v = this.app && this.app.state ? Number.parseFloat(this.app.state.setTemperature) : NaN
      return Number.isFinite(v) ? v : null
    },
    shownTemperature () {
      return this.pendingTemperature !== null ? this.pendingTemperature : this.reportedTemperature
    },
    canLower () {
      return this.shownTemperature !== null && this.shownTemperature > MIN_TEMPERATURE
    },
    canRaise () {
      return this.shownTemperature !== null && this.shownTemperature < MAX_TEMPERATURE
    },
    compressorRunning () {
      return !!this.app && !!this.app.state && Number(this.app.state.compressorFrequency) > 0
    }
  },

  watch: {
    'app.state.setTemperature' (v) {
      if (this.pendingTemperature !== null && this.sendTimer === null && Number.parseFloat(v) === this.pendingTemperature) {
        this.pendingTemperature = null
        this.clearTimer('temperatureConfirmTimer')
      }
    },
    'app.state.mode' (v) {
      if (this.pendingMode !== null && v === this.pendingMode) {
        this.pendingMode = null
        this.clearTimer('modeConfirmTimer')
      }
    },
    'app.state.fan' (v) {
      if (this.pendingFan !== null && String(v) === this.pendingFan) {
        this.pendingFan = null
        this.clearTimer('fanConfirmTimer')
      }
    },
    'app.state.swingV' (v) {
      if (this.pendingSwingV !== null && String(v) === this.pendingSwingV) {
        this.pendingSwingV = null
        this.clearTimer('swingVConfirmTimer')
      }
    },
    'app.state.swingH' (v) {
      if (this.pendingSwingH !== null && String(v) === this.pendingSwingH) {
        this.pendingSwingH = null
        this.clearTimer('swingHConfirmTimer')
      }
    }
  },

  methods: {
    formatTemperature (v) {
      return overmindUtils.formatClimateTemperature(v, this.$i18n.locale)
    },
    formatHumidity (v) {
      const n = Number.parseFloat(v)
      if (v === undefined || v === null || !Number.isFinite(n)) {
        return '–'
      }
      return Math.round(n) + ' %'
    },
    choiceColor (reported, pending, value) {
      if (pending === value) {
        return 'var(--c-accent-fill)' // pending: the darker accent
      }
      if (pending === null && reported !== undefined && reported !== null && String(reported) === value) {
        return 'var(--c-neutral)' // reported
      }
      return ''
    },
    clearTimer (name) {
      if (this[name] !== null) {
        clearTimeout(this[name])
        this[name] = null
      }
    },
    showCommandFailed (e) {
      // A call cancelled by the connection recovery is not a refused command:
      // the recovery's own note asks to tap again.
      if (e && e.cancelled) {
        return
      }
      this.showHint('commandFailed')
    },
    showHint (key) {
      this.hint = this.$t('page.kiosk.climate.' + key)
      this.clearTimer('hintTimer')
      this.hintTimer = setTimeout(() => {
        this.hint = null
        this.hintTimer = null
      }, HINT_MS)
    },
    stepTemperature (direction) {
      const base = this.shownTemperature
      if (base === null) {
        return
      }
      // Snap to the 0.5 grid, then keep within the unit's range.
      const next = Math.min(MAX_TEMPERATURE, Math.max(MIN_TEMPERATURE, Math.round((base + direction * STEP) / STEP) * STEP))
      this.pendingTemperature = next
      this.clearTimer('temperatureConfirmTimer')
      this.clearTimer('sendTimer')
      this.sendTimer = setTimeout(() => this.sendTemperature(), SEND_DEBOUNCE_MS)
    },
    async sendTemperature () {
      this.sendTimer = null
      const value = this.pendingTemperature
      if (value === null) {
        return
      }
      if (value === this.reportedTemperature) {
        // Back where the device already is: nothing to send.
        this.pendingTemperature = null
        return
      }
      this.temperatureConfirmTimer = setTimeout(() => {
        this.temperatureConfirmTimer = null
        if (this.pendingTemperature === value) {
          this.pendingTemperature = null
          this.showHint('notConfirmed')
        }
      }, CONFIRM_TIMEOUT_MS)
      try {
        await appliancesService.climateTemperature(this.app.id, value)
      } catch (e) {
        if (this.pendingTemperature === value) {
          this.pendingTemperature = null
          this.clearTimer('temperatureConfirmTimer')
        }
        this.showCommandFailed(e)
      }
    },
    async pickMode (mode) {
      await this.pickChoice(mode, 'pendingMode', 'modeConfirmTimer', this.app.state.mode, (v) => appliancesService.climateMode(this.app.id, v))
    },
    async pickFan (fan) {
      await this.pickChoice(fan, 'pendingFan', 'fanConfirmTimer', this.app.state.fan, (v) => appliancesService.climateFan(this.app.id, v))
    },
    pendingSwing (direction) {
      return direction === 'swingV' ? this.pendingSwingV : this.pendingSwingH
    },
    shownSwing (direction) {
      const pending = this.pendingSwing(direction)
      if (pending !== null) {
        return pending === 'true'
      }
      // Not reported yet counts as off.
      return !!this.app.state && this.app.state[direction] === true
    },
    async pickSwingV (on) {
      await this.pickChoice(String(on), 'pendingSwingV', 'swingVConfirmTimer', this.app.state.swingV, (v) => appliancesService.climateSwingV(this.app.id, v === 'true'))
    },
    async pickSwingH (on) {
      await this.pickChoice(String(on), 'pendingSwingH', 'swingHConfirmTimer', this.app.state.swingH, (v) => appliancesService.climateSwingH(this.app.id, v === 'true'))
    },
    async pickSwing (direction, on) {
      const wanted = !!on
      if (direction === 'swingV') {
        await this.pickSwingV(wanted)
      } else {
        await this.pickSwingH(wanted)
      }
      if (this.shownSwing(direction) !== wanted) {
        // The switch flipped itself on click; make it show the reported value again.
        this.swingRenderKey++
      }
    },
    async pickChoice (value, pendingField, timerField, reported, send) {
      if (reported !== undefined && reported !== null && String(reported) === value && this[pendingField] === null) {
        return
      }
      this[pendingField] = value
      this.clearTimer(timerField)
      this[timerField] = setTimeout(() => {
        this[timerField] = null
        if (this[pendingField] === value) {
          this[pendingField] = null
          this.showHint('notConfirmed')
        }
      }, CHOICE_CONFIRM_TIMEOUT_MS)
      try {
        await send(value)
      } catch (e) {
        if (this[pendingField] === value) {
          this[pendingField] = null
          this.clearTimer(timerField)
        }
        this.showCommandFailed(e)
      }
    },
    applySubValues () {
      if (!this.sub || !this.sub.values || !this.app) {
        return
      }
      if (!this.app.state) {
        this.$set(this.app, 'state', {})
      }
      const prefix = `${this.app.id}:`
      for (const key of Object.keys(this.sub.values)) {
        if (!key.startsWith(prefix)) {
          continue
        }
        const v = this.sub.values[key]
        if (v === undefined) {
          continue
        }
        const path = key.slice(prefix.length)
        setPathValue(this.app.state, path, v)
      }
    }
  },

  mounted () {
    if (!this.app || !this.app.id) {
      return
    }
    // No minValueDelta: it would swallow 0.5 °C set-point steps.
    this.sub = SseClient.getInstance().subscribe({
      minInterval: 300,
      selection: { perAppliance: [{ applianceId: this.app.id, paths: ['**'] }] }
    })
    this.unwatchSub = this.$watch(() => this.sub && this.sub.ts, () => this.applySubValues())
  },

  beforeDestroy () {
    for (const t of ['sendTimer', 'temperatureConfirmTimer', 'modeConfirmTimer', 'fanConfirmTimer', 'swingVConfirmTimer', 'swingHConfirmTimer', 'hintTimer']) {
      this.clearTimer(t)
    }
    if (this.unwatchSub) {
      this.unwatchSub()
      this.unwatchSub = null
    }
    if (this.sub) {
      this.sub.close()
      this.sub = null
    }
  }
}
</script>

<style lang="scss">
.climate-choices {
  gap: 4px;
}

.climate-choices .v-btn {
  min-width: 0 !important;
  padding: 0 4px !important;
}

.climate-pending {
  opacity: 0.6;
  font-style: italic;
}

.climate-swings {
  gap: 4px 16px;
}

.climate-swing {
  flex: 1 1 0;
}

@media (max-width: 420px) {
  .climate-choice-label {
    display: none;
  }

  .climate-swings {
    flex-direction: column;
  }
}
</style>
