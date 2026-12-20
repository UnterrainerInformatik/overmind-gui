<template>
  <KioskListRow
    plain
    class="plan-row"
    :class="{ 'plan-row--active': !!item.enabled }"
    :name="item.name"
    :caption="caption"
    :title="item.name"
  >
    <template v-slot:leading>
      <v-switch
        :input-value="!!item.enabled"
        class="plan-row-switch mt-0 pt-0"
        :aria-label="`${$t('control.togglePlan')}: ${item.name}`"
        color="var(--c-ok)"
        hide-details
        inset
        @change="togglePlan(item.id)"
      ></v-switch>
    </template>
    <span v-if="schedule.length" class="plan-row-schedule text-caption">
      <span v-for="part in schedule" :key="part.which" class="plan-row-schedule-part" :class="`plan-row-schedule-part--${part.which}`">
        {{ part.label }}
        <span :class="{ 'plan-row-cron': part.raw }">{{ part.text }}</span>
      </span>
    </span>
    <template v-slot:trailing>
      <span
        class="plan-row-rank"
        :title="$t('page.plans.rankHint', { priority: item.priority })"
        :aria-label="`${$t('page.plans.rank', { rank })}, ${$t('page.plans.rankHint', { priority: item.priority })}`"
      >{{ $t('page.plans.rank', { rank }) }}</span>
    </template>
  </KioskListRow>
</template>

<script lang="js">
import KioskListRow from '@/components/kiosk/KioskListRow.vue'
import { singleton as plansService } from '@/utils/webservices/plansService'
import { cronText } from '@/utils/cronText'

/**
 * One plan of the plans list (openspec change `kiosk-states-lists-and-popups`,
 * design D8): the switch, the name, number and state in words, the on and off
 * schedule as a sentence (as stored when it cannot be put into words) and the
 * rank, with the stored priority as its hint.
 */
export default {
  name: 'PlanPanel',

  components: { KioskListRow },

  props: {
    item: { type: Object, required: true },
    /** 1 for the highest stored priority of all plans; equal priorities share it */
    rank: { type: Number, default: null },
    size: {},
    offset: {}
  },

  computed: {
    caption () {
      const state = this.item.enabled ? this.$t('page.plans.active') : this.$t('page.plans.inactive')
      return `${this.$t('page.plans.number', { id: this.item.id })} · ${state}`
    },
    schedule () {
      const locale = this.$i18n.locale === 'de' ? 'de-AT' : this.$i18n.locale
      const t = (key, params) => this.$t(key, params)
      return [['on', this.item.cronDefOn], ['off', this.item.cronDefOff]]
        .filter(([, expression]) => typeof expression === 'string' && expression.trim() !== '')
        .map(([which, expression]) => {
          const sentence = cronText(expression, t, locale)
          return {
            which,
            label: this.$t(which === 'on' ? 'page.plans.scheduleOn' : 'page.plans.scheduleOff', { text: '' }).trim(),
            text: sentence.text,
            raw: sentence.raw
          }
        })
    }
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

<style lang="scss">
.kiosk-list-row.plan-row {
  height: auto;
  min-height: 64px;
  padding: 6px 8px;
}

.plan-row-switch.v-input--switch {
  margin-right: 4px;
}

.plan-row-schedule {
  display: flex;
  flex-wrap: wrap;
  gap: 0 12px;
  line-height: 16px !important;
  color: var(--c-text-medium);
}

.plan-row-cron {
  font-family: monospace;
  letter-spacing: 0;
}

.plan-row-rank {
  min-width: 64px;
  text-align: right;
  font-size: var(--fs-14);
  color: var(--c-text-medium);
}

.plan-row--active .kiosk-list-row-name {
  font-weight: 500;
}
</style>
