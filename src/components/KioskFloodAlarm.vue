<script lang="js">
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'
import { singleton as overmindUtils, setPathValue } from '@/utils/overmindUtils'
import { floodedAppliances } from '@/utils/floodState'
import { SseClient } from '@/utils/sseClient'
import { setMessage, clearMessage, PRIORITY_ALARM } from '@/utils/kioskInfoBar'

const MESSAGE_ID = 'flood'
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
 *
 * Renderless: it shows the alarm as the `flood` message of the kiosk info bar
 * (openspec change `kiosk-info-bar`), with a priority no other message reaches.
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
    },
    alarmText () {
      return this.wetSensors.length > 0 ? `${this.$t('page.kiosk.flood.alarm')}: ${this.names}` : ''
    }
  },

  watch: {
    alarmText: {
      immediate: true,
      handler (text) {
        if (text) {
          setMessage(MESSAGE_ID, {
            severity: 'error',
            pulse: true,
            icon: 'water_drop',
            text,
            route: DETECTORS_ROUTE,
            priority: PRIORITY_ALARM
          })
        } else {
          clearMessage(MESSAGE_ID)
        }
      }
    }
  },

  methods: {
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
    clearMessage(MESSAGE_ID)
  },

  // Renderless: an empty placeholder, the alarm is drawn by KioskInfoBar.
  render (h) {
    return h()
  }
}
</script>
