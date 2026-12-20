<template>
  <div class="home">
    <v-container fluid class="ma-0 mt-3 pa-0 system-page">
      <SystemPanel :heading-level="2"></SystemPanel>
    </v-container>
  </div>
</template>

<script type="js">
import SystemPanel from '@/components/kiosk/SystemPanel.vue'

/**
 * The classic System page: the same content as the kiosk's System popup
 * (openspec change `kiosk-states-lists-and-popups`, capability
 * `kiosk-system-popup`).
 */
export default {
  name: 'System',

  components: {
    SystemPanel
  }
}
</script>

<style lang="scss">
@import 'index.scss';

.system-page {
  max-width: 720px;
}
</style>
