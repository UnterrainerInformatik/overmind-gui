<template>
  <div class="kiosk-plan">
    <!-- below 600 px the tools stand in a row of their own under the header -->
    <PlanToolBar v-if="plan.narrow" row class="kiosk-plan-tool-row"></PlanToolBar>
    <!-- the container of the former plan pages, so the plan is measured and
         drawn exactly as there -->
    <v-container fluid class="ma-0 pa-0 d-flex flex-wrap">
      <PlanAudioLayer v-if="tool === 'audio'"></PlanAudioLayer>
      <Floorplan
        v-else-if="toolDef"
        :key="tool"
        v-bind="toolDef.props"
        :displayEnhancedDialog="toolDef.alwaysDetails || plan.details"
      ></Floorplan>
    </v-container>
  </div>
</template>

<script lang="js">
import Floorplan from '@/components/floorplan/Floorplan.vue'
import PlanToolBar from '@/components/floorplan/PlanToolBar.vue'
import PlanAudioLayer from '@/components/audio/PlanAudioLayer.vue'
import { toolById } from '@/utils/planTools'
import { planView, rememberTool } from '@/utils/planView'

/**
 * The kiosk plan page (openspec change `kiosk-plan-tools`): one plan for the
 * whole site whose tool, part of the address, decides what it shows and
 * operates. A device tool mounts `Floorplan` with the props of the page it
 * replaces, keyed by the tool, so a change of tool loads that tool's
 * appliances afresh while the view, kept in `planView`, stays (design D3).
 * The tool Audio is `PlanAudioLayer` (design D6).
 */
export default {
  name: 'KioskPlan',

  components: {
    Floorplan,
    PlanToolBar,
    PlanAudioLayer
  },

  data: () => ({
    plan: planView
  }),

  computed: {
    tool () {
      return this.$route.params.tool
    },
    toolDef () {
      return toolById(this.tool)
    }
  },

  watch: {
    tool: {
      immediate: true,
      handler (tool, old) {
        rememberTool(tool)
        if (tool === 'audio' && old !== 'audio') {
          // every entry starts on the audio tool Overview
          this.plan.audioTool = 'overview'
        }
        if (old === 'audio' && tool !== 'audio') {
          this.plan.audioReturn = null
        }
      }
    }
  },

  created () {
    // "Details" is off each time the plan page is opened
    this.plan.details = false
  },

  beforeDestroy () {
    this.plan.audioReturn = null
  }
}
</script>

<style lang="scss">
// the whole house plan's box is 100vw wide inside the padded page: no sideways
// scrolling for its empty right edge (`clip`, so the sticky tool row still sticks)
.kiosk-plan {
  overflow-x: clip;
}

.kiosk-plan-tool-row.plan-tool-bar {
  position: sticky;
  top: calc(var(--kiosk-top-inset, 0px) + var(--kiosk-header-height, 0px));
  z-index: 3;
  margin: -12px -12px 8px;
  width: auto;
}
</style>
