/**
 * Debug mode per device (openspec change `kiosk-frame-and-navigation`).
 *
 * Shows what is still in development, today the overview's navigation tiles
 * "Präsenz" and "Kamera". Switched by the address only: any page opened with
 * `?debug=1` turns it on, `?debug=0` turns it off. The choice is kept in
 * `localStorage`, so it survives reloads (also those of connection recovery)
 * and browser restarts; without a stored choice it is off. The parameter stays
 * in the address, it does no harm.
 */
import Vue from 'vue'

export const DEBUG_STORAGE_KEY = 'overmind.debug'

interface DebugStorage {
  getItem (key: string): string | null;
  setItem (key: string, value: string): void;
}

function defaultStorage (): DebugStorage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch (e) {
    return null
  }
}

/** The remembered choice: on only if `'1'` was stored. */
export function readDebug (storage: DebugStorage | null = defaultStorage()): boolean {
  if (storage == null) {
    return false
  }
  try {
    return storage.getItem(DEBUG_STORAGE_KEY) === '1'
  } catch (e) {
    return false
  }
}

export const debugState = Vue.observable({ on: readDebug() })

/**
 * Reads `debug` from a route's query. `'1'` turns the mode on, `'0'` off, and
 * the choice is stored; anything else (also no parameter) changes nothing.
 * Returns whether the mode is on afterwards.
 */
export function applyDebugQuery (
  query: { [key: string]: unknown } | null | undefined,
  storage: DebugStorage | null = defaultStorage()
): boolean {
  let value = query != null ? query.debug : undefined
  if (Array.isArray(value)) {
    value = value[value.length - 1]
  }
  if (value === '1' || value === '0') {
    debugState.on = value === '1'
    if (storage != null) {
      try {
        storage.setItem(DEBUG_STORAGE_KEY, value)
      } catch (e) {
        // private mode or full storage: the choice holds until the next reload
      }
    }
  }
  return debugState.on
}
