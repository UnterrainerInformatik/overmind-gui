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
}

/** Well below the panels' 30 s, so the screensaver never gets to start. */
export const REPEAT_MS = 10000

const holders = new Set<string>()
let timer: ReturnType<typeof setInterval> | null = null

function call (name: keyof FullyInterface): void {
  try {
    const fully = (window as unknown as { fully?: FullyInterface }).fully
    // Called on the object: the injected Java methods do not work detached.
    if (fully && fully[name]) {
      (fully[name] as () => void).call(fully)
    }
  } catch (e) {
    // The interface failed; the page goes on without it.
  }
}

/** Wakes the display and keeps it lit until `release(id)`. Again with the same id does nothing. */
export function hold (id: string): void {
  if (holders.has(id)) {
    return
  }
  holders.add(id)
  call('turnScreenOn')
  call('stopScreensaver')
  if (timer === null) {
    timer = setInterval(() => call('stopScreensaver'), REPEAT_MS)
  }
}

export function release (id: string): void {
  holders.delete(id)
  if (holders.size === 0 && timer !== null) {
    clearInterval(timer)
    timer = null
  }
}
