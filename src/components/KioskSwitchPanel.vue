<template>
  <KioskPanel
    :isEnabled="calculateEnabled"
    pa="1"
    :compact="compact"
    :class="{ 'kiosk-switch-panel--pulse': pulse }"
    @click="onTap"
    :borderColorRaw="pulse ? 'var(--c-error-text)' : active && item.colorActive ? item.colorActive : null"
    :bgColorRaw="pulse ? 'var(--c-error)' : active && item.colorActiveBg ? item.colorActiveBg : null"
  >
    <template v-slot:title="state">
      <KioskStateAvatar
        :on="!!state.enabled"
        :color="pulse ? 'var(--c-error-dark)' : item.colorActive || null"
        :size="compact ? 32 : 38"
      >
        <!-- the thing it switches; the power symbol where none is given (change `refine-kiosk-audio-and-chrome`, D10) -->
        <v-icon>{{ item.icon || 'power_settings_new' }}</v-icon>
      </KioskStateAvatar>
    </template>
    <template>
      <span v-html="item.description"></span>
    </template>
  </KioskPanel>
</template>

<style lang="scss">
@import 'index.scss';
</style>

<script lang="js">
import KioskPanel from '@/components/KioskPanel.vue'
import KioskStateAvatar from '@/components/KioskStateAvatar.vue'
import { singleton as eventsService } from '@/utils/webservices/eventsService'

export default {
  name: 'KioskSwitchPanel',

  props: {
    item: {},
    // the overview's low tile (openspec change `kiosk-overview-room-for-audio-bar`)
    compact: { type: Boolean, default: false },
    // red like the pulsing "Weg" button; the animation is in styles/_kiosk.scss
    // (change `kiosk-intrusion-alarm-vacation-and-pin`, D2)
    pulse: { type: Boolean, default: false }
  },

  components: {
    KioskPanel,
    KioskStateAvatar
  },

  data: () => ({
    active: false
  }),

  computed: {
  },

  watch: {
  },

  methods: {
    async calculateEnabled () {
      if (typeof this.item.isEnabled !== 'function') {
        this.active = false
        return false
      }
      try {
        this.active = !!(await this.item.isEnabled())
      } catch (e) {
        console.error('KioskSwitchPanel: enabled check failed', this.item.applianceId, e)
        this.active = false
      }
      return this.active
    },

    // `item.intercept()`: true when the tap is dealt with and nothing is sent
    // (change `kiosk-intrusion-alarm-vacation-and-pin`, D2)
    onTap () {
      if (this.item.intercept && this.item.intercept()) {
        return
      }
      return this.triggerEvent(this.item.applianceId, this.item.sensorPath, this.item.eventPath)
    },

    async triggerEvent (id, sensorPath, eventPath) {
      console.log('triggerEvent')
      return eventsService.trigger(() => {
        return {
          applianceId: id,
          sensorPath: sensorPath,
          eventPath: eventPath
        }
      })
    }
  }
}
</script>

<style lang="scss">
@import 'index.scss';
</style>
