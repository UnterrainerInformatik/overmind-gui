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
