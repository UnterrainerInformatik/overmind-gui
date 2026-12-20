<template>
<v-card class="elevation-0 last-online" width="70" min-width="70" outlined>
  <v-card class="ma-0 text-center elevation-0 last-online-inner">
    <span class="text-caption text-no-wrap">{{
      dateUtils.isoToDatePadded(value, $i18n.locale)
    }}</span>
    <br />
    <span class="text-caption text-no-wrap">
      {{ dateUtils.isoToTime(value, $i18n.locale) }}</span
    >
  </v-card>
</v-card>
</template>

<style lang="scss">
@import 'index.scss';

// Last time reachable: a green edge, readable text (readable-display).
.v-card.last-online {
  border-color: var(--c-ok-text);
  background-color: var(--c-ok-text);
}

.v-card.last-online-inner {
  background-color: var(--c-surface-3);
  color: var(--c-text-high);
}
</style>

<script lang="js">
import { singleton as dateUtils } from '@/utils/dateUtils'

export default {
  name: 'LastTimeOnlineDisplay',

  props: {
    value: {}
  },

  data: () => ({
    dateUtils
  }),

  computed: {
  },

  watch: {
  },

  methods: {
  }

}
</script>
