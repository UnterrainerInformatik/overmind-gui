import { BaseService } from '@/utils/webservices/interfaces/BaseService'
import { LONG_TIMEOUT_MS } from '@/utils/axiosUtils'

export class AppliancesService extends BaseService {
  private static instanceField: AppliancesService

  constructor () {
    super('uinf', 'appliances')
  }

  public static getInstance () {
    if (!this.instanceField) {
      this.instanceField || (this.instanceField = new AppliancesService())
    }
    return this.instanceField
  }

  public async initialize (id: number | string) {
    return this.axiosUtils.getList(this.server, 'initialize', 1, 0, `id=${id}`, { timeoutMs: LONG_TIMEOUT_MS })
  }

  public async reboot (id: number | string) {
    return this.axiosUtils.getList(this.server, 'reboot', 1, 0, `id=${id}`, { timeoutMs: LONG_TIMEOUT_MS })
  }

  public async turnOn (id: number | string, actorPath: string) {
    return this.axiosUtils.post(this.server, 'execute', () => {
      return {
        applianceId: id,
        actorPath: actorPath,
        commands: [
          {
            name: 'on'
          }
        ]
      }
    })
  }

  public async turnOff (id: number | string, actorPath: string) {
    return this.axiosUtils.post(this.server, 'execute', () => {
      return {
        applianceId: id,
        actorPath: actorPath,
        commands: [
          {
            name: 'off'
          }
        ]
      }
    })
  }

  public async setBrightness (id: number | string, actorPath: string, value: number) {
    return this.axiosUtils.post(this.server, 'execute', () => {
      return {
        applianceId: id,
        actorPath: actorPath,
        commands: [
          {
            name: 'brightness',
            params: [value]
          }
        ]
      }
    })
  }

  public async setColor (id: number | string, actorPath: string, r: number, g: number, b: number, w: number, a: number) {
    return this.axiosUtils.post(this.server, 'execute', () => {
      return {
        applianceId: id,
        actorPath: actorPath,
        commands: [
          {
            name: 'setRgb',
            params: [r, g, b, w, a]
          }
        ]
      }
    })
  }

  public async setWhite (id: number | string, actorPath: string, brightness: number, temp: number) {
    return this.axiosUtils.post(this.server, 'execute', () => {
      return {
        applianceId: id,
        actorPath: actorPath,
        commands: [
          {
            name: 'setWhite',
            params: [brightness, temp]
          }
        ]
      }
    })
  }

  public async climateMode (id: number | string, mode: string) {
    return this.climateCommand(id, 'mode', mode)
  }

  public async climateTemperature (id: number | string, value: number) {
    return this.climateCommand(id, 'temperature', value)
  }

  public async climateFan (id: number | string, fan: string) {
    return this.climateCommand(id, 'fan', fan)
  }

  public async climateSwingV (id: number | string, on: boolean) {
    return this.climateCommand(id, 'swingV', on)
  }

  public async climateSwingH (id: number | string, on: boolean) {
    return this.climateCommand(id, 'swingH', on)
  }

  // One command to the Viessmann heat pump's actor; `params` empty for releaseBrake.
  public async heatPumpCommand (id: number | string, name: string, params: Array<number | string | boolean>) {
    return this.axiosUtils.post(this.server, 'execute', () => {
      return {
        applianceId: id,
        actorPath: 'heatPump',
        commands: [
          {
            name: name,
            params: params
          }
        ]
      }
    })
  }

  // One command to a robot vacuum's actor: clean, cleanEntrance, pause, resume
  // or dock. The answer is 204 also when the vacuum did not take it.
  public async vacuumCommand (id: number | string, name: string) {
    return this.axiosUtils.post(this.server, 'execute', () => {
      return {
        applianceId: id,
        actorPath: 'vacuum',
        commands: [
          {
            name: name,
            params: []
          }
        ]
      }
    })
  }

  private async climateCommand (id: number | string, name: string, value: number | string | boolean) {
    return this.axiosUtils.post(this.server, 'execute', () => {
      return {
        applianceId: id,
        actorPath: 'climate',
        commands: [
          {
            name: name,
            params: [value]
          }
        ]
      }
    })
  }
}

export const singleton = AppliancesService.getInstance()
