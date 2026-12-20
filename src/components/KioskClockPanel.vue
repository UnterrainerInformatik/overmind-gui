<template>
  <KioskPanel borderColor="var(--c-surface-3)" bgColor="var(--c-surface-1)">
    <template v-slot:title>
      <v-row>
        <v-col class="ma-0 pa-0 text-center text-button kiosk-clock-day">
          {{ dateUtils.dateToDateLong(date, $i18n.locale).split(',')[0] }}<br />
        </v-col>
      </v-row>
    </template>
    <template>
      <v-row class="ma-0 mb-2 pa-0">
        <v-col class="ma-0 mt-2 pa-0 text-h5 text-center kiosk-clock-time">
          {{ dateUtils.dateToTime(date, $i18n.locale) }}
        </v-col>
      </v-row>
      <v-row class="ma-0 pa-0" fill-height>
        <v-col class="ma-0 mt-3 pa-0 kiosk-clock-date text-center">
          {{ dateUtils.dateToDatePadded(date, $i18n.locale).split('.')[0] }}.{{ dateUtils.dateToDatePadded(date, $i18n.locale).split('.')[1] }}<br />
        </v-col>
      </v-row>
    </template>
  </KioskPanel>
</template>

<style lang="scss">
@import 'index.scss';
</style>

<script lang="js">
import KioskPanel from '@/components/KioskPanel.vue'
import { singleton as dateUtils } from '@/utils/dateUtils'

export default {
  name: 'KioskClockPanel',

  props: {
  },

  components: {
    KioskPanel
  },

  data: () => ({
    interval: null,
    dateUtils,
    date: new Date()
  }),

  computed: {
  },

  watch: {
  },

  methods: {
    update () {
      this.date = new Date()
    }
  },

  mounted () {
    this.interval = setInterval(() => this.update(), 1000)
  },

  beforeDestroy () {
    if (this.interval) {
      clearInterval(this.interval)
    }
  }
}
</script>

<style lang="scss">
@import 'index.scss';

// The clock is sized to its tile: the one named exception of the type scale
// (design-tokens-and-readability, D4).
.kiosk-clock-day {
  font-weight: bold;
  font-size: 18px !important; // tokens-allow
}

.kiosk-clock-time {
  font-size: 26px !important; // tokens-allow
}

.kiosk-clock-date {
  font-size: 18px; // tokens-allow
  line-height: 20px;
}
</style>
