<template>
  <div class="home">
    <v-container fluid class="ma-0 pa-0 d-flex flex-wrap">
      <Floorplan
        planKind="movement"
        icon="vibration"
        :displayEnhancedDialog="true"
        :additionalAreas="areas"
        colorOn="rgba(120, 120, 0, 0.6)"
        colorOff="rgba(60, 60, 255, 0.4)"
        colorError="rgba(255, 0, 0, 0.3)"
        colorGrey="rgba(60, 60, 60, 0.6)"
        colorTransparent="rgba(0, 0, 0, 0)"
        :classFqnFilter="[
          'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyMotionAppliance',
          'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyFloodAppliance'
        ]"
      >
      </Floorplan>
    </v-container>
  </div>
</template>

<script type="js">
// @ is an alias to /src
import Floorplan from '@/components/floorplan/Floorplan.vue'

export default {
  name: 'kioskMovement',

  components: {
    Floorplan
  },

  data: () => ({
    areas: []
  }),

  watch: {
  },

  computed: {
  }
}
</script>

<style lang="scss">
@import 'index.scss';

.noFocus:focus::before {
  opacity: 0 !important;
}
</style>
