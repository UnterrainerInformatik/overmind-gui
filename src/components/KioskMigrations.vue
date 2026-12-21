<template>
  <div ref="root" class="kiosk-migrations">
    <div class="migrations-list">
      <KioskListState
        :loading="loading || asOf === null"
        :error="fetchError"
        :empty="asOf !== null && entries.length === 0"
        :empty-text="$t('page.kiosk.migrations.empty')"
        :error-text="$t('page.kiosk.migrations.fetchError')"
        :as-of="asOf"
        :rows="3"
        :row-height="48"
        @retry="retry"
      >
        <v-expansion-panels accordion v-model="expandedIndex" class="migrations-panels">
          <v-expansion-panel v-for="entry in entries" :key="entry.fieldAccessorKey">
            <v-expansion-panel-header class="migrations-panel-header">
              <div class="d-flex align-center flex-nowrap migrations-panel-header-row">
                <span class="migrations-panel-title text-truncate">{{ entry.fieldAccessorKey }} &rarr; {{ entry.targetValue }}</span>
                <v-spacer></v-spacer>
                <!-- every count with its symbol and its word (change `refine-kiosk-audio-and-chrome`, D11) -->
                <span class="migrations-header-count migrations-header-count--pending">
                  <v-icon color="var(--c-info-text)" small>schedule</v-icon>{{ $t('page.kiosk.migrations.countPending', { n: entry.pendingCount }) }}
                </span>
                <span class="migrations-header-count migrations-header-count--done">
                  <v-icon color="var(--c-ok-text)" small>check_circle</v-icon>{{ $t('page.kiosk.migrations.countDone', { n: entry.doneCount }) }}
                </span>
                <span class="migrations-header-count migrations-header-count--error">
                  <v-icon color="var(--c-error-text)" small>error</v-icon>{{ $t('page.kiosk.migrations.countError', { n: entry.errorCount }) }}
                </span>
              </div>
            </v-expansion-panel-header>
            <v-expansion-panel-content>
              <!-- one list: what needs attention first, the finished ones folded -->
              <div class="migrations-node-list" :style="nodeListStyle">
                <template v-if="entry.errorNodes && entry.errorNodes.length">
                  <div class="migrations-heading">
                    <span>{{ $t('page.kiosk.migrations.error') }}</span>
                    <v-btn
                      outlined
                      small
                      class="migrations-retry-all"
                      :disabled="!!retryingAll[entry.fieldAccessorKey]"
                      @click="retryAllErrors(entry)"
                    >
                      <v-icon left small>refresh</v-icon>{{ $t('page.kiosk.migrations.retryAllErrors') }}
                    </v-btn>
                  </div>
                  <div
                    v-for="node in entry.errorNodes"
                    :key="`e-${node.applianceId}`"
                    class="migrations-row migrations-row--error"
                  >
                    <KioskListRow class="migrations-row-main" :name="node.name" @click="openNodeDialog(entry, node, 'error')">
                      <template v-slot:leading><v-icon color="var(--c-error-text)">error</v-icon></template>
                      <template v-if="hasCount(node)" v-slot:trailing>
                        <span class="migrations-row-count" :title="$t('page.kiosk.migrations.attempts')">{{ node.attemptCount }}</span>
                      </template>
                    </KioskListRow>
                    <v-btn
                      outlined
                      class="migrations-row-retry"
                      :disabled="!!retryingNodes[nodeKey(entry, node)]"
                      :loading="!!retryingNodes[nodeKey(entry, node)]"
                      @click="retryNode(entry, node)"
                    >{{ $t('page.kiosk.migrations.retryNode') }}</v-btn>
                  </div>
                </template>
                <template v-if="entry.pendingNodes && entry.pendingNodes.length">
                  <div class="migrations-heading">{{ $t('page.kiosk.migrations.pending') }}</div>
                  <div
                    v-for="node in entry.pendingNodes"
                    :key="`p-${node.applianceId}`"
                    class="migrations-row migrations-row--pending"
                  >
                    <KioskListRow class="migrations-row-main" :name="node.name" @click="openNodeDialog(entry, node, 'pending')">
                      <template v-slot:leading><v-icon color="var(--c-info-text)">schedule</v-icon></template>
                      <template v-if="hasCount(node)" v-slot:trailing>
                        <span class="migrations-row-count" :title="$t('page.kiosk.migrations.attempts')">{{ node.attemptCount }}</span>
                      </template>
                    </KioskListRow>
                  </div>
                </template>
                <div v-if="!entry.errorCount && !entry.pendingCount" class="migrations-all-done">
                  <v-icon color="var(--c-ok-text)">check_circle</v-icon>
                  <div>
                    <div class="migrations-all-done-title">{{ $t('page.kiosk.migrations.allDone') }}</div>
                    <div class="migrations-all-done-text">{{ $t('page.kiosk.migrations.allDoneText') }}</div>
                  </div>
                </div>
                <div v-if="retryFailed" class="migrations-retry-failed" role="alert">
                  <v-icon color="var(--c-error-text)" small>warning</v-icon>{{ $t('page.kiosk.migrations.retryFailed') }}
                </div>
                <template v-if="entry.doneNodes && entry.doneNodes.length">
                  <button
                    type="button"
                    class="migrations-fold"
                    :aria-expanded="finishedOpen(entry) ? 'true' : 'false'"
                    @click="toggleFinished(entry)"
                  >
                    <v-icon>{{ finishedOpen(entry) ? 'expand_less' : 'expand_more' }}</v-icon>
                    <span>{{ $tc(finishedOpen(entry) ? 'page.kiosk.migrations.hideDone' : 'page.kiosk.migrations.showDone', entry.doneNodes.length, { n: entry.doneNodes.length }) }}</span>
                  </button>
                  <template v-if="finishedOpen(entry)">
                    <div
                      v-for="node in entry.doneNodes"
                      :key="`d-${node.applianceId}`"
                      class="migrations-row migrations-row--done"
                    >
                      <KioskListRow class="migrations-row-main" :name="node.name" @click="openNodeDialog(entry, node, 'done')">
                        <template v-slot:leading><v-icon color="var(--c-ok-text)">check_circle</v-icon></template>
                        <template v-if="hasCount(node)" v-slot:trailing>
                          <span class="migrations-row-count" :title="$t('page.kiosk.migrations.attempts')">{{ node.attemptCount }}</span>
                        </template>
                      </KioskListRow>
                    </div>
                  </template>
                </template>
              </div>
            </v-expansion-panel-content>
          </v-expansion-panel>
        </v-expansion-panels>
      </KioskListState>
    </div>

    <v-dialog v-model="nodeDialog" max-width="500">
      <v-card v-if="selectedNode" outlined>
        <KioskDialogHead :title="selectedNode.node.name" @close="closeNodeDialog"></KioskDialogHead>
        <v-card-text>
          <div class="migrations-appliance-info mb-2">
            <div v-if="applianceLoading" class="d-flex align-center">
              <v-progress-circular :aria-label="$t('control.loading')" indeterminate size="16" width="2" class="mr-2"></v-progress-circular>
              {{ $t('page.kiosk.migrations.applianceLoading') }}
            </div>
            <!-- the theme's error colour (#7d3939) is a background colour here,
                 not a text colour: as body text on the dark kiosk it is barely
                 readable, so the icon carries the signal and the text stays
                 legible - same split as the fetchError card above -->
            <div v-else-if="applianceError" class="d-flex align-center">
              <v-icon color="var(--c-error-text)" small class="mr-2">warning</v-icon>
              {{ $t('page.kiosk.migrations.applianceLoadError') }}
            </div>
            <template v-else-if="selectedAppliance">
              <div v-if="selectedAppliance.id !== null" class="migrations-appliance-field">
                {{ $t('page.kiosk.migrations.applianceId') }}: {{ selectedAppliance.id }}
              </div>
              <div v-if="selectedAppliance.ip !== null" class="migrations-appliance-field">
                {{ $t('page.kiosk.migrations.applianceIp') }}: {{ selectedAppliance.ip }}
              </div>
              <div v-if="selectedAppliance.mac !== null" class="migrations-appliance-field">
                {{ $t('page.kiosk.migrations.applianceMac') }}: {{ selectedAppliance.mac }}
              </div>
              <div v-if="selectedAppliance.lastTimeOnline !== null" class="migrations-appliance-field">
                {{ $t('page.kiosk.migrations.applianceLastTimeOnline') }}:
                {{ dateUtils.isoToShortDateTime(selectedAppliance.lastTimeOnline, $i18n.locale) }}
              </div>
              <div v-if="selectedAppliance.online !== null" class="migrations-appliance-field">
                {{ $t('page.kiosk.migrations.applianceOnline') }}:
                {{ selectedAppliance.online ? $t('page.kiosk.migrations.yes') : $t('page.kiosk.migrations.no') }}
              </div>
              <!-- no time of its own: the last-time-online line above is the
                   time through which this level is valid, and printing that
                   same value twice in six lines helps nobody
                   (see design.md, Decision 1) -->
              <div
                v-if="selectedAppliance.batteryDriven && selectedAppliance.batteryPercent !== null"
                class="migrations-appliance-field"
              >
                {{ $t('page.kiosk.migrations.applianceBattery') }}:
                <span :class="batteryTextClass(selectedAppliance.batteryPercent)">{{ selectedAppliance.batteryPercent }}%</span>
              </div>
            </template>
            <!-- the node's own facts, outside the branches above: they come
                 from the migrations poll, so they still render when the
                 appliance fetch is loading or has failed -->
            <div v-if="migrationTime !== null" class="migrations-node-fact">
              {{ $t('page.kiosk.migrations.migratedAt') }}:
              {{ dateUtils.isoToShortDateTime(migrationTime, $i18n.locale) }}
            </div>
            <div v-if="attemptCount !== null" class="migrations-node-fact">
              {{ $t('page.kiosk.migrations.attempts') }}: {{ attemptCount }}
            </div>
          </div>
          <!-- facts above the rule, failures below it - and no rule at all for
               a done node, which has nothing to put under it -->
          <template v-if="selectedNode.column !== 'done'">
            <v-divider class="mb-2"></v-divider>
            <div v-if="errorEntries.length">
              <div v-for="(entry, i) in errorEntries" :key="i">{{ errorMessageLine(entry, $i18n.locale) }}</div>
            </div>
            <div v-else>{{ $t('page.kiosk.migrations.noErrorMessages') }}</div>
          </template>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="closeNodeDialog">{{ $t('page.kiosk.migrations.close') }}</v-btn>
          <v-btn v-if="selectedNode.column !== 'done'" text @click="retrySelectedNode">{{ $t('page.kiosk.migrations.retry') }}</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script type="js">
// @ is an alias to /src
import { singleton as migrationsService } from '@/utils/webservices/migrationsService'
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'
import { singleton as dateUtils } from '@/utils/dateUtils'
import { singleton as overmindUtils } from '@/utils/overmindUtils'
import { Debouncer } from '@/utils/debouncer'
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import KioskListState from '@/components/kiosk/KioskListState.vue'
import KioskListRow from '@/components/kiosk/KioskListRow.vue'
import { nextError } from '@/utils/loadError'

// What the expanded panel takes besides its node list and the collapsed
// headers: paddings, calibrated at 1024x600.
const NODE_LIST_FRAME = 24

export default {
  name: 'kioskMigrations',

  components: { KioskDialogHead, KioskListState, KioskListRow },

  data: () => ({
    interval: null,
    entries: [],
    loading: true,
    // what the last status load threw, null after a good one
    fetchError: null,
    // time of the last good status load
    asOf: null,
    // height of the popup body the overview fills (design D5)
    bodyHeight: 0,
    resizeObserver: null,
    debouncer: new Debouncer(),
    nodeDialog: false,
    selectedNode: null,
    selectedAppliance: null,
    applianceLoading: false,
    applianceError: false,
    // id of the appliance whose fetch is allowed to write the dialog state;
    // see loadAppliance() for the stale-response guard it backs
    requestedApplianceId: null,
    dateUtils,
    expandedKey: null,
    userCollapsed: false,
    // migration key -> the finished nodes are unfolded; kept across the refresh (D11)
    openFinished: {},
    // "<migration>|<appliance>" -> a row retry waits for the server's answer
    retryingNodes: {},
    // migration key -> its retry-all waits for the server's answer
    retryingAll: {},
    // the last retry failed: a short message under the list
    retryFailed: false
  }),

  watch: {
  },

  computed: {
    // The poll replaces `entries` wholesale every 5s, so the panels' v-model
    // is tracked by fieldAccessorKey and mapped to an index here; an
    // index-based model would jump to another migration when entries reorder.
    expandedIndex: {
      get () {
        const idx = this.entries.findIndex(e => e.fieldAccessorKey === this.expandedKey)
        return idx === -1 ? undefined : idx
      },
      set (idx) {
        if (idx === undefined || idx === null) {
          this.expandedKey = null
          this.userCollapsed = true
        } else {
          this.expandedKey = this.entries[idx].fieldAccessorKey
          this.userCollapsed = false
        }
      }
    },
    // Height budget for the expanded panel's node lists: the viewport minus
    // info bar, page header and audio bar, one 48px header per entry, the
    // table head and the paddings around the panel stack. Computed from
    // entries.length instead of guessed in pure CSS so the collapsed headers
    // are accounted for; calibrated on 1024x600. The floor
    // keeps the list readable if enough migrations run at once to eat the
    // whole budget - the page scrolls then, which beats an unreadable list.
    nodeListStyle () {
      const staleLine = this.fetchError && this.asOf ? 44 : 0
      const rest = this.bodyHeight - NODE_LIST_FRAME - this.entries.length * 48 - staleLine
      return { maxHeight: `${Math.max(120, rest)}px` }
    },
    // The time a done node was migrated. It does not exist in today's
    // backend - it arrives with the companion change
    // `reconciliation-node-times`, whose field name is not settled yet, so
    // the candidates live here in one place and the line simply stays away
    // until one of them shows up (see design.md, Risks).
    migrationTime () {
      if (!this.selectedNode || this.selectedNode.column !== 'done') {
        return null
      }
      const node = this.selectedNode.node
      return this.firstNonEmpty(node.doneAt, node.reconciledAt, node.migratedAt)
    },
    // How many attempts the cycle consumed - a fact about the node in every
    // column, the done one included: the backend counts the attempt that
    // succeeded, so a first-try convergence reports 1 and a node that fought
    // through four failures reports 5 (see design.md, Decision 4). A node the
    // backend reports no count for - never attempted, or converged before
    // counts were recorded - yields null and the line is left out.
    attemptCount () {
      if (!this.selectedNode) {
        return null
      }
      return this.firstDefined(this.selectedNode.node.attemptCount)
    },
    errorEntries () {
      if (!this.selectedNode) {
        return []
      }
      const node = this.selectedNode.node
      const messages = Array.isArray(node.errorMessages) ? node.errorMessages : []
      // the backend that collapses repeated reasons keeps their counts in a
      // list parallel to the reasons rather than inside each entry - and it
      // keeps the reasons' times the same way, in two more parallel lists
      // (see design.md, Decision 1)
      const counts = Array.isArray(node.occurrenceCounts) ? node.occurrenceCounts : []
      const firstAts = Array.isArray(node.firstOccurredAts) ? node.firstOccurredAts : []
      const lastAts = Array.isArray(node.lastOccurredAts) ? node.lastOccurredAts : []
      return messages
        .map((entry, i) => this.normalizeErrorMessage(entry, counts[i], lastAts[i], firstAts[i]))
        .filter(entry => entry !== null)
    }
  },

  methods: {
    syncExpansion () {
      const keys = this.entries.map(e => e.fieldAccessorKey)
      if (this.expandedKey !== null && !keys.includes(this.expandedKey)) {
        // the tracked migration finished/disappeared: fall back to collapsed
        this.expandedKey = null
        this.userCollapsed = false
      }
      if (this.expandedKey === null && !this.userCollapsed && keys.length === 1) {
        this.expandedKey = keys[0]
      }
    },
    async getStatus (showLoadingProgress) {
      this.loading = showLoadingProgress
      try {
        const response = await migrationsService.getStatus()
        this.entries = response.entries || []
        this.syncExpansion()
        this.fetchError = null
        this.asOf = new Date()
      } catch (err) {
        // the migrations on screen stay, with the time they are from
        this.fetchError = nextError(this.fetchError, err)
      }
      this.loading = false
    },
    retry () {
      this.debouncer.debounce(async () => this.getStatus(true))
    },
    measure () {
      const root = this.$refs.root
      this.bodyHeight = root ? root.clientHeight : 0
    },
    async retryAllErrors (entry) {
      const key = entry.fieldAccessorKey
      this.$set(this.retryingAll, key, true)
      this.retryFailed = false
      try {
        await migrationsService.retryAllErrors(key)
      } catch (err) {
        this.retryFailed = true
      }
      this.$delete(this.retryingAll, key)
    },
    hasCount (node) {
      return node.attemptCount !== null && node.attemptCount !== undefined
    },
    nodeKey (entry, node) {
      return `${entry.fieldAccessorKey}|${node.applianceId}`
    },
    /** Retries one failed node from its row; the button waits for the answer (D11). */
    async retryNode (entry, node) {
      const key = this.nodeKey(entry, node)
      if (this.retryingNodes[key]) {
        return
      }
      this.$set(this.retryingNodes, key, true)
      this.retryFailed = false
      try {
        await migrationsService.retryAppliance(entry.fieldAccessorKey, node.applianceId)
      } catch (err) {
        this.retryFailed = true
      }
      this.$delete(this.retryingNodes, key)
    },
    finishedOpen (entry) {
      return !!this.openFinished[entry.fieldAccessorKey]
    },
    toggleFinished (entry) {
      this.$set(this.openFinished, entry.fieldAccessorKey, !this.finishedOpen(entry))
    },
    // `column` is the kind of the chip that was tapped ('pending'/'done'/
    // 'error'). A done node carries no errors and nothing to retry, so the
    // dialog drops those sections - taken from the column rather than
    // inferred from absent fields (see design.md, Decision 4).
    openNodeDialog (entry, node, column) {
      this.selectedNode = { entry, node, column }
      this.nodeDialog = true
      this.loadAppliance(node.applianceId)
    },
    closeNodeDialog () {
      this.nodeDialog = false
    },
    // The migrations payload carries no appliance details beyond the id, so
    // the dialog fetches the record once per open - no caching, no eager
    // prefetch for nodes nobody looks at (see design.md, Decision 1).
    async loadAppliance (applianceId) {
      this.selectedAppliance = null
      this.applianceError = false
      this.requestedApplianceId = applianceId
      if (applianceId === null || applianceId === undefined) {
        this.applianceLoading = false
        return
      }
      this.applianceLoading = true
      try {
        const appliance = await appliancesService.getById(applianceId)
        // a close/reopen while the request was in flight must not paint
        // another node's data into the dialog that is on screen now
        if (this.requestedApplianceId !== applianceId) {
          return
        }
        this.selectedAppliance = this.normalizeAppliance(applianceId, appliance)
      } catch (err) {
        if (this.requestedApplianceId !== applianceId) {
          return
        }
        this.applianceError = true
      }
      this.applianceLoading = false
    },
    // `config` and `state` are plain String columns on the server's appliance
    // entity, so they arrive JSON-stringified on some responses and already
    // parsed on others (cf. KioskWatermeterPanel parsing `app.state`).
    parseJsonField (value) {
      if (typeof value === 'string') {
        try {
          return JSON.parse(value)
        } catch (err) {
          return null
        }
      }
      return value && typeof value === 'object' ? value : null
    },
    // Every field is optional: whatever the backend does not provide is
    // returned as null and left out of the dialog instead of rendered empty.
    normalizeAppliance (applianceId, appliance) {
      const record = appliance || {}
      const config = this.parseJsonField(record.config) || {}
      const state = this.parseJsonField(record.state) || {}
      const id = this.nonEmpty(record.id)
      return {
        id: id !== null ? id : this.nonEmpty(applianceId),
        ip: this.stripScheme(this.nonEmpty(config.address)),
        mac: this.nonEmpty(config.mac),
        lastTimeOnline: this.nonEmpty(record.lastTimeOnline),
        online: typeof record.pingable === 'boolean' ? record.pingable : null,
        // whether a battery line belongs here at all is the backend's own
        // answer, not something inferred from a stray battery reading: a
        // mains-powered device that once reported one would otherwise sprout
        // a meaningless line (see design.md, Decision 2)
        batteryDriven: typeof record.batteryDriven === 'boolean' ? record.batteryDriven : null,
        batteryPercent: this.batteryPercentOf(state)
      }
    },
    // 0..1 in the stored state, whole percent in the GUI - same conversion
    // AppliancePanel and Floorplan already do. Null whenever the state holds
    // no usable reading, so the line is omitted rather than shown as 0%.
    batteryPercentOf (state) {
      const batteries = Array.isArray(state.batteries) ? state.batteries : []
      const level = batteries.length && batteries[0] ? batteries[0].batteryLevel : null
      if (typeof level !== 'number' || !isFinite(level)) {
        return null
      }
      return Math.round(level * 100)
    },
    // getBatteryColor answers with a Vuetify background pair ('green
    // darken-2'); as a text colour that same pair spells
    // 'green--text text--darken-2'.
    batteryTextClass (percent) {
      const [base, variant] = overmindUtils.getBatteryColor(percent).split(' ')
      return variant ? `${base}--text text--${variant}` : `${base}--text`
    },
    // A failure reason arrives as a plain string today, as a timestamped
    // object from the companion backend change, and as a collapsed entry with
    // an occurrence count from `fix-reconciler-gen2-and-transport-errors`.
    // One normalizer absorbs all three, so the view never has to know which
    // backend version it is talking to (see design.md, Decision 5).
    // `fallbackCount`, `fallbackLastAt` and `fallbackFirstAt` carry the values
    // for the shape the backend actually ships: plain reason strings with the
    // count and the two times in lists parallel to them, rather than inside
    // the entry. An unknown time arrives as a null element there - the arrays
    // stay index-parallel - and falls through to no time at all.
    normalizeErrorMessage (entry, fallbackCount, fallbackLastAt, fallbackFirstAt) {
      if (entry === null || entry === undefined) {
        return null
      }
      // the last occurrence is what says whether the node is still failing, so
      // it wins over the first wherever both are supplied
      const fallbackAt = this.firstNonEmpty(fallbackLastAt, fallbackFirstAt)
      if (typeof entry !== 'object') {
        const plain = this.nonEmpty(String(entry))
        return plain === null ? null : { text: plain, at: fallbackAt, count: this.occurrenceCount(fallbackCount) }
      }
      const text = this.firstNonEmpty(entry.text, entry.message, entry.reason)
      if (text === null) {
        return null
      }
      // a collapsed entry spans first-to-last occurrence; a time carried inside
      // the entry wins over the parallel lists, the two being the same value
      // whenever both shapes are present
      const at = this.firstNonEmpty(entry.at, entry.recordedAt, entry.lastOccurredAt, entry.firstOccurredAt, fallbackAt)
      const count = this.occurrenceCount(this.firstDefined(entry.count, entry.occurrenceCount, entry.occurrences, fallbackCount))
      return { text, at, count }
    },
    // One line per reason: its time (localized, with seconds - a retry burst
    // records several inside one minute), the reason, and how often it
    // repeated. Anything the backend did not supply is left out rather than
    // rendered as a placeholder.
    errorMessageLine (entry, locale) {
      const parts = []
      if (entry.at !== null) {
        parts.push(dateUtils.isoToShortDateLongTime(entry.at, locale) + ':')
      }
      parts.push(entry.text)
      if (entry.count !== null && entry.count > 1) {
        parts.push(`(${entry.count}\u00d7)`)
      }
      return parts.join(' ')
    },
    occurrenceCount (value) {
      const count = Number(value)
      return Number.isFinite(count) && count >= 1 ? Math.round(count) : null
    },
    firstDefined (...values) {
      const found = values.find(value => value !== null && value !== undefined)
      return found === undefined ? null : found
    },
    firstNonEmpty (...values) {
      const found = values.map(value => this.nonEmpty(value)).find(value => value !== null)
      return found === undefined ? null : found
    },
    nonEmpty (value) {
      if (value === null || value === undefined) {
        return null
      }
      const text = typeof value === 'string' ? value.trim() : value
      return text === '' ? null : text
    },
    // config.address is a base URL for most appliance types ('http://10.0.0.5');
    // the dialog shows the host, not a link.
    stripScheme (address) {
      if (address === null) {
        return null
      }
      return this.nonEmpty(String(address).replace(/^[a-z][a-z0-9+.-]*:\/\//i, ''))
    },
    async retrySelectedNode () {
      const { entry, node } = this.selectedNode
      this.nodeDialog = false
      try {
        await migrationsService.retryAppliance(entry.fieldAccessorKey, node.applianceId)
      } catch (err) {
        // outcome shows up on the next status poll, nothing else to surface here
      }
    }
  },

  mounted () {
    this.measure()
    if (typeof ResizeObserver !== 'undefined' && this.$refs.root) {
      this.resizeObserver = new ResizeObserver(() => this.measure())
      this.resizeObserver.observe(this.$refs.root)
    }
    this.debouncer.debounce(async () => this.getStatus(true))
    this.interval = setInterval(() => this.debouncer.debounce(async () => this.getStatus(false)), 5000)
  },

  beforeDestroy () {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
    }
    if (this.interval) {
      clearInterval(this.interval)
    }
  }
}
</script>

<style lang="scss">
@import 'index.scss';

// popup content: fills the popup body, the node lists scroll themselves
.kiosk-migrations {
  flex: 1 1 auto;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.migrations-list {
  padding: 8px;
}

/* keep every header at the collapsed 48px height (Vuetify grows the active
   header to 64px) so the height budget stays one constant per entry */
.migrations-panels .v-expansion-panel-header {
  min-height: 48px;
  padding: 4px 16px;
}

.migrations-panels .v-expansion-panel--active > .v-expansion-panel-header {
  min-height: 48px;
}

// the list spans the panel's full width
.migrations-panels .v-expansion-panel-content__wrap {
  padding: 0;
}

.migrations-panel-header-row {
  width: 100%;
  min-width: 0;
  gap: 16px;
}

.migrations-panel-title {
  min-width: 0;
  font-size: var(--fs-16);
  font-weight: 500;
}

// phone: the name on a line of its own above the counts
@media (max-width: 599px) {
  .migrations-panel-header-row.flex-nowrap {
    flex-wrap: wrap !important;
    row-gap: 4px;

    .migrations-panel-title {
      flex: 1 1 100%;
    }

    .spacer {
      display: none;
    }
  }
}

.migrations-header-count {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  font-size: var(--fs-14);
  color: var(--c-text-medium);

  .v-icon {
    margin-right: 4px;
  }
}

/* the one list of an expanded migration; max-height from nodeListStyle, so the
   popup's head and the panel headers stay visible while it scrolls */
.migrations-node-list {
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 0 8px 8px;
  // rows keep their width when the list starts to scroll
  scrollbar-gutter: stable;
  scrollbar-width: thin;
  scrollbar-color: var(--c-text-disabled) transparent;

  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    // light thumb: a dark one was invisible on the dark kiosk
    background-color: var(--c-text-disabled);
    border-radius: var(--radius-s);
  }
}

// "Fehler", "Ausstehend": as the overview's section headings
.migrations-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 48px;
  padding: 12px 4px 4px;
  font-size: var(--fs-12);
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-text-medium);

  .migrations-retry-all.v-btn {
    letter-spacing: normal;
  }
}

.migrations-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 56px;
  border-bottom: 1px solid var(--c-divider);

  .migrations-row-main.kiosk-list-row {
    flex: 1 1 auto;
    border-bottom: none;
    cursor: pointer;
  }

  .migrations-row-retry.v-btn {
    flex: 0 0 auto;
    height: 44px;
    margin-right: 4px;
  }
}

// a pointer highlights its row alone; a tap on the touch screen leaves nothing behind
@media (hover: hover) {
  .migrations-row:hover {
    background-color: var(--c-surface-3);
  }
}

.migrations-row-count {
  min-width: 24px;
  font-size: var(--fs-14);
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--c-text-medium);
}

.migrations-all-done {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 4px;

  .migrations-all-done-title {
    font-size: var(--fs-16);
    color: var(--c-text-high);
  }

  .migrations-all-done-text {
    font-size: var(--fs-14);
    color: var(--c-text-medium);
  }
}

.migrations-retry-failed {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 4px;
  font-size: var(--fs-14);
}

// "99 fertige Geräte zeigen": the fold for the finished nodes
.migrations-fold {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 48px;
  padding: 0 4px;
  color: var(--c-text-high);
  font-size: var(--fs-14);
  text-align: left;
  border-bottom: 1px solid var(--c-divider);
}

@media (hover: hover) {
  .migrations-fold:hover {
    background-color: var(--c-surface-3);
  }
}
</style>
