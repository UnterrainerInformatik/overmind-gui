<template>
<div class="text-center">
  <v-dialog v-model="dialogOpen" width="500">
    <v-card class="ma-0 pa-0">
      <KioskDialogHead class="accent mb-5" :title="app.name || ''" @close="dialogOpen = false">
        <v-btn
          icon
          class="floorplan-dialog-info"
          :aria-label="$t('plan.details')"
          :title="$t('plan.details')"
          :aria-pressed="String(showAdditionalInfo === 0)"
          @click="showAdditionalInfo === 0 ? showAdditionalInfo = false : showAdditionalInfo = 0"
        ><v-icon>help_center</v-icon></v-btn>
      </KioskDialogHead>

      <v-card-text>
        <component v-if="component" v-bind:is="component" :item="item" :app="app"></component>
      </v-card-text>

      <v-card-text class="ma-0 pa-0">
        <v-expansion-panels accordion hover class="ma-0 pa-0" v-if="showAdditionalInfo === 0" v-model="showAdditionalInfo">
          <v-expansion-panel class="ma-0 pa-0">
            <v-expansion-panel-header class="ma-0 accent">
                Zusatzinfos
            </v-expansion-panel-header>
            <v-expansion-panel-content class="ma-0 mt-4 pa-0">
              <v-row>
                <v-col class="ma-0 mr-1 pa-0">
                  <v-text-field readonly dense outlined hide-details="true" class="ma-0 my-2 pa-0" :label="$t('control.info.id')" :value="app.id"></v-text-field>
                </v-col>
                <v-col class="ma-0 pa-0">
                  <v-text-field readonly dense outlined hide-details="true" class="ma-0 my-2 pa-0" :label="$t('control.info.address')" :value="getIp(app)"></v-text-field>
                </v-col>
              </v-row>
              <v-row>
                <v-col class="ma-0 mr-1 pa-0">
                  <v-text-field readonly dense outlined hide-details="true" class="ma-0 my-2 pa-0" :label="$t('control.info.lastOnline')" :value="dateUtils.isoToShortDateLongTime(app.lastTimeOnline, $i18n.locale)"></v-text-field>
                </v-col>
                <v-col class="ma-0 pa-0">
                  <v-text-field readonly dense outlined hide-details="true" class="ma-0 my-2 pa-0" :label="$t('control.info.lastSetup')" :value="dateUtils.isoToShortDateLongTime(app.lastTimeSetup, $i18n.locale)"></v-text-field>
                </v-col>
              </v-row>
              <v-row>
                <v-col class="ma-0 mr-1 pa-0">
                  <v-text-field v-if="getTemperature(app)" readonly dense outlined hide-details="true" class="ma-0 my-2 pa-0" :label="$t('control.info.temperature')" :value="getTemperature(app)"></v-text-field>
                </v-col>
                <v-col class="ma-0 pa-0">
                  <v-text-field v-if="getLastEdge(app)" readonly dense outlined hide-details="true" class="ma-0 my-2 pa-0" :label="$t('control.info.lastEdge')" :value="getLastEdge(app)"></v-text-field>
                </v-col>
              </v-row>
            </v-expansion-panel-content>
          </v-expansion-panel>
        </v-expansion-panels>
        <v-expansion-panels accordion hover class="ma-0 pa-0" v-model="showConfig" v-if="app.config && showAdditionalInfo === 0">
          <v-expansion-panel class="ma-0 pa-0">
            <v-expansion-panel-header class="ma-0 primary">
                {{ $t('control.configuration') }}
            </v-expansion-panel-header>
            <v-expansion-panel-content class="ma-0 mt-2 pa-0">
              <v-textarea
                disabled
                :rows="configRows"
                :aria-label="$t('control.configuration')"
                type="text"
                outlined
                dense
                v-model="config"
              >
              </v-textarea>
            </v-expansion-panel-content>
          </v-expansion-panel>
        </v-expansion-panels>
        <v-expansion-panels accordion hover class="ma-0 pa-0" v-model="showState" v-if="app.state && showAdditionalInfo === 0">
          <v-expansion-panel class="ma-0 pa-0">
            <v-expansion-panel-header class="ma-0 primary">
                {{ $t('control.state') }}
            </v-expansion-panel-header>
            <v-expansion-panel-content class="ma-0 mt-2 pa-0">
              <v-textarea
                disabled
                :rows="stateRows"
                :aria-label="$t('control.state')"
                type="text"
                outlined
                dense
                v-model="state"
              >
              </v-textarea>
            </v-expansion-panel-content>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-card-text>
    </v-card>
  </v-dialog>
  </div>
</template>

<script lang="js">
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import { singleton as overmindUtils } from '@/utils/overmindUtils'
import { singleton as dateUtils } from '@/utils/dateUtils'
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'
import FloorplanPlugDialog from '@/components/floorplan/dialogs/FloorplanPlugDialog.vue'
import FloorplanBulbDialog from '@/components/floorplan/dialogs/FloorplanBulbDialog.vue'
import FloorplanDimmerDialog from '@/components/floorplan/dialogs/FloorplanDimmerDialog.vue'
import FloorplanHTDialog from '@/components/floorplan/dialogs/FloorplanHTDialog.vue'
import FloorplanContactDialog from '@/components/floorplan/dialogs/FloorplanContactDialog.vue'
import FloorplanMotionDialog from '@/components/floorplan/dialogs/FloorplanMotionDialog.vue'
import FloorplanClimateDialog from '@/components/floorplan/dialogs/FloorplanClimateDialog.vue'
import FloorplanFloodDialog from '@/components/floorplan/dialogs/FloorplanFloodDialog.vue'
import FloorplanHeatPumpDialog from '@/components/floorplan/dialogs/FloorplanHeatPumpDialog.vue'

export default {
  name: 'FloorplanDialogFactory',

  props: {
    item: {},
    app: {}
  },

  components: {
    KioskDialogHead
  },

  data: () => ({
    dateUtils,
    showAdditionalInfo: false,
    showConfig: false,
    showState: false,
    dialogOpen: false,
    component: {},
    FloorplanPlugDialog
  }),

  computed: {
    config: {
      get: function () {
        if (!this.app || !this.app.config) {
          return ''
        }
        return JSON.stringify(this.app.config, undefined, 2)
      }
    },
    state: {
      get: function () {
        if (!this.app || !this.app.state) {
          return ''
        }
        return JSON.stringify(this.app.state, undefined, 2)
      }
    },
    configRows: {
      get: function () {
        return this.config.split(/\r\n|\r|\n/).length
      }
    },
    stateRows: {
      get: function () {
        return this.state.split(/\r\n|\r|\n/).length
      }
    }
  },

  watch: {
  },

  methods: {
    getIp (app) {
      if (app && app.config) {
        return app.config.address ? app.config.address : ''
      }
      return ''
    },
    getTemperature (app) {
      if (app && app.state && app.state.temperatures && app.state.temperatures[0] !== undefined && app.state.temperatures[0].temperature !== undefined) {
        return overmindUtils.formatClimateTemperature(app.state.temperatures[0].temperature, this.$i18n.locale) + ' °C'
      }
      return null
    },
    getLastEdge (app) {
      if (app && app.state && app.state.relays && app.state.relays[0] !== undefined && app.state.relays[0].lastEdgeOn !== undefined) {
        return dateUtils.dateToShortDateLongTime(new Date(app.state.relays[0].lastEdgeOn), this.$i18n.locale)
      }
      return null
    },
    show () {
      this.mapFqn()
      this.showAdditionalInfo = false
      this.showConfig = false
      this.showState = false
      this.dialogOpen = true
    },
    defaultAction () {
      this.toggleInternal(this.app, this.item)
    },
    async toggleInternal (app, item) {
      const actorPath = this.getActorPathOf(app, item.index)
      let st = app.onOffState
      if (Array.isArray(st)) {
        st = st[item.index]
      }
      if (st === 'on') {
        await appliancesService.turnOff(app.id, actorPath)
      }
      if (st === 'off') {
        await appliancesService.turnOn(app.id, actorPath)
      }
    },
    getActorPathOf (app, index) {
      switch (app.type) {
        case 'PLUG':
        case 'RELAY':
          return 'relay'
        case 'DIMMER':
        case 'BULB_RGB':
          return 'light'
        case 'RELAY_DUAL':
          return 'relay' + (index + 1)
        case 'CLIMATE':
          return 'climate'
      }
    },
    mapFqn () {
      // console.log(this.app.classFqn)
      switch (this.app.classFqn) {
        case 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyPlus4PMAppliance':
        case 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyPlus1PMAppliance':
        case 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.Shelly3EmAppliance':
        case 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellySwitch1PMAppliance':
        case 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyPlugAppliance':
        case 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellySwitch25Appliance':
          this.component = FloorplanPlugDialog
          return true
        case 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyBulbAppliance':
          this.component = FloorplanBulbDialog
          return true
        case 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyDimmerAppliance':
          this.component = FloorplanDimmerDialog
          return true
        case 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyHTAppliance':
        case 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyPlusHTAppliance':
          this.component = FloorplanHTDialog
          return true
        case 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyDoorWindow2Appliance':
        case 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyDoorWindowBleAppliance':
          this.component = FloorplanContactDialog
          return true
        case 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyMotionAppliance':
          this.component = FloorplanMotionDialog
          return true
        case 'info.unterrainer.server.overmindserver.vendors.faikout.appliances.FaikoutClimateAppliance':
          this.component = FloorplanClimateDialog
          return true
        case 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyFloodAppliance':
          this.component = FloorplanFloodDialog
          return true
        case 'info.unterrainer.server.overmindserver.vendors.viessmann.ViessmannAppliance':
          this.component = FloorplanHeatPumpDialog
          return true
      }
      this.component = null
      return false
    }
  },

  mounted () {
    console.log('mounted')
  }
}
</script>
