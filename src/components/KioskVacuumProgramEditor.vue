<template>
  <v-dialog
    :value="value"
    :fullscreen="compact"
    content-class="alarm-popup kiosk-vacuum-program-popup"
    scrollable
    :persistent="view === 'slot'"
    @input="$emit('input', $event)"
    @keydown="key"
  >
    <v-card
      v-if="value"
      class="alarm-editor kiosk-vacuum-program-editor"
      :class="['kiosk-vacuum-program-editor--' + view, { 'alarm-editor--compact': compact }]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kiosk-vacuum-program-title"
    >
      <!-- the list of times: a tap on one opens it -->
      <template v-if="view === 'list'">
        <KioskDialogHead
          class="alarm-popup-head"
          close-class="kiosk-vacuum-program-close"
          :title="$t('page.kiosk.vacuum.program.listTitle', { floor: floorName })"
          title-id="kiosk-vacuum-program-title"
          @close="close"
        >
          <template v-slot:after-title><span v-if="listSub && !compact" class="alarm-popup-sub">{{ listSub }}</span></template>
        </KioskDialogHead>
        <div class="alarm-list" :class="{ 'alarm-list--compact': compact }">
          <div class="alarm-list-rows">
            <p v-if="slots.length === 0" class="alarm-list-empty">{{ $t('page.kiosk.vacuum.program.empty') }}</p>
            <div v-for="(slot, i) in rows" :key="i" class="alarm-row" :data-slot="i">
              <button
                type="button"
                class="alarm-row-main"
                :aria-label="$t('page.kiosk.vacuum.program.editSlot', { time: slot.time, days: slot.days })"
                @click="open(i)"
              >
                <span class="alarm-row-time">{{ slot.time }}</span>
                <span class="alarm-row-two">
                  <span class="alarm-row-days">{{ slot.days }}</span>
                </span>
                <v-icon class="kiosk-vacuum-program-chevron" aria-hidden="true">chevron_right</v-icon>
              </button>
              <!-- on the phone the row has no room for it: there it is in the time view -->
              <button
                v-if="!compact"
                type="button"
                class="alarm-row-button alarm-row-delete"
                :aria-label="$t('page.kiosk.vacuum.program.deleteSlot', { time: slot.time, days: slot.days })"
                :disabled="busy"
                @click="$emit('remove', i)"
              >
                <v-icon>delete</v-icon>
              </button>
            </div>
          </div>
          <div class="alarm-list-foot">
            <!-- at 14 no new one is offered: pale from 600 px on, left out on the phone, where the sentence needs the row -->
            <button v-if="!(compact && full)" type="button" class="alarm-button kiosk-vacuum-program-add" :disabled="full || busy" @click="open(null)">
              <v-icon>more_time</v-icon>
              <span>{{ $t('page.kiosk.vacuum.program.add') }}</span>
            </button>
            <span class="alarm-list-count">{{ full ? $t('page.kiosk.vacuum.program.limit', { max }) : $t('page.kiosk.alarm.count', { n: slots.length, max }) }}</span>
          </div>
        </div>
      </template>

      <!-- one time: the wake alarm's wheels and weekday buttons, in the same place -->
      <template v-else>
        <KioskDialogHead
          class="alarm-popup-head"
          close-class="kiosk-vacuum-program-close"
          back
          :title="$t(index === null ? 'page.kiosk.vacuum.program.newTitle' : 'page.kiosk.vacuum.program.slotTitle')"
          title-id="kiosk-vacuum-program-title"
          @back="back"
          @close="close"
        >
          <template v-slot:after-title><span v-if="!compact" class="alarm-popup-sub">{{ floorName }}</span></template>
        </KioskDialogHead>
        <div class="alarm-editor-body">
          <div class="alarm-editor-time">
            <AlarmTimeWheel
              v-model="hour"
              :class="{ 'alarm-wheel--short': compact }"
              :count="24"
              :label="$t('page.kiosk.alarm.hours')"
            ></AlarmTimeWheel>
            <span class="alarm-editor-colon" aria-hidden="true">:</span>
            <AlarmTimeWheel
              v-model="minute"
              :class="{ 'alarm-wheel--short': compact }"
              :count="60"
              :step="5"
              :label="$t('page.kiosk.alarm.minutes')"
            ></AlarmTimeWheel>
          </div>
          <div class="alarm-editor-fields">
            <span id="kiosk-vacuum-program-days" class="alarm-editor-label">{{ $t('page.kiosk.alarm.fieldDays') }}</span>
            <KioskWeekdays v-model="draft.days" labelledby="kiosk-vacuum-program-days" :compact="compact"></KioskWeekdays>
            <!-- always there, so nothing below it moves: what the time does, or why it cannot be saved -->
            <p class="alarm-editor-note kiosk-vacuum-program-sentence" :class="{ 'kiosk-vacuum-program-sentence--warning': !savable }" role="status">
              <v-icon aria-hidden="true">{{ savable ? 'cleaning_services' : 'info' }}</v-icon>
              <span>{{ sentence }}</span>
            </p>
          </div>
        </div>
        <div class="alarm-editor-foot">
          <button v-if="compact && index !== null" type="button" class="alarm-button kiosk-vacuum-program-delete" :disabled="busy" @click="$emit('remove', index)">
            <v-icon>delete</v-icon>
            <span>{{ $t('page.kiosk.alarm.delete') }}</span>
          </button>
          <span class="alarm-editor-fill"></span>
          <button type="button" class="alarm-button alarm-button--primary kiosk-vacuum-program-save" :disabled="!savable || busy" @click="save">
            {{ $t('page.kiosk.alarm.save') }}
          </button>
        </div>
      </template>
    </v-card>
  </v-dialog>
</template>

<script lang="js">
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import KioskWeekdays from '@/components/kiosk/KioskWeekdays.vue'
import AlarmTimeWheel from '@/components/alarm/AlarmTimeWheel.vue'
import { daysLabel } from '@/components/alarm/alarmText'
import { minutesOf, clockOf } from '@/utils/wakeAlarm'
import { MAX_SLOTS, sortSlots, newSlot, canAdd, canSave, programLine, startWhen } from '@/utils/vacuumProgram'

/**
 * The times of one vacuum's program, over the page (openspec change
 * `kiosk-vacuum-program`, design D4): one dialog with two views, as the wake
 * alarm's editor has with its song search.
 *
 * - `list`: a row per time, by clock time; a tap opens it, delete is at the
 *   row's end (on the phone in the time view), "Zeit hinzufügen" and "2 von
 *   14" in the foot. At 14 no further time is offered.
 * - `slot`: one time with the wake alarm's wheels and weekday buttons. A time
 *   needs at least one day; without one "Speichern" cannot be used and the
 *   sentence under the days says why. The back arrow returns to the list
 *   without saving. A tap beside the dialog does not close this view, so a
 *   time that is being set is not lost by a slip; the X and Escape close it.
 *
 * It only collects: `save` carries `{ index, slot }` and `remove` the index,
 * both of the list as shown (sorted), for the page to write at once. The page
 * says how it went: `showList()` after a time was saved or deleted; after a
 * refusal the view stays with its values. `start` is the view it opens with:
 * `add` goes straight to a new time, for a vacuum without times.
 */
export default {
  name: 'KioskVacuumProgramEditor',

  components: { KioskDialogHead, KioskWeekdays, AlarmTimeWheel },

  props: {
    value: { type: Boolean, default: false },
    // the program as `GET /vacuumprograms` sent it, or null
    entry: { type: Object, default: null },
    // the server's switch (`state.programEnabled`); null without times
    enabled: { type: Boolean, default: null },
    floorName: { type: String, required: true },
    // `ground`, `first` or null: for the sentence that names what is cleaned
    floor: { type: String, default: null },
    start: { type: String, default: 'list' },
    /** the phone's form: full screen, delete in the time view */
    compact: { type: Boolean, default: false },
    busy: { type: Boolean, default: false },
    now: { type: Number, required: true }
  },

  data: () => ({
    view: 'list',
    // the time in the time view: its place in the sorted list, null for a new one
    index: null,
    draft: newSlot(),
    max: MAX_SLOTS
  }),

  computed: {
    slots () {
      return sortSlots(this.entry ? this.entry.slots : [])
    },
    rows () {
      return this.slots.map(slot => ({ time: slot.time, days: daysLabel(this, slot.days) }))
    },
    full () {
      return !canAdd(this.slots)
    },
    /** Beside the list's title: why nothing starts, or the next start. */
    listSub () {
      const line = programLine(this.entry, this.enabled, true)
      if (line === 'off') {
        return this.$t('page.kiosk.vacuum.program.line.off')
      }
      if (line === 'vacation') {
        return this.$t('page.kiosk.vacuum.program.subVacation')
      }
      return line === 'next' ? this.$t('page.kiosk.vacuum.program.subNext', { when: this.whenText(this.entry.nextStart) }) : ''
    },
    hour: {
      get () {
        return Math.floor(minutesOf(this.draft.time) / 60)
      },
      set (hour) {
        this.draft.time = clockOf(hour * 60 + this.minute)
      }
    },
    minute: {
      get () {
        return minutesOf(this.draft.time) % 60
      },
      set (minute) {
        this.draft.time = clockOf(this.hour * 60 + minute)
      }
    },
    savable () {
      return canSave(this.draft)
    },
    sentence () {
      if (!this.savable) {
        return this.$t('page.kiosk.vacuum.program.noDay')
      }
      const values = { days: daysLabel(this, this.draft.days), time: this.draft.time }
      return this.floor
        ? this.$t('page.kiosk.vacuum.program.sentence', { ...values, whole: this.$t('page.kiosk.vacuum.program.whole.' + this.floor) })
        : this.$t('page.kiosk.vacuum.program.sentenceNoFloor', values)
    }
  },

  watch: {
    value: {
      immediate: true,
      handler (open) {
        if (open) {
          if (this.start === 'add') {
            this.open(null)
          } else {
            this.view = 'list'
          }
        }
      }
    }
  },

  methods: {
    whenText (nextStart) {
      const when = startWhen(nextStart, this.now)
      const day = when.day === 'today' || when.day === 'tomorrow'
        ? this.$t('page.kiosk.vacuum.program.' + when.day)
        : this.$t('page.kiosk.alarm.day.' + when.day)
      return this.$t('page.kiosk.vacuum.program.when', { day, time: when.time })
    },
    /** The time view for the time at `index` of the list; `null` for a new one. */
    open (index) {
      const slot = index === null ? newSlot() : this.slots[index]
      if (!slot || (index === null && this.full)) {
        return
      }
      this.index = index
      this.draft = { time: slot.time, days: slot.days }
      this.view = 'slot'
    },
    /** For the page: the write went through. */
    showList () {
      this.view = 'list'
    },
    /** Without saving; without times there is no list to go back to. */
    back () {
      if (this.slots.length > 0) {
        this.view = 'list'
      } else {
        this.close()
      }
    },
    close () {
      this.$emit('input', false)
    },
    /** `persistent` keeps Vuetify from closing the time view on Escape, so the editor does it. */
    key (event) {
      if (event.key === 'Escape' && this.view === 'slot') {
        this.close()
      }
    },
    save () {
      if (this.savable && !this.busy) {
        this.$emit('save', { index: this.index, slot: { time: this.draft.time, days: this.draft.days } })
      }
    }
  }
}
</script>

<style lang="scss">
// the list's rows, the frame of the time view and the popup: styles/_time-list.scss

// a row opens: said by the arrow at its end
.v-icon.kiosk-vacuum-program-chevron {
  flex: 0 0 auto;
  margin-right: var(--sp-2);
  font-size: var(--fs-20);
  color: var(--c-text-medium);
}

// two classes: Vuetify gives every paragraph a margin
.alarm-editor-fields .kiosk-vacuum-program-sentence {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  min-height: 24px;
  margin: 0;

  .v-icon {
    flex: 0 0 auto;
    font-size: var(--fs-20);
    color: inherit;
  }

}

.alarm-editor-note.kiosk-vacuum-program-sentence--warning {
  color: var(--c-warning-text);
}
</style>
