<template>
  <div class="kiosk-list-state" :aria-busy="String(showLoading)">
    <!-- 1: content from an earlier load, the refresh failed -->
    <template v-if="hasContent && shownError">
      <div class="kiosk-list-state-stale" role="status">
        <v-icon small class="kiosk-list-state-stale-icon" aria-hidden="true">history</v-icon>
        <span class="kiosk-list-state-stale-text">{{ staleText }}</span>
        <v-btn text small class="kiosk-list-state-retry" @click="$emit('retry')">
          <v-icon left small>refresh</v-icon>{{ $t('listState.retry') }}
        </v-btn>
      </div>
      <slot></slot>
    </template>

    <!-- 2: nothing to show, the load failed -->
    <div v-else-if="shownError" class="kiosk-list-state-error" role="alert">
      <v-icon class="kiosk-list-state-error-icon" aria-hidden="true">warning</v-icon>
      <div class="kiosk-list-state-error-text">
        <div class="kiosk-list-state-error-what">{{ errorText || $t('listState.loadError') }}</div>
        <div class="kiosk-list-state-error-why">{{ reason }}</div>
      </div>
      <v-btn outlined class="kiosk-list-state-retry" @click="$emit('retry')">
        <v-icon left>refresh</v-icon>{{ $t('listState.retry') }}
      </v-btn>
    </div>

    <!-- 3: first load -->
    <div v-else-if="showLoading" class="kiosk-list-state-loading" :class="{ 'kiosk-list-state-loading--tiles': tiles }">
      <span class="kiosk-list-state-sr">{{ $t('listState.loading') }}</span>
      <template v-if="tiles">
        <div v-for="n in rows" :key="n" class="kiosk-list-state-tile" :style="{ height: `${tileSize}px` }" aria-hidden="true"></div>
      </template>
      <template v-else>
        <div v-for="n in rows" :key="n" class="kiosk-list-state-row" :style="{ height: `${rowHeight}px` }" aria-hidden="true">
          <span class="kiosk-list-state-bar kiosk-list-state-bar--thumb"></span>
          <span class="kiosk-list-state-lines">
            <span class="kiosk-list-state-bar" :style="{ width: `${40 + (n * 17) % 35}%` }"></span>
            <span class="kiosk-list-state-bar kiosk-list-state-bar--small"></span>
          </span>
        </div>
      </template>
    </div>

    <!-- 4: loaded, nothing there (or nothing matches) -->
    <div v-else-if="noMatch" class="kiosk-list-state-empty kiosk-list-state-no-match">
      <v-icon class="kiosk-list-state-empty-icon" aria-hidden="true">search_off</v-icon>
      <span>{{ $t('listState.noMatch') }}</span>
      <v-btn outlined class="kiosk-list-state-clear" @click="$emit('clear')">
        <v-icon left>filter_alt_off</v-icon>{{ $t('listState.clearFilters') }}
      </v-btn>
    </div>
    <div v-else-if="empty" class="kiosk-list-state-empty">
      <v-icon class="kiosk-list-state-empty-icon" aria-hidden="true">inbox</v-icon>
      <span>{{ emptyText }}</span>
      <slot name="empty-action"></slot>
    </div>

    <!-- 5: the list -->
    <slot v-else></slot>
  </div>
</template>

<script lang="js">
import { toLoadError, reasonText } from '@/utils/loadError'
import { asOfText } from '@/utils/freshness'

/**
 * The states of a list (openspec change `kiosk-states-lists-and-popups`,
 * design D1). The page keeps its data and flags and passes them in; this shows,
 * in this order: the content with a "Stand 08:50 · reason" line when a refresh
 * failed; an error card with reason and "Erneut versuchen" when there is no
 * content; placeholder rows or tiles while the first load runs; the empty
 * sentence (or "Kein Treffer" with a control that clears search and filters);
 * else the list (default slot).
 *
 * A cancelled call (connection recovery) is no error: the list keeps loading
 * and, as nothing on screen could be tapped to load again, asks for the load
 * once more by itself a moment later (`retry`), at most a few times in a row.
 */

// the client restart that cancelled the call is over by then
const CANCELLED_RETRY_MS = 1000
// a retry that is cancelled again means more than a restart: stop asking
const CANCELLED_RETRIES = 3
export default {
  name: 'KioskListState',

  props: {
    loading: { type: Boolean, default: false },
    /** what the load threw (axiosUtils' error) or a LoadError; null when fine */
    error: { type: [Object, Error], default: null },
    empty: { type: Boolean, default: false },
    emptyText: { type: String, default: '' },
    /** empty only because of search or filters: "Kein Treffer" */
    noMatch: { type: Boolean, default: false },
    /** the page's "… konnten nicht geladen werden" */
    errorText: { type: String, default: null },
    /** time of the last successful load */
    asOf: { type: Date, default: null },
    /** whether content is on screen; by default: loaded once and not empty */
    content: { type: Boolean, default: null },
    rows: { type: Number, default: 4 },
    rowHeight: { type: Number, default: 56 },
    /** placeholder tiles instead of rows */
    tiles: { type: Boolean, default: false },
    tileSize: { type: Number, default: 120 }
  },

  data: () => ({
    cancelledRetries: 0,
    cancelledTimer: null
  }),

  watch: {
    loadError (error) {
      clearTimeout(this.cancelledTimer)
      if (!error || error.kind !== 'cancelled') {
        this.cancelledRetries = 0
        return
      }
      if (this.cancelledRetries >= CANCELLED_RETRIES) {
        return
      }
      const cancelled = this.error
      this.cancelledTimer = setTimeout(() => {
        if (this.error === cancelled) {
          this.cancelledRetries++
          this.$emit('retry')
        }
      }, CANCELLED_RETRY_MS)
    }
  },

  beforeDestroy () {
    clearTimeout(this.cancelledTimer)
  },

  computed: {
    loadError () {
      return this.error ? toLoadError(this.error) : null
    },
    shownError () {
      return this.loadError && this.loadError.kind !== 'cancelled' ? this.loadError : null
    },
    hasContent () {
      if (this.content !== null) {
        return this.content
      }
      return this.asOf !== null && !this.empty && !this.noMatch
    },
    showLoading () {
      return !this.hasContent && !this.shownError &&
        (this.loading || (this.loadError !== null && this.loadError.kind === 'cancelled'))
    },
    reason () {
      return this.shownError ? reasonText(this.shownError, (key, params) => this.$t(key, params)) : ''
    },
    staleText () {
      const time = asOfText(this.asOf, new Date(), this.$i18n.locale)
      const asOf = time ? this.$t('listState.asOf', { time }) : ''
      return [asOf, this.reason].filter(text => text).join(' · ')
    }
  }
}
</script>

<style lang="scss">
.kiosk-list-state-stale {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 4px 0 12px;
  margin-bottom: 4px;
  border-radius: var(--radius-s);
  background-color: var(--c-surface-2);
  color: var(--c-text-medium);
  font-size: var(--fs-14);
}

.kiosk-list-state-stale-text {
  flex: 1 1 auto;
  min-width: 0;
}

.kiosk-list-state-error {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  padding: 16px;
  border: 1px solid var(--c-border);
  border-left: 4px solid var(--c-warning);
  border-radius: var(--radius-m);
  background-color: var(--c-surface-1);
}

.kiosk-list-state-error .kiosk-list-state-error-icon {
  color: var(--c-warning-text);
}

.kiosk-list-state-error-text {
  flex: 1 1 240px;
  min-width: 0;
}

.kiosk-list-state-error-what {
  font-size: var(--fs-16);
  color: var(--c-text-high);
}

.kiosk-list-state-error-why {
  font-size: var(--fs-14);
  color: var(--c-text-medium);
}

.kiosk-list-state-empty {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 16px;
  color: var(--c-text-medium);
  font-size: var(--fs-16);
}

.kiosk-list-state-empty .kiosk-list-state-empty-icon {
  color: var(--c-text-disabled);
}

.kiosk-list-state-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.kiosk-list-state-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 4px;
  border-bottom: 1px solid var(--c-divider);
}

.kiosk-list-state-lines {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 6px;
}

.kiosk-list-state-bar {
  display: block;
  height: 12px;
  border-radius: var(--radius-s);
  background-color: var(--c-surface-3);
  animation: kiosk-list-state-pulse 1.6s ease-in-out infinite;
}

.kiosk-list-state-bar--thumb {
  flex: 0 0 auto;
  width: 40px;
  height: 40px;
}

.kiosk-list-state-bar--small {
  width: 25%;
  height: 8px;
}

.kiosk-list-state-loading--tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
}

.kiosk-list-state-tile {
  border-radius: var(--radius-s);
  background-color: var(--c-surface-3);
  animation: kiosk-list-state-pulse 1.6s ease-in-out infinite;
}

@keyframes kiosk-list-state-pulse {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.45;
  }
}

@media (prefers-reduced-motion: reduce) {
  .kiosk-list-state-bar,
  .kiosk-list-state-tile {
    animation: none;
  }
}
</style>
