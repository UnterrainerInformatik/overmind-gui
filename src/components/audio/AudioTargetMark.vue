<template>
  <span v-if="target" class="audio-target-mark" :style="{ '--audio-target-color': target.color }">
    <span class="audio-target-mark-band"></span>
    <span class="audio-target-mark-name">{{ target.name }}</span>
  </span>
</template>

<script lang="js">
/**
 * Whose queue, radio or audiobooks a popup shows: the selected target's name
 * after the popup's title, with a band in its colour (openspec change
 * `refine-kiosk-audio-and-chrome`, D5). Not a control.
 */
export default {
  name: 'AudioTargetMark',

  props: {
    /** a resolved target (`resolveTarget`), or null */
    target: { type: Object, default: null }
  }
}
</script>

<style lang="scss">
.audio-target-mark {
  display: inline-flex;
  flex: 0 1 auto;
  align-items: center;
  gap: 6px;
  min-width: 0;
  margin-left: 12px;
  font-size: var(--fs-14);
  font-weight: 400;
  line-height: 20px;
  color: var(--c-text-medium);
}

.audio-target-mark-band {
  flex: 0 0 6px;
  width: 6px;
  height: 18px;
  border-radius: var(--radius-s);
  background-color: var(--audio-target-color);
}

.audio-target-mark-name {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
