<template>
  <div class="kiosk-audio">
    <div class="kiosk-audio-bar">
      <KioskPanel
        class="kiosk-audio-playlists"
        borderColor="var(--c-border)"
        bgColor="var(--c-surface-1)"
        pa="1"
        :renderTitle="false"
        maxWidth="220px"
        @click="openEditor"
      >
        <div class="kiosk-audio-playlists-row">
          <v-avatar color="disabled darken-2" size="24" class="mr-2">
            <v-icon small>queue_music</v-icon>
          </v-avatar>
          <span class="kiosk-audio-playlists-text">{{ $t('page.kiosk.audioPlaylists') }}</span>
        </div>
      </KioskPanel>
    </div>
    <iframe
      v-if="src"
      class="kiosk-audio-frame"
      :title="$t('control.musicAssistant')"
      :src="src"
      allow="autoplay; fullscreen"
    ></iframe>
    <div v-else class="kiosk-audio-notice pa-4">
      {{ $t('page.kiosk.audioNotConfigured') }}
    </div>
    <AudioPlaylistEditor v-if="editorMounted" v-model="editorOpen"></AudioPlaylistEditor>
  </div>
</template>

<script type="js">
// @ is an alias to /src
import KioskPanel from '@/components/KioskPanel.vue'

// Lazy, so vuedraggable and the editor only load when someone edits.
const AudioPlaylistEditor = () => import('@/components/audio/AudioPlaylistEditor.vue')

/**
 * Music Assistant's own UI, embedded, and a way into the playlist editor
 * (openspec change `kiosk-playlist-editor-extras`, design D7). The editor opens
 * on top without a `target`: it resolves the device's stored one itself. The
 * iframe stays mounted, so Music Assistant keeps its page.
 */
export default {
  name: 'kioskAudio',

  components: {
    KioskPanel,
    AudioPlaylistEditor
  },

  data: () => ({
    src: null,
    editorOpen: false,
    editorMounted: false
  }),

  methods: {
    openEditor () {
      this.editorMounted = true
      this.editorOpen = true
    },
    // Music Assistant takes an externally supplied session token from `?code=`,
    // stores it and strips it from its URL; without a token it shows its own login.
    buildSrc () {
      const config = (window.overmindConfig && window.overmindConfig.musicAssistant) || {}
      if (!config.url) {
        return null
      }
      if (!config.token) {
        return config.url
      }
      const separator = config.url.includes('?') ? '&' : '?'
      return config.url + separator + 'code=' + encodeURIComponent(config.token)
    }
  },

  mounted () {
    this.src = this.buildSrc()
  }
}
</script>

<style lang="scss">
@import 'index.scss';

/* Fixed over the viewport below info bar and page header, so neither the main
   container's padding nor the page scrolling gets in the way. The way back is
   the page header (openspec change `kiosk-frame-and-navigation`). */
.kiosk-audio {
  position: fixed;
  top: calc(var(--kiosk-top-inset, 0px) + var(--kiosk-header-height, 0px));
  left: 0;
  right: 0;
  bottom: 0;
  // the background runs to the edges, the content stays clear of the safe areas
  padding: 0 var(--safe-right) var(--safe-bottom) var(--safe-left);
  z-index: var(--z-fixed);
  display: flex;
  flex-direction: column;
  background-color: var(--c-bg);
}

.kiosk-audio-bar {
  flex: 0 0 auto;
  display: flex;
}

.kiosk-audio-frame {
  flex: 1 1 auto;
  width: 100%;
  min-height: 0;
  border: 0;
  display: block;
}

.kiosk-audio-notice {
  flex: 1 1 auto;
}

// the former link tile's row form (KioskLinkPanel keeps only the overview tile)
.kiosk-audio-playlists {
  height: var(--kiosk-link-tile-height);
}

.kiosk-audio-playlists .normal-text {
  height: 100%;
}

.kiosk-audio-playlists-row {
  display: flex;
  align-items: center;
  height: 100%;
  min-width: 0;
}

.kiosk-audio-playlists-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
