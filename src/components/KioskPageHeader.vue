<template>
  <v-app-bar
    app
    dense
    flat
    :height="height"
    :class="['kiosk-page-header', { 'kiosk-page-header--tall': tall }]"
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

  props: {
    // 48, or 88 on the plan page from 600 px width on (App.vue)
    height: { type: Number, default: 48 }
  },

  data: () => ({
    plan: planView
  }),

  computed: {
    // the plan page's high header: tall minimap, tools with icon above name
    tall () {
      return this.height > 48
    },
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
  // the header's height less its bottom line
  height: calc(100% - 1px);
  align-self: flex-start;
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

// The plan page's high header from 600 px width on (change
// `overview-status-row-and-plan-bar`, D4/D5): minimap 108 x 88 px, every tool
// with its icon above its name, 72 px high and at least 64 px wide. The hidden
// measurement row of the tool bar sits inside it, so it measures this form.
.kiosk-page-header--tall {
  .plan-minimap {
    width: 108px;
    height: 88px;
    align-self: flex-start;
  }

  .plan-tool-bar {
    height: 100%;
  }

  .kiosk-tool-btn {
    flex-direction: column;
    gap: 2px;
    min-width: 64px;
    height: 72px;
    padding: 0 8px;

    &.kiosk-tool-btn--icon {
      width: 64px;
      padding: 0;
    }

    &.kiosk-tool-btn--active::after {
      bottom: 4px;
    }
  }

  // the action "Alle zusammen" beside the six audio tools: at 768 px the icons
  // give way, down to 48 px, before the bar has to scroll
  .plan-tool-bar--audio .kiosk-tool-btn--icon {
    flex-shrink: 1;
    min-width: 48px;
  }

  .kiosk-tool-btn-label {
    line-height: 18px;
  }

  .kiosk-settings-btn {
    width: 64px;
    height: 72px;
  }

  .kiosk-page-header-region-off {
    height: 44px;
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
