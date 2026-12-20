<template>
  <div class="home">
    <v-container fluid class="ma-0 pa-0">
      <KioskListState
        class="switches-list"
        :loading="loading || asOf === null"
        :error="error"
        :as-of="asOf"
        :empty="asOf !== null && filtered.length === 0"
        :empty-text="$t('page.switches.empty')"
        :error-text="$t('page.switches.loadError')"
        :rows="4"
        :row-height="96"
        @retry="getUsedSwitches(true)"
      >
        <span v-for="(item, i) in filtered" :key="i">
          <SwitchPanel :item="item" @reload="getUsedSwitches"></SwitchPanel>
        </span>
      </KioskListState>
    </v-container>
  </div>
</template>

<script type="js">
// @ is an alias to /src
import SwitchPanel from '@/components/SwitchPanel.vue'
import KioskListState from '@/components/kiosk/KioskListState.vue'
import { nextError } from '@/utils/loadError'
import { singleton as jsUtils } from '@/utils/jsUtils'
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'
import { singleton as guiSwitchesService } from '@/utils/webservices/guiSwitchesService'
import { Debouncer } from '@/utils/debouncer'

export default {
  name: 'Switches',

  components: {
    SwitchPanel,
    KioskListState
  },

  data: () => ({
    interval: null,
    raw: {},
    filtered: [],
    onlyActive: false,
    loading: true,
    // what the last load threw, null when fine
    error: null,
    // time of the last successful load
    asOf: null,
    debouncer: new Debouncer()
  }),

  watch: {
  },

  computed: {
  },

  methods: {
    async getUsedSwitches (showLoadingProgress) {
      this.loading = showLoadingProgress
      const descriptions = []
      const allPromises = []
      let response
      try {
        response = await guiSwitchesService.getList()
      } catch (err) {
        // the list shown stays; the state says since when
        this.error = nextError(this.error, err)
        this.loading = false
        return
      }
      response.entries.forEach(element => {
        allPromises.push(appliancesService.getById(element.applianceId).then((resp) => {
          element.applianceName = resp.name
          descriptions.push(element)
        }))
      })
      await Promise.allSettled(allPromises)
      descriptions.sort((a, b) => (a.applianceName > b.applianceName) ? 1 : (a.order > b.order) ? 1 : -1)
      const appliances = []
      const grouped = jsUtils.groupBy(descriptions, 'applianceId')
      for (const [key, value] of Object.entries(grouped)) {
        if (value.length === 0) {
          continue
        }
        value.sort((a, b) => (a.description > b.description) ? 1 : -1)
        appliances.push({ id: key, name: value[0].applianceName, modes: value })
      }
      appliances.sort((a, b) => (a.name > b.name) ? 1 : -1)
      this.filtered = appliances
      this.error = null
      this.asOf = new Date()
      this.loading = false
    }
  },

  mounted () {
    this.debouncer.debounce(async () => this.getUsedSwitches(true))
    this.interval = setInterval(() => this.debouncer.debounce(async () => this.getUsedSwitches(false)), 5000)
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
</style>
