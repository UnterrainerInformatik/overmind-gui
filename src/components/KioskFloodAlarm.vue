<script lang="js">
import { floodedAppliances } from '@/utils/floodState'
import { LiveApplianceList } from '@/utils/liveApplianceList'
import { setMessage, clearMessage, PRIORITY_ALARM } from '@/utils/kioskInfoBar'

const MESSAGE_ID = 'flood'
const DETECTORS_ROUTE = '/app/kioskplan/detectors'

/**
 * The water alarm of all kiosk pages (openspec change
 * `kiosk-flood-sensor-alarm`). Mounted once in App.vue, so it has its own data
 * source, a `LiveApplianceList`.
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

  created () {
    // Nothing renders it, so it is not reactive.
    this.live = new LiveApplianceList({
      types: ['FLOOD_SENSOR'],
      paths: ['floods[0].flood'],
      minInterval: 1000,
      onList: sensors => {
        this.sensors = sensors
      }
    })
  },

  mounted () {
    this.live.start()
  },

  beforeDestroy () {
    this.live.stop()
    clearMessage(MESSAGE_ID)
  },

  // Renderless: an empty placeholder, the alarm is drawn by KioskInfoBar.
  render (h) {
    return h()
  }
}
</script>
