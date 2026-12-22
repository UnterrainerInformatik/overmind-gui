<template>
  <v-footer
    ref="footer"
    app
    fixed
    padless
    :class="['kiosk-audio-player', {
      'kiosk-audio-player--unavailable': !available,
      'kiosk-audio-player--narrow': narrow,
      'kiosk-audio-player--medium': medium,
      'kiosk-audio-player--popup': openPopup !== null
    }]"
    :style="{ '--kiosk-audio-target-color': targetColor, '--kiosk-audio-popup-z': popupZ }"
  >
    <v-tooltip top :open-delay="openDelay" :disabled="!tooltips">
      <template v-slot:activator="{ on, attrs }">
        <AudioStreamChip
          class="kiosk-audio-player-target"
          bar
          :compact="narrow"
          :stream="targetStream"
          :subtitle="targetSubtitle"
          :disabled="!available"
          v-bind="attrs"
          v-on="on"
          @select="openAudioTool"
        ></AudioStreamChip>
      </template>
      <span>{{ $t('page.kiosk.audio.tooltip.target') }}</span>
    </v-tooltip>

    <button
      type="button"
      class="kiosk-audio-player-title"
      :disabled="!available"
      :aria-expanded="openPopup === 'queue' ? 'true' : 'false'"
      :title="tooltips ? $t('page.kiosk.audio.tooltip.title') : null"
      @click="togglePopup('queue')"
    >
      <AudioThumb
        class="kiosk-audio-player-cover"
        :kind="station ? 'station' : 'track'"
        :name="titleText"
        :image-url="available && track ? track.imageUrl : null"
        :size="44"
      ></AudioThumb>
      <AudioPlayingBars class="kiosk-audio-player-bars" :playing="available && playing"></AudioPlayingBars>
      <span class="kiosk-audio-player-title-texts">
        <span class="kiosk-audio-player-title-main">{{ titleText }}</span>
        <span v-if="artistText" class="kiosk-audio-player-title-artist">{{ artistText }}</span>
      </span>
    </button>

    <v-btn
      v-if="!narrow"
      icon
      class="kiosk-audio-player-btn kiosk-audio-player-previous"
      :disabled="!available || station"
      :title="tooltips ? $t(chapterMode ? 'page.kiosk.audio.tooltip.previousChapter' : 'page.kiosk.audio.tooltip.previous') : null"
      @click="previous"
    >
      <v-icon>skip_previous</v-icon>
    </v-btn>
    <v-btn
      v-if="!narrow"
      icon
      class="kiosk-audio-player-btn kiosk-audio-player-back10"
      :disabled="!seekable"
      :title="tooltips ? $t(longSkip ? 'page.kiosk.audio.tooltip.back30' : 'page.kiosk.audio.tooltip.back10') : null"
      @click="skip(-skipSeconds)"
    >
      <v-icon>{{ longSkip ? 'replay_30' : 'replay_10' }}</v-icon>
    </v-btn>
    <v-btn
      icon
      class="kiosk-audio-player-btn kiosk-audio-player-playpause"
      :disabled="!available"
      :title="tooltips ? $t(playing ? 'page.kiosk.audio.tooltip.pause' : 'page.kiosk.audio.tooltip.play') : null"
      :aria-label="$t(playing ? 'page.kiosk.audio.tooltip.pause' : 'page.kiosk.audio.tooltip.play')"
      @click="command(playing ? 'pause' : 'play')"
    >
      <span class="kiosk-audio-player-playpause-circle">
        <v-icon>{{ playing ? 'pause' : 'play_arrow' }}</v-icon>
      </span>
    </v-btn>
    <v-btn
      v-if="!narrow"
      icon
      class="kiosk-audio-player-btn kiosk-audio-player-forward10"
      :disabled="!seekable"
      :title="tooltips ? $t(longSkip ? 'page.kiosk.audio.tooltip.forward30' : 'page.kiosk.audio.tooltip.forward10') : null"
      @click="skip(skipSeconds)"
    >
      <v-icon>{{ longSkip ? 'forward_30' : 'forward_10' }}</v-icon>
    </v-btn>
    <v-btn
      icon
      class="kiosk-audio-player-btn kiosk-audio-player-next"
      :disabled="!available || station || (chapterMode && nextChapterStart === null)"
      :title="tooltips ? $t(chapterMode ? 'page.kiosk.audio.tooltip.nextChapter' : 'page.kiosk.audio.tooltip.next') : null"
      @click="next"
    >
      <v-icon>skip_next</v-icon>
    </v-btn>
    <AudioShuffleToggle
      v-if="!narrow"
      class="kiosk-audio-player-btn kiosk-audio-player-shuffle"
      :target="target"
      :disabled="!available"
    ></AudioShuffleToggle>

    <div v-if="live" class="kiosk-audio-player-progress kiosk-audio-player-live">
      <span class="kiosk-audio-player-live-badge">{{ $t('page.kiosk.audio.live') }}</span>
    </div>
    <AudioSeekSlider
      v-else
      ref="seek"
      class="kiosk-audio-player-progress"
      time-class="kiosk-audio-player-time"
      slider-class="kiosk-audio-player-slider"
      :title="tooltips ? $t('page.kiosk.audio.tooltip.seek') : null"
      :target="target"
      :disabled="!available"
      :show-time="!narrow"
      :range-start="chapterRange ? chapterRange.start : null"
      :range-end="chapterRange ? chapterRange.end : null"
      @position="barPosition = $event"
    ></AudioSeekSlider>

    <v-menu
      top
      offset-y
      :close-on-content-click="false"
      :disabled="!available"
    >
      <template v-slot:activator="{ on, attrs }">
        <v-btn
          icon
          class="kiosk-audio-player-btn kiosk-audio-player-volume"
          :disabled="!available"
          :title="tooltips ? $t('page.kiosk.audio.tooltip.volume') : null"
          v-bind="attrs"
          v-on="on"
        >
          <v-icon>{{ shownVolume === 0 ? 'volume_off' : 'volume_up' }}</v-icon>
        </v-btn>
      </template>
      <v-card class="kiosk-audio-player-volume-menu pa-2">
        <v-slider
          class="kiosk-audio-player-volume-slider"
          :aria-label="$t('control.volume')"
          vertical
          :value="shownVolume"
          :color="volumeColors.color"
          :track-color="volumeColors.trackColor"
          min="0"
          max="100"
          step="1"
          hide-details
          @start="volumeStart"
          @input="volumeInput"
          @end="finishVolume"
          @change="finishVolume"
        ></v-slider>
        <div class="text-center text-caption kiosk-audio-player-volume-value">{{ shownVolume }}</div>
      </v-card>
    </v-menu>

    <v-btn
      icon
      class="kiosk-audio-player-btn kiosk-audio-player-radio"
      :disabled="!available"
      :title="tooltips ? $t('page.kiosk.audio.tooltip.radio') : null"
      :aria-expanded="openPopup === 'radio' ? 'true' : 'false'"
      @click="togglePopup('radio')"
    >
      <v-icon>radio</v-icon>
    </v-btn>
    <v-btn
      icon
      class="kiosk-audio-player-btn kiosk-audio-player-books"
      :disabled="!available"
      :title="tooltips ? $t('page.kiosk.audio.tooltip.audiobooks') : null"
      :aria-label="$t('page.kiosk.audio.tooltip.audiobooks')"
      :aria-expanded="openPopup === 'books' ? 'true' : 'false'"
      @click="togglePopup('books')"
    >
      <v-icon>menu_book</v-icon>
    </v-btn>

    <AudioQueueDialog
      :value="openPopup === 'queue'"
      :target="target"
      :position="barPosition"
      @input="popupInput('queue', $event)"
      @stack="popupZ = $event"
    ></AudioQueueDialog>
    <AudioRadioDialog
      :value="openPopup === 'radio'"
      :target="target"
      @input="popupInput('radio', $event)"
      @stack="popupZ = $event"
    ></AudioRadioDialog>
    <AudioBooksDialog
      :value="openPopup === 'books'"
      :target="target"
      @input="popupInput('books', $event)"
      @stack="popupZ = $event"
    ></AudioBooksDialog>
  </v-footer>
</template>

<script lang="js">
import { mapGetters } from 'vuex'
import { acquire, release } from '@/utils/audioState'
import { singleton as audioService, MAIN_GROUP_COLOR } from '@/utils/webservices/audioService'
import { audioSelection, selectAudioTarget, resolveTarget, selectedRoomOf, mainGroupRooms } from '@/utils/audioTarget'
import { openAudioTool } from '@/utils/planView'
import { audioCommand } from '@/mixins/audioCommand'
import { createLiveSender } from '@/utils/liveSender'
import {
  AUDIOBOOK_SKIP_SECONDS, audiobookIdOf, chapterEndOf, chapterIndexAt, itemKindOf,
  nextChapterTarget, previousChapterTarget
} from '@/utils/audiobooks'
import { volumeSliderColors } from '@/utils/audioVolumeColors'
import AudioQueueDialog from '@/components/audio/AudioQueueDialog.vue'
import AudioRadioDialog from '@/components/audio/AudioRadioDialog.vue'
import AudioBooksDialog from '@/components/audio/AudioBooksDialog.vue'
import AudioSeekSlider from '@/components/audio/AudioSeekSlider.vue'
import AudioShuffleToggle from '@/components/audio/AudioShuffleToggle.vue'
import AudioStreamChip from '@/components/audio/AudioStreamChip.vue'
import AudioThumb from '@/components/audio/AudioThumb.vue'
import AudioPlayingBars from '@/components/audio/AudioPlayingBars.vue'
import { token } from '@/utils/tokens'

/** A station's URI: `<provider>://radio/<id>` (MA's radio items). */
const STATION_URI = /^[a-z_]+:\/\/radio\//

// How long a released volume slider keeps its value while no newer state arrives.
const HOLD_MS = 3000

/*
 * Audiobooks with their chapters, by book id, for the session (openspec change
 * `kiosk-audiobooks`, D2). Shared by every bar instance; a failed load is not
 * kept, so the book is asked for again the next time it starts.
 */
const bookCache = new Map()

/**
 * The music player bar along the bottom of every kiosk page (openspec change
 * `kiosk-audio-player`). It controls one target - the main group or a room that
 * plays on its own - and shows that target's colour. Everything it shows comes
 * from the shared audio state; commands are sent and the next state shows
 * their effect, except for the two sliders, which hold the released value
 * until that state arrives (design.md D7). The seek slider is the shared
 * `AudioSeekSlider` (openspec change `kiosk-search-track-preview`). The volume slider sends its level
 * live while dragged (openspec change `kiosk-live-volume`). The shuffle toggle
 * is the player's mode, shared with the queue popup (change
 * `audio-shuffle-on-player`).
 *
 * While an audiobook or podcast episode plays the skip buttons jump 30 s;
 * an audiobook with at least two chapters puts the bar into chapter mode
 * (change `kiosk-audiobooks`, D2/D3): title and slider follow the current
 * chapter, and previous/next seek between chapters instead of moving in the
 * queue. The chapter is taken from the position the slider shows.
 *
 * Change `refine-kiosk-audio-and-chrome` (D2-D4): the target selector is a
 * stream chip with the rooms or the kind of what plays below the name, the
 * cover and the playing bars stand before the title, play/pause is the one
 * filled control, a stream without duration shows "Live" in place of the
 * slider, and a control that cannot be used stays pale at its place. The bar
 * owns which of its popups is open (`openPopup`); while one is, the bar is
 * lifted above the dialog overlay and stays usable.
 */
export default {
  name: 'KioskAudioBar',

  mixins: [audioCommand],

  components: {
    AudioQueueDialog,
    AudioRadioDialog,
    AudioBooksDialog,
    AudioSeekSlider,
    AudioShuffleToggle,
    AudioStreamChip,
    AudioThumb,
    AudioPlayingBars
  },

  data: () => ({
    store: null,
    selectionStore: audioSelection,
    volumeDragging: false,
    volumeDrag: null,
    volumeHeld: null,
    volumeHoldTimer: null,
    // 'queue' | 'radio' | 'books' | null: the popup of the bar that is open
    openPopup: null,
    // the z-index of the open popup: the bar stands at it, above its overlay
    popupZ: null,
    // the position the seek slider shows, in the whole track
    barPosition: 0,
    // the loaded book of the current track, or null
    book: null
  }),

  computed: {
    ...mapGetters('gui/tooltips', {
      tooltips: 'tooltips',
      openDelay: 'openDelay'
    }),
    state () {
      return this.store ? this.store.state : null
    },
    /** 'main', 'room:<id>' or 'player:<targetId>', shared with the plan's stream chips. */
    selection () {
      return this.selectionStore.key
    },
    available () {
      return !!this.store && this.store.available && !!this.state
    },
    narrow () {
      return this.$vuetify.breakpoint.xsOnly
    },
    /** 600 to 959 px: 44 px buttons instead of 56 (change `kiosk-overview-room-for-audio-bar`, D2). */
    medium () {
      return this.$vuetify.breakpoint.smOnly
    },
    volumeColors () {
      return volumeSliderColors()
    },
    selectedRoom () {
      return selectedRoomOf(this.state, this.selection)
    },
    /** The selection resolved against the state: the room while it may be one, else the main group. */
    target () {
      return resolveTarget(this.state, this.selection, this.$t('page.kiosk.audio.mainGroup'))
    },
    /**
     * True once a loaded state has made a remembered room fall back to the main
     * group. Never for a web player: it stays remembered while it is gone and is
     * controlled again when it comes back (openspec change
     * `audio-web-player-targets`, design D3).
     */
    selectionFellBack () {
      return !!this.state && this.selection.startsWith('room:') && !this.selectedRoom
    },
    targetIcon () {
      const kind = this.target ? this.target.kind : 'main'
      return kind === 'room' ? 'speaker' : kind === 'player' ? 'devices' : 'speaker_group'
    },
    targetName () {
      return this.target ? this.target.name : this.$t('page.kiosk.audio.mainGroup')
    },
    targetColor () {
      if (!this.available) {
        return token('--c-offline')
      }
      return this.target ? this.target.color : MAIN_GROUP_COLOR
    },
    /** The target as the plan's stream chips describe a stream. */
    targetStream () {
      const t = this.target
      return {
        key: t ? t.key : 'main',
        kind: t ? t.kind : 'main',
        name: this.targetName,
        color: this.targetColor,
        playback: this.playback
      }
    },
    /**
     * The selector's second line: the main group's number of rooms, the kind of
     * what a solo target plays (radio, audiobook), else nothing (D2).
     */
    targetSubtitle () {
      if (!this.available || !this.target) {
        return null
      }
      if (this.target.kind === 'main') {
        const n = mainGroupRooms(this.state).length
        return n > 0 ? this.$tc('page.kiosk.audio.roomCount', n, { n }) : null
      }
      if (this.station) {
        return this.$t('page.kiosk.audio.kindRadio')
      }
      if (this.itemKind === 'audiobook') {
        return this.$t('page.kiosk.audio.kindAudiobook')
      }
      return null
    },
    /** A radio station plays: a stream without duration from a station. */
    station () {
      return this.available && !!this.track && this.duration === null &&
        ((!!this.track.uri && STATION_URI.test(this.track.uri)) || (!!this.playback.sourceUri && STATION_URI.test(this.playback.sourceUri)))
    },
    /** A track without duration: "Live" in place of the progress slider. */
    live () {
      return this.available && !!this.track && this.duration === null
    },
    playback () {
      return this.target ? this.target.playback : null
    },
    track () {
      return this.playback ? this.playback.track : null
    },
    playing () {
      return !!this.playback && this.playback.state === 'playing'
    },
    duration () {
      return this.playback && this.playback.duration ? this.playback.duration : null
    },
    seekable () {
      return this.available && !!this.track && this.duration !== null
    },
    shownVolume () {
      if (this.volumeDragging && this.volumeDrag !== null) {
        return this.volumeDrag
      }
      if (this.volumeHeld !== null) {
        return this.volumeHeld
      }
      return this.target && this.target.volume !== null ? this.target.volume : 0
    },
    itemKind () {
      return this.track ? itemKindOf(this.track.uri) : null
    },
    longSkip () {
      return this.itemKind !== null
    },
    skipSeconds () {
      return this.longSkip ? AUDIOBOOK_SKIP_SECONDS : 10
    },
    bookId () {
      return this.track ? audiobookIdOf(this.track.uri) : null
    },
    /** The chapters while the bar is in chapter mode, else null. */
    chapters () {
      if (!this.book || this.bookId === null || `${this.book.id}` !== this.bookId || this.book.chapters.length < 2) {
        return null
      }
      return this.book.chapters
    },
    chapterMode () {
      return this.chapters !== null && this.seekable
    },
    chapterIndex () {
      return this.chapterMode ? chapterIndexAt(this.chapters, this.barPosition) : -1
    },
    chapterRange () {
      if (this.chapterIndex < 0) {
        return null
      }
      return { start: this.chapters[this.chapterIndex].start, end: chapterEndOf(this.chapters, this.chapterIndex, this.duration) }
    },
    nextChapterStart () {
      return this.chapterMode ? nextChapterTarget(this.chapters, this.barPosition) : null
    },
    titleText () {
      if (!this.available) {
        return this.$t('page.kiosk.audio.unreachable')
      }
      if (this.chapterIndex >= 0) {
        return this.chapters[this.chapterIndex].name
      }
      return this.track && this.track.title ? this.track.title : this.$t('page.kiosk.audio.nothingPlaying')
    },
    artistText () {
      if (!this.available || !this.track) {
        return null
      }
      if (this.chapterIndex >= 0) {
        return this.book.authors.length > 0 ? `${this.book.name} · ${this.book.authors.join(', ')}` : this.book.name
      }
      return this.track.artist
    }
  },

  watch: {
    // The bar outlives a page change (a tap on the water alarm works above an
    // open dialog), and its dialogs must not cover the page that was opened.
    '$route.path' () {
      this.openPopup = null
    },
    selectionFellBack: {
      immediate: true,
      handler (fellBack) {
        // A room that rejoined the group, vanished or went offline is dropped
        // from the stored choice, so it is not picked again on its own days
        // later when it happens to be solo once more.
        if (fellBack) {
          selectAudioTarget('main')
        }
      }
    },
    'target.volume' (volume) {
      // Echoes of levels sent during the drag must not move the slider back;
      // only the released level itself (or HOLD_MS) ends the hold.
      if (this.volumeHeld !== null && volume === this.volumeHeld) {
        this.clearVolumeHold()
      }
    },
    'target.key' () {
      this.clearVolumeHold()
      this.cancelVolumeSender()
    },
    bookId: {
      immediate: true,
      handler (id) {
        this.loadBook(id)
      }
    }
  },

  methods: {
    /** The opener of the open popup closes it; another opener shows its own popup instead (D4). */
    togglePopup (name) {
      this.openPopup = this.openPopup === name ? null : name
    },
    /** A popup closed itself (X, Escape, a tap beside it, a played station). */
    popupInput (name, open) {
      if (!open && this.openPopup === name) {
        this.openPopup = null
      } else if (open) {
        this.openPopup = name
      }
    },
    /**
     * The target selector opens the plan in the tool Audio (openspec change
     * `kiosk-plan-tools`, design D7); while that tool is shown it does nothing.
     */
    openAudioTool () {
      const route = this.$route
      if (route.name === 'kioskPlan' && route.params.tool === 'audio') {
        return
      }
      const from = route.name === 'kioskPlan'
        ? { tool: route.params.tool }
        : { route: route.fullPath, name: route.name }
      this.$router.push(openAudioTool(from)).catch(() => {
        // a second tap while the first one is still navigating
      })
    },
    command (name) {
      if (!this.target) {
        return
      }
      const targetId = this.target.targetId
      this.runAudioCommand(() => audioService.command(targetId, name))
    },
    skip (seconds) {
      if (this.$refs.seek) {
        this.$refs.seek.skip(seconds)
      }
    },
    previous () {
      if (this.chapterMode && this.$refs.seek) {
        this.$refs.seek.seekTo(previousChapterTarget(this.chapters, this.barPosition))
      } else if (this.itemKind === 'audiobook' && this.seekable && this.$refs.seek) {
        // MA's `previous` on a book resumes instead of restarting (server brief)
        this.$refs.seek.seekTo(0)
      } else {
        this.command('previous')
      }
    },
    next () {
      if (this.chapterMode) {
        if (this.nextChapterStart !== null && this.$refs.seek) {
          this.$refs.seek.seekTo(this.nextChapterStart)
        }
      } else {
        this.command('next')
      }
    },
    /** Loads the playing book's chapters once per id; a failure leaves the bar in plain mode (D2). */
    async loadBook (id) {
      if (id === null) {
        this.book = null
        return
      }
      if (bookCache.has(id)) {
        this.book = bookCache.get(id)
        return
      }
      this.book = null
      try {
        const book = await audioService.getAudiobook(id)
        if (book) {
          bookCache.set(id, book)
          if (this.bookId === id) {
            this.book = book
          }
        }
      } catch (err) {
        // plain mode with ±30 s; asked again the next time the book starts
      }
    },
    clearVolumeHold () {
      if (this.volumeHoldTimer !== null) {
        clearTimeout(this.volumeHoldTimer)
        this.volumeHoldTimer = null
      }
      this.volumeHeld = null
    },
    holdVolume (level) {
      this.clearVolumeHold()
      this.volumeHeld = level
      this.volumeHoldTimer = setTimeout(() => this.clearVolumeHold(), HOLD_MS)
    },
    cancelVolumeSender () {
      if (this.volumeSender !== null) {
        this.volumeSender.cancel()
        this.volumeSender = null
        this.volumeSenderKey = null
      }
    },
    /**
     * The live sender for the current target, bound to that target as it is
     * now, so a target switch mid-drag cannot send to the new target.
     */
    ensureVolumeSender () {
      const target = this.target
      if (!target) {
        return null
      }
      if (this.volumeSender === null || this.volumeSenderKey !== target.key) {
        this.cancelVolumeSender()
        // A solo room is turned up through its room, which the server maps to
        // the room's own player; the main group and a web player through
        // their target.
        const { kind, roomId, targetId } = target
        this.volumeSender = createLiveSender(level => kind === 'room'
          ? audioService.setRoomVolume(roomId, level)
          : audioService.setTargetVolume(targetId, level))
        this.volumeSenderKey = target.key
      }
      return this.volumeSender
    },
    volumeStart (value) {
      this.volumeDragging = true
      this.volumeDrag = value
      this.ensureVolumeSender()
    },
    volumeInput (value) {
      if (this.volumeDragging) {
        this.volumeDrag = value
        if (this.volumeSender !== null) {
          this.volumeSender.push(value)
        }
      }
    },
    /**
     * Release (`end`) and `change` both land here; a release fires both, a
     * key press or click only `change`. The sender does not resend a level it
     * already sent, so the second call sends nothing.
     */
    finishVolume (level) {
      this.volumeDragging = false
      this.volumeDrag = null
      this.holdVolume(level)
      const sender = this.ensureVolumeSender()
      if (sender !== null) {
        sender.flush(level, call => this.runAudioCommand(call))
      }
    }
  },

  created () {
    // not reactive: the live volume sender of the current drag target
    this.volumeSender = null
    this.volumeSenderKey = null
    this.store = acquire()
  },

  mounted () {
    // Vuetify measures the footer once, to pad v-main by its height. The bar
    // grows by the bottom safe area (styles/tokens/_viewport.scss), which
    // changes when a phone turns, so it is measured again whenever its
    // height changes. The border box: the inset is padding, the content box
    // stays 60 px.
    if (typeof ResizeObserver !== 'undefined') {
      this.footerObserver = new ResizeObserver(() => {
        if (this.$refs.footer) {
          this.$refs.footer.callUpdate()
        }
      })
      this.footerObserver.observe(this.$el, { box: 'border-box' })
    }
  },

  beforeDestroy () {
    if (this.footerObserver) {
      this.footerObserver.disconnect()
    }
    release()
    this.clearVolumeHold()
    this.cancelVolumeSender()
  }
}
</script>

<style lang="scss">
@import '@/styles/_slider.scss';

.kiosk-audio-player.v-footer {
  // In CSS rather than the `height` prop: VFooter parses that prop and drops a
  // value that is not a number, so a CSS variable never reaches the element.
  // Vuetify then measures the rendered height to pad v-main by.
  // The bottom safe area (a gesture bar) is added below the 60 px of content,
  // so the background fills it and the buttons sit above it; the sides keep
  // the content clear of a landscape notch (styles/tokens/_viewport.scss).
  height: calc(var(--kiosk-audio-bar-height) + var(--safe-bottom));
  padding: 0 var(--safe-right) var(--safe-bottom) var(--safe-left);
  display: flex;
  flex-wrap: nowrap;
  align-items: stretch;
  overflow: hidden;
  // The target's colour along the top edge. A shadow rather than a border, so
  // the footer's measured height - which Vuetify pads v-main by - stays the
  // full bar height.
  box-shadow: inset 0 2px 0 var(--kiosk-audio-target-color) !important;

  // 56 px from 960 px up, 44 px from 600 px, 36 px on phones (modifiers
  // below); icons 28 px from 600 px up (change
  // `kiosk-overview-room-for-audio-bar`, D2). The shuffle toggle is its own
  // v-btn with the same class, so it follows.
  .v-btn.kiosk-audio-player-btn {
    height: 100%;
    width: 56px;
    min-width: 56px;
    flex: 0 0 auto;
    border-radius: 0;

    .v-icon {
      font-size: 28px;
    }
  }
}

.kiosk-audio-player--unavailable {
  .kiosk-audio-player-title,
  .kiosk-audio-player-progress {
    opacity: 0.5;
  }
}

// One of the bar's popups is open: the bar stands at the popup's z-index,
// above its overlay (Vuetify counts dialogs up from 202, the overlay one
// below), so it stays usable (D4; mixins/audioBarPopup.js keeps a tap on it
// from closing the popup). A dialog opened from the popup covers it again.
.v-application .kiosk-audio-player.v-footer.kiosk-audio-player--popup {
  z-index: var(--kiosk-audio-popup-z, 202) !important;
}

// Cover, playing bars and title are one button that opens the queue (D2).
.kiosk-audio-player-title {
  display: flex;
  align-items: center;
  gap: 8px;
  // the title takes more of the free width than the progress slider (D2)
  flex: 3 1 0;
  min-width: 0;
  padding: 0 8px;
  text-align: left;
  color: inherit;
}

.kiosk-audio-player-title .audio-thumb.kiosk-audio-player-cover {
  border-radius: var(--radius-s);
}

.kiosk-audio-player-title-texts {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;

  span {
    display: block;
    max-width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.kiosk-audio-player-title-main {
  font-size: var(--fs-16);
  line-height: 20px;
  color: var(--c-text-high);
}

.kiosk-audio-player-title-artist {
  font-size: var(--fs-14);
  line-height: 17px;
  color: var(--c-text-medium);
}

// Play/pause on a filled circle: the one emphasised control of the bar (D3).
.kiosk-audio-player-playpause-circle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  background-color: var(--c-surface-3);
}

.kiosk-audio-player-playpause.v-btn--disabled .kiosk-audio-player-playpause-circle {
  background-color: var(--c-surface-2);
}

// "Live" in place of the progress slider, for a stream without duration.
.kiosk-audio-player-live {
  justify-content: center;
}

.kiosk-audio-player-live-badge {
  padding: 2px 10px;
  border: 1px solid var(--c-text-medium);
  border-radius: var(--radius-s);
  font-size: var(--fs-14);
  line-height: 20px;
  color: var(--c-text-high);
}

.kiosk-audio-player-progress {
  display: flex;
  align-items: center;
  flex: 2 1 0;
  min-width: 70px;
  max-width: 320px;
  padding: 0 4px;

  .v-input {
    margin: 0;
  }
}

.kiosk-audio-player-time {
  flex: 0 0 auto;
  min-width: 36px;
  font-size: 12px;
  text-align: right;
  margin-right: 4px;
  font-variant-numeric: tabular-nums;
}

// Twice Vuetify's 150px long and 1.5 times as wide (track, thumb, touch area)
// as the default vertical slider (openspec change `kiosk-queue-live-updates`).
// Shorter on low screens, so the menu stays above the bar in phone landscape:
// the 69 px are Vuetify's 12 px menu margin to the viewport top, the slider's
// 12 + 9 px margins, the card's 16 px padding and the 20 px value line.
// The input itself is pinned to 36 px: the menu card is at least as wide as
// the 56 px volume button and would stretch it.
.kiosk-audio-player-volume-menu .v-input.kiosk-audio-player-volume-slider {
  width: 36px;
  flex: 0 0 auto;
  margin: 0 auto;
}

.kiosk-audio-player-volume-menu .kiosk-audio-player-volume-slider {
  // the one slider form, 24 px thumb (change `refine-kiosk-audio-and-chrome`, D1)
  @include kiosk-slider(24px);

  .v-slider--vertical {
    width: 36px;
    min-height: 0;
    // half the 24 px thumb, so the thumb at 0 still shows (Vuetify: 12 px)
    margin-bottom: 12px;
    height: #{'min(300px, calc(var(--app-height) - var(--kiosk-audio-bar-height) - var(--safe-bottom) - 69px))'};
  }
}

.kiosk-audio-player-volume-value {
  opacity: 1;
}

.kiosk-audio-player.v-footer.kiosk-audio-player--medium {
  .v-btn.kiosk-audio-player-btn {
    width: 44px;
    min-width: 44px;
  }
}

// Below 720 px the cover goes first, so the title keeps some width; the
// playing bars stay (design, risk "Bar gets tight").
@media (max-width: 719px) {
  .kiosk-audio-player .audio-thumb.kiosk-audio-player-cover {
    display: none;
  }

  .kiosk-audio-player .kiosk-audio-player-progress {
    min-width: 60px;
  }
}

.kiosk-audio-player.v-footer.kiosk-audio-player--narrow {
  .kiosk-audio-player-title {
    gap: 6px;
    padding: 0 6px;
  }

  .kiosk-audio-player-playpause-circle {
    width: 34px;
    height: 34px;
  }

  .v-btn.kiosk-audio-player-btn {
    width: 36px;
    min-width: 36px;

    .v-icon {
      font-size: 24px;
    }
  }

  // The 44 px hit area of a 36 px button (styles/_controls.scss) reaches 4 px
  // past each side. The audio books button is the bar's last control, so its
  // hit area ends at the bar's edge instead of making the bar's content
  // 4 px wider than the bar (change `phone-and-small-screens`, D7).
  .v-btn.kiosk-audio-player-books::after {
    right: 0;
  }
}
</style>
