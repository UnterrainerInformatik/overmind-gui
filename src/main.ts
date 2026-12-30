import 'typeface-roboto'
import Vue from 'vue'
import App from './App.vue'

import router from './router'

import VueI18n from 'vue-i18n'
import messages from '@/locales/i18n'
import { bindLanguage, setLanguage, storedLanguage } from '@/locales/language'

import vuetify from '@/plugins/vuetify'
import store from '@/store'

import axios from 'axios'
import VueAxios from 'vue-axios'

import VueGoogleCharts from 'vue-google-charts'

import { singleton as recovery, RecoveryNotice } from '@/utils/connectionRecovery'
import { singleton as axiosUtils } from '@/utils/axiosUtils'
import { SseClient } from '@/utils/sseClient'

// Tells the script guard in public/index.html that the page files have arrived.
(window as unknown as { overmindStarted?: boolean }).overmindStarted = true

Vue.config.productionTip = false
Vue.config.ignoredElements = [/^go2rtc-/]

Vue.use(VueGoogleCharts)
Vue.use(VueI18n)
const i18n = new VueI18n({
  locale: 'de',
  messages
})
// Language of i18n, Vuetify and `<html lang>` before the first paint.
bindLanguage(i18n, vuetify)
setLanguage(storedLanguage(), false)
Vue.use(VueAxios, axios)

function sessionStorageOrNull (): Storage | null {
  try {
    return window.sessionStorage
  } catch (e) {
    return null
  }
}

/** True when the GUI's server delivers the entry page (a proxy without it answers 404 or 502). */
async function checkPage (): Promise<boolean> {
  const abort = new AbortController()
  const timer = window.setTimeout(() => abort.abort(), 5000)
  try {
    const response = await fetch(process.env.BASE_URL + 'index.html', { cache: 'no-store', signal: abort.signal })
    return response.ok && (await response.text()).includes('id="app"')
  } catch (e) {
    return false
  } finally {
    window.clearTimeout(timer)
  }
}

// The recovery ladder of a stuck page (openspec change `recover-unresponsive-page`).
recovery.configure({
  restartClient: () => {
    axiosUtils.restart()
    SseClient.getInstance().reconnectNow()
  },
  checkHealth: () => axiosUtils.checkHealth(),
  checkPage,
  reload: (url?: string) => {
    if (url) {
      window.location.assign(url)
    } else {
      window.location.reload()
    }
  },
  now: () => Date.now(),
  setTimer: (fn, ms) => { window.setTimeout(fn, ms) },
  storage: sessionStorageOrNull(),
  notify: (notice: RecoveryNotice) => {
    if (notice === 'renewed') {
      store.commit('gui/recovery/renewed', true)
    } else {
      store.commit('gui/recovery/hint', notice === 'hint')
    }
  }
})

// The frame (kiosk or classic) follows the route's `meta.kiosk`, so the app is
// mounted once the first route is resolved: before that `$route` is the empty
// start route and the classic frame would flash up on a kiosk page (openspec
// change `kiosk-frame-and-navigation`). The instance is created right away,
// because creating it is what starts the router's first navigation. If the
// first page's chunk fails, `router.onError` has already handed it to
// connection recovery; the app is mounted anyway so a recovery hint can show.
const app = new Vue({
  vuetify,
  i18n,
  store,
  router,
  render: h => h(App)
})
let mounted = false
function mount (): void {
  if (!mounted) {
    mounted = true
    app.$mount('#app')
  }
}
router.onReady(mount, mount)
