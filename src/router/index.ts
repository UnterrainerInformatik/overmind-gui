import Vue from 'vue'
import VueRouter, { Route, RouteConfig } from 'vue-router'
import { singleton as recovery } from '@/utils/connectionRecovery'

Vue.use(VueRouter)

const routes: Array<RouteConfig> = [
  {
    path: '/',
    redirect: '/app/switches'
  },
  {
    path: '/app/kioskoverview',
    name: 'kioskOverview',
    component: () => import('../views/KioskOverview.vue')
  },
  {
    path: '/app/test',
    name: 'test',
    component: () => import('../views/Test.vue')
  },
  {
    path: '/app/kiosklights',
    name: 'kioskLights',
    component: () => import('../views/KioskLights.vue')
  },
  {
    path: '/app/kioskplugs',
    name: 'kioskPlugs',
    component: () => import('../views/KioskPlugs.vue')
  },
  {
    path: '/app/kioskmovement',
    name: 'kioskMovement',
    component: () => import('../views/KioskMovement.vue')
  },
  {
    path: '/app/kioskpresence',
    name: 'kioskPresence',
    component: () => import('../views/KioskPresence.vue')
  },
  {
    path: '/app/kioskcontact',
    name: 'kioskContact',
    component: () => import('../views/KioskContact.vue')
  },
  {
    path: '/app/kioskcamera',
    name: 'kioskCamera',
    component: () => import('../views/KioskCamera.vue')
  },
  {
    path: '/app/kioskcameras',
    name: 'kioskCameras',
    component: () => import('../views/KioskCameras.vue')
  },
  {
    path: '/app/kioskaudio',
    name: 'kioskAudio',
    component: () => import('../views/KioskAudio.vue')
  },
  {
    path: '/app/kioskpersonen',
    name: 'kioskPersonen',
    component: () => import('../views/KioskPersonen.vue')
  },
  {
    path: '/app/kioskpersonenverwaltung',
    name: 'kioskPersonenVerwaltung',
    component: () => import('../views/KioskPersonenVerwaltung.vue')
  },
  {
    path: '/app/kioskpersonenevents',
    name: 'kioskPersonenEvents',
    component: () => import('../views/KioskPersonenEvents.vue')
  },
  {
    path: '/app/kioskpersonenarchiv',
    name: 'kioskPersonenArchiv',
    component: () => import('../views/KioskPersonenArchiv.vue')
  },
  {
    path: '/app/kioskmigrations',
    name: 'kioskMigrations',
    component: () => import('../views/KioskMigrations.vue')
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
