// Search, state filters and grouping of the device list (openspec change
// `kiosk-states-lists-and-popups`, design D7). Only a relative import, so
// tests/unit/run.js can load this file in plain node.
import { isApplianceOffline } from './applianceOffline'

/** Battery level (0..1) below which a battery counts as low. */
export const BATTERY_LOW = 0.2

/** Group key of the devices without a type. */
export const NO_TYPE = ''

export type ApplianceStateFilter = 'offline' | 'batteryLow' | 'disabled'

export interface ApplianceStates {
  offline: boolean;
  batteryLow: boolean;
  disabled: boolean;
}

export interface ApplianceGroup {
  /** The appliance type, NO_TYPE for none. */
  type: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  apps: any[];
}

/** The tags of an appliance: its comma list `,Rollo,Küche,` without empties. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function tagsOf (app: any): string[] {
  const tags = app && typeof app.tags === 'string' ? app.tags : ''
  return tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag !== '')
}

/**
 * True when `query` (trimmed, case ignored) is part of the name, the number,
 * the type name in the GUI language (`typeName`) or a tag. An empty query
 * matches everything.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function matches (app: any, query: string, typeName: (type: string) => string = t => t): boolean {
  const q = (query || '').trim().toLowerCase()
  if (q === '') {
    return true
  }
  const texts = [
    app && app.name,
    app && app.id != null ? String(app.id) : '',
    app && app.type ? typeName(app.type) : '',
    ...tagsOf(app)
  ]
  return texts.some(text => typeof text === 'string' && text.toLowerCase().includes(q))
}

/** The lowest battery level of the appliance (0..1), or null without one. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function batteryLevel (app: any): number | null {
  const batteries = app && app.state && Array.isArray(app.state.batteries) ? app.state.batteries : []
  const levels = batteries
    .map((b: { batteryLevel?: unknown }) => b && b.batteryLevel)
    .filter((l: unknown) => typeof l === 'number' && isFinite(l as number)) as number[]
  return levels.length > 0 ? Math.min(...levels) : null
}

/** Which of the three filterable states the appliance is in. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function stateOf (app: any, now: number = Date.now()): ApplianceStates {
  const level = batteryLevel(app)
  return {
    offline: isApplianceOffline(app, now),
    batteryLow: level !== null && level < BATTERY_LOW,
    disabled: !!app && (app.enabled === false || app.enabled === 0)
  }
}

/** True when the appliance is in every state of `filters`. */
export function passesStates (states: ApplianceStates, filters: ApplianceStateFilter[]): boolean {
  return filters.every(filter => states[filter])
}

/**
 * The appliances grouped by `type` (NO_TYPE for none), each group sorted by
 * name; groups in order of `typeName`, the group without type last.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function groupByType (apps: any[], typeName: (type: string) => string = t => t): ApplianceGroup[] {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const byType = new Map<string, any[]>()
  for (const app of apps || []) {
    const type = app && app.type ? String(app.type) : NO_TYPE
    if (!byType.has(type)) {
      byType.set(type, [])
    }
    (byType.get(type) as unknown[]).push(app)
  }
  const byName = (a: { name?: string }, b: { name?: string }) => String(a.name || '').localeCompare(String(b.name || ''))
  return Array.from(byType.entries())
    .map(([type, list]) => ({ type, apps: list.slice().sort(byName) }))
    .sort((a, b) => {
      if (a.type === NO_TYPE || b.type === NO_TYPE) {
        return a.type === NO_TYPE ? (b.type === NO_TYPE ? 0 : 1) : -1
      }
      return typeName(a.type).localeCompare(typeName(b.type))
    })
}
