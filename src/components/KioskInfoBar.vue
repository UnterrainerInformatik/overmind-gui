<template>
  <v-system-bar
    app
    :height="32"
    :class="['kiosk-info-bar', 'kiosk-info-bar--' + severity, { 'kiosk-info-bar--pulse': pulse, 'kiosk-info-bar--tappable': tappable }]"
    :role="severity === 'error' ? 'alert' : 'status'"
    @click="onTap"
  >
    <template v-if="message">
      <v-icon>{{ message.icon }}</v-icon>
      <span class="kiosk-info-bar-text">{{ message.text }}</span>
    </template>
  </v-system-bar>
</template>

<script lang="js">
import { currentMessage } from '@/utils/kioskInfoBar'

/**
 * The permanent top bar of the kiosk pages (openspec change `kiosk-info-bar`).
 * Shows the message `currentMessage()` picks from the registry in
 * `@/utils/kioskInfoBar`, or nothing (an empty bar) while there is none. Knows
 * nothing about where messages come from: producers such as
 * `KioskFloodAlarm.vue` put them into the registry.
 *
 * Always rendered in kiosk mode, so Vuetify's `application.bar` (and with it
 * `--kiosk-top-inset` in App.vue) is a constant 32 px and the page does not
 * move when a message comes or goes.
 */
export default {
  name: 'KioskInfoBar',

  computed: {
    message () {
      return currentMessage()
    },
    severity () {
      return this.message ? this.message.severity : 'idle'
    },
    pulse () {
      return !!this.message && this.message.pulse
    },
    tappable () {
      return !!this.message && !!this.message.route
    }
  },

  methods: {
    onTap () {
      const route = this.message && this.message.route
      if (route && this.$route.path !== route) {
        this.$router.push(route).catch(() => {
          // a second tap while the first one is still navigating
        })
      }
    }
  }
}
</script>

<style lang="scss">
// Above dialogs and menus, which Vuetify stacks from about 200 upwards.
.v-application .kiosk-info-bar.v-system-bar {
  z-index: 2000;
  padding: 0 12px;
  user-select: none;
  font-size: 15px;
  font-weight: 500;
  line-height: 1;
  display: flex;
  align-items: center;
  gap: 8px;

  .v-icon {
    font-size: 20px;
    margin: 0;
    color: inherit;
    flex: 0 0 auto;
  }
}

.v-application .kiosk-info-bar--tappable.v-system-bar {
  cursor: pointer;
}

.kiosk-info-bar-text {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>
