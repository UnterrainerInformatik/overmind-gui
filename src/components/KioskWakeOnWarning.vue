<script lang="js">
import { kioskInfoState } from '@/utils/kioskInfoBar'
import { hold, release } from '@/utils/kioskDisplay'
import { wakeState } from '@/utils/kioskWake'

const holderId = seq => `message-${seq}`

/**
 * Lights up the wall panel when a yellow or red message appears in the info
 * bar (openspec change `kiosk-wake-on-warning`), mounted once in App.vue and
 * renderless. It watches all messages, not only the one shown, so no producer
 * has to care about the display.
 */
export default {
  name: 'KioskWakeOnWarning',

  data: () => ({
    info: kioskInfoState
  }),

  watch: {
    'info.messages': {
      deep: true,
      immediate: true,
      handler () {
        this.update()
      }
    }
  },

  methods: {
    update () {
      const now = Date.now()
      const { since, holding, nextExpiry } = wakeState(Object.values(this.info.messages), this.since, now)
      this.since = since
      // New holds first, so the display is held without a gap.
      holding.filter(seq => !this.holding.includes(seq)).forEach(seq => hold(holderId(seq)))
      this.holding.filter(seq => !holding.includes(seq)).forEach(seq => release(holderId(seq)))
      this.holding = holding
      clearTimeout(this.expiryTimer)
      this.expiryTimer = nextExpiry === null ? null : setTimeout(() => this.update(), nextExpiry - now)
    }
  },

  // Before `created`: the immediate watcher already needs these. Nothing
  // renders them, so they are not reactive.
  beforeCreate () {
    this.since = {}
    this.holding = []
    this.expiryTimer = null
  },

  beforeDestroy () {
    clearTimeout(this.expiryTimer)
    this.holding.forEach(seq => release(holderId(seq)))
    this.holding = []
  },

  render (h) {
    return h()
  }
}
</script>
