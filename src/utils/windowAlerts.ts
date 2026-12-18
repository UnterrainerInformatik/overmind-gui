/**
 * The rules behind the open-window message of the kiosk info bar (openspec
 * change `kiosk-away-window-check`): which contacts count and what has been
 * confirmed. Pure functions, so tests/unit/run.js can load this file in plain
 * node; `KioskWindowAlerts.vue` adds the data and the texts.
 */
import { contactState } from './contactState'

/** Whoever leaves goes through it, so it is neither checked nor watched. */
export const ENTRANCE_DOOR_ID = 34

export interface OpenContact {
  id: number;
  name: string;
  state: 'open' | 'tilted';
}

/** "Kontakt Fenster Bad" -> "Fenster Bad". */
export function contactName (name: string): string {
  return (name || '').replace(/^Kontakt\s+/i, '')
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function isWatchedContact (app: any): boolean {
  return !!app && app.enabled === true && app.type === 'CONTACT_SENSOR' && app.id !== ENTRANCE_DOOR_ID
}

/** The watched contacts that are not closed, open ones first. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function openContacts (apps: any[]): OpenContact[] {
  const found: OpenContact[] = []
  for (const app of (apps || []).filter(isWatchedContact)) {
    const state = contactState(app)
    if (state === 'open' || state === 'tilted') {
      found.push({ id: app.id, name: contactName(app.name), state })
    }
  }
  return [...found.filter(c => c.state === 'open'), ...found.filter(c => c.state === 'tilted')]
}

/** What a confirmation covers: this contact in this state. */
export function contactKey (contact: OpenContact): string {
  return `${contact.id}:${contact.state}`
}

/** Confirmed keys that still apply; one that ended has to be confirmed again when it returns. */
export function stillConfirmed (confirmed: string[], current: OpenContact[]): string[] {
  const keys = current.map(contactKey)
  return confirmed.filter(key => keys.includes(key))
}

export function hasUnconfirmed (confirmed: string[], current: OpenContact[]): boolean {
  return current.some(contact => !confirmed.includes(contactKey(contact)))
}
