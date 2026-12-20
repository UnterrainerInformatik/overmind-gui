<template>
  <div class="home plans-list">
    <div class="plans-bar">
      <v-btn-toggle v-model="viewToggle" mandatory borderless dense rounded class="plans-view">
        <v-btn class="ma-1 plans-view-active" @click="onlyEnabled = true">{{ $t('page.plans.viewToggle.active') }}</v-btn>
        <v-btn class="ma-1 plans-view-all" @click="onlyEnabled = false">{{ $t('page.plans.viewToggle.all') }}</v-btn>
      </v-btn-toggle>
      <v-text-field
        v-model="query"
        class="plans-search"
        :label="$t('page.plans.search')"
        prepend-inner-icon="search"
        clearable
        hide-details
        dense
        outlined
      ></v-text-field>
    </div>
    <KioskListState
      class="plans-rows"
      :loading="asOf === null"
      :error="shownError"
      :as-of="asOf"
      :empty="asOf !== null && plans.length === 0"
      :no-match="plans.length > 0 && shown.length === 0"
      :empty-text="$t('page.plans.empty')"
      :error-text="$t('page.plans.loadError')"
      :rows="8"
      :row-height="64"
      @retry="getPlans"
      @clear="clearFilters"
    >
      <PlanPanel
        v-for="item in shown"
        :key="item.id"
        :item="item"
        :rank="ranks.get(item.priority)"
        :size="size"
        :offset="offset"
        @reload="getPlans"
      ></PlanPanel>
    </KioskListState>
  </div>
</template>

<script type="js">
// @ is an alias to /src
import PlanPanel from '@/components/PlanPanel.vue'
import KioskListState from '@/components/kiosk/KioskListState.vue'
import { singleton as plansService } from '@/utils/webservices/plansService'
import { nextError } from '@/utils/loadError'
import { Debouncer } from '@/utils/debouncer'

// a poll a second: one failure is a hiccup, two say the list may be old
const FAILED_POLLS_SHOWN = 2

/**
 * The plans (openspec change `kiosk-states-lists-and-popups`, design D8): in the
 * server's order, searchable by name and number, "aktiv / alle" as before.
 * All plans are read, so the rank counts the distinct priorities of all of
 * them whatever is shown; "aktiv" is a filter on that list.
 */
export default {
  name: 'Plans',

  components: {
    PlanPanel,
    KioskListState
  },

  data: () => ({
    interval: null,
    plans: [],
    offset: 0,
    size: 1000,
    viewToggle: 1,
    onlyEnabled: false,
    query: '',
    // what the last load threw, null when fine
    error: null,
    failedPolls: 0,
    // time of the last successful load
    asOf: null,
    debouncer: new Debouncer()
  }),

  computed: {
    /** stored priority -> rank: 1 for the highest, equal priorities share one */
    ranks () {
      const distinct = Array.from(new Set(this.plans.map(plan => plan.priority)))
        .filter(priority => typeof priority === 'number')
        .sort((a, b) => b - a)
      return new Map(distinct.map((priority, index) => [priority, index + 1]))
    },
    shown () {
      const q = (this.query || '').trim().toLowerCase()
      return this.plans.filter(plan =>
        (!this.onlyEnabled || plan.enabled) &&
        (q === '' || String(plan.name || '').toLowerCase().includes(q) || String(plan.id).includes(q)))
    },
    shownError () {
      if (!this.error) {
        return null
      }
      return this.asOf === null || this.failedPolls >= FAILED_POLLS_SHOWN ? this.error : null
    }
  },

  methods: {
    async getPlans () {
      try {
        const response = await plansService.getOrderedPlans(this.size, this.offset, undefined, false)
        this.plans = (response && response.entries) || []
        this.error = null
        this.failedPolls = 0
        this.asOf = new Date()
      } catch (err) {
        this.error = nextError(this.error, err)
        this.failedPolls++
      }
    },
    clearFilters () {
      this.query = ''
      this.onlyEnabled = false
      this.viewToggle = 1
    }
  },

  mounted () {
    this.debouncer.debounce(async () => this.getPlans())
    this.interval = setInterval(() => this.debouncer.debounce(async () => this.getPlans()), 1000)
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

.plans-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  padding: 4px 8px 8px;
}

.plans-search {
  flex: 1 1 260px;
  max-width: 480px;
}

.plans-rows {
  padding: 0 8px 8px;
}
</style>
