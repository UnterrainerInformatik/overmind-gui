<template>
  <!-- A date and time in the GUI language instead of the browser's
       `datetime-local` (openspec change `accessible-controls-and-locale`,
       design decision 8). Takes and emits the same `YYYY-MM-DDTHH:mm`. -->
  <div class="date-time-field control-filters">
    <v-text-field
      :value="shown"
      :label="label"
      readonly
      dense
      outlined
      hide-details="auto"
      prepend-inner-icon="event"
      class="date-time-field-input"
      @click.native="open"
      @keydown.enter.prevent="open"
      @keydown.space.prevent="open"
    >
      <template v-if="clearable && value" v-slot:append>
        <v-btn
          icon
          small
          class="date-time-field-clear"
          :aria-label="$t('control.clearNamed', { name: label })"
          @click.stop="$emit('input', '')"
        >
          <v-icon small>clear</v-icon>
        </v-btn>
      </template>
    </v-text-field>

    <v-dialog v-model="dialog" :max-width="stacked ? 360 : 720" scrollable>
      <v-card class="date-time-field-dialog">
        <KioskDialogHead :title="label || ''" @close="dialog = false"></KioskDialogHead>
        <v-card-text class="pa-0">
          <div class="date-time-field-pickers" :class="{ 'date-time-field-pickers--stacked': stacked }">
            <v-date-picker
              v-model="date"
              :locale="pickerLocale"
              first-day-of-week="1"
              no-title
              full-width
              class="date-time-field-date"
            ></v-date-picker>
            <v-time-picker
              v-model="time"
              format="24hr"
              no-title
              full-width
              class="date-time-field-time"
            ></v-time-picker>
          </div>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text class="date-time-field-cancel" @click="dialog = false">{{ $t('control.cancel') }}</v-btn>
          <v-btn text color="primary" class="date-time-field-apply" :disabled="!date || !time" @click="apply">
            {{ $t('control.apply') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script lang="js">
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import { formatValue, joinValue, splitValue, valueFromDate } from '@/utils/dateTimeField'

export default {
  name: 'DateTimeField',

  components: { KioskDialogHead },

  props: {
    /** `YYYY-MM-DDTHH:mm` in local time, or empty. */
    value: { type: String, default: '' },
    label: { type: String, default: '' },
    clearable: { type: Boolean, default: true }
  },

  data: () => ({
    dialog: false,
    date: null,
    time: null
  }),

  computed: {
    shown () {
      return formatValue(this.value, this.$i18n.locale)
    },
    pickerLocale () {
      return this.$i18n.locale === 'de' ? 'de-AT' : this.$i18n.locale
    },
    // Side by side on the tablet, one below the other on narrow screens.
    stacked () {
      return this.$vuetify.breakpoint.width < 680
    }
  },

  methods: {
    open () {
      const parts = splitValue(this.value) || splitValue(valueFromDate(new Date()))
      this.date = parts.date
      this.time = parts.time
      this.dialog = true
    },
    apply () {
      this.$emit('input', joinValue(this.date, this.time))
      this.dialog = false
    }
  }
}
</script>

<style lang="scss">
.date-time-field {
  width: 240px;
  max-width: 100%;
}

.date-time-field-input input {
  cursor: pointer;
}

.date-time-field-pickers {
  display: flex;
  align-items: flex-start;

  > * {
    flex: 1 1 0;
  }
}

.date-time-field-pickers--stacked {
  flex-direction: column;
  align-items: stretch;
}

// Day buttons are drawn 32 px; rows 44 px high and a hit area of 44x44 px
// around each, which the cells (at least 46 px wide in this dialog) keep
// apart.
.date-time-field-dialog {
  .v-date-picker-table {
    height: auto;
  }

  .v-date-picker-table--date td {
    height: 44px;
  }

  .v-date-picker-table--date .v-btn::after {
    content: '';
    display: block;
    position: absolute;
    top: calc(50% - 22px);
    bottom: calc(50% - 22px);
    left: calc(50% - 22px);
    right: calc(50% - 22px);
  }
}
</style>
