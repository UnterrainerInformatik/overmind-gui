<template>
  <div class="alarm-list" :class="{ 'alarm-list--compact': compact }">
    <div class="alarm-list-rows">
      <p v-if="alarms.length === 0" class="alarm-list-empty">{{ $t('page.kiosk.alarm.empty') }}</p>
      <div
        v-for="a in shown"
        :key="a.id"
        class="alarm-row"
        :class="{ 'alarm-row--off': !a.enabled }"
        :data-alarm-id="a.id"
      >
        <button
          type="button"
          class="alarm-row-main"
          :aria-label="$t('page.kiosk.alarm.edit', { time: a.time })"
          @click="$emit('edit', a.alarm)"
        >
          <span class="alarm-row-time">{{ a.time }}</span>
          <span class="alarm-row-two">
            <span class="alarm-row-days">{{ a.days }}</span>
            <span class="alarm-row-theme">{{ a.caption }}</span>
          </span>
        </button>
        <button
          type="button"
          class="alarm-row-button alarm-row-mute"
          :class="{ 'alarm-row-button--active': a.muted }"
          :aria-pressed="a.muted ? 'true' : 'false'"
          :aria-label="$t('page.kiosk.alarm.mute', { time: a.time })"
          :disabled="a.busy"
          @click="$emit('change', a.alarm, { muted: !a.muted })"
        >
          <v-icon>{{ a.muted ? 'notifications_off' : 'notifications' }}</v-icon>
        </button>
        <button
          type="button"
          role="switch"
          class="alarm-switch"
          :class="{ 'alarm-switch--on': a.enabled }"
          :aria-checked="a.enabled ? 'true' : 'false'"
          :aria-label="$t('page.kiosk.alarm.alarmAt', { time: a.time })"
          :disabled="a.busy"
          @click="$emit('change', a.alarm, { enabled: !a.enabled })"
        ></button>
        <button
          v-if="!compact"
          type="button"
          class="alarm-row-button alarm-row-delete"
          :aria-label="$t('page.kiosk.alarm.deleteAlarm', { time: a.time })"
          :disabled="a.busy"
          @click="$emit('remove', a.alarm)"
        >
          <v-icon>delete</v-icon>
        </button>
      </div>
    </div>
    <div class="alarm-list-foot">
      <!-- at five no new one is offered: pale from 600 px on, left out on the phone, where the sentence needs the row -->
      <button v-if="!(compact && full)" type="button" class="alarm-button alarm-list-add" :disabled="full" @click="$emit('add')">
        <v-icon>alarm_add</v-icon>
        <span>{{ $t('page.kiosk.alarm.add') }}</span>
      </button>
      <span class="alarm-list-count">{{ full ? $t('page.kiosk.alarm.limit') : $t('page.kiosk.alarm.count', { n: alarms.length, max }) }}</span>
    </div>
  </div>
</template>

<script lang="js">
import { MAX_ALARMS_PER_ROOM } from '@/utils/wakeAlarm'
import { daysLabel, themeLabel } from '@/components/alarm/alarmText'

/**
 * The alarms of one room (openspec change `kiosk-wake-alarm`): per row the
 * time, the days and the theme or the song's title (a tap opens the editor), the bell that takes
 * away the sound only, the on/off switch and delete. It only shows and asks:
 * the page writes (`change`, `remove`) and tells through `pending` what is on
 * its way, which the row shows at once and locks until the server answered.
 * `compact` is the phone's form, without delete in the row.
 */
export default {
  name: 'AlarmList',

  props: {
    /** the room's alarms in the order of the list */
    alarms: { type: Array, required: true },
    themes: { type: Array, default: () => [] },
    /** alarm id → the fields being written */
    pending: { type: Object, default: () => ({}) },
    compact: { type: Boolean, default: false }
  },

  data: () => ({
    max: MAX_ALARMS_PER_ROOM
  }),

  computed: {
    full () {
      return this.alarms.length >= this.max
    },
    shown () {
      return this.alarms.map(alarm => {
        const change = this.pending[alarm.id]
        const now = change ? { ...alarm, ...change } : alarm
        // a song's title stands where the theme's name would
        const theme = alarm.mediaUri ? alarm.mediaName || this.$t('page.kiosk.alarm.ownMusic') : themeLabel(this, alarm.theme, this.themes)
        return {
          id: alarm.id,
          alarm,
          time: alarm.time,
          days: daysLabel(this, alarm.days),
          caption: now.muted ? `${theme} · ${this.$t('page.kiosk.alarm.lightOnly')}` : theme,
          enabled: now.enabled,
          muted: now.muted,
          busy: !!change
        }
      })
    }
  }
}
</script>

<style lang="scss">
.alarm-list {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
}

.alarm-list-rows {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}

.alarm-list-empty {
  margin: 0;
  padding: var(--sp-5);
  font-size: var(--fs-16);
  color: var(--c-text-medium);
}

.alarm-row {
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  height: 76px;
  padding: 0 var(--sp-3) 0 0;
  border-bottom: 1px solid var(--c-divider);
}

// time, days and theme: one button that opens the editor
.alarm-row-main {
  flex: 1 1 auto;
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  min-width: 0;
  height: 100%;
  padding: 0 0 0 var(--sp-5);
  color: var(--c-text-high);
  text-align: left;
  cursor: pointer;

  &:hover {
    background-color: var(--c-hover);
  }

  &:active {
    background-color: var(--c-pressed);
  }
}

.alarm-row-time {
  flex: 0 0 auto;
  width: 96px;
  font-size: var(--fs-28);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.alarm-row-two {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.alarm-row-days,
.alarm-row-theme {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.alarm-row-days {
  font-size: var(--fs-16);
}

.alarm-row-theme {
  font-size: var(--fs-14);
  color: var(--c-text-medium);
}

// switched off: grey, and the switch says so
.alarm-row--off .alarm-row-time,
.alarm-row--off .alarm-row-days {
  color: var(--c-text-disabled);
}

.alarm-row-button {
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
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

  &--active {
    color: var(--c-warning-text);
  }
}

// 8 px more to the switch, so a slip does not delete
.alarm-row-delete {
  margin-left: var(--sp-2);
}

// the switch: 56 x 32 px drawn, 48 px high to the touch
.alarm-switch {
  position: relative;
  flex: 0 0 auto;
  width: 56px;
  height: 32px;
  margin: 8px 4px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-full);
  background-color: var(--c-surface-3);
  cursor: pointer;

  &::before {
    content: '';
    position: absolute;
    top: -9px;
    right: -1px;
    bottom: -9px;
    left: -1px;
  }

  &::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 24px;
    height: 24px;
    border-radius: var(--radius-full);
    background-color: var(--c-text-medium);
    transition: left 0.15s ease-out;
  }

  &--on {
    border-color: var(--c-on-edge);
    background-color: var(--c-on);

    &::after {
      left: 27px;
      background-color: var(--c-text-on-fill);
    }
  }
}

.alarm-row-button:disabled,
.alarm-switch:disabled {
  cursor: default;
}

.alarm-list-foot {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-3) var(--sp-5);
  border-top: 1px solid var(--c-divider);
}

.alarm-list-count {
  margin-left: auto;
  font-size: var(--fs-14);
  color: var(--c-text-medium);
}

// the buttons of the list and the editor: 48 px high, outlined
.alarm-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-2);
  height: 48px;
  padding: 0 var(--sp-4);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-m);
  background-color: var(--c-surface-1);
  color: var(--c-text-high);
  font-size: var(--fs-16);
  white-space: nowrap;
  cursor: pointer;

  .v-icon {
    font-size: var(--fs-24);
    color: inherit;
  }

  &:hover {
    background-color: var(--c-hover);
  }

  &:active {
    background-color: var(--c-pressed);
  }

  &:disabled {
    border-color: var(--c-divider);
    background-color: var(--c-surface-1);
    color: var(--c-text-disabled);
    cursor: default;
  }
}

.alarm-button--primary {
  border-color: var(--c-selected);
  background-color: var(--c-selected);
  color: var(--c-text-on-fill);
  font-weight: 500;

  &:hover,
  &:active {
    background-color: var(--c-selected);
  }
}

.alarm-list--compact {
  .alarm-row {
    gap: var(--sp-2);
    height: 72px;
    padding-right: var(--sp-1);
  }

  .alarm-row-main {
    gap: var(--sp-2);
    padding-left: var(--sp-4);
  }

  .alarm-row-time {
    width: 80px;
  }

  .alarm-list-foot {
    gap: var(--sp-2);
    min-height: 72px;
    padding: var(--sp-3) var(--sp-4);
  }

  .alarm-list-empty {
    padding: var(--sp-4);
  }
}
</style>
