<template>
  <button
    v-if="mark.kind === 'running'"
    type="button"
    class="alarm-stop"
    :aria-label="$t('page.kiosk.alarm.stopRoom', { room: room.name })"
    @click="$emit('stop')"
  >
    <v-icon>alarm_off</v-icon>
    <span>{{ $t('page.kiosk.alarm.stop') }}</span>
  </button>
  <button
    v-else
    type="button"
    class="alarm-mark"
    :class="`alarm-mark--${mark.kind}`"
    :aria-label="name"
    @click="$emit('open')"
  >
    <template v-if="mark.kind === 'none'">
      <v-icon class="alarm-mark-plus">alarm_add</v-icon>
    </template>
    <template v-else>
      <span class="alarm-mark-time">
        <span class="alarm-mark-digits">{{ mark.time }}</span>
        <v-icon v-if="mark.muted" class="alarm-mark-muted">notifications_off</v-icon>
      </span>
      <span class="alarm-mark-line">{{ line }}</span>
      <span v-if="mark.more > 0" class="alarm-mark-more">+{{ mark.more }}</span>
    </template>
  </button>
</template>

<script lang="js">
import { leftText } from '@/components/alarm/alarmText'

/**
 * What a room of the alarm map shows in its centre (openspec change
 * `kiosk-wake-alarm`; the rules are `roomMark()` in src/utils/wakeAlarm.ts):
 * the next wake time in 28 px with the time left and "+n" for further alarms,
 * a crossed bell when it wakes with light only, the earliest time struck
 * through with "aus" when all are switched off, a plus sign without alarms,
 * and the button "Stopp" while an alarm or a preview runs: filled in the On
 * colour, not red, because an alarm clock is no alarm. While the house is
 * away, "pausiert" stands in place of the time left.
 */
export default {
  name: 'AlarmRoomMark',

  props: {
    room: { type: Object, required: true },
    /** `RoomMark` of src/utils/wakeAlarm.ts */
    mark: { type: Object, required: true },
    suspended: { type: Boolean, default: false },
    now: { type: Number, required: true }
  },

  computed: {
    line () {
      if (this.mark.kind === 'off') {
        return this.$t('page.kiosk.alarm.off')
      }
      if (this.mark.kind !== 'next') {
        return ''
      }
      return this.suspended ? this.$t('page.kiosk.alarm.paused') : leftText(this, this.mark.ringAt, this.now)
    },
    /** The room's name with everything the mark shows. */
    name () {
      const mark = this.mark
      if (mark.kind === 'none') {
        return `${this.room.name}: ${this.$t('page.kiosk.alarm.roomNone')}`
      }
      const parts = [mark.time, this.line]
      if (mark.muted) {
        parts.push(this.$t('page.kiosk.alarm.lightOnly'))
      }
      if (mark.more > 0) {
        parts.push(`+${mark.more}`)
      }
      return `${this.room.name}: ${parts.filter(Boolean).join(', ')}`
    }
  }
}
</script>

<style lang="scss">
// may reach over the room's edge: the bedroom is about 100 px wide
.alarm-mark {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 44px;
  min-height: 44px;
  padding: 6px 12px;
  border-radius: var(--radius-m);
  background-color: var(--c-scrim);
  color: var(--c-text-high);
  white-space: nowrap;
  text-align: center;
  cursor: pointer;
}

.alarm-mark-time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--fs-28);
  font-weight: 500;
  line-height: 32px;
  font-variant-numeric: tabular-nums;
  color: var(--c-text-on-fill);
}

.v-icon.alarm-mark-muted {
  font-size: var(--fs-24);
  color: var(--c-text-medium);
}

.alarm-mark-line {
  font-size: var(--fs-14);
  line-height: 18px;
}

.alarm-mark-more {
  font-size: var(--fs-14);
  line-height: 18px;
  color: var(--c-text-medium);
}

// all switched off: struck through and grey, with the word "aus"
.alarm-mark--off .alarm-mark-digits {
  color: var(--c-text-medium);
  text-decoration: line-through;
}

.alarm-mark--none {
  justify-content: center;
  padding: var(--sp-2);
  border: 1px solid var(--c-border);
}

.v-icon.alarm-mark-plus {
  font-size: var(--fs-28);
  color: var(--c-highlight);
}

.alarm-stop {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 72px;
  padding: 0 var(--sp-5);
  border: 2px solid var(--c-on-edge);
  border-radius: var(--radius-m);
  background-color: var(--c-on);
  color: var(--c-text-on-fill);
  font-size: var(--fs-24);
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;

  .v-icon {
    font-size: var(--fs-28);
    color: inherit;
  }

  &:active {
    background-color: var(--c-on-strong);
  }
}
</style>
