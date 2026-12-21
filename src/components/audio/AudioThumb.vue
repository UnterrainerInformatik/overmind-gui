<template>
  <span class="audio-thumb" :class="{ 'audio-thumb--empty': showsSymbol }" :style="{ width: `${size}px`, height: `${size}px` }">
    <img v-if="picture && !imageFailed" :src="picture" loading="lazy" alt="" @error="imageFailed = true">
    <v-icon
      v-else-if="showsSymbol"
      class="audio-thumb-symbol"
      :style="{ fontSize: symbolSize }"
    >{{ symbol }}</v-icon>
    <span
      v-else
      class="audio-thumb-placeholder"
      :style="{ backgroundColor: color, fontSize: initialsSize }"
    >{{ initials }}</span>
  </span>
</template>

<script lang="js">
import { initialsOf, placeholderColor } from '@/utils/audiobooks'
import { ownImage } from '@/utils/audioNames'

const SYMBOLS = { track: 'music_note', playlist: 'queue_music', station: 'radio' }

/**
 * A small square picture of an audio entry. With a `kind` (track, playlist,
 * station) an entry without a picture of its own - Music Assistant's stand-in
 * counts as none - shows a grey tile with the symbol of its kind (openspec
 * change `refine-kiosk-audio-and-chrome`, D1). Without a `kind` it shows the
 * placeholder colour with the entry's initials, as in the audiobooks popup
 * (change `kiosk-audiobooks-list`, D1). A picture that fails to load is
 * treated as missing. Progress and the played mark belong to the row.
 */
export default {
  name: 'AudioThumb',

  props: {
    name: { type: String, default: '' },
    imageUrl: { type: String, default: null },
    size: { type: Number, default: 40 },
    /** 'track' | 'playlist' | 'station': grey tile with a symbol instead of initials */
    kind: { type: String, default: null }
  },

  data: () => ({
    imageFailed: false
  }),

  computed: {
    picture () {
      return ownImage(this.imageUrl)
    },
    showsSymbol () {
      return this.kind !== null && (!this.picture || this.imageFailed)
    },
    symbol () {
      return SYMBOLS[this.kind] || SYMBOLS.track
    },
    // half the tile
    symbolSize () {
      return `${Math.round(this.size / 2)}px`
    },
    // 40 % of the thumbnail, snapped to the type scale (12 to 28 px)
    initialsSize () {
      const want = this.size * 0.4
      const steps = [12, 14, 16, 20, 24, 28]
      const best = steps.reduce((a, b) => Math.abs(b - want) < Math.abs(a - want) ? b : a)
      return 'var(--fs-' + best + ')'
    },
    color () {
      return placeholderColor(this.name)
    },
    initials () {
      return initialsOf(this.name)
    }
  },

  watch: {
    imageUrl () {
      this.imageFailed = false
    }
  }
}
</script>

<style lang="scss">
.audio-thumb {
  position: relative;
  display: block;
  flex: 0 0 auto;
  border-radius: var(--radius-s);
  overflow: hidden;
  background-color: var(--c-surface-3);

  img,
  .audio-thumb.audio-thumb--empty {
  display: flex;
  align-items: center;
  justify-content: center;
}

.audio-thumb-symbol.v-icon {
  color: var(--c-text-medium);
}

.audio-thumb-placeholder {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }

  img {
    object-fit: cover;
  }
}

.audio-thumb.audio-thumb--empty {
  display: flex;
  align-items: center;
  justify-content: center;
}

.audio-thumb-symbol.v-icon {
  color: var(--c-text-medium);
}

.audio-thumb-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--c-text-on-fill);
  font-weight: 500;
  line-height: 1;
  letter-spacing: 0.02em;
}
</style>
