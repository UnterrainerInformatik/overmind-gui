<template>
  <v-system-bar
    app
    :height="32"
    :class="['kiosk-info-bar', 'kiosk-info-bar--' + severity, { 'kiosk-info-bar--pulse': pulse, 'kiosk-info-bar--tappable': tappable, 'kiosk-info-bar--centered': !scrolling }]"
    :role="severity === 'error' ? 'alert' : 'status'"
    @click="onTap"
  >
    <template v-if="message">
      <v-icon>{{ message.icon }}</v-icon>
      <div ref="box" class="kiosk-info-bar-text">
        <!-- The key restarts the scrolling from the beginning for a new text. -->
        <div :key="message.text" :class="{ 'kiosk-info-bar-track': scrolling }" :style="trackStyle">
          <span ref="text">{{ message.text }}</span>
          <span v-if="scrolling" aria-hidden="true">{{ message.text }}</span>
        </div>
      </div>
      <span v-if="waiting > 0" class="kiosk-info-bar-waiting" :aria-label="waiting + ' ' + $t('page.kiosk.infoBar.waiting')">+{{ waiting }}</span>
      <button
        v-if="message.onAcknowledge"
        type="button"
        class="kiosk-info-bar-confirm"
        :aria-label="$t('page.kiosk.infoBar.confirm')"
        @click.stop="confirm"
      >
        <v-icon>check</v-icon>
        <span class="kiosk-info-bar-confirm-label">{{ $t('page.kiosk.infoBar.confirm') }}</span>
      </button>
    </template>
    <span v-else class="kiosk-info-bar-clock">{{ clock }}</span>
  </v-system-bar>
</template>

<script lang="js">
import { acknowledge, currentMessage, waitingCount } from '@/utils/kioskInfoBar'

// About 15 characters per second at the bar's font size.
const SCROLL_PX_PER_S = 120
// Between the end of the text and its next start; also in the styles below.
const SCROLL_GAP_PX = 64

/**
 * The permanent top bar of the kiosk pages (openspec change `kiosk-info-bar`).
 * Shows the message `currentMessage()` picks from the registry in
 * `@/utils/kioskInfoBar`, or date and time while there is none. Knows
 * nothing about where messages come from: producers such as
 * `KioskFloodAlarm.vue` put them into the registry.
 *
 * A text that fits stands still and is centred together with its icon; a text
 * that does not fit runs through the bar: it is drawn twice and moved by
 * exactly one copy, so the loop has no jump.
 *
 * Always rendered in kiosk mode, so Vuetify's `application.bar` (and with it
 * `--kiosk-top-inset` in App.vue) is a constant 32 px and the page does not
 * move when a message comes or goes.
 */
export default {
  name: 'KioskInfoBar',

  data: () => ({
    /** Width of one copy of the text while it has to scroll, otherwise 0. */
    scrollWidth: 0,
    /** The idle bar's clock, moved on by an interval. */
    now: new Date()
  }),

  computed: {
    message () {
      return currentMessage()
    },
    waiting () {
      return waitingCount()
    },
    // e.g. "So 20.12. 09:35": short weekday, day and month, hours and minutes,
    // in the app's language (openspec change `kiosk-frame-and-navigation`)
    clock () {
      const locale = this.$i18n.locale === 'de' ? 'de-AT' : this.$i18n.locale
      let weekday
      let date
      let time
      try {
        weekday = new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(this.now).replace(/\.$/, '')
        date = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' }).format(this.now)
        time = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hour12: false }).format(this.now)
      } catch (e) {
        return ''
      }
      if (!date.endsWith('.') && /^\d+\.\d+$/.test(date)) {
        date += '.'
      }
      return `${weekday} ${date} ${time}`
    },
    severity () {
      return this.message ? this.message.severity : 'idle'
    },
    pulse () {
      return !!this.message && this.message.pulse
    },
    tappable () {
      return !!this.message && !!this.message.route
    },
    scrolling () {
      return this.scrollWidth > 0
    },
    trackStyle () {
      if (!this.scrolling) {
        return {}
      }
      const distance = this.scrollWidth + SCROLL_GAP_PX
      return {
        '--scroll-distance': `-${distance}px`,
        animationDuration: `${distance / SCROLL_PX_PER_S}s`
      }
    }
  },

  watch: {
    // Everything that changes the text's width or the room it has. Turning the
    // device is seen by the ResizeObserver.
    message () {
      this.$nextTick(() => this.observe())
    },
    waiting () {
      this.$nextTick(() => this.measure())
    }
  },

  methods: {
    onTap () {
      const route = this.message && this.message.route
      if (route && this.$route.path !== route) {
        this.$router.push(route).catch(() => {
          // a second tap while the first one is still navigating
        })
      }
    },
    confirm () {
      if (this.message) {
        acknowledge(this.message.id)
      }
    },
    observe () {
      if (this.resizeObserver) {
        this.resizeObserver.disconnect()
        if (this.$refs.box) {
          this.resizeObserver.observe(this.$refs.box)
        }
      }
      this.measure()
    },
    measure () {
      const { box, text } = this.$refs
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!box || !text || still) {
        this.scrollWidth = 0
        return
      }
      const width = Math.ceil(text.getBoundingClientRect().width)
      this.scrollWidth = width > Math.ceil(box.getBoundingClientRect().width) ? width : 0
    }
  },

  created () {
    this.resizeObserver = null
    this.clockInterval = null
  },

  mounted () {
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.measure())
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => this.measure())
    }
    this.observe()
    this.clockInterval = setInterval(() => {
      this.now = new Date()
    }, 5000)
  },

  beforeDestroy () {
    if (this.clockInterval) {
      clearInterval(this.clockInterval)
      this.clockInterval = null
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
      this.resizeObserver = null
    }
  }
}
</script>

<style lang="scss">
// Bar level (src/styles/tokens/_layers.scss). Dialogs and their overlay are
// laid out below the bar (styles/_kiosk.scss), so a dialog never covers it.
.v-application .kiosk-info-bar.v-system-bar {
  z-index: var(--z-bar);
  // The background runs under the device's safe areas, the content stays
  // clear of them (styles/tokens/_viewport.scss); the 32 px of content stay,
  // so the bar grows by the top inset, which App.vue adds to
  // --kiosk-top-inset. All insets are 0 on the kiosk tablets.
  height: calc(32px + var(--safe-top)) !important;
  padding: var(--safe-top) calc(12px + var(--safe-right)) 0 calc(12px + var(--safe-left));
  user-select: none;
  font-size: var(--fs-16);
  font-weight: 500;
  line-height: 1;
  display: flex;
  align-items: center;
  gap: 8px;

  .v-icon {
    font-size: var(--fs-20);
    margin: 0;
    color: inherit;
    flex: 0 0 auto;
  }
}

// The idle bar: date and time at the left end, in the secondary text colour.
.kiosk-info-bar-clock {
  font-variant-numeric: tabular-nums;
  color: var(--c-text-medium);
  white-space: nowrap;
}

// A text that fits: icon and text as one group in the middle of the room left
// of counter and confirm button. The text box shrinks to the text, so a text
// that grows too long still fills the room and is measured as not fitting.
.v-application .kiosk-info-bar--centered.v-system-bar {
  > .v-icon {
    margin-left: auto;
  }

  > .kiosk-info-bar-text {
    flex: 0 1 auto;
    margin-right: auto;
  }
}

.v-application .kiosk-info-bar--tappable.v-system-bar {
  cursor: pointer;
}

.kiosk-info-bar-text {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  // room for descenders, which the line height of 1 would cut off
  line-height: 1.4;

  > div {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  > .kiosk-info-bar-track {
    display: inline-flex;
    overflow: visible;
    // duration from the text's length (inline), standing still for the first second
    animation: kiosk-info-bar-scroll 10s linear 1s infinite;
    will-change: transform;

    > span {
      flex: 0 0 auto;
      margin-right: 64px;
    }
  }
}

@keyframes kiosk-info-bar-scroll {
  to { transform: translateX(var(--scroll-distance)); }
}

.kiosk-info-bar-waiting {
  flex: 0 0 auto;
  padding: 3px 8px;
  border-radius: var(--radius-m);
  background-color: var(--c-shade-1);
  font-size: var(--fs-14);
}

.kiosk-info-bar-confirm {
  flex: 0 0 auto;
  align-self: stretch;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 56px;
  margin-right: -12px;
  padding: 0 16px;
  background-color: var(--c-shade-2);
  color: inherit;
  font: inherit;
  cursor: pointer;

  &:active {
    background-color: var(--c-shade-3);
  }
}

@media (max-width: 599px) {
  .kiosk-info-bar-confirm-label {
    display: none;
  }
}
</style>
