<template>
  <div v-if="app && item" class="heat-pump-dialog">
    <v-alert v-if="brake" dense type="error" class="ma-0 mb-3 heat-pump-brake">
      <div class="font-weight-bold">{{ $t('page.kiosk.heatPump.brakeTitle') }}</div>
      <div>{{ brakeText }}</div>
      <div v-if="app.state.writeBrake.reason" class="text-caption">{{ app.state.writeBrake.reason }}</div>
      <v-btn
        small
        class="mt-2 heat-pump-release"
        :loading="releasing"
        @click="askRelease"
      >
        <v-icon small left>lock_open</v-icon>
        {{ $t('page.kiosk.heatPump.release') }}
      </v-btn>
    </v-alert>
    <v-alert v-if="alarm === 'stale'" dense type="error" class="ma-0 mb-3 heat-pump-offline">
      {{ $t('page.kiosk.heatPump.offline') }}
    </v-alert>
    <v-alert v-if="alarm === 'bridge'" dense type="warning" class="ma-0 mb-3 heat-pump-bridge">
      {{ $t('page.kiosk.heatPump.bridgeFailed') }}
    </v-alert>
    <v-alert v-if="app.state && app.state.manualOperation === true" dense type="warning" class="ma-0 mb-3 heat-pump-manual">
      {{ $t('page.kiosk.heatPump.manualOperation') }}
    </v-alert>
    <v-alert v-if="hint" dense type="warning" class="ma-0 mb-3 heat-pump-hint">
      {{ hint }}
    </v-alert>

    <div class="text-caption mb-1">{{ $t('page.kiosk.heatPump.operatingProgram') }}</div>
    <div class="d-flex heat-pump-choices mb-3">
      <v-btn
        v-for="p in operatingPrograms"
        :key="'op-' + p"
        small
        class="flex-grow-1 heat-pump-operating"
        :data-value="p"
        :color="choiceColor('operatingProgram', p)"
        :loading="pending.operatingProgram === p"
        :disabled="controlsDisabled"
        @click="pick('operatingProgram', p)"
      >
        {{ $t('page.kiosk.heatPump.operatingPrograms.' + p) }}
      </v-btn>
    </div>

    <div v-if="hasRoomSetTemperature" class="heat-pump-room">
      <div class="text-caption">{{ $t('page.kiosk.heatPump.roomTemperature') }}</div>
      <div class="d-flex align-center justify-center mb-3">
        <v-btn
          fab
          small
          class="heat-pump-room-minus"
          :aria-label="$t('control.temperatureDown')"
          :disabled="controlsDisabled || !canStep('roomTemperature', -1)"
          @click="step('roomTemperature', -1)"
        >
          <v-icon>remove</v-icon>
        </v-btn>
        <div
          class="mx-6 text-center heat-pump-room-set"
          :class="{ 'heat-pump-pending': pending.roomTemperature !== null }"
        >
          <span class="text-h4">{{ formatTemperature(shown('roomTemperature')) }}&nbsp;°C</span>
          <div class="text-caption">
            {{ pending.roomTemperature !== null
              ? $t('page.kiosk.heatPump.pending')
              : $t('page.kiosk.heatPump.roomCurrent', { value: formatTemperature(app.state.tempInsideCurrent) }) }}
          </div>
        </div>
        <v-btn
          fab
          small
          class="heat-pump-room-plus"
          :aria-label="$t('control.temperatureUp')"
          :disabled="controlsDisabled || !canStep('roomTemperature', 1)"
          @click="step('roomTemperature', 1)"
        >
          <v-icon>add</v-icon>
        </v-btn>
      </div>
    </div>

    <div class="text-caption mb-1">{{ $t('page.kiosk.heatPump.ventilationProgram') }}</div>
    <div class="d-flex heat-pump-choices mb-3">
      <v-btn
        v-for="p in ventilationPrograms"
        :key="'vp-' + p"
        small
        class="flex-grow-1 heat-pump-ventilation"
        :data-value="p"
        :color="choiceColor('ventilationProgram', p)"
        :loading="pending.ventilationProgram === p"
        :disabled="controlsDisabled"
        @click="pick('ventilationProgram', p)"
      >
        {{ $t('page.kiosk.heatPump.ventilationPrograms.' + p) }}
      </v-btn>
    </div>

    <div class="text-caption">{{ $t('page.kiosk.heatPump.ventilationTemperature') }}</div>
    <div class="d-flex align-center justify-center mb-3">
      <v-btn
        fab
        x-small
        class="heat-pump-vent-minus"
        :aria-label="$t('control.ventilationTemperatureDown')"
        :disabled="controlsDisabled || !canStep('ventilationTemperature', -1)"
        @click="step('ventilationTemperature', -1)"
      >
        <v-icon>remove</v-icon>
      </v-btn>
      <div
        class="mx-6 text-center heat-pump-vent-set"
        :class="{ 'heat-pump-pending': pending.ventilationTemperature !== null }"
      >
        <span class="text-h5">{{ formatWhole(shown('ventilationTemperature')) }}&nbsp;°C</span>
        <div v-if="pending.ventilationTemperature !== null" class="text-caption">{{ $t('page.kiosk.heatPump.pending') }}</div>
      </div>
      <v-btn
        fab
        x-small
        class="heat-pump-vent-plus"
        :aria-label="$t('control.ventilationTemperatureUp')"
        :disabled="controlsDisabled || !canStep('ventilationTemperature', 1)"
        @click="step('ventilationTemperature', 1)"
      >
        <v-icon>add</v-icon>
      </v-btn>
    </div>

    <v-btn
      block
      small
      class="mb-3 heat-pump-hot-water"
      :color="shown('hotWaterOnce') === true ? 'var(--c-neutral)' : ''"
      :loading="pending.hotWaterOnce !== null"
      :disabled="controlsDisabled"
      @click="pick('hotWaterOnce', shown('hotWaterOnce') !== true)"
    >
      <v-icon small left>water_drop</v-icon>
      {{ shown('hotWaterOnce') === true ? $t('page.kiosk.heatPump.hotWaterOnceStop') : $t('page.kiosk.heatPump.hotWaterOnceStart') }}
    </v-btn>

    <div class="heat-pump-info">
      <div>
        <span class="text-caption">{{ $t('page.kiosk.heatPump.ventilationEffective') }}</span>
        {{ effectiveText }}
      </div>
      <div>
        <span class="text-caption">{{ $t('page.kiosk.heatPump.compressor') }}</span>
        {{ compressorText }}
      </div>
      <div>
        <span class="text-caption">{{ $t('page.kiosk.heatPump.hotWaterTemperature') }}</span>
        {{ formatTemperature(app.state.tempWarmWaterCurrent) }}&nbsp;°C
        <span v-if="app.state.hotWaterOnce === true">· {{ $t('page.kiosk.heatPump.hotWaterOnceActive') }}</span>
      </div>
      <div class="heat-pump-bridge-info">
        <span class="text-caption">{{ $t('page.kiosk.heatPump.bridge') }}</span>
        {{ bridgeText }}
      </div>
      <!-- Diagnostics only: folded away and dimmed. -->
      <div class="heat-pump-diagnostics">
        <a class="text-caption heat-pump-last-toggle" @click="showLastResult = !showLastResult">
          {{ $t('page.kiosk.heatPump.lastCommand') }}
          <v-icon x-small>{{ showLastResult ? 'expand_less' : 'expand_more' }}</v-icon>
        </a>
        <div v-if="showLastResult" class="text-caption heat-pump-last-result">{{ lastResultText }}</div>
      </div>
    </div>

    <ConfirmDialog
      ref="confirm"
      :confirmText="$t('page.kiosk.heatPump.release')"
      :cancelText="$t('page.kiosk.heatPump.cancel')"
    ></ConfirmDialog>
  </div>
</template>

<script lang="js">
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { SseClient } from '@/utils/sseClient'
import { singleton as overmindUtils, setPathValue } from '@/utils/overmindUtils'
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'
import {
  OPERATING_PROGRAMS,
  VENTILATION_PROGRAMS,
  ROOM_TEMPERATURE_MIN,
  ROOM_TEMPERATURE_MAX,
  VENTILATION_TEMPERATURE_MIN,
  VENTILATION_TEMPERATURE_MAX,
  brakeEngaged,
  heatPumpAlarm,
  numberOrNull,
  reportedValue,
  stateShows,
  stepTemperature,
  controlOfSetting
} from '@/utils/heatPump'

const CONTROLS = ['operatingProgram', 'ventilationProgram', 'roomTemperature', 'ventilationTemperature', 'hotWaterOnce']
const RANGES = {
  roomTemperature: [ROOM_TEMPERATURE_MIN, ROOM_TEMPERATURE_MAX],
  ventilationTemperature: [VENTILATION_TEMPERATURE_MIN, VENTILATION_TEMPERATURE_MAX]
}
// A stepper sends 1 s after the last tap.
const SEND_DEBOUNCE_MS = 1000
// The bridge confirms after about 60 s; then show the reported value again.
const CONFIRM_TIMEOUT_MS = 90000
const HINT_MS = 8000

function resultKey (r) {
  return r && typeof r === 'object' ? `${r.id}|${r.stage}` : ''
}

function emptyPending () {
  const p = {}
  for (const c of CONTROLS) {
    p[c] = null
  }
  return p
}

export default {
  name: 'FloorplanHeatPumpDialog',

  props: {
    item: {},
    app: {}
  },

  components: {
    ConfirmDialog
  },

  data: () => ({
    sub: null,
    unwatchSub: null,
    operatingPrograms: OPERATING_PROGRAMS,
    ventilationPrograms: VENTILATION_PROGRAMS,
    pending: emptyPending(),
    sendTimers: {},
    confirmTimers: {},
    releasing: false,
    releaseTimer: null,
    hint: null,
    hintTimer: null,
    now: Date.now(),
    clockTimer: null,
    // Only results that arrive while the dialog is open raise a hint.
    lastResultKey: '',
    showLastResult: false
  }),

  computed: {
    alarm () {
      // `now` keeps the stale check moving while no update comes in.
      return heatPumpAlarm(this.app, this.now)
    },
    brake () {
      return brakeEngaged(this.app && this.app.state)
    },
    controlsDisabled () {
      return this.brake || this.alarm === 'stale'
    },
    hasRoomSetTemperature () {
      return numberOrNull(this.app && this.app.state ? this.app.state.tempInsideTargetNormal : undefined) !== null
    },
    brakeText () {
      const b = this.app.state.writeBrake
      return this.$t('page.kiosk.heatPump.brakeText', {
        since: this.formatTime(b.since || b.ts),
        setting: this.settingName(b.set)
      })
    },
    effectiveText () {
      const s = this.app.state
      const parts = [this.labelOr('ventilationEffectivePrograms', s.ventilationProgramEffective)]
      const level = numberOrNull(s.ventilationLevel)
      parts.push(this.$t('page.kiosk.heatPump.level', { value: level === null ? '–' : level }))
      const flow = numberOrNull(s.supplyAirFlow)
      parts.push((flow === null ? '–' : Math.round(flow)) + ' m³/h')
      return parts.join(' · ')
    },
    compressorText () {
      const on = this.app.state.compressorOn
      if (typeof on !== 'boolean') {
        return '–'
      }
      return on ? this.$t('page.kiosk.heatPump.compressorOn') : this.$t('page.kiosk.heatPump.compressorOff')
    },
    bridgeText () {
      const s = this.app.state
      const ok = s.bridgeOk === true
        ? this.$t('page.kiosk.heatPump.bridgeOk')
        : s.bridgeOk === false ? this.$t('page.kiosk.heatPump.bridgeNotOk') : '–'
      return s.bridgeTs ? `${ok} (${this.formatTime(s.bridgeTs)})` : ok
    },
    lastResultText () {
      const r = this.app.state.lastCommandResult
      if (!r || typeof r !== 'object') {
        return '–'
      }
      const parts = []
      if (r.set) {
        parts.push(this.settingName(r.set))
      }
      parts.push(this.labelOr('stages', r.stage))
      if (r.stage !== 'superseded' && r.stage !== 'released' && typeof r.ok === 'boolean') {
        parts.push(r.ok ? this.$t('page.kiosk.heatPump.ok') : this.$t('page.kiosk.heatPump.notOk'))
      }
      if (r.reason) {
        parts.push(r.reason)
      }
      if (r.ts) {
        parts.push(this.formatTime(r.ts))
      }
      return parts.join(' · ')
    }
  },

  watch: {
    'app.state': {
      deep: true,
      handler (state) {
        for (const c of CONTROLS) {
          if (this.pending[c] !== null && !this.sendTimers[c] && stateShows(c, state, this.pending[c])) {
            this.pending[c] = null
            this.clearTimer(this.confirmTimers, c)
          }
        }
        if (this.releasing && !brakeEngaged(state)) {
          this.endRelease()
        }
      }
    },
    // Deep, and compared by id and stage: the transport may change single
    // fields of the same object.
    'app.state.lastCommandResult': {
      deep: true,
      handler (r) {
        const key = resultKey(r)
        if (key === this.lastResultKey) {
          return
        }
        this.lastResultKey = key
        this.onCommandResult(r)
      }
    }
  },

  methods: {
    onCommandResult (r) {
      if (!r || typeof r !== 'object') {
        return
      }
      const refused = r.stage === 'rejected' || (r.ok === false && (r.stage === 'written' || r.stage === 'confirmed'))
      if (!refused) {
        return
      }
      const c = controlOfSetting(r.set)
      if (c && this.pending[c] !== null && !this.sendTimers[c]) {
        this.pending[c] = null
        this.clearTimer(this.confirmTimers, c)
      }
      if (r.stage === 'confirmed') {
        this.showHint(this.$t('page.kiosk.heatPump.notKept'))
      } else {
        this.showHint(this.$t('page.kiosk.heatPump.refused', { reason: r.reason || this.labelOr('stages', r.stage) }))
      }
    },
    formatTemperature (v) {
      return overmindUtils.formatClimateTemperature(v, this.$i18n.locale)
    },
    formatWhole (v) {
      const n = numberOrNull(v)
      return n === null ? '–' : String(Math.round(n))
    },
    formatTime (iso) {
      const d = iso ? new Date(iso) : null
      if (!d || isNaN(d.getTime())) {
        return '–'
      }
      const time = d.toLocaleTimeString(this.$i18n.locale, { hour: '2-digit', minute: '2-digit' })
      if (d.toDateString() === new Date(this.now).toDateString()) {
        return time
      }
      return d.toLocaleDateString(this.$i18n.locale, { day: '2-digit', month: '2-digit' }) + ' ' + time
    },
    // A known value by its label, an unknown one as it is, a missing one as "–".
    labelOr (group, value) {
      if (value === undefined || value === null || value === '') {
        return '–'
      }
      const key = `page.kiosk.heatPump.${group}.${value}`
      return this.$te(key) ? this.$t(key) : String(value)
    },
    settingName (set) {
      return this.labelOr('settings', set)
    },
    clearTimer (timers, key) {
      if (timers[key]) {
        clearTimeout(timers[key])
        this.$delete(timers, key)
      }
    },
    showHint (text) {
      this.hint = text
      if (this.hintTimer !== null) {
        clearTimeout(this.hintTimer)
      }
      this.hintTimer = setTimeout(() => {
        this.hint = null
        this.hintTimer = null
      }, HINT_MS)
    },
    showCommandFailed (e) {
      // A call cancelled by the connection recovery is not a refused command:
      // the recovery's own note asks to tap again.
      if (e && e.cancelled) {
        return
      }
      this.showHint(this.$t('page.kiosk.heatPump.commandFailed'))
    },
    reported (control) {
      return reportedValue(control, this.app && this.app.state)
    },
    shown (control) {
      return this.pending[control] !== null ? this.pending[control] : this.reported(control)
    },
    choiceColor (control, value) {
      if (this.pending[control] === value) {
        return 'var(--c-accent-fill)' // pending: the darker accent
      }
      if (this.pending[control] === null && this.reported(control) === value) {
        return 'var(--c-neutral)' // reported
      }
      return ''
    },
    canStep (control, direction) {
      const [min, max] = RANGES[control]
      const current = numberOrNull(this.shown(control))
      if (current === null) {
        return false
      }
      return direction > 0 ? current < max : current > min
    },
    step (control, direction) {
      const [min, max] = RANGES[control]
      const next = stepTemperature(numberOrNull(this.shown(control)), direction, min, max)
      if (next === null) {
        return
      }
      this.pending[control] = next
      this.clearTimer(this.confirmTimers, control)
      this.clearTimer(this.sendTimers, control)
      this.$set(this.sendTimers, control, setTimeout(() => {
        this.$delete(this.sendTimers, control)
        if (this.pending[control] === null) {
          return
        }
        if (this.pending[control] === this.reported(control)) {
          // Back where the heat pump already is: nothing to send.
          this.pending[control] = null
          return
        }
        this.send(control, this.pending[control])
      }, SEND_DEBOUNCE_MS))
    },
    async pick (control, value) {
      if (this.pending[control] === null && this.reported(control) === value) {
        return
      }
      this.pending[control] = value
      await this.send(control, value)
    },
    async send (control, value) {
      this.clearTimer(this.confirmTimers, control)
      this.$set(this.confirmTimers, control, setTimeout(() => {
        this.$delete(this.confirmTimers, control)
        if (this.pending[control] === value) {
          this.pending[control] = null
          this.showHint(this.$t('page.kiosk.heatPump.notConfirmed'))
        }
      }, CONFIRM_TIMEOUT_MS))
      try {
        await appliancesService.heatPumpCommand(this.app.id, control, [value])
      } catch (e) {
        if (this.pending[control] === value) {
          this.pending[control] = null
          this.clearTimer(this.confirmTimers, control)
        }
        this.showCommandFailed(e)
      }
    },
    askRelease () {
      this.$refs.confirm.open(this.$t('page.kiosk.heatPump.releaseConfirm'), () => this.release())
    },
    async release () {
      this.releasing = true
      if (this.releaseTimer !== null) {
        clearTimeout(this.releaseTimer)
      }
      this.releaseTimer = setTimeout(() => {
        this.releaseTimer = null
        if (this.releasing) {
          this.releasing = false
          this.showHint(this.$t('page.kiosk.heatPump.notConfirmed'))
        }
      }, CONFIRM_TIMEOUT_MS)
      try {
        await appliancesService.heatPumpCommand(this.app.id, 'releaseBrake', [])
      } catch (e) {
        this.endRelease()
        this.showCommandFailed(e)
      }
    },
    endRelease () {
      this.releasing = false
      if (this.releaseTimer !== null) {
        clearTimeout(this.releaseTimer)
        this.releaseTimer = null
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
        setPathValue(this.app.state, key.slice(prefix.length), v)
      }
    }
  },

  mounted () {
    this.clockTimer = setInterval(() => { this.now = Date.now() }, 15000)
    this.lastResultKey = resultKey(this.app && this.app.state ? this.app.state.lastCommandResult : null)
    if (!this.app || !this.app.id) {
      return
    }
    this.sub = SseClient.getInstance().subscribe({
      minInterval: 300,
      selection: { perAppliance: [{ applianceId: this.app.id, paths: ['**'] }] }
    })
    this.unwatchSub = this.$watch(() => this.sub && this.sub.ts, () => this.applySubValues())
  },

  beforeDestroy () {
    for (const timers of [this.sendTimers, this.confirmTimers]) {
      for (const key of Object.keys(timers)) {
        clearTimeout(timers[key])
      }
    }
    for (const t of [this.releaseTimer, this.hintTimer]) {
      if (t !== null) {
        clearTimeout(t)
      }
    }
    clearInterval(this.clockTimer)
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
.heat-pump-choices {
  gap: 4px;
}

.heat-pump-choices .v-btn {
  min-width: 0 !important;
  padding: 0 4px !important;
}

.heat-pump-pending {
  opacity: 0.6;
  font-style: italic;
}

.heat-pump-info {
  line-height: 1.6;
}

.heat-pump-info .text-caption {
  display: inline-block;
  min-width: 9em;
}

.heat-pump-diagnostics {
  opacity: 0.5;
}

.heat-pump-diagnostics .heat-pump-last-toggle {
  color: inherit !important;
  cursor: pointer;
}

.heat-pump-info .heat-pump-diagnostics .text-caption {
  min-width: 0;
}
</style>
