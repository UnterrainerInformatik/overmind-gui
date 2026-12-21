<template>
  <v-dialog
    ref="dialog"
    :value="value"
    max-width="1100"
    :fullscreen="$vuetify.breakpoint.xsOnly"
    content-class="kiosk-audio-popup kiosk-audio-popup--books"
    scrollable
    @input="$emit('input', $event)"
  >
    <v-card class="audio-books-dialog">
      <KioskDialogHead
        class="audio-dialog-title audio-books-title"
        close-class="audio-dialog-close"
        :title="detail ? detail.item.name : $t('page.kiosk.audio.books.title')"
        :back="!!detail"
        :back-label="$t('page.kiosk.audio.books.back')"
        @back="detail = null"
        @close="$emit('input', false)"
      >
        <template v-slot:after-title><AudioTargetMark :target="target"></AudioTargetMark></template>
      </KioskDialogHead>

      <div v-show="!detail" class="audio-books-head">
        <v-tabs
          :value="tabIndex"
          class="audio-books-tabs"
          color="var(--c-text-high)"
          grow
          show-arrows
          @change="selectTab(TABS[$event])"
        >
          <v-tab v-for="tab in TABS" :key="tab" :class="`audio-books-tab audio-books-tab--${tab}`">{{ $t(TAB_TKEYS[tab]) }}</v-tab>
        </v-tabs>
        <div class="px-4 pt-3 pb-1">
          <v-text-field
            v-model="filter"
            class="audio-books-filter"
            :label="$t('page.kiosk.audio.books.filter')"
            prepend-inner-icon="search"
            clearable
            hide-details
            dense
            outlined
          ></v-text-field>
        </div>
      </div>

      <v-card-text ref="body" class="audio-books-body" :class="{ 'audio-books-body--xs': $vuetify.breakpoint.xsOnly }">
        <AudioBookDetail
          v-if="detail && detail.kind === 'book'"
          :key="`b-${detail.item.id}`"
          :book="detail.item"
          :target="target"
          @changed="scheduleListReload"
        ></AudioBookDetail>
        <AudioPodcastDetail
          v-else-if="detail && detail.kind === 'podcast'"
          :key="`p-${detail.item.id}`"
          :podcast="detail.item"
          :target="target"
          @changed="scheduleListReload"
        ></AudioPodcastDetail>

        <template v-else>
          <div v-if="current.notAvailable && !current.loading" class="audio-books-message audio-books-not-available">{{ $t('page.kiosk.audio.books.notAvailable') }}</div>
          <KioskListState
            v-else
            class="audio-books-state"
            :class="{ 'audio-books-failed': !!current.failed && !current.loaded }"
            :loading="current.loading && !current.loaded"
            :error="current.failed"
            :as-of="current.asOf"
            :empty="current.loaded && current.items.length === 0"
            :no-match="current.items.length > 0 && listItems.length === 0"
            :content="current.loaded && listItems.length > 0"
            :empty-text="$t('page.kiosk.audio.books.empty')"
            :error-text="$t('page.kiosk.audio.loadFailed')"
            :rows="6"
            @retry="load(tab)"
            @clear="filter = ''"
          >
            <div v-if="continueItems.length > 0" class="audio-books-continue">
              <div class="text-overline">{{ $t('page.kiosk.audio.books.continue') }}</div>
              <div class="audio-books-continue-row">
                <KioskListRow
                  v-for="entry in continueItems"
                  :key="`c-${entry.uri}`"
                  class="audio-books-continue-tile"
                  compact
                  :data-uri="entry.uri"
                  :name="entry.name"
                  :caption="entry.subtitle"
                  @click="resume(entry)"
                >
                  <template v-slot:leading>
                    <AudioThumb :name="entry.name" :image-url="entry.imageUrl" :size="40"></AudioThumb>
                    <AudioPlayingBars v-if="isPlaying(entry)" class="audio-books-bars" :playing="targetPlaying"></AudioPlayingBars>
                  </template>
                  <v-progress-linear
                    v-if="progressOf(entry) > 0"
                    class="audio-books-row-progress"
                    :aria-label="$t('control.progress')"
                    color="var(--c-text-high)"
                    :value="Math.round(progressOf(entry) * 100)"
                    height="3"
                  ></v-progress-linear>
                </KioskListRow>
              </div>
            </div>
            <div class="audio-books-list">
              <KioskListRow
                v-for="item in listItems"
                :key="`l-${item.uri}`"
                class="audio-books-list-row"
                :data-uri="item.uri"
                :name="item.name"
                :caption="captionOf(item)"
                @click="open(item)"
              >
                <template v-slot:leading><AudioThumb :name="item.name" :image-url="item.imageUrl" :size="40"></AudioThumb></template>
                <v-progress-linear
                  v-if="tab !== 'podcasts' && progressOf(item) > 0 && !item.fullyPlayed"
                  class="audio-books-row-progress"
                  :aria-label="$t('control.progress')"
                  color="var(--c-text-high)"
                  :value="Math.round(progressOf(item) * 100)"
                  height="3"
                ></v-progress-linear>
                <template v-if="isPlaying(item) || (tab !== 'podcasts' && (item.duration || item.fullyPlayed))" v-slot:trailing>
                  <AudioPlayingBars v-if="isPlaying(item)" class="audio-books-bars" :playing="targetPlaying"></AudioPlayingBars>
                  <span v-if="tab !== 'podcasts' && item.duration" class="audio-books-row-duration text-caption">{{ durationText(item.duration) }}</span>
                  <v-icon
                    v-if="tab !== 'podcasts' && item.fullyPlayed"
                    class="audio-books-row-played"
                    color="var(--c-ok-text)"
                    small
                    role="img"
                    :aria-label="$t('page.kiosk.audio.books.played')"
                  >check_circle</v-icon>
                </template>
              </KioskListRow>
            </div>
          </KioskListState>
        </template>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script lang="js">
import { audioBarPopup } from '@/mixins/audioBarPopup'
import { singleton as audioService } from '@/utils/webservices/audioService'
import { audioCommand } from '@/mixins/audioCommand'
import { continueEntries, durationText, matchesFilter, progressOf, sortForGrid, RELOAD_DELAY_MS } from '@/utils/audiobooks'
import KioskListRow from '@/components/kiosk/KioskListRow.vue'
import KioskListState from '@/components/kiosk/KioskListState.vue'
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import AudioThumb from '@/components/audio/AudioThumb.vue'
import AudioPlayingBars from '@/components/audio/AudioPlayingBars.vue'
import AudioTargetMark from '@/components/audio/AudioTargetMark.vue'
import AudioBookDetail from '@/components/audio/AudioBookDetail.vue'
import AudioPodcastDetail from '@/components/audio/AudioPodcastDetail.vue'

const TABS = ['adults', 'kids', 'podcasts']
const TAB_TKEYS = {
  adults: 'page.kiosk.audio.books.tabAdults',
  kids: 'page.kiosk.audio.books.tabKids',
  podcasts: 'page.kiosk.audio.books.tabPodcasts'
}
const TAB_STORAGE_KEY = 'kioskAudiobooksTab'

function readStoredTab () {
  try {
    const tab = window.localStorage.getItem(TAB_STORAGE_KEY)
    return TABS.includes(tab) ? tab : 'adults'
  } catch (e) {
    return 'adults'
  }
}

function writeStoredTab (tab) {
  try {
    window.localStorage.setItem(TAB_STORAGE_KEY, tab)
  } catch (e) {
    // blocked storage: the tab is simply not remembered
  }
}

function emptyList () {
  return { items: [], episodes: [], loaded: false, loading: false, failed: null, asOf: null, notAvailable: false }
}

/**
 * The audiobooks and podcasts popup of the kiosk audio bar (openspec change
 * `kiosk-audiobooks`, designs D4-D6): three tabs, each with a "Weiterhören"
 * row, a filter and a list (change `kiosk-audiobooks-list`); a tap on the list opens the book's or
 * podcast's detail in place. Every command goes to the bar's target. Lists
 * are loaded when a tab is first shown after the popup opened; a reload keeps
 * the shown list until the new one arrives.
 */
export default {
  name: 'AudioBooksDialog',

  mixins: [audioCommand, audioBarPopup],

  components: { KioskListRow, KioskListState, KioskDialogHead, AudioThumb, AudioPlayingBars, AudioTargetMark, AudioBookDetail, AudioPodcastDetail },

  props: {
    value: { type: Boolean, default: false },
    target: { type: Object, default: null }
  },

  data: () => ({
    TABS,
    TAB_TKEYS,
    tab: 'adults',
    filter: '',
    detail: null,
    lists: { adults: emptyList(), kids: emptyList(), podcasts: emptyList() },
    // tabs loaded since the popup last opened
    fresh: {},
    reloadTimer: null
  }),

  computed: {
    /** The URI of what the target plays now; null when idle (change `refine-kiosk-audio-and-chrome`, D1). */
    playingUri () {
      const p = this.target && this.target.playback
      return p && p.state !== 'idle' && p.track ? p.track.uri : null
    },
    targetPlaying () {
      return !!this.target && !!this.target.playback && this.target.playback.state === 'playing'
    },
    tabIndex () {
      return TABS.indexOf(this.tab)
    },
    current () {
      return this.lists[this.tab]
    },
    continueItems () {
      if (this.tab === 'podcasts') {
        return continueEntries(this.current.episodes)
      }
      return continueEntries(this.current.items).map(b => ({ ...b, subtitle: this.authorOf(b) }))
    },
    listItems () {
      return sortForGrid(this.current.items, this.tab).filter(i => matchesFilter(i, this.filter))
    }
  },

  watch: {
    value: {
      immediate: true,
      handler (open) {
        if (open) {
          this.filter = ''
          this.detail = null
          this.fresh = {}
          this.tab = readStoredTab()
          this.load(this.tab)
        } else {
          this.clearReloadTimer()
        }
      }
    }
  },

  methods: {
    /** The entry the target plays carries the playing bars. */
    isPlaying (entry) {
      return !!this.playingUri && !!entry && entry.uri === this.playingUri
    },
    progressOf,
    durationText,
    /** Authors under a book, the episode count under a podcast (D2, D6). */
    captionOf (item) {
      if (this.tab === 'podcasts') {
        return typeof item.episodeCount === 'number' ? this.$tc('page.kiosk.audio.books.episodeCount', item.episodeCount) : null
      }
      return this.authorOf(item)
    },
    authorOf (item) {
      return item.authors && item.authors.length > 0 ? item.authors.join(', ') : null
    },
    selectTab (tab) {
      if (!tab || tab === this.tab) {
        return
      }
      this.tab = tab
      this.detail = null
      writeStoredTab(tab)
      if (!this.fresh[tab]) {
        this.load(tab)
      }
      if (this.$refs.body) {
        this.$refs.body.scrollTop = 0
      }
    },
    async load (tab) {
      const list = this.lists[tab]
      this.fresh = { ...this.fresh, [tab]: true }
      list.loading = true
      try {
        if (tab === 'podcasts') {
          const podcasts = await audioService.getPodcasts()
          // The "Weiterhören" row holds episodes; there are only a handful of podcasts.
          const episodeLists = await Promise.all(podcasts.map(p => audioService.getPodcastEpisodes(p.id)
            .then(episodes => episodes.map(e => ({ ...e, subtitle: p.name, imageUrl: e.imageUrl || p.imageUrl })))
            .catch(() => [])))
          list.items = podcasts
          list.episodes = [].concat(...episodeLists)
        } else {
          list.items = await audioService.getAudiobooks(tab)
        }
        list.loaded = true
        list.asOf = new Date()
        list.failed = null
        list.notAvailable = false
      } catch (err) {
        if (audioService.isNotAvailable(err)) {
          list.notAvailable = true
        } else {
          list.failed = err
        }
      } finally {
        list.loading = false
      }
    },
    open (item) {
      this.detail = { kind: this.tab === 'podcasts' ? 'podcast' : 'book', item }
      if (this.$refs.body) {
        this.$refs.body.scrollTop = 0
      }
    },
    /** One tap in the "Weiterhören" row resumes at MA's stored position (D4). */
    async resume (entry) {
      if (!this.target) {
        return
      }
      const targetId = this.target.targetId
      if (await this.runAudioCommand(() => audioService.playItem(targetId, entry.uri))) {
        this.scheduleListReload()
      }
    },
    clearReloadTimer () {
      if (this.reloadTimer !== null) {
        clearTimeout(this.reloadTimer)
        this.reloadTimer = null
      }
    },
    scheduleListReload () {
      this.clearReloadTimer()
      const tab = this.tab
      this.reloadTimer = setTimeout(() => {
        this.reloadTimer = null
        if (this.value) {
          this.load(tab)
        }
      }, RELOAD_DELAY_MS)
    }
  },

  beforeDestroy () {
    this.clearReloadTimer()
  }
}
</script>

<style lang="scss">
.audio-books-bars {
  margin-left: 8px;
}

.kiosk-list-row .audio-books-row-progress {
  margin-top: 4px;
  border-radius: var(--radius-s);
}

.audio-books-row-duration {
  color: var(--c-text-medium);
}

.audio-books-dialog .v-card__text.audio-books-body {
  padding: 8px 16px 16px;
  min-height: 200px;
}

.audio-books-message {
  padding: 16px 0;
}

.audio-books-continue {
  margin-bottom: 12px;
}

.audio-books-continue-row {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 6px;
  -webkit-overflow-scrolling: touch;

  .audio-books-continue-tile {
    flex: 0 0 220px;
    width: 220px;
  }
}

.audio-books-body--xs .audio-books-continue-row .audio-books-continue-tile {
  flex-basis: 180px;
  width: 180px;
}

.audio-books-list {
  display: flex;
  flex-direction: column;
}
</style>
