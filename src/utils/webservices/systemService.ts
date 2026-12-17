import { singleton as axiosUtils, LONG_TIMEOUT_MS } from '@/utils/axiosUtils'

export class SystemService {
  private static instanceField: SystemService

  protected axiosUtils = axiosUtils
  protected server = 'uinf'

  public static getInstance () {
    if (!this.instanceField) {
      this.instanceField || (this.instanceField = new SystemService())
    }
    return this.instanceField
  }

  public async reloadAppliances () {
    return this.axiosUtils.getResponse(this.server, 'reloadAppliances', undefined, { timeoutMs: LONG_TIMEOUT_MS })
  }
}

export const singleton = SystemService.getInstance()
