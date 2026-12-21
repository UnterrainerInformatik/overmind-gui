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
    <!-- on the plan page the tool bar stands in its place; the active tool's
         name stays the main heading for assistive technology -->
    <h1 :class="['kiosk-page-header-title', { 'kiosk-page-header-title--hidden': isPlanPage }]">{{ title }}</h1>
    <PlanMinimap
      v-if="showPlanNav"
      :current="plan.view"
      :narrow="plan.narrow"
      :alarmTargets="plan.alarmTargets"
      :label="regionName"
      @select="selectView"
    ></PlanMinimap>
    <PlanToolBar v-if="isPlanPage && !plan.narrow"></PlanToolBar>
    <span v-else-if="isPlanPage" class="kiosk-page-header-fill"></span>
    <button
      v-if="isPlanPage && plan.regionAction"
      type="button"
      class="kiosk-page-header-region-off"
      @click="runRegionAction"
    >
      <v-icon>power_settings_new</v-icon>
      <span>{{ regionActionText }}</span>
    </button>
    <KioskSettingsMenu></KioskSettingsMenu>
  </v-app-bar>
</template>

<script lang="js">
import KioskSettingsMenu from '@/components/KioskSettingsMenu.vue'
import PlanMinimap from '@/components/floorplan/PlanMinimap.vue'
import PlanToolBar from '@/components/floorplan/PlanToolBar.vue'
import { pageTitleKey } from '@/utils/planTools'
import { planView, setView, runRegionAction } from '@/utils/planView'
import { regionById, floorById } from '@/utils/planGeometry'

/**
 * The page header of every kiosk page except the overview (openspec change
 * `kiosk-frame-and-navigation`, decision 2): back button, the page's title as
 * its main heading, the settings menu. Rendered by App.vue as a Vuetify app
 * bar, so `v-main` keeps clear of it by itself. The back target is fixed per
 * route (`meta.back`, else the overview): after a reload or a direct link
 * there is no history to go back to.
 *
 * On the plan page (`meta.plan`) it shows the minimap, the plan's tool bar in
 * place of the visible title and the region action (openspec changes
 * `site-plan-regions-minimap` and `kiosk-plan-tools`), read from the
 * `planView` store. The region's name is the minimap's accessible
 * description and stands in the plan's status row.
 */
export default {
  name: 'KioskPageHeader',

  components: {
    KioskSettingsMenu,
    PlanMinimap,
    PlanToolBar
  },

  data: () => ({
    plan: planView
  }),

  computed: {
    title () {
      const key = pageTitleKey(this.$route)
      return key && this.$te(key) ? this.$t(key) : ''
    },
    isPlanPage () {
      return !!(this.$route.meta && this.$route.meta.plan)
    },
    showPlanNav () {
      return this.isPlanPage && this.plan.view !== 'overview'
    },
    regionName () {
      const def = regionById(this.plan.view) || floorById(this.plan.view)
      return def ? this.$t(def.key) : ''
    },
    regionActionText () {
      const action = this.plan.regionAction
      if (this.plan.narrow) {
        return this.$t('plan.regionOffShort', { n: action.count })
      }
      return this.$t('plan.regionOff', { region: this.$t(action.key), n: action.count })
    },
    backTarget () {
      return (this.$route.meta && this.$route.meta.back) || 'kioskOverview'
    }
  },

  methods: {
    selectView (id) {
      setView(id)
    },
    runRegionAction () {
      runRegionAction()
    },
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
  background-color: var(--c-surface-1);
  border-bottom: 1px solid var(--c-divider);

  // the background runs to the screen edges, the content stays clear of the
  // side safe areas (styles/tokens/_viewport.scss)
  .v-toolbar__content {
    padding: 0 calc(4px + var(--safe-right)) 0 var(--safe-left);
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

.kiosk-page-header-fill {
  flex: 1 1 auto;
}

// out of sight, still the page's main heading
.kiosk-page-header-title.kiosk-page-header-title--hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
  flex: none;
}

.kiosk-page-header-region-off {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 12px;
  border-radius: var(--radius-m);
  background: var(--c-error-dark);
  border: 1px solid var(--c-error-text);
  color: var(--c-text-on-fill);
  font-size: var(--fs-14);
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;

  .v-icon {
    color: inherit;
    font-size: var(--fs-20);
  }

  &:active {
    background: var(--c-error);
  }
}

.kiosk-page-header-title {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  font-size: var(--fs-20);
  font-weight: 500;
  line-height: 1.2;
  color: var(--c-text-high);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
