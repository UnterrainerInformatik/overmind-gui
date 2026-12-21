<template>
  <svg
    class="plan-region-overlay"
    :class="'plan-region-overlay--' + mode"
    :viewBox="`0 0 ${site.w} ${site.h}`"
    preserveAspectRatio="none"
  >
    <!-- gardens first: the floors lie on top of them (the ground floor is
         inside Garten oben), so a tap on a floor reaches the floor -->
    <rect
      v-for="g in gardens"
      :key="g.id"
      :data-target="g.id"
      :class="rectClass(g.id)"
      :x="g.rect.x + inset"
      :y="g.rect.y + inset"
      :width="g.rect.w - 2 * inset"
      :height="g.rect.h - 2 * inset"
      :rx="mode === 'full' ? 10 : 0"
      role="button"
      tabindex="0"
      :aria-label="$t(g.key)"
      @click.stop="tap(g.id)"
      @keydown.enter.prevent.stop="tap(g.id)"
      @keydown.space.prevent.stop="tap(g.id)"
    ></rect>
    <rect
      v-for="f in floors"
      :key="f.id"
      :data-target="f.id"
      :class="['plan-region-floor', rectClass(f.id)]"
      :x="f.site.x - pad"
      :y="f.site.y - pad"
      :width="f.site.w + 2 * pad"
      :height="f.site.h + 2 * pad"
      :rx="mode === 'full' ? 8 : 0"
      role="button"
      tabindex="0"
      :aria-label="$t(f.key)"
      @click.stop="tap(f.id)"
      @keydown.enter.prevent.stop="tap(f.id)"
      @keydown.space.prevent.stop="tap(f.id)"
    ></rect>
  </svg>
</template>

<script lang="js">
import { SHEETS, FLOORS, GARDENS } from '@/utils/planGeometry'

/**
 * The tappable floors and gardens over the site map, at any size (openspec
 * change `site-plan-regions-minimap`, design D6): full size in the site
 * overview, 60 x 48 or 108 x 88 px in the minimap. Marks the current view,
 * pulses the targets in alarm and emits `select` with the view to open.
 */
export default {
  name: 'PlanRegionOverlay',

  props: {
    /** `full` (site overview) or `mini` (minimap). */
    mode: { type: String, default: 'full' },
    /** The view shown, marked; null in the site overview. */
    current: { type: String, default: null },
    narrow: { type: Boolean, default: false },
    alarmTargets: { type: Array, default: () => [] }
  },

  data: () => ({
    site: SHEETS.site,
    floors: FLOORS,
    gardens: GARDENS
  }),

  computed: {
    inset () {
      return this.mode === 'full' ? 3 : 0
    },
    pad () {
      return this.mode === 'full' ? 6 : 0
    }
  },

  methods: {
    // The view a tap on a floor or garden stands for.
    targetOf (id) {
      if (this.floors.some((f) => f.id === id)) {
        return this.narrow ? id : 'house'
      }
      return id
    },
    isCurrent (id) {
      return this.current !== null && this.targetOf(id) === this.current
    },
    rectClass (id) {
      return {
        'plan-region-current': this.isCurrent(id),
        'plan-region-alarm': this.alarmTargets.includes(id)
      }
    },
    tap (id) {
      // in the minimap the current region leads to the site overview
      this.$emit('select', this.mode === 'mini' && this.isCurrent(id) ? 'overview' : this.targetOf(id))
    }
  }
}
</script>

<style lang="scss">
.plan-region-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: block;

  rect {
    cursor: pointer;
    fill: var(--c-text-on-fill);
    fill-opacity: 0.001;
    stroke: none;
  }
}

.plan-region-overlay--full {
  rect {
    fill-opacity: 0.02;
    stroke: var(--c-border);
    stroke-width: 3;
    stroke-dasharray: 14 9;
  }

  rect.plan-region-floor {
    fill: var(--c-highlight);
    fill-opacity: 0.08;
    stroke: var(--c-highlight);
    stroke-width: 5;
    stroke-dasharray: none;
  }
}

.plan-region-overlay--mini rect {
  stroke-width: 22;
}

.plan-region-overlay rect.plan-region-current {
  fill: var(--c-highlight);
  fill-opacity: 0.35;
  stroke: var(--c-highlight);
  stroke-dasharray: none;
}

// about once per second; nothing moves or changes size
@keyframes plan-region-pulse {
  50% {
    fill-opacity: 0.05;
    stroke-opacity: 0.45;
  }
}

.plan-region-overlay rect.plan-region-alarm {
  fill: var(--c-error);
  fill-opacity: 0.4;
  stroke: var(--c-error);
  stroke-width: 9;
  stroke-dasharray: none;
  animation: plan-region-pulse 1s ease-in-out infinite;
}

.plan-region-overlay--mini rect.plan-region-alarm {
  stroke-width: 22;
}

@media (prefers-reduced-motion: reduce) {
  .plan-region-overlay rect.plan-region-alarm {
    animation: none;
    fill-opacity: 0.25;
  }
}
</style>
