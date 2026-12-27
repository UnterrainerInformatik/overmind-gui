<template>
  <div class="alarm-wheel">
    <button
      type="button"
      class="alarm-wheel-step"
      :aria-label="$t('page.kiosk.alarm.stepUp', { unit: label })"
      @click="single(1)"
    >
      <v-icon>add</v-icon>
    </button>
    <div
      ref="window"
      class="alarm-wheel-window"
      role="spinbutton"
      tabindex="0"
      :aria-label="label"
      :aria-valuenow="value"
      aria-valuemin="0"
      :aria-valuemax="count - 1"
      :aria-valuetext="pad(value)"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="cancel"
      @wheel.prevent="wheel"
      @keydown="key"
    >
      <span class="alarm-wheel-near" aria-hidden="true">{{ pad(before) }}</span>
      <b class="alarm-wheel-value">{{ pad(value) }}</b>
      <span class="alarm-wheel-near" aria-hidden="true">{{ pad(after) }}</span>
    </div>
    <button
      type="button"
      class="alarm-wheel-step"
      :aria-label="$t('page.kiosk.alarm.stepDown', { unit: label })"
      @click="single(-1)"
    >
      <v-icon>remove</v-icon>
    </button>
  </div>
</template>

<script lang="js">
import { wrap, wheelStep } from '@/utils/wakeAlarm'

// one wheel step per this many pixels of a swipe
const STEP_PX = 32
// a press that moved less is a tap
const TAP_PX = 6

/**
 * One wheel of a time entry (openspec change `kiosk-wake-alarm`): the chosen
 * value in 48 px between its neighbours. A swipe, the mouse wheel and a tap on
 * a neighbour go in steps of `step` (5 for the minutes), plus and minus and the
 * arrow keys in single steps. Works without a keyboard; smaller values are
 * above, so a swipe down counts down.
 */
export default {
  name: 'AlarmTimeWheel',

  props: {
    value: { type: Number, required: true },
    /** how many values: 24 or 60 */
    count: { type: Number, required: true },
    /** the wheel's step */
    step: { type: Number, default: 1 },
    /** "Stunden", "Minuten" */
    label: { type: String, required: true }
  },

  data: () => ({
    drag: null
  }),

  computed: {
    before () {
      return wheelStep(this.value, -1, this.step, this.count)
    },
    after () {
      return wheelStep(this.value, 1, this.step, this.count)
    }
  },

  methods: {
    pad (n) {
      return n < 10 ? '0' + n : '' + n
    },
    single (direction) {
      this.$emit('input', wrap(this.value, direction, this.count))
    },
    turn (direction) {
      this.$emit('input', wheelStep(this.value, direction, this.step, this.count))
    },
    down (event) {
      if (event.button !== undefined && event.button > 0) {
        return
      }
      this.drag = { id: event.pointerId, y: event.clientY, startY: event.clientY, moved: false }
      if (this.$refs.window.setPointerCapture) {
        this.$refs.window.setPointerCapture(event.pointerId)
      }
    },
    move (event) {
      const drag = this.drag
      if (!drag || drag.id !== event.pointerId) {
        return
      }
      if (Math.abs(event.clientY - drag.startY) > TAP_PX) {
        drag.moved = true
      }
      // up counts up: the larger value comes from below
      const steps = Math.trunc((drag.y - event.clientY) / STEP_PX)
      if (steps !== 0) {
        drag.y -= steps * STEP_PX
        const direction = steps > 0 ? 1 : -1
        let next = this.value
        for (let i = 0; i < Math.abs(steps); i++) {
          next = wheelStep(next, direction, this.step, this.count)
        }
        this.$emit('input', next)
      }
    },
    up (event) {
      const drag = this.drag
      if (!drag || drag.id !== event.pointerId) {
        return
      }
      this.drag = null
      if (drag.moved) {
        return
      }
      // a tap on the neighbour above or below takes it
      const box = this.$refs.window.getBoundingClientRect()
      const third = box.height / 3
      if (event.clientY < box.top + third) {
        this.turn(-1)
      } else if (event.clientY > box.bottom - third) {
        this.turn(1)
      }
    },
    cancel () {
      this.drag = null
    },
    wheel (event) {
      if (event.deltaY !== 0) {
        this.turn(event.deltaY > 0 ? 1 : -1)
      }
    },
    key (event) {
      const steps = { ArrowUp: 1, ArrowDown: -1, PageUp: this.step, PageDown: -this.step }[event.key]
      if (steps === undefined) {
        return
      }
      event.preventDefault()
      this.$emit('input', wrap(this.value, steps, this.count))
    }
  }
}
</script>

<style lang="scss">
.alarm-wheel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.alarm-wheel-step {
  display: grid;
  place-items: center;
  width: 96px;
  height: 44px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-m);
  color: var(--c-text-high);
  cursor: pointer;

  .v-icon {
    color: inherit;
  }

  &:hover {
    background-color: var(--c-hover);
  }

  &:active {
    background-color: var(--c-pressed);
  }
}

.alarm-wheel-window {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 168px;
  border-radius: var(--radius-m);
  background-color: var(--c-bg);
  font-variant-numeric: tabular-nums;
  cursor: ns-resize;
  user-select: none;
  // the swipe is the wheel's, not the page's
  touch-action: none;
}

.alarm-wheel-near {
  font-size: var(--fs-24);
  line-height: 48px;
  color: var(--c-text-disabled);
}

.alarm-wheel-value {
  width: 100%;
  border-top: 1px solid var(--c-border);
  border-bottom: 1px solid var(--c-border);
  font-size: var(--fs-48);
  font-weight: 500;
  line-height: 64px;
  text-align: center;
  color: var(--c-text-on-fill);
}

// the phone's editor: the neighbours move closer
.alarm-wheel--short .alarm-wheel-window {
  height: 120px;
}

.alarm-wheel--short .alarm-wheel-near {
  font-size: var(--fs-20);
  line-height: 28px;
}
</style>
