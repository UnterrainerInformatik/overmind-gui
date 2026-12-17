/**
 * What the connection recovery shows (openspec change
 * `recover-unresponsive-page`): the short note after a successful client
 * restart and the persistent hint when the page is stuck again shortly after
 * an automatic reload.
 */
const store = {

  namespaced: true,

  state: () => ({
    renewed: false,
    hint: false
  }),

  mutations: {
    renewed (state, value) {
      state.renewed = value
    },
    hint (state, value) {
      state.hint = value
    }
  },

  getters: {
    renewed: state => state.renewed,
    hint: state => state.hint
  }

}

export default store
