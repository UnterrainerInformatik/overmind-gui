<template>
  <v-dialog
    ref="dialog"
    :value="value"
    :max-width="wide ? 1100 : 640"
    :fullscreen="$vuetify.breakpoint.xsOnly"
    content-class="kiosk-audio-popup kiosk-audio-popup--queue"
    scrollable
    @input="$emit('input', $event)"
  >
    <v-card class="audio-queue-dialog">
      <KioskDialogHead
        class="audio-dialog-title"
        close-class="audio-dialog-close"
        :title="$t('page.kiosk.audio.queue')"
        @close="$emit('input', false)"
      >
        <template v-slot:after-title><AudioTargetMark :target="target"></AudioTargetMark></template>
        <v-btn
          v-if="$vuetify.breakpoint.xsOnly"
          icon
          class="audio-queue-edit-playlists"
          :aria-label="$t('page.kiosk.audio.editor.editPlaylists')"
          :title="$t('page.kiosk.audio.editor.editPlaylists')"
          @click="editorOpen = true"
        >
          <v-icon>edit</v-icon>
        </v-btn>
        <v-btn v-else outlined class="audio-queue-edit-playlists" @click="editorOpen = true">
          <v-icon left>edit</v-icon>{{ $t('page.kiosk.audio.editor.editPlaylists') }}
        </v-btn>
      </KioskDialogHead>

      <v-card-text class="pa-0 audio-queue-body" :class="{ 'audio-queue-body--wide': wide }">
        <div class="audio-queue-column audio-queue-column--queue">
          <div class="audio-queue-section audio-queue-queue-head px-4 pt-2">
            <v-spacer></v-spacer>
            <AudioShuffleToggle class="audio-queue-shuffle" :target="target"></AudioShuffleToggle>
          </div>
          <KioskListState
            ref="queueList"
            class="audio-queue-queue-list"
            :loading="loadingQueue && queue.length === 0"
            :error="queueFailed"
            :empty="!loadingQueue && queue.length === 0"
            :content="queue.length > 0"
            :empty-text="$t('page.kiosk.audio.queueEmpty')"
            :error-text="$t('page.kiosk.audio.loadFailed')"
            :rows="6"
            :row-height="56"
            @retry="loadQueue()"
          >
            <template v-for="(track, index) in queue">
              <div
                v-if="index === currentIndex + 1"
                :key="`next-${index}`"
                class="audio-queue-next-label text-overline"
              >{{ $t('page.kiosk.audio.upNext') }}</div>
              <div
                :key="`q-${index}`"
                class="audio-queue-entry"
                :class="{ 'audio-queue-entry--current': index === currentIndex }"
                :data-index="index"
                :aria-current="index === currentIndex ? 'true' : null"
                @click="playIndex(index)"
              >
                <AudioThumb class="audio-queue-cover" kind="track" :name="track.title" :image-url="track.imageUrl" :size="40"></AudioThumb>
                <div class="audio-queue-text">
                  <div class="audio-queue-title">{{ track.title }}</div>
                  <div v-if="track.artist" class="audio-queue-artist">{{ track.artist }}</div>
                </div>
                <template v-if="index === currentIndex">
                  <AudioPlayingBars class="audio-queue-bars" :playing="playing"></AudioPlayingBars>
                  <span v-if="timeText" class="audio-queue-time">{{ timeText }}</span>
                </template>
              </div>
            </template>
          </KioskListState>
        </div>

        <div class="audio-queue-column audio-queue-column--playlists">
          <div class="audio-queue-playlists-fixed">
            <div class="audio-queue-section audio-queue-playlists-head px-4 pt-2">
              <span class="text-overline">{{ $t('page.kiosk.audio.playlists') }}</span>
            </div>
            <div v-if="playlists.length > 0" class="px-4 pb-2">
              <v-text-field
                :value="playlistFilter"
                class="audio-queue-playlist-filter"
                :label="$t('page.kiosk.audio.editor.filter')"
                prepend-inner-icon="search"
                clearable
                hide-details
                dense
                outlined
                @input="playlistFilter = $event || ''"
              ></v-text-field>
            </div>
          </div>
          <KioskListState
            class="audio-queue-playlists-list"
            :loading="loadingPlaylists && playlists.length === 0"
            :error="playlistsFailed"
            :empty="!loadingPlaylists && playlists.length === 0"
            :no-match="playlists.length > 0 && shownPlaylists.length === 0"
            :content="shownPlaylists.length > 0"
            :empty-text="$t('page.kiosk.audio.noPlaylists')"
            :error-text="$t('page.kiosk.audio.loadFailed')"
            :rows="6"
            :row-height="56"
            @retry="loadPlaylists()"
            @clear="playlistFilter = ''"
          >
            <div
              v-for="playlist in shownPlaylists"
              :key="`p-${playlist.id}`"
              class="audio-playlist-entry"
              :class="{ 'audio-playlist-entry--current': isCurrentPlaylist(playlist) }"
              :data-id="playlist.id"
              @click="playPlaylist(playlist)"
            >
              <AudioThumb class="audio-queue-cover" kind="playlist" :name="playlist.name" :image-url="playlist.imageUrl" :size="40"></AudioThumb>
              <div class="audio-queue-text">
                <div class="audio-queue-title">{{ playlist.name }}</div>
                <div v-if="playlist.trackCount !== null" class="audio-queue-artist">{{ playlist.trackCount }}</div>
              </div>
            </div>
          </KioskListState>
        </div>
      </v-card-text>
    </v-card>

    <AudioPlaylistEditor v-if="editorMounted" v-model="editorOpen" :target="target"></AudioPlaylistEditor>
  </v-dialog>
</template>

<script lang="js">
import { audioBarPopup } from '@/mixins/audioBarPopup'
import { singleton as audioService } from '@/utils/webservices/audioService'
import { audioCommand } from '@/mixins/audioCommand'
import { SseClient } from '@/utils/sseClient'
import AudioShuffleToggle from '@/components/audio/AudioShuffleToggle.vue'
import AudioThumb from '@/components/audio/AudioThumb.vue'
import AudioPlayingBars from '@/components/audio/AudioPlayingBars.vue'
import AudioTargetMark from '@/components/audio/AudioTargetMark.vue'

// Lazy, so vuedraggable and the editor only load when someone edits.
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import KioskListState from '@/components/kiosk/KioskListState.vue'
const AudioPlaylistEditor = () => import('@/components/audio/AudioPlaylistEditor.vue')

/** Events within this window lead to one reload, like the editor's. */
const LIVE_RELOAD_DEBOUNCE_MS = 300

/**
 * The current target's queue and the playlists to replace it with (openspec
 * change `kiosk-audio-bar`). Opened from the bar's title, and the way into the
 * playlist editor (change `kiosk-playlist-editor`), after which the playlists
 * and the queue are reloaded. While open it reloads the queue whenever the
 * target's track or playlist changes, so the highlight follows the music.
 * It also reloads in the background, also behind the editor, on the SSE
 * events `audio-queue-changed` (this target only), `audio-playlist-changed`
 * and after a reconnect (change `kiosk-queue-live-updates`).
 * The queue column's head holds the player's shuffle toggle; a playlist is
 * started without `shuffle`, so the target's mode applies, and a mode change
 * reloads the queue (change `audio-shuffle-on-player`, D3-D5).
 *
 * The head names the target (change `refine-kiosk-audio-and-chrome`, D5). The
 * playing entry is highlighted with the playing bars and its time (from the
 * bar's interpolated `position`, no second timer), the entries after it stand
 * under "Es folgt", and the list opens scrolled so that entry is the first
 * row; it follows a new current entry until the user scrolls the list.
 */
export default {
  name: 'AudioQueueDialog',

  components: { AudioPlaylistEditor, AudioShuffleToggle, AudioThumb, AudioPlayingBars, AudioTargetMark, KioskDialogHead, KioskListState },

  mixins: [audioCommand, audioBarPopup],

  props: {
    value: { type: Boolean, default: false },
    target: { type: Object, default: null },
    /** seconds into the current track, as the bar shows it */
    position: { type: Number, default: 0 }
  },

  data: () => ({
    queue: [],
    queueIndex: null,
    loadingQueue: false,
    // what the last load threw, null when fine
    queueFailed: null,
    playlists: [],
    loadingPlaylists: false,
    playlistsFailed: null,
    editorOpen: false,
    editorMounted: false,
    playlistFilter: '',
    // the user scrolled the queue since it opened: it no longer follows the current entry
    userScrolled: false,
    listening: false,
    pending: { queue: false, playlists: false },
    flushTimer: null
  }),

  computed: {
    /** Queue and playlists side by side, at the playlist editor's breakpoint (change `kiosk-queue-popup-side-by-side`, D1). */
    wide () {
      return this.$vuetify.breakpoint.mdAndUp
    },
    /** Changes whenever the queue the server holds for the target may have changed. */
    queueSignature () {
      if (!this.target) {
        return null
      }
      const p = this.target.playback
      const track = p && p.track ? p.track.uri || p.track.title : ''
      // `shuffle`: MA reorders the upcoming entries when the mode changes (change `audio-shuffle-on-player`, D4).
      return `${this.target.targetId}|${p && p.sourceUri ? p.sourceUri : ''}|${p ? p.queueIndex : ''}|${track}|${p ? p.shuffle : ''}`
    },
    playing () {
      return !!this.target && !!this.target.playback && this.target.playback.state === 'playing'
    },
    /** "2:05 / 3:41" for the current entry; null without a duration. */
    timeText () {
      const p = this.target && this.target.playback
      if (!p || !p.duration) {
        return null
      }
      return `${this.clock(Math.min(this.position, p.duration))} / ${this.clock(p.duration)}`
    },
    currentIndex () {
      if (this.queueIndex !== null) {
        return this.queueIndex
      }
      return this.target && this.target.playback ? this.target.playback.queueIndex : null
    },
    /** Same rule as the editor's filter, so both lists match alike. */
    shownPlaylists () {
      const q = this.playlistFilter.trim().toLowerCase()
      return q === '' ? this.playlists : this.playlists.filter(p => p.name.toLowerCase().includes(q))
    }
  },

  watch: {
    value (open) {
      if (open) {
        this.playlistFilter = ''
        this.userScrolled = false
        this.startLive()
        this.loadQueue()
        this.loadPlaylists()
      } else {
        this.stopLive()
      }
    },
    editorOpen (open) {
      if (open) {
        this.editorMounted = true
      } else if (this.value) {
        this.loadQueue()
        this.loadPlaylists()
      }
    },
    queueSignature () {
      if (this.value) {
        this.loadQueue()
      }
    },
    currentIndex () {
      if (this.value && !this.userScrolled) {
        this.$nextTick(this.scrollToCurrent)
      }
    },
    queue () {
      if (this.value && !this.userScrolled) {
        this.$nextTick(this.scrollToCurrent)
      }
    }
  },

  beforeDestroy () {
    this.stopLive()
    if (this.scrollListenedOn) {
      this.scrollListenedOn.removeEventListener('scroll', this.onQueueScroll)
    }
  },

  methods: {
    clock (seconds) {
      const s = Math.max(0, Math.floor(seconds || 0))
      const h = Math.floor(s / 3600)
      const m = Math.floor((s % 3600) / 60)
      const ss = `${s % 60}`.padStart(2, '0')
      return h > 0 ? `${h}:${`${m}`.padStart(2, '0')}:${ss}` : `${m}:${ss}`
    },
    /** The element the queue scrolls in: its own list beside the playlists, else the popup's body. */
    queueScroller () {
      const list = this.$refs.queueList && this.$refs.queueList.$el
      if (!list) {
        return null
      }
      let el = list
      while (el && el !== document.body) {
        const overflow = getComputedStyle(el).overflowY
        if ((overflow === 'auto' || overflow === 'scroll') && el.scrollHeight > el.clientHeight) {
          return el
        }
        el = el.parentElement
      }
      return null
    },
    /** The current entry as the first visible row (D5). */
    scrollToCurrent () {
      const scroller = this.queueScroller()
      const list = this.$refs.queueList && this.$refs.queueList.$el
      const row = list && list.querySelector('.audio-queue-entry--current')
      if (!scroller || !row) {
        return
      }
      if (!this.onQueueScroll) {
        this.onQueueScroll = () => {
          if (this.scrollingOurselves) {
            this.scrollingOurselves = false
          } else {
            this.userScrolled = true
          }
        }
      }
      if (this.scrollListenedOn !== scroller) {
        if (this.scrollListenedOn) {
          this.scrollListenedOn.removeEventListener('scroll', this.onQueueScroll)
        }
        scroller.addEventListener('scroll', this.onQueueScroll, { passive: true })
        this.scrollListenedOn = scroller
      }
      // the dialog scales in while it opens: measure in its scale
      const box = scroller.getBoundingClientRect()
      const scale = scroller.offsetHeight ? box.height / scroller.offsetHeight : 1
      const top = (row.getBoundingClientRect().top - box.top) / (scale || 1) + scroller.scrollTop
      const want = Math.min(top, scroller.scrollHeight - scroller.clientHeight)
      if (Math.abs(scroller.scrollTop - want) > 1) {
        this.scrollingOurselves = true
        scroller.scrollTop = want
      }
    },
    /**
     * `quiet`: a background reload, which neither shows the loading
     * placeholder nor clears the shown queue or sets the failed flag on error.
     */
    async loadQueue (quiet = false) {
      if (!this.target) {
        return
      }
      const targetId = this.target.targetId
      if (!quiet) {
        this.loadingQueue = true
      }
      try {
        const answer = await audioService.getQueue(targetId)
        if (!this.target || this.target.targetId !== targetId) {
          return
        }
        this.queue = answer.items
        this.queueIndex = answer.currentIndex
        this.queueFailed = null
      } catch (err) {
        if (!quiet && this.target && this.target.targetId === targetId) {
          this.queue = []
          this.queueIndex = null
          this.queueFailed = err
        }
      } finally {
        if (!quiet) {
          this.loadingQueue = false
        }
      }
    },
    async loadPlaylists (quiet = false) {
      if (!quiet) {
        this.loadingPlaylists = true
      }
      try {
        this.playlists = await audioService.getPlaylists()
        this.playlistsFailed = null
      } catch (err) {
        if (!quiet) {
          this.playlistsFailed = err
        }
      } finally {
        if (!quiet) {
          this.loadingPlaylists = false
        }
      }
    },

    startLive () {
      if (!this.listening) {
        const sse = SseClient.getInstance()
        sse.addEventListener('audio-queue-changed', this.onQueueChanged)
        sse.addEventListener('audio-playlist-changed', this.onPlaylistChanged)
        sse.addEventListener('connected', this.onReconnected)
        this.listening = true
      }
    },
    stopLive () {
      if (this.listening) {
        const sse = SseClient.getInstance()
        sse.removeEventListener('audio-queue-changed', this.onQueueChanged)
        sse.removeEventListener('audio-playlist-changed', this.onPlaylistChanged)
        sse.removeEventListener('connected', this.onReconnected)
        this.listening = false
      }
      this.clearFlushTimer()
      this.pending = { queue: false, playlists: false }
    },
    onQueueChanged (payload) {
      const targetId = payload && payload.targetId != null ? `${payload.targetId}` : null
      if (this.target && targetId === `${this.target.targetId}`) {
        this.pending.queue = true
        this.scheduleFlush()
      }
    },
    onPlaylistChanged () {
      // The GUI cannot tell which playlist plays, so any edit may be the queue's (design D2).
      this.pending.queue = true
      this.pending.playlists = true
      this.scheduleFlush()
    },
    onReconnected () {
      // Events may have been missed while the connection was down.
      this.pending.queue = true
      this.pending.playlists = true
      this.scheduleFlush()
    },
    scheduleFlush () {
      this.clearFlushTimer()
      this.flushTimer = setTimeout(() => {
        this.flushTimer = null
        this.flushPending()
      }, LIVE_RELOAD_DEBOUNCE_MS)
    },
    clearFlushTimer () {
      if (this.flushTimer !== null) {
        clearTimeout(this.flushTimer)
        this.flushTimer = null
      }
    },
    flushPending () {
      if (!this.value) {
        return
      }
      const { queue, playlists } = this.pending
      this.pending = { queue: false, playlists: false }
      if (queue) {
        this.loadQueue(true)
      }
      if (playlists) {
        this.loadPlaylists(true)
      }
    },
    isCurrentPlaylist (playlist) {
      const p = this.target && this.target.playback
      // The server's `sourceUri` names the playlist the queue pairs with (change `kiosk-playlist-track-play`, D6).
      return !!p && !!p.sourceUri && p.sourceUri === audioService.playlistUri(playlist)
    },
    playIndex (index) {
      if (!this.target) {
        return
      }
      const targetId = this.target.targetId
      this.runAudioCommand(() => audioService.playQueueIndex(targetId, index))
    },
    playPlaylist (playlist) {
      if (!this.target) {
        return
      }
      const targetId = this.target.targetId
      this.runAudioCommand(() => audioService.playMedia(targetId, audioService.playlistUri(playlist)))
    }
  }
}
</script>

<style lang="scss">
// Wide: two columns that scroll on their own; the playlist head and filter
// stay above the scrolling playlist list (change `kiosk-queue-popup-side-by-side`, D2).
.audio-queue-body.audio-queue-body--wide {
  display: flex;
  flex-direction: row;
  overflow: hidden;

  .audio-queue-column {
    flex: 1 1 0;
    min-width: 0;
    overflow-y: auto;
  }

  .audio-queue-column--queue,
  .audio-queue-column--playlists {
    display: flex;
    flex-direction: column;
    overflow-y: hidden;
  }

  .audio-queue-column--playlists {
    border-left: 1px solid var(--c-divider);
  }

  .audio-queue-queue-head,
  .audio-queue-playlists-fixed {
    flex: 0 0 auto;
  }

  .audio-queue-queue-list,
  .audio-queue-playlists-list {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
  }
}

.audio-queue-entry,
.audio-playlist-entry {
  display: flex;
  align-items: center;
  min-height: 56px;
  padding: 6px 16px;
  cursor: pointer;
  border-bottom: 1px solid var(--c-divider);

  &.audio-queue-entry--current,
  &.audio-playlist-entry--current {
    background-color: var(--c-surface-3);

    .audio-queue-title {
      font-weight: 500;
    }
  }
}

// the playing entry's bars and time, right in its row
.audio-queue-bars {
  margin-left: 12px;
}

.audio-queue-time {
  flex: 0 0 auto;
  margin-left: 8px;
  font-size: var(--fs-14);
  color: var(--c-text-medium);
  font-variant-numeric: tabular-nums;
}

// "Es folgt" above the entries after the playing one
.audio-queue-next-label.text-overline {
  padding: 8px 16px 0;
  line-height: 24px;
  color: var(--c-text-medium);
  border-bottom: 1px solid var(--c-divider);
}

.audio-queue-queue-head,
.audio-queue-playlists-head {
  display: flex;
  align-items: center;
  min-height: 56px;

  .v-btn.v-btn--icon.audio-queue-shuffle {
    width: 48px;
    height: 48px;
  }
}

.audio-queue-cover.audio-thumb {
  margin-right: 12px;
}

.audio-queue-text {
  flex: 1 1 auto;
  min-width: 0;

  div {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.audio-queue-title {
  font-size: var(--fs-16);
  line-height: 20px;
  color: var(--c-text-high);
}

// the caption of a row: 14 px in the medium text colour (spec "Row text")
.audio-queue-artist {
  font-size: var(--fs-14);
  line-height: 18px;
  color: var(--c-text-medium);
}
</style>
