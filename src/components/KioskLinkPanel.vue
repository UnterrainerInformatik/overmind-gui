<template>
  <KioskPanel
    :class="['noFocus', stacked ? 'kiosk-link-panel--stacked' : 'kiosk-link-panel']"
    borderColor="disabled"
    bgColor="disabled darken-4"
    pa="1"
    :renderTitle="false"
    :maxWidth="stacked ? 'none' : '220px'"
    :minWidth="stacked ? '0' : undefined"
    :to="route"
  >
    <template>
      <div v-if="stacked" class="kiosk-link-panel-stack">
        <v-icon class="kiosk-link-panel-stack-icon">{{ icon }}</v-icon>
        <span class="kiosk-link-panel-stack-text">{{ text }}</span>
      </div>
      <div v-else class="kiosk-link-panel-row">
        <v-avatar
          color="disabled darken-2"
          size="24"
          class="mr-2"
        >
          <v-icon small>{{ icon }}</v-icon>
        </v-avatar>
        <span class="kiosk-link-panel-text">{{ text }}</span>
      </div>
    </template>
  </KioskPanel>
</template>

<style lang="scss">
@import 'index.scss';
</style>

<script lang="js">
import KioskPanel from '@/components/KioskPanel.vue'

export default {
  name: 'KioskLinkPanel',

  props: {
    text: {},
    route: {},
    // where the tile leads, as a Material icon (openspec change
    // `kiosk-frame-and-navigation`)
    icon: { type: String, default: 'chevron_right' },
    // the overview's navigation tile: icon above the label, neutral surface,
    // as high as the action tiles, sharing the row's width with its neighbours
    stacked: { type: Boolean, default: false }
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

.noFocus:focus::before {
  opacity: 0 !important;
}

// Lower than the tile with its icon above the text, to make room for the
// audio bar - see styles/_kiosk.scss.
.kiosk-link-panel {
  height: var(--kiosk-link-tile-height);
}

.kiosk-link-panel .normal-text {
  height: 100%;
}

.kiosk-link-panel-row {
  display: flex;
  align-items: center;
  height: 100%;
  min-width: 0;
}

// The overview's navigation tile: told apart from a switch tile by its neutral
// surface and its accent-coloured icon above the label.
.v-card.kiosk-link-panel--stacked {
  flex: 1 1 0;
  height: var(--kiosk-action-tile-height);
  border-color: #3a3a3a !important;
  overflow: hidden;

  > .v-card {
    background-color: #1e1e1e !important;
  }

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
  font-size: 28px;
  color: #4fc3f7;
}

.kiosk-link-panel-stack-text {
  font-size: 13px;
  line-height: 15px;
  color: rgba(255, 255, 255, 0.87);
  // at most two lines, broken between words
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.kiosk-link-panel-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
