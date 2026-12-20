// The kiosk's side functions as popups over the current page (openspec change
// `kiosk-states-lists-and-popups`, design D4). The open popup is the `popup`
// query parameter of the page's address, so a reload, a link and the reload by
// connection recovery keep it. The content components are in KioskPopupHost.

export interface KioskPopup {
  name: string;
  /** i18n key of the popup's title */
  titleKey: string;
}

export const POPUP_QUERY = 'popup'

export const POPUPS: KioskPopup[] = [
  { name: 'cameras', titleKey: 'pageTitle.kioskCameras' },
  { name: 'migrations', titleKey: 'pageTitle.kioskMigrations' },
  { name: 'persons', titleKey: 'pageTitle.kioskPersonenVerwaltung' },
  { name: 'system', titleKey: 'pageTitle.system' }
]

export function isKnownPopup (name: unknown): boolean {
  return typeof name === 'string' && POPUPS.some(popup => popup.name === name)
}

export function popupByName (name: unknown): KioskPopup | undefined {
  return POPUPS.find(popup => popup.name === name)
}

interface RouteLike {
  name?: string | null;
  path: string;
  params?: Record<string, string>;
  query?: Record<string, unknown>;
  hash?: string;
}

/** The popup the route names, or null. */
export function popupOf (route: RouteLike | null | undefined): string | null {
  const name = route && route.query ? route.query[POPUP_QUERY] : null
  return isKnownPopup(name) ? name as string : null
}

/** The route's query without the popup. */
export function queryWithoutPopup<T extends Record<string, unknown>> (query: T | undefined): T {
  const result = { ...(query || {}) } as T
  delete result[POPUP_QUERY]
  return result
}

// The path of the page on which `openPopup` pushed a history entry, so that
// closing can go back to it instead of adding one more entry. Lost on a
// reload: then closing replaces the address.
let pushedOn: string | null = null

interface RouterLike {
  currentRoute: RouteLike;
  push (location: object): Promise<unknown>;
  replace (location: object): Promise<unknown>;
  back (): void;
}

function ignore () {
  // a second tap while the first one is still navigating
}

/** Called after every route change: a page without popup forgets the entry. */
export function routeChanged (route: RouteLike): void {
  if (popupOf(route) === null) {
    pushedOn = null
  }
}

/** Opens the popup over the current page; the device's back button closes it. */
export function openPopup (router: RouterLike, name: string): void {
  const route = router.currentRoute
  if (!isKnownPopup(name) || popupOf(route) === name) {
    return
  }
  const query = { ...queryWithoutPopup(route.query), [POPUP_QUERY]: name }
  const location = { path: route.path, query, hash: route.hash }
  if (popupOf(route) !== null) {
    // one popup at a time: the other one is replaced
    router.replace(location).catch(ignore)
    return
  }
  pushedOn = route.path
  router.push(location).catch(ignore)
}

/** Closes the popup: back to the entry before it, or the same page without it. */
export function closePopup (router: RouterLike): void {
  const route = router.currentRoute
  if (popupOf(route) === null && !(route.query && route.query[POPUP_QUERY] !== undefined)) {
    return
  }
  if (pushedOn !== null && pushedOn === route.path) {
    pushedOn = null
    router.back()
    return
  }
  pushedOn = null
  router.replace({ path: route.path, query: queryWithoutPopup(route.query), hash: route.hash }).catch(ignore)
}
