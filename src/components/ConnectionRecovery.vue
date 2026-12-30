<template>
  <div>
    <v-snackbar
      v-model="renewedVisible"
      top
      color="info"
      timeout="5000"
      class="connection-recovery-renewed"
    >
      <v-icon color="var(--c-text-on-fill)" class="mr-2">sync</v-icon>
      {{ $t('message.recovery.renewed') }}
    </v-snackbar>

    <div
      v-if="hint"
      class="connection-recovery-hint"
      role="alert"
    >
      <v-icon color="var(--c-text-on-fill)" class="mr-3">cloud_off</v-icon>
      <span class="connection-recovery-hint-text">{{ $t('message.recovery.unreachable') }}</span>
      <v-btn
        color="var(--c-text-on-fill)"
        light
        class="ml-4 connection-recovery-reload"
        @click="reload"
      >
        <v-icon left>refresh</v-icon>
        {{ $t('message.recovery.reload') }}
      </v-btn>
    </div>
  </div>
</template>

<script lang="js">
import { mapGetters } from 'vuex'
import { singleton as recovery } from '@/utils/connectionRecovery'

/**
 * What the connection recovery puts on screen (openspec change
 * `recover-unresponsive-page`), mounted once in App.vue so it shows on every
 * page, kiosk or not: a short note after the REST client was restarted
 * successfully, and a persistent hint with a reload button when the page got
 * stuck again shortly after it reloaded itself. The hint goes away when a REST
 * call succeeds again.
 */
export default {
  name: 'ConnectionRecovery',

  computed: {
    renewedVisible: {
      get () {
        return this.renewed
      },
      set (value) {
        this.$store.commit('gui/recovery/renewed', value)
      }
    },
    ...mapGetters('gui/recovery', {
      renewed: 'renewed',
      hint: 'hint'
    })
  },

  methods: {
    reload () {
      recovery.reloadByHand()
    }
  }
}
</script>

<style lang="scss" scoped>
.connection-recovery-hint {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  z-index: var(--z-notice);
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 64px;
  padding: 8px 16px;
  background-color: var(--c-error);
  color: white;
  box-shadow: var(--shadow-2);
}

.connection-recovery-hint-text {
  font-size: var(--fs-20);
  font-weight: 500;
}
</style>
