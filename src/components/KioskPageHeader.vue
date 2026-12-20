<template>
  <v-app-bar
    app
    dense
    flat
    :height="48"
    class="kiosk-page-header"
  >
    <button
      type="button"
      class="kiosk-page-header-back"
      :aria-label="$t('page.kiosk.frame.back')"
      @click="back"
    >
      <v-icon>arrow_back</v-icon>
    </button>
    <h1 class="kiosk-page-header-title">{{ title }}</h1>
    <KioskSettingsMenu></KioskSettingsMenu>
  </v-app-bar>
</template>

<script lang="js">
import KioskSettingsMenu from '@/components/KioskSettingsMenu.vue'

/**
 * The page header of every kiosk page except the overview (openspec change
 * `kiosk-frame-and-navigation`, decision 2): back button, the page's title as
 * its main heading, the settings menu. Rendered by App.vue as a Vuetify app
 * bar, so `v-main` keeps clear of it by itself. The back target is fixed per
 * route (`meta.back`, else the overview): after a reload or a direct link
 * there is no history to go back to.
 */
export default {
  name: 'KioskPageHeader',

  components: {
    KioskSettingsMenu
  },

  computed: {
    title () {
      const key = 'pageTitle.' + this.$route.name
      return this.$te(key) ? this.$t(key) : ''
    },
    backTarget () {
      return (this.$route.meta && this.$route.meta.back) || 'kioskOverview'
    }
  },

  methods: {
    back () {
      this.$router.push({ name: this.backTarget }).catch(() => {
        // a second tap while the first one is still navigating
      })
    }
  }
}
</script>

<style lang="scss">
.v-application .kiosk-page-header.v-app-bar.v-toolbar.v-sheet {
  background-color: #1e1e1e;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);

  .v-toolbar__content {
    padding: 0 4px 0 0;
    gap: 8px;
  }
}

.kiosk-page-header-back {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 47px;
  color: rgba(255, 255, 255, 0.87);
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background-color: rgba(255, 255, 255, 0.08);
  }

  &:active {
    background-color: rgba(255, 255, 255, 0.16);
  }

  .v-icon {
    color: inherit;
  }
}

.kiosk-page-header-title {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  line-height: 1.2;
  color: rgba(255, 255, 255, 0.87);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
