<template>
  <div class="audio-playlist-list">
    <div class="audio-editor-toolbar">
      <v-text-field
        :value="filter"
        class="audio-playlist-filter"
        :label="$t('page.kiosk.audio.editor.filter')"
        prepend-inner-icon="search"
        clearable
        hide-details
        dense
        outlined
        @input="$emit('update:filter', $event || '')"
      ></v-text-field>
      <v-btn color="primary" large class="audio-playlist-create ml-2" :disabled="busy" :aria-label="$t('page.kiosk.audio.editor.newPlaylist')" @click="$emit('create')">
        <v-icon left>add</v-icon>
        <span class="audio-playlist-create-text">{{ $t('page.kiosk.audio.editor.newPlaylist') }}</span>
      </v-btn>
    </div>
    <v-switch
      :input-value="showReadOnly"
      class="audio-playlist-readonly-toggle px-4 mt-0 mb-2"
      :label="$t('page.kiosk.audio.editor.showReadOnly')"
      hide-details
      inset
      @change="$emit('update:showReadOnly', !!$event)"
    ></v-switch>

    <KioskListState
      class="audio-playlist-state px-4"
      :class="{ 'audio-playlist-failed': !!failed && !playlists.length }"
      :loading="loading && !playlists.length"
      :error="failed"
      :as-of="asOf"
      :empty="!loading && playlists.length === 0"
      :no-match="playlists.length > 0 && shown.length === 0"
      :content="shown.length > 0"
      :empty-text="$t('page.kiosk.audio.editor.noPlaylists')"
      :error-text="$t('page.kiosk.audio.editor.loadFailed')"
      :rows="6"
      @retry="$emit('retry')"
      @clear="clearFilters"
    >
    <v-virtual-scroll
      ref="scroll"
      class="audio-playlist-scroll"
      :items="shown"
      :item-height="56"
      bench="4"
    >
      <template v-slot:default="{ item }">
        <div
          :key="`e-${item.id}`"
          class="audio-editor-playlist"
          :class="{ 'audio-editor-playlist--readonly': !item.editable }"
          :data-id="item.id"
          @click="$emit('open', item)"
        >
          <v-img v-if="item.imageUrl" :src="item.imageUrl" class="audio-queue-cover" width="40" height="40" contain></v-img>
          <div v-else class="audio-queue-cover audio-queue-cover--empty"><v-icon small>queue_music</v-icon></div>
          <div class="audio-queue-text">
            <div class="audio-queue-title">{{ item.name }}</div>
            <div v-if="item.trackCount !== null" class="audio-queue-artist text-caption">{{ item.trackCount }}</div>
          </div>
          <v-icon
            v-if="!item.editable"
            class="audio-playlist-lock ml-2"
            small
            :aria-label="$t('page.kiosk.audio.editor.readOnlyMark')"
          >lock</v-icon>
          <v-icon class="ml-1">chevron_right</v-icon>
        </div>
      </template>
    </v-virtual-scroll>
    </KioskListState>
  </div>
</template>

<script lang="js">
// Not in the global component list of plugins/vuetify.ts; only the editor's lazy chunk needs it.
import { VVirtualScroll } from 'vuetify/lib'
import KioskListState from '@/components/kiosk/KioskListState.vue'

/**
 * The playlists of the editor (openspec change `kiosk-playlist-editor`, design
 * D2). MA holds about 1450, almost all read-only m3u files, so only editable
 * ones are listed until the toggle is on; filtering is on the client and the
 * rows are virtual at a fixed 56 px.
 *
 * Vuetify 2's `v-virtual-scroll` measures how many rows fit only when it
 * mounts and on scroll. The editor mounts it inside a dialog that is not yet
 * visible (height 0), so it rendered only its `bench` rows - a playlist past
 * them (a new one, or simply the fifth) never showed up. It is measured again
 * whenever its size or the shown list changes.
 */
export default {
  name: 'AudioPlaylistList',

  components: { VVirtualScroll, KioskListState },

  props: {
    playlists: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    /** what the last load threw, null when fine */
    failed: { type: [Object, Error], default: null },
    /** time of the last successful load */
    asOf: { type: Date, default: null },
    busy: { type: Boolean, default: false },
    // Held by the editor, so they survive opening a playlist and coming back.
    filter: { type: String, default: '' },
    showReadOnly: { type: Boolean, default: false }
  },

  data: () => ({
    resizeObserver: null
  }),

  watch: {
    shown () {
      this.$nextTick(() => this.measure())
    }
  },

  mounted () {
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.measure())
      this.observeScroll()
    }
    window.addEventListener('resize', this.measure)
    this.$nextTick(() => this.measure())
  },

  updated () {
    // The scroll is behind v-if/v-else and may have been replaced.
    this.observeScroll()
  },

  beforeDestroy () {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
      this.resizeObserver = null
    }
    window.removeEventListener('resize', this.measure)
  },

  methods: {
    clearFilters () {
      this.$emit('update:filter', '')
      this.$emit('update:showReadOnly', true)
    },
    observeScroll () {
      const scroll = this.$refs.scroll
      const el = scroll ? scroll.$el : null
      if (!this.resizeObserver || el === this.observedEl) {
        return
      }
      this.resizeObserver.disconnect()
      this.observedEl = el
      if (el) {
        this.resizeObserver.observe(el)
        this.measure()
      }
    },
    measure () {
      const scroll = this.$refs.scroll
      if (scroll && typeof scroll.onScroll === 'function') {
        scroll.onScroll()
      }
    }
  },

  computed: {
    shown () {
      const q = (this.filter || '').trim().toLowerCase()
      return this.playlists
        .filter(p => (this.showReadOnly || p.editable) && (q === '' || p.name.toLowerCase().includes(q)))
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
    }
  }
}
</script>

<style lang="scss">
.audio-playlist-list {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.audio-editor-toolbar {
  display: flex;
  align-items: center;
  padding: 12px 16px;
}

.audio-playlist-state {
  display: flex;
  flex-direction: column;
  flex: 1 1 0;
  min-height: 0;
}

// the rows reach the edges; the states keep the list's inset
.audio-playlist-state > .audio-playlist-scroll {
  margin: 0 -16px;
}

.audio-playlist-scroll {
  flex: 1 1 0;
  min-height: 0;
}

.audio-editor-playlist {
  display: flex;
  align-items: center;
  height: 56px;
  padding: 0 16px;
  cursor: pointer;
  border-bottom: 1px solid var(--c-divider);
}

.audio-editor-message {
  opacity: 0.8;
}

@media (max-width: 599px) {
  .audio-playlist-create-text {
    display: none;
  }

  .audio-playlist-create .v-icon--left {
    margin: 0;
  }
}
</style>
