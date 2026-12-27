import Vue from 'vue'
import { singleton as jsUtils } from '@/utils/jsUtils'
import { isFlooded } from '@/utils/floodState'
import { isApplianceOffline } from '@/utils/applianceOffline'
import { contactState } from '@/utils/contactState'
import { formatNumber, formatPower, formatTemperature } from '@/utils/numberFormat'

export type ApplianceType =
  | 'PLUG'
  | 'RELAY'
  | 'RELAY_DUAL'
  | 'DIMMER'
  | 'BULB_RGB'
  | 'HT'
  | 'MOTION_SENSOR'
  | 'CONTACT_SENSOR'
  | 'OCCUPANCY_SENSOR'
  | 'CLIMATE'
  | 'FLOOD_SENSOR'
  | 'ROBOT_VACUUM'
  | string;

const COMPACT_PATHS: Record<string, string[]> = {
  PLUG: ['relays[*].power', 'relays[0].state', 'lastTimeOnline'],
  RELAY: ['relays[*].power', 'relays[0].state', 'lastTimeOnline'],
  RELAY_DUAL: ['relays[*].power', 'relays[*].state', 'lastTimeOnline'],
  DIMMER: ['relays[*].power', 'relays[0].state', 'lastTimeOnline'],
  BULB_RGB: ['relays[*].power', 'relays[0].state', 'lastTimeOnline'],
  HT: ['temperatures[0].temperature', 'humidities[0].humidity', 'batteries[0].batteryLevel', 'hasExternalPower', 'lastTimeOnline'],
  MOTION_SENSOR: ['motions[0].motion', 'batteries[0].batteryLevel', 'lastTimeOnline'],
  CONTACT_SENSOR: ['closures[0].open', 'closures[0].tilt', 'batteries[0].batteryLevel', 'lastTimeOnline'],
  OCCUPANCY_SENSOR: ['presences[0].presence', 'presences[0].objects[*].id', 'presences[0].objects[*].x', 'presences[0].objects[*].y', 'lastTimeOnline'],
  CLIMATE: ['power', 'mode', 'fan', 'setTemperature', 'roomTemperature', 'humidity', 'compressorFrequency', 'online', 'lastTimeOnline'],
  FLOOD_SENSOR: ['floods[0].flood', 'batteries[0].batteryLevel', 'lastTimeOnline'],
  ROBOT_VACUUM: ['activity', 'paused', 'connected', 'programEnabled', 'lastTimeOnline']
}

const DETAIL_PATHS: Record<string, string[]> = {
  PLUG: ['**'],
  RELAY: ['**'],
  RELAY_DUAL: ['**'],
  DIMMER: ['**'],
  BULB_RGB: ['**'],
  HT: ['**'],
  MOTION_SENSOR: ['**'],
  CONTACT_SENSOR: ['**'],
  OCCUPANCY_SENSOR: ['**'],
  CLIMATE: ['**'],
  FLOOD_SENSOR: ['**'],
  ROBOT_VACUUM: ['**']
}

export function pathsForApplianceType (type: ApplianceType, usage: 'compact' | 'detail'): string[] {
  const table = usage === 'detail' ? DETAIL_PATHS : COMPACT_PATHS
  const paths = table[type]
  if (paths) {
    return paths.slice()
  }
  return usage === 'detail' ? ['**'] : ['lastTimeOnline']
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setPathValue (root: any, path: string, value: unknown): void {
  if (!root || !path) {
    return
  }
  const tokens: Array<string | number> = []
  const re = /([^.[\]]+)|\[(\d+)\]/g
  let m: RegExpExecArray | null
  while ((m = re.exec(path)) !== null) {
    if (m[1] !== undefined) {
      tokens.push(m[1])
    } else if (m[2] !== undefined) {
      tokens.push(Number(m[2]))
    }
  }
  if (tokens.length === 0) {
    return
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let node: any = root
  for (let i = 0; i < tokens.length - 1; i++) {
    const t = tokens[i]
    if (node[t] === undefined || node[t] === null) {
      const nextT = tokens[i + 1]
      Vue.set(node, t as any, typeof nextT === 'number' ? [] : {})
    }
    node = node[t]
  }
  const last = tokens[tokens.length - 1]
  Vue.set(node, last as any, value)
}

class OvermindUtils {
  private static instanceField: OvermindUtils

  // The next variable is just here to see the colors live...
  public tempRawColors = ['rgba(0, 0, 200, 0.6)', 'rgba(255, 255, 255, 0.6)', 'rgba(144, 202, 249, 0.6)', 'rgba(38, 166, 154, 0.6)', 'rgba(0, 255, 0, 0.6)', 'rgba(212, 225, 70, 0.6)', 'rgba(255, 100, 50, 0.6)', 'rgba(200, 0, 0, 0.6)', 'rgba(255, 255, 255, 0.6)', 'rgba(0, 0, 0, 0.6)'] // tokens-allow: temperature scale (data colours)
  public tempRawColorsLerpable = [[0, 0, 200, 0.6], [255, 255, 255, 0.6], [144, 202, 249, 0.6], [38, 166, 154, 0.6], [0, 255, 0, 0.6], [255, 225, 70, 0.6], [255, 100, 50, 0.6], [200, 0, 0, 0.6], [255, 255, 255, 0.6], [0, 0, 0, 0.6]]
  // Boundaries are oriented like in between the colors:
  // c1 --<b1>-- c2 --<b2>-- c3
  // Upper end: orange@30 -> hot-red@40 -> white@50 -> black above 50.
  private tempBoundaries = [-10, 0, 10, 22, 24, 26, 30, 40, 50]

  public static getInstance () {
    if (!this.instanceField) {
      this.instanceField || (this.instanceField = new OvermindUtils())
    }
    return this.instanceField
  }

  public calculateTemperatureIndex (temperature) {
    const temp = parseFloat(temperature)
    for (let i = 0; i < this.tempBoundaries.length; i++) {
      if (temp < this.tempBoundaries[i]) {
        return i
      }
    }
    // Above the last boundary → last bucket. This must stay within the bounds
    // of tempRawColorsLerpable / the tempDesc<n> i18n keys (both have length+1
    // entries, indices 0..length); returning length+1 overruns both.
    return this.tempBoundaries.length
  }

  public getTempDescriptionFor (temp) {
    const n = this.calculateTemperatureIndex(temp)
    let p = n - 1
    if (p < 0) {
      p = 0
    }
    return `${this.tempBoundaries[p]} < t < ${this.tempBoundaries[n]}`
  }

  public getTempColorFor (temperature) {
    const temp = Number.parseFloat(temperature)
    const n = this.calculateTemperatureIndex(temp)
    let i = n - 1
    if (i < 0) {
      i = 0
    }
    const prevTemp = this.tempBoundaries[i]
    const nextTemp = this.tempBoundaries[n]
    let p = (temp - prevTemp) / (nextTemp - prevTemp)
    if (!Number.isFinite(p)) {
      // Outside the boundary range (below the first / above the last boundary,
      // where there is no next boundary to interpolate towards) → snap to the
      // edge color instead of producing NaN channels.
      p = temp < prevTemp ? 0 : 1
    }
    const col1 = this.tempRawColorsLerpable[i]
    const col2 = this.tempRawColorsLerpable[n]
    return this.lerpColorArrayToRgba(col1, col2, p)
  }

  public lerpColorArray (from, to, p) {
    return [
      Math.round(jsUtils.lerp(from[0], to[0], p)),
      Math.round(jsUtils.lerp(from[1], to[1], p)),
      Math.round(jsUtils.lerp(from[2], to[2], p)),
      jsUtils.lerp(from[3], to[3], p)
    ]
  }

  // See src/utils/numberFormat.ts.
  public formatNumber (number, precision = 2, omitZero = false, locale = 'de'): string {
    return formatNumber(number, precision, omitZero, locale)
  }

  public colorArrayToRgba (c) {
    return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${c[3]})` // tokens-allow: temperature scale
  }

  public lerpColorArrayToRgba (from, to, p) {
    return this.colorArrayToRgba(this.lerpColorArray(from, to, p))
  }

  public getBatteryIcon (level) {
    if (level >= 75) {
      return 'battery_charging_full'
    }
    if (level >= 20) {
      return 'battery_full'
    }
    return 'battery_alert'
  }

  public getBatteryColor (level) {
    if (level >= 75) {
      return 'green darken-' + this.getMagicNumber(level, 75, 25, 4)
    }
    if (level >= 20) {
      return 'teal darken-' + this.getMagicNumber(level, 20, 55, 4)
    }
    return 'red darken-' + this.getMagicNumber(level, 0, 19, 4)
  }

  public getMagicNumber (value, startingValue, numberOfValuesInStep, numberOfSteps) {
    return Math.floor((value - startingValue) / (numberOfValuesInStep / (numberOfSteps - 0.0001)) + 1)
  }

  public parseConfig (element) {
    if (element.config) {
      try {
        element.config = JSON.parse(element.config)
      } catch (Error) {
        delete element.config
      }
    }
  }

  public parseState (element) {
    if (element.state) {
      try {
        element.state = JSON.parse(element.state)
      } catch (Error) {
        delete element.state
      }
    }
  }

  public openInNewTab (address) {
    window.open(address, '_blank')
  }

  public getIconFor (item) {
    switch (item.type) {
      case 'SHUTTERS':
        return 'camera'
      case 'DIMMER':
      case 'BULB_RGB':
        return 'emoji_objects'
      case 'DEBUGGER':
        return 'bug_report'
      case 'GROUP_SERIAL':
      case 'GROUP_PARALLEL':
        return 'groups'
      case 'PLAN_MANIPULATOR':
        return 'adb'
      case 'SWITCH':
        return 'toggle_on'
      case 'CONTACT_SENSOR':
        return 'meeting_room'
      case 'MOTION_SENSOR':
        return 'track_changes'
      case 'OCCUPANCY_SENSOR':
        return 'sensor_occupied'
      case 'PLUG':
        return 'power'
      case 'RELAY_DUAL':
      case 'RELAY':
        return 'outlet'
      case 'HT':
        return 'thermostat'
      case 'CLIMATE':
        return 'ac_unit'
      case 'FLOOD_SENSOR':
        return 'water_drop'
      case 'ROBOT_VACUUM':
        return 'cleaning_services'
      case 'STATE_CHECKER':
        return 'check_circle_outline'
      default:
        return 'adb'
    }
  }

  public addOnOffStateTo (item, index) {
    if (item === undefined) {
      return
    }

    // Before the staleness check: the sensor sleeps for hours, and water stays
    // an alarm until it reports dry.
    if (item.type === 'FLOOD_SENSOR' && isFlooded(item)) {
      Vue.set(item, 'onOffState', 'on')
      return
    }

    // The appliance's offlineAfterSeconds, else 24 h on battery, 2 min on mains.
    if (isApplianceOffline(item)) {
      Vue.set(item, 'onOffState', 'error')
      return
    }

    switch (item.type) {
      case 'ROBOT_VACUUM':
        // on its way is on; in its station or standing is off; unknown
        // without an `activity` (openspec change `kiosk-vacuum-page`)
        if (!item.state || !['active', 'docked', 'stopped'].includes(item.state.activity)) {
          Vue.set(item, 'onOffState', 'error')
          return
        }
        Vue.set(item, 'onOffState', item.state.activity === 'active' ? 'on' : 'off')
        return
      case 'CLIMATE':
        // `online` false: the Faikout module is down or lost its S21 link to
        // the indoor unit, even though the server still hears from it.
        if (item.state && item.state.online === false) {
          Vue.set(item, 'onOffState', 'error')
          return
        }
        Vue.set(item, 'onOffState', item.state && item.state.power === true ? 'on' : 'off')
        return
      case 'PLUG':
      case 'RELAY':
      case 'DIMMER':
      case 'BULB_RGB':
        if (item.state && item.state.relays && item.state.relays[0] && item.state.relays[0].state) {
          if (item.state.relays[0].state.toLowerCase() === 'on') {
            Vue.set(item, 'onOffState', 'on')
            return
          }
          Vue.set(item, 'onOffState', 'off')
          return
        }
        // No relay state field. Power-only RELAY-family devices (e.g. Shelly
        // 3EM energy meters) have no switch — derive on/off from summed
        // relay power instead of forcing 'error'.
        if (item.state && item.state.relays) {
          let totalPower = 0
          let sawPower = false
          for (let i = 0; item.state.relays[i] && item.state.relays[i].power !== undefined; i += 1) {
            const p = Number.parseFloat(item.state.relays[i].power)
            if (!Number.isNaN(p)) {
              totalPower += p
              sawPower = true
            }
          }
          if (sawPower) {
            Vue.set(item, 'onOffState', totalPower > 0 ? 'on' : 'off')
            return
          }
        }
        Vue.set(item, 'onOffState', 'error')
        return
      case 'MOTION_SENSOR':
        if (!item || !item.state || !item.state.motions || !item.state.motions[0] || item.state.motions[0].motion === undefined) {
          Vue.set(item, 'onOffState', 'error')
          return
        }
        if (item.state.motions[0].motion) {
          Vue.set(item, 'onOffState', 'on')
          return
        }
        Vue.set(item, 'onOffState', 'off')
        return
      case 'FLOOD_SENSOR':
        // wet was handled above
        Vue.set(item, 'onOffState', item.state && item.state.floods && item.state.floods[0] && item.state.floods[0].flood === false ? 'off' : 'error')
        return
      case 'OCCUPANCY_SENSOR':
        if (!item || !item.state || !item.state.presences || !item.state.presences[0] || item.state.presences[0].presence === undefined) {
          Vue.set(item, 'onOffState', 'error')
          return
        }
        if (item.state.presences[0].presence) {
          Vue.set(item, 'onOffState', 'on')
          return
        }
        Vue.set(item, 'onOffState', 'off')
        return
      case 'HT':
        Vue.set(item, 'onOffState', 'on')
        item.colorPalette = () => {
          if (item && item.state && item.state.temperatures && item.state.temperatures[0] && item.state.temperatures[0].temperature) {
            return this.getTempColorFor(item.state.temperatures[0].temperature)
          }
          return 'rgba(160, 160, 160, 0.6)' // tokens-allow: temperature scale, no value
        }
        return
      case 'CONTACT_SENSOR':
        if (!item || !item.state || !item.state.closures || !item.state.closures[0] || item.state.closures[0].open === undefined) {
          Vue.set(item, 'onOffState', 'error')
          return
        }
        if (this.tilted(item)) {
          Vue.set(item, 'onOffState', 'middle')
          return
        }
        if (this.opened(item)) {
          Vue.set(item, 'onOffState', 'on')
          return
        }
        Vue.set(item, 'onOffState', 'off')
        return
      case 'RELAY_DUAL':
        if (!item || !item.state || !item.state.relays || !item.state.relays[0] || !item.state.relays[1] || !item.state.relays[0].state || !item.state.relays[1].state) {
          Vue.set(item, 'onOffState', 'error')
          return
        }
        if (item.state.relays[index].state.toLowerCase() === 'on') {
          if (item.onOffState === undefined || !Array.isArray(item.onOffState)) {
            Vue.set(item, 'onOffState', [])
          }
          Vue.set(item.onOffState, index, 'on')
          return
        }
        if (item.state.relays[index].state.toLowerCase() !== 'on') {
          if (item.onOffState === undefined || !Array.isArray(item.onOffState)) {
            Vue.set(item, 'onOffState', [])
          }
          Vue.set(item.onOffState, index, 'off')
          return
        }
        Vue.set(item, 'onOffState', 'error')
        return
    }
    Vue.set(item, 'onOffState', 'none')
  }

  public getClimateModeIcon (mode) {
    switch (mode) {
      case 'heat':
        return 'local_fire_department'
      case 'cool':
        return 'ac_unit'
      case 'auto':
        return 'autorenew'
      case 'fan':
        return 'air'
      case 'dry':
        return 'water_drop'
    }
    return 'hvac'
  }

  // Vuetify colour of a climate unit: warm for heat, cold for cool, neutral
  // for the other modes, muted while off.
  // The colour token of a climate card: by mode while running, a neutral
  // surface while off (design-tokens-and-readability, D6).
  public getClimateColor (item) {
    if (!item || !item.state || item.state.power !== true) {
      return '--c-surface-3'
    }
    switch (item.state.mode) {
      case 'heat':
        return '--c-heat'
      case 'cool':
        return '--c-cool'
    }
    return '--c-neutral'
  }

  // One decimal in the given locale ("22,0" in de-AT), or "–" while unknown.
  // A temperature: always one decimal, in the GUI language.
  public formatClimateTemperature (value, locale) {
    return formatTemperature(value, locale)
  }

  // Battery level in whole percent ("97"), or "–" while unknown.
  public formatBatteryLevel (item) {
    const batteries = item && item.state && item.state.batteries
    const level = Number.parseFloat(batteries && batteries[0] ? batteries[0].batteryLevel : undefined)
    return Number.isFinite(level) ? `${Math.round(level * 100)}` : '–'
  }

  public getTemperature (item) {
    if (item === undefined) {
      return
    }

    if (!item || !item.state || !item.state.temperatures || !item.state.temperatures[0] || !item.state.temperatures[0].temperature) {
      return undefined
    }
    return Number.parseFloat(item.state.temperatures[0].temperature)
  }

  public getHumidity (item) {
    if (item === undefined) {
      return
    }

    if (!item || !item.state || !item.state.humidities || !item.state.humidities[0] || !item.state.humidities[0].humidity) {
      return undefined
    }
    return Number.parseFloat(item.state.humidities[0].humidity)
  }

  public getPowerOf (item, index, negate) {
    if (item === undefined) {
      return
    }

    let i = 0
    let single = false
    if (index) {
      i = index
      single = true
    }
    if (!item || !item.state || !item.state.relays) {
      if (item && item.state && item.iconPos1) {
        return item.state[item.iconPos1]
      }
      return undefined
    }
    let r = 0
    while (item.state.relays[i] && item.state.relays[i].power !== undefined) {
      r += Number.parseFloat(item.state.relays[i].power)
      if (single) {
        break
      }
      i++
    }
    return negate ? -r : r
  }

  public formatPower (value: number, cap = false, locale = 'de'): string {
    return formatPower(value, cap, locale)
  }

  public opened (contact) {
    return contactState(contact) === 'open'
  }

  public tilted (contact) {
    return contactState(contact) === 'tilted'
  }

  public closed (contact) {
    return !contact || !contact.state || !contact.state.closures || !contact.state.closures[0] || !contact.state.closures[0].open
  }

  public getOpenColorFor (contact) {
    if (this.opened(contact)) {
      return 'warning'
    }
    if (this.tilted(contact)) {
      return 'on'
    }
    if (this.closed(contact)) {
      return 'off'
    }
  }

  public getLuminosityLevelFor (contact) {
    if (!contact || !contact.state || !contact.state.luminosities || !contact.state.luminosities[0] || !contact.state.luminosities[0].luminosityLevel) {
      return 'none'
    }
    return contact.state.luminosities[0].luminosityLevel
  }

  public getLuminosityIconFor (contact) {
    switch (this.getLuminosityLevelFor(contact)) {
      case 'none':
        return ''
      case 'bright':
        return 'brightness_1'
      case 'twilight':
        return 'brightness_2'
      case 'dark':
        return 'brightness_3'
    }
    return ''
  }

  public getOpenIconFor (contact) {
    if (this.opened(contact)) {
      return 'brightness_high'
    }
    if (this.tilted(contact)) {
      return 'brightness_medium'
    }
    if (this.closed(contact)) {
      return 'brightness_low'
    }
    return ''
  }

  public getOpenStateFor (contact) {
    if (this.opened(contact)) {
      return 'opened'
    }
    if (this.tilted(contact)) {
      return 'tilted'
    }
    if (this.closed(contact)) {
      return 'closed'
    }
    return ''
  }

  public setTimeoutChain (functionArray, deltaMillis) {
    let dm = deltaMillis
    for (const func of functionArray) {
      setTimeout(func, dm)
      dm += deltaMillis
    }
  }
}

export const singleton = OvermindUtils.getInstance()
