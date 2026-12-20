<template>
  <div
    class="plan-minimap"
    role="group"
    :aria-label="$t('plan.minimap')"
    :aria-describedby="label ? descriptionId : undefined"
    :title="$t('plan.minimap')"
  >
    <!-- the region shown, as the minimap's description (change `kiosk-plan-tools`) -->
    <span v-if="label" :id="descriptionId" class="plan-minimap-description">{{ label }}</span>
    <img
      class="plan-minimap-image"
      :src="image1x"
      :srcset="`${image1x} 1x, ${image2x} 2x`"
      alt=""
      draggable="false"
    />
    <PlanRegionOverlay
      mode="mini"
      :current="current"
      :narrow="narrow"
      :alarmTargets="alarmTargets"
      @select="$emit('select', $event)"
    ></PlanRegionOverlay>
  </div>
</template>

<script lang="js">
import PlanRegionOverlay from '@/components/floorplan/PlanRegionOverlay.vue'
import minimap1x from '@/assets/plan/minimap.png'
import minimap2x from '@/assets/plan/minimap@2x.png'

/**
 * The site in 60 x 48 px for the page header of a plan page: the current
 * region marked, a tap on another region opens it, a tap on the current one
 * the site overview (openspec change `site-plan-regions-minimap`).
 */
export default {
  name: 'PlanMinimap',

  components: {
    PlanRegionOverlay
  },

  props: {
    current: { type: String, default: null },
    narrow: { type: Boolean, default: false },
    alarmTargets: { type: Array, default: () => [] },
    // name of the region shown
    label: { type: String, default: '' }
  },

  computed: {
    descriptionId () {
      return `plan-minimap-description-${this._uid}`
    }
  },

  data: () => ({
    image1x: minimap1x,
    image2x: minimap2x
  })
}
</script>

<style lang="scss">
.plan-minimap-description {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
}

.plan-minimap {
  position: relative;
  flex: 0 0 auto;
  width: 60px;
  height: 48px;
  overflow: hidden;
  background: #0b0b0b;
  border-left: 1px solid rgba(255, 255, 255, 0.12);
  border-right: 1px solid rgba(255, 255, 255, 0.12);
}

.plan-minimap-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
}
</style>
