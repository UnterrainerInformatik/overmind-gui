<template>
  <div :class="['flip-card', { flip: showBack }]" v-bind="$attrs" v-on="$listeners">
    <div class="flip-card-inner">
      <!-- The front face is in the flow and gives the card its size; the back
           face lies over it (change `overview-status-row-and-plan-bar`, task
           3.6), so the card keeps its size while the details are shown. The
           hidden face is taken out of the focus order. -->
      <div class="flip-card-front" :aria-hidden="showBack ? 'true' : null" :inert="showBack">
        <slot name="front"></slot>
      </div>
      <div class="flip-card-back" :aria-hidden="showBack ? null : 'true'" :inert="!showBack">
        <slot name="back"></slot>
      </div>
    </div>
  </div>
</template>

<script lang="js">

export default {
  name: 'FlipCard',

  props: {
    data: { default: null }
  },

  data: () => ({
    showBack: false
  }),

  methods: {
    flip () {
      this.showBack = !this.showBack
    }
  }
}
</script>

<style lang="scss">
@import 'index.scss';

.flip-card {
  perspective: 1000px;
}

.flip-card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform 0.6s;
  transform-style: preserve-3d;
}

.flip .flip-card-inner {
  transform: rotateY(180deg);
}

.flip-card-front,
.flip-card-back {
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}

.flip-card-front {
  height: 100%;
}

.flip-card-back {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  overflow: hidden;
  transform: rotateY(180deg);
}
</style>
