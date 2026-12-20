import tooltips from './toolTips'
import snackbar from './snackbar'
import recovery from './recovery'

const store = {

  namespaced: true,

  modules: {
    tooltips,
    snackbar,
    recovery
  },

  state: () => ({
    drawerVisible: false,
    lastMdAndUp: true,
    floorplan: null
  }),

  mutations: {
    drawerVisible (state, value) {
      state.drawerVisible = value
    },
    toggleDrawerVisible (state) {
      state.drawerVisible = !state.drawerVisible
    },
    lastMdAndUp (state, value) {
      state.lastMdAndUp = value
    },
    floorplan (state, value) {
      state.floorplan = value
    }
  },

  actions: {
    drawerVisible (context, { value, time }) {
      setTimeout(() => {
        context.commit('drawerVisible', value)
      }, time)
      return Promise.resolve()
    },
    toggleDrawerVisible (context) {
      context.commit('toggleDrawerVisible')
      return Promise.resolve()
    },
    lastMdAndUp (context, value) {
      context.commit('lastMdAndUp', value)
      return Promise.resolve()
    },
    floorplan (context, value) {
      context.commit('floorplan', value)
      return Promise.resolve()
    }
  },

  getters: {
    drawerVisible: state => {
      return state.drawerVisible
    },
    lastMdAndUp: state => {
      return state.lastMdAndUp
    },
    floorplan: state => {
      return state.floorplan
    }
  }

}

export default store
