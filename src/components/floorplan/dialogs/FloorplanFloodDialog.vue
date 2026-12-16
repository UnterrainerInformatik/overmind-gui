<template>
  <div v-if="app && item" class="flood-dialog">
    <v-row>
      <v-col class="ma-0 mr-1 pa-0">
        <v-text-field readonly dense outlined hide-details="true" class="ma-0 my-2 pa-0" :label="$t('page.kiosk.flood.state')" :value="floodText"></v-text-field>
      </v-col>
      <v-col class="ma-0 pa-0">
        <v-text-field readonly dense outlined hide-details="true" class="ma-0 my-2 pa-0" :label="$t('page.kiosk.flood.lastReport')" :value="lastReport"></v-text-field>
      </v-col>
    </v-row>
    <v-row>
      <v-col class="ma-0 mr-1 pa-0">
        <v-text-field readonly dense outlined hide-details="true" class="ma-0 my-2 pa-0" :label="$t('page.kiosk.flood.battery')" :value="overmindUtils.formatBatteryLevel(app) + ' %'"></v-text-field>
      </v-col>
      <v-col class="ma-0 pa-0">
        <v-text-field readonly dense outlined hide-details="true" class="ma-0 my-2 pa-0" :label="$t('page.kiosk.flood.temperature')" :value="temperature + ' °C'"></v-text-field>
      </v-col>
    </v-row>
  </div>
</template>

<script lang="js">
import { singleton as dateUtils } from '@/utils/dateUtils'
import { SseClient } from '@/utils/sseClient'
import { singleton as overmindUtils, setPathValue } from '@/utils/overmindUtils'
import { isFlooded } from '@/utils/floodState'

export default {
  name: 'FloorplanFloodDialog',

  props: {
    item: {},
    app: {}
  },

  data: () => ({
    overmindUtils,
    sub: null,
    unwatchSub: null
  }),

  computed: {
    floodText () {
      if (isFlooded(this.app)) {
        return this.$t('page.kiosk.flood.wet')
      }
      const floods = this.app.state && this.app.state.floods
      return floods && floods[0] && floods[0].flood === false ? this.$t('page.kiosk.flood.dry') : '–'
    },
    lastReport () {
      return dateUtils.isoToShortDateLongTime(this.app.lastTimeOnline, this.$i18n.locale) || '–'
    },
    temperature () {
      const temperatures = this.app.state && this.app.state.temperatures
      return overmindUtils.formatClimateTemperature(temperatures && temperatures[0] ? temperatures[0].temperature : undefined, this.$i18n.locale)
    }
  },

  methods: {
    applySubValues () {
      if (!this.sub || !this.sub.values || !this.app) {
        return
      }
      if (!this.app.state) {
        this.$set(this.app, 'state', {})
      }
      const prefix = `${this.app.id}:`
      for (const key of Object.keys(this.sub.values)) {
        const v = this.sub.values[key]
        if (key.startsWith(prefix) && v !== undefined) {
          setPathValue(this.app.state, key.slice(prefix.length), v)
        }
      }
    }
  },

  mounted () {
    if (!this.app || !this.app.id) {
      return
    }
    // No minValueDelta: the battery level only runs from 0 to 1.
    this.sub = SseClient.getInstance().subscribe({
      minInterval: 300,
      selection: { perAppliance: [{ applianceId: this.app.id, paths: ['**'] }] }
    })
    this.unwatchSub = this.$watch(() => this.sub && this.sub.ts, () => this.applySubValues())
  },

  beforeDestroy () {
    if (this.unwatchSub) {
      this.unwatchSub()
      this.unwatchSub = null
    }
    if (this.sub) {
      this.sub.close()
      this.sub = null
    }
  }
}
</script>
