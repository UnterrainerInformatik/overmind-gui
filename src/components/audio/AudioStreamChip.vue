<template>
  <button
    type="button"
    class="audio-stream-chip"
    :class="{
      'audio-stream-chip--selected': selected,
      'audio-stream-chip--pulse': pulse
    }"
    :style="{ '--audio-stream-color': stream.color }"
    :data-key="stream.key"
    :aria-pressed="String(selected)"
    :disabled="disabled"
    @click="$emit('select', stream.key)"
  >
    <span class="audio-stream-chip-band"></span>
    <v-icon small class="audio-stream-chip-kind">{{ kindIcon }}</v-icon>
    <span class="audio-stream-chip-texts">
      <span class="audio-stream-chip-name">
        <b>{{ stream.name }}</b><template v-if="roomsText"> · {{ roomsText }}</template>
      </span>
      <span class="audio-stream-chip-title">{{ titleText }}</span>
    </span>
    <v-icon v-if="selected" small class="audio-stream-chip-check" :aria-label="$t('page.kiosk.audio.plan.selected')">check_circle</v-icon>
  </button>
</template>

<script lang="js">
/**
 * One stream of the plan's Audio tool: the main group, a solo room or a web
 * player (openspec change `kiosk-plan-tools`, design D8, replacing the stream
 * card). Colour, icon, name, what it plays, and for the main group the rooms
 * that play it. No controls of its own: a tap selects the stream as the audio
 * bar's target, whose controls then operate it.
 */
export default {
  name: 'AudioStreamChip',

  props: {
    // { key, kind, targetId, name, color, playback, volume, rooms }
    stream: { type: Object, required: true },
    selected: { type: Boolean, default: false },
    pulse: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false }
  },

  computed: {
    track () {
      return this.stream.playback ? this.stream.playback.track : null
    },
    kindIcon () {
      const kind = this.stream.kind
      return kind === 'main' ? 'speaker_group' : kind === 'player' ? 'devices' : 'speaker'
    },
    titleText () {
      if (!this.track || !this.track.title) {
        return this.$t('page.kiosk.audio.nothingPlaying')
      }
      return this.track.artist ? `${this.track.title} · ${this.track.artist}` : this.track.title
    },
    roomsText () {
      return this.stream.rooms && this.stream.rooms.length ? this.stream.rooms.join(', ') : ''
    }
  }
}
</script>

<style lang="scss">
.audio-stream-chip {
  position: relative;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 44px;
  max-width: 280px;
  min-width: 120px;
  padding: 0 10px 0 0;
  overflow: hidden;
  border-radius: var(--radius-m);
  border: 1px solid var(--c-border);
  background-color: var(--c-surface-1);
  color: var(--c-text-high);
  text-align: left;
  cursor: pointer;
  transition: box-shadow 0.2s;

  &:disabled {
    opacity: 0.5;
    cursor: default;
  }

  &.audio-stream-chip--selected {
    box-shadow: inset 0 0 0 2px var(--audio-stream-color);
    background-color: var(--c-surface-2);
  }

  &.audio-stream-chip--pulse {
    animation: audio-stream-chip-pulse 0.5s ease-in-out 3;
  }
}

@keyframes audio-stream-chip-pulse {
  0%, 100% { box-shadow: inset 0 0 0 2px var(--audio-stream-color); }
  50% { box-shadow: inset 0 0 0 5px var(--audio-stream-color), 0 0 10px var(--audio-stream-color); }
}

@media (prefers-reduced-motion: reduce) {
  .audio-stream-chip.audio-stream-chip--pulse {
    animation: none;
    box-shadow: inset 0 0 0 4px var(--audio-stream-color);
  }
}

.audio-stream-chip-band {
  align-self: stretch;
  flex: 0 0 6px;
  background-color: var(--audio-stream-color);
}

.audio-stream-chip-kind.v-icon {
  color: var(--audio-stream-color) !important;
}

.audio-stream-chip-texts {
  display: flex;
  flex-direction: column;
  min-width: 0;

  > span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.audio-stream-chip-name {
  font-size: var(--fs-14);
  line-height: 17px;
  color: var(--c-text-medium);

  b {
    font-weight: 500;
    color: var(--c-text-high);
  }
}

.audio-stream-chip-title {
  font-size: 12px;
  line-height: 16px;
  color: var(--c-text-medium);
}

.audio-stream-chip-check.v-icon {
  flex: 0 0 auto;
  color: var(--audio-stream-color) !important;
}
</style>
