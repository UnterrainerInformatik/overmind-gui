<template>
  <v-dialog
    :value="value"
    max-width="640"
    :fullscreen="$vuetify.breakpoint.xsOnly"
    scrollable
    @input="$emit('input', $event)"
  >
    <v-card class="audio-radio-dialog">
      <KioskDialogHead
        class="audio-dialog-title"
        close-class="audio-dialog-close"
        :title="$t('page.kiosk.audio.radio')"
        @close="$emit('input', false)"
      ></KioskDialogHead>

      <v-card-text>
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
        <div class="audio-radio-grid" :class="{ 'audio-radio-grid--xs': $vuetify.breakpoint.xsOnly }">
          <button
            v-for="(station, index) in stations"
            :key="`s-${index}`"
            type="button"
            class="audio-radio-tile"
            :data-index="index"
            @click="play(station)"
          >
            <v-img v-if="station.imageUrl" :src="station.imageUrl" class="audio-radio-image" contain></v-img>
            <v-icon v-else large class="audio-radio-image">radio</v-icon>
            <span class="audio-radio-name">{{ station.name }}</span>
          </button>
        </div>
        </KioskListState>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script lang="js">
import { singleton as audioService } from '@/utils/webservices/audioService'
import { audioCommand } from '@/mixins/audioCommand'
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import KioskListState from '@/components/kiosk/KioskListState.vue'

/**
 * The radio quick select (openspec changes `kiosk-audio-bar` and
 * `radio-quick-select-twelve-tiles`): up to twelve stations in the order the
 * server sends them, laid out so all twelve fit without scrolling. A tap plays the station on the
 * bar's target and closes the dialog.
 */
export default {
  name: 'AudioRadioDialog',

  components: { KioskDialogHead, KioskListState },

  mixins: [audioCommand],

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

  watch: {
    value (open) {
      if (open) {
        this.load()
      }
    }
  },

  methods: {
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
.audio-radio-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 8px;

  // Three columns instead of two on a phone, so twelve stations are 4 rows.
  &.audio-radio-grid--xs {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
}

.audio-radio-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px;
  min-height: 110px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-s);
  color: inherit;

  .audio-radio-image {
    width: 64px;
    height: 64px;
    flex: 0 0 auto;
  }
}

.audio-radio-name {
  margin-top: 6px;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
