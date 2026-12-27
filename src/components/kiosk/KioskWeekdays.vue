<template>
  <div
    class="alarm-editor-days"
    :class="{ 'alarm-editor-days--compact': compact }"
    role="group"
    :aria-labelledby="labelledby"
  >
    <button
      v-for="day in days"
      :key="day"
      type="button"
      class="alarm-day"
      :class="{ 'alarm-day--on': chosen.includes(day) }"
      :aria-pressed="chosen.includes(day) ? 'true' : 'false'"
      :aria-label="$t('page.kiosk.alarm.dayLong.' + day)"
      @click="toggle(day)"
    >{{ $t('page.kiosk.alarm.day.' + day) }}</button>
  </div>
</template>

<script lang="js">
import { DAYS, parseDays, formatDays } from '@/utils/wakeAlarm'

/**
 * Seven round buttons, Monday first, to choose weekdays (openspec change
 * `kiosk-vacuum-program`, design D7; from the wake alarm's editor, whose class
 * names they keep). `v-model` is the server's text of days, "MON,TUE,…", in
 * the order of the week; no day is the empty text. What no day means is the
 * caller's: the wake alarm rings once, a time of the vacuum cannot be saved.
 */
export default {
  name: 'KioskWeekdays',

  props: {
    /** "MON,TUE,…" */
    value: { type: String, default: '' },
    /** id of the element that names the group */
    labelledby: { type: String, default: null },
    /** the phone's form: all seven in one row, 44 px */
    compact: { type: Boolean, default: false }
  },

  data: () => ({
    days: DAYS
  }),

  computed: {
    chosen () {
      return parseDays(this.value)
    }
  },

  methods: {
    toggle (day) {
      const days = this.chosen
      this.$emit('input', formatDays(days.includes(day) ? days.filter(d => d !== day) : [...days, day]))
    }
  }
}
</script>

<style lang="scss">
.alarm-editor-days {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
}

.alarm-day {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-full);
  color: var(--c-text-high);
  font-size: var(--fs-16);
  cursor: pointer;

  &:hover {
    background-color: var(--c-hover);
  }
}

// chosen: the On fill, its edge and bold, so not by colour alone
.alarm-day--on {
  border-color: var(--c-on-edge);
  background-color: var(--c-on);
  color: var(--c-text-on-fill);
  font-weight: 500;

  &:hover {
    background-color: var(--c-on);
  }
}

.alarm-editor-days--compact {
  flex-wrap: nowrap;
  gap: 6px;

  .alarm-day {
    flex: 0 1 44px;
    width: auto;
    min-width: 0;
    height: 44px;
  }
}
</style>
