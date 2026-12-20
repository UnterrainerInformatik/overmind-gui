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
    icon: { type: String, default: 'chevron_right' }
  },

  components: {
    KioskPanel
  },

  data: () => ({
  }),

  computed: {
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
