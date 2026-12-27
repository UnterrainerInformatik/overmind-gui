<template>
  <KioskPanel
    class="kiosk-link-panel--stacked"
    borderColor="var(--c-border)"
    bgColor="var(--c-surface-1)"
    pa="1"
    :renderTitle="false"
    maxWidth="none"
    minWidth="0"
    :to="route"
  >
    <template>
      <div class="kiosk-link-panel-stack">
        <v-icon class="kiosk-link-panel-stack-icon">{{ icon }}</v-icon>
        <span class="kiosk-link-panel-stack-text">{{ text }}</span>
        <span
          v-if="stateLine"
          class="kiosk-link-panel-stack-state"
          :class="{ 'kiosk-link-panel-stack-state--warning': statusLevel === 'warning' }"
        ><v-icon v-if="statusLevel === 'warning'" class="kiosk-link-panel-stack-state-icon" aria-hidden="true">warning</v-icon>{{ status }}</span>
      </div>
    </template>
  </KioskPanel>
</template>

<style lang="scss">
@import 'index.scss';
</style>

<script lang="js">
import KioskPanel from '@/components/KioskPanel.vue'

/**
 * The overview's navigation tile: icon above the label, neutral surface, as
 * high as the action tiles, sharing the row's width with its neighbours. Link
 * rows elsewhere are `KioskListRow`s (change `kiosk-states-lists-and-popups`).
 */
export default {
  name: 'KioskLinkPanel',

  props: {
    text: {},
    route: {},
    // where the tile leads, as a Material icon (openspec change
    // `kiosk-frame-and-navigation`)
    icon: { type: String, default: 'chevron_right' },
    // the state of the house below the label ("7 an"; change
    // `refine-kiosk-audio-and-chrome`, D9): null for a tile without a line,
    // '' while the state is not known (the line's height stays reserved)
    status: { type: String, default: null },
    statusLevel: { type: String, default: null }
  },

  components: {
    KioskPanel
  },

  data: () => ({
  }),

  computed: {
    stateLine () {
      return this.status !== null
    }
  },

  watch: {
  },

  methods: {
  }
}
</script>

<style lang="scss">
@import 'index.scss';

// The overview's navigation tile: told apart from a switch tile by its neutral
// surface and its accent-coloured icon above the label.
.v-card.kiosk-link-panel--stacked {
  flex: 1 1 0;
  height: var(--kiosk-action-tile-height);
  overflow: hidden;

  .v-card__text,
  .normal-text {
    height: 100%;
  }

  // 1 px at the sides instead of 4: with eight tiles in the row at 1024 px
  // (debug mode, change `kiosk-wake-alarm`) a tile is 109 px wide and
  // "Fenster / Klima" needs 102 px to stay on one line; two lines and the
  // state line do not fit the tile's height
  .v-card__text {
    padding-left: 1px !important;
    padding-right: 1px !important;
  }
}

.kiosk-link-panel-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 100%;
  text-align: center;
}

// reserved while the state is not known, so the tile keeps its height
.kiosk-link-panel-stack-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 16px;
  font-size: var(--fs-14);
  line-height: 16px;
  color: var(--c-text-medium);
  white-space: nowrap;

  &--warning {
    color: var(--c-warning);
  }
}

.v-icon.kiosk-link-panel-stack-state-icon {
  font-size: var(--fs-16);
  color: inherit;
}

.v-icon.kiosk-link-panel-stack-icon {
  font-size: var(--fs-28);
  color: var(--c-highlight);
}

.kiosk-link-panel-stack-text {
  font-size: var(--fs-14);
  line-height: 16px;
  color: var(--c-text-high);
  // at most two lines, broken between words
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
</style>
