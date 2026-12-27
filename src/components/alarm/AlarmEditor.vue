<template>
  <v-dialog
    :value="value"
    :fullscreen="compact"
    content-class="alarm-popup alarm-popup--editor"
    scrollable
    @input="$emit('input', $event)"
  >
    <v-card v-if="draft" class="alarm-editor" :class="{ 'alarm-editor--compact': compact }" role="dialog" aria-modal="true" aria-labelledby="alarm-editor-title">
      <KioskDialogHead
        class="alarm-popup-head"
        close-class="alarm-editor-close"
        :title="$t('page.kiosk.alarm.editorTitle')"
        title-id="alarm-editor-title"
        @close="$emit('input', false)"
      >
        <template v-slot:after-title><span v-if="!compact" class="alarm-popup-sub">{{ room.name }}</span></template>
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
          <span id="alarm-editor-days" class="alarm-editor-label">{{ $t('page.kiosk.alarm.fieldDays') }}</span>
          <div class="alarm-editor-days" role="group" aria-labelledby="alarm-editor-days">
            <button
              v-for="day in days"
              :key="day"
              type="button"
              class="alarm-day"
              :class="{ 'alarm-day--on': chosenDays.includes(day) }"
              :aria-pressed="chosenDays.includes(day) ? 'true' : 'false'"
              :aria-label="$t('page.kiosk.alarm.dayLong.' + day)"
              @click="toggleDay(day)"
            >{{ $t('page.kiosk.alarm.day.' + day) }}</button>
          </div>
          <span v-if="chosenDays.length === 0" class="alarm-editor-note">{{ $t('page.kiosk.alarm.onceSentence') }}</span>

          <span id="alarm-editor-theme" class="alarm-editor-label">{{ $t('page.kiosk.alarm.fieldTheme') }}</span>
          <div class="alarm-editor-themes" role="radiogroup" aria-labelledby="alarm-editor-theme">
            <button
              v-for="theme in offered"
              :key="theme.id"
              type="button"
              role="radio"
              class="alarm-theme"
              :class="{ 'alarm-theme--on': theme.id === draft.theme }"
              :aria-checked="theme.id === draft.theme ? 'true' : 'false'"
              :data-theme="theme.id"
              @click="draft.theme = theme.id"
            >
              <v-icon>{{ theme.icon }}</v-icon>
              <span>{{ theme.label }}</span>
            </button>
          </div>

          <span class="alarm-editor-label">{{ $t('page.kiosk.alarm.fieldVolume') }}</span>
          <div class="alarm-editor-slider">
            <v-slider
              v-model="draft.volume"
              class="alarm-editor-volume"
              :aria-label="$t('page.kiosk.alarm.fieldVolume')"
              :min="0"
              :max="100"
              :step="1"
              :color="sliderColors.color"
              :track-color="sliderColors.trackColor"
              hide-details
              dense
            ></v-slider>
            <span class="alarm-editor-value">{{ draft.volume }}</span>
          </div>

          <span class="alarm-editor-label">{{ $t('page.kiosk.alarm.fieldLead') }}</span>
          <div class="alarm-editor-slider">
            <v-slider
              v-model="draft.lightLeadMinutes"
              class="alarm-editor-lead"
              :aria-label="$t('page.kiosk.alarm.fieldLead')"
              :min="minLead"
              :max="maxLead"
              :step="1"
              :color="sliderColors.color"
              :track-color="sliderColors.trackColor"
              hide-details
              dense
            ></v-slider>
            <span class="alarm-editor-value">{{ $t('page.kiosk.alarm.leadValue', { n: draft.lightLeadMinutes }) }}</span>
          </div>
          <span class="alarm-editor-note alarm-editor-lead-times">{{ $t('page.kiosk.alarm.leadSentence', lead) }}</span>
        </div>
      </div>

      <div class="alarm-editor-foot">
        <button type="button" class="alarm-button alarm-editor-preview" :disabled="busy" @click="$emit('preview', { theme: draft.theme, volume: draft.volume })">
          <v-icon>play_arrow</v-icon>
          <span>{{ compact ? $t('page.kiosk.alarm.preview') : $t('page.kiosk.alarm.previewRoom', { room: room.name }) }}</span>
        </button>
        <!-- on the phone the row has no room for it -->
        <button v-if="compact && alarm" type="button" class="alarm-button alarm-editor-delete" :disabled="busy" @click="$emit('remove', alarm)">
          <v-icon>delete</v-icon>
          <span>{{ $t('page.kiosk.alarm.delete') }}</span>
        </button>
        <span class="alarm-editor-fill"></span>
        <button type="button" class="alarm-button alarm-button--primary alarm-editor-save" :disabled="busy" @click="save">
          {{ $t('page.kiosk.alarm.save') }}
        </button>
      </div>
    </v-card>
  </v-dialog>
</template>

<script lang="js">
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import AlarmTimeWheel from '@/components/alarm/AlarmTimeWheel.vue'
import { themeLabel, themeIcon } from '@/components/alarm/alarmText'
import { volumeSliderColors } from '@/utils/audioVolumeColors'
import {
  DAYS, MIN_LIGHT_LEAD_MINUTES, MAX_LIGHT_LEAD_MINUTES,
  bodyOf, newAlarm, parseDays, formatDays, leadTimes, minutesOf, clockOf
} from '@/utils/wakeAlarm'

/**
 * Sets one alarm (openspec change `kiosk-wake-alarm`): two wheels for the
 * time, seven round weekday buttons (none = once), the themes of the server
 * under their German names, the volume and the lead time of the light as
 * sliders, and below them the three clock times that follow. Nothing needs a
 * keyboard. "Vorschau" names the room, so nobody is woken by mistake. Saving
 * switches the alarm on: who sets a time wants to be woken.
 *
 * The editor only collects: `save` carries the whole alarm for the page to
 * write. `alarm` is null for a new one.
 */
export default {
  name: 'AlarmEditor',

  components: { KioskDialogHead, AlarmTimeWheel },

  props: {
    value: { type: Boolean, default: false },
    alarm: { type: Object, default: null },
    room: { type: Object, required: true },
    themes: { type: Array, default: () => [] },
    /** the phone's form: full screen, delete in the foot */
    compact: { type: Boolean, default: false },
    busy: { type: Boolean, default: false }
  },

  data: () => ({
    draft: null,
    days: DAYS,
    minLead: MIN_LIGHT_LEAD_MINUTES,
    maxLead: MAX_LIGHT_LEAD_MINUTES
  }),

  computed: {
    sliderColors () {
      return volumeSliderColors()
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
    chosenDays () {
      return parseDays(this.draft.days)
    },
    /** The server's themes; the alarm's own too when the server no longer lists it. */
    offered () {
      const ids = this.themes.map(t => t.id)
      if (!ids.includes(this.draft.theme)) {
        ids.push(this.draft.theme)
      }
      return ids.map(id => ({ id, label: themeLabel(this, id, this.themes), icon: themeIcon(id) }))
    },
    lead () {
      return leadTimes(this.draft.time, this.draft.lightLeadMinutes)
    }
  },

  watch: {
    value: {
      immediate: true,
      handler (open) {
        if (open) {
          this.draft = this.alarm ? bodyOf(this.alarm) : newAlarm(this.room.audioRoomId, this.themes)
        }
      }
    }
  },

  methods: {
    toggleDay (day) {
      const days = this.chosenDays
      this.draft.days = formatDays(days.includes(day) ? days.filter(d => d !== day) : [...days, day])
    },
    save () {
      this.$emit('save', bodyOf(this.draft, { enabled: true }))
    }
  }
}
</script>

<style lang="scss">
@import '@/styles/_slider.scss';

.alarm-editor.v-card {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.alarm-editor-body {
  flex: 1 1 auto;
  display: grid;
  grid-template-columns: 300px 1fr;
  min-height: 0;
  overflow-y: auto;
}

.alarm-editor-time {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-2);
  padding: var(--sp-4) var(--sp-5);
}

// not 48 px: that step is for the chosen digits only
.alarm-editor-colon {
  font-size: var(--fs-28);
  font-weight: 500;
  color: var(--c-text-high);
}

.alarm-editor-fields {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  padding: var(--sp-4) var(--sp-5);
  border-left: 1px solid var(--c-divider);
}

.alarm-editor-label {
  margin-top: 2px;
  font-size: var(--fs-12);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--c-text-medium);
}

.alarm-editor-note {
  font-size: var(--fs-14);
  color: var(--c-text-medium);
}

.alarm-editor-days,
.alarm-editor-themes {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
}

.alarm-day,
.alarm-theme {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  border: 1px solid var(--c-border);
  color: var(--c-text-high);
  font-size: var(--fs-16);
  cursor: pointer;

  &:hover {
    background-color: var(--c-hover);
  }
}

.alarm-day {
  width: 48px;
  border-radius: var(--radius-full);
}

.alarm-theme {
  gap: var(--sp-2);
  padding: 0 var(--sp-4);
  border-radius: var(--radius-m);

  .v-icon {
    font-size: var(--fs-20);
    color: inherit;
  }
}

// chosen: the On fill, its edge and bold, so not by colour alone
.alarm-day--on,
.alarm-theme--on {
  border-color: var(--c-on-edge);
  background-color: var(--c-on);
  color: var(--c-text-on-fill);
  font-weight: 500;

  &:hover {
    background-color: var(--c-on);
  }
}

.alarm-editor-slider {
  display: grid;
  grid-template-columns: 1fr 96px;
  align-items: center;
  gap: var(--sp-4);
  height: 44px;

  @include kiosk-slider(24px);
}

.alarm-editor-value {
  font-size: var(--fs-16);
  font-weight: 500;
  text-align: right;
  color: var(--c-text-high);
}

.alarm-editor-foot {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-3) var(--sp-5);
  border-top: 1px solid var(--c-divider);
}

.alarm-editor-fill {
  flex: 1 1 auto;
}

// the phone: time above, the settings below, everything in one column
.alarm-editor--compact {
  .alarm-editor-body {
    grid-template-columns: 1fr;
    align-content: start;
  }

  .alarm-editor-time {
    padding: var(--sp-3) var(--sp-4);
  }

  .alarm-editor-fields {
    gap: var(--sp-2);
    padding: var(--sp-3) var(--sp-4);
    border-left: 0;
    border-top: 1px solid var(--c-divider);
  }

  .alarm-editor-days {
    flex-wrap: nowrap;
    gap: 6px;
  }

  .alarm-day {
    flex: 0 1 44px;
    width: auto;
    min-width: 0;
    height: 44px;
  }

  .alarm-theme {
    padding: 0 var(--sp-3);
  }

  .alarm-editor-slider {
    grid-template-columns: 1fr 64px;
    gap: var(--sp-3);
  }

  .alarm-editor-foot {
    gap: var(--sp-2);
    padding: var(--sp-3) var(--sp-4);
  }

  .alarm-editor-foot .alarm-button {
    padding: 0 var(--sp-3);
  }
}
</style>
