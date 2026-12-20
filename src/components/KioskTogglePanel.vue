<template>
  <KioskPanel
    :isEnabled="getActive"
    :compact="compact"
    @click="toggle()"
    :class="['noFocus', { 'kiosk-toggle-panel--low': compact }]"
  >
    <template v-slot:title="state">
      <v-avatar
        :color="
          (state.enabled ? 'on ' : 'off ') +
          ' darken-1'
        "
        :size="compact ? 32 : 42"
      >
        <v-icon v-if="state.enabled">toggle_on</v-icon>
        <v-icon v-if="!state.enabled">toggle_off</v-icon>
      </v-avatar>
    </template>
    <template>
      <span class="text-body-1">
        {{ text }}
      </span>
    </template>
  </KioskPanel>
</template>

<style lang="scss">
@import 'index.scss';

.v-card.kiosk-panel--compact.kiosk-toggle-panel--low {
  height: var(--kiosk-link-tile-height);
}
</style>

<script lang="js">
import KioskPanel from '@/components/KioskPanel.vue'

export default {
  name: 'KioskTogglePanel',

  props: {
    text: {},
    // the low tile, as high as a link tile; the floor plan pages use it so
    // the plan and its row fit between page header and audio bar (openspec
    // change `kiosk-frame-and-navigation`)
    compact: { type: Boolean, default: false }
  },

  components: {
    KioskPanel
  },

  data: () => ({
    active: false
  }),

  computed: {
  },

  watch: {
  },

  methods: {
    async getActive () {
      return this.active
    },
    async toggle () {
      this.active = !this.active
      this.$emit('handle-change', this.active)
    }
  }
}
</script>

<style lang="scss">
@import 'index.scss';

.noFocus:focus::before {
  opacity: 0 !important;
}
</style>
