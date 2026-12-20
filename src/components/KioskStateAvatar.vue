<template>
  <span
    class="kiosk-state-avatar"
    :class="on ? 'kiosk-state-avatar--on' : 'kiosk-state-avatar--off'"
    :style="style"
  >
    <slot></slot>
  </span>
</template>

<script lang="js">
/**
 * The round state symbol of a switch tile (openspec change
 * `design-tokens-and-readability`, D6): a filled circle when on, an outlined
 * circle when off, so on and off differ by shape and not by colour alone.
 * `color` is a configured colour of the active state (a CSS value) and fills
 * the circle while on.
 */
export default {
  name: 'KioskStateAvatar',

  props: {
    on: { type: Boolean, default: false },
    color: { type: String, default: null },
    size: { type: Number, default: 38 }
  },

  computed: {
    style () {
      const s = { width: this.size + 'px', height: this.size + 'px' }
      if (this.on && this.color) {
        s.backgroundColor = this.color
      }
      return s
    }
  }
}
</script>

<style lang="scss">
.kiosk-state-avatar {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-full);
  box-sizing: border-box;
  vertical-align: middle;

  .v-icon {
    color: var(--c-text-on-fill);
  }
}

.kiosk-state-avatar--on {
  background-color: var(--c-on-strong);
}

.kiosk-state-avatar--off {
  border: 2px solid var(--c-text-on-fill);
}
</style>
