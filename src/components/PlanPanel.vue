<template>
  <v-card
    dense
    class="ma-2 mx-0 pa-0 flex-grow-1 flex-shrink-1 d-flex flex-column"
  >
    <v-toolbar dense :color="item.enabled ? 'var(--c-ok)' : 'var(--c-surface-3)'">
      <v-btn
        :class="
          'ma-0 pa-0 ml-n2 mr-3 success lighten-3'
        "
        fab
        small
        :aria-label="$t('control.togglePlan')"
        @click="togglePlan(item.id)"
        ><v-icon>power_settings_new</v-icon></v-btn
      >
      <div
        class="text-body-2 text-md-subtitle-1 text-lg-subtitle-1 text-xl-subtitle-1"
      >
        {{ item.name }} <span class="plan-panel-id">[{{ item.id }}]</span>
      </div>
      <v-spacer></v-spacer>

      <div class="mr-5 hidden-xs-only">
        {{ item.cronDefOn ? item.cronDefOn : '' }}
      </div>

      <div class="pa-0 ma-0 text-caption">
        <v-row align="center">
          <v-col class="ma-0 pa-2">
            <v-row class="ma-0 pa-0">
              <v-col
                class="ma-0 pa-0 text-subtitle-2"
                align="center"
                justify="center"
                >{{ $t('control.priority') }}</v-col
              >
            </v-row>
            <v-row class="ma-0 pa-0">
              <v-col class="ma-0 pa-0" align="center" justify="center">{{
                item.priority
              }}</v-col>
            </v-row>
          </v-col>
        </v-row>
      </div>
    </v-toolbar>
  </v-card>
</template>

<style lang="scss">
// the id next to the name: secondary text, 12 px (readable-display)
.plan-panel-id {
  font-size: var(--fs-12) !important;
}

@import 'index.scss';
</style>

<script lang="js">
import { singleton as plansService } from '@/utils/webservices/plansService'

export default {
  name: 'PlanPanel',

  props: {
    item: {},
    size: {},
    offset: {}
  },

  data: () => ({
  }),

  computed: {
  },

  watch: {
  },

  methods: {
    async togglePlan (id) {
      return plansService.execute(() => {
        return {
          applianceId: 20,
          actorPath: 'actor',
          commands: [
            {
              name: 'toggle',
              params: [
                [id]
              ]
            }
          ]
        }
      }).then(() => {
        this.$emit('reload', true, this.size, this.offset)
      })
    }
  }

}
</script>
