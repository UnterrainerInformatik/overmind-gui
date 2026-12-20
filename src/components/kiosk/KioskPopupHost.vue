<template>
  <v-dialog
    :value="open"
    content-class="kiosk-popup"
    :fullscreen="$vuetify.breakpoint.xsOnly"
    scrollable
    @input="onInput"
  >
    <v-card
      v-if="popup"
      :key="popup.name"
      class="kiosk-popup-card"
      :class="`kiosk-popup-card--${popup.name}`"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
    >
      <KioskDialogHead
        class="kiosk-popup-head"
        close-class="kiosk-popup-close"
        :title="$t(popup.titleKey)"
        :title-id="titleId"
        @close="close"
      ></KioskDialogHead>
      <div class="kiosk-popup-body" :class="`kiosk-popup-body--${popup.name}`">
        <component :is="content" :popup="true"></component>
      </div>
    </v-card>
  </v-dialog>
</template>

<script lang="js">
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import { closePopup, popupByName, popupOf } from '@/utils/kioskPopup'

// The content of each popup, loaded when it is opened first.
const CONTENT = {
  cameras: () => import('@/components/KioskCameras.vue'),
  migrations: () => import('@/components/KioskMigrations.vue'),
  persons: () => import('@/components/KioskPersonenVerwaltung.vue'),
  system: () => import('@/components/kiosk/SystemPanel.vue')
}

/**
 * The one popup of the kiosk frame (openspec change
 * `kiosk-states-lists-and-popups`, designs D4 and D5): reads `?popup=` of the
 * route and shows that side function over the page, below the info bar,
 * with the shared dialog head. X, Escape, a tap beside it and the device's
 * back function close it; focus goes back to where it came from, or to the
 * settings button when that was the menu entry.
 */
export default {
  name: 'KioskPopupHost',

  components: { KioskDialogHead },

  data: () => ({
    opener: null,
    wasOpen: false
  }),

  computed: {
    name () {
      return popupOf(this.$route)
    },
    popup () {
      return popupByName(this.name) || null
    },
    open () {
      return this.popup !== null
    },
    content () {
      return this.name ? CONTENT[this.name] : null
    },
    titleId () {
      return this.popup ? `kiosk-popup-title-${this.popup.name}` : null
    }
  },

  watch: {
    open: {
      immediate: true,
      handler (open) {
        if (open) {
          this.opener = document.activeElement
          this.wasOpen = true
          return
        }
        if (this.wasOpen) {
          this.wasOpen = false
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
      closePopup(this.$router)
    },
    restoreFocus () {
      const opener = this.opener
      this.opener = null
      // after Vuetify's own attempt and the closing transition; Vuetify's
      // attempt fails for a menu entry that is gone
      setTimeout(() => {
        const active = document.activeElement
        const lost = !active || active === document.body || !document.contains(active) ||
          (active.closest && active.closest('.v-dialog__content'))
        if (!lost) {
          return
        }
        // a menu entry stays in the document, hidden, after its menu closed
        const visible = el => !!el && el !== document.body && document.contains(el) && el.getClientRects().length > 0
        const target = visible(opener) ? opener : document.querySelector('.kiosk-settings-btn')
        if (target && target.focus) {
          target.focus()
        }
      }, 350)
    }
  }
}
</script>

<style lang="scss">
// D5: up to 960 px wide, from below the info bar to 16 px above the lower
// edge (the dialog layer starts below the info bar, see _kiosk.scss); full
// screen below the info bar under 600 px.
.v-application .v-dialog.kiosk-popup:not(.v-dialog--fullscreen),
.v-dialog.kiosk-popup:not(.v-dialog--fullscreen) {
  width: min(960px, calc(100vw - 32px));
  max-width: none;
  height: calc(100% - 32px);
  max-height: calc(100% - 32px);
  margin: 16px;
}

.kiosk-popup .kiosk-popup-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.kiosk-popup .kiosk-popup-head {
  flex: 0 0 auto;
  border-bottom: 1px solid var(--c-divider);
}

.kiosk-popup-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 12px 16px 16px;
}

// the migrations size their node lists from the body (design D5)
.kiosk-popup-body.kiosk-popup-body--migrations {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0;
}
</style>
