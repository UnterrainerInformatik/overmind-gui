<template>
  <button
    type="button"
    class="audio-stream-chip"
    :class="{
      'audio-stream-chip--bar': bar,
      'audio-stream-chip--compact': bar && compact,
      'audio-stream-chip--selected': selected,
      'audio-stream-chip--pulse': pulse
    }"
    :style="{ '--audio-stream-color': stream.color }"
    :data-key="stream.key"
    :aria-pressed="bar ? null : String(selected)"
    :aria-label="bar ? accessibleName : null"
    :disabled="disabled"
    v-on="listeners"
  >
    <span class="audio-stream-chip-band"></span>
    <v-icon :small="!bar" class="audio-stream-chip-kind">{{ kindIcon }}</v-icon>
    <span v-if="!(bar && compact)" class="audio-stream-chip-texts">
      <span class="audio-stream-chip-name">
        <b>{{ stream.name }}</b><template v-if="!bar && roomsText"> · {{ roomsText }}</template>
      </span>
      <span v-if="secondLine" class="audio-stream-chip-title">{{ secondLine }}</span>
    </span>
  </button>
</template>

<script lang="js">
/**
 * One stream of the plan's Audio tool: the main group, a solo room or a web
 * player (openspec change `kiosk-plan-tools`, design D8). A colour band over
 * the full height, the kind's icon, the stream's name and what it plays; the
 * main group names the number of its rooms ("6 Räume"). No controls of its
 * own: a tap selects the stream as the audio bar's target. The selected chip
 * has a light blue edge (change `refine-kiosk-audio-and-chrome`, D1).
 *
 * `bar`: the audio bar's target selector - the same form at the bar's full
 * height, the name in 14 px and below it `subtitle` (the rooms or what plays),
 * `compact` with band and icon only. A tap emits `select` as well.
 */
export default {
  name: 'AudioStreamChip',

  props: {
    // { key, kind, targetId, name, color, playback, volume, roomCount }
    stream: { type: Object, required: true },
    selected: { type: Boolean, default: false },
    pulse: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    bar: { type: Boolean, default: false },
    compact: { type: Boolean, default: false },
    /** the second line of the bar variant */
    subtitle: { type: String, default: null }
  },

  computed: {
    /** The caller's listeners on the button (a tooltip's), and a tap as `select`. */
    listeners () {
      const own = Object.assign({}, this.$listeners)
      delete own.select
      return Object.assign(own, { click: event => this.onClick(event) })
    },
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
      const n = this.stream.roomCount
      return typeof n === 'number' && n > 0 ? this.$tc('page.kiosk.audio.roomCount', n, { n }) : ''
    },
    secondLine () {
      return this.bar ? this.subtitle : this.titleText
    },
    accessibleName () {
      return this.subtitle ? `${this.stream.name}, ${this.subtitle}` : this.stream.name
    }
  },

  methods: {
    onClick (event) {
      if (this.$listeners.click) {
        this.$listeners.click(event)
      }
      this.$emit('select', this.stream.key)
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
  gap: 8px;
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

  // the light blue of a playing station: the chip the bar controls
  &.audio-stream-chip--selected {
    border-color: var(--c-highlight);
    box-shadow: inset 0 0 0 1px var(--c-highlight);
    background-color: var(--c-surface-2);
  }

  &.audio-stream-chip--pulse {
    animation: audio-stream-chip-pulse 0.5s ease-in-out 3;
  }
}

@keyframes audio-stream-chip-pulse {
  0%, 100% { box-shadow: inset 0 0 0 1px var(--c-highlight); }
  50% { box-shadow: inset 0 0 0 4px var(--audio-stream-color), 0 0 10px var(--audio-stream-color); }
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
  flex: 0 0 auto;
  color: var(--c-text-high) !important;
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
  font-size: var(--fs-12);
  line-height: 16px;
  color: var(--c-text-medium);
}

// The audio bar's target selector: the bar's full height, no edge of its own,
// a divider to the cover (change `refine-kiosk-audio-and-chrome`, D2).
.audio-stream-chip.audio-stream-chip--bar {
  height: 100%;
  width: 136px;
  min-width: 0;
  max-width: none;
  gap: 6px;
  padding: 0 6px 0 0;
  border: none;
  border-right: 1px solid var(--c-divider);
  border-radius: 0;
  background-color: transparent;
  box-shadow: none;

  .audio-stream-chip-kind.v-icon {
    font-size: var(--fs-20);
  }

  .audio-stream-chip-name {
    font-size: var(--fs-14);
  }

  &.audio-stream-chip--compact {
    width: auto;
    max-width: 44px;
    gap: 6px;
    padding-right: 6px;
  }
}
</style>
