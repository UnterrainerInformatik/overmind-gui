<template>
  <v-card
    outlined
    :class="[`ma-1 pa-${borderSize - 1} kiosk-panel kiosk-panel--${state}`, { 'kiosk-panel--compact': compact }]"
    :style="{ borderColor: edge, backgroundColor: edge }"
    :max-width="maxWidth"
    :min-width="minWidth"
    v-bind="$attrs"
    v-on="$listeners"
  >
    <v-card
      class="fill-height elevation-0 ma-0 kiosk-panel-fill"
      :style="{ backgroundColor: fill, color: textColor }"
    >
      <v-card-text
        :class="`text-body-1 fill-height ${pa ? 'pa-' + pa : ''}`"
        :style="{ color: textColor }"
      >
        <div v-if="renderTitle" :class="['normal-text', compact ? 'kiosk-panel-title' : 'mb-4']">
          <slot name="title" v-bind:enabled="enabled"></slot>
        </div>
        <div :class="['normal-text', { 'kiosk-panel-text': compact }]"><slot v-bind:enabled="enabled"></slot></div
      ></v-card-text>
    </v-card>
  </v-card>
</template>

<script lang="js">

export default {
  name: 'KioskPanel',

  // Colours from the tokens (openspec change `design-tokens-and-readability`):
  // a switch tile (`isEnabled` given) is filled in the on or off colour with
  // on-fill text; any other tile names its edge and fill as CSS values
  // (`borderColor`, `bgColor`, e.g. `var(--c-surface-1)`). The `...Raw` props
  // are a configured colour of the active state and win over both.
  props: {
    isEnabled: {},
    borderColor: { type: String, default: null },
    bgColor: { type: String, default: null },
    borderColorRaw: null,
    bgColorRaw: null,
    minWidth: { default: '140px' },
    maxWidth: { default: '180px' },
    renderTitle: { default: true },
    borderSize: { default: 1 },
    pa: { default: null },
    // The overview's low variant: title slot beside the text, fixed height
    // (openspec change `kiosk-overview-room-for-audio-bar`, D1).
    compact: { type: Boolean, default: false }
  },

  data: () => ({
    interval: null,
    enabled: false
  }),

  computed: {
    state () {
      if (this.isEnabled == null) {
        return 'none'
      }
      return this.enabled ? 'on' : 'off'
    },
    edge () {
      return this.borderColorRaw || this.borderColor ||
        { on: 'var(--c-on)', off: 'var(--c-off-edge)', none: 'var(--c-border)' }[this.state]
    },
    fill () {
      return this.bgColorRaw || this.bgColor ||
        { on: 'var(--c-on)', off: 'var(--c-off)', none: 'var(--c-surface-1)' }[this.state]
    },
    textColor () {
      if (this.state !== 'none' || this.bgColorRaw) {
        return 'var(--c-text-on-fill)'
      }
      return 'var(--c-text-medium)'
    }
  },

  watch: {
  },

  methods: {
    calculateEnabledState () {
      if (typeof this.isEnabled !== 'function') {
        return
      }
      this.isEnabled().then((result) => {
        this.enabled = result
      })
    }
  },

  mounted () {
    this.interval = setInterval(() => this.calculateEnabledState(), 500)
  },

  beforeDestroy () {
    if (this.interval) {
      clearInterval(this.interval)
    }
  }
}
</script>

<style lang="scss">
@import 'index.scss';

.normal-text {
  font-size: var(--fs-20) !important;
  line-height: 20px !important;
}

// Fixed height so every tile of a row matches; a text longer than three lines
// is cut at the bottom edge instead of making the tile taller.
.v-card.kiosk-panel--compact {
  height: var(--kiosk-action-tile-height);
  overflow: hidden;

  .v-card__text {
    display: flex;
    align-items: center;
    overflow: hidden;
  }

  .kiosk-panel-title {
    flex: 0 0 auto;
    margin-right: 8px;
  }

  .kiosk-panel-text {
    flex: 1 1 auto;
    min-width: 0;
  }

  .normal-text {
    font-size: var(--fs-16) !important;
    line-height: 17px !important;
  }
}
</style>
