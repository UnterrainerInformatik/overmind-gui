<template>
  <div class="home">
    <v-container fluid class="ma-0 pa-0">
      <KioskListState
        class="window-contacts-list"
        :loading="loading || asOf === null"
        :error="error"
        :as-of="asOf"
        :empty="asOf !== null && filtered.length === 0"
        :empty-text="$t('page.windowContacts.empty')"
        :error-text="$t('page.windowContacts.loadError')"
        :rows="4"
        :row-height="96"
        @retry="getUsedWindowContacts(true)"
      >
      <span v-for="(item, i) in filtered" :key="i">
        <v-card>
          <v-card-title class="ma-1 pa-0 mb-n1">
            <span v-if="item.floor > 1 && $i18n.locale == 'de'"
              >{{ item.floor - 1 }}. {{ $t('page.windowContacts.floor') }}</span
            >
            <span v-if="item.floor == 1 && $i18n.locale == 'de'">{{
              $t('page.windowContacts.groundFloor')
            }}</span>
            <span v-if="item.floor != 0 && $i18n.locale != 'de'"
              >{{ item.floor }}. {{ $t('page.windowContacts.floor') }}</span
            >
            <span v-if="item.floor == 0">{{
              $t('page.windowContacts.basement')
            }}</span>
          </v-card-title>
          <WindowContactPanel
            :item="item"
          ></WindowContactPanel>
        </v-card>
      </span>
      </KioskListState>
    </v-container>
  </div>
</template>

<script type="js">
// @ is an alias to /src
import WindowContactPanel from '@/components/WindowContactPanel.vue'
import KioskListState from '@/components/kiosk/KioskListState.vue'
import { nextError } from '@/utils/loadError'
import { singleton as jsUtils } from '@/utils/jsUtils'
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'
import { singleton as guiWindowContactsService } from '@/utils/webservices/guiWindowContactsService'
import { singleton as overmindUtils } from '@/utils/overmindUtils'
import { Debouncer } from '@/utils/debouncer'

export default {
  name: 'WindowContacts',

  components: {
    WindowContactPanel,
    KioskListState
  },

  data: () => ({
    interval: null,
    filtered: [],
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
    async getUsedWindowContacts (showLoadingProgress) {
      this.loading = showLoadingProgress
      const descriptions = []
      const allPromises = []
      let response
      try {
        response = await guiWindowContactsService.getList()
      } catch (err) {
        // the list shown stays; the state says since when
        this.error = nextError(this.error, err)
        this.loading = false
        return
      }
      response.entries.forEach(element => {
        allPromises.push(appliancesService.getById(element.applianceId).then((resp) => {
          overmindUtils.parseState(resp)
          overmindUtils.parseConfig(resp)
          element.appliance = resp
          descriptions.push(element)
        }))
      })
      await Promise.allSettled(allPromises)
      descriptions.sort((a, b) => (a.description > b.description) ? 1 : (a.order > b.order) ? 1 : -1)
      const appliances = []
      const grouped = jsUtils.groupBy(descriptions, 'floor')
      for (const [key, value] of Object.entries(grouped)) {
        if (value.length === 0) {
          continue
        }
        appliances.push({ id: key, name: value[0].applianceName, floor: value[0].floor, contacts: value })
      }
      appliances.sort((a, b) => (a.floor > b.floor) ? 1 : -1)
      this.filtered = appliances
      this.error = null
      this.asOf = new Date()
      this.loading = false
    }
  },

  mounted () {
    this.debouncer.debounce(async () => this.getUsedWindowContacts(true))
    this.interval = setInterval(() => this.debouncer.debounce(async () => this.getUsedWindowContacts(false)), 3000)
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
