<template>
  <div class="audio-balance-panel" :data-room-id="room.id" @click.stop @pointerdown.stop>
    <div class="audio-balance-panel-head">
      <v-icon small class="audio-balance-panel-icon">tune</v-icon>
      <span class="audio-balance-panel-title">{{ $t('page.kiosk.audio.plan.tools.balance') }} · {{ room.name }}</span>
      <v-spacer></v-spacer>
      <v-btn icon small class="audio-balance-panel-close" :aria-label="$t('page.kiosk.audio.close')" @click="$emit('close')">
        <v-icon>close</v-icon>
      </v-btn>
    </div>
    <div class="audio-balance-panel-speakers">
      <div
        v-for="speaker in room.speakers"
        :key="speaker.playerId"
        class="audio-balance-speaker"
        :class="{ 'audio-balance-speaker--disabled': !usable(speaker) }"
        :data-player-id="speaker.playerId"
      >
        <span class="audio-balance-speaker-name" :title="speaker.name">{{ labelOf(speaker) }}</span>
        <v-slider
          class="audio-balance-speaker-volume"
          :aria-label="$t('control.volumeOf', { name: speaker.name })"
          :value="shownOf(speaker) !== null ? shownOf(speaker) : 0"
          :disabled="!usable(speaker)"
          :color="volumeColor"
          :track-color="volumeTrackColor"
          min="0"
          max="100"
          step="1"
          hide-details
          dense
          @start="level => levels.start(keyOf(speaker), level)"
          @input="level => levels.move(keyOf(speaker), level)"
          @end="level => finish(speaker, level)"
          @change="level => finish(speaker, level)"
        ></v-slider>
        <span v-if="usable(speaker)" class="audio-balance-speaker-value">{{ shownOf(speaker) }}</span>
        <span v-else class="audio-balance-speaker-value audio-balance-speaker-missing">{{ $t('page.kiosk.audio.plan.balance.missing') }}</span>
      </div>
    </div>
  </div>
</template>

<script lang="js">
import { volumeSliderColors } from '@/utils/audioVolumeColors'
import { singleton as audioService } from '@/utils/webservices/audioService'
import { audioCommand } from '@/mixins/audioCommand'
import { createHeldLevels } from '@/utils/heldLevels'
import { speakerLabel } from '@/utils/audioNames'

/**
 * The audio plan popup's balance panel for one group room (openspec change
 * `kiosk-audio-plan-balance-tool`, design D2/D3): one slider per speaker in the
 * server's order, sent live while dragged to the speaker volume route with the
 * shared hold logic, a failure reported only for the released level. A speaker
 * that is unavailable or reports no level gets a disabled slider. The dialog
 * decides when it closes; `close` asks it to.
 *
 * Change `refine-kiosk-audio-and-chrome` (D7): the room's name stands once, in
 * the head after the tool's name; a row is named by the speaker's position
 * ("Rechts"), rows are 52 px, and a missing speaker shows "fehlt" and no thumb.
 */
export default {
  name: 'AudioBalancePanel',

  mixins: [audioCommand],

  props: {
    // an AudioRoom with `balanceSupported` and at least two speakers
    room: { type: Object, required: true }
  },

  computed: {
    // shared kiosk volume slider accent (src/utils/audioVolumeColors.js)
    volumeColor () {
      return volumeSliderColors().color
    },
    volumeTrackColor () {
      return volumeSliderColors().trackColor
    }
  },

  watch: {
    room: {
      immediate: true,
      handler (room) {
        room.speakers.forEach(s => this.levels.observe(this.keyOf(s), s.volume))
      }
    }
  },

  methods: {
    labelOf (speaker) {
      return speakerLabel(speaker.name, this.room.name)
    },
    keyOf (speaker) {
      return `speaker:${this.room.id}:${speaker.playerId}`
    },
    usable (speaker) {
      return speaker.available && speaker.volume !== null
    },
    shownOf (speaker) {
      return this.levels.shown(this.keyOf(speaker), speaker.volume)
    },
    /** Release fires `end` and `change`; the sender sends the level once. */
    finish (speaker, level) {
      this.levels.finish(this.keyOf(speaker), level, call => this.runAudioCommand(call))
    }
  },

  beforeCreate () {
    // not reactive: one live sender and hold per speaker; before `created`, as the
    // immediate `room` watcher already observes
    this.levels = createHeldLevels(key => {
      const playerId = key.substring(`speaker:${this.room.id}:`.length)
      const roomId = this.room.id
      return level => audioService.setSpeakerVolume(roomId, playerId, level)
    })
  },

  beforeDestroy () {
    this.levels.destroy()
  }
}
</script>

<style lang="scss">
@import '@/styles/_slider.scss';

.audio-balance-panel {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  // as tall as its speakers need, at most the strip
  max-height: calc(100% - 16px);
  z-index: 2;
  display: flex;
  flex-direction: column;
  margin: 8px;
  border-radius: var(--radius-m);
  overflow: hidden;
  background-color: var(--c-surface-2);
  box-shadow: var(--shadow-2);
  cursor: default;
}

.audio-balance-panel-head {
  display: flex;
  align-items: center;
  flex: 0 0 48px;
  padding: 0 2px 0 12px;
  border-bottom: 1px solid var(--c-divider);

  .audio-balance-panel-icon.v-icon {
    margin-right: 6px;
  }

  .audio-balance-panel-title {
    font-size: var(--fs-16);
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .audio-balance-panel-close.v-btn {
    width: 44px;
    height: 44px;
  }
}

.audio-balance-panel-speakers {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 4px 12px;
}

.audio-balance-speaker {
  display: flex;
  align-items: center;
  min-height: 52px;
  // the one slider form, 24 px thumb; a missing speaker without one (change `refine-kiosk-audio-and-chrome`, D1, D7)
  @include kiosk-slider(24px, 6px, true);

  .audio-balance-speaker-name {
    flex: 0 1 40%;
    max-width: 220px;
    min-width: 0;
    font-size: var(--fs-14);
    line-height: 16px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .audio-balance-speaker-volume {
    flex: 1 1 auto;
    min-width: 80px;
    margin: 0 0 0 8px;
  }

  .audio-balance-speaker-value {
    flex: 0 0 40px;
    text-align: right;
    font-size: var(--fs-14);
    font-variant-numeric: tabular-nums;
  }

  &.audio-balance-speaker--disabled .audio-balance-speaker-name,
  .audio-balance-speaker-missing {
    color: var(--c-text-disabled);
  }
}

// phone: the name on its own line, so the part that tells the speakers apart is not cut off
@media (max-width: 599px) {
  .audio-balance-speaker {
    flex-wrap: wrap;
    padding-top: 4px;

    .audio-balance-speaker-name {
      flex: 0 0 100%;
      max-width: none;
    }

    .audio-balance-speaker-volume {
      margin-left: 0;
    }
  }
}
</style>
