/**
 * Keeps the display of a wall panel lit (openspec change `kiosk-wake-on-warning`).
 *
 * The panels run Fully Kiosk Browser, which covers the page with a black
 * screensaver after 30 s without use and offers `window.fully` to the page.
 * Whoever needs the display calls `hold(id)` and later `release(id)`; it stays
 * lit while anyone holds it, so one holder never ends the hold of another.
 * After the last release the panel's own screensaver settings apply again.
 *
 * In every other browser there is no `window.fully` and nothing happens.
 */
interface FullyInterface {
  turnScreenOn?: () => void;
  stopScreensaver?: () => void;
  bind?: (event: string, code: string) => void;
}

/**
 * Seen live on 2026-12-25: the display went dark again while `stopScreensaver()`
 * alone was repeated every 10 s. So both calls are repeated, and the start of the
 * screensaver is answered at once; the interval is only the safety net for that.
 */
export const REPEAT_MS = 5000

const SCREENSAVER_EVENT = 'kiosk-screensaver-start'

const holders = new Set<string>()
const startListeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | null = null
let bound = false

function getFully (): FullyInterface | undefined {
  return (window as unknown as { fully?: FullyInterface }).fully
}

/** Whether the page runs on a wall panel. */
export function isWallPanel (): boolean {
  return !!getFully()
}

function call (name: 'turnScreenOn' | 'stopScreensaver'): void {
  try {
    const fully = getFully()
    // Called on the object: the injected Java methods do not work detached.
    if (fully && fully[name]) {
      (fully[name] as () => void).call(fully)
    }
  } catch (e) {
    // The interface failed; the page goes on without it.
  }
}

function wake (): void {
  call('turnScreenOn')
  call('stopScreensaver')
}

/** Fully runs a string of code on its events, so it is turned into a DOM event. */
function bindScreensaverStart (): void {
  if (bound) {
    return
  }
  bound = true
  try {
    const fully = getFully()
    if (fully && fully.bind) {
      window.addEventListener(SCREENSAVER_EVENT, () => {
        if (holders.size > 0) {
          wake()
        }
        startListeners.forEach(listener => listener())
      })
      fully.bind('onScreensaverStart', `window.dispatchEvent(new Event('${SCREENSAVER_EVENT}'))`)
    }
  } catch (e) {
    // No event then; the interval still repeats the calls.
  }
}

/**
 * Calls `listener` whenever the screensaver of a wall panel starts; never in
 * another browser. Returns the function that ends it.
 */
export function onScreensaverStart (listener: () => void): () => void {
  startListeners.add(listener)
  bindScreensaverStart()
  return () => {
    startListeners.delete(listener)
  }
}

/** Wakes the display and keeps it lit until `release(id)`. Again with the same id does nothing. */
export function hold (id: string): void {
  if (holders.has(id)) {
    return
  }
  holders.add(id)
  bindScreensaverStart()
  wake()
  if (timer === null) {
    timer = setInterval(wake, REPEAT_MS)
  }
}

export function release (id: string): void {
  holders.delete(id)
  if (holders.size === 0 && timer !== null) {
    clearInterval(timer)
    timer = null
  }
}
