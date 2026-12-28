<template>
  <v-menu
    v-model="open"
    offset-y
    left
    :z-index="zMenu"
    content-class="kiosk-settings-menu"
  >
    <template v-slot:activator="{ on, attrs }">
      <button
        type="button"
        :class="['kiosk-settings-btn', { 'kiosk-settings-btn--tile': tile }]"
        :aria-label="$t('page.kiosk.frame.settings')"
        :title="$t('page.kiosk.frame.settings')"
        v-bind="attrs"
        v-on="on"
      >
        <v-icon>settings</v-icon>
      </button>
    </template>
    <v-list>
      <!-- only while three wrong PINs lock the alarm (change `kiosk-intrusion-alarm-vacation-and-pin`, D6) -->
      <template v-if="locked">
        <v-list-item
          class="kiosk-settings-menu-item kiosk-settings-menu-item--unlock"
          @click="unlock"
        >
          <v-list-item-icon>
            <v-icon>lock_open</v-icon>
          </v-list-item-icon>
          <v-list-item-content>
            <v-list-item-title>{{ $t('page.kiosk.frame.menuUnlock') }}</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
        <v-divider></v-divider>
      </template>
      <v-list-item
        v-for="entry in entries"
        :key="entry.key"
        class="kiosk-settings-menu-item"
        :class="`kiosk-settings-menu-item--${entry.key}`"
        @click="go(entry)"
      >
        <v-list-item-icon>
          <v-icon>{{ entry.icon }}</v-icon>
        </v-list-item-icon>
        <v-list-item-content>
          <v-list-item-title>{{ $t('page.kiosk.frame.' + entry.key) }}</v-list-item-title>
        </v-list-item-content>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script lang="js">
import { token } from '@/utils/tokens'
import { openPopup } from '@/utils/kioskPopup'
import { openPad } from '@/utils/alarmPin'
import { intrusionAlarmStore } from '@/utils/intrusionAlarmState'

/**
 * The kiosk's settings button and its menu (openspec changes
 * `kiosk-frame-and-navigation`, decision 4, and `kiosk-plan-tools`): the way
 * to the pages that are not part of everyday use, Personen and the Music
 * Assistant page among them. Camera management, migrations and System open
 * as popups over the page that is open (change `kiosk-states-lists-and-popups`). Shown at the right end of the page header and, on
 * the overview, as the last element of the "Haus und Garten" row (`tile`).
 */
export default {
  name: 'KioskSettingsMenu',

  props: {
    // The overview's variant: as high as the tiles of its row.
    tile: { type: Boolean, default: false }
  },

  data: () => ({
    // Menu level of the layer tokens (src/styles/tokens/_layers.scss).
    zMenu: Number(token('--z-menu')) || 300,
    open: false,
    entries: [
      { key: 'menuPersonen', icon: 'face', to: '/app/kioskpersonen' },
      { key: 'menuAudio', icon: 'speaker', to: '/app/kioskaudio' },
      { key: 'menuCameras', icon: 'videocam', popup: 'cameras' },
      { key: 'menuMigrations', icon: 'sync_alt', popup: 'migrations' },
      { key: 'menuSystem', icon: 'info', popup: 'system' },
      { key: 'menuClassic', icon: 'exit_to_app', to: '/app/switches' }
    ]
  }),

  computed: {
    // The state is kept up to date by KioskAlarmPin, mounted in every kiosk page.
    locked () {
      return intrusionAlarmStore.state !== null && intrusionAlarmStore.state.pinLocked
    }
  },

  methods: {
    unlock () {
      this.open = false
      openPad('unlock')
    },
    go (entry) {
      this.open = false
      if (entry.popup) {
        // a side function: over the page that is open (design D6)
        openPopup(this.$router, entry.popup)
        return
      }
      if (this.$route.path !== entry.to) {
        this.$router.push(entry.to).catch(() => {
          // a second tap while the first one is still navigating
        })
      }
    }
  }
}
</script>

<style lang="scss">
.kiosk-settings-btn {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-m);
  color: var(--c-text-high);
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background-color: var(--c-hover);
  }

  &:active {
    background-color: var(--c-pressed);
  }

  .v-icon {
    color: inherit;
  }
}

// On the overview: a tile of the "Haus und Garten" row.
.kiosk-settings-btn--tile {
  width: 56px;
  height: var(--kiosk-action-tile-height);
  margin: 4px;
  border: 1px solid var(--c-border);
  background-color: var(--c-surface-1);

  .v-icon {
    font-size: var(--fs-28);
  }
}

.kiosk-settings-menu .v-list-item.kiosk-settings-menu-item {
  min-height: 48px;
}

// "Entsperren": the one entry that is not always there.
.kiosk-settings-menu .v-list-item.kiosk-settings-menu-item--unlock {
  background-color: var(--c-surface-2);

  .v-list-item__title {
    font-weight: 500;
  }

  .v-icon {
    color: var(--c-warning-text);
  }
}
</style>
