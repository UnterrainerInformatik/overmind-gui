import Vue from 'vue'
import VueRouter, { Route, RouteConfig } from 'vue-router'
import { singleton as recovery } from '@/utils/connectionRecovery'
import { applyDebugQuery } from '@/utils/debugMode'

Vue.use(VueRouter)

const routes: Array<RouteConfig> = [
  {
    path: '/',
    redirect: '/app/switches'
  },
  {
    path: '/app/kioskoverview',
    name: 'kioskOverview',
    component: () => import('../views/KioskOverview.vue'),
    meta: { kiosk: true }
  },
  {
    path: '/app/test',
    name: 'test',
    component: () => import('../views/Test.vue')
  },
  {
    path: '/app/kiosklights',
    name: 'kioskLights',
    component: () => import('../views/KioskLights.vue'),
    meta: { kiosk: true, plan: true }
  },
  {
    path: '/app/kioskplugs',
    name: 'kioskPlugs',
    component: () => import('../views/KioskPlugs.vue'),
    meta: { kiosk: true, plan: true }
  },
  {
    path: '/app/kioskmovement',
    name: 'kioskMovement',
    component: () => import('../views/KioskMovement.vue'),
    meta: { kiosk: true, plan: true }
  },
  {
    path: '/app/kioskpresence',
    name: 'kioskPresence',
    component: () => import('../views/KioskPresence.vue'),
    meta: { kiosk: true, plan: true }
  },
  {
    path: '/app/kioskcontact',
    name: 'kioskContact',
    component: () => import('../views/KioskContact.vue'),
    meta: { kiosk: true, plan: true }
  },
  {
    path: '/app/kioskcamera',
    name: 'kioskCamera',
    component: () => import('../views/KioskCamera.vue'),
    meta: { kiosk: true }
  },
  {
    path: '/app/kioskcameras',
    name: 'kioskCameras',
    component: () => import('../views/KioskCameras.vue'),
    meta: { kiosk: true }
  },
  {
    path: '/app/kioskaudio',
    name: 'kioskAudio',
    component: () => import('../views/KioskAudio.vue'),
    meta: { kiosk: true }
  },
  {
    path: '/app/kioskpersonen',
    name: 'kioskPersonen',
    component: () => import('../views/KioskPersonen.vue'),
    meta: { kiosk: true }
  },
  {
    path: '/app/kioskpersonenverwaltung',
    name: 'kioskPersonenVerwaltung',
    component: () => import('../views/KioskPersonenVerwaltung.vue'),
    meta: { kiosk: true, back: 'kioskPersonen' }
  },
  {
    path: '/app/kioskpersonenevents',
    name: 'kioskPersonenEvents',
    component: () => import('../views/KioskPersonenEvents.vue'),
    meta: { kiosk: true, back: 'kioskPersonen' }
  },
  {
    path: '/app/kioskpersonenarchiv',
    name: 'kioskPersonenArchiv',
    component: () => import('../views/KioskPersonenArchiv.vue'),
    meta: { kiosk: true, back: 'kioskPersonen' }
  },
  {
    path: '/app/kioskmigrations',
    name: 'kioskMigrations',
    component: () => import('../views/KioskMigrations.vue'),
    meta: { kiosk: true }
  },
  {
    path: '/app/plans',
    name: 'plans',
    component: () => import('../views/Plans.vue')
  },
  {
    path: '/app/switches',
    name: 'switches',
    component: () => import('../views/Switches.vue')
  },
  {
    path: '/app/windowContacts',
    name: 'windowContacts',
    component: () => import('../views/WindowContacts.vue')
  },
  {
    path: '/app/appliances',
    name: 'appliances',
    component: () => import('../views/Appliances.vue')
  },
  {
    path: '/app/system',
    name: 'system',
    component: () => import('../views/System.vue')
  },
  {
    path: '/app/colortest',
    name: 'colortest',
    component: () => import('../views/ColorTest.vue')
  },
  {
    path: '/settings/about',
    name: 'about',
    component: () => import('../views/About.vue')
  },
  {
    path: '/:catchAll(.*)',
    name: 'catchAll',
    component: () => import('../views/page404.vue')
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

// After a GUI update the old page files are gone and the web server answers
// them with index.html, so opening a page the tab had not loaded yet fails
// without a word. Reload straight at the page the user wanted (openspec change
// `recover-unresponsive-page`).
let pendingTarget: Route | null = null

router.beforeEach((to, from, next) => {
  pendingTarget = to
  // `?debug=1` / `?debug=0` on any page switches the debug mode of this device.
  applyDebugQuery(to.query)
  next()
})

export function isChunkLoadError (err: any): boolean {
  if (err == null) {
    return false
  }
  return err.name === 'ChunkLoadError' || /Loading (CSS )?chunk \S+ failed/.test(String(err.message))
}

router.onError(err => {
  if (!isChunkLoadError(err)) {
    return
  }
  const href = pendingTarget != null ? router.resolve(pendingTarget.fullPath).href : undefined
  recovery.reportChunkError(href)
})

export default router
