<template>
  <KioskPanel
    class="kiosk-power-panel"
    borderColor="var(--c-surface-3)"
    :renderTitle="false"
    bgColor="var(--c-surface-1)"
    pa="1"
    min-width="350"
    max-width="none"
    min-height="150px"
    :ripple="false"
  >
    <template>
      <!-- Sources above consumers (change `overview-status-row-and-plan-bar`,
           D3; capability `kiosk-energy-panel-layout`). Every cell is a button
           that flips the card to its appliances. Values stand on the cell's
           surface, never on a bar. -->
      <FlipCard ref="flipCard" class="kiosk-power-flip">
        <template slot="front">
          <div class="kiosk-power-front">
            <div class="kiosk-power-sources">
              <button
                v-for="cell in sourceCells"
                :key="cell.rowIndex + '-' + cell.appIndex"
                type="button"
                class="kiosk-power-cell kiosk-power-source"
                :aria-label="cellLabel(cell)"
                @click.stop="frontClicked(cell.rowIndex, cell.appIndex)"
              >
                <span class="kiosk-power-top" aria-hidden="true">
                  <v-icon v-for="(icon, g) in cell.icons" :key="g" class="kiosk-power-top-icon">{{ icon }}</v-icon>
                  <span class="kiosk-power-name">{{ cell.name ? $t(cell.name) : '' }}</span>
                  <span class="kiosk-power-word">{{ directionWord(cell) }}</span>
                  <span v-if="cell.isBattery" class="kiosk-power-soc-text kiosk-power-soc-text--top">{{ socText(cell) }}</span>
                </span>
                <span class="kiosk-power-value" aria-hidden="true">
                  <span>{{ cell.power }}</span>
                  <span v-if="cell.isBattery && socText(cell)" class="kiosk-power-soc-text">{{ socText(cell) }}</span>
                </span>
                <span
                  :class="['kiosk-power-bar', { 'kiosk-power-bar--line': cell.isBattery }]"
                  aria-hidden="true"
                >
                  <span
                    :class="['kiosk-power-fill', 'kiosk-power-fill--' + fillKind(cell), { 'kiosk-power-fill--reverse': barReverse(cell) }]"
                    :style="{ width: barPercent(cell) + '%' }"
                  ></span>
                </span>
                <span v-if="cell.isBattery" class="kiosk-power-segments" aria-hidden="true">
                  <span v-for="i in 6" :key="i" class="kiosk-power-segment">
                    <span
                      class="kiosk-power-segment-fill"
                      :style="{ width: segmentPercent(socPercent(cell), i) + '%', backgroundColor: segmentColor(socPercent(cell), i) }"
                    ></span>
                  </span>
                </span>
              </button>
            </div>
            <div class="kiosk-power-consumers">
              <button
                v-for="cell in consumerCells"
                :key="cell.rowIndex + '-' + cell.appIndex"
                type="button"
                :class="['kiosk-power-cell', 'kiosk-power-consumer', { 'kiosk-power-consumer--idle': isIdle(cell) }]"
                :aria-label="cellLabel(cell)"
                @click.stop="frontClicked(cell.rowIndex, cell.appIndex)"
              >
                <v-icon v-for="(icon, g) in cell.icons" :key="g" class="kiosk-power-consumer-icon" aria-hidden="true">{{ icon }}</v-icon>
                <span class="kiosk-power-consumer-value" aria-hidden="true">
                  <span>{{ powerParts(cell.power)[0] }}</span>
                  <span class="kiosk-power-unit">{{ powerParts(cell.power)[1] }}</span>
                </span>
                <span class="kiosk-power-bar kiosk-power-bar--thin" aria-hidden="true">
                  <span class="kiosk-power-fill kiosk-power-fill--use" :style="{ width: barPercent(cell) + '%' }"></span>
                </span>
              </button>
            </div>
          </div>
        </template>
        <template slot="back">
          <button type="button" class="kiosk-power-back" @click.stop="backClicked()">
            <span
              v-for="(app, i) in detailApps"
              :key="i"
              class="kiosk-power-detail small"
            >
              <span class="bold">{{ app.power }}</span>: {{ app.name }}
            </span>
          </button>
        </template>
      </FlipCard>
    </template>
  </KioskPanel>
</template>

<style lang="scss">
@import 'index.scss';
</style>

<script lang="js">
import KioskPanel from '@/components/KioskPanel.vue'
import FlipCard from '@/components/FlipCard.vue'
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'
import { singleton as overmindUtils } from '@/utils/overmindUtils'
import { singleton as jsUtils } from '@/utils/jsUtils'
import { SseClient } from '@/utils/sseClient'
import { powerBar, isDirectional } from '@/utils/powerBar'

function buildPerAppliance (appliances) {
  if (!appliances) {
    return []
  }
  return appliances.map(a => ({
    applianceId: a.id,
    paths: a.indexes
      ? a.indexes.map(i => `relays[${i}].power`)
      : (a.names ? a.names.slice() : [])
  })).filter(e => e.paths.length > 0)
}

export default {
  name: 'KioskPowerPanel',

  props: {
    data: { default: null }
  },

  components: {
    KioskPanel,
    FlipCard
  },

  data: () => ({
    jsUtils,
    overmindUtils,
    appliances: [],
    showDetailsOf: null,
    detailSub: null,
    nameById: new Map()
  }),

  computed: {
    // The cells by role (D3); without a role the first configured row is a
    // source, as before.
    cells () {
      return this.appliances.reduce((all, row) => all.concat(row), [])
    },
    sourceCells () {
      return this.cells.filter(c => c.role === 'source').slice(0, 3)
    },
    consumerCells () {
      const sources = this.sourceCells
      return this.cells.filter(c => !sources.includes(c))
    },
    detailApps () {
      if (!this.detailSub || !this.showDetailsOf) {
        return []
      }
      const cell = this.appliances[this.showDetailsOf.rowIndex][this.showDetailsOf.appIndex]
      const values = this.detailSub.values || {}
      const list = []
      for (const a of cell.d.appliances) {
        const entry = buildPerAppliance([a])[0]
        const paths = entry ? entry.paths : []
        let raw = 0
        for (const path of paths) {
          const v = values[`${a.id}:${path}`]
          if (v === undefined) {
            continue
          }
          const n = typeof v === 'number' ? v : Number.parseFloat(v)
          if (!isNaN(n)) {
            raw += n
          }
        }
        list.push({
          id: a.id,
          name: this.nameById.get(a.id) || String(a.id),
          powerRaw: raw,
          power: overmindUtils.formatPower(raw, true, this.$i18n.locale)
        })
      }
      list.sort((x, y) => {
        return x.powerRaw === y.powerRaw ? 0 : x.powerRaw < y.powerRaw ? 1 : -1
      })
      return list.filter(e => e.powerRaw > 1 || e.powerRaw < -1).slice(0, 12)
    }
  },

  watch: {
  },

  methods: {
    frontClicked (rowIndex, appIndex) {
      if (!this.$refs.flipCard.showBack) {
        this.showDetailsOf = {
          rowIndex,
          appIndex
        }
        this.openDetailTransport(rowIndex, appIndex)
      }
      this.$refs.flipCard.flip()
      // the front face becomes inert: the focus goes along to the back face
      this.$nextTick(() => this.focusIn('.kiosk-power-back'))
    },
    backClicked () {
      this.$refs.flipCard.flip()
      this.closeDetailTransport()
      // the focus goes back to the cell whose details were shown; the cell
      // buttons stand in the order sources, consumers
      const of = this.showDetailsOf
      if (of) {
        const index = this.sourceCells.concat(this.consumerCells)
          .findIndex(c => c.rowIndex === of.rowIndex && c.appIndex === of.appIndex)
        this.$nextTick(() => {
          const target = this.$el.querySelectorAll('.kiosk-power-cell')[index]
          if (target) {
            target.focus({ preventScroll: true })
          }
        })
      }
    },
    focusIn (selector) {
      const el = this.$el && this.$el.querySelector(selector)
      if (el) {
        el.focus({ preventScroll: true })
      }
    },
    // The direction word of a directional cell, from the same evaluation as
    // its bar (`powerBar`); none at 0 W, without samples and for PV.
    directionWord (cell) {
      return cell.directional && cell.bar.word ? this.$t(cell.bar.word) : ''
    },
    // The bar's fill: green when supplying (and for PV), orange when drawing.
    fillKind (cell) {
      if (!cell.directional) {
        return cell.role === 'source' ? 'supply' : 'use'
      }
      return cell.bar.direction === 'draw' ? 'draw' : 'supply'
    },
    barReverse (cell) {
      return cell.directional && cell.bar.reverse
    },
    barPercent (cell) {
      const p = cell.directional ? cell.bar.percent : cell.percent
      if (p == null || isNaN(p) || p <= 0) {
        return 0
      }
      return p > 100 ? 100 : p
    },
    // `1,24 kW` → [`1,24`, `kW`]: on narrow screens the unit goes below
    powerParts (power) {
      const i = power.lastIndexOf(' ')
      return i < 0 ? [power, ''] : [power.slice(0, i), power.slice(i + 1)]
    },
    isIdle (cell) {
      return !cell.sampleCount || !cell.value
    },
    // The state of charge, null without a reading.
    socPercent (cell) {
      return cell.batterySampleCount ? cell.batteryPercent : null
    },
    socText (cell) {
      const p = this.socPercent(cell)
      if (p == null) {
        return ''
      }
      return new Intl.NumberFormat(this.$i18n.locale, { style: 'percent', maximumFractionDigits: 0 }).format(Math.round(p) / 100)
    },
    cellLabel (cell) {
      const parts = [cell.name ? this.$t(cell.name) : '']
      const word = this.directionWord(cell)
      if (word) {
        parts.push(word)
      }
      parts.push(cell.power)
      if (cell.isBattery) {
        const soc = this.socText(cell)
        if (soc) {
          parts.push(this.$t('page.kiosk.energy.stateOfCharge', { percent: soc }))
        }
      }
      return parts.filter(p => p).join(', ')
    },
    initCells () {
      const grid = []
      for (let rowIndex = 0; rowIndex < this.data.length; rowIndex++) {
        const row = []
        for (let appIndex = 0; appIndex < this.data[rowIndex].length; appIndex++) {
          const d = this.data[rowIndex][appIndex]
          row.push({
            rowIndex,
            appIndex,
            d,
            role: d.role || (rowIndex === 0 ? 'source' : 'consumer'),
            name: d.name || null,
            value: 0,
            icons: d.icons,
            directional: isDirectional(d),
            bar: powerBar(null, 0, d),
            isBattery: d.batteryAppliances !== undefined && d.batteryAppliances !== null,
            power: overmindUtils.formatPower(0, false, this.$i18n.locale),
            percent: null,
            max: d.max,
            negativeMax: d.negativeMax,
            batteryMax: d.batteryMax,
            batteryPercent: 0,
            sampleCount: 0,
            batterySampleCount: 0,
            powerSub: null,
            batterySub: null,
            unwatchPower: null,
            unwatchBattery: null
          })
        }
        grid.push(row)
      }
      this.appliances = grid
    },
    uniqueIds () {
      const ids = new Set()
      for (const row of this.data) {
        for (const d of row) {
          if (d.appliances) {
            for (const a of d.appliances) {
              ids.add(a.id)
            }
          }
          if (d.batteryAppliances) {
            for (const a of d.batteryAppliances) {
              ids.add(a.id)
            }
          }
        }
      }
      return ids
    },
    async loadNames () {
      const ids = this.uniqueIds()
      const nameById = new Map()
      await jsUtils.resolveCollection(Array.from(ids), async (id) => {
        const a = await appliancesService.getById(id)
        nameById.set(id, a && a.name ? a.name : String(id))
        return a
      })
      this.nameById = nameById
    },
    onCellPowerUpdate (cell, payload) {
      if (!payload || !payload.aggregate) {
        return
      }
      const agg = payload.aggregate
      cell.sampleCount = agg.sampleCount
      const value = agg.sampleCount === 0 ? 0 : (agg.value == null ? 0 : agg.value)
      cell.value = value
      if (cell.directional) {
        cell.power = overmindUtils.formatPower(Math.abs(value), false, this.$i18n.locale)
        cell.bar = powerBar(value, agg.sampleCount, cell.d)
        return
      }
      cell.power = overmindUtils.formatPower(value, false, this.$i18n.locale)
      if (agg.sampleCount === 0) {
        cell.percent = null
      } else {
        const max = cell.d.max
        cell.percent = max ? (100 / max * value) : null
      }
    },
    onCellBatteryUpdate (cell, payload) {
      if (!payload || !payload.aggregate) {
        return
      }
      const agg = payload.aggregate
      cell.batterySampleCount = agg.sampleCount
      const value = agg.sampleCount === 0 ? 0 : (agg.value == null ? 0 : agg.value)
      const bp = cell.batteryMax ? (100 / cell.batteryMax * value) : 0
      cell.batteryPercent = bp < 0 ? 0 : bp > 100 ? 100 : bp
    },
    registerCellPower (cell) {
      const perAppliance = buildPerAppliance(cell.d.appliances)
      if (perAppliance.length === 0) {
        return
      }
      cell.powerSub = SseClient.getInstance().subscribe({
        minInterval: 3000,
        minValueDelta: 1.0,
        selection: { perAppliance },
        aggregate: { op: 'sum' }
      })
      cell.unwatchPower = this.$watch(
        () => cell.powerSub && cell.powerSub.aggregate && `${cell.powerSub.aggregate.sampleCount}:${String(cell.powerSub.aggregate.value)}`,
        () => this.onCellPowerUpdate(cell, { aggregate: cell.powerSub.aggregate, ts: cell.powerSub.ts })
      )
    },
    registerCellBattery (cell) {
      const perAppliance = buildPerAppliance(cell.d.batteryAppliances)
      if (perAppliance.length === 0) {
        return
      }
      cell.batterySub = SseClient.getInstance().subscribe({
        minInterval: 3000,
        minValueDelta: 1.0,
        selection: { perAppliance },
        aggregate: { op: 'sum' }
      })
      cell.unwatchBattery = this.$watch(
        () => cell.batterySub && cell.batterySub.aggregate && `${cell.batterySub.aggregate.sampleCount}:${String(cell.batterySub.aggregate.value)}`,
        () => this.onCellBatteryUpdate(cell, { aggregate: cell.batterySub.aggregate, ts: cell.batterySub.ts })
      )
    },
    openDetailTransport (rowIndex, appIndex) {
      this.closeDetailTransport()
      const cell = this.appliances[rowIndex][appIndex]
      const perAppliance = buildPerAppliance(cell.d.appliances)
      if (perAppliance.length === 0) {
        return
      }
      this.detailSub = SseClient.getInstance().subscribe({
        minInterval: 2000,
        minValueDelta: 1.0,
        selection: { perAppliance }
      })
    },
    closeDetailTransport () {
      if (this.detailSub) {
        this.detailSub.close()
        this.detailSub = null
      }
    },
    percentInverse (lb, ub, p) {
      const a = p - lb
      const b = 100 / (ub - lb)
      return a * b
    },
    segmentPercent (p, i) {
      if (p == null) {
        return 0
      }
      const lb = 10
      const ub = 95
      if (p <= 10) {
        if (i === 1) {
          return this.percentInverse(0, lb, p)
        }
      } else if (p > lb && p <= 25) {
        if (i === 2) {
          return this.percentInverse(lb, 25, p)
        }
        if (i < 2) {
          return 100
        }
      } else if (p > 25 && p <= 50) {
        if (i === 3) {
          return this.percentInverse(25, 50, p)
        }
        if (i < 3) {
          return 100
        }
      } else if (p > 50 && p <= 75) {
        if (i === 4) {
          return this.percentInverse(50, 75, p)
        }
        if (i < 4) {
          return 100
        }
      } else if (p > 75 && p <= ub) {
        if (i === 5) {
          return this.percentInverse(75, ub, p)
        }
        if (i < 5) {
          return 100
        }
      } else {
        if (i === 6) {
          return this.percentInverse(ub, 100, p)
        }
        if (i < 6) {
          return 100
        }
      }
      return 0
    },
    segmentColor (p, i) {
      // a gauge scale, data colours like the temperature scale
      if (i === 1) {
        return 'rgb(255, 255, 0, 0.7)' // tokens-allow
      }
      if (i === 6) {
        return 'rgb(200, 130, 0, 0.8)' // tokens-allow
      }
      return 'rgb(0, 255, 0, 0.9)' // tokens-allow
    }
  },

  async mounted () {
    this.initCells()
    await this.loadNames()
    for (const row of this.appliances) {
      for (const cell of row) {
        await this.registerCellPower(cell)
        if (cell.isBattery) {
          await this.registerCellBattery(cell)
        }
      }
    }
  },

  beforeDestroy () {
    for (const row of this.appliances) {
      for (const cell of row) {
        if (cell.unwatchPower) {
          cell.unwatchPower()
          cell.unwatchPower = null
        }
        if (cell.unwatchBattery) {
          cell.unwatchBattery()
          cell.unwatchBattery = null
        }
        if (cell.powerSub) {
          cell.powerSub.close()
          cell.powerSub = null
        }
        if (cell.batterySub) {
          cell.batterySub.close()
          cell.batterySub = null
        }
      }
    }
    this.closeDetailTransport()
  }
}
</script>

<style lang="scss">
@import 'index.scss';

// Shared by the status panels (global class): one size for all.
.middle {
  font-size: var(--fs-16) !important;
  font-weight: normal;
  line-height: 20px;
}
.small {
  font-size: var(--fs-12) !important;
  font-weight: normal;
  line-height: 12px;
}
.bold {
  font-weight: bold;
}

// The panel takes the width the other status panels leave (D2) and stretches
// to the row's height; its content fills it.
.kiosk-power-panel {
  .v-card__text {
    display: flex;
    flex-direction: column;
  }

  .v-card__text > .normal-text {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    font-size: var(--fs-14) !important;
    line-height: normal !important;
  }
}

.kiosk-power-flip {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;

  > .flip-card-inner {
    flex: 1 1 auto;
  }
}

.kiosk-power-front {
  height: 100%;
  min-height: 136px;
  display: grid;
  grid-template-rows: minmax(64px, 1fr) minmax(56px, 1fr);
  gap: 4px;
}

.kiosk-power-sources,
.kiosk-power-consumers {
  display: grid;
  gap: 4px;
  min-height: 0;
}

.kiosk-power-sources {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.kiosk-power-consumers {
  grid-template-columns: repeat(6, minmax(0, 1fr));
}

.v-application .kiosk-power-cell {
  position: relative;
  min-width: 44px;
  min-height: 44px;
  overflow: hidden;
  border: 1px solid var(--c-divider);
  border-radius: var(--radius-s);
  background-color: var(--c-bg);
  color: var(--c-text-high);
  text-align: left;
  cursor: pointer;

  &:hover {
    background-image: linear-gradient(var(--c-hover), var(--c-hover));
  }

  &:active {
    background-image: linear-gradient(var(--c-pressed), var(--c-pressed));
  }

  &:focus-visible {
    outline-offset: -2px;
  }
}

// A source: icon and name top left, direction word top right, value in 20 px,
// bar along the bottom edge. The bottom padding is the battery's (segments
// and direction line), so the values of the row stand on one line.
.kiosk-power-source {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  padding: 4px 6px 20px;
}

.kiosk-power-top {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  font-size: var(--fs-12);
  line-height: 16px;
  color: var(--c-text-medium);
}

.v-application .kiosk-power-top-icon {
  flex: none;
  font-size: var(--fs-16);
  color: var(--c-text-high);
}

.kiosk-power-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.kiosk-power-word {
  flex: none;
  margin-left: auto;
}

.kiosk-power-value {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px;
  margin-top: auto;
  font-size: var(--fs-20);
  font-weight: 500;
  line-height: 24px;
  white-space: nowrap;
}

.kiosk-power-soc-text {
  font-size: var(--fs-14);
  font-weight: normal;
  color: var(--c-text-medium);
}

// Bars: a track over the cell's width, the fill from the left or, while
// drawing, from the right.
.kiosk-power-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 8px;
  background-color: var(--c-divider);
}

.kiosk-power-bar--line {
  bottom: 12px;
  height: 4px;
  background-color: transparent;
}

.kiosk-power-bar--thin {
  height: 5px;
}

.kiosk-power-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  max-width: 100%;
}

.kiosk-power-fill--reverse {
  left: auto;
  right: 0;
}

.kiosk-power-fill--supply {
  background-color: var(--c-power-supply);
}

.kiosk-power-fill--draw {
  background-color: var(--c-power-draw);
}

.kiosk-power-fill--use {
  background-color: var(--c-power-use);
}

// The battery's state of charge: six segments along the bottom edge.
.kiosk-power-segments {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 8px;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 2px;
}

.kiosk-power-segment {
  position: relative;
  overflow: hidden;
  background-color: var(--c-divider);
}

.kiosk-power-segment-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
}

// A consumer: icon and value centred, a thin bar along the bottom edge;
// dimmed while idle.
.kiosk-power-consumer {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 2px 2px 7px;
}

.v-application .kiosk-power-consumer-icon {
  font-size: var(--fs-20);
  color: var(--c-text-medium);
}

.kiosk-power-consumer-value {
  max-width: 100%;
  overflow: hidden;
  font-size: var(--fs-16);
  font-weight: 500;
  line-height: 20px;
  white-space: nowrap;
}

// the space between number and unit (the template's whitespace is condensed)
.kiosk-power-unit {
  margin-left: 0.25em;
}

.kiosk-power-consumer--idle {
  .kiosk-power-consumer-value,
  .v-icon.kiosk-power-consumer-icon {
    color: var(--c-text-disabled);
  }
}

// the battery's percentage stands beside its value; on narrow screens in the
// second head line (below)
.kiosk-power-soc-text--top {
  display: none;
}

// Narrow screens (change `phone-and-small-screens`): the cells are about 113
// and 55 px wide. A source shows its direction word (and the battery its
// percentage) in a second head line, a consumer its unit below the number.
// Both lines are always reserved, so no cell changes its size with a value.
@media (max-width: 599px) {
  .kiosk-power-top {
    flex-wrap: wrap;
    min-height: 32px;
    align-content: flex-start;
  }

  .kiosk-power-name {
    flex: 1 0 calc(100% - 24px);
  }

  .kiosk-power-word {
    margin-left: 0;
  }

  .kiosk-power-soc-text--top {
    display: inline;
    margin-left: auto;
    font-size: var(--fs-12);
  }

  .kiosk-power-value .kiosk-power-soc-text {
    display: none;
  }

  .kiosk-power-consumer-value {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .kiosk-power-unit {
    margin-left: 0;
    font-size: var(--fs-14);
    line-height: 16px;
  }
}

// The back face: the appliances of the tapped cell; a tap turns back.
.v-application .kiosk-power-back {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: 4px 12px;
  padding: 4px;
  overflow: hidden;
  border-radius: var(--radius-s);
  background-color: var(--c-bg);
  color: var(--c-text-high);
  text-align: left;
  cursor: pointer;

  &:focus-visible {
    outline-offset: -2px;
  }
}

.kiosk-power-detail {
  display: block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
