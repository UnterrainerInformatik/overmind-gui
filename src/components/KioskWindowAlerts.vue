<script lang="js">
import { singleton as plansService } from '@/utils/webservices/plansService'
import { LiveApplianceList } from '@/utils/liveApplianceList'
import { setMessage, clearMessage, PRIORITY_HIGH, PRIORITY_NORMAL } from '@/utils/kioskInfoBar'
import {
  AWAY_PLAN_ID, addVibration, contactKey, contactName, hasUnconfirmed, isWatchedContact, openContacts,
  stillConfirmed, vibrationStarted
} from '@/utils/windowAlerts'

const AWAY_MESSAGE_ID = 'openWindows'
const VIBRATION_PATH = 'vibrations[0].vibration'
const CONTACTS_ROUTE = '/app/kioskcontact'
const AWAY_POLL_MS = 2000
const CONFIRMED_KEY = 'kioskWindowsConfirmed'
const VIBRATIONS_KEY = 'kioskVibrations'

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
 * The window messages of all kiosk pages (openspec change
 * `kiosk-away-window-check`), mounted once in App.vue and renderless like
 * `KioskFloodAlarm.vue`:
 *   - red while the house is set to away and a window is open or tilted. Away
 *     is read from its plan, so the switch at the entrance counts as well.
 *   - yellow for every contact that vibrated, until it is confirmed.
 * What was confirmed and what still waits is kept in localStorage, because the
 * page reloads itself when it loses the server for too long.
 */
export default {
  name: 'KioskWindowAlerts',

  data: () => ({
    contacts: [],
    contactsLoaded: false,
    away: false,
    // Which switch to away the confirmed keys belong to (the plan's editedOn).
    awaySince: null,
    confirmed: [],
    vibrations: []
  }),

  computed: {
    open () {
      return this.away ? openContacts(this.contacts) : []
    },
    awayText () {
      if (!hasUnconfirmed(this.confirmed, this.open)) {
        return ''
      }
      return this.open.map(c => this.$t(`page.kiosk.windows.${c.state}`, { name: c.name })).join(' · ')
    },
    vibrationTexts () {
      return this.vibrations.map(v => ({
        id: v.id,
        text: this.$t('page.kiosk.windows.vibration', {
          name: v.name,
          time: new Date(v.time).toLocaleTimeString(this.$i18n.locale, { hour: '2-digit', minute: '2-digit' })
        })
      }))
    }
  },

  watch: {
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
    },
    vibrationTexts (texts, old) {
      for (const { id } of old) {
        if (!texts.some(t => t.id === id)) {
          clearMessage(`vibration:${id}`)
        }
      }
      for (const { id, text } of texts) {
        setMessage(`vibration:${id}`, {
          severity: 'warning',
          pulse: false,
          icon: 'vibration',
          text,
          route: CONTACTS_ROUTE,
          priority: PRIORITY_NORMAL,
          onAcknowledge: () => this.setVibrations(this.vibrations.filter(v => v.id !== id))
        })
      }
    }
  },

  methods: {
    saveConfirmed () {
      save(CONFIRMED_KEY, { awaySince: this.awaySince, keys: this.confirmed })
    },
    setVibrations (vibrations) {
      this.vibrations = vibrations
      save(VIBRATIONS_KEY, vibrations)
    },
    onChange (contact, path, value, previous) {
      if (path === VIBRATION_PATH && isWatchedContact(contact) && vibrationStarted(previous, value)) {
        this.setVibrations(addVibration(this.vibrations, {
          id: contact.id,
          name: contactName(contact.name),
          time: Date.now()
        }))
      }
    },
    async pollAway () {
      try {
        const plan = await plansService.getById(AWAY_PLAN_ID)
        if (!this.destroyed && plan) {
          this.setAway(plan.enabled === true, plan.editedOn)
        }
      } catch (e) {
        // Keep the last known state: a failed request does not end being away.
      }
      if (!this.destroyed) {
        this.timer = setTimeout(() => this.pollAway(), AWAY_POLL_MS)
      }
    },
    setAway (away, since) {
      if (away && (!this.away || since !== this.awaySince)) {
        const stored = load(CONFIRMED_KEY, {})
        this.awaySince = since
        this.confirmed = stored.awaySince === since && Array.isArray(stored.keys) ? stored.keys : []
        this.live.reload()
      }
      this.away = away
    }
  },

  created () {
    // Bookkeeping that nothing renders, so it is not reactive.
    this.destroyed = false
    this.timer = null
    this.live = new LiveApplianceList({
      type: 'CONTACT_SENSOR',
      paths: ['closures[0].open', 'closures[0].tilt', VIBRATION_PATH],
      // A vibration may be over in a moment; 0 keeps the server from merging it away.
      minInterval: 0,
      onList: contacts => {
        this.contacts = contacts
        this.contactsLoaded = true
      },
      onChange: (...args) => this.onChange(...args)
    })
    const stored = load(VIBRATIONS_KEY, [])
    this.vibrations = Array.isArray(stored) ? stored : []
  },

  mounted () {
    this.live.start()
    this.pollAway()
  },

  beforeDestroy () {
    this.destroyed = true
    clearTimeout(this.timer)
    this.live.stop()
    clearMessage(AWAY_MESSAGE_ID)
    for (const { id } of this.vibrations) {
      clearMessage(`vibration:${id}`)
    }
  },

  // Renderless: an empty placeholder, the messages are drawn by KioskInfoBar.
  render (h) {
    return h()
  }
}
</script>
