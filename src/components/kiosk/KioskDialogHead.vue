<template>
  <v-card-title class="kiosk-dialog-head">
    <v-btn
      v-if="back"
      icon
      class="kiosk-dialog-head-back"
      :aria-label="backLabel || $t('page.kiosk.frame.back')"
      :title="backLabel || $t('page.kiosk.frame.back')"
      @click="$emit('back')"
    >
      <v-icon>arrow_back</v-icon>
    </v-btn>
    <h2 :id="titleId" class="kiosk-dialog-head-title">{{ title }}</h2>
    <slot name="after-title"></slot>
    <v-spacer></v-spacer>
    <slot></slot>
    <v-btn
      v-if="closable"
      icon
      class="kiosk-dialog-head-close"
      :class="closeClass"
      :aria-label="$t('control.close')"
      @click="$emit('close')"
    >
      <v-icon>close</v-icon>
    </v-btn>
  </v-card-title>
</template>

<script lang="js">
/**
 * The head of every dialog (openspec change `kiosk-states-lists-and-popups`,
 * design D9; from the audio popups): an optional back button, the title as
 * the dialog's heading, a mark right after it (`after-title` slot, e.g. the
 * audio popups' target, change `refine-kiosk-audio-and-chrome`, D5), controls
 * of the dialog (default slot) and the X with
 * the accessible name "Schließen", 48 x 48 px. A confirmation passes
 * `closable: false` and keeps its two buttons instead.
 */
export default {
  name: 'KioskDialogHead',

  props: {
    title: { type: String, required: true },
    /** id of the heading, for the dialog's `aria-labelledby` */
    titleId: { type: String, default: null },
    back: { type: Boolean, default: false },
    backLabel: { type: String, default: null },
    closable: { type: Boolean, default: true },
    /** extra class of the X, for callers and checks that look for it */
    closeClass: { type: String, default: null }
  }
}
</script>

<style lang="scss">
.kiosk-dialog-head {
  flex-wrap: nowrap !important;
  min-width: 0;
}

.kiosk-dialog-head-title {
  flex: 0 1 auto;
  min-width: 0;
  font-size: inherit;
  font-weight: inherit;
  line-height: inherit;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

// 48 x 48 px to touch; the negative margins keep the head as high as with
// Vuetify's 36 px icon button, and the X, the back arrow and the title where
// they were.
.kiosk-dialog-head .v-btn.kiosk-dialog-head-close,
.kiosk-dialog-head .v-btn.kiosk-dialog-head-back {
  width: 48px;
  height: 48px;
  margin-top: -6px;
  margin-bottom: -6px;
}

.kiosk-dialog-head .v-btn.kiosk-dialog-head-close {
  margin-left: -6px;
  margin-right: -6px;
}

.kiosk-dialog-head .v-btn.kiosk-dialog-head-back {
  margin-left: -6px;
  margin-right: -2px;
}
</style>
