<template>
  <div v-if="app && item">
    <v-btn
      @click="toggle()"
      block
      height="42"
      :color="(isOn ? 'on ' : 'off ') + ' darken-1'"
      :disabled="commandPending || disabled"
      :aria-label="$t('control.power')"
      :aria-pressed="isOn ? 'true' : 'false'"
    >
      <v-icon>power_settings_new</v-icon>
    </v-btn>
  </div>
</template>

<script lang="js">
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'

export default {
  name: 'DebouncedOnOffButton',

  props: {
    item: {},
    app: {},
    disabled: { default: false }
  },

  data: () => ({
    commandPending: false,
    pendingTimer: null
  }),

  computed: {
    isClimate () {
      return this.app && this.app.type === 'CLIMATE'
    },
    isOn () {
      if (!this.app || !this.app.state) {
        return false
      }
      if (this.isClimate) {
        return this.app.state.power === true
      }
      return !!this.app.state.relays && !!this.app.state.relays[0] && this.app.state.relays[0].state === 'ON'
    }
  },

  watch: {
    'app.state.relays': {
      handler () {
        this.clearPending()
      },
      deep: true
    },
    'app.state.power' () {
      this.clearPending()
    }
  },

  methods: {
    clearPending () {
      this.commandPending = false
      if (this.pendingTimer) {
        clearTimeout(this.pendingTimer)
        this.pendingTimer = null
      }
    },
    async toggle () {
      const actorPath = this.getActorPathOf(this.app, this.item.index)
      let st = this.app.onOffState
      if (Array.isArray(st)) {
        st = st[this.item.index]
      }
      if (this.isClimate) {
        // The plan recomputes onOffState only on its own updates; the
        // reported power is always current.
        st = this.isOn ? 'on' : 'off'
        // A climate unit may never echo (e.g. command lost): unlock again.
        this.pendingTimer = setTimeout(() => this.clearPending(), 10000)
      }
      this.commandPending = true
      try {
        if (st === 'on') {
          await appliancesService.turnOff(this.app.id, actorPath)
        }
        if (st === 'off') {
          await appliancesService.turnOn(this.app.id, actorPath)
        }
      } catch (e) {
        this.clearPending()
        this.$emit('error', e)
      }
    },
    getActorPathOf (app, index) {
      switch (app.type) {
        case 'PLUG':
        case 'RELAY':
          return 'relay'
        case 'DIMMER':
        case 'BULB_RGB':
          return 'light'
        case 'RELAY_DUAL':
          return 'relay' + (index + 1)
        case 'CLIMATE':
          return 'climate'
      }
    }
  },

  beforeDestroy () {
    this.clearPending()
  }
}
</script>

<style lang="scss">
@import '../index.scss';

.middle {
  font-size: var(--fs-14);
  font-weight: normal;
  line-height: 20px;
}
.small {
  font-size: var(--fs-12);
  font-weight: normal;
  line-height: 10px;
}
.bold {
  font-weight: bold;
}
</style>
