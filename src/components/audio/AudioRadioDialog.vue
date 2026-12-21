<template>
  <v-dialog
    ref="dialog"
    :value="value"
    :fullscreen="$vuetify.breakpoint.xsOnly"
    content-class="kiosk-audio-popup kiosk-audio-popup--radio"
    scrollable
    @input="$emit('input', $event)"
  >
    <v-card class="audio-radio-dialog">
      <KioskDialogHead
        class="audio-dialog-title"
        close-class="audio-dialog-close"
        :title="$t('page.kiosk.audio.radio')"
        @close="$emit('input', false)"
      >
        <template v-slot:after-title><AudioTargetMark :target="target"></AudioTargetMark></template>
      </KioskDialogHead>

      <v-card-text class="audio-radio-body">
        <KioskListState
          class="audio-radio-state"
          :loading="loading"
          :error="failed"
          :empty="!loading && stations.length === 0"
          :content="stations.length > 0"
          :empty-text="$t('page.kiosk.audio.noStations')"
          :error-text="$t('page.kiosk.audio.loadFailed')"
          tiles
          :tile-size="120"
          :rows="6"
          @retry="load"
        >
        <div class="audio-radio-grid" :class="`audio-radio-grid--${columns}`">
          <button
            v-for="(station, index) in stations"
            :key="`s-${index}`"
            type="button"
            class="audio-radio-tile"
            :class="{ 'audio-radio-tile--playing': isPlaying(station) }"
            :data-index="index"
            :aria-label="shortName(station)"
            :aria-current="isPlaying(station) ? 'true' : null"
            @click="play(station)"
          >
            <AudioThumb class="audio-radio-image" kind="station" :name="shortName(station)" :image-url="station.imageUrl" :size="64"></AudioThumb>
            <span class="audio-radio-name">{{ shortName(station) }}</span>
            <AudioPlayingBars v-if="isPlaying(station)" class="audio-radio-bars" :playing="targetPlaying"></AudioPlayingBars>
          </button>
        </div>
        </KioskListState>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script lang="js">
import { audioBarPopup } from '@/mixins/audioBarPopup'
import { singleton as audioService } from '@/utils/webservices/audioService'
import { audioCommand } from '@/mixins/audioCommand'
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import KioskListState from '@/components/kiosk/KioskListState.vue'
import AudioThumb from '@/components/audio/AudioThumb.vue'
import AudioPlayingBars from '@/components/audio/AudioPlayingBars.vue'
import AudioTargetMark from '@/components/audio/AudioTargetMark.vue'
import { stationName } from '@/utils/audioNames'

/**
 * The radio quick select (openspec changes `kiosk-audio-bar` and
 * `radio-quick-select-twelve-tiles`): up to twelve stations in the order the
 * server sends them, laid out so all twelve fit without scrolling. A tap plays the station on the
 * bar's target and closes the dialog.
 *
 * Change `refine-kiosk-audio-and-chrome` (D6): the popup has the width of the
 * other popups, tiles in four, three or two columns, names cut at the first
 * " | " on up to two lines, a grey tile for a station without logo, and the
 * station the target plays marked with the light blue edge and the playing bars.
 */
export default {
  name: 'AudioRadioDialog',

  components: { KioskDialogHead, KioskListState, AudioThumb, AudioPlayingBars, AudioTargetMark },

  mixins: [audioCommand, audioBarPopup],

  props: {
    value: { type: Boolean, default: false },
    target: { type: Object, default: null }
  },

  data: () => ({
    stations: [],
    loading: false,
    // what the last load threw, null when fine
    failed: null
  }),

  computed: {
    /** 4 columns from 960 px, 3 from 600 px, 2 below. */
    columns () {
      const bp = this.$vuetify.breakpoint
      return bp.mdAndUp ? 4 : bp.smAndUp ? 3 : 2
    },
    playback () {
      return this.target ? this.target.playback : null
    },
    targetPlaying () {
      return !!this.playback && this.playback.state === 'playing'
    }
  },

  watch: {
    value (open) {
      if (open) {
        this.load()
      }
    }
  },

  methods: {
    shortName (station) {
      return stationName(station.name)
    },
    /** The station the target plays: its URI is the target's source or track URI. */
    isPlaying (station) {
      const p = this.playback
      if (!p || !station.uri || p.state === 'idle') {
        return false
      }
      return station.uri === p.sourceUri || (!!p.track && station.uri === p.track.uri)
    },
    async load () {
      this.loading = true
      try {
        this.stations = await audioService.getRadio()
        this.failed = null
      } catch (err) {
        this.failed = err
      } finally {
        this.loading = false
      }
    },
    play (station) {
      if (!this.target) {
        return
      }
      const targetId = this.target.targetId
      this.$emit('input', false)
      this.runAudioCommand(() => audioService.playMedia(targetId, station.uri))
    }
  }
}
</script>

<style lang="scss">
.v-dialog > .v-card.audio-radio-dialog > .audio-radio-body.v-card__text {
  padding: 8px 12px 12px;
}

// D6: equal columns; four tiles of 228 x 128 px at 1024 px
.audio-radio-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;

  &.audio-radio-grid--3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  &.audio-radio-grid--2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.audio-radio-tile {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 128px;
  min-width: 0;
  padding: 8px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-m);
  background-color: var(--c-surface-1);
  color: var(--c-text-high);

  .audio-radio-image.audio-thumb {
    flex: 0 0 auto;
    border-radius: var(--radius-s);

    img {
      object-fit: contain;
    }
  }

  // the station the target plays: the light blue edge and the bars
  &.audio-radio-tile--playing {
    border-color: var(--c-highlight);
    box-shadow: inset 0 0 0 1px var(--c-highlight);
    background-color: var(--c-surface-2);
  }
}

.audio-radio-bars {
  position: absolute;
  top: 8px;
  right: 8px;
}

// up to two lines, cut with an ellipsis only after the second
.audio-radio-name {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  max-width: 100%;
  overflow: hidden;
  font-size: var(--fs-14);
  line-height: 18px;
  text-align: center;
  overflow-wrap: anywhere;
}
</style>
