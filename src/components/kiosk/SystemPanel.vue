<template>
  <div class="system-panel">
    <section class="system-panel-section">
      <component :is="headingTag" class="system-panel-heading">{{ $t('page.system.status') }}</component>
      <div class="system-panel-state system-panel-server" :class="`system-panel-state--${serverState}`" role="status">
        <v-icon class="system-panel-state-icon" aria-hidden="true">{{ serverIcon }}</v-icon>
        <span class="system-panel-state-word">{{ serverWord }}</span>
        <span v-if="serverDetail" class="system-panel-state-detail">{{ serverDetail }}</span>
      </div>
      <div class="system-panel-state system-panel-live" :class="`system-panel-state--${liveConnected ? 'ok' : 'bad'}`" role="status">
        <v-icon class="system-panel-state-icon" aria-hidden="true">{{ liveConnected ? 'sync' : 'sync_problem' }}</v-icon>
        <span class="system-panel-state-word">{{ liveConnected ? $t('page.system.liveOk') : $t('page.system.liveLost') }}</span>
      </div>
    </section>

    <section class="system-panel-section">
      <component :is="headingTag" id="system-panel-language" class="system-panel-heading">{{ $t('page.system.language') }}</component>
      <v-btn-toggle
        :value="$i18n.locale"
        mandatory
        class="system-panel-languages"
        aria-labelledby="system-panel-language"
        @change="changeLanguage"
      >
        <v-btn
          v-for="lang in languages"
          :key="lang"
          :value="lang"
          :class="`system-panel-language system-panel-language--${lang}`"
          :aria-pressed="String($i18n.locale === lang)"
        >{{ $t(`page.system.languages.${lang}`) }}</v-btn>
      </v-btn-toggle>
    </section>

    <section class="system-panel-section">
      <component :is="headingTag" class="system-panel-heading">{{ $t('page.system.actions') }}</component>
      <div class="system-panel-action">
        <v-btn
          outlined
          class="system-panel-reload"
          :loading="reloading"
          :disabled="reloading"
          @click="requestReload"
        >
          <v-icon left>restart_alt</v-icon>{{ $t('page.system.reload') }}
        </v-btn>
        <span class="system-panel-action-hint">{{ $t('page.system.reloadHint') }}</span>
      </div>
      <div
        v-if="reloadResult"
        class="system-panel-state system-panel-reload-result"
        :class="`system-panel-state--${reloadResult.ok ? 'ok' : 'bad'}`"
        role="status"
      >
        <v-icon class="system-panel-state-icon" aria-hidden="true">{{ reloadResult.ok ? 'check_circle' : 'error' }}</v-icon>
        <span>{{ reloadResult.text }}</span>
      </div>
    </section>

    <section class="system-panel-section system-panel-section--versions">
      <component :is="headingTag" class="system-panel-heading">{{ $t('page.system.versions') }}</component>
      <div class="system-panel-version system-panel-gui-version">
        <span class="system-panel-version-name">{{ $t('page.system.guiVersion') }}</span>
        <span class="system-panel-version-value">{{ guiVersion }}</span>
      </div>
      <KioskListState
        :loading="versionsLoading"
        :error="versionsError"
        :empty="versionsAsOf !== null && modules.length === 0"
        :empty-text="$t('table.noData')"
        :error-text="$t('page.system.versionsError')"
        :as-of="versionsAsOf"
        :rows="2"
        :row-height="48"
        @retry="loadVersions"
      >
        <div v-for="module in modules" :key="module.name" class="system-panel-version system-panel-module">
          <span class="system-panel-version-name">{{ module.name }}</span>
          <span class="system-panel-version-value">{{ module.pomVersion }}</span>
          <span v-if="builtText(module)" class="system-panel-version-time">{{ builtText(module) }}</span>
        </div>
      </KioskListState>
    </section>

    <ConfirmDialog
      ref="confirm"
      :confirmText="$t('page.system.reload')"
      :cancelText="$t('control.cancel')"
    ></ConfirmDialog>
  </div>
</template>

<script lang="js">
import { mapGetters } from 'vuex'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import KioskListState from '@/components/kiosk/KioskListState.vue'
import { singleton as axiosUtils } from '@/utils/axiosUtils'
import { singleton as applicationService } from '@/utils/webservices/applicationService'
import { singleton as systemService } from '@/utils/webservices/systemService'
import { SseClient } from '@/utils/sseClient'
import { setLanguage } from '@/locales/language'
import { asOfText } from '@/utils/freshness'
import { reasonText, toLoadError } from '@/utils/loadError'
import { buildTimeText } from '@/utils/buildTime'

/** How often the server is asked while the content is shown (design D6). */
const HEALTH_INTERVAL_MS = 10000
const LIVE_INTERVAL_MS = 2000

/**
 * What the installation runs and whether it works (openspec change
 * `kiosk-states-lists-and-popups`, capability `kiosk-system-popup`): versions,
 * the server's answer, the live connection, the language and the action
 * "Geräte neu laden". The kiosk's System popup and the classic System page
 * show it alike.
 *
 * Change `refine-kiosk-audio-and-chrome` (D11): two columns from 600 px (state,
 * language and action left, versions right; one column below in that order),
 * headings as the overview's, build times in local time.
 */
export default {
  name: 'SystemPanel',

  props: {
    /** level of the section headings: 3 under the popup's title, 2 on the page */
    headingLevel: { type: Number, default: 3 }
  },

  components: { ConfirmDialog, KioskListState },

  data: () => ({
    modules: [],
    versionsLoading: true,
    versionsError: null,
    versionsAsOf: null,
    // 'checking' | 'ok' | 'bad'
    serverState: 'checking',
    lastAnswerAt: null,
    silentSince: null,
    liveConnected: false,
    healthTimer: null,
    liveTimer: null,
    reloading: false,
    reloadResult: null
  }),

  computed: {
    headingTag () {
      return `h${this.headingLevel}`
    },
    ...mapGetters({
      guiVersion: 'version'
    }),
    languages () {
      return Object.keys(this.$i18n.messages)
    },
    serverIcon () {
      return { checking: 'hourglass_empty', ok: 'check_circle', bad: 'error' }[this.serverState]
    },
    serverWord () {
      return {
        checking: this.$t('page.system.checking'),
        ok: this.$t('page.system.serverAnswers'),
        bad: this.$t('page.system.serverSilent')
      }[this.serverState]
    },
    serverDetail () {
      if (this.serverState === 'ok' && this.lastAnswerAt) {
        return this.$t('page.system.lastAnswer', { time: this.timeText(this.lastAnswerAt) })
      }
      if (this.serverState === 'bad' && this.silentSince) {
        return this.$t('page.system.noAnswerSince', { time: this.timeText(this.silentSince) })
      }
      return ''
    }
  },

  methods: {
    /** "gebaut 20.12.2026 16:13"; empty when the module's time cannot be read. */
    builtText (module) {
      const time = buildTimeText(module && module.buildTime, this.$i18n.locale)
      return time ? this.$t('page.system.builtAt', { time }) : ''
    },
    timeText (date) {
      return asOfText(date, new Date(), this.$i18n.locale)
    },

    async loadVersions () {
      this.versionsLoading = true
      try {
        const response = await applicationService.getVersion()
        this.modules = (response && response.versions) || []
        this.versionsError = null
        this.versionsAsOf = new Date()
      } catch (err) {
        this.versionsError = err
      }
      this.versionsLoading = false
    },

    async checkHealth () {
      const ok = await axiosUtils.checkHealth()
      const now = new Date()
      if (ok) {
        this.lastAnswerAt = now
        this.silentSince = null
        this.serverState = 'ok'
      } else {
        if (this.serverState !== 'bad' || !this.silentSince) {
          this.silentSince = now
        }
        this.serverState = 'bad'
      }
    },

    readLive () {
      this.liveConnected = !!SseClient.getInstance().connected
    },

    changeLanguage (lang) {
      if (lang && lang !== this.$i18n.locale) {
        setLanguage(lang)
      }
    },

    requestReload () {
      this.$refs.confirm.open(this.$t('page.system.reloadConfirm'), () => this.reload())
    },

    async reload () {
      this.reloading = true
      this.reloadResult = null
      try {
        await systemService.reloadAppliances()
        this.reloadResult = { ok: true, text: this.$t('page.system.reloadOk', { time: this.timeText(new Date()) }) }
      } catch (err) {
        const reason = reasonText(toLoadError(err), (key, params) => this.$t(key, params))
        this.reloadResult = { ok: false, text: this.$t('page.system.reloadFailed', { reason }) }
      }
      this.reloading = false
    }
  },

  mounted () {
    this.loadVersions()
    this.checkHealth()
    this.readLive()
    this.healthTimer = setInterval(() => this.checkHealth(), HEALTH_INTERVAL_MS)
    this.liveTimer = setInterval(() => this.readLive(), LIVE_INTERVAL_MS)
  },

  beforeDestroy () {
    clearInterval(this.healthTimer)
    clearInterval(this.liveTimer)
  }
}
</script>

<style lang="scss">
.system-panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
}

// from 600 px: state, language and action left, the versions right
@media (min-width: 600px) {
  .system-panel {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    // the left parts close together, the last row takes what the versions need more
    grid-template-rows: auto auto 1fr;
    grid-auto-flow: row dense;
    column-gap: 32px;
    align-items: start;
  }

  .system-panel-section {
    grid-column: 1;
  }

  .system-panel-section--versions {
    grid-column: 2;
    grid-row: 1 / span 3;
  }
}

// as the overview's section headings ("Häufig")
.system-panel-heading {
  margin: 0 0 8px;
  height: 18px;
  font-size: var(--fs-12);
  font-weight: 500;
  line-height: 18px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-text-medium);
}

.system-panel-state {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  min-height: 40px;
  font-size: var(--fs-16);
}

.system-panel-state-detail {
  color: var(--c-text-medium);
  font-size: var(--fs-14);
}

.system-panel-state--ok .system-panel-state-icon {
  color: var(--c-ok-text);
}

.system-panel-state--bad .system-panel-state-icon {
  color: var(--c-error-text);
}

.system-panel-state--checking .system-panel-state-icon {
  color: var(--c-text-disabled);
}

.system-panel-version {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 12px;
  min-height: 48px;
  padding: 8px 0;
  border-bottom: 1px solid var(--c-divider);
}

.system-panel-version-name {
  flex: 1 1 200px;
  min-width: 0;
  font-size: var(--fs-16);
}

.system-panel-version-value {
  font-size: var(--fs-16);
  color: var(--c-text-high);
  font-variant-numeric: tabular-nums;
}

.system-panel-version-time {
  flex: 1 1 100%;
  font-size: var(--fs-14);
  color: var(--c-text-medium);
}

.system-panel-languages .v-btn.system-panel-language {
  min-width: 120px;
  height: 48px !important;
}

.system-panel-action {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
}

.system-panel-reload.v-btn {
  height: 48px !important;
}

.system-panel-action-hint {
  color: var(--c-text-medium);
  font-size: var(--fs-14);
}

.system-panel-reload-result {
  margin-top: 8px;
}
</style>
