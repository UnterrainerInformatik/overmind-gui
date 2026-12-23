<template>
  <!-- every view, the whole house plan included, takes the page's content
       width (change `phone-and-small-screens`, D7), so the measurement below
       does not depend on the view -->
  <span style="width: 100%">
    <v-row
      v-resize="reCompose"
      ref="backgroundMeasurement"
      class="ma-0 pa-0"
    ></v-row>
    <div :class="layoutClass">
    <div ref="planBox" :class="['plan-box', 'plan-box--' + view.id]" :style="boxStyle">
      <canvas
        ref="canvas"
        :width="boxWidth"
        :height="boxHeight"
        style="position: absolute; pointer-events: none"
        >Your browser does not support the HTML5 canvas tag.
      </canvas>
      <div
        v-if="displayEnhancedDialog"
        class="sse-activity-indicator"
      >{{ displayMsgsPerMin }} · {{ displayLagMs }}</div>
      <span v-if="loaded">
        <span v-for="(icon, k) in viewIcons" :key="'A' + k">
          <v-icon
            :color="icon.color ? mapColor(icon.color) : ''"
            :size="24 * icon.sizeMult"
            :style="`position: absolute; top: ${sy(icon.y)}px; left: ${
              sx(icon.x)
            }px`"
            >{{ icon.icon }}</v-icon
          >
        </span>
        <span v-for="(area, i) in getAreasWithIcon()" :key="i">
          <template v-if="isOccupancySensor(area) && coverageEllipseFor(area)">
            <div
              class="presence-coverage"
              :style="`top: ${sy(coverageEllipseFor(area).topPx)}px; left: ${sx(coverageEllipseFor(area).leftPx)}px; width: ${coverageEllipseFor(area).widthPx * scale}px; height: ${coverageEllipseFor(area).heightPx * scale}px; transform: translate(-50%, -50%) rotate(${coverageEllipseFor(area).yawDeg}deg);`"
            ></div>
          </template>
          <FloorplanDialogFactory
            v-if="constructIdFrom(area)"
            :item="area"
            :app="appFor(area.appId)"
            :ref="constructIdFrom(area)"
          ></FloorplanDialogFactory>
          <BatteryIndicator
            v-if="
              !isError(area) &&
              displayBattery(area) &&
              appFor(area.appId) &&
              !isHT(area) &&
              !isFlood(area) &&
              batteryNeedsMark(area)
            "
            :size="avatarBaseSize * scale"
            :level="
              Math.round(
                appFor(area.appId).state.batteries[0].batteryLevel * 100
              )
            "
            v-on:click="areaClicked($event, area, true)"
            :style="
              (clickableIcons
                ? 'cursor: pointer !important; '
                : 'cursor: default !important; ') +
              placementStyle(area)
            "
          ></BatteryIndicator>
          <!-- Shelly HT additional info-field -->
          <v-card
            v-if="(!isError(area) || !appFor(area.appId)) && isHT(area)"
            :color="getBatteryLevelColor(area.appId)"
            v-on:click="areaClicked($event, area, true)"
            class="plan-card"
            :style="
              (clickableIcons
                ? 'cursor: pointer !important; '
                : 'cursor: default !important; ') +
              placementStyle(area)
            "
          >
            <v-row
              class="ma-0 pa-0"
              v-if="appFor(area.appId).state.hasExternalPower == false"
            >
              <v-col class="ma-0 pa-0">
                <v-icon class="ma-0 pa-0" size="15" color="var(--c-text-on-fill)"
                  >{{
                    overmindUtils.getBatteryIcon(
                      Math.round(
                        appFor(area.appId).state.batteries[0].batteryLevel *
                          100
                      )
                    )
                  }}<i class="" aria-hidden="true"></i
                ></v-icon> </v-col
              ><v-col class="ma-0 mr-1 pa-0">
                <span class="plan-value"
                  >{{
                    Math.round(
                      appFor(area.appId).state.batteries[0].batteryLevel *
                        100
                    )
                  }}</span
                ><span class="plan-unit">&nbsp;%</span>
              </v-col>
            </v-row>
            <v-row class="ma-0 pa-0">
              <v-col class="ma-0 pa-0">
                <v-icon class="ma-0 pa-0" size="15" color="var(--c-text-on-fill)"
                  >thermostat</v-icon
                > </v-col
              ><v-col class="ma-0 mr-1 pa-0">
                <span class="plan-value">{{ getTemperatureOf(area) }}</span><span class="plan-unit">&nbsp;°C</span>
              </v-col>
            </v-row>
            <v-row class="ma-0 pa-0">
              <v-col class="ma-0 pa-0">
                <v-icon class="ma-0 pa-0" size="15" color="var(--c-text-on-fill)"
                  >water_drop</v-icon
                > </v-col
              ><v-col class="ma-0 mr-1 pa-0">
                <span class="plan-value">{{ getHumidityOf(area) }}</span><span class="plan-unit">&nbsp;%</span>
              </v-col>
            </v-row>
          </v-card>
          <!-- climate unit card (no polygon of its own) -->
          <v-card
            v-if="!isError(area) && isClimate(area)"
            :color="cssVar(overmindUtils.getClimateColor(appFor(area.appId)))"
            v-on:click="areaClicked($event, area, true)"
            class="plan-card climate-card"
            :style="
              (clickableIcons
                ? 'cursor: pointer !important; '
                : 'cursor: default !important; ') +
              placementStyle(area)
            "
          >
            <div class="mx-1">
              <v-icon class="ma-0 pa-0" size="15" color="var(--c-text-on-fill)">hvac</v-icon>
              <v-icon class="ma-0 pa-0" size="15" color="var(--c-text-on-fill)">{{
                isOn(area)
                  ? overmindUtils.getClimateModeIcon(appFor(area.appId).state.mode)
                  : 'power_settings_new'
              }}</v-icon>
            </div>
            <div class="mx-1 climate-values">
              <span class="plan-value">{{ getClimateRoomTemperatureOf(area) }}</span
              ><span v-if="showClimateSetTemperature(area)" class="climate-setpoint"
                >&nbsp;→&nbsp;{{ getClimateSetTemperatureOf(area) }}</span
              ><span class="plan-unit">&nbsp;°C</span>
            </div>
          </v-card>
          <!-- heat pump card (no polygon of its own); also drawn in its error
               style, so a brake or a dead bridge stays readable on the plan -->
          <v-card
            v-if="isHeatPump(area)"
            :color="heatPumpColorOf(area)"
            v-on:click="areaClicked($event, area, true)"
            :class="['plan-card heat-pump-card', { 'heat-pump-alarm': !!heatPumpAlarmOf(area) }]"
            :data-alarm="heatPumpAlarmOf(area) || ''"
            :style="
              (clickableIcons
                ? 'cursor: pointer !important; '
                : 'cursor: default !important; ') +
              placementStyle(area)
            "
          >
            <div class="mx-1 heat-pump-head">
              <v-icon class="ma-0 pa-0" size="15" color="var(--c-text-on-fill)">heat_pump</v-icon>
              <v-icon
                v-if="heatPumpProgramIconOf(area)"
                class="ma-0 pa-0 heat-pump-program"
                size="15"
                color="var(--c-text-on-fill)"
              >{{ heatPumpProgramIconOf(area) }}</v-icon>
              <span v-else class="plan-value heat-pump-program">{{ heatPumpProgramTextOf(area) }}</span>
              <v-icon
                v-if="heatPumpAlarmOf(area) === 'brake'"
                class="ma-0 pa-0 heat-pump-lock"
                size="15"
                color="var(--c-text-on-fill)"
              >lock</v-icon>
            </div>
            <div class="mx-1 climate-values heat-pump-temperatures">
              <span class="plan-value">{{ getHeatPumpTemperatureOf(area, 'tempInsideCurrent') }}</span
              ><span class="climate-setpoint">&nbsp;→&nbsp;{{ getHeatPumpTemperatureOf(area, 'tempInsideTargetNormal') }}</span
              ><span class="plan-unit">&nbsp;°C</span>
            </div>
            <div class="mx-1 heat-pump-level">
              <v-icon class="ma-0 pa-0" size="15" color="var(--c-text-on-fill)">air</v-icon>
              <span class="plan-value">&nbsp;{{ getHeatPumpLevelOf(area) }}</span>
            </div>
            <div v-if="heatPumpReasonOf(area)" class="mx-1 plan-unit heat-pump-reason">{{ heatPumpReasonOf(area) }}</div>
          </v-card>
          <!-- water sensor card (no polygon of its own) -->
          <v-card
            v-if="!isError(area) && isFlood(area)"
            :color="isOn(area) ? undefined : 'var(--c-neutral)'"
            v-on:click="areaClicked($event, area, true)"
            :class="[
              'plan-card flood-card',
              { 'kiosk-water-pulse': isOn(area) }
            ]"
            :style="
              (clickableIcons
                ? 'cursor: pointer !important; '
                : 'cursor: default !important; ') +
              placementStyle(area)
            "
          >
            <div class="mr-1">
              <v-icon class="ma-0 pa-0" size="15" color="var(--c-text-on-fill)">water_drop</v-icon>
              <span class="plan-value">{{ overmindUtils.formatBatteryLevel(appFor(area.appId)) }}</span><span class="plan-unit">&nbsp;%</span>
            </div>
            <div v-if="isOn(area)" class="plan-value flood-card-wet">{{ $t('page.kiosk.flood.wet') }}</div>
          </v-card>
          <v-avatar
            v-if="
              (!isError(area) || !appFor(area.appId)) &&
              !displayBattery(area) &&
              !isClimate(area) &&
              !isFlood(area) &&
              !isHeatPump(area)
            "
            :size="avatarBaseSize * scale"
            :color="markerColor(area)"
            :class="[
              'plan-marker',
              'plan-marker--' + getColor(area),
              {
                'plan-marker--watts': displayWatts(area),
                'plan-marker--passive': !allowQuickAction(area) &&
                  (appFor(area.appId) === undefined ||
                    appFor(area.appId).switchable !== 'DETAIL_ONLY' ||
                    !displayEnhancedDialog)
              }
            ]"
            v-on:click="areaClicked($event, area, true)"
            :style="
              (clickableIcons &&
              (allowQuickAction(area) ||
                (appFor(area.appId) !== undefined &&
                  appFor(area.appId).switchable === 'DETAIL_ONLY' &&
                  displayEnhancedDialog))
                ? 'cursor: pointer !important; '
                : 'cursor: default !important; ') +
              placementStyle(area)
            "
          >
            <v-icon
              size="20"
              v-if="!displayWatts(area)"
              :color="getColor(area) == 'transparent' ? 'var(--c-text-medium)' : 'var(--c-text-on-fill)'"
              >{{ icon }}</v-icon
            >
            <span class="plan-watts" v-if="displayWatts(area)"
              ><span class="plan-value">{{ powerParts(getPowerOf(area))[0] }}</span
              ><span class="plan-unit">&nbsp;{{ powerParts(getPowerOf(area))[1] }}</span></span
            >
          </v-avatar>
          <!-- not reachable (readable-display): offline colour and a
               no-connection symbol, not red and not a power symbol -->
          <v-avatar
            v-if="isError(area) && appFor(area.appId) && !isHeatPump(area)"
            :size="avatarBaseSize * scale"
            color="var(--c-offline)"
            class="plan-marker plan-marker--offline"
            :aria-label="$t('plan.status.error')"
            v-on:click="areaClicked($event, area, true)"
            :style="
              (clickableIcons
                ? 'cursor: pointer !important; '
                : 'cursor: default !important; ') +
              placementStyle(area)
            "
          >
            <v-icon size="20" color="var(--c-text-on-fill)">link_off</v-icon>
          </v-avatar>
          <span v-if="isOccupancySensor(area)">
            <span v-for="pt in presencePointsFor(area)" :key="'pp-' + area.appId + '-' + pt.id">
              <div
                class="presence-point"
                :style="`top: ${sy(pt.topPx)}px; left: ${sx(pt.leftPx)}px; width: ${14 * scale}px; height: ${14 * scale}px;`"
              ></div>
            </span>
          </span>
        </span>
      </span>
      <!-- a page's own elements, placed in image pixels times `scale`; only
           on the whole house plan, where the offset is 0 -->
      <slot v-if="view.id === 'house'" :scale="scale" :view="view" :loaded="loaded"></slot>
      <img
        :width="sheetWidth"
        :height="sheetHeight"
        :src="viewImage"
        :srcset="viewSrcset"
        :style="imageStyle"
        alt="Map of the building"
        usemap="#image-map"
        rel="preload"
      />
      <!-- a tool's own layer over the house plan or a floor, in the box's
           size, with the house plan's rectangle shown (change `kiosk-plan-tools`, D6) -->
      <div
        v-if="houseLayer"
        class="plan-house-layer"
        :style="`width: ${boxWidth}px; height: ${boxHeight}px`"
      >
        <slot name="house-layer" :width="boxWidth" :height="boxHeight" :rect="view.rect" :view="view"></slot>
      </div>
      <!-- areas of the house shown on the site map, display only -->
      <svg
        v-if="displayPolygons.length"
        class="plan-display-areas"
        :width="boxWidth"
        :height="boxHeight"
      >
        <polygon
          v-for="p in displayPolygons"
          :key="p.key"
          :points="p.points"
          :fill="p.color"
          :fill-opacity="p.opacity"
          :stroke="p.color"
          stroke-width="1"
        ></polygon>
      </svg>
      <!-- dots: every element of the page in the site overview, the house's
           elements inside a garden cut-out; state only, taps go through -->
      <i
        v-for="area in dotAreas"
        :key="'dot-' + area.appId + '-' + (area.index || 0)"
        class="plan-dot"
        :class="'plan-dot--' + dotState(area)"
        :style="dotStyle(area)"
      ></i>
      <div
        v-if="houseFrame"
        class="plan-house-frame"
        :style="houseFrame"
        @click="openView('house')"
      >
        <span>{{ $t('plan.openHouse') }}</span>
      </div>
      <PlanRegionOverlay
        v-if="view.mode === 'dots'"
        mode="full"
        :narrow="plan.narrow"
        :alarmTargets="plan.alarmTargets"
        @select="openView"
      ></PlanRegionOverlay>
      <map name="image-map" v-if="loaded">
        <area
          :style="clickableMap ? '' : 'cursor: default !important; '"
          v-for="(area, i) in getAreasWithCoords()"
          :key="i"
          v-on:click="areaClicked($event, area, false)"
          :alt="area.title"
          :title="area.title"
          href="#"
          :coords="area.coords.map((e) => e * scale).toString()"
          shape="poly"
        />
      </map>
      <div
        v-if="calMode && view.sheet === 'house'"
        class="presence-cal-overlay"
        :style="`width: ${boxWidth}px; height: ${boxHeight}px;`"
        v-on:click="onCalibrationClick"
      >
        <div
          v-if="calClickA"
          class="presence-cal-marker"
          :style="`top: ${sy(calClickA.yPx)}px; left: ${sx(calClickA.xPx)}px;`"
        ></div>
        <div class="presence-cal-hint">
          {{ calClickA ? 'click 2nd point exactly 10m from the first' : 'calibration mode — click first point' }}
        </div>
      </div>
    </div>
    <!-- site overview: the regions with the state of the page's elements -->
    <div v-if="view.mode === 'dots'" class="plan-side plan-region-list">
      <button
        v-for="row in regionRows"
        :key="row.id"
        type="button"
        :class="['plan-region-row', { 'plan-region-row--last': row.last, 'plan-region-row--alarm': row.alarm }]"
        @click="openView(row.id)"
      >
        <b>{{ $t(row.key) }}</b>
        <span :class="{ 'plan-region-row-active': row.active > 0 }">{{ row.text }}</span>
      </button>
    </div>
    <!-- garden: the region's elements of the page as tiles -->
    <div v-if="isGarden" class="plan-side plan-devices">
      <div class="plan-devices-head">{{ $t(viewKey) }}</div>
      <button
        v-for="area in tileAreas"
        :key="'tile-' + area.appId + '-' + (area.index || 0)"
        type="button"
        :class="['plan-device', 'plan-device--' + dotState(area)]"
        @click="areaClicked($event, area, true)"
      >
        <v-icon>{{ dotState(area) === 'error' ? 'link_off' : icon }}</v-icon>
        <span>
          <b>{{ area.title }}</b>
          <small>{{ tileText(area) }}</small>
        </span>
      </button>
      <div v-if="tileAreas.length === 0" class="plan-devices-empty">{{ $t(planKind === 'audio' ? 'plan.noAudioZones' : 'plan.empty') }}</div>
    </div>
    </div>
    <!-- below the plan in every view: the tool's status row, or what the tool
         puts there instead (change `kiosk-plan-tools`, D8/D9) -->
    <div v-if="planEnabled" ref="statusSlot" class="plan-status-slot" :style="view.id === 'house' ? `max-width: ${uncappedWidth}px` : undefined">
      <slot name="status" :view="view" :viewKey="viewKey">
        <div class="plan-status">
          <span
            v-for="item in statusItems"
            :key="item.id"
            :class="['plan-status-item', 'plan-status-item--' + item.id]"
          >
            <i class="plan-status-dot" :style="{ background: item.color, boxShadow: item.edge ? `0 0 0 1px ${item.edge}` : null }"></i>{{ item.text }}: {{ item.count }}
          </span>
          <!-- the whole house plan: one "<floor> aus (n)" per floor with a
               light on, in the floors' order on the plan -->
          <span v-if="floorOffActions.length" class="plan-status-actions">
            <button
              v-for="action in floorOffActions"
              :key="action.id"
              type="button"
              :class="['plan-floor-off', 'plan-floor-off--' + action.id]"
              @click="switchAreasOff(action.areas)"
            >
              <v-icon>power_settings_new</v-icon>
              <span>{{ $t('plan.regionOff', { region: $t(action.key), n: action.areas.length }) }}</span>
            </button>
          </span>
          <span class="plan-status-region">{{ $t(viewKey) }}</span>
        </div>
      </slot>
    </div>
  </span>
</template>

<style lang="scss">
@import '../index.scss';
</style>

<script lang="js">
import BatteryIndicator from '@/components/BatteryIndicator.vue'
import FloorplanDialogFactory from '@/components/floorplan/dialogs/FloorplanDialogFactory.vue'
import { DoubleBufferedObservableMap } from '@/utils/doubleBufferedObservableMap'
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'
import { singleton as overmindUtils, pathsForApplianceType, setPathValue } from '@/utils/overmindUtils'
import { token, cssVar, mapColor } from '@/utils/tokens'
import { SseClient } from '@/utils/sseClient'
import { parsePlanPosition, anchorTransform, anchorFraction } from '@/utils/planPosition'
import {
  SHEETS,
  REGIONS,
  FLOORS,
  regionById,
  floorById,
  floorOf,
  regionOf,
  toSheet,
  boxMiddle,
  contains,
  viewTransform,
  fitInto
} from '@/utils/planGeometry'
import { planView, setView, setNarrow, setRegionAction, NARROW_WIDTH } from '@/utils/planView'
import { isFlooded } from '@/utils/floodState'
import { countElements } from '@/utils/toolCounts'
import { acquire as acquireIntrusion, release as releaseIntrusion, intrusionAlarmStore } from '@/utils/intrusionAlarmState'
import PlanRegionOverlay from '@/components/floorplan/PlanRegionOverlay.vue'
import site1x from '@/assets/plan/site.png'
import site2x from '@/assets/plan/site@2x.png'
import { isHeatPump, heatPumpAlarm, numberOrNull, offlineSince, HEAT_PUMP_CARD_PATHS } from '@/utils/heatPump'
import { orientationFor } from '@/lib/presence/sensorOrientation'
import { specForApp } from '@/lib/presence/sensorSpecs'
import { pxPerMeter, setPxPerMeter } from '@/lib/presence/floorCalibration'

// Width of the column beside a garden cut-out, and beside the site overview
// (design D7).
const DEVICE_COLUMN_PX = 320
const REGION_LIST_PX = 440
// Margin around a floor's rectangle of the house plan on a narrow screen.
const FLOOR_MARGIN_PX = 8
const ZOOM_MS = 200
// how often the offline state is judged without an update
const OFFLINE_CHECK_MS = 15000
// a window contact shows its battery at this level or below (change `refine-kiosk-audio-and-chrome`, D10)
const LOW_CONTACT_BATTERY_PERCENT = 25

const DEBUG_TRANSPORTS = false
const DEBUG_PRESENCE = true
let lastLoggedPresenceKey = ''
let lastLoggedAppForSeq = -1

export default {
  name: 'Floorplan',

  components: {
    FloorplanDialogFactory,
    BatteryIndicator,
    PlanRegionOverlay
  },

  props: {
    displayEnhancedDialog: { default: false },
    icon: {},
    icons: {
      type: Array,
      default () {
        return []
      }
    },
    additionalAreas: {},
    applianceTypeFilter: [],
    classFqnFilter: [],
    clickableMap: { default: true },
    clickableIcons: { default: true },
    colorOn: {},
    colorOff: {},
    colorMiddle: {},
    colorError: {},
    colorGrey: {},
    colorTransparent: {},
    /**
     * Which tool this is, for the state texts: lights, plugs, contact,
     * movement, presence, or audio, which loads no appliances of its own and
     * brings its own layer (openspec change `kiosk-plan-tools`, D6).
     */
    planKind: { type: String, default: 'lights' },
    /** Offer "<region> aus (n)" in the page header for gardens and single floors. */
    regionOff: { type: Boolean, default: false },
    /**
     * Areas on the house plan drawn in the site overview and in the garden
     * cut-outs, display only: `{ key, polygons: [[x, y, x, y, ...]], color }`.
     */
    displayAreas: { type: Array, default: () => [] },
    /** A region's row text and number of active elements, in place of the state count: `(regionId) => { text, active }`. */
    regionSummary: { type: Function, default: null }
  },

  data: () => ({
    sseHandle: null,
    climateSseHandle: null,
    overmindUtils,
    areas: [],
    loaded: false,
    ctx: null,
    appMap: new DoubleBufferedObservableMap(),
    updateSeq: 0,
    appliances: [],
    loading: true,
    fullImgWidth: 1276,
    fullImgHeight: 464,
    imgWidth: 1000,
    imgHeight: 363,
    // the region Haus's width at the full content width, before it is capped
    // by the height (change `fit-house-plan-and-timeline-axis`, D2)
    uncappedWidth: 1000,
    avatarBaseSize: 46,
    readWidth: undefined,
    readHeight: undefined,
    colorOverrides: [],
    calMode: false,
    calClickA: null,
    calClickB: null,
    transportTimestamps: [],
    lagSamples: [],
    lagSampleIdx: 0,
    lastLagProbeAt: 0,
    lagProbeIntervalId: null,
    displayRefreshIntervalId: null,
    displayMsgsPerMin: '0 msgs/min',
    displayLagMs: '0 ms',
    plan: planView,
    intrusion: intrusionAlarmStore,
    intrusionAcquired: false,
    measuredWidth: 1000,
    availHeight: 460,
    // the status slot's height, kept free below the site overview and the gardens
    statusHeight: 36,
    // the zoom of a change of view; not on mount
    zoomReady: false
  }),

  computed: {
    // Regions and the remembered view only on the plan pages (`meta.plan`);
    // anywhere else the whole house plan, as before.
    planEnabled () {
      return !!(this.$route && this.$route.meta && this.$route.meta.plan)
    },
    viewId () {
      return this.planEnabled ? this.plan.view : 'house'
    },
    /** What is shown: a rectangle of one sheet, controls or dots (design D3). */
    view () {
      const id = this.viewId
      if (id === 'overview') {
        return { id, sheet: 'site', rect: { x: 0, y: 0, w: SHEETS.site.w, h: SHEETS.site.h }, mode: 'dots' }
      }
      const region = regionById(id)
      if (region && region.sheet === 'site') {
        return { id, sheet: 'site', rect: region.rect, mode: 'control' }
      }
      const floor = floorById(id)
      if (floor) {
        const m = FLOOR_MARGIN_PX
        const x = Math.max(0, floor.house.x - m)
        const y = Math.max(0, floor.house.y - m)
        const rect = {
          x,
          y,
          w: Math.min(SHEETS.house.w, floor.house.x + floor.house.w + m) - x,
          h: Math.min(SHEETS.house.h, floor.house.y + floor.house.h + m) - y
        }
        return { id, sheet: 'house', rect, mode: 'control', floor: id }
      }
      return { id: 'house', sheet: 'house', rect: { x: 0, y: 0, w: SHEETS.house.w, h: SHEETS.house.h }, mode: 'control' }
    },
    viewKey () {
      const def = regionById(this.view.id) || floorById(this.view.id)
      return def ? def.key : 'plan.overview'
    },
    isGarden () {
      return this.view.sheet === 'site' && this.view.mode === 'control'
    },
    /** Size of the shown sub-map in screen pixels (design D7). */
    viewSize () {
      const v = this.view
      if (v.id === 'house') {
        return { w: this.imgWidth, h: this.imgHeight }
      }
      // every other view: the page's width
      const width = this.measuredWidth
      if (v.floor) {
        return { w: width, h: v.rect.h * width / v.rect.w }
      }
      const narrow = this.plan.narrow
      // the status row below the plan takes its share of the height
      const height = this.availHeight - (this.planEnabled ? this.statusHeight : 0)
      if (v.mode === 'dots') {
        return narrow
          ? fitInto(v.rect, width, Infinity)
          : fitInto(v.rect, Math.max(100, width - REGION_LIST_PX), Math.max(100, height - 8))
      }
      return narrow
        ? fitInto(v.rect, width, Infinity)
        : fitInto(v.rect, Math.max(100, width - DEVICE_COLUMN_PX), Math.max(100, height))
    },
    boxWidth () {
      return this.viewSize.w
    },
    boxHeight () {
      return this.viewSize.h
    },
    transform () {
      return viewTransform(this.view, this.viewSize.w)
    },
    // Screen pixels per image pixel of the shown sheet. For the whole house
    // plan exactly `imgWidth / 1276`, as before regions existed.
    scale () {
      return this.transform.scale
    },
    sheetWidth () {
      return SHEETS[this.view.sheet].w * this.scale
    },
    sheetHeight () {
      return SHEETS[this.view.sheet].h * this.scale
    },
    viewImage () {
      return this.view.sheet === 'house' ? this.$store.state.gui.floorplan : site1x
    },
    viewSrcset () {
      return this.view.sheet === 'house' ? undefined : `${site1x} 1x, ${site2x} 2x`
    },
    layoutClass () {
      if (this.view.id === 'house' || this.view.floor) {
        return 'plan-layout'
      }
      return ['plan-layout', 'plan-layout--side', { 'plan-layout--stacked': this.plan.narrow }]
    },
    // The whole house plan's box is the page's content width (it was the
    // viewport's, 24 px wider than the padded page and cut at the right);
    // every other view is a clipping box of its own size, with the image
    // scaled and shifted inside it. Scale, markers and areas all follow the
    // measured content width.
    boxStyle () {
      if (this.view.id === 'house') {
        // capped by the height: the plan's own width, centred (design D1)
        return this.imgWidth < this.uncappedWidth - 0.5
          ? `position: relative; width: ${this.imgWidth}px; margin-left: auto; margin-right: auto`
          : 'position: relative; width: 100%'
      }
      return `position: relative; width: ${this.boxWidth}px; height: ${this.boxHeight}px; overflow: hidden; isolation: isolate; flex: none`
    },
    imageStyle () {
      if (this.view.id === 'house') {
        // a block: an inline image leaves a line's descent (7 px) below the
        // plan, which the fit by height would not know of (design D1)
        return 'display: block'
      }
      return `position: absolute; left: ${-this.transform.offsetX * this.scale}px; top: ${-this.transform.offsetY * this.scale}px; max-width: none; z-index: -1`
    },
    /** The house plan or one floor: where a tool's own layer is drawn. */
    houseLayer () {
      return !!this.$scopedSlots['house-layer'] && this.view.sheet === 'house' && this.view.mode === 'control'
    },
    /** `displayAreas` on the site map, in screen pixels of the box. */
    displayPolygons () {
      if (this.view.sheet !== 'site' || !this.displayAreas.length) {
        return []
      }
      const out = []
      for (const area of this.displayAreas) {
        area.polygons.forEach((coords, i) => {
          const points = []
          for (let k = 0; k + 1 < coords.length; k += 2) {
            const q = toSheet([coords[k], coords[k + 1]], 'house', 'site')
            if (q) {
              points.push(this.sx(q[0]).toFixed(1) + ',' + this.sy(q[1]).toFixed(1))
            }
          }
          if (points.length >= 3) {
            out.push({ key: area.key + '-' + i, points: points.join(' '), color: area.color, opacity: area.opacity !== undefined ? area.opacity : 0.75 })
          }
        })
      }
      return out
    },
    /** The elements summed up in the status row: those of the view shown, all of them in the site overview. */
    // The tool's map colours (token specs of src/utils/planTools.ts), resolved.
    fillOn () { return mapColor(this.colorOn) },
    fillOff () { return mapColor(this.colorOff) },
    fillMiddle () { return mapColor(this.colorMiddle) },
    fillError () { return mapColor(this.colorError) },
    fillGrey () { return mapColor(this.colorGrey) },
    fillTransparent () { return mapColor(this.colorTransparent) },
    statusAreas () {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const seq = this.updateSeq
      const v = this.view
      const areas = v.mode === 'dots'
        ? this.stateAreas
        : this.visibleAreas.filter((a) => a.appId && !a.secondary)
      return areas.filter((a) => this.appFor(a.appId))
    },
    /**
     * The status row as the legend of the tool's colours (design D9): per
     * state a dot in the colour the map uses for it, the word and the count.
     */
    statusItems () {
      const areas = this.statusAreas
      const count = (fn) => areas.filter(fn).length
      // the counts shared with the overview's tiles (src/utils/toolCounts.ts)
      const counts = countElements(areas.map((a) => ({ state: this.elementState(a), type: this.appFor(a.appId).type })))
      const errors = counts.error
      const items = []
      const add = (id, color, n, always, edge = null) => {
        if (always || n > 0) {
          items.push({ id, color, edge, count: n, text: this.$t('plan.status.' + id) })
        }
      }
      switch (this.planKind) {
        case 'lights':
        case 'plugs':
          add('on', token('--c-on'), counts.on, true)
          // the dark off fill carries its lighter edge, as on the tiles (change `refine-kiosk-audio-and-chrome`, D8)
          add('off', token('--c-off'), counts.off, true, token('--c-off-edge'))
          break
        case 'contact': {
          add('open', this.fillOn, counts.open, true)
          add('tilted', this.fillMiddle, counts.tilted, false)
          add('closed', this.fillOff, counts.closed, false)
          // rooms filled by their temperature (Shelly H&T): the scale itself
          add('temperature', 'linear-gradient(90deg, ' + overmindUtils.tempRawColors.slice(0, 8).join(', ') + ')',
            count((a) => this.isHT(a) && this.elementState(a) !== 'error'), false)
          // the climate cards: one entry per mode colour
          const running = areas.filter((a) => this.isClimate(a) && this.elementState(a) === 'on')
          const modeCount = (name) => running.filter((a) => overmindUtils.getClimateColor(this.appFor(a.appId)) === name).length
          add('heating', token('--c-heat'), modeCount('--c-heat'), false)
          add('cooling', token('--c-cool'), modeCount('--c-cool'), false)
          add('running', token('--c-neutral'), modeCount('--c-neutral'), false)
          break
        }
        case 'movement':
          add('triggered', this.fillOn, counts.on, true)
          break
        case 'presence':
          add('occupied', this.fillOn, counts.on, true)
          break
      }
      // the not-reachable marker on the map (readable-display)
      add('error', token('--c-offline'), errors, false)
      return items
    },
    viewIcons () {
      return this.view.sheet === 'house' && this.view.mode === 'control' ? this.icons : []
    },
    /** Areas drawn and operated in the shown view. */
    visibleAreas () {
      const v = this.view
      if (v.mode !== 'control') {
        return []
      }
      if (v.id === 'house') {
        return this.areas.filter((a) => a.sheet === 'house')
      }
      if (v.floor) {
        return this.areas.filter((a) => a.sheet === 'house' && a.floor === v.floor)
      }
      return this.areas.filter((a) => a.sheet === 'site' && a.region === v.id)
    },
    /** One entry per element of the page that has a state (no page decoration). */
    stateAreas () {
      return this.areas.filter((a) => a.appId && !a.secondary && a.sitePoint)
    },
    dotAreas () {
      const v = this.view
      if (v.mode === 'dots') {
        return this.stateAreas
      }
      if (this.isGarden) {
        return this.stateAreas.filter((a) => a.sheet === 'house' && contains(v.rect, a.sitePoint))
      }
      return []
    },
    // "Haus öffnen" over the ground floor, when it lies well inside a garden cut-out.
    houseFrame () {
      if (!this.isGarden) {
        return null
      }
      const r = this.view.rect
      const g = FLOORS.find((f) => f.id === 'ground').site
      if (!(g.y + g.h > r.y + 40 && g.y < r.y + r.h - 40 && g.x < r.x + r.w)) {
        return null
      }
      return `left: ${this.sx(g.x) - 6}px; top: ${this.sy(g.y) - 6}px; width: ${g.w * this.scale + 12}px; height: ${g.h * this.scale + 12}px`
    },
    tileAreas () {
      return this.isGarden ? this.getAreasWithIcon().filter((a) => a.appId && !a.secondary) : []
    },
    regionRows () {
      return REGIONS.map((r) => {
        const areas = this.stateAreas.filter((a) => a.region === r.id)
        const active = areas.filter((a) => this.isActive(a)).length
        const errors = areas.filter((a) => this.elementState(a) === 'error').length
        const alarm = r.id === 'house'
          ? FLOORS.some((f) => this.plan.alarmTargets.includes(f.id))
          : this.plan.alarmTargets.includes(r.id)
        return {
          id: r.id,
          key: r.key,
          active,
          alarm,
          last: this.plan.last === r.id || (r.id === 'house' && !!floorById(this.plan.last)),
          ...(this.regionSummary ? this.regionSummary(r.id) : { active, text: this.summaryText(areas.length, active, errors) })
        }
      })
    },
    /** Floors and gardens holding an appliance in alarm (design D9). */
    alarmTargets () {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const seq = this.updateSeq
      const inAlarm = this.appliances.filter((a) => a.enabled && a.type === 'FLOOD_SENSOR' && isFlooded(a))
      const st = this.intrusion.state
      if (st && st.active) {
        for (const entry of st.entries) {
          const app = this.appMap.get(entry.applianceId)
          if (app) {
            inAlarm.push(app)
          }
        }
      }
      const targets = new Set()
      for (const app of inAlarm) {
        const { pos, sheet } = parsePlanPosition(app.iconPos)
        if (!pos || pos.length < 2) {
          continue
        }
        const p = [pos[0], pos[1]]
        const target = sheet === 'house' ? floorOf(p).id : regionOf(p, 'site')
        if (target) {
          targets.add(target)
        }
      }
      return [...targets].sort()
    },
    /** The lights a "<region> aus" would switch off (design D10). */
    regionOffAreas () {
      const v = this.view
      if (!this.planEnabled || !this.regionOff || v.mode !== 'control' || !(v.floor || v.sheet === 'site')) {
        return []
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const seq = this.updateSeq
      return this.getAreasWithIcon().filter((a) => a.appId && !a.secondary && this.constructIdFrom(a) && this.elementState(a) === 'on')
    },
    /**
     * The whole house plan has no single region to switch off: one action per
     * floor with a light on, shown in the status row below the plan.
     */
    floorOffActions () {
      const v = this.view
      if (!this.planEnabled || !this.regionOff || v.id !== 'house' || v.mode !== 'control') {
        return []
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const seq = this.updateSeq
      const on = this.getAreasWithIcon().filter((a) => a.appId && !a.secondary && this.constructIdFrom(a) && this.elementState(a) === 'on')
      return FLOORS
        .map((f) => ({ id: f.id, key: f.key, areas: on.filter((a) => a.floor === f.id) }))
        .filter((action) => action.areas.length > 0)
    },
    regionActionInfo () {
      const n = this.regionOffAreas.length
      return n > 0 ? { key: this.viewKey, count: n } : null
    },
    scaleX () {
      return this.imgWidth / this.fullImgWidth
    },
    scaleY () {
      return this.imgHeight / this.fullImgHeight
    },
    /**
     * The room the app's bars take from v-main (header above, audio bar
     * below). The audio bar registers after the plan is mounted, so the first
     * measurement misses it: measure again as soon as it is there, not only
     * after the appliances are loaded. `reCompose` takes the bars' sizes from
     * here, not from v-main's padding, which Vuetify animates.
     */
    appInsets () {
      const a = this.$vuetify.application
      return `${a.top + a.bar}/${a.footer + a.insetFooter + a.bottom}`
    }
  },

  watch: {
    appInsets () {
      // v-main takes the new padding in the next DOM patch
      this.$nextTick(() => this.reCompose())
    },
    // A new view gets a canvas of a new size, which clears it: draw again
    // once Vue applied it, and zoom in.
    viewId () {
      this.$nextTick(() => {
        this.measureStatus()
        this.reCompose()
        this.paint()
        this.zoomIn()
      })
    },
    viewSize () {
      this.$nextTick(() => this.paint())
    },
    alarmTargets: {
      immediate: true,
      handler (targets) {
        if (this.planEnabled && targets.join() !== this.plan.alarmTargets.join()) {
          this.plan.alarmTargets = targets
        }
      }
    },
    regionActionInfo: {
      immediate: true,
      handler (info) {
        if (!this.planEnabled || !this.regionOff) {
          return
        }
        const cur = this.plan.regionAction
        if ((info === null && cur === null) || (info && cur && info.key === cur.key && info.count === cur.count)) {
          return
        }
        setRegionAction(info, this.switchRegionOff)
      }
    },
    updateSeq (newVal) {
      if (DEBUG_TRANSPORTS) {
        // eslint-disable-next-line no-console
        console.debug('[Floorplan updateSeq watch]', { newVal })
      }
    },
    displayEnhancedDialog (newVal, oldVal) {
      if (newVal && !oldVal) {
        this.startActivityIndicator()
      } else if (!newVal && oldVal) {
        this.stopActivityIndicator()
      }
    }
  },

  methods: {
    cssVar,
    mapColor,
    /** Screen x of an image x of the shown sheet, relative to the plan box. */
    sx (x) {
      return (x - this.transform.offsetX) * this.scale
    },
    sy (y) {
      return (y - this.transform.offsetY) * this.scale
    },
    openView (id) {
      setView(id)
    },
    paint () {
      const canvas = this.$refs.canvas
      if (canvas) {
        this.ctx = canvas.getContext('2d')
      }
      if (this.ctx) {
        this.redraw(false)
      }
    },
    // A short zoom on a change of view; none when the device asks for less motion.
    zoomIn () {
      const box = this.$refs.planBox
      if (!box || typeof box.animate !== 'function') {
        return
      }
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return
      }
      // a newly mounted plan (a change of tool) appears without the zoom
      if (!this.zoomReady) {
        return
      }
      box.animate([
        { opacity: 0, transform: 'scale(0.96)' },
        { opacity: 1, transform: 'none' }
      ], { duration: ZOOM_MS, easing: 'ease-out' })
    },
    /**
     * The one answer to "what state is this element in", for the area fill,
     * the icon colour, the dots, the region list, the tiles and "region off"
     * (design D4): on, off, middle, error or none.
     */
    elementState (area) {
      const app = this.appFor(area.appId)
      if (!app) {
        return 'none'
      }
      let st = app.onOffState
      if (Array.isArray(st)) {
        st = st[area.index]
      }
      if (st === 'on' || st === 'off' || st === 'middle' || st === 'error') {
        return st
      }
      return 'none'
    },
    /** Counts as "on" in the page's sense: a light on, a window open, motion. */
    isActive (area) {
      const app = this.appFor(area.appId)
      if (!app || app.type === 'HT') {
        return false
      }
      const st = this.elementState(area)
      if (this.planKind === 'contact') {
        return app.type === 'CONTACT_SENSOR' && (st === 'on' || st === 'middle')
      }
      return st === 'on'
    },
    dotState (area) {
      const app = this.appFor(area.appId)
      if (app && app.type === 'FLOOD_SENSOR' && isFlooded(app)) {
        return 'alarm'
      }
      if (this.isActive(area)) {
        return 'on'
      }
      const st = this.elementState(area)
      return st === 'error' ? 'error' : st === 'none' ? 'none' : 'off'
    },
    dotStyle (area) {
      const p = this.view.sheet === 'site' ? area.sitePoint : toSheet(area.sitePoint, 'site', this.view.sheet)
      if (!p) {
        return 'display: none'
      }
      return `left: ${this.sx(p[0])}px; top: ${this.sy(p[1])}px`
    },
    summaryText (total, active, errors) {
      const kind = 'plan.state.' + this.planKind
      if (total === 0) {
        return this.$t('plan.state.empty')
      }
      let text = active > 0 ? this.$t(kind + '.some', { n: active }) : this.$t(kind + '.none')
      if (errors > 0) {
        text += ' · ' + this.$t('plan.state.errors', { n: errors })
      }
      return text
    },
    tileText (area) {
      const app = this.appFor(area.appId)
      if (app && app.type === 'HT') {
        return this.getTemperatureOf(area) + ' °C · ' + this.getHumidityOf(area) + ' %'
      }
      if (app && app.type === 'CLIMATE') {
        return this.$t('plan.state.' + this.planKind + (this.isOn(area) ? '.on' : '.off')) + ' · ' + this.getClimateRoomTemperatureOf(area) + ' °C'
      }
      if (this.elementState(area) === 'error') {
        return this.$t('plan.state.error')
      }
      if (this.isActive(area)) {
        const power = this.getPowerOf(area)
        const on = this.$t('plan.state.' + this.planKind + '.on')
        return power !== undefined ? on + ' · ' + this.formatPower(power) : on
      }
      return this.$t('plan.state.' + this.planKind + '.off')
    },
    // "<region> aus": the same command a tap sends, for every light that is on.
    // One that fails is reported by the dialog's snackbar; the others go on.
    switchRegionOff () {
      this.switchAreasOff(this.regionOffAreas)
    },
    switchAreasOff (areas) {
      for (const area of areas) {
        const id = this.constructIdFrom(area)
        const ref = id && this.$refs[id] && this.$refs[id][0]
        if (ref && this.allowQuickAction(area)) {
          ref.defaultAction()
        }
      }
    },
    /** Sheet, region, floor and dot point of an area, set once when it is built. */
    placeArea (area) {
      if (area.sheet !== 'site') {
        area.sheet = 'house'
      }
      const hasIcon = Array.isArray(area.iconPos) && area.iconPos.length >= 2
      const point = hasIcon ? [area.iconPos[0], area.iconPos[1]] : boxMiddle(area.coords)
      let center = point
      if (hasIcon) {
        // the middle of the drawn icon, avatarBaseSize image pixels wide
        const f = anchorFraction(area.iconAnchor)
        const half = this.avatarBaseSize
        center = [point[0] + (0.5 - f[0]) * half, point[1] + (0.5 - f[1]) * half]
      }
      area.region = point ? regionOf(point, area.sheet) : (area.sheet === 'house' ? 'house' : undefined)
      area.floor = area.sheet === 'house' && point ? floorOf(point).id : undefined
      area.sitePoint = center ? toSheet(center, area.sheet, 'site') : undefined
      return area
    },
    appFor (id) {
      // Reactive read of updateSeq: every bump in the transport-update callback
      // invalidates template expressions that route through appFor, forcing a
      // Vue-native re-render independent of the ObservableMap.changeTracker path.
      // Assigning to a const prevents dead-code elimination from stripping
      // the property access.
      const seq = this.updateSeq
      if (DEBUG_TRANSPORTS && id === 96 && seq !== lastLoggedAppForSeq) {
        lastLoggedAppForSeq = seq
        // eslint-disable-next-line no-console
        console.debug('[Floorplan appFor]', { id, seq })
      }
      return this.appMap.get(id)
    },
    constructIdFrom (area) {
      if (area.appId === 0) {
        return null
      }
      return 'dialog-' + area.appId + (area.index ? ('-' + area.index) : '')
    },
    /** Height of what stands below the plan; the site views keep room for it. */
    measureStatus () {
      const el = this.$refs.statusSlot
      const h = el ? el.getBoundingClientRect().height : 0
      if (Math.abs(h - this.statusHeight) > 0.5) {
        this.statusHeight = h
        return true
      }
      return false
    },
    reCompose () {
      if (!this.$refs.backgroundMeasurement) {
        return
      }
      const box = this.$refs.backgroundMeasurement.getBoundingClientRect()
      const measured = box.width
      this.measuredWidth = measured
      if (this.planEnabled) {
        setNarrow(measured < NARROW_WIDTH)
      }
      // The room down to the audio bar. v-main's padding is animated when a
      // page changes its bars, so take the bars' final sizes from Vuetify and
      // only the plan's place inside v-main's content from the page.
      const a = this.$vuetify.application
      const main = document.querySelector('.v-main')
      let top = box.top
      if (main) {
        const contentTop = main.getBoundingClientRect().top + (parseFloat(window.getComputedStyle(main).paddingTop) || 0)
        top = a.top + a.bar + (box.top - contentTop)
      }
      const bottom = a.footer + a.insetFooter + a.bottom
      this.availHeight = Math.max(100, window.innerHeight - bottom - top - 12)
      const widthDriven = measured - measured / 30
      this.uncappedWidth = widthDriven
      // From 600 px on, the region Haus also fits the height together with
      // what the tool shows below it (change `fit-house-plan-and-timeline-axis`,
      // D1). The status slot keeps the uncapped width (D2), so its height does
      // not depend on the cap and one pass is stable.
      let nextWidth = widthDriven
      if (this.planEnabled && !this.plan.narrow) {
        const room = Math.max(100, this.availHeight - this.statusHeight)
        nextWidth = Math.min(widthDriven, room * this.fullImgWidth / this.fullImgHeight)
      }
      const nextHeight = this.fullImgHeight * (nextWidth / this.fullImgWidth)
      const sizeChanged = nextWidth !== this.imgWidth || nextHeight !== this.imgHeight
      if (nextWidth !== this.imgWidth) {
        this.imgWidth = nextWidth
      }
      if (nextHeight !== this.imgHeight) {
        this.imgHeight = nextHeight
      }
      // Writing to <canvas> width/height attrs clears the pixel buffer, and
      // Vue applies those attrs in the next DOM patch. Defer the redraw so it
      // runs after the wipe, not before.
      if (sizeChanged) {
        this.$nextTick(this.paint)
      } else {
        this.paint()
      }
    },
    displayBattery (area) {
      const app = this.appFor(area.appId)
      if (app === undefined) {
        return false
      }
      return app.batteryDriven || this.isHT(area)
    },
    /**
     * A window contact shows its battery only when it needs attention: at 25 %
     * or below, or with no known level (change `refine-kiosk-audio-and-chrome`,
     * D10). Its detail dialog shows the level at every level; other battery
     * devices keep their mark.
     */
    batteryNeedsMark (area) {
      const app = this.appFor(area.appId)
      if (!app || app.type !== 'CONTACT_SENSOR') {
        return true
      }
      const batteries = app.state && app.state.batteries
      const level = Number.parseFloat(batteries && batteries[0] ? batteries[0].batteryLevel : undefined)
      return !Number.isFinite(level) || Math.round(level * 100) <= LOW_CONTACT_BATTERY_PERCENT
    },
    isHT (area) {
      const app = this.appFor(area.appId)
      if (app === undefined) {
        return false
      }
      return app.classFqn === 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyHTAppliance' ||
        app.classFqn === 'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyPlusHTAppliance'
    },
    isClimate (area) {
      const app = this.appFor(area.appId)
      return !!app && app.type === 'CLIMATE'
    },
    isFlood (area) {
      const app = this.appFor(area.appId)
      return !!app && app.type === 'FLOOD_SENSOR'
    },
    isHeatPump (area) {
      return isHeatPump(this.appFor(area.appId))
    },
    heatPumpAlarmOf (area) {
      return heatPumpAlarm(this.appFor(area.appId))
    },
    /** Why the card is red, in words; the brake has its lock symbol instead. */
    heatPumpReasonOf (area) {
      switch (this.heatPumpAlarmOf(area)) {
        case 'bridge':
          return this.$t('page.kiosk.heatPump.cardBridge')
        case 'stale': {
          const time = offlineSince(this.appFor(area.appId), this.$i18n.locale)
          return time === null ? this.$t('page.kiosk.heatPump.cardOffline') : this.$t('page.kiosk.heatPump.cardOfflineSince', { time })
        }
      }
      return ''
    },
    heatPumpColorOf (area) {
      if (this.heatPumpAlarmOf(area)) {
        return cssVar('--c-error')
      }
      const state = this.appFor(area.appId).state
      return cssVar(state && state.operatingProgram === 'heating' ? '--c-heat' : '--c-info')
    },
    heatPumpProgramIconOf (area) {
      const state = this.appFor(area.appId).state
      switch (state && state.operatingProgram) {
        case 'heating':
          return 'local_fire_department'
        case 'hotWater':
          return 'water_drop'
        case 'off':
          return 'power_settings_new'
      }
      return null
    },
    // An unknown program code is shown as it is, a missing one as "–".
    heatPumpProgramTextOf (area) {
      const state = this.appFor(area.appId).state
      const p = state ? state.operatingProgram : undefined
      return p === undefined || p === null || p === '' ? '–' : String(p)
    },
    getHeatPumpTemperatureOf (area, field) {
      const app = this.appFor(area.appId)
      return overmindUtils.formatClimateTemperature(app && app.state ? app.state[field] : undefined, this.$i18n.locale)
    },
    getHeatPumpLevelOf (area) {
      const app = this.appFor(area.appId)
      const level = numberOrNull(app && app.state ? app.state.ventilationLevel : undefined)
      return level === null ? '–' : String(level)
    },
    getClimateRoomTemperatureOf (area) {
      const app = this.appFor(area.appId)
      return overmindUtils.formatClimateTemperature(app && app.state ? app.state.roomTemperature : undefined, this.$i18n.locale)
    },
    // The set point is a target, not a measurement: only shown while the unit
    // is on and still working towards it. Heating with the room already at or
    // above the set point (or cooling with it at or below) reads like a unit that is off.
    showClimateSetTemperature (area) {
      if (!this.isOn(area) || this.getClimateSetTemperatureOf(area) === '–') {
        return false
      }
      const state = this.appFor(area.appId).state
      const room = Number.parseFloat(state.roomTemperature)
      const set = Number.parseFloat(state.setTemperature)
      if (!Number.isFinite(room)) {
        return true
      }
      if (state.mode === 'heat' && room >= set) {
        return false
      }
      if (state.mode === 'cool' && room <= set) {
        return false
      }
      return true
    },
    getClimateSetTemperatureOf (area) {
      const app = this.appFor(area.appId)
      return overmindUtils.formatClimateTemperature(app && app.state ? app.state.setTemperature : undefined, this.$i18n.locale)
    },
    getBatteryLevelColor (id) {
      const app = this.appFor(id)
      if (app.state.hasExternalPower) {
        return overmindUtils.getBatteryColor(100)
      }
      return overmindUtils.getBatteryColor(Math.round(app.state.batteries[0].batteryLevel * 100))
    },
    getTemperatureOf (area) {
      const app = this.appFor(area.appId)
      if (app === undefined) {
        return undefined
      }
      const t = overmindUtils.getTemperature(app)
      return t === undefined ? undefined : overmindUtils.formatClimateTemperature(t, this.$i18n.locale)
    },
    getHumidityOf (area) {
      const app = this.appFor(area.appId)
      if (app === undefined) {
        return undefined
      }
      const h = overmindUtils.getHumidity(app)
      return h === undefined ? undefined : overmindUtils.formatNumber(h, 1, true, this.$i18n.locale)
    },
    allowQuickAction (area) {
      const app = this.appFor(area.appId)
      if (app === undefined) {
        return false
      }
      return app.switchable === undefined || app.switchable === null || app.switchable === 'TRUE'
    },
    getOuterRingColor (area) {
      const app = this.appFor(area.appId)
      if (!app) {
        return 'transparent'
      }
      const override = this.colorOverrides.find((e) => e.id === area.appId && e.index === area.index)
      if (override) {
        return 'grey'
      }
      let st = app.onOffState
      if (Array.isArray(st)) {
        st = st[area.index]
      }
      if (st === 'on') {
        return 'off'
      }
      if (st === 'off') {
        return 'on'
      }
      return 'transparent'
    },
    displayWatts (area) {
      return this.isOn(area) && this.getPowerOf(area, area.index) !== undefined
    },
    formatPower (p) {
      return overmindUtils.formatPower(p, false, this.$i18n.locale)
    },
    // "1,15 kW" → ['1,15', 'kW']: value and unit in their own sizes
    powerParts (p) {
      const text = this.formatPower(p)
      const i = text.lastIndexOf(' ')
      return i < 0 ? [text, ''] : [text.slice(0, i), text.slice(i + 1)]
    },
    getPowerOf (area) {
      const app = this.appFor(area.appId)
      if (app === undefined) {
        return undefined
      }
      return overmindUtils.getPowerOf(app, area.index)
    },
    getAreasWithIcon () {
      return this.visibleAreas.filter(a => a.iconPos && a.iconPos[0] && a.iconPos[1])
    },
    isOccupancySensor (area) {
      const app = this.appFor(area.appId)
      return !!app && app.type === 'OCCUPANCY_SENSOR'
    },
    coverageEllipseFor (area) {
      const app = this.appFor(area.appId)
      if (!app || !area.iconPos || area.iconPos[0] === undefined || area.iconPos[1] === undefined) {
        return null
      }
      // pxPerMeter belongs to the house plan; a sensor in the garden is drawn as its icon only
      if (area.sheet !== 'house') {
        return null
      }
      const spec = specForApp(app)
      if (!spec) {
        return null
      }
      const ppm = pxPerMeter()
      const orientation = orientationFor(area.appId)
      const half = this.avatarBaseSize / 2
      const wider = Math.max(spec.hFovDeg, spec.vFovDeg)
      const narrower = Math.min(spec.hFovDeg, spec.vFovDeg)
      // Asymmetric ellipse: full range along the wider-FOV axis (sensor +y),
      // proportionally shorter along the narrower-FOV axis (sensor +x).
      const ryM = spec.rangeM
      const rxM = spec.rangeM * (narrower / wider)
      return {
        leftPx: area.iconPos[0] + half,
        topPx: area.iconPos[1] + half,
        widthPx: 2 * rxM * ppm,
        heightPx: 2 * ryM * ppm,
        yawDeg: orientation.yawDeg
      }
    },
    onCalibrationClick (event) {
      if (!this.calMode) {
        return
      }
      event.preventDefault()
      event.stopPropagation()
      const target = event.currentTarget
      const rect = target.getBoundingClientRect()
      const xScreen = event.clientX - rect.left
      const yScreen = event.clientY - rect.top
      const point = { xPx: xScreen / this.scale + this.transform.offsetX, yPx: yScreen / this.scale + this.transform.offsetY }
      if (!this.calClickA) {
        this.calClickA = point
        this.calClickB = null
        // eslint-disable-next-line no-console
        console.info('[calibration] click 1 captured at', point, '— click the second point exactly 10m away')
        return
      }
      this.calClickB = point
      const dx = point.xPx - this.calClickA.xPx
      const dy = point.yPx - this.calClickA.yPx
      const distancePx = Math.sqrt(dx * dx + dy * dy)
      const result = distancePx / 10
      setPxPerMeter(result)
      // eslint-disable-next-line no-console
      console.info('[calibration] pxPerMeter=' + result.toFixed(2) + ' (saved to localStorage). Promote to floorCalibration.ts when ready.')
      this.calClickA = null
      this.calClickB = null
      this.updateSeq += 1
      this.redraw(false)
    },
    presencePointsFor (area) {
      const app = this.appFor(area.appId)
      if (!app || !area.iconPos || area.iconPos[0] === undefined || area.iconPos[1] === undefined) {
        return []
      }
      if (app.onOffState === 'error' || area.sheet !== 'house') {
        return []
      }
      const presence0 = app.state && app.state.presences && app.state.presences[0]
      if (!presence0 || presence0.presence !== true) {
        return []
      }
      const objects = presence0.objects
      if (!Array.isArray(objects) || objects.length === 0) {
        return []
      }
      const orientation = orientationFor(area.appId)
      const yawRad = (orientation.yawDeg * Math.PI) / 180
      const cosY = Math.cos(yawRad)
      const sinY = Math.sin(yawRad)
      const half = this.avatarBaseSize / 2
      const ix = area.iconPos[0] + half
      const iy = area.iconPos[1] + half
      const ppm = pxPerMeter()
      const points = []
      for (let i = 0; i < objects.length; i++) {
        const obj = objects[i]
        if (!obj || typeof obj.x !== 'number' || typeof obj.y !== 'number') {
          continue
        }
        const dx = (cosY * obj.x - sinY * obj.y) * ppm
        // Plan-Y is screen-down (matches iconPos convention); sensor +y points away
        // from the sensor face into the room — we mirror it onto plan-Y so that a
        // target with positive sensor-y sits "below" the sensor icon on the plan.
        const dy = (sinY * obj.x + cosY * obj.y) * ppm
        const leftPx = ix + dx
        const topPx = iy + dy
        if (DEBUG_PRESENCE) {
          const key = area.appId + ':' + i + ':' + obj.x + ':' + obj.y
          if (key !== lastLoggedPresenceKey) {
            lastLoggedPresenceKey = key
            // eslint-disable-next-line no-console
            console.debug('[presence-pt]', {
              appId: area.appId,
              i,
              objX: obj.x,
              objY: obj.y,
              ppm,
              yawDeg: orientation.yawDeg,
              dxUnscaled: dx,
              dyUnscaled: dy,
              ixUnscaled: ix,
              iyUnscaled: iy,
              leftPxUnscaled: leftPx,
              topPxUnscaled: topPx,
              scale: this.scale,
              leftScreen: leftPx * this.scale,
              topScreen: topPx * this.scale
            })
          }
        }
        points.push({
          id: obj.id !== undefined && obj.id !== null ? obj.id : i,
          leftPx,
          topPx
        })
      }
      return points
    },
    getAreasWithCoords () {
      return this.visibleAreas.filter(a => this.hasCoords(a))
    },
    hasCoords (area) {
      return area.coords
    },
    areaClicked (event, area, iconClicked) {
      event.preventDefault()
      if (area.appId === 0) {
        return
      }
      const app = this.appFor(area.appId)
      if (!app) {
        return
      }
      if ((!iconClicked && !this.clickableMap) || (iconClicked && !this.clickableIcons)) {
        return
      }
      this.redraw(false)
      if (this.constructIdFrom(area)) {
        if (this.displayEnhancedDialog) {
          this.$refs[this.constructIdFrom(area)][0].show()
        } else {
          if (this.allowQuickAction(area)) {
            this.$refs[this.constructIdFrom(area)][0].defaultAction()
          }
        }
      }
    },
    redraw (reset) {
      if (reset) {
        this.colorOverrides = []
      }
      for (const area of this.areas) {
        const item = this.appFor(area.appId)
        overmindUtils.addOnOffStateTo(item, area.index)
      }
      if (!this.ctx) {
        return
      }
      this.ctx.clearRect(0, 0, this.boxWidth, this.boxHeight)
      for (const area of this.getAreasWithCoords()) {
        this.ctx.beginPath()
        this.ctx.moveTo(this.sx(area.coords[0]), this.sy(area.coords[1]))
        for (let item = 2; item < area.coords.length - 1; item += 2) {
          this.ctx.lineTo(this.sx(area.coords[item]), this.sy(area.coords[item + 1]))
        }
        this.ctx.closePath()
        const app = this.appFor(area.appId)
        if (!app) {
          this.ctx.fillStyle = this.fillTransparent
        } else {
          const st = this.elementState(area)
          const override = this.colorOverrides.find((e) => e.id === area.appId && e.index === area.index)
          if (override) {
            this.ctx.fillStyle = this.fillGrey
          } else {
            if (app.colorPalette) {
              this.ctx.fillStyle = app.colorPalette()
            } else {
              switch (st) {
                case 'none':
                  this.ctx.fillStyle = this.fillTransparent
                  break
                case 'on':
                  this.ctx.fillStyle = this.fillOn
                  break
                case 'middle':
                  this.ctx.fillStyle = this.fillMiddle
                  break
                case 'off':
                  this.ctx.fillStyle = this.fillOff
                  break
                case 'error':
                  this.ctx.fillStyle = this.fillError
              }
            }
          }
        }
        this.ctx.fill()
      }
    },
    async getAppliances (showLoadingProgress) {
      this.loading = showLoadingProgress

      const appliances = []
      const newAreas = []
      const response = await appliancesService.getList()
      response.entries.forEach(element => {
        overmindUtils.parseState(element)
        overmindUtils.parseConfig(element)
        appliances.push(element)
      })
      // Resolve appliance-groups for initial render: the group inherits the first
      // child's state/type/classFqn so display logic can treat it uniformly.
      // `lastTimeOnline` is the freshest across all children — a group is online
      // if any child is. Live updates arrive via `representsGroups` on
      // transport-update triples and via the anyChildToGroupIds mirror below.
      for (const appliance of appliances) {
        if ((appliance.type === 'GROUP_PARALLEL' || appliance.type === 'GROUP_SERIAL') && appliance.config && appliance.config.applianceIds) {
          let firstChildResolved = false
          let freshestLastTimeOnline = null
          for (const id of appliance.config.applianceIds) {
            const subApp = await appliancesService.getById(id)
            overmindUtils.parseState(subApp)
            overmindUtils.parseConfig(subApp)
            if (!firstChildResolved) {
              appliance.lastTimeSetup = subApp.lastTimeSetup
              appliance.state = subApp.state
              appliance.type = subApp.type
              appliance.classFqn = subApp.classFqn
              firstChildResolved = true
            }
            if (subApp.lastTimeOnline && (!freshestLastTimeOnline || subApp.lastTimeOnline > freshestLastTimeOnline)) {
              freshestLastTimeOnline = subApp.lastTimeOnline
            }
          }
          appliance.lastTimeOnline = freshestLastTimeOnline
        }
      }
      appliances.sort((a, b) => (a.name > b.name) ? 1 : -1)
      this.appliances = appliances
      this.appMap.backingMap.clear()
      for (const element of this.appliances) {
        this.appMap.backingMap.set(element.id, element)
      }
      const filtered = this.appliances.filter((a) => a.enabled && ((this.applianceTypeFilter !== undefined && this.applianceTypeFilter.find((e) => e === a.usageType || e === a.type)) || (this.classFqnFilter !== undefined && this.classFqnFilter.find((e) => e === a.classFqn))))
      if (filtered) {
        filtered.forEach(app => {
          // A position may carry an anchor after x and y ("x,y,TR") and the
          // sheet mark G in front ("G,x,y,TR"): then it is on the site map.
          // An area is on the sheet of its position; the second area on that
          // of the second position when there is one (spec plan-site-coordinates).
          const { pos: iconPos, sheet: iconSheet, anchor: iconAnchor } = parsePlanPosition(app.iconPos)
          const { pos: icon1Pos, sheet: icon1Sheet, anchor: icon1Anchor } = parsePlanPosition(app.iconPos1)
          const sheet1 = app.iconPos1 ? icon1Sheet : iconSheet
          if (app.type === 'RELAY_DUAL') {
            newAreas.push({
              title: app.config.relay1Name,
              appId: app.id,
              index: 0,
              iconPos: iconPos,
              iconAnchor: iconAnchor,
              sheet: iconSheet,
              coords: this.parseNumberArray(app.imgMapCoords)
            })
            newAreas.push({
              title: app.config.relay2Name,
              appId: app.id,
              index: 1,
              iconPos: icon1Pos,
              iconAnchor: icon1Anchor,
              sheet: sheet1,
              coords: this.parseNumberArray(app.imgMapCoords1)
            })
          } else {
            newAreas.push({
              title: app.name,
              appId: app.id,
              iconPos: iconPos,
              iconAnchor: iconAnchor,
              sheet: iconSheet,
              coords: this.parseNumberArray(app.imgMapCoords)
            })
            // A second area of the same light, e.g. a staircase drawn on both
            // floors. No icon of its own: a tap reaches the first area's dialog.
            const coords1 = this.parseNumberArray(app.imgMapCoords1)
            if (coords1 && coords1.length >= 6) {
              newAreas.push({
                title: app.name,
                appId: app.id,
                sheet: sheet1,
                secondary: true,
                coords: coords1
              })
            }
          }
        })
      }
      // a page's own areas are on the house plan unless they say otherwise
      this.additionalAreas.forEach(area => {
        newAreas.push(Object.assign({}, area))
      })
      newAreas.forEach(area => this.placeArea(area))
      this.appMap.swap()
      this.areas = newAreas
      this.redraw(true)
      this.loading = false
      this.loaded = true
    },
    /**
     * Where an area's element is drawn: the scaled plan point, moved back by
     * the element's own size so that the area's anchor point lies on it.
     * Without an anchor (TL) the top-left corner sits on the point.
     */
    placementStyle (area) {
      const transform = anchorTransform(area.iconAnchor)
      return `position: absolute; top: ${this.sy(area.iconPos[1])}px; left: ${this.sx(area.iconPos[0])}px` +
        (transform ? `; transform: ${transform}` : '')
    },
    parseNumberArray (a) {
      if (!a) {
        return undefined
      }
      return a.split(',').filter(x => x.trim().length && !isNaN(x)).map(Number)
    },
    isError (area) {
      const app = this.appFor(area.appId)
      if (!app) {
        return true
      }
      let st = app.onOffState
      if (Array.isArray(st)) {
        st = st[area.index]
      }
      if (st === 'error') {
        return true
      }
      return false
    },
    // The marker's fill: on and off from the tokens, a neutral surface for an
    // element without state or with a colour override.
    markerColor (area) {
      const c = this.getColor(area)
      if (c === 'on' || c === 'off') {
        return cssVar('--c-' + c)
      }
      return cssVar('--c-surface-3')
    },
    getColor (area) {
      const app = this.appFor(area.appId)
      if (!app) {
        return 'transparent'
      }
      const override = this.colorOverrides.find((e) => e.id === area.appId && e.index === area.index)
      if (override) {
        return 'grey'
      }
      const state = this.elementState(area)
      if (state === 'on' || state === 'off') {
        return state
      }
      if (app && app.state && app.iconPos1) {
        if (app.state[app.iconPos1] > 0) {
          return 'on'
        } else {
          return 'off'
        }
      }
      return 'transparent'
    },
    isOn (area) {
      const app = this.appFor(area.appId)
      if (!app) {
        return false
      }
      let st = app.onOffState
      if (Array.isArray(st)) {
        st = st[area.index]
      }
      if (st === 'on') {
        return true
      }
      if (app && app.state && app.iconPos1 && app.state[app.iconPos1] > 0) {
        return true
      }
      return false
    },
    startActivityIndicator () {
      this.transportTimestamps = []
      this.lagSamples = new Array(600).fill(0)
      this.lagSampleIdx = 0
      this.lastLagProbeAt = Date.now()
      this.lagProbeIntervalId = window.setInterval(this.probeLag, 100)
      this.displayRefreshIntervalId = window.setInterval(this.refreshActivityDisplay, 1000)
      this.refreshActivityDisplay()
    },
    stopActivityIndicator () {
      if (this.lagProbeIntervalId !== null) {
        window.clearInterval(this.lagProbeIntervalId)
        this.lagProbeIntervalId = null
      }
      if (this.displayRefreshIntervalId !== null) {
        window.clearInterval(this.displayRefreshIntervalId)
        this.displayRefreshIntervalId = null
      }
    },
    probeLag () {
      const now = Date.now()
      const delay = Math.max(0, now - this.lastLagProbeAt - 100)
      this.lagSamples[this.lagSampleIdx] = delay
      this.lagSampleIdx = (this.lagSampleIdx + 1) % 600
      this.lastLagProbeAt = now
    },
    refreshActivityDisplay () {
      const cutoff = Date.now() - 60000
      while (this.transportTimestamps.length > 0 && this.transportTimestamps[0] < cutoff) {
        this.transportTimestamps.shift()
      }
      const msgs = this.transportTimestamps.length
      let sum = 0
      let populated = 0
      for (let i = 0; i < this.lagSamples.length; i += 1) {
        const v = this.lagSamples[i]
        if (v !== undefined) {
          sum += v
          populated += 1
        }
      }
      const lagAvg = populated > 0 ? Math.round(sum / populated) : 0
      this.displayMsgsPerMin = `${msgs} msgs/min`
      this.displayLagMs = `${lagAvg} ms`
    }
  },

  async mounted () {
    try {
      this.calMode = new URLSearchParams(window.location.search).get('cal') === '1'
    } catch {
      this.calMode = false
    }
    if (this.planEnabled) {
      acquireIntrusion()
      this.intrusionAcquired = true
    }
    this.measureStatus()
    if (this.$refs.statusSlot && typeof ResizeObserver !== 'undefined') {
      // a row appearing below the plan resizes the region Haus (design D1)
      this.statusObserver = new ResizeObserver(() => {
        if (this.measureStatus()) {
          this.reCompose()
        }
      })
      this.statusObserver.observe(this.$refs.statusSlot)
    }
    this.reCompose()
    if (this.planKind === 'audio') {
      // the Audio tool draws its own layer and loads no appliances (design D6);
      // measured once more when the bars are laid out, as after a load
      this.loading = false
      this.loaded = true
      this.zoomReady = true
      this.remeasureTimer = setTimeout(() => {
        this.remeasureTimer = null
        this.reCompose()
      }, 300)
      return
    }
    // Offline is judged by the clock, not only when an update arrives (change
    // `audio-home-and-stale-values`, D6a). Before the first await, so that a
    // page left while loading still clears it.
    this.offlineTimer = setInterval(() => {
      this.updateSeq += 1
      this.redraw(false)
    }, OFFLINE_CHECK_MS)
    await this.getAppliances(true)
    this.reCompose()
    this.zoomReady = true

    const seen = new Set()
    const perAppliance = []
    // Climate units and water sensors get their own transport without
    // minValueDelta: the 1.0 threshold of the plan transport would swallow
    // 0.5 °C set-point steps and every change of the battery level (0 to 1).
    const climatePerAppliance = []
    const primaryChildToGroupIds = new Map()
    const anyChildToGroupIds = new Map()
    const groupChildPower = new Map()
    for (const area of this.areas) {
      if (!area.appId || seen.has(area.appId)) {
        continue
      }
      seen.add(area.appId)
      const app = this.appFor(area.appId)
      if (!app) {
        continue
      }
      if (app.config && Array.isArray(app.config.applianceIds) && app.config.applianceIds.length > 0) {
        const primaryChildId = app.config.applianceIds[0]
        if (!primaryChildToGroupIds.has(primaryChildId)) {
          primaryChildToGroupIds.set(primaryChildId, new Set())
        }
        primaryChildToGroupIds.get(primaryChildId).add(app.id)
        for (const childId of app.config.applianceIds) {
          if (!anyChildToGroupIds.has(childId)) {
            anyChildToGroupIds.set(childId, new Set())
          }
          anyChildToGroupIds.get(childId).add(app.id)
        }
        groupChildPower.set(app.id, new Map())
      }
      // The heat pump has no `type`: its card picks its own fields.
      const paths = isHeatPump(app) ? HEAT_PUMP_CARD_PATHS.slice() : pathsForApplianceType(app.type, 'compact')
      if (paths.length === 0) {
        continue
      }
      if (app.type === 'CLIMATE' || app.type === 'FLOOD_SENSOR' || isHeatPump(app)) {
        climatePerAppliance.push({ applianceId: area.appId, paths })
        continue
      }
      perAppliance.push({ applianceId: area.appId, paths })
    }
    // Every water sensor is kept live on every plan page, so that a flood
    // pulses in the site overview and the minimap whatever the page shows.
    if (this.planEnabled) {
      for (const app of this.appliances) {
        if (app.enabled && app.type === 'FLOOD_SENSOR' && !seen.has(app.id)) {
          seen.add(app.id)
          const paths = pathsForApplianceType(app.type, 'compact')
          if (paths.length > 0) {
            climatePerAppliance.push({ applianceId: app.id, paths })
          }
        }
      }
    }
    if (perAppliance.length === 0 && climatePerAppliance.length === 0) {
      return
    }
    const writePath = (targetApp, path, value, applianceId) => {
      if (DEBUG_TRANSPORTS) {
        // eslint-disable-next-line no-console
        console.debug('[Floorplan writePath]', { applianceId, path, value, matched: !!targetApp })
      }
      if (!targetApp) {
        return
      }
      if (path === 'lastTimeOnline') {
        // Never regress lastTimeOnline to a falsy value. Groups in particular
        // have a NULL stored lastTimeOnline that the backend re-emits on the
        // initial transport-update batch — without this guard it would wipe
        // the value derived from children at register-time and flip the group
        // to 'error' until a real child heartbeat arrives.
        if (value) {
          this.$set(targetApp, 'lastTimeOnline', value)
        }
        return
      }
      if (!targetApp.state) {
        this.$set(targetApp, 'state', {})
      }
      setPathValue(targetApp.state, path, value)
    }
    const onTransportUpdate = (payload) => {
      if (!payload || !payload.values) {
        return
      }
      if (this.displayEnhancedDialog) {
        this.transportTimestamps.push(Date.now())
      }
      if (DEBUG_TRANSPORTS) {
        const firstTwo = payload.values.slice(0, 2).map(t => ({
          applianceId: t.applianceId,
          path: t.path,
          value: t.value,
          representsGroups: t.representsGroups
        }))
        // eslint-disable-next-line no-console
        console.debug('[Floorplan transport-update]', {
          sseHandleId: this.sseHandle ? this.sseHandle.id : null,
          count: payload.values.length,
          firstTwo
        })
      }
      for (const triple of payload.values) {
        writePath(this.appMap.get(triple.applianceId), triple.path, triple.value, triple.applianceId)
        if (Array.isArray(triple.representsGroups)) {
          for (const gid of triple.representsGroups) {
            writePath(this.appMap.get(gid), triple.path, triple.value, gid)
          }
        }
        const powerMatch = triple.path.match(/^relays\[(\d+)\]\.power$/)
        if (powerMatch) {
          // Aggregate relay power across all children of each containing group.
          const relayIdx = Number(powerMatch[1])
          const groups = anyChildToGroupIds.get(triple.applianceId)
          if (groups) {
            for (const gid of groups) {
              const perGroup = groupChildPower.get(gid)
              if (!perGroup.has(triple.applianceId)) {
                perGroup.set(triple.applianceId, new Map())
              }
              perGroup.get(triple.applianceId).set(relayIdx, Number(triple.value) || 0)
              let sum = 0
              for (const perChild of perGroup.values()) {
                const v = perChild.get(relayIdx)
                if (v !== undefined) {
                  sum += v
                }
              }
              writePath(this.appMap.get(gid), triple.path, sum, gid)
            }
          }
        } else if (triple.path === 'lastTimeOnline') {
          // lastTimeOnline mirrors from ANY child (a group is online if any
          // child is), with newer-wins so an out-of-order older heartbeat
          // from a less-recent child can't regress the group.
          const groups = anyChildToGroupIds.get(triple.applianceId)
          if (groups) {
            for (const gid of groups) {
              const groupApp = this.appMap.get(gid)
              if (groupApp && (!groupApp.lastTimeOnline || triple.value > groupApp.lastTimeOnline)) {
                writePath(groupApp, triple.path, triple.value, gid)
              }
            }
          }
        } else {
          // Other non-aggregate paths mirror from the primary child only,
          // matching the initial-state copy in getAppliances() — preserves
          // the display-uniformity contract for state.relays[0].state etc.
          const groups = primaryChildToGroupIds.get(triple.applianceId)
          if (groups) {
            for (const gid of groups) {
              writePath(this.appMap.get(gid), triple.path, triple.value, gid)
            }
          }
        }
      }
      this.updateSeq += 1
      this.redraw(false)
    }
    if (perAppliance.length > 0) {
      this.sseHandle = await SseClient.getInstance().registerTransport({
        minInterval: 1000,
        minValueDelta: 1.0,
        selection: { perAppliance }
      }, onTransportUpdate)
    }
    if (climatePerAppliance.length > 0) {
      this.climateSseHandle = await SseClient.getInstance().registerTransport({
        minInterval: 1000,
        selection: { perAppliance: climatePerAppliance }
      }, onTransportUpdate)
    }
    if (DEBUG_TRANSPORTS) {
      // eslint-disable-next-line no-console
      console.debug('[Floorplan mounted]', { sseHandleId: this.sseHandle ? this.sseHandle.id : null })
    }
    if (this.displayEnhancedDialog) {
      this.startActivityIndicator()
    }
  },

  beforeDestroy () {
    if (DEBUG_TRANSPORTS) {
      // eslint-disable-next-line no-console
      console.debug('[Floorplan beforeDestroy]', { sseHandleId: this.sseHandle ? this.sseHandle.id : null })
    }
    this.stopActivityIndicator()
    if (this.offlineTimer) {
      clearInterval(this.offlineTimer)
      this.offlineTimer = null
    }
    if (this.remeasureTimer) {
      clearTimeout(this.remeasureTimer)
      this.remeasureTimer = null
    }
    if (this.statusObserver) {
      this.statusObserver.disconnect()
      this.statusObserver = null
    }
    // a change of tool closes an open detail dialog (change `kiosk-plan-tools`)
    for (const key of Object.keys(this.$refs)) {
      if (key.startsWith('dialog-')) {
        const refs = this.$refs[key]
        const dialog = Array.isArray(refs) ? refs[0] : refs
        if (dialog && dialog.dialogOpen) {
          dialog.dialogOpen = false
        }
      }
    }
    if (this.intrusionAcquired) {
      releaseIntrusion()
      this.intrusionAcquired = false
    }
    if (this.planEnabled) {
      if (this.regionOff) {
        setRegionAction(null, null)
      }
      this.plan.alarmTargets = []
    }
    if (this.sseHandle) {
      SseClient.getInstance().unregisterTransport(this.sseHandle)
      this.sseHandle = null
    }
    if (this.climateSseHandle) {
      SseClient.getInstance().unregisterTransport(this.climateSseHandle)
      this.climateSseHandle = null
    }
  }
}
</script>

<style lang="scss">
@import '../index.scss';

// Markers of lights and plugs (readable-display, D6): on is a filled
// circle, off has a 2 px edge as well, so the two differ without colour. A
// marker that cannot be operated here is dimmed.
.v-avatar.plan-marker--off {
  box-shadow: inset 0 0 0 2px var(--c-off-edge);
}

.v-avatar.plan-marker--offline {
  box-shadow: inset 0 0 0 1px var(--c-border);
}

.v-avatar.plan-marker--passive {
  filter: brightness(0.75);
}

.plan-watts {
  white-space: nowrap;
  color: var(--c-text-on-fill);
}

// A power value wider than its circle ("7,64 W" in a 36 px circle on the
// tablet) is not cut off: the value becomes a pill of the marker's colour,
// centred on the circle, as high as the circle and at least as wide.
.v-avatar.plan-marker--watts {
  overflow: visible;

  .plan-watts {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    min-width: 100%;
    padding: 0 4px;
    border-radius: 999px;
    background: inherit;
    box-shadow: inherit;
  }
}

// Text on the plan (readable-display): values 14 px, units 12 px.
.plan-value {
  font-size: var(--fs-14);
}

.plan-unit {
  font-size: var(--fs-12);
}

// Cards drawn on the plan (HT sensor, climate unit): tight rows, so the card
// covers as little of the plan as possible.
.plan-card {
  line-height: 16px;
  padding: 1px 0;
}

.plan-card .v-icon {
  vertical-align: top;
  height: 16px;
}

.v-card.plan-card.climate-card {
  min-width: 40px;
  border-color: var(--c-highlight) !important;
  box-shadow: 0 0 10px var(--c-cool) !important;
}

.flood-card {
  white-space: nowrap;
}

// The cards of the devices that heat and cool share one look: a coloured
// frame, round corners, more room inside and a light gradient over the state
// colour. The frame tells them apart: blue climate unit, amber heat pump.
.v-card.plan-card.climate-card,
.v-card.plan-card.heat-pump-card {
  white-space: nowrap;
  padding: 3px 4px;
  border: 3px solid;
  border-radius: var(--radius-m);
  background-image: linear-gradient(
    160deg,
    var(--c-pressed) 0%,
    transparent 45%,
    var(--c-shade-2) 100%
  );
}

.v-card.plan-card.heat-pump-card {
  // amber, not red: red is the heat pump's alarm only (readable-display)
  border-color: var(--c-warning-text) !important;
  box-shadow: 0 0 10px var(--c-warning-dark) !important;
}

.v-card.plan-card.heat-pump-card.heat-pump-alarm {
  border-color: var(--c-text-on-fill) !important;
}

// its line height keeps the red card as small as it can be
.heat-pump-reason {
  line-height: 14px;
}

.flood-card-wet {
  text-align: center;
  font-weight: bold;
  text-transform: uppercase;
}

.climate-values {
  white-space: nowrap;
}

// Arrow and set point: smaller than the measured value they follow.
.climate-setpoint {
  font-size: var(--fs-12);
  // keeps the smaller text from stretching the row (and the card) by 2px
  line-height: 1;
}

.presence-point {
  position: absolute;
  border-radius: var(--radius-full);
  background: rgba(180, 255, 170, 0.95); // tokens-allow: debug tool (presence)
  border: 1px solid rgba(40, 90, 40, 0.7); // tokens-allow
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.presence-coverage {
  position: absolute;
  border-radius: var(--radius-full);
  background: rgba(120, 180, 255, 0.12); // tokens-allow: debug tool (presence)
  border: 1px dashed rgba(120, 180, 255, 0.5); // tokens-allow
  pointer-events: none;
}

.presence-cal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  cursor: crosshair;
  z-index: var(--z-raised);
}

.presence-cal-marker {
  position: absolute;
  width: 10px;
  height: 10px;
  border-radius: var(--radius-full);
  background: rgba(255, 200, 0, 0.95); // tokens-allow: debug tool (presence)
  border: 1px solid rgba(0, 0, 0, 0.6); // tokens-allow
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.presence-cal-hint {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 4px 8px;
  background: var(--c-shade-3);
  color: var(--c-text-high);
  font-size: var(--fs-12);
  border-radius: var(--radius-s);
  pointer-events: none;
}

.plan-layout--side {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
}

.plan-layout--stacked {
  flex-direction: column;
}

.plan-box {
  border-radius: var(--radius-m);
}

.plan-layout--side .plan-box {
  border: 1px solid var(--c-divider);
  background: var(--c-bg);
}

.plan-dot {
  position: absolute;
  width: 10px;
  height: 10px;
  margin: -5px 0 0 -5px;
  border-radius: var(--radius-full);
  box-shadow: 0 0 0 1px var(--c-bg);
  pointer-events: none;
  background: var(--c-off-edge);

  &.plan-dot--on {
    width: 13px;
    height: 13px;
    margin: -6.5px 0 0 -6.5px;
    background: var(--c-on-edge);
  }

  &.plan-dot--error {
    background: var(--c-offline);
  }

  &.plan-dot--none {
    background: var(--c-text-disabled);
  }

  &.plan-dot--alarm {
    width: 16px;
    height: 16px;
    margin: -8px 0 0 -8px;
    background: var(--c-error);
  }
}

.plan-house-frame {
  position: absolute;
  border: 2px solid var(--c-highlight);
  border-radius: var(--radius-m);
  background: var(--c-hover);
  cursor: pointer;

  span {
    position: absolute;
    right: 4px;
    bottom: 4px;
    font-size: var(--fs-14);
    background: var(--c-shade-3);
    color: var(--c-highlight);
    padding: 1px 6px;
    border-radius: var(--radius-s);
  }
}

.plan-side {
  flex: 1 1 auto;
  min-width: 0;
  align-self: stretch;
  overflow-y: auto;
}

.plan-layout--stacked .plan-side {
  width: 100%;
  overflow-y: visible;
}

.plan-region-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.plan-region-row {
  display: block;
  width: 100%;
  text-align: left;
  min-height: 64px;
  padding: 8px 12px;
  border-radius: var(--radius-m);
  background: var(--c-surface-1);
  border: 1px solid var(--c-border);
  color: var(--c-text-high);
  cursor: pointer;

  b {
    display: block;
    font-size: var(--fs-16);
    font-weight: 500;
  }

  span {
    display: block;
    font-size: var(--fs-14);
    color: var(--c-text-medium);
  }

  .plan-region-row-active {
    color: var(--c-on-edge);
  }

  &.plan-region-row--last {
    border-color: var(--c-highlight);
  }

  &.plan-region-row--alarm {
    border-color: var(--c-error-text);
  }
}

.plan-devices {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  align-content: start;
}

.plan-devices-head {
  grid-column: 1 / -1;
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-text-medium);
}

.plan-devices-empty {
  grid-column: 1 / -1;
  font-size: var(--fs-14);
  color: var(--c-text-medium);
}

.plan-device {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 56px;
  padding: 0 10px;
  border-radius: var(--radius-m);
  background: var(--c-off);
  border: 1px solid var(--c-off-edge);
  color: var(--c-text-on-fill);
  text-align: left;
  cursor: pointer;
  min-width: 0;

  .v-icon {
    color: inherit;
  }

  span {
    min-width: 0;
  }

  b {
    display: block;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  small {
    display: block;
    font-size: var(--fs-12);
  }

  &.plan-device--on {
    background: var(--c-on);
    border-color: var(--c-on-edge);
  }

  // not reachable: the offline colour, not a faded row (readable-display)
  &.plan-device--error {
    background: var(--c-offline);
    border-color: var(--c-border);
  }

  &.plan-device--alarm {
    background: var(--c-error-dark);
    border-color: var(--c-error-text);
  }
}

.plan-house-layer {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 1;
}

.plan-display-areas {
  position: absolute;
  left: 0;
  top: 0;
  pointer-events: none;
}

.plan-status-slot {
  width: 100%;
}

// the status row: the legend of the tool's colours, one line of 36 px (design D9)
.plan-status {
  display: flex;
  align-items: center;
  gap: 16px;
  height: 36px;
  padding: 0 8px;
  overflow: hidden;
  white-space: nowrap;
  font-size: var(--fs-14);
  color: var(--c-text-high);
}

.plan-status-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-variant-numeric: tabular-nums;
}

.plan-status-dot {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: var(--radius-full);
  box-shadow: 0 0 0 1px var(--c-border);
}

// "<floor> aus (n)" below the whole house plan, in the look of the header's
// region action; the row's height stays, so the plan keeps its size
.plan-status-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  margin-left: auto;
}

.plan-floor-off {
  flex: 0 1 auto;
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  height: 34px;
  padding: 0 12px;
  border-radius: var(--radius-m);
  background: var(--c-error-dark);
  border: 1px solid var(--c-error-text);
  color: var(--c-text-on-fill);
  font-size: var(--fs-14);
  font-weight: 500;
  cursor: pointer;

  .v-icon {
    color: inherit;
    font-size: var(--fs-20);
  }

  span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &:active {
    background: var(--c-error);
  }
}

// between phone and tablet width the three actions fill the row: no icons,
// tighter, and the region's name gives way first
@media (max-width: 760px) {
  .plan-status-actions {
    gap: 6px;
  }

  .plan-floor-off {
    padding: 0 8px;

    .v-icon {
      display: none;
    }
  }
}

.plan-status-actions ~ .plan-status-region {
  flex-shrink: 1000;
}

.plan-status-region {
  margin-left: auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--c-text-medium);
}

.sse-activity-indicator {
  position: absolute;
  top: 4px;
  right: 16px;
  font-size: var(--fs-12);
  line-height: 1.2;
  font-family: monospace;
  color: var(--c-text-medium);
  pointer-events: none;
  user-select: none;
  z-index: 5;
}
</style>
