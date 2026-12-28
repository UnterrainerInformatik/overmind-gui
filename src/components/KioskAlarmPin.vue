<template>
  <v-dialog
    ref="dialog"
    :value="open"
    content-class="kiosk-alarm-pin"
    :fullscreen="$vuetify.breakpoint.xsOnly"
    @input="onInput"
  >
    <v-card
      v-if="mode"
      class="kiosk-alarm-pin-card"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kiosk-alarm-pin-title"
    >
      <KioskDialogHead
        class="kiosk-alarm-pin-head"
        close-class="kiosk-alarm-pin-close"
        :title="$t(unlocking ? 'page.kiosk.alarmPin.titleUnlock' : 'page.kiosk.alarmPin.title')"
        title-id="kiosk-alarm-pin-title"
        @close="close"
      ></KioskDialogHead>

      <!-- Three wrong PINs: nothing to type, and no word on how to go on (design D6). -->
      <div v-if="view === 'locked'" class="kiosk-alarm-pin-locked" role="status">
        <span class="kiosk-alarm-pin-locked-sign"><v-icon>lock</v-icon></span>
        <strong>{{ $t('page.kiosk.alarmPin.locked') }}</strong>
        <p>{{ $t('page.kiosk.alarmPin.lockedText') }}</p>
      </div>

      <div v-else class="kiosk-alarm-pin-body">
        <div class="kiosk-alarm-pin-side">
          <div class="kiosk-alarm-pin-context">
            <v-icon>{{ unlocking ? 'lock' : 'shield' }}</v-icon>
            <span>
              <strong>{{ $t(unlocking ? 'page.kiosk.alarmPin.locked' : 'page.kiosk.alarmPin.armed') }}</strong>
              <span>{{ contextText }}</span>
            </span>
          </div>

          <!-- Dots only: the digits themselves are never part of the page. -->
          <div
            class="kiosk-alarm-pin-field"
            :class="{ 'kiosk-alarm-pin-field--wrong': view === 'wrong', 'kiosk-alarm-pin-field--busy': view === 'busy' }"
            role="img"
            :aria-label="countText"
          >
            <span v-if="count === 0" class="kiosk-alarm-pin-placeholder">{{ $t('page.kiosk.alarmPin.placeholder') }}</span>
            <span v-else class="kiosk-alarm-pin-dots"><i v-for="n in count" :key="n"></i></span>
          </div>
          <span class="d-sr-only" aria-live="polite">{{ countText }}</span>

          <div
            class="kiosk-alarm-pin-note"
            :class="`kiosk-alarm-pin-note--${view}`"
            role="status"
            aria-live="assertive"
            aria-atomic="true"
          >
            <v-icon :class="{ 'kiosk-alarm-pin-spin': view === 'busy' }">{{ note.icon }}</v-icon>
            <span>
              <strong v-if="note.title">{{ note.title }}</strong>
              <span v-for="line in note.lines" :key="line" class="kiosk-alarm-pin-note-line">{{ line }}</span>
              <span v-if="note.attempts" class="kiosk-alarm-pin-note-line kiosk-alarm-pin-note-attempts">{{ note.attempts }}</span>
            </span>
          </div>
        </div>

        <div class="kiosk-alarm-pin-keys" :class="{ 'kiosk-alarm-pin-keys--busy': view === 'busy' }">
          <button
            v-for="digit in digits"
            :key="digit"
            type="button"
            class="kiosk-alarm-pin-key"
            :style="digit === '0' ? { gridColumn: 2, gridRow: 4 } : null"
            :aria-disabled="String(view === 'busy')"
            @click="type(digit)"
          >{{ digit }}</button>
          <button
            type="button"
            class="kiosk-alarm-pin-key kiosk-alarm-pin-key--fn"
            :class="{ 'kiosk-alarm-pin-key--off': count === 0 }"
            :style="{ gridColumn: 1, gridRow: 4 }"
            :aria-disabled="String(view === 'busy' || count === 0)"
            @click="erase"
          >
            <v-icon>backspace</v-icon>
            {{ $t('page.kiosk.alarmPin.delete') }}
          </button>
          <button
            type="button"
            class="kiosk-alarm-pin-key kiosk-alarm-pin-key--ok"
            :class="{ 'kiosk-alarm-pin-key--off': count === 0 }"
            :style="{ gridColumn: 3, gridRow: 4 }"
            :aria-disabled="String(view === 'busy' || count === 0)"
            @click="submit"
          >
            <template v-if="view === 'busy'">
              <v-icon class="kiosk-alarm-pin-spin">sync</v-icon>
              <span class="kiosk-alarm-pin-key-small">{{ $t('page.kiosk.alarmPin.checkingKey') }}</span>
            </template>
            <template v-else>{{ $t('page.kiosk.alarmPin.ok') }}</template>
          </button>
        </div>
      </div>
    </v-card>
  </v-dialog>
</template>

<script lang="js">
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import { alarmPinStore, attemptsShown, clearNotice, closePad, openPad, opensItself, pinDone, pinView, submitPin } from '@/utils/alarmPin'
import { acquire, release, disarm, unlock, intrusionAlarmStore } from '@/utils/intrusionAlarmState'
import { isWallPanel, onScreensaverStart } from '@/utils/kioskDisplay'
import { setMessage, clearMessage, PRIORITY_PIN } from '@/utils/kioskInfoBar'
import { token } from '@/utils/tokens'

const MAX_DIGITS = 16
const IDLE_MS = 30000
const MESSAGE_ID = 'alarm-pin'
const MESSAGE_MS = 8000

// What the info bar says after an unlock attempt. A failed check is red as
// well: the bar ranks severity first, so a yellow one would wait behind the
// alarm message.
const UNLOCK_MESSAGES = {
  ok: { severity: 'success', icon: 'lock_open', key: 'unlockOk' },
  notLocked: { severity: 'info', icon: 'lock_open', key: 'unlockNotLocked' },
  wrong: { severity: 'error', icon: 'lock', key: 'unlockWrong' },
  failed: { severity: 'error', icon: 'cloud_off', key: 'unlockFailed' }
}

/**
 * The number pad of the intrusion alarm (openspec change
 * `kiosk-intrusion-alarm-vacation-and-pin`, D3 to D6, D8), mounted once in
 * App.vue. When it opens and closes and what it shows is decided in
 * `utils/alarmPin.ts`; this component draws it, takes the keys and keeps the
 * typed digits. They stay in `this.typed`, which is not reactive and never
 * rendered: the page shows their number only. Not part of the address, so no
 * link, reload or "back" opens it.
 */
export default {
  name: 'KioskAlarmPin',

  components: { KioskDialogHead },

  data: () => ({
    digits: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    // how many digits are typed; the digits are in `this.typed`
    count: 0,
    opener: null
  }),

  computed: {
    mode () {
      return alarmPinStore.mode
    },
    open () {
      return alarmPinStore.mode !== null
    },
    unlocking () {
      return alarmPinStore.mode === 'unlock'
    },
    alarmState () {
      return intrusionAlarmStore.state
    },
    view () {
      return pinView(alarmPinStore, intrusionAlarmStore.state)
    },
    attempts () {
      return attemptsShown(alarmPinStore.mode, intrusionAlarmStore.state)
    },
    // Named whenever one was used: another panel may have used it.
    attemptsText () {
      if (this.attempts === null || this.attempts < 1) {
        return ''
      }
      return this.attempts === 1
        ? this.$t('page.kiosk.alarmPin.attemptsLast')
        : this.$t('page.kiosk.alarmPin.attempts', { n: this.attempts })
    },
    contextText () {
      if (this.unlocking) {
        return this.$t('page.kiosk.alarmPin.unlockText')
      }
      const state = intrusionAlarmStore.state
      return this.$t(state !== null && state.vacation ? 'page.kiosk.alarmPin.modeVacation' : 'page.kiosk.alarmPin.modeAway')
    },
    countText () {
      if (this.count === 0) {
        return this.$t('page.kiosk.alarmPin.digitsNone')
      }
      return this.count === 1
        ? this.$t('page.kiosk.alarmPin.digitsOne')
        : this.$t('page.kiosk.alarmPin.digits', { n: this.count })
    },
    note () {
      const t = key => this.$t('page.kiosk.alarmPin.' + key)
      if (this.view === 'busy') {
        return { icon: 'sync', title: t('checking'), lines: [], attempts: '' }
      }
      if (this.view === 'wrong') {
        return { icon: 'error', title: t('wrong'), lines: [], attempts: this.attemptsText }
      }
      if (this.view === 'failed') {
        return { icon: 'cloud_off', title: t('failed'), lines: [t('failedText')], attempts: this.attemptsText }
      }
      return { icon: 'dialpad', title: '', lines: this.unlocking ? [t('hint'), t('hintUnlock')] : [t('hint')], attempts: this.attemptsText }
    }
  },

  watch: {
    // D4 and D5: opens by itself, and closes as soon as a state makes it pointless.
    alarmState: {
      immediate: true,
      handler (after, before) {
        if (opensItself(before || null, after, isWallPanel())) {
          openPad('disarm')
        }
        if (pinDone(alarmPinStore.mode, after)) {
          closePad()
        }
      }
    },
    mode: {
      immediate: true,
      handler (mode, before) {
        this.clearDigits()
        if (mode !== null && !before) {
          // a tap on the menu entry leaves the focus on nothing
          this.opener = mode === 'unlock' ? document.querySelector('.kiosk-settings-menu-item--unlock') : document.activeElement
          document.addEventListener('keydown', this.onKey, true)
        } else if (mode === null && before) {
          document.removeEventListener('keydown', this.onKey, true)
          this.restoreFocus()
        }
      }
    }
  },

  methods: {
    onInput (value) {
      if (!value) {
        this.close()
      }
    },
    close () {
      closePad()
    },

    clearDigits () {
      this.typed = ''
      this.count = 0
      clearTimeout(this.idleTimer)
      this.idleTimer = null
    },
    // A half typed PIN does not wait for whoever comes next.
    restartIdle () {
      clearTimeout(this.idleTimer)
      this.idleTimer = this.typed === '' ? null : setTimeout(() => this.clearDigits(), IDLE_MS)
    },
    // Whether a key takes effect; the first one after a result takes that away.
    takesKeys () {
      if (this.view === 'busy' || this.view === 'locked') {
        return false
      }
      if (alarmPinStore.notice !== null) {
        clearNotice()
      }
      return true
    },
    type (digit) {
      if (!this.takesKeys() || this.typed.length >= MAX_DIGITS) {
        return
      }
      this.typed += digit
      this.count = this.typed.length
      this.restartIdle()
    },
    erase () {
      if (!this.takesKeys() || this.typed === '') {
        return
      }
      this.typed = this.typed.slice(0, -1)
      this.count = this.typed.length
      this.restartIdle()
    },
    // One confirmation, one request: the digits are taken away before it is
    // sent, and `submitPin` starts none while one runs. The dots stay until
    // the answer is there.
    async submit () {
      if (this.view === 'busy' || this.view === 'locked' || this.typed === '') {
        return
      }
      const pin = this.typed
      this.typed = ''
      clearTimeout(this.idleTimer)
      this.idleTimer = null
      const result = await submitPin(pin, { disarm, unlock })
      // Unless somebody typed in a pad opened anew meanwhile.
      if (this.typed === '') {
        this.count = 0
      }
      if (result !== null) {
        this.tell(result)
      }
    },

    // Digits (also of the number block), Backspace, Enter. Escape is the dialog's.
    onKey (event) {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return
      }
      const target = event.target
      const onClose = !!target && !!target.closest && !!target.closest('.kiosk-alarm-pin-close')
      if (event.key === 'Enter') {
        // The X keeps its Enter. Everywhere else the key is OK, and a focused
        // key button must not click on top of that.
        if (onClose) {
          return
        }
        event.preventDefault()
        if (!event.repeat) {
          this.submit()
        }
      } else if (event.key === 'Backspace') {
        event.preventDefault()
        this.erase()
      } else if (/^[0-9]$/.test(event.key)) {
        event.preventDefault()
        if (!event.repeat) {
          this.type(event.key)
        }
      }
    },

    // The result of an unlock attempt: the pad is closed, the info bar says it (D6).
    tell (result) {
      const message = UNLOCK_MESSAGES[result]
      if (!message) {
        return
      }
      setMessage(MESSAGE_ID, {
        severity: message.severity,
        pulse: false,
        icon: message.icon,
        text: this.$t('page.kiosk.alarmPin.' + message.key),
        priority: PRIORITY_PIN
      })
      clearTimeout(this.messageTimer)
      this.messageTimer = setTimeout(() => clearMessage(MESSAGE_ID), MESSAGE_MS)
    },

    // As KioskPopupHost: back to where it came from, or to the settings button
    // when that was the menu entry. A pad that opened by itself moves nothing.
    restoreFocus () {
      const opener = this.opener
      this.opener = null
      setTimeout(() => {
        const active = document.activeElement
        const lost = !active || active === document.body || !document.contains(active) ||
          (active.closest && active.closest('.v-dialog__content'))
        if (!lost || !opener || opener === document.body) {
          return
        }
        const visible = el => !!el && document.contains(el) && el.getClientRects().length > 0
        const target = visible(opener)
          ? opener
          : Array.from(document.querySelectorAll('.kiosk-settings-btn')).find(visible)
        if (target && target.focus) {
          target.focus()
        }
      }, 350)
    },

    // The screensaver of a wall panel starts: nothing typed stays, and the pad
    // is there when the panel is woken (D4), "Gesperrt" included.
    onScreensaver () {
      this.clearDigits()
      clearNotice()
      const state = intrusionAlarmStore.state
      if (state !== null && state.pinRequired) {
        openPad('disarm')
      }
    }
  },

  // Before `created`: the immediate watchers already use them.
  beforeCreate () {
    this.typed = ''
    this.idleTimer = null
    this.messageTimer = null
    this.endScreensaver = null
  },

  mounted () {
    // Above every other popup and an open menu, below the alarm frame: Vuetify
    // stacks its dialogs from this level on (styles/tokens/_layers.scss).
    const level = Number(token('--z-dialog'))
    if (level && this.$refs.dialog) {
      this.$refs.dialog.stackMinZIndex = level
    }
    // Ref-counted: shares the SSE listener and poll with the other alarm parts.
    acquire()
    this.endScreensaver = onScreensaverStart(() => this.onScreensaver())
  },

  beforeDestroy () {
    document.removeEventListener('keydown', this.onKey, true)
    this.clearDigits()
    clearTimeout(this.messageTimer)
    clearMessage(MESSAGE_ID)
    if (this.endScreensaver) {
      this.endScreensaver()
    }
    release()
  }
}
</script>

<style lang="scss">
// D8: 960 x 536 px below the info bar and no larger on a big screen; the
// dialog layer starts below the info bar (styles/_kiosk.scss). 32 px to the
// sides at 1024 px, so the wide alarm frame stays visible around it.
.v-application .v-dialog.kiosk-alarm-pin:not(.v-dialog--fullscreen),
.v-dialog.kiosk-alarm-pin:not(.v-dialog--fullscreen) {
  width: min(960px, calc(100vw - 64px));
  max-width: none;
  height: min(536px, calc(100% - 32px));
  max-height: none;
  margin: 16px;
  overflow: hidden;
}

.kiosk-alarm-pin .kiosk-alarm-pin-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.kiosk-alarm-pin .kiosk-alarm-pin-head {
  flex: 0 0 auto;
  border-bottom: 1px solid var(--c-divider);
}

.kiosk-alarm-pin-body {
  flex: 1 1 auto;
  display: grid;
  grid-template-columns: minmax(0, 336px) minmax(0, 1fr);
  min-height: 0;
}

.kiosk-alarm-pin-side {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--sp-4);
  min-width: 0;
  padding: var(--sp-5);
  border-right: 1px solid var(--c-divider);
}

.kiosk-alarm-pin-context {
  display: flex;
  align-items: center;
  gap: var(--sp-3);

  .v-icon.v-icon {
    flex: none;
    font-size: var(--fs-28);
    color: var(--c-text-high);
  }

  strong {
    display: block;
    font-size: var(--fs-20);
    font-weight: 500;
    line-height: 24px;
    color: var(--c-text-high);
  }

  span > span {
    display: block;
    font-size: var(--fs-14);
    line-height: 18px;
    color: var(--c-text-medium);
  }
}

.kiosk-alarm-pin-field {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 72px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-s);
  background-color: var(--c-bg);
}

.kiosk-alarm-pin-field--wrong {
  border-color: var(--c-error-text);
}

.kiosk-alarm-pin-placeholder {
  font-size: var(--fs-16);
  color: var(--c-text-disabled);
}

// Eight dots a line, two lines for the 16 digits a PIN may have.
.kiosk-alarm-pin-dots {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 10px;
  width: 214px;

  i {
    width: 18px;
    height: 18px;
    border-radius: var(--radius-full);
    background-color: var(--c-text-on-fill);
  }
}

.kiosk-alarm-pin-field--busy .kiosk-alarm-pin-dots i {
  background-color: var(--c-text-disabled);
}

.kiosk-alarm-pin-note {
  flex: none;
  display: flex;
  align-items: flex-start;
  gap: var(--sp-3);
  min-height: 64px;
  font-size: var(--fs-16);
  line-height: 20px;
  color: var(--c-text-medium);

  // doubled: Vuetify's theme colour of an icon has the same weight
  .v-icon.v-icon {
    flex: none;
    font-size: var(--fs-28);
    color: inherit;
  }

  strong {
    display: block;
    font-size: var(--fs-20);
    font-weight: 500;
    line-height: 28px;
    color: var(--c-text-high);
  }
}

.kiosk-alarm-pin-note-line {
  display: block;
}

// What is left before the alarm stands out below a hint or a failed check.
.kiosk-alarm-pin-note .kiosk-alarm-pin-note-line + .kiosk-alarm-pin-note-attempts {
  margin-top: var(--sp-1);
  color: var(--c-text-high);
  font-weight: 500;
}

.kiosk-alarm-pin-note--wrong {
  &,
  strong {
    color: var(--c-error-text);
  }

  .kiosk-alarm-pin-note-line {
    color: var(--c-text-high);
  }
}

.kiosk-alarm-pin-note--failed {
  .v-icon.v-icon,
  strong {
    color: var(--c-warning-text);
  }

  .kiosk-alarm-pin-note-line {
    color: var(--c-text-high);
  }
}

.kiosk-alarm-pin-keys {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-rows: repeat(4, minmax(0, 1fr));
  gap: var(--sp-2);
  min-height: 0;
  padding: var(--sp-4);
}

// 48 px digits: the second exception of the type scale (D8, scripts/check-tokens.js).
// Under `.kiosk-alarm-pin-keys`, so the colours win over the reset of `button`.
.kiosk-alarm-pin-keys .kiosk-alarm-pin-key {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  min-height: 44px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-m);
  background-color: var(--c-surface-2);
  color: var(--c-text-on-fill);
  font-size: var(--fs-48);
  font-weight: 500;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  user-select: none;
  touch-action: manipulation;

  .v-icon.v-icon {
    font-size: var(--fs-28);
    color: inherit;
  }

  &:active {
    background-color: var(--c-surface-3);
  }

  &.kiosk-alarm-pin-key--fn {
    background-color: var(--c-surface-1);
    color: var(--c-text-high);
    font-size: var(--fs-14);
    font-weight: 400;
  }

  &.kiosk-alarm-pin-key--ok {
    border-color: var(--c-selected);
    background-color: var(--c-selected);
    font-size: var(--fs-28);

    &:active {
      filter: brightness(1.2);
    }
  }

  .kiosk-alarm-pin-key-small {
    font-size: var(--fs-14);
    font-weight: 400;
  }
}

// Nothing to delete or to send yet, or a request runs: pale, and a tap does nothing.
.kiosk-alarm-pin-keys .kiosk-alarm-pin-key.kiosk-alarm-pin-key--off,
.kiosk-alarm-pin-keys.kiosk-alarm-pin-keys--busy .kiosk-alarm-pin-key {
  border-color: var(--c-divider);
  background-color: var(--c-surface-1);
  color: var(--c-text-disabled);
  cursor: default;

  &:active {
    filter: none;
  }
}

.kiosk-alarm-pin-keys.kiosk-alarm-pin-keys--busy .kiosk-alarm-pin-key.kiosk-alarm-pin-key--ok {
  border-color: var(--c-border);
  color: var(--c-text-high);
}

.kiosk-alarm-pin-locked {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--sp-3);
  padding: var(--sp-5);
  text-align: center;

  strong {
    font-size: var(--fs-28);
    font-weight: 500;
    line-height: 32px;
    color: var(--c-text-high);
  }

  p {
    margin: 0;
    max-width: 60ch;
    font-size: var(--fs-16);
    line-height: 20px;
    color: var(--c-text-high);
  }
}

.kiosk-alarm-pin-locked-sign {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 96px;
  border: 2px solid var(--c-error-text);
  border-radius: var(--radius-full);

  .v-icon.v-icon {
    font-size: var(--fs-48);
    color: var(--c-error-text);
  }
}

@keyframes kiosk-alarm-pin-spin {
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: no-preference) {
  .kiosk-alarm-pin-spin {
    animation: kiosk-alarm-pin-spin 1.2s linear infinite;
  }
}

// Below 600 px: the whole screen below the info bar, the keys at the bottom
// by the thumb. They give way first on a short screen, down to 52 px a row.
.v-dialog--fullscreen.kiosk-alarm-pin {
  .kiosk-alarm-pin-body {
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }

  .kiosk-alarm-pin-side {
    flex: 1 0 auto;
    gap: var(--sp-3);
    padding: var(--sp-4);
    border-right: 0;
  }

  .kiosk-alarm-pin-keys {
    flex: 0 1 440px;
    min-height: 264px;
  }
}
</style>
