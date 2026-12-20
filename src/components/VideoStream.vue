<template>
  <div>
    <v-card :color="isLoading ? 'grey darken-3' : 'transparent'" :width="width" :height="height">
      <v-progress-circular :aria-label="$t('control.loading')"
        :style="'top: 50%; left: 50%; transform: translate(-50%, -50%);'"
        v-if="isLoading"
        indeterminate
        color="grey"
      ></v-progress-circular>
      <video
        v-bind="$attrs"
        v-on="$listeners"
        v-show="!isLoading"
        :width="width"
        :height="height"
        ref="video"
        :src="url"
        type="video/mp4"
        crossorigin="anonymous"
        autoplay
      ></video>
      <canvas
        @click="takePhoto"
        v-if="!isLoading"
        ref="overlay"
        class="video-overlay"
        :style="
          `position: absolute;
             top: ${overlayRect.top}px;
             left: ${overlayRect.left}px;
             width: ${overlayRect.width}px;
             height: ${overlayRect.height}px;
             cursor: ${photoEnabled ? 'pointer' : 'default'};
          `
        "
      ></canvas>
    </v-card>
    <canvas ref="canvas" hidden></canvas>
    <a
      hidden
      id="downloadPhoto"
      ref="downloadPhoto"
      download="overmind-video-still.jpg"
      class="button"
      role="button"
    >
    </a>
  </div>
</template>

<style lang="scss">
@import 'index.scss';
</style>

<script lang="js">
import { token } from '@/utils/tokens'

export default {
  name: 'VideoStream',

  props: {
    url: {
      type: String,
      default: ''
    },
    photoEnabled: {
      type: Boolean,
      default: true
    },
    width: {
      type: Number
    },
    height: {
      type: Number
    },
    overlayObjects: {
      type: Array,
      default: () => []
    }
  },

  components: {
  },

  data: () => ({
    interval: null,
    isLoading: true,
    overlayRect: { top: 0, left: 0, width: 0, height: 0 }
  }),

  computed: {
    size () {
      if (this.width === undefined || this.width === null || this.height === undefined || this.height === null) {
        return undefined
      }
      const width = parseInt(this.width.replace(/\D/g, ''), 10)
      const height = parseInt(this.height.replace(/\D/g, ''), 10)
      return Math.min(width, height) + 'px'
    }
  },

  watch: {
  },

  methods: {
    update () {
      const video = this.$refs.video
      if (!video) {
        return
      }
      // console.log(video.readyState)
      if (video.readyState > 2) {
        this.$emit('ready')
        this.isLoading = false
      }
      this.updateOverlayRect(video)
      this.drawOverlay()
    },
    updateOverlayRect (video) {
      const { offsetTop: top, offsetLeft: left, offsetWidth: width, offsetHeight: height } = video
      const rect = this.overlayRect
      if (rect.top !== top || rect.left !== left || rect.width !== width || rect.height !== height) {
        this.overlayRect = { top, left, width, height }
      }
    },
    drawOverlay () {
      const canvas = this.$refs.overlay
      const video = this.$refs.video
      if (!canvas || !video || !video.videoWidth || !video.videoHeight) {
        return
      }
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      // Canvas raster is sized to the stream's native resolution, which can be much
      // higher than its on-screen (CSS) size, so pixel constants below (font size,
      // line width, ...) are scaled up to stay a constant on-screen size.
      const scale = video.offsetWidth ? canvas.width / video.offsetWidth : 1
      this.overlayObjects.forEach(object => this.drawOverlayObject(ctx, canvas, object, scale))
    },
    drawOverlayObject (ctx, canvas, object, scale) {
      const [x, y, w, h] = object.data.box
      const boxX = x * canvas.width
      const boxY = y * canvas.height
      const boxWidth = w * canvas.width
      const boxHeight = h * canvas.height

      ctx.strokeStyle = token('--c-ok-text')
      ctx.lineWidth = 2 * scale
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight)

      const label = this.overlayLabel(object)
      const fontSize = 16 * scale
      const pad = 4 * scale
      const barHeight = 20 * scale
      ctx.font = `${fontSize}px sans-serif`
      const textWidth = ctx.measureText(label).width
      const labelY = boxY > barHeight ? boxY - pad : boxY + fontSize
      ctx.fillStyle = token('--c-shade-3')
      ctx.fillRect(boxX, labelY - fontSize, textWidth + 2 * pad, barHeight)
      ctx.fillStyle = token('--c-ok-text')
      ctx.fillText(label, boxX + pad, labelY)
    },
    overlayLabel (object) {
      const name = object.sub_label || '?'
      const parts = [`${name} ${Math.round(object.data.score * 100)}%`]
      if (object.sub_label && object.data.sub_label_score !== null && object.data.sub_label_score !== undefined) {
        parts.push(`${Math.round(object.data.sub_label_score * 100)}%`)
      }
      let label = parts.join(' / ')
      if (object.zones && object.zones.length > 0) {
        label += ` · ${object.zones.join(', ')}`
      }
      return label
    },
    async takePhoto () {
      if (!this.photoEnabled) {
        return
      }
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')
      const video = this.$refs.video
      const download = this.$refs.downloadPhoto

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      ctx.drawImage(this.$refs.video, 0, 0, canvas.width, canvas.height)

      download.href = canvas.toDataURL(
        'image/jpeg'
      ).replace('image/jpeg', 'image/octet-stream')
      download.click()
    },
    downloadImage () {
      this.$refs.downloadPhoto.click()
    }
  },

  mounted () {
    // console.log('VideoStream mounted')
    this.interval = setInterval(() => this.update(), 100)
  },

  beforeDestroy () {
    if (this.interval) {
      clearInterval(this.interval)
    }
  }
}
</script>

<style lang="scss">
@import 'index.scss';
</style>
