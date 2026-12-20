<script lang="js">
import { LiveApplianceList } from '@/utils/liveApplianceList'
import { acquireAwayState, awayState } from '@/utils/awayState'
import { setMessage, clearMessage, PRIORITY_HIGH } from '@/utils/kioskInfoBar'
import { contactKey, hasUnconfirmed, openContacts, stillConfirmed } from '@/utils/windowAlerts'

const AWAY_MESSAGE_ID = 'openWindows'
const CONTACTS_ROUTE = '/app/kioskplan/climate'
const CONFIRMED_KEY = 'kioskWindowsConfirmed'
// The vibration warnings of an earlier version (openspec change `kiosk-intrusion-alarm` removed them).
const OLD_VIBRATIONS_KEY = 'kioskVibrations'

function load (key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback
  } catch (e) {
    return fallback
  }
}

function save (key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    // No storage: it then only lasts until the next reload.
  }
}

/**
 * The open-window message of all kiosk pages (openspec change
 * `kiosk-away-window-check`), mounted once in App.vue and renderless like
 * `KioskFloodAlarm.vue`: red while the house is set to away and a window is
 * open or tilted. Away comes from `awayState`, so the switch at the entrance
 * counts as well. What was confirmed is kept in localStorage, because the page
 * reloads itself when it loses the server for too long.
 */
export default {
  name: 'KioskWindowAlerts',

  data: () => ({
    contacts: [],
    contactsLoaded: false,
    // Which switch to away the confirmed keys belong to (the plan's editedOn).
    awaySince: null,
    confirmed: []
  }),

  computed: {
    away () {
      return awayState.away
    },
    // Changes when away starts and when it is switched again.
    awayKey () {
      return awayState.away ? String(awayState.since) : null
    },
    open () {
      return this.away ? openContacts(this.contacts) : []
    },
    awayText () {
      if (!hasUnconfirmed(this.confirmed, this.open)) {
        return ''
      }
      return this.open.map(c => this.$t(`page.kiosk.windows.${c.state}`, { name: c.name })).join(' · ')
    }
  },

  watch: {
    // Immediate, because the other producer may have learned it already.
    awayKey: {
      immediate: true,
      handler (key) {
        if (key === null) {
          return
        }
        const stored = load(CONFIRMED_KEY, {})
        this.awaySince = key
        this.confirmed = stored.awaySince === key && Array.isArray(stored.keys) ? stored.keys : []
        // Not there yet in the immediate call; mounted() loads anyway.
        if (this.live) {
          this.live.reload()
        }
      }
    },
    awayText (text) {
      if (!text) {
        clearMessage(AWAY_MESSAGE_ID)
        return
      }
      setMessage(AWAY_MESSAGE_ID, {
        severity: 'error',
        pulse: true,
        icon: 'sensor_window',
        text,
        route: CONTACTS_ROUTE,
        priority: PRIORITY_HIGH,
        onAcknowledge: () => {
          this.confirmed = this.open.map(contactKey)
          this.saveConfirmed()
        }
      })
    },
    open (open) {
      // Before the contacts are there, "nothing open" only means "not known yet".
      if (!this.contactsLoaded || !this.away) {
        return
      }
      const confirmed = stillConfirmed(this.confirmed, open)
      if (confirmed.length !== this.confirmed.length) {
        this.confirmed = confirmed
        this.saveConfirmed()
      }
    }
  },

  methods: {
    saveConfirmed () {
      save(CONFIRMED_KEY, { awaySince: this.awaySince, keys: this.confirmed })
    }
  },

  created () {
    // Nothing renders it, so it is not reactive.
    this.live = new LiveApplianceList({
      types: ['CONTACT_SENSOR'],
      paths: ['closures[0].open', 'closures[0].tilt'],
      minInterval: 1000,
      onList: contacts => {
        this.contacts = contacts
        this.contactsLoaded = true
      }
    })
    try {
      localStorage.removeItem(OLD_VIBRATIONS_KEY)
    } catch (e) {
      // No storage, nothing to remove.
    }
  },

  mounted () {
    this.live.start()
    this.releaseAway = acquireAwayState()
  },

  beforeDestroy () {
    this.live.stop()
    this.releaseAway()
    clearMessage(AWAY_MESSAGE_ID)
  },

  // Renderless: an empty placeholder, the messages are drawn by KioskInfoBar.
  render (h) {
    return h()
  }
}
</script>
