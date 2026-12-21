<template>
  <span class="audio-playing-bars" :class="{ 'audio-playing-bars--hidden': !playing }" aria-hidden="true">
    <span></span><span></span><span></span>
  </span>
</template>

<script lang="js">
/**
 * The one sign for "playing right now" (openspec change
 * `refine-kiosk-audio-and-chrome`, design D1): three light blue bars that move
 * while `playing` and stand still under reduced motion. Without `playing` the
 * bars are hidden but keep their place, so text beside them does not move.
 * Decoration only: the state is told in words elsewhere (button, row text).
 */
export default {
  name: 'AudioPlayingBars',

  props: {
    playing: { type: Boolean, default: true }
  }
}
</script>

<style lang="scss">
.audio-playing-bars {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: flex-end;
  gap: 2px;
  width: 14px;
  height: 14px;

  > span {
    flex: 0 0 auto;
    width: 3px;
    height: 100%;
    background-color: var(--c-highlight);
    transform-origin: bottom;
    animation: audio-playing-bars 0.9s ease-in-out infinite;
  }

  > span:nth-child(1) {
    transform: scaleY(0.45);
    animation-delay: -0.3s;
  }

  > span:nth-child(2) {
    transform: scaleY(0.8);
    animation-delay: -0.6s;
  }

  > span:nth-child(3) {
    transform: scaleY(0.6);
  }

  &.audio-playing-bars--hidden {
    visibility: hidden;

    > span {
      animation: none;
    }
  }
}

@keyframes audio-playing-bars {
  0%, 100% { transform: scaleY(0.35); }
  50% { transform: scaleY(1); }
}

// Standing bars of different heights: still "playing", without movement.
@media (prefers-reduced-motion: reduce) {
  .audio-playing-bars > span {
    animation: none !important;
  }
}
</style>
