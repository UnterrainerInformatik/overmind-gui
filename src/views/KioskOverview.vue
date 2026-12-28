<template>
  <div class="home">
    <v-container fluid class="ma-0 pa-0">
      <!-- The status panels and "Häufig" (openspec change
           `kiosk-frame-and-navigation`, decision 5), in the order of `parts`:
           below 600 px "Häufig" comes first (change `phone-and-small-screens`,
           D2). The order is the DOM's, so reading and focus order follow it. -->
      <template v-for="part in parts">
        <div
          v-if="part === 'status'"
          :key="part"
          :class="['kiosk-overview-status', { 'kiosk-overview-status--narrow': narrow }]"
        >
          <KioskZamgPanel class="kiosk-overview-status-wide"></KioskZamgPanel>
          <KioskWasteDisposalPanel class="kiosk-overview-status-small" :organic="false"></KioskWasteDisposalPanel>
          <KioskPowerPanel class="kiosk-overview-status-wide kiosk-overview-status-power" :data="powerData"></KioskPowerPanel>
          <KioskWatermeterPanel class="kiosk-overview-status-small"></KioskWatermeterPanel>
        </div>
        <section v-else-if="part === 'frequent'" :key="part" class="kiosk-overview-section">
          <h2 class="kiosk-overview-heading">{{ $t('page.kiosk.section.frequent') }}</h2>
          <div class="kiosk-overview-grid">
            <KioskMultiStatePanel inline class="kiosk-overview-span-4" :config="allStateMulti" :pulseStateId="entryDelay ? 'away' : null" :note="allNote"></KioskMultiStatePanel>
            <KioskSwitchPanel compact class="kiosk-overview-span-2" :item="shuttersGroundFloor"></KioskSwitchPanel>
            <KioskSwitchPanel compact class="kiosk-overview-span-2" :item="tv"></KioskSwitchPanel>
            <KioskMultiStatePanel inline class="kiosk-overview-span-4" :config="shuttersFirstFloorMulti"></KioskMultiStatePanel>
            <KioskMultiStatePanel inline class="kiosk-overview-span-4" :config="shuttersParentsBedroomMulti"></KioskMultiStatePanel>
            <!-- a PIN given during a vacation paused it: same place and size (D7) -->
            <KioskVacationPaused v-if="vacationPaused" class="kiosk-overview-span-2"></KioskVacationPaused>
            <KioskSwitchPanel v-else compact class="kiosk-overview-span-2" :item="vacation" :pulse="entryDelay && vacationOn"></KioskSwitchPanel>
            <KioskSwitchPanel compact class="kiosk-overview-span-2" :item="bioTrash"></KioskSwitchPanel>
            <KioskSwitchPanel compact class="kiosk-overview-span-2" :item="patioOpened"></KioskSwitchPanel>
            <KioskPlanPanel compact class="kiosk-overview-span-2 kiosk-overview-sunblocker" :item="sunblocker"></KioskPlanPanel>
          </div>
        </section>
      </template>
      <section class="kiosk-overview-section">
        <h2 class="kiosk-overview-heading">{{ $t('page.kiosk.section.house') }}</h2>
        <div :class="['kiosk-overview-nav', { 'kiosk-overview-nav--dense': navTiles.length > 8 }]">
          <KioskLinkPanel
            v-for="tile in navTiles"
            :key="tile.route"
            :icon="tile.icon"
            :text="$t(tile.text)"
            :route="tile.route"
            :status="tileStatus(tile)"
            :statusLevel="tileLevel(tile)"
          ></KioskLinkPanel>
          <KioskSettingsMenu tile></KioskSettingsMenu>
        </div>
      </section>
    </v-container>
  </div>
</template>

<script type="js">
// @ is an alias to /src
import KioskLinkPanel from '@/components/KioskLinkPanel.vue'
import KioskSettingsMenu from '@/components/KioskSettingsMenu.vue'
import KioskSwitchPanel from '@/components/KioskSwitchPanel.vue'
import KioskVacationPaused from '@/components/KioskVacationPaused.vue'
import KioskMultiStatePanel from '@/components/KioskMultiStatePanel.vue'
import KioskPlanPanel from '@/components/KioskPlanPanel.vue'
import KioskWasteDisposalPanel from '@/components/KioskWasteDisposalPanel.vue'
import KioskZamgPanel from '@/components/KioskZamgPanel.vue'
import KioskPowerPanel from '@/components/KioskPowerPanel.vue'
import KioskWatermeterPanel from '@/components/KioskWatermeterPanel.vue'
import { singleton as plansService } from '@/utils/webservices/plansService'
import { debugState } from '@/utils/debugMode'
import { acquire as acquireHouseState, release as releaseHouseState, COUNTED_TOOLS } from '@/utils/houseState'
import { askForPin } from '@/utils/alarmPin'
import { allStateActions, VACATION_EVENT } from '@/utils/allState'
import { entryDelayRuns } from '@/utils/intrusionAlarm'
import { acquire as acquireIntrusionAlarm, release as releaseIntrusionAlarm, intrusionAlarmStore } from '@/utils/intrusionAlarmState'
import { PLAN_TOOLS } from '@/utils/planTools'
import { tileLine as alarmTileLine } from '@/utils/wakeAlarm'
import { acquire as acquireWakeAlarm, release as releaseWakeAlarm } from '@/utils/wakeAlarmState'
import { shownState as vacuumShown, tileLine as vacuumTileLine } from '@/utils/vacuumState'
import { acquire as acquireVacuums, release as releaseVacuums } from '@/utils/vacuumLive'

// The navigation row of "Haus und Garten" (openspec change `kiosk-plan-tools`):
// "Überblick" opens the plan's site overview in the remembered tool, the tool
// tiles open the plan in their tool. `dev` marks what is still in
// development, shown only in debug mode (`?debug=1`).
// "Saugroboter" (change `kiosk-vacuum-page`) and "Wecker" (change
// `kiosk-wake-alarm`) stand after the tools of every day and before those in
// development; their lines are the state of the vacuums and the next ring of
// all rooms.
const TOOL_TILES = PLAN_TOOLS.filter(t => t.id !== 'audio').map(t => ({ text: t.key, route: '/app/kioskplan/' + t.id, icon: t.icon, dev: t.debugOnly, tool: t.id }))
const NAV_TILES = [
  { text: 'page.kiosk.linkOverview', route: '/app/kioskplan?view=overview', icon: 'map' },
  ...TOOL_TILES.filter(t => !t.dev),
  { text: 'page.kiosk.linkVacuum', route: '/app/kioskvacuum', icon: 'cleaning_services', vacuum: true },
  { text: 'page.kiosk.linkAlarm', route: '/app/kioskalarm', icon: 'alarm', alarm: true },
  ...TOOL_TILES.filter(t => t.dev),
  { text: 'page.kiosk.linkCamera', route: '/app/kioskcamera', icon: 'videocam', dev: true }
]

export default {
  name: 'kioskOverview',

  components: {
    KioskLinkPanel,
    KioskSettingsMenu,
    KioskZamgPanel,
    KioskPowerPanel,
    KioskWatermeterPanel,
    KioskWasteDisposalPanel,
    KioskSwitchPanel,
    KioskVacationPaused,
    KioskMultiStatePanel,
    KioskPlanPanel
  },

  data: () => ({
    // The power panel's cells (change `overview-status-row-and-plan-bar`,
    // D3): `role` puts a cell into the source row (grid, PV, battery) or the
    // consumer row; `name` is its i18n name (shown for sources, announced for
    // consumers); `words` are the direction words of a directional cell.
    powerData: [
      [
        {
          appliances: [
            {
              id: 145,
              indexes: [0, 1, 2]
            }
          ],
          drawWhen: 'positive',
          max: 5000,
          negativeMax: 5000,
          icons: ['electric_bolt'],
          role: 'source',
          name: 'page.kiosk.energy.grid',
          words: { draw: 'page.kiosk.energy.import', supply: 'page.kiosk.energy.export' }
        }
      ],
      [
        {
          appliances: [
            {
              id: 142,
              indexes: [0]
            },
            {
              id: 177,
              names: ['dcPower']
            }
          ],
          max: 9500,
          icons: ['solar_power'],
          role: 'source',
          name: 'page.kiosk.energy.pv'
        },
        {
          appliances: [
            {
              id: 177,
              names: ['batteryPower']
            }
          ],
          batteryAppliances: [
            {
              id: 177,
              names: ['battery']
            }
          ],
          drawWhen: 'negative',
          max: 5500,
          negativeMax: 5500,
          batteryMax: 100,
          icons: ['battery_charging_full'],
          role: 'source',
          name: 'page.kiosk.energy.battery',
          words: { draw: 'page.kiosk.energy.discharging', supply: 'page.kiosk.energy.charging' }
        }
      ],
      [
        {
          appliances: [
            {
              id: 158,
              indexes: [0]
            },
            {
              id: 159,
              indexes: [0]
            },
            {
              id: 160,
              indexes: [0]
            }
          ],
          max: 1500,
          icons: ['local_laundry_service'],
          role: 'consumer',
          name: 'page.kiosk.energy.laundry'
        },
        {
          appliances: [
            {
              id: 156,
              indexes: [0]
            },
            {
              id: 155,
              indexes: [0]
            },
            {
              id: 154,
              indexes: [0]
            }
          ],
          max: 180,
          icons: ['kitchen'],
          role: 'consumer',
          name: 'page.kiosk.energy.cooling'
        },
        {
          appliances: [
            {
              id: 148,
              indexes: [0, 1, 2]
            },
            {
              id: 54,
              indexes: [0]
            },
            {
              id: 55,
              indexes: [0]
            },
            {
              id: 56,
              indexes: [0]
            },
            {
              id: 38,
              indexes: [0]
            }
          ],
          max: 4000,
          icons: ['microwave'],
          role: 'consumer',
          name: 'page.kiosk.energy.cooking'
        }
      ],
      [
        {
          appliances: [
            {
              id: 146,
              indexes: [0, 1, 2]
            },
            {
              id: 162,
              indexes: [0]
            },
            {
              id: 164,
              indexes: [0]
            }
          ],
          max: 1500,
          icons: ['fireplace'],
          role: 'consumer',
          name: 'page.kiosk.energy.heating'
        },
        {
          appliances: [
            {
              id: 161,
              indexes: [0]
            },
            {
              id: 131,
              indexes: [0]
            },
            {
              id: 129,
              indexes: [0]
            },
            {
              id: 175,
              indexes: [0]
            },
            {
              id: 176,
              indexes: [0]
            }
          ],
          max: 400,
          icons: ['lan'],
          role: 'consumer',
          name: 'page.kiosk.energy.network'
        },
        {
          appliances: [
            {
              id: 32,
              indexes: [0, 1]
            },
            {
              id: 33,
              indexes: [0, 1]
            },
            {
              id: 40,
              indexes: [0]
            },
            {
              id: 41,
              indexes: [0]
            },
            {
              id: 42,
              indexes: [0]
            },
            {
              id: 43,
              indexes: [0]
            },
            {
              id: 44,
              indexes: [0]
            },
            {
              id: 48,
              indexes: [0]
            },
            {
              id: 58,
              indexes: [0]
            },
            {
              id: 94,
              indexes: [0]
            },
            {
              id: 95,
              indexes: [0]
            },
            {
              id: 96,
              indexes: [0]
            },
            {
              id: 102,
              indexes: [0]
            },
            {
              id: 103,
              indexes: [0]
            },
            {
              id: 106,
              indexes: [0]
            },
            {
              id: 107,
              indexes: [0]
            },
            {
              id: 108,
              indexes: [0]
            },
            {
              id: 116,
              indexes: [0]
            },
            {
              id: 117,
              indexes: [0]
            },
            {
              id: 119,
              indexes: [0]
            },
            {
              id: 140,
              indexes: [0]
            },
            {
              id: 136,
              indexes: [0]
            },
            {
              id: 137,
              indexes: [0]
            },
            {
              id: 138,
              indexes: [0]
            },
            {
              id: 139,
              indexes: [0]
            }
          ],
          max: 650,
          icons: ['lightbulb'],
          role: 'consumer',
          name: 'page.kiosk.energy.light'
        }
      ]
    ],
    shuttersGroundFloor: {},
    shuttersFirstFloor: {},
    shuttersFirstFloorDown: {},
    tv: {},
    bioTrash: {},
    patioOpened: {},
    vacation: {},
    sunblocker: {
      planId: 116,
      description: '<b>Sunblocker</b>',
      // short enough for two lines in the tile of "Häufig" (change
      // `overview-status-row-and-plan-bar`, D1)
      descriptionActive: '„Terrassentüre auf“ nicht vergessen',
      icon: 'wb_sunny',
      colorActive: 'var(--c-accent-fill)',
      colorActiveBg: 'var(--c-accent-dark)'
    },
    allStateMulti: {
      id: 'allStateMulti',
      label: 'Alle',
      icon: 'group',
      defaultStateId: 'home',
      // "Weg" and "Urlaub" come from the server's alarm state (change
      // `kiosk-intrusion-alarm-vacation-and-pin`, D2)
      intercept: () => askForPin(intrusionAlarmStore.state),
      actionsFor: (id, activeIds) => allStateActions(id, activeIds.includes('asleep'), intrusionAlarmStore.state),
      states: [
        {
          id: 'home',
          label: 'daheim',
          icon: 'home',
          isActive: () => intrusionAlarmStore.state !== null && intrusionAlarmStore.state.awaySince === null
        },
        {
          id: 'asleep',
          label: 'schlafen',
          icon: 'bedtime',
          planIdForCheckIfOn: 70
        },
        {
          id: 'away',
          label: 'Weg',
          icon: 'directions_walk',
          isActive: () => intrusionAlarmStore.state !== null && intrusionAlarmStore.state.away,
          // armed house: red is the alarm colour (readable-display)
          colorSelectedIcon: 'var(--c-error)',
          colorSelected: 'var(--c-error-dark)',
          colorDialog: 'var(--c-error-dark)'
        }
      ]
    },
    shuttersFirstFloorMulti: {
      id: 'shuttersFirstFloorMulti',
      label: 'Rollos <b>1.Stock</b>',
      icon: 'tune',
      defaultStateId: 'auto',
      states: [
        {
          id: 'auto',
          label: 'Auto',
          icon: 'motion_photos_auto'
        },
        {
          id: 'up',
          label: 'Rauf',
          icon: 'keyboard_double_arrow_up',
          planIdForCheckIfOn: 115,
          onAction: { kind: 'plan-toggle', planId: 115 },
          offAction: { kind: 'plan-toggle', planId: 115 }
        },
        {
          id: 'down',
          label: 'Runter',
          icon: 'keyboard_double_arrow_down',
          planIdForCheckIfOn: 114,
          onAction: { kind: 'plan-toggle', planId: 114 },
          offAction: { kind: 'plan-toggle', planId: 114 }
        }
      ]
    },
    shuttersParentsBedroomMulti: {
      id: 'shuttersParentsBedroomMulti',
      label: 'Rollos <b>Elternschlafzimmer</b>',
      icon: 'tune',
      defaultStateId: 'auto',
      states: [
        {
          id: 'auto',
          label: 'Auto',
          icon: 'motion_photos_auto'
        },
        {
          id: 'nap',
          label: 'Nickerchen',
          icon: 'cloud',
          planIdForCheckIfOn: 100,
          onAction: { kind: 'plan-toggle', planId: 100 },
          offAction: { kind: 'plan-toggle', planId: 100 }
        },
        {
          id: 'up',
          label: 'Rauf',
          icon: 'keyboard_double_arrow_up',
          planIdForCheckIfOn: 101,
          onAction: { kind: 'plan-toggle', planId: 101 },
          offAction: { kind: 'plan-toggle', planId: 101 }
        }
      ]
    }
  }),

  watch: {
  },

  computed: {
    // narrow is below 600 px (change `phone-and-small-screens`, D1); the
    // status block is re-mounted when the width crosses it, which restarts
    // its panels' polling once (accepted, D2)
    narrow () {
      return this.$vuetify.breakpoint.xsOnly
    },
    // the server's entry delay runs: "Weg" pulses (change `kiosk-entry-delay-pulse`)
    entryDelay () {
      return entryDelayRuns(intrusionAlarmStore.state)
    },
    vacationOn () {
      return intrusionAlarmStore.state !== null && intrusionAlarmStore.state.vacation
    },
    vacationPaused () {
      return intrusionAlarmStore.state !== null && intrusionAlarmStore.state.vacationPaused
    },
    // only "Urlaub" is on: "Alle" marks nothing and says why (D8)
    allNote () {
      const state = intrusionAlarmStore.state
      return state !== null && state.vacation && !state.away
        ? { icon: 'luggage', text: this.$t('page.kiosk.allNote.vacation') }
        : null
    },
    parts () {
      return this.narrow ? ['frequent', 'status'] : ['status', 'frequent']
    },
    navTiles () {
      return NAV_TILES.filter(tile => !tile.dev || debugState.on)
    }
  },

  methods: {
    // the state of the house on the tiles Licht, Steckdosen, Fenster / Klima
    // and Melder (change `refine-kiosk-audio-and-chrome`, D9)
    tileLine (tile) {
      return tile.tool && COUNTED_TOOLS.includes(tile.tool) ? this.houseState.lines[tile.tool] : undefined
    },
    // the next ring of all rooms, "läutet", "pausiert" or "aus"; empty while unknown
    alarmStatus () {
      const line = alarmTileLine(this.wakeAlarm.state, this.wakeAlarm.now)
      if (!line) {
        return ''
      }
      if (line.kind !== 'next') {
        return this.$t('page.kiosk.tileState.' + { ringing: 'alarmRinging', suspended: 'alarmSuspended', off: 'alarmOff' }[line.kind])
      }
      return line.weekday ? `${this.$t('page.kiosk.alarm.day.' + line.weekday)} ${line.time}` : line.time
    },
    // "fährt", "steht" or "in Station"; empty while a vacuum's state is missing
    vacuumStatus () {
      const line = vacuumTileLine(this.vacuums.vacuums.map(v => vacuumShown(v, this.vacuums.now)))
      return line ? this.$t('page.kiosk.tileState.' + { driving: 'vacuumDriving', standing: 'vacuumStanding', docked: 'vacuumDocked' }[line]) : ''
    },
    tileStatus (tile) {
      if (tile.alarm) {
        return this.alarmStatus()
      }
      if (tile.vacuum) {
        return this.vacuumStatus()
      }
      const line = this.tileLine(tile)
      if (line === undefined) {
        return null
      }
      return line ? this.$t('page.kiosk.tileState.' + line.key, { n: line.n }) : ''
    },
    tileLevel (tile) {
      const line = this.tileLine(tile)
      return line && line.warning ? 'warning' : null
    },
    async reload () {
      this.shuttersGroundFloor = {
        applianceId: 73,
        sensorPath: 'switch2',
        eventPath: 'off.click',
        description: 'Rollos<br><b>Erdgeschoß</b><br>runter',
        icon: 'roller_shades',
        isEnabled: () => {
          return plansService.isPlanEnabled(64)
        }
      }
      this.shuttersFirstFloor = {
        applianceId: 72,
        sensorPath: 'switch1',
        eventPath: 'on.click',
        description: 'Rollos<br><b>1.Stock</b><br>rauf',
        icon: 'roller_shades',
        isEnabled: () => {
          return plansService.isPlanEnabled(86)
        }
      }
      this.shuttersFirstFloorDown = {
        applianceId: 183,
        sensorPath: 'switch2',
        eventPath: 'off.click',
        description: 'Rollos<br><b>1.Stock</b><br>runter',
        icon: 'roller_shades',
        isEnabled: () => {
          return plansService.isPlanEnabled(114)
        }
      }
      this.tv = {
        applianceId: 73,
        sensorPath: 'switch1',
        eventPath: 'off.click',
        description: 'TV',
        icon: 'tv',
        isEnabled: () => {
          return plansService.isPlanEnabled(73)
        }
      }
      this.bioTrash = {
        applianceId: 73,
        sensorPath: 'switch1',
        eventPath: 'on.holdStart',
        description: 'Biomüll auf',
        icon: 'delete',
        isEnabled: () => {
          return plansService.isPlanEnabled(71)
        }
      }
      this.patioOpened = {
        applianceId: 71,
        sensorPath: 'switch1',
        eventPath: 'on.click',
        description: 'Terrassentüre<br>auf',
        icon: 'door_sliding',
        isEnabled: () => {
          return plansService.isPlanEnabled(66)
        }
      }
      this.vacation = {
        ...VACATION_EVENT,
        description: 'Urlaub',
        icon: 'luggage',
        colorActive: 'var(--c-accent-fill)',
        colorActiveBg: 'var(--c-accent-dark)',
        isEnabled: () => intrusionAlarmStore.state !== null && intrusionAlarmStore.state.vacation,
        intercept: () => askForPin(intrusionAlarmStore.state)
      }
    }
  },

  created () {
    this.houseState = acquireHouseState()
    this.wakeAlarm = acquireWakeAlarm()
    this.vacuums = acquireVacuums()
    acquireIntrusionAlarm()
  },

  beforeDestroy () {
    releaseHouseState()
    releaseWakeAlarm()
    releaseVacuums()
    releaseIntrusionAlarm()
  },

  mounted () {
    this.reload()
  }
}
</script>

<style lang="scss">
@import 'index.scss';

// The status panels: a wrapping row from 600 px on. Weather, waste and water
// keep their widths; the power panel takes what they leave, at least 350 px
// (change `overview-status-row-and-plan-bar`, D2).
.kiosk-overview-status {
  display: flex;
  flex-wrap: wrap;

  > .kiosk-overview-status-power {
    flex: 1 1 350px;
  }
}

// Below 600 px (change `phone-and-small-screens`, D2): two columns that fill
// the width; weather and power panel over both, waste and water side by side
// (the dense flow pulls water up beside waste). The panels' fixed widths are
// Vuetify's inline styles (min-width / max-width props), hence !important, as
// for the tiles of `.kiosk-overview-grid` below.
.kiosk-overview-status--narrow {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-flow: row dense;

  > * {
    min-width: 0 !important;
    max-width: none !important;
  }

  > .kiosk-overview-status-wide {
    grid-column: span 2;
  }

  .kiosk-status-inner {
    min-width: 0 !important;
    max-width: none !important;
  }
}

.kiosk-overview-section {
  margin-top: 4px;
}

.kiosk-overview-heading {
  margin: 0 4px;
  height: 18px;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-text-medium);
}

// Twelve columns; the tiles' own 4px margins make the 8px gaps.
.kiosk-overview-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));

  > * {
    min-width: 0 !important;
    max-width: none !important;
  }
}

.kiosk-overview-span-4 {
  grid-column: span 4;
}

.kiosk-overview-span-2 {
  grid-column: span 2;
}

// Sunblocker's hint `„Terrassentüre auf“` needs 110 px of 12 px text on its
// first line; a smaller gap after the avatar keeps the hint on two lines down
// to the real tablet's 1020 px (change `overview-status-row-and-plan-bar`, D1).
.kiosk-overview-sunblocker .kiosk-panel-title {
  margin-right: 4px !important;
}

// Navigation tiles share the width equally, then the settings button.
.kiosk-overview-nav {
  display: flex;
  align-items: stretch;
}

// Nine tiles (debug mode on, change `kiosk-vacuum-page`): a tile is 96 px wide
// at 1024 px and "Fenster / Klima" needs 102 px at 14 px, so the labels step
// down to 12 px. Normal operation has seven tiles and keeps 14 px.
.kiosk-overview-nav--dense .kiosk-link-panel-stack-text {
  font-size: var(--fs-12);
}

// Narrow screens (phone, emergency use): fewer columns, and the "Haus und
// Garten" row wraps instead of squeezing its tiles.
@media (max-width: 759px) {
  .kiosk-overview-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .kiosk-overview-nav {
    flex-wrap: wrap;

    > .kiosk-link-panel--stacked {
      flex: 1 1 72px;
      min-width: 72px !important;
    }
  }
}
</style>
