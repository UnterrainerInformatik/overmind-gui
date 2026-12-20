<template>
  <div class="home">
    <v-container fluid class="ma-0 pa-0">
      <v-row class="ma-0 pa-0" cols="12">
        <v-col class="ma-0 pa-0 d-flex flex-wrap" cols="12">
          <KioskClockPanel></KioskClockPanel>
          <KioskZamgPanel></KioskZamgPanel>
          <KioskWasteDisposalPanel :organic="false"></KioskWasteDisposalPanel>
          <KioskPowerPanel
            :data="[
              [
                {
                  appliances: [
                    {
                      id: 145,
                      indexes: [0, 1, 2]
                    }
                  ],
                  isNegativeEnabled: true,
                  gradient: {
                    from: [255, 180, 0, 0.7],
                    to: [255, 0, 0, 1]
                  },
                  negativeGradient: {
                    from: [120, 255, 120, 0.7],
                    to: [0, 255, 0, 1]
                  },
                  max: 5000,
                  negativeMax: 5000,
                  icons: ['electric_bolt']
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
                  gradient: {
                    from: [120, 255, 120, 0.3],
                    to: [0, 255, 0, 0.6]
                  },
                  icons: ['solar_power']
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
                  isNegativeEnabled: true,
                  max: 5500,
                  gradient: {
                    from: [120, 255, 120, 0.3],
                    to: [0, 255, 0, 0.6]
                  },
                  negativeMax: 5500,
                  negativeGradient: {
                    from: [255, 255, 0, 0.3],
                    to: [255, 255, 0, 0.6]
                  },
                  batteryMax: 100,
                  batteryGradient: {
                    from: [255, 255, 120, 0.6],
                    to: [255, 255, 0, 1]
                  },
                  icons: ['battery_charging_full']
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
                  gradient: {
                    from: [255, 100, 0, 0.3],
                    to: [255, 120, 0, 1]
                  },
                  max: 1500,
                  icons: ['local_laundry_service']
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
                  gradient: {
                    from: [255, 100, 0, 0.3],
                    to: [255, 120, 0, 1]
                  },
                  max: 180,
                  icons: ['kitchen']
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
                  gradient: {
                    from: [255, 100, 0, 0.3],
                    to: [255, 120, 0, 1]
                  },
                  max: 4000,
                  icons: ['microwave']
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
                  gradient: {
                    from: [255, 100, 0, 0.3],
                    to: [255, 120, 0, 1]
                  },
                  max: 1500,
                  icons: ['fireplace']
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
                  gradient: {
                    from: [255, 100, 0, 0.3],
                    to: [255, 120, 0, 1]
                  },
                  max: 400,
                  icons: ['lan']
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
                  gradient: {
                    from: [255, 100, 0, 0.3],
                    to: [255, 120, 0, 1]
                  },
                  max: 650,
                  icons: ['lightbulb']
                }
              ]
            ]"
          ></KioskPowerPanel>
          <KioskWatermeterPanel>
          </KioskWatermeterPanel>
        </v-col>
      </v-row>
      <!-- Below the status panels: two sections (openspec change
           `kiosk-frame-and-navigation`, decision 5). -->
      <section class="kiosk-overview-section">
        <h2 class="kiosk-overview-heading">{{ $t('page.kiosk.section.frequent') }}</h2>
        <div class="kiosk-overview-grid">
          <KioskMultiStatePanel inline class="kiosk-overview-span-4" :config="allStateMulti"></KioskMultiStatePanel>
          <KioskSwitchPanel compact class="kiosk-overview-span-2" :item="shuttersGroundFloor"></KioskSwitchPanel>
          <KioskSwitchPanel compact class="kiosk-overview-span-2" :item="tv"></KioskSwitchPanel>
          <KioskMultiStatePanel inline class="kiosk-overview-span-4" :config="shuttersFirstFloorMulti"></KioskMultiStatePanel>
          <KioskMultiStatePanel inline class="kiosk-overview-span-4" :config="shuttersParentsBedroomMulti"></KioskMultiStatePanel>
          <KioskSwitchPanel compact class="kiosk-overview-span-2" :item="vacation"></KioskSwitchPanel>
          <KioskSwitchPanel compact class="kiosk-overview-span-2" :item="bioTrash"></KioskSwitchPanel>
          <KioskSwitchPanel compact class="kiosk-overview-span-2" :item="patioOpened"></KioskSwitchPanel>
        </div>
      </section>
      <section class="kiosk-overview-section">
        <h2 class="kiosk-overview-heading">{{ $t('page.kiosk.section.house') }}</h2>
        <div class="kiosk-overview-nav">
          <KioskLinkPanel
            v-for="tile in navTiles"
            :key="tile.route"
            stacked
            :icon="tile.icon"
            :text="$t(tile.text)"
            :route="tile.route"
          ></KioskLinkPanel>
          <KioskPlanPanel compact class="kiosk-overview-sunblocker" :item="sunblocker"></KioskPlanPanel>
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
import KioskMultiStatePanel from '@/components/KioskMultiStatePanel.vue'
import KioskPlanPanel from '@/components/KioskPlanPanel.vue'
import KioskClockPanel from '@/components/KioskClockPanel.vue'
import KioskWasteDisposalPanel from '@/components/KioskWasteDisposalPanel.vue'
import KioskZamgPanel from '@/components/KioskZamgPanel.vue'
import KioskPowerPanel from '@/components/KioskPowerPanel.vue'
import KioskWatermeterPanel from '@/components/KioskWatermeterPanel.vue'
import { singleton as plansService } from '@/utils/webservices/plansService'
import { debugState } from '@/utils/debugMode'

// The navigation row of "Haus und Garten"; `dev` marks pages still in
// development, shown only in debug mode (`?debug=1`).
const NAV_TILES = [
  { text: 'page.kiosk.linkLights', route: '/app/kiosklights', icon: 'lightbulb' },
  { text: 'page.kiosk.linkPlugs', route: '/app/kioskplugs', icon: 'power' },
  { text: 'page.kiosk.linkContact', route: '/app/kioskcontact', icon: 'sensor_window' },
  { text: 'page.kiosk.linkMovement', route: '/app/kioskmovement', icon: 'sensors' },
  { text: 'page.kiosk.linkPresence', route: '/app/kioskpresence', icon: 'person_pin_circle', dev: true },
  { text: 'page.kiosk.linkCamera', route: '/app/kioskcamera', icon: 'videocam', dev: true },
  { text: 'page.kiosk.linkPersonen', route: '/app/kioskpersonen', icon: 'face' },
  { text: 'page.kiosk.linkAudio', route: '/app/kioskaudio', icon: 'speaker' }
]

export default {
  name: 'kioskOverview',

  components: {
    KioskLinkPanel,
    KioskSettingsMenu,
    KioskClockPanel,
    KioskZamgPanel,
    KioskPowerPanel,
    KioskWatermeterPanel,
    KioskWasteDisposalPanel,
    KioskSwitchPanel,
    KioskMultiStatePanel,
    KioskPlanPanel
  },

  data: () => ({
    shuttersGroundFloor: {},
    shuttersFirstFloor: {},
    shuttersFirstFloorDown: {},
    tv: {},
    bioTrash: {},
    patioOpened: {},
    vacation: {},
    sunblocker: {
      planId: 116,
      description: '<b>SUNBLOCKER</b>',
      descriptionActive: "Nicht vergessen 'Terrassentüre auf' einzuschalten, falls Du auf die Terrasse gehst...",
      icon: 'wb_sunny',
      colorActive: '#004d40',
      colorActiveBg: 'rgba(0, 18, 15, 0.9)',
      maxWidth: '280px'
    },
    allStateMulti: {
      id: 'allStateMulti',
      label: 'Alle',
      icon: 'group',
      defaultStateId: 'home',
      states: [
        {
          id: 'home',
          label: 'daheim',
          icon: 'home'
        },
        {
          id: 'asleep',
          label: 'schlafen',
          icon: 'bedtime',
          planIdForCheckIfOn: 70,
          onAction: { kind: 'event-trigger', applianceId: 72, sensorPath: 'switch1', eventPath: 'off.click' },
          offAction: { kind: 'event-trigger', applianceId: 72, sensorPath: 'switch1', eventPath: 'off.click' }
        },
        {
          id: 'away',
          label: 'WEG',
          icon: 'directions_walk',
          planIdForCheckIfOn: 65,
          colorSelectedIcon: 'rgba(255, 0, 0, 0.6)',
          colorSelected: 'rgba(255, 0, 0, 0.3)',
          colorDialog: 'rgba(255, 0, 0, 0.15)',
          onAction: { kind: 'event-trigger', applianceId: 22, sensorPath: 'switch1', eventPath: 'off.click' },
          offAction: { kind: 'event-trigger', applianceId: 22, sensorPath: 'switch1', eventPath: 'off.click' }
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
          label: 'AUTO',
          icon: 'motion_photos_auto'
        },
        {
          id: 'up',
          label: 'RAUF',
          icon: 'keyboard_double_arrow_up',
          planIdForCheckIfOn: 115,
          onAction: { kind: 'plan-toggle', planId: 115 },
          offAction: { kind: 'plan-toggle', planId: 115 }
        },
        {
          id: 'down',
          label: 'RUNTER',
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
          label: 'AUTO',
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
          label: 'RAUF',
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
    navTiles () {
      return NAV_TILES.filter(tile => !tile.dev || debugState.on)
    }
  },

  methods: {
    async reload () {
      this.shuttersGroundFloor = {
        applianceId: 73,
        sensorPath: 'switch2',
        eventPath: 'off.click',
        description: 'Rollos<br><b>Erdgeschoß</b><br>runter',
        isEnabled: () => {
          return plansService.isPlanEnabled(64)
        }
      }
      this.shuttersFirstFloor = {
        applianceId: 72,
        sensorPath: 'switch1',
        eventPath: 'on.click',
        description: 'Rollos<br><b>1.Stock</b><br>rauf',
        isEnabled: () => {
          return plansService.isPlanEnabled(86)
        }
      }
      this.shuttersFirstFloorDown = {
        applianceId: 183,
        sensorPath: 'switch2',
        eventPath: 'off.click',
        description: 'Rollos<br><b>1.Stock</b><br>runter',
        isEnabled: () => {
          return plansService.isPlanEnabled(114)
        }
      }
      this.tv = {
        applianceId: 73,
        sensorPath: 'switch1',
        eventPath: 'off.click',
        description: 'TV',
        isEnabled: () => {
          return plansService.isPlanEnabled(73)
        }
      }
      this.bioTrash = {
        applianceId: 73,
        sensorPath: 'switch1',
        eventPath: 'on.holdStart',
        description: 'Biomüll auf',
        isEnabled: () => {
          return plansService.isPlanEnabled(71)
        }
      }
      this.patioOpened = {
        applianceId: 71,
        sensorPath: 'switch1',
        eventPath: 'on.click',
        description: 'Terrassentüre<br>auf',
        isEnabled: () => {
          return plansService.isPlanEnabled(66)
        }
      }
      this.vacation = {
        applianceId: 183,
        sensorPath: 'switch2',
        eventPath: 'on.click',
        description: 'URLAUB',
        colorActive: '#004d40',
        colorActiveBg: 'rgba(0, 18, 15, 0.9)',
        isEnabled: () => {
          return plansService.isPlanEnabled(102)
        }
      }
    }
  },

  mounted () {
    this.reload()
  }
}
</script>

<style lang="scss">
@import 'index.scss';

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
  color: rgba(255, 255, 255, 0.66);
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

// Navigation tiles share the width equally, then Sunblocker, then settings.
.kiosk-overview-nav {
  display: flex;
  align-items: stretch;

  > .kiosk-overview-sunblocker {
    flex: 0 1 280px;
    min-width: 200px !important;
  }
}

// Narrow screens (phone, emergency use; its own layout is proposal B): fewer
// columns, and the "Haus und Garten" row wraps instead of squeezing its tiles.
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

    > .kiosk-overview-sunblocker {
      flex: 1 1 200px;
    }
  }
}
</style>
