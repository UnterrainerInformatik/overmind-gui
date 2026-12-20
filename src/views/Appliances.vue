<template>
  <div class="home appliance-list">
    <div class="appliance-list-bar">
      <v-text-field
        v-model="query"
        class="appliance-list-search"
        :label="$t('page.applianceList.search')"
        prepend-inner-icon="search"
        clearable
        hide-details
        dense
        outlined
        @click:clear="query = ''"
      ></v-text-field>
      <v-select
        v-model="typeFilter"
        class="appliance-list-type"
        :items="typeItems"
        :label="$t('page.applianceList.type')"
        hide-details
        dense
        outlined
      ></v-select>
      <div class="appliance-list-states" role="group" :aria-label="$t('page.applianceList.states')">
        <v-chip
          v-for="state in STATES"
          :key="state"
          class="appliance-list-state"
          :class="[`appliance-list-state--${state}`, { 'appliance-list-state--on': states.includes(state) }]"
          :input-value="states.includes(state)"
          :aria-pressed="String(states.includes(state))"
          role="button"
          filter
          outlined
          @click="toggleState(state)"
        >
          {{ $t(`page.applianceList.${state}`) }}
          <span class="appliance-list-state-count">{{ stateCounts[state] }}</span>
        </v-chip>
      </div>
      <v-btn
        v-if="!filtering && groups.length > 1"
        text
        class="appliance-list-open-all"
        @click="toggleAll"
      >
        <v-icon left>{{ allOpen ? 'unfold_less' : 'unfold_more' }}</v-icon>
        {{ allOpen ? $t('page.applianceList.closeAll') : $t('page.applianceList.openAll') }}
      </v-btn>
    </div>

    <KioskListState
      class="appliance-list-groups"
      :loading="asOf === null"
      :error="error"
      :as-of="asOf"
      :empty="asOf !== null && appliances.length === 0"
      :no-match="appliances.length > 0 && shownGroups.length === 0"
      :empty-text="$t('page.applianceList.empty')"
      :error-text="$t('page.applianceList.loadError')"
      :rows="8"
      @retry="load"
      @clear="clearFilters"
    >
      <section
        v-for="group in shownGroups"
        :key="`g-${group.type || 'none'}`"
        class="appliance-list-group"
        :class="`appliance-list-group--${group.type || 'none'}`"
      >
        <button
          type="button"
          class="appliance-list-group-head"
          :aria-expanded="String(isOpen(group.type))"
          :aria-controls="groupId(group.type)"
          @click="toggleGroup(group.type)"
        >
          <v-icon class="appliance-list-group-chevron" aria-hidden="true">{{ isOpen(group.type) ? 'expand_more' : 'chevron_right' }}</v-icon>
          <span class="appliance-list-group-name">{{ typeName(group.type) }}</span>
          <span class="appliance-list-group-count">{{ $tc('page.applianceList.groupCount', group.apps.length, { count: group.apps.length }) }}</span>
          <span v-if="group.offline > 0" class="appliance-list-group-offline">
            <v-icon small class="appliance-list-group-offline-icon" aria-hidden="true">cloud_off</v-icon>
            {{ $t('page.applianceList.groupOffline', { count: group.offline }) }}
          </span>
        </button>
        <div v-if="isOpen(group.type)" :id="groupId(group.type)" class="appliance-list-group-body">
          <AppliancePanel
            v-for="item in group.apps"
            :key="item.id"
            :item="item"
          ></AppliancePanel>
        </div>
      </section>
    </KioskListState>
  </div>
</template>

<script type="js">
// @ is an alias to /src
import AppliancePanel from '@/components/AppliancePanel.vue'
import KioskListState from '@/components/kiosk/KioskListState.vue'
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'
import { singleton as overmindUtils, pathsForApplianceType, setPathValue } from '@/utils/overmindUtils'
import { groupByType, matches, passesStates, stateOf, NO_TYPE } from '@/utils/applianceFilter'
import { SseClient } from '@/utils/sseClient'

const STORAGE_KEY = 'applianceList'
const STATES = ['offline', 'batteryLow', 'disabled']
// "not reachable" depends on the clock: the rows and counts follow it
const NOW_INTERVAL_MS = 30000

function readStored () {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch (e) {
    return {}
  }
}

/**
 * The device list (openspec change `kiosk-states-lists-and-popups`, design D7):
 * a bar with search, type and the three state filters that stays in view, and
 * one foldable section per type below it. Without search and state filter the
 * sections start folded; a filter shows the matching rows of all sections
 * unfolded. Search, filters and the unfolded sections are kept on the device.
 *
 * The live values come over one SSE subscription for all devices, written into
 * the appliance objects; folding only decides which rows are mounted, so a
 * folded section loses nothing and shows current values when it opens.
 */
export default {
  name: 'Appliances',

  components: {
    AppliancePanel,
    KioskListState
  },

  data: () => {
    const stored = readStored()
    return {
      STATES,
      sub: null,
      unwatchSub: null,
      appliances: [],
      applianceIndex: new Map(),
      // what the last load threw, null when fine
      error: null,
      // time of the last successful load
      asOf: null,
      now: Date.now(),
      nowTimer: null,
      query: typeof stored.query === 'string' ? stored.query : '',
      typeFilter: typeof stored.type === 'string' ? stored.type : null,
      states: Array.isArray(stored.states) ? stored.states.filter(s => STATES.includes(s)) : [],
      // the unfolded sections, by type (NO_TYPE for the one without)
      open: Array.isArray(stored.open) ? stored.open : [],
      // sections the user folded while a filter is set; forgotten with the filter
      closedWhileFiltering: []
    }
  },

  watch: {
    query () {
      this.closedWhileFiltering = []
      this.store()
    },
    typeFilter () {
      this.closedWhileFiltering = []
      this.store()
    },
    states () {
      this.closedWhileFiltering = []
      this.store()
    },
    open () {
      this.store()
    }
  },

  computed: {
    filtering () {
      return (this.query || '').trim() !== '' || this.states.length > 0 || this.typeFilter !== null
    },
    stateById () {
      const states = new Map()
      for (const app of this.appliances) {
        states.set(app.id, stateOf(app, this.now))
      }
      return states
    },
    stateCounts () {
      const counts = { offline: 0, batteryLow: 0, disabled: 0 }
      for (const states of this.stateById.values()) {
        STATES.forEach(state => {
          if (states[state]) {
            counts[state]++
          }
        })
      }
      return counts
    },
    groups () {
      return groupByType(this.appliances, type => this.typeName(type)).map(group => ({
        ...group,
        offline: group.apps.filter(app => this.stateById.get(app.id).offline).length
      }))
    },
    shownGroups () {
      if (!this.filtering) {
        return this.groups
      }
      return this.groups
        .filter(group => this.typeFilter === null || group.type === this.typeFilter)
        .map(group => ({
          ...group,
          apps: group.apps.filter(app =>
            matches(app, this.query, type => this.typeName(type)) &&
            passesStates(this.stateById.get(app.id), this.states))
        }))
        .filter(group => group.apps.length > 0)
    },
    typeItems () {
      return [{ value: null, text: this.$t('page.applianceList.allTypes') }]
        .concat(this.groups.map(group => ({ value: group.type, text: this.typeName(group.type) })))
    },
    allOpen () {
      return this.groups.length > 0 && this.groups.every(group => this.open.includes(group.type))
    }
  },

  methods: {
    typeName (type) {
      if (type === NO_TYPE || !type) {
        return this.$t('page.applianceList.noType')
      }
      const key = `page.appliances.${type}`
      return this.$te(key) ? this.$t(key) : type
    },
    groupId (type) {
      return `appliance-group-${type || 'none'}`
    },
    isOpen (type) {
      if (this.filtering) {
        return !this.closedWhileFiltering.includes(type)
      }
      return this.open.includes(type)
    },
    toggleGroup (type) {
      if (this.filtering) {
        this.closedWhileFiltering = this.closedWhileFiltering.includes(type)
          ? this.closedWhileFiltering.filter(t => t !== type)
          : this.closedWhileFiltering.concat([type])
        return
      }
      this.open = this.open.includes(type) ? this.open.filter(t => t !== type) : this.open.concat([type])
    },
    toggleAll () {
      this.open = this.allOpen ? [] : this.groups.map(group => group.type)
    },
    toggleState (state) {
      this.states = this.states.includes(state) ? this.states.filter(s => s !== state) : this.states.concat([state])
    },
    clearFilters () {
      this.query = ''
      this.typeFilter = null
      this.states = []
    },
    store () {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          query: this.query || '',
          type: this.typeFilter,
          states: this.states,
          open: this.open
        }))
      } catch (e) {
        // a full or blocked storage only costs the remembered view
      }
    },
    async load () {
      let response
      try {
        response = await appliancesService.getList()
      } catch (err) {
        this.error = err
        return
      }
      const appliances = []
      response.entries.forEach(element => {
        overmindUtils.parseState(element)
        overmindUtils.parseConfig(element)
        appliances.push(element)
      })
      appliances.sort((a, b) => (a.name > b.name) ? 1 : -1)
      this.appliances = appliances
      this.applianceIndex = new Map(appliances.map(a => [a.id, a]))
      this.error = null
      this.asOf = new Date()
      this.subscribe()
    },
    subscribe () {
      this.unsubscribe()
      const perAppliance = this.appliances
        .map(a => ({ applianceId: a.id, paths: pathsForApplianceType(a.type, 'compact') }))
        .filter(e => e.paths.length > 0)
      if (perAppliance.length === 0) {
        return
      }
      this.sub = SseClient.getInstance().subscribe({
        minInterval: 3000,
        minValueDelta: 1.0,
        selection: { perAppliance }
      })
      this.unwatchSub = this.$watch(() => this.sub && this.sub.ts, () => this.applySubValuesToAppliances())
    },
    unsubscribe () {
      if (this.unwatchSub) {
        this.unwatchSub()
        this.unwatchSub = null
      }
      if (this.sub) {
        this.sub.close()
        this.sub = null
      }
    },
    applySubValuesToAppliances () {
      if (!this.sub || !this.sub.values) {
        return
      }
      for (const key of Object.keys(this.sub.values)) {
        const v = this.sub.values[key]
        if (v === undefined) {
          continue
        }
        const sep = key.indexOf(':')
        if (sep < 0) {
          continue
        }
        const id = Number(key.slice(0, sep))
        const path = key.slice(sep + 1)
        const app = this.applianceIndex.get(id)
        if (!app) {
          continue
        }
        if (path === 'lastTimeOnline') {
          this.$set(app, 'lastTimeOnline', v)
          continue
        }
        if (!app.state) {
          this.$set(app, 'state', {})
        }
        setPathValue(app.state, path, v)
      }
    }
  },

  mounted () {
    this.nowTimer = setInterval(() => { this.now = Date.now() }, NOW_INTERVAL_MS)
    this.load()
  },

  beforeDestroy () {
    clearInterval(this.nowTimer)
    this.unsubscribe()
  }
}
</script>

<style lang="scss">
@import 'index.scss';

// below the dense app bar of the classic layout
.appliance-list-bar {
  position: sticky;
  top: 48px;
  z-index: var(--z-raised);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  padding: 8px;
  background-color: var(--c-bg);
  border-bottom: 1px solid var(--c-divider);
}

.appliance-list-search {
  flex: 1 1 280px;
  max-width: 480px;
}

.appliance-list-type {
  flex: 0 1 220px;
}

.appliance-list-states {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.appliance-list-state.v-chip {
  min-height: 40px;
}

.appliance-list-state-count {
  margin-left: 6px;
  font-weight: 700;
}

.appliance-list-groups {
  padding: 8px;
}

.appliance-list-group + .appliance-list-group {
  border-top: 1px solid var(--c-divider);
}

.appliance-list-group-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  width: 100%;
  min-height: 48px;
  padding: 4px 8px;
  text-align: left;
  color: var(--c-text-high);
  font-size: var(--fs-16);
  border-radius: var(--radius-s);
}

.appliance-list-group-head:hover {
  background-color: var(--c-hover);
}

.appliance-list-group-name {
  font-weight: 500;
}

.appliance-list-group-count {
  color: var(--c-text-medium);
  font-size: var(--fs-14);
}

.appliance-list-group-offline {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--c-warning-text);
  font-size: var(--fs-14);
}

.appliance-list-group-offline .appliance-list-group-offline-icon {
  color: var(--c-warning-text);
}

.appliance-list-group-body {
  padding-bottom: 8px;
}
</style>
