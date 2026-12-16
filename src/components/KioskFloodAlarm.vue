<template>
  <v-system-bar
    v-if="wetSensors.length > 0"
    app
    :height="48"
    class="kiosk-flood-alarm kiosk-water-pulse"
    role="alert"
    @click="openDetectors"
  >
    <v-icon color="white">water_drop</v-icon>
    <span class="kiosk-flood-alarm-text">{{ $t('page.kiosk.flood.alarm') }}: {{ names }}</span>
  </v-system-bar>
</template>

<script lang="js">
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'
import { singleton as overmindUtils, setPathValue } from '@/utils/overmindUtils'
import { floodedAppliances } from '@/utils/floodState'
import { SseClient } from '@/utils/sseClient'

const FLOOD_PATH = 'floods[0].flood'
const DETECTORS_ROUTE = '/app/kioskmovement'
const RELOAD_MS = 60000
const RETRY_MS = 30000
// A request that never answers must not stop the loads.
const LOAD_TIMEOUT_MS = 20000
// The server sends a change over SSE a moment before it is in the database the
// REST answer comes from, so a load this soon after may still carry the old value.
const SSE_WINS_MS = 5000

function floodOf (app) {
  const floods = app && app.state && app.state.floods
  return floods && floods[0] ? floods[0].flood : undefined
}

/**
 * The water alarm of all kiosk pages (openspec change
 * `kiosk-flood-sensor-alarm`). Mounted once in App.vue, so it has its own data
 * source: REST for the list of sensors, SSE for changes. The repeated load
 * catches up on missed updates and finds sensors added later.
 */
export default {
  name: 'KioskFloodAlarm',

  data: () => ({
    sensors: []
  }),

  computed: {
    wetSensors () {
      return floodedAppliances(this.sensors)
    },
    names () {
      return this.wetSensors.map(a => a.name).join(', ')
    }
  },

  methods: {
    openDetectors () {
      if (this.$route.path !== DETECTORS_ROUTE) {
        this.$router.push(DETECTORS_ROUTE).catch(() => {
          // a second tap while the first one is still navigating
        })
      }
    },
    async loadAndSchedule () {
      let delay = RELOAD_MS
      try {
        await this.load()
      } catch (e) {
        // Keep the last known state: a failed load does not end an alarm.
        delay = RETRY_MS
      }
      if (!this.destroyed) {
        this.timer = setTimeout(() => this.loadAndSchedule(), delay)
      }
    },
    async load () {
      const startedAt = Date.now()
      let timeout = null
      const response = await Promise.race([
        appliancesService.getList({ additionalQueryParams: 'type=FLOOD_SENSOR' }),
        new Promise((resolve, reject) => {
          timeout = setTimeout(() => reject(new Error('timeout')), LOAD_TIMEOUT_MS)
        })
      ]).finally(() => clearTimeout(timeout))
      if (this.destroyed) {
        return
      }
      // The server may ignore the type filter and send all appliances.
      const sensors = response.entries.filter(a => a.enabled && a.type === 'FLOOD_SENSOR')
      for (const sensor of sensors) {
        overmindUtils.parseState(sensor)
        if (!sensor.state) {
          sensor.state = {}
        }
        const known = floodOf(this.sensors.find(a => a.id === sensor.id))
        const fromSse = this.sseTimes[sensor.id] > startedAt - SSE_WINS_MS
        if (typeof known === 'boolean' && (fromSse || typeof floodOf(sensor) !== 'boolean')) {
          setPathValue(sensor.state, FLOOD_PATH, known)
        }
      }
      this.sensors = sensors
      this.updateTransport()
    },
    // Not awaited by the load: while there is no live connection, the
    // registration stays pending and goes through once the connection is there.
    updateTransport () {
      const ids = this.sensors.map(a => a.id).sort((a, b) => a - b)
      const key = ids.join(',')
      if (key === this.transportKey) {
        return
      }
      this.releaseTransport()
      if (ids.length === 0) {
        return
      }
      this.transportKey = key
      const generation = this.generation
      SseClient.getInstance().registerTransport({
        minInterval: 1000,
        selection: { perAppliance: ids.map(id => ({ applianceId: id, paths: [FLOOD_PATH] })) }
      }, payload => {
        if (generation === this.generation) {
          this.onTransportUpdate(payload)
        }
      }).then(handle => {
        if (generation === this.generation) {
          this.sseHandle = handle
        } else {
          SseClient.getInstance().unregisterTransport(handle)
        }
      }).catch(() => {
        // Forget the key, so that the next load tries again.
        if (generation === this.generation) {
          this.transportKey = ''
        }
      })
    },
    releaseTransport () {
      this.generation += 1
      this.transportKey = ''
      if (this.sseHandle) {
        SseClient.getInstance().unregisterTransport(this.sseHandle)
        this.sseHandle = null
      }
    },
    onTransportUpdate (payload) {
      if (!payload || !payload.values) {
        return
      }
      for (const { applianceId, path, value } of payload.values) {
        const sensor = this.sensors.find(a => a.id === applianceId)
        // Only a real dry report ends the alarm, not a missing value.
        if (sensor && path === FLOOD_PATH && typeof value === 'boolean') {
          this.sseTimes[applianceId] = Date.now()
          setPathValue(sensor.state, path, value)
        }
      }
    }
  },

  created () {
    // Bookkeeping that nothing renders, so it is not reactive.
    this.destroyed = false
    this.timer = null
    this.sseHandle = null
    this.sseTimes = {}
    this.transportKey = ''
    this.generation = 0
  },

  mounted () {
    this.loadAndSchedule()
  },

  beforeDestroy () {
    this.destroyed = true
    clearTimeout(this.timer)
    this.releaseTransport()
  }
}
</script>

<style lang="scss">
// Above dialogs and menus, which Vuetify stacks from about 200 upwards.
.v-application .kiosk-flood-alarm.v-system-bar {
  z-index: 2000;
  cursor: pointer;
  user-select: none;
  color: white;
  font-size: 18px;
  font-weight: 500;

  .v-icon {
    color: white;
    font-size: 26px;
    flex: 0 0 auto;
  }
}

.kiosk-flood-alarm-text {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>
