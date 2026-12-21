/**
 * `v-scroll-fade`: a row that scrolls sideways shows at each cut edge that
 * more follows (openspec change `refine-kiosk-audio-and-chrome`, D7). It sets
 * `scroll-fade-x--left` / `scroll-fade-x--right` on the element while content
 * lies behind that edge; the class `scroll-fade-x` (styles/_kiosk.scss) draws
 * the fade. Follows scrolling, its own size and its content's size.
 */
function update (el) {
  const left = el.scrollLeft > 1
  const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
  el.classList.toggle('scroll-fade-x--left', left)
  el.classList.toggle('scroll-fade-x--right', right)
}

export const scrollFade = {
  inserted (el) {
    el.classList.add('scroll-fade-x')
    const state = { onScroll: () => update(el) }
    el.addEventListener('scroll', state.onScroll, { passive: true })
    if (typeof ResizeObserver !== 'undefined') {
      state.observer = new ResizeObserver(() => update(el))
      state.observer.observe(el)
      Array.from(el.children).forEach((child) => state.observer.observe(child))
    } else {
      window.addEventListener('resize', state.onScroll)
    }
    el.__scrollFade = state
    update(el)
  },

  // children come and go (chips with their streams, the tools of the bar)
  componentUpdated (el) {
    const state = el.__scrollFade
    if (state && state.observer) {
      Array.from(el.children).forEach((child) => state.observer.observe(child))
    }
    update(el)
  },

  unbind (el) {
    const state = el.__scrollFade
    if (!state) {
      return
    }
    el.removeEventListener('scroll', state.onScroll)
    if (state.observer) {
      state.observer.disconnect()
    } else {
      window.removeEventListener('resize', state.onScroll)
    }
    delete el.__scrollFade
  }
}
