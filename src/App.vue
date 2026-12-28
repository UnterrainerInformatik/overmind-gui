<template>
  <div id="main">
    <v-app
      :class="{ 'sse-disconnected': !sseConnected, 'kiosk-audio-bar-shown': showAudioBar, 'kiosk-mode': kioskMode }"
      :style="{ '--kiosk-top-inset': kioskMode ? `calc(${$vuetify.application.bar}px + var(--safe-top))` : $vuetify.application.bar + 'px', '--kiosk-header-height': headerHeight + 'px' }"
    >
      <!-- The info bar is always there in kiosk mode, so --kiosk-top-inset is
           its constant height there, plus the top safe area it grows by. The
           components below it put messages in it. -->
      <KioskInfoBar v-if="kioskMode"></KioskInfoBar>
      <KioskFloodAlarm v-if="kioskMode"></KioskFloodAlarm>
      <KioskWindowAlerts v-if="kioskMode"></KioskWindowAlerts>
      <KioskIntrusionAlarm v-if="kioskMode"></KioskIntrusionAlarm>
      <KioskArmingCountdown v-if="kioskMode"></KioskArmingCountdown>
      <KioskWakeOnWarning v-if="kioskMode"></KioskWakeOnWarning>
      <ConnectionRecovery></ConnectionRecovery>
      <KioskPageHeader v-if="showPageHeader" :height="headerHeight"></KioskPageHeader>
      <!-- The overview has no page header: its heading is for assistive
           technology only. -->
      <h1 v-if="kioskMode && !showPageHeader" class="d-sr-only">{{ pageTitle || 'Overmind' }}</h1>

      <v-navigation-drawer
        v-if="!kioskMode"
        v-cloak
        color="var(--c-surface-2)"
        app
        v-model="twoWayDrawerVisible"
        clipped
        :permanent="$vuetify.breakpoint.mdAndUp"
        :temporary="!$vuetify.breakpoint.mdAndUp"
      >
        <NavDrawer></NavDrawer>
      </v-navigation-drawer>

      <v-app-bar
        v-cloak
        app
        clipped-left
        short
        dense
        v-if="!kioskMode"
        color="primary"
      >
        <v-app-bar-nav-icon
          :aria-label="$t('tooltip.mnu.menu')"
          @click="toggleDrawerVisible"
          class="hidden-md-and-up"
        >
          <v-icon>menu</v-icon>
        </v-app-bar-nav-icon>

        <v-toolbar-title class="ma-0 pa-0">
          <v-container class="ma-0 pa-0">
            <img
              class="ma-0 pa-0 mt-3"
              width="40"
              alt="logo"
              src="@/assets/logo.png"
            /> </v-container
        ></v-toolbar-title>

        <v-spacer></v-spacer>
        <!-- The page's one first-level heading on the classic pages; kiosk
             pages have it in the page header. -->
        <h1 class="nav-drawer-white app-bar-title">
          {{ pageTitle }}
        </h1>
        <v-spacer></v-spacer>

        <v-tooltip top :open-delay="openDelay" :disabled="!tooltips">
          <template v-slot:activator="{ on, attrs }">
            <v-btn
              icon
              v-bind="attrs"
              v-on="on"
              to="/app/kioskoverview"
              :aria-label="$t('tooltip.mnu.kiosk')"
            >
              <v-icon color="var(--c-text-on-fill)">exit_to_app</v-icon>
            </v-btn>
          </template>
          {{ $t('tooltip.mnu.kiosk') }}
        </v-tooltip>

        <AppBarMenu></AppBarMenu>
      </v-app-bar>

      <v-main>
        <Snackbar></Snackbar>
        <v-container fluid>
          <router-view>Loading...</router-view>
        </v-container>
      </v-main>

      <KioskAudioBar v-if="showAudioBar"></KioskAudioBar>
      <!-- side functions as popups over the page (`?popup=`) -->
      <KioskPopupHost v-if="kioskMode"></KioskPopupHost>
      <!-- the number pad of the intrusion alarm, above any popup; not in the address -->
      <KioskAlarmPin v-if="kioskMode"></KioskAlarmPin>
    </v-app>
    <input type="hidden" id="hiddenCopyField" />
  </div>
</template>

<script lang="js">
import { mapGetters, mapActions } from 'vuex'
import NavDrawer from '@/components/NavDrawer.vue'
import AppBarMenu from '@/components/AppBarMenu.vue'
import Snackbar from '@/components/Snackbar.vue'
import KioskAudioBar from '@/components/audio/KioskAudioBar.vue'
import KioskAlarmPin from '@/components/KioskAlarmPin.vue'
import KioskArmingCountdown from '@/components/KioskArmingCountdown.vue'
import KioskFloodAlarm from '@/components/KioskFloodAlarm.vue'
import KioskInfoBar from '@/components/KioskInfoBar.vue'
import KioskIntrusionAlarm from '@/components/KioskIntrusionAlarm.vue'
import KioskWakeOnWarning from '@/components/KioskWakeOnWarning.vue'
import KioskWindowAlerts from '@/components/KioskWindowAlerts.vue'
import KioskPageHeader from '@/components/KioskPageHeader.vue'
import KioskPopupHost from '@/components/kiosk/KioskPopupHost.vue'
import ConnectionRecovery from '@/components/ConnectionRecovery.vue'
import { SseClient } from '@/utils/sseClient'
import { pageTitleKey } from '@/utils/planTools'
import { planView } from '@/utils/planView'
import { setLanguage, storedLanguage } from '@/locales/language'

export default {
  name: 'Main',

  components: {
    NavDrawer,
    AppBarMenu,
    Snackbar,
    KioskAudioBar,
    KioskAlarmPin,
    KioskArmingCountdown,
    KioskFloodAlarm,
    KioskInfoBar,
    KioskIntrusionAlarm,
    KioskWakeOnWarning,
    KioskWindowAlerts,
    KioskPageHeader,
    KioskPopupHost,
    ConnectionRecovery
  },

  data: () => ({
    windowSize: {
      x: 0,
      y: 0
    },
    plan: planView,
    localeBackingField: '',
    languageKey: 'de',
    floorplan: new Image(),
    sseConnected: true,
    sseInterval: null,
    onWake: null
  }),

  computed: {
    locale: {
      get () {
        return this.$i18n.locale
      },
      set (value) {
        this.localeBackingField = value
      }
    },
    // The frame follows the page alone: every kiosk route carries
    // `meta.kiosk` (openspec change `kiosk-frame-and-navigation`), so a reload
    // or a direct link gets the same frame as a tap.
    kioskMode () {
      return !!(this.$route.meta && this.$route.meta.kiosk === true)
    },
    // The page header with back button, title and settings menu; the overview
    // has none.
    showPageHeader () {
      return this.kioskMode && this.$route.name !== 'kioskOverview'
    },
    // The page header's height, for the app bar and `--kiosk-header-height`
    // (change `overview-status-row-and-plan-bar`, D4): 88 px on the plan page
    // from 600 px width on (taller minimap, tools with icon above name), 48 px
    // on every other page with a header, 0 on the overview. Narrow by either
    // the viewport or the plan's measured width, so header and tool row agree.
    headerHeight () {
      if (!this.showPageHeader) {
        return 0
      }
      const plan = !!(this.$route.meta && this.$route.meta.plan)
      return plan && !this.plan.narrow && !this.$vuetify.breakpoint.xsOnly ? 88 : 48
    },
    // On the plan page the active tool's name (openspec change `kiosk-plan-tools`).
    pageTitle () {
      const key = pageTitleKey(this.$route)
      return key && this.$te(key) ? this.$t(key) : ''
    },
    documentTitle () {
      const title = this.pageTitle
      return title ? title + ' – Overmind' : 'Overmind'
    },
    // Every kiosk page carries the audio bar, except the audio page, which
    // shows the full Music Assistant UI instead (openspec change
    // `kiosk-audio-bar`).
    showAudioBar () {
      return this.kioskMode && this.$route.name !== 'kioskAudio'
    },
    twoWayDrawerVisible: {
      get () {
        return this.$store.state.gui.drawerVisible
      },
      set (value) {
        this.$store.dispatch('gui/drawerVisible', { value, time: 0 })
      }
    },
    ...mapGetters({
      lastMdAndUp: 'lastMdAndUp'
    }),
    ...mapGetters('gui/tooltips', {
      tooltips: 'tooltips',
      openDelay: 'openDelay'
    })
  },

  watch: {
    documentTitle: {
      immediate: true,
      handler (value) {
        document.title = value
      }
    }
  },

  methods: {
    goto (destination) {
      if (this.$router.currentRoute.path !== destination) {
        this.$router.push(destination)
      }
    },
    ...mapActions('gui', {
      toggleDrawerVisible: 'toggleDrawerVisible'
    })
  },

  mounted () {
    if (this.$store.state.gui.floorplan == null) {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      this.$store.dispatch('gui/floorplan', require('@/assets/plan.png'))
      this.floorplan.src = this.$store.state.gui.floorplan
      console.log(this.floorplan)
    }

    setLanguage(storedLanguage(), false)

    // One dark theme only (openspec change `design-tokens-and-readability`,
    // D3): the stored choice of the removed light theme is dropped.
    localStorage.removeItem('darkTheme')

    const tool = localStorage.getItem('tooltips')
    if (tool) {
      console.log('Loaded tooltips: ' + tool)
      if (tool === 'false') {
        this.$store.dispatch('gui/tooltips/tooltips', false)
      } else {
        this.$store.dispatch('gui/tooltips/tooltips', true)
      }
    } else {
      console.log('Setting tooltips default')
      this.$store.dispatch('gui/tooltips/tooltips', true)
    }

    this.sseInterval = setInterval(() => {
      this.sseConnected = SseClient.getInstance().connected
    }, 2000)

    // When the tab/display is re-activated after being backgrounded the SSE
    // socket is often dead but only recovers via the ~3s backoff (stacking up
    // to ~10s of red screen). Force an immediate reconnect on wake instead.
    this.onWake = () => {
      if (document.hidden) {
        return
      }
      SseClient.getInstance().reconnectNow()
      this.sseConnected = SseClient.getInstance().connected
    }
    document.addEventListener('visibilitychange', this.onWake)
    window.addEventListener('focus', this.onWake)
  },

  beforeDestroy () {
    if (this.sseInterval) {
      clearInterval(this.sseInterval)
    }
    if (this.onWake) {
      document.removeEventListener('visibilitychange', this.onWake)
      window.removeEventListener('focus', this.onWake)
    }
  }
}
</script>

<style lang="scss">
// Design tokens (colours, type, spacing, layers) as CSS custom properties.
@import 'styles/tokens/index.scss';
@import 'styles/kiosk.scss';
// Radius of cards, tiles, rows and dialogs; dialog head spacing.
@import 'styles/shape.scss';
// Hit areas, focus ring and reduced motion for every control. Global on
// purpose: `styles/index.scss` is imported into scoped component styles and
// must stay free of rendering rules.
@import 'styles/controls.scss';
// Two-line device rows below 600 px (AppliancePanel, WindowContactPanel).
@import 'styles/device-row.scss';

// The app is as high as the visible viewport (styles/tokens/_viewport.scss),
// not the layout viewport height Vuetify gives the wrap, which on a phone is taller
// than what the browser shows while its address bar is visible.
.v-application .v-application--wrap {
  min-height: var(--app-height);
}
</style>

<style lang="scss" scoped>
@import 'styles/index.scss';

.sse-disconnected {
  background-color: var(--c-disconnected) !important;
}

.v-navigation-drawer {
  width: $nav_menu_width;
  max-width: calc(100vw - #{$nav_menu_width});
}

.nav-drawer-white {
  color: white;
}

// Drawn as the former h3.
.app-bar-title {
  font-size: var(--fs-20);
  font-weight: bold;
  margin: 0;
}
</style>
