<template>
  <section class="kiosk-vacuum-program" :aria-label="$t('page.kiosk.vacuum.program.aria', { floor: floorName })">
    <!-- The switch: one row to tap, the alarm list's switch drawn at its end.
         Position, word and symbol tell the state. It is the server's program,
         so it works while the vacuum is not reachable. -->
    <button
      v-if="hasSwitch"
      type="button"
      role="switch"
      class="kiosk-vacuum-program-switch"
      :class="{ 'kiosk-vacuum-program-switch--on': on }"
      :aria-checked="on ? 'true' : 'false'"
      :aria-busy="busy ? 'true' : undefined"
      :aria-disabled="busy ? 'true' : undefined"
      @click="toggle"
    >
      <v-icon class="kiosk-vacuum-program-switch-icon" :class="{ 'kiosk-vacuum-spin': switching }" aria-hidden="true">{{ switchIcon }}</v-icon>
      <span class="kiosk-vacuum-program-switch-text">
        <span class="kiosk-vacuum-program-switch-title">{{ $t('page.kiosk.vacuum.program.title') }}</span>
        <span class="kiosk-vacuum-program-switch-word">{{ switchWord }}</span>
      </span>
      <span class="alarm-switch" :class="{ 'alarm-switch--on': on }" aria-hidden="true"></span>
    </button>

    <!-- the next start, or why there is none: symbol and words -->
    <p class="kiosk-vacuum-program-next" :class="'kiosk-vacuum-program-next--' + line">
      <template v-if="line !== 'loading'">
        <v-icon class="kiosk-vacuum-program-next-icon" aria-hidden="true">{{ lineIcon }}</v-icon>
        <span class="kiosk-vacuum-program-next-text">
          <template v-if="line === 'next'">
            <span class="kiosk-vacuum-program-next-note">{{ nextLabel }}</span>
            <span class="kiosk-vacuum-program-next-main">{{ nextWhen }}</span>
          </template>
          <template v-else>
            <span class="kiosk-vacuum-program-next-main">{{ $t('page.kiosk.vacuum.program.line.' + line) }}</span>
            <span v-if="lineNote" class="kiosk-vacuum-program-next-note">{{ lineNote }}</span>
          </template>
        </span>
      </template>
    </p>

    <!-- the times, to read only -->
    <ul
      class="kiosk-vacuum-program-times"
      :class="{ 'kiosk-vacuum-program-times--off': line === 'off' }"
      :aria-label="$t('page.kiosk.vacuum.program.times')"
    >
      <li v-for="(slot, index) in lines.shown" :key="index" class="kiosk-vacuum-program-time">
        <span class="kiosk-vacuum-program-time-clock">{{ slot.time }}</span>
        <span class="kiosk-vacuum-program-time-days">{{ daysOf(slot) }}</span>
      </li>
      <li v-if="lines.more > 0" class="kiosk-vacuum-program-time kiosk-vacuum-program-time--more">{{ $t('page.kiosk.vacuum.program.more', { n: lines.more }) }}</li>
    </ul>

    <button
      v-if="action"
      type="button"
      class="kiosk-vacuum-btn kiosk-vacuum-program-edit"
      :disabled="action === 'add' && !!busy"
      @click="$emit(action)"
    >
      <v-icon aria-hidden="true">{{ actionIcon }}</v-icon>
      <span>{{ $t('page.kiosk.vacuum.program.' + action) }}</span>
    </button>
  </section>
</template>

<script lang="js">
import { daysLabel, leftText } from '@/components/alarm/alarmText'
import { cardLines, programLine, startWhen } from '@/utils/vacuumProgram'

const LINE_ICONS = {
  next: 'schedule',
  vacation: 'luggage',
  off: 'event_busy',
  unplanned: 'schedule',
  none: 'event_busy',
  unloaded: 'sync_problem'
}

const ACTION_ICONS = { edit: 'edit_calendar', add: 'more_time', reload: 'refresh' }

/**
 * The weekly cleaning program of one robot vacuum, beside its controls
 * (openspec change `kiosk-vacuum-program`): the switch "Programm" with the
 * word "ein" or "aus", the next start with the time left or why there is
 * none (off, vacation, no times), the times to read, and the button that
 * opens the editor.
 *
 * It writes nothing itself: `toggle` asks the page to switch, `edit` and `add`
 * to open the editor, `reload` to read the times again. `busy` is the change
 * that is on its way; the switch shows its value and "gesendet" at once and
 * takes no tap until the server answered. The switch follows
 * `vacuum.state.programEnabled`, which is missing while the program has no
 * times: then there is no switch and the button reads "Zeit hinzufügen". The
 * line and the times come from `entry`, the route's answer, null until read.
 * Nothing here depends on the vacuum being reachable: the program is the
 * server's.
 */
export default {
  name: 'KioskVacuumProgram',

  props: {
    // the appliance as `vacuumLive.ts` publishes it
    vacuum: { type: Object, required: true },
    floorName: { type: String, required: true },
    // the program as `GET /vacuumprograms` sent it, or null
    entry: { type: Object, default: null },
    // a read of the programs has answered or failed
    tried: { type: Boolean, default: false },
    // the change being written (`{ enabled }`, `{ slots }` or both), or null
    busy: { type: Object, default: null },
    // the device's clock, for the time left
    now: { type: Number, required: true }
  },

  computed: {
    /** The server's switch; null while the program has no times. */
    stored () {
      const value = this.vacuum.state ? this.vacuum.state.programEnabled : undefined
      return typeof value === 'boolean' ? value : null
    },
    hasSwitch () {
      return this.stored !== null
    },
    /** The switch itself is on its way, not a change of the times. */
    switching () {
      return !!this.busy && typeof this.busy.enabled === 'boolean' && !this.busy.slots
    },
    on () {
      return this.switching ? this.busy.enabled : this.stored === true
    },
    switchIcon () {
      if (this.switching) {
        return 'autorenew'
      }
      return this.on ? 'event_repeat' : 'event_busy'
    },
    switchWord () {
      if (this.switching) {
        return this.$t('page.kiosk.vacuum.program.sent')
      }
      return this.$t(this.on ? 'page.kiosk.vacuum.program.on' : 'page.kiosk.vacuum.program.off')
    },
    /** What the server has stored decides the line, not a tap that is on its way. */
    line () {
      return programLine(this.entry, this.stored, this.tried)
    },
    lineIcon () {
      return LINE_ICONS[this.line]
    },
    lineNote () {
      if (this.line === 'vacation') {
        return this.$t('page.kiosk.vacuum.program.vacationNote')
      }
      return this.line === 'off' || this.line === 'none' ? this.$t('page.kiosk.vacuum.program.notSelf') : ''
    },
    nextLabel () {
      const left = leftText(this, new Date(this.entry.nextStart).toISOString(), this.now)
      return left ? this.$t('page.kiosk.vacuum.program.nextIn', { left }) : this.$t('page.kiosk.vacuum.program.next')
    },
    nextWhen () {
      const when = startWhen(this.entry.nextStart, this.now)
      const day = when.day === 'today' || when.day === 'tomorrow'
        ? this.$t('page.kiosk.vacuum.program.' + when.day)
        : this.$t('page.kiosk.alarm.day.' + when.day)
      return this.$t('page.kiosk.vacuum.program.when', { day, time: when.time })
    },
    lines () {
      return cardLines(this.entry ? this.entry.slots : [])
    },
    /** The one button: the editor's list, a first time, or another try to read. */
    action () {
      if (this.line === 'loading') {
        return null
      }
      if (this.line === 'unloaded') {
        return 'reload'
      }
      return this.line === 'none' ? 'add' : 'edit'
    },
    actionIcon () {
      return ACTION_ICONS[this.action]
    }
  },

  methods: {
    daysOf (slot) {
      return daysLabel(this, slot.days)
    },
    toggle () {
      if (!this.busy) {
        this.$emit('toggle', !this.on)
      }
    }
  }
}
</script>

<style lang="scss">
// a card beside the vacuum's controls, with their frame
.kiosk-vacuum-program {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
  min-height: 0;
  padding: var(--sp-4);
  border: 1px solid var(--c-divider);
  border-radius: var(--radius-m);
  background-color: var(--c-surface-1);
}

// quieter than the switch tile on purpose: that one sends the vacuum off now
.kiosk-vacuum-program-switch {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  min-height: 64px;
  padding: 0 var(--sp-2) 0 var(--sp-4);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-m);
  background-color: var(--c-surface-2);
  color: var(--c-text-high);
  text-align: left;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background-color: var(--c-surface-3);
  }

  &--on {
    border-color: var(--c-on-edge);

    .kiosk-vacuum-program-switch-title {
      font-weight: 500;
    }

    .v-icon.kiosk-vacuum-program-switch-icon {
      color: var(--c-on-edge);
    }
  }

  &[aria-disabled='true'] {
    cursor: default;
  }
}

.v-icon.kiosk-vacuum-program-switch-icon {
  flex: none;
  font-size: var(--fs-28);
  color: var(--c-text-medium);
}

.kiosk-vacuum-program-switch-text {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.kiosk-vacuum-program-switch-title {
  font-size: var(--fs-20);
  line-height: 24px;
}

.kiosk-vacuum-program-switch-word {
  font-size: var(--fs-14);
  line-height: 18px;
  color: var(--c-text-medium);
}

// two classes: Vuetify gives every paragraph a margin and every list a padding
.kiosk-vacuum-program .kiosk-vacuum-program-next {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  // two lines of words, and four lines of times still fit below at 1024x600
  min-height: 48px;
  margin: 0;
  padding: 0 var(--sp-1);
  color: var(--c-text-high);
}

.v-icon.kiosk-vacuum-program-next-icon {
  flex: none;
  font-size: var(--fs-28);
  color: var(--c-text-medium);
}

.kiosk-vacuum-program-next--next .v-icon.kiosk-vacuum-program-next-icon {
  color: var(--c-highlight);
}

.kiosk-vacuum-program-next--vacation .v-icon.kiosk-vacuum-program-next-icon,
.kiosk-vacuum-program-next--unloaded .v-icon.kiosk-vacuum-program-next-icon {
  color: var(--c-warning-text);
}

.kiosk-vacuum-program-next-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.kiosk-vacuum-program-next-note {
  font-size: var(--fs-14);
  line-height: 18px;
  color: var(--c-text-medium);
}

.kiosk-vacuum-program-next-main {
  font-size: var(--fs-20);
  line-height: 24px;
}

// the day and the clock time of the next start: the largest words of the card
.kiosk-vacuum-program-next--next .kiosk-vacuum-program-next-main {
  font-size: var(--fs-24);
  font-weight: 500;
  line-height: 28px;
  font-variant-numeric: tabular-nums;
}

.kiosk-vacuum-program-next--vacation .kiosk-vacuum-program-next-main {
  font-weight: 500;
}

// what does not fit is cut, never scrolled: the editor shows all
.kiosk-vacuum-program .kiosk-vacuum-program-times {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  margin: 0;
  padding: 0 var(--sp-1);
  overflow: hidden;
  list-style: none;
}

.kiosk-vacuum-program-time {
  flex: 0 0 auto;
  display: flex;
  align-items: baseline;
  gap: var(--sp-3);
  height: 26px;
  font-size: var(--fs-16);
  color: var(--c-text-high);
  white-space: nowrap;

  &--more {
    font-size: var(--fs-14);
    color: var(--c-text-medium);
  }
}

.kiosk-vacuum-program-time-clock {
  flex: 0 0 52px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.kiosk-vacuum-program-time-days {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--c-text-medium);
}

// the program is off: the times stay, pale
.kiosk-vacuum-program-times--off {
  .kiosk-vacuum-program-time-clock {
    font-weight: 400;
  }

  .kiosk-vacuum-program-time-clock,
  .kiosk-vacuum-program-time-days {
    color: var(--c-text-disabled);
  }
}

// in line with the two buttons of the controls (`KioskVacuumPanel`)
.kiosk-vacuum-program-edit {
  flex: 0 0 auto;
  width: 100%;
}

// the phone: below the controls, as high as its content
@media (max-width: 599px) {
  .kiosk-vacuum-program {
    flex: 0 0 auto;
    gap: var(--sp-2);
    padding: var(--sp-3);
  }

  .kiosk-vacuum-program-switch {
    min-height: 56px;
  }

  .kiosk-vacuum-program .kiosk-vacuum-program-times {
    flex: 0 0 auto;
  }

  .kiosk-vacuum-program-edit.kiosk-vacuum-btn {
    font-size: var(--fs-16);
  }
}
</style>
