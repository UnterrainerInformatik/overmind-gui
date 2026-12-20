<template>
  <v-card
    dense
    class="ma-2 mx-0 pa-0 flex-grow-1 flex-shrink-1 d-flex flex-column"
  >
    <v-toolbar dense color="var(--c-surface-3)">
      <v-menu right close-on-click>
        <template v-slot:activator="{ on, attrs }">
          <v-btn
            class="ma-0 pa-0 ml-n2 mr-3 warning"
            v-bind="attrs"
            v-on="on"
            fab
            small
            :aria-label="$t('control.switchModes')"
            ><v-icon>toggle_off</v-icon></v-btn
          >
        </template>
        <v-list
          :class="
            'accent lighten-1'
          "
        >
          <v-list-item dense class="pr-0" v-for="(mode, i) in item.modes" :key="i">
            <v-list-item-content hover>
              {{ mode.description }}
            </v-list-item-content>
            <v-list-item-action>
              <v-btn
                class="ma-0 pa-0 ml-n2 mr-3 warning"
                fab
                small
                :aria-label="mode.description"
                @click="triggerEvent(item.id, mode.sensorPath, mode.eventPath)"
              >
                <v-icon>touch_app</v-icon>
              </v-btn>
            </v-list-item-action>
          </v-list-item>
        </v-list>
      </v-menu>
      <div
        class="ma-1 pa-0 text-body-2 text-md-subtitle-1 text-lg-subtitle-1 text-xl-subtitle-1"
      >
        {{ item.name }}
      </div>
    </v-toolbar>
  </v-card>
</template>

<style lang="scss">
@import 'index.scss';
</style>

<script lang="js">
import { singleton as eventsService } from '@/utils/webservices/eventsService'

export default {
  name: 'SwitchPanel',

  props: {
    item: {},
    map: {}
  },

  data: () => ({
  }),

  computed: {
  },

  watch: {
  },

  methods: {
    async triggerEvent (id, sensorPath, eventPath) {
      console.log('triggerEvent')
      return eventsService.trigger(() => {
        return {
          applianceId: id,
          sensorPath: sensorPath,
          eventPath: eventPath
        }
      }).then(() => {
        this.$emit('reload', true)
      })
    }
  }

}
</script>
