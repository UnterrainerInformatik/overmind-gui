<template>
  <span class="audio-thumb" :style="{ width: `${size}px`, height: `${size}px` }">
    <img v-if="imageUrl && !imageFailed" :src="imageUrl" loading="lazy" alt="" @error="imageFailed = true">
    <span
      v-else
      class="audio-thumb-placeholder"
      :style="{ backgroundColor: color, fontSize: initialsSize }"
    >{{ initials }}</span>
  </span>
</template>

<script lang="js">
import { initialsOf, placeholderColor } from '@/utils/audiobooks'

/**
 * A small square thumbnail in the audiobooks popup (openspec change
 * `kiosk-audiobooks-list`, D1): the cover, or the placeholder colour with the
 * entry's initials when there is no cover or it fails to load. Progress and the
 * played mark belong to the row, not to the thumbnail.
 */
export default {
  name: 'AudioThumb',

  props: {
    name: { type: String, required: true },
    imageUrl: { type: String, default: null },
    size: { type: Number, default: 40 }
  },

  data: () => ({
    imageFailed: false
  }),

  computed: {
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
