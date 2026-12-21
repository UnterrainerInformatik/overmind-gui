<template>
  <v-card
    dense
    class="ma-2 mx-0 pa-0 flex-grow-1 flex-shrink-1 d-flex flex-column"
  >
    <v-expansion-panels accordion hover class="ma-0 pa-0">
      <v-expansion-panel class="ma-0 pa-0">
        <!-- device-row: two lines below 600 px (styles/_device-row.scss) -->
        <v-expansion-panel-header
          class="my-0 py-0 device-row"
          style="background-color: var(--c-surface-2)"
        >
          <v-tooltip top :open-delay="openDelay" :disabled="!tooltips">
            <template v-slot:activator="{ on, attrs }">
              <!-- not reachable: offline colour with the no-connection
                   symbol (readable-display) -->
              <v-avatar
                class="ml-n4"
                :class="{ 'appliance-offline': getColorFor(item) === 'error' }"
                :color="getColorFor(item) === 'error' ? 'var(--c-offline)' : getColorFor(item)"
                size="42"
              >
                <v-icon
                  v-bind="attrs"
                  role="img"
                  :aria-label="$t('page.appliances.' + item.type) + (getColorFor(item) === 'error' ? ', ' + $t('plan.status.error') : '')"
                  v-on="on"
                >{{
                  getColorFor(item) === 'error' ? 'link_off' : overmindUtils.getIconFor(item)
                }}</v-icon>
              </v-avatar></template
            >
            {{ $t('page.appliances.' + item.type) }}
          </v-tooltip>
          <v-container fluid class="ma-0 pa-0 device-row-columns">
            <v-row class="ma-0 pa-0 align-center">
              <v-col class="ma-0 pa-0">
                <span class="ml-2 text-body-2 device-row-name"
                  >{{ item.name }} [{{ item.id }}]</span
                >
              </v-col>
              <v-col class="ma-0 pa-0">
                <span
                  v-if="
                    item.state &&
                      item.state.temperatures &&
                      item.state.temperatures[0] &&
                      item.state.temperatures[0].temperature
                  "
                  class="text-button"
                  >{{ item.state.temperatures[0].temperature }}°C</span
                >
              </v-col>
              <v-col cols="2" class="ma-0 pa-0 text-right">
                <LastTimeOnlineDisplay
                  v-if="item.lastTimeOnline"
                  :value="item.lastTimeOnline"
                ></LastTimeOnlineDisplay>
              </v-col>
              <v-col cols="2" class="ma-0 pa-0 text-right">
                <BatteryIndicator
                  v-if="
                    item.state &&
                      item.state.batteries &&
                      item.state.batteries[0] &&
                      item.state.batteries[0].batteryLevel
                  "
                  :level="
                    Math.round(item.state.batteries[0].batteryLevel * 100)
                  "
                ></BatteryIndicator>
              </v-col>
            </v-row>
          </v-container>
        </v-expansion-panel-header>
        <v-expansion-panel-content
          style="background-color: var(--c-surface-1)"
        >
          <v-expansion-panels accordion hover class="ma-0 pa-0 mt-2">
            <v-expansion-panel class="ma-0 pa-0">
              <v-expansion-panel-header
                class="my-0 py-0"
                style="background-color: var(--c-surface-3)"
              >
                <span class="my-1">
                  <v-btn
                    fab
                    small
                    v-if="item.config && item.config.address"
                    class="mr-4 warning"
                    :aria-label="$t('control.openWebPage')"
                    @click.stop="
                      overmindUtils.openInNewTab(item.config.address)
                    "
                  >
                    <v-icon>open_in_new</v-icon>
                  </v-btn>
                  <v-btn
                    fab
                    small
                    v-if="item.config && item.config.address"
                    :disabled="disabled"
                    :class="`mr-4 ${color}`"
                    :aria-label="$t('control.initialize')"
                    @click.stop="initializeAppliance(item)"
                  >
                    <v-icon>update</v-icon>
                  </v-btn>
                  <v-btn
                    fab
                    small
                    v-if="item.config && item.config.address"
                    class="error"
                    :aria-label="$t('control.reboot')"
                    @click.stop="appliancesService.reboot(item.id)"
                  >
                    <v-icon>restart_alt</v-icon>
                  </v-btn>
                </span>
              </v-expansion-panel-header>
              <v-expansion-panel-content
                :class="
                  'mt-1'
                "
              >
                <v-row>
                  <v-col>
                    <v-form-base
                      v-if="specificItemData"
                      :model="specificItemData"
                      :col="{ xs: 12, sm: 6 }"
                      class="border-frame"
                    />
                  </v-col>
                </v-row>
                <v-row>
                  <v-col>
                    <v-form-base
                      v-if="item.config"
                      :model="item.config"
                      :col="{ xs: 12, sm: 6 }"
                      class="border-frame"
                    />
                  </v-col>
                  <v-col>
                    <v-form-base
                      v-if="item.state"
                      :model="item.state"
                      :col="{ xs: 12, sm: 6 }"
                      class="border-frame"
                    />
                  </v-col>
                </v-row>
              </v-expansion-panel-content>
            </v-expansion-panel>
          </v-expansion-panels>
        </v-expansion-panel-content>
      </v-expansion-panel>
    </v-expansion-panels>
  </v-card>
</template>

<style lang="scss">
@import 'index.scss';

.v-avatar.appliance-offline {
  box-shadow: inset 0 0 0 1px var(--c-border);
}
</style>

<script lang="js">
import { singleton as overmindUtils } from '@/utils/overmindUtils'
import { mapGetters } from 'vuex'
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'
import BatteryIndicator from '@/components/BatteryIndicator.vue'
import LastTimeOnlineDisplay from '@/components/LastTimeOnlineDisplay.vue'
import VFormBase from 'vuetify-form-base'

export default {
  name: 'AppliancePanel',

  props: {
    item: {},
    map: {}
  },

  components: {
    BatteryIndicator,
    LastTimeOnlineDisplay,
    VFormBase
  },

  data: () => ({
    overmindUtils,
    appliancesService,
    disabled: false,
    color: 'warning'
  }),

  computed: {
    specificItemData () {
      if (!this.item) {
        return null
      }
      return {
        id: this.item.id,
        name: this.item.name,
        enabled: this.item.enabled,
        lastTimeOnline: this.item.lastTimeOnline,
        pingable: this.item.pingable,
        type: this.item.type,
        usageType: this.item.usageType,
        batteryDriven: this.item.batteryDriven,
        classFqn: this.item.classFqn
      }
    },
    ...mapGetters('gui/tooltips', {
      tooltips: 'tooltips',
      openDelay: 'openDelay'
    })
  },

  watch: {
  },

  methods: {
    initializeAppliance (item) {
      this.disabled = true
      appliancesService.initialize(item.id).then(() => {
        this.blink('success')
        this.disabled = false
      }).catch(() => {
        this.blink('error')
        this.disabled = false
      })
    },
    blink (color) {
      this.color = color
      overmindUtils.setTimeoutChain([
        () => {
          this.color = 'warning'
        },
        () => {
          this.color = color
        },
        () => {
          this.color = 'warning'
        },
        () => {
          this.color = color
        },
        () => {
          this.color = 'warning'
        }
      ], 500)
    },
    getColorFor (item) {
      switch (item.type) {
        case 'MOTION_SENSOR':
          if (!item || !item.state || !item.state.motions || !item.state.motions[0] || item.state.motions[0].motion === undefined) {
            return 'error'
          }
          return item.state.motions[0].motion
            ? 'on'
            : 'off'
        case 'FLOOD_SENSOR':
          if (!item.state || !item.state.floods || !item.state.floods[0] || typeof item.state.floods[0].flood !== 'boolean') {
            return 'error'
          }
          return item.state.floods[0].flood ? 'warning' : 'off'
        case 'CONTACT_SENSOR':
          return overmindUtils.getOpenColorFor(item)
        case 'PLUG':
        case 'RELAY':
        case 'DIMMER':
        case 'BULB_RGB':
          if (!item || !item.state || !item.state.relays || !item.state.relays[0] || !item.state.relays[0].state) {
            return 'error'
          }
          return item.state.relays[0].state.toLowerCase() === 'on' ? 'on' : 'off'
        case 'RELAY_DUAL':
          if (!item || !item.state || !item.state.relays || !item.state.relays[0] || !item.state.relays[1] || !item.state.relays[0].state || !item.state.relays[1].state) {
            return 'error'
          }
          if (item.state.relays[0].state.toLowerCase() === 'on' && item.state.relays[1].state.toLowerCase() === 'on') {
            return 'on'
          }
          if (item.state.relays[0].state.toLowerCase() !== 'on' && item.state.relays[1].state.toLowerCase() !== 'on') {
            return 'off'
          }
          return 'warning'
      }
      return 'transparent'
    }
  }

}
</script>
