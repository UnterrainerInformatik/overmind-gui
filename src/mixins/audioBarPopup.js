/**
 * For the popups of the audio bar - queue, radio, audiobooks (openspec change
 * `refine-kiosk-audio-and-chrome`, D4). The popup ends above the bar
 * (`content-class="kiosk-audio-popup"`, styles/_kiosk.scss) and the bar stays
 * usable while it is open:
 *
 * - `stack` is emitted with the dialog's z-index when it opens, so the bar can
 *   stand between the dialog's overlay and the dialog (Vuetify counts its
 *   dialogs up, the number is not fixed). A dialog opened from the popup
 *   (the playlist editor) counts on from there and covers the bar again.
 * - A tap on the bar or in its volume menu does not count as a tap beside the
 *   popup, which would close it, and focus moving there is not pulled back
 *   into the popup. Everything else - Escape, the X, a tap on the overlay, the
 *   focus trap within the page - stays Vuetify's.
 *
 * The component puts `ref="dialog"` on its v-dialog and has a `value` prop.
 */
const BAR = '.kiosk-audio-player, .kiosk-audio-player-volume-content'

function onBar (target) {
  return !!target && typeof target.closest === 'function' && target.closest(BAR) !== null
}

export const audioBarPopup = {
  watch: {
    value (open) {
      if (open) {
        this.$nextTick(this.reportStack)
      }
    }
  },

  mounted () {
    const dialog = this.$refs.dialog
    if (!dialog) {
      return
    }
    // Own properties shadow Vuetify's methods; set before the content is first
    // rendered, so its click-outside directive takes the wrapped condition.
    const closeConditional = dialog.closeConditional
    dialog.closeConditional = e => !onBar(e && e.target) && closeConditional(e)
    const onFocusin = dialog.onFocusin
    dialog.onFocusin = e => {
      if (!onBar(e && e.target)) {
        onFocusin(e)
      }
    }
  },

  methods: {
    reportStack () {
      const dialog = this.$refs.dialog
      if (dialog && typeof dialog.activeZIndex === 'number') {
        this.$emit('stack', dialog.activeZIndex)
      }
    }
  }
}
