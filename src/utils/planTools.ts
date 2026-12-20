/**
 * The tools of the kiosk plan page (openspec change `kiosk-plan-tools`,
 * design D2): one entry per tool, read by the overview's tiles, the plan's
 * tool bar and `KioskPlan.vue`. The `props` of a device tool are the
 * `Floorplan` props of the page it replaces, unchanged, so each tool draws and
 * operates exactly what that page did.
 */
export type PlanToolId = 'lights' | 'plugs' | 'climate' | 'detectors' | 'presence' | 'audio'

export interface PlanTool {
  id: PlanToolId;
  /** i18n key of the tool's name. */
  key: string;
  /** Material icon of the tool's button and tile. */
  icon: string;
  /** Offered in the tool bar only while the debug mode is on. */
  debugOnly: boolean;
  /** The tool bar offers the "Details" toggle. */
  details: boolean;
  /** A tap always opens the detail dialog (no toggle). */
  alwaysDetails: boolean;
  /** The `Floorplan` props; empty for Audio, which mounts its own. */
  props: Record<string, unknown>;
}

export const DEVICE_TOOL_IDS: PlanToolId[] = ['lights', 'plugs', 'climate', 'detectors', 'presence']
export const TOOL_IDS: PlanToolId[] = [...DEVICE_TOOL_IDS, 'audio']

export const PLAN_TOOLS: PlanTool[] = [
  {
    id: 'lights',
    key: 'plan.tool.lights',
    icon: 'lightbulb',
    debugOnly: false,
    details: true,
    alwaysDetails: false,
    props: {
      planKind: 'lights',
      regionOff: true,
      icon: 'lightbulb',
      additionalAreas: [
        {
          title: '2nd-bath-mirror',
          appId: 0,
          iconPos: [1120, 90],
          coords: [1120, 159, 1166, 159, 1166, 91, 1120, 91]
        },
        {
          title: '2nd-closet',
          appId: 0,
          iconPos: [1050, 290],
          coords: [1016, 288, 1117, 289, 1117, 401, 1017, 401]
        }
      ],
      colorOn: 'rgba(120, 120, 0, 0.6)',
      colorOff: 'rgba(60, 60, 255, 0.4)',
      colorError: 'rgba(255, 0, 0, 0.3)',
      colorGrey: 'rgba(60, 60, 60, 0.6)',
      colorTransparent: 'rgba(0, 0, 0, 0)',
      applianceTypeFilter: ['LIGHT']
    }
  },
  {
    id: 'plugs',
    key: 'plan.tool.plugs',
    icon: 'power',
    debugOnly: false,
    details: true,
    alwaysDetails: false,
    props: {
      planKind: 'plugs',
      icon: 'power',
      clickableMap: false,
      additionalAreas: [
        { title: '1st-playroom-window', appId: 0, iconPos: [790, 126] },
        { title: '2nd-bath-sink-left-upper', appId: 0, iconPos: [1118, 125] },
        { title: '2nd-bath-sink-left-lower', appId: 0, iconPos: [1158, 125] },
        { title: '2nd-bath-sink-right', appId: 0, iconPos: [1118, 75] },
        { title: '2nd-bath-entrance-right', appId: 0, iconPos: [1158, 185] },
        { title: '2nd-vestibule', appId: 0, iconPos: [1015, 205] },
        { title: '2nd-bed-left', appId: 0, iconPos: [1215, 255] },
        { title: '2nd-bed-right', appId: 0, iconPos: [1215, 330] },
        { title: '2nd-bedroom-entrance-lower-right', appId: 0, iconPos: [1120, 253] },
        { title: '2nd-bedroom-entrance-upper-left', appId: 0, iconPos: [1120, 298] },
        { title: '2nd-wardrobe', appId: 0, iconPos: [1070, 295] },
        { title: '2nd-alex-entrance', appId: 0, iconPos: [965, 145] },
        { title: '2nd-alex-bed', appId: 0, iconPos: [920, 186] },
        { title: '2nd-steven-bed', appId: 0, iconPos: [920, 235] },
        { title: '2nd-steven-entrance', appId: 0, iconPos: [965, 272] }
      ],
      colorOn: 'rgba(160, 160, 0, 0.8)',
      colorOff: 'rgba(60, 60, 255, 0.6)',
      colorError: 'rgba(255, 0, 0, 0.6)',
      colorGrey: 'rgba(60, 60, 60, 0.8)',
      colorTransparent: 'rgba(0, 0, 0, 0)',
      applianceTypeFilter: ['PLUG'],
      icons: [
        { icon: 'electric_bolt', sizeMult: 1.2, color: 'rgba(255, 255, 255, 0.6)', x: 65, y: 420 },
        { icon: 'solar_power', sizeMult: 1.2, color: 'rgba(255, 255, 255, 0.6)', x: 480, y: 435 },
        { icon: 'solar_power', sizeMult: 1.2, color: 'rgba(255, 255, 255, 0.6)', x: 724, y: 369 },
        { icon: 'fireplace', sizeMult: 1.2, color: 'rgba(255, 255, 255, 0.6)', x: 70, y: 5 }
      ]
    }
  },
  {
    id: 'climate',
    key: 'plan.tool.climate',
    icon: 'sensor_window',
    debugOnly: false,
    details: false,
    alwaysDetails: true,
    props: {
      planKind: 'contact',
      icon: 'meeting_room',
      additionalAreas: [],
      colorOn: 'rgba(280, 70, 0, 0.6)',
      colorMiddle: 'rgba(160, 160, 0, 0.8)',
      colorOff: 'rgba(60, 60, 255, 0.6)',
      colorError: 'rgba(255, 0, 0, 0.6)',
      colorGrey: 'rgba(60, 60, 60, 0.8)',
      colorTransparent: 'rgba(0, 0, 0, 0)',
      classFqnFilter: [
        'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyDoorWindow2Appliance',
        'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyDoorWindowBleAppliance',
        'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyHTAppliance',
        'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyPlusHTAppliance',
        'info.unterrainer.server.overmindserver.vendors.faikout.appliances.FaikoutClimateAppliance',
        'info.unterrainer.server.overmindserver.vendors.viessmann.ViessmannAppliance'
      ]
    }
  },
  {
    id: 'detectors',
    key: 'plan.tool.detectors',
    icon: 'sensors',
    debugOnly: false,
    details: false,
    alwaysDetails: true,
    props: {
      planKind: 'movement',
      icon: 'vibration',
      additionalAreas: [],
      colorOn: 'rgba(120, 120, 0, 0.6)',
      colorOff: 'rgba(60, 60, 255, 0.4)',
      colorError: 'rgba(255, 0, 0, 0.3)',
      colorGrey: 'rgba(60, 60, 60, 0.6)',
      colorTransparent: 'rgba(0, 0, 0, 0)',
      classFqnFilter: [
        'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyMotionAppliance',
        'info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyFloodAppliance'
      ]
    }
  },
  {
    id: 'presence',
    key: 'plan.tool.presence',
    icon: 'person_pin_circle',
    debugOnly: true,
    details: true,
    alwaysDetails: false,
    props: {
      planKind: 'presence',
      icon: 'sensor_occupied',
      additionalAreas: [],
      colorOn: 'rgba(120, 120, 0, 0.6)',
      colorOff: 'rgba(60, 60, 255, 0.4)',
      colorError: 'rgba(255, 0, 0, 0.3)',
      colorGrey: 'rgba(60, 60, 60, 0.6)',
      colorTransparent: 'rgba(0, 0, 0, 0)',
      applianceTypeFilter: ['OCCUPANCY_SENSOR']
    }
  },
  {
    id: 'audio',
    key: 'plan.tool.audio',
    icon: 'speaker_group',
    debugOnly: false,
    details: false,
    alwaysDetails: false,
    props: {}
  }
]

export function toolById (id: unknown): PlanTool | undefined {
  return PLAN_TOOLS.find((t) => t.id === id)
}

export function isDeviceTool (id: unknown): boolean {
  return typeof id === 'string' && (DEVICE_TOOL_IDS as string[]).includes(id)
}

export function isKnownTool (id: unknown): boolean {
  return typeof id === 'string' && (TOOL_IDS as string[]).includes(id)
}

/** The audio tools of the tool Audio, in the order of the tool bar. */
export const AUDIO_TOOLS = [
  { name: 'overview', icon: 'dashboard' },
  { name: 'group', icon: 'speaker_group' },
  { name: 'volume', icon: 'equalizer' },
  { name: 'light', icon: 'lightbulb' },
  { name: 'mute', icon: 'volume_off' },
  { name: 'balance', icon: 'tune' },
  { name: 'eq', icon: 'graphic_eq' }
]

/**
 * The i18n key of a route's page title: `pageTitle.<route name>`, and for the
 * plan page the active tool's (`pageTitle.kioskPlan.<tool>`, design D1).
 */
export function pageTitleKey (route: { name?: string | null; params?: Record<string, string> } | null | undefined): string | null {
  if (!route || !route.name) {
    return null
  }
  if (route.name === 'kioskPlan') {
    const tool = route.params && route.params.tool
    return isKnownTool(tool) ? 'pageTitle.kioskPlan.' + tool : null
  }
  return 'pageTitle.' + route.name
}
