<template>
  <component
    :is="plain ? 'div' : to ? 'router-link' : 'button'"
    :type="plain || to ? null : 'button'"
    :to="to"
    class="kiosk-list-row"
    :class="{ 'kiosk-list-row--compact': compact, 'kiosk-list-row--plain': plain }"
    :title="title || (caption ? `${name} · ${caption}` : name)"
    v-on="plain || to ? {} : { click: onClick }"
  >
    <span v-if="$slots.leading || $scopedSlots.leading" class="kiosk-list-row-leading"><slot name="leading"></slot></span>
    <span class="kiosk-list-row-text">
      <span class="kiosk-list-row-name">{{ name }}</span>
      <span v-if="caption" class="kiosk-list-row-caption">{{ caption }}</span>
      <slot></slot>
    </span>
    <span v-if="!compact && ($slots.trailing || $scopedSlots.trailing)" class="kiosk-list-row-trailing"><slot name="trailing"></slot></span>
  </component>
</template>

<script lang="js">
/**
 * One entry of a kiosk list (openspec change `kiosk-states-lists-and-popups`,
 * design D9; from the audiobooks' `AudioListRow`): a full-width button - or a
 * link with `to` - with an optional leading symbol or picture, the name, a
 * caption below it, anything else below the caption (default slot, e.g. a
 * progress bar) and an optional trailing part. Name and caption are cut with
 * an ellipsis. `compact` is the fixed-width card of a horizontal row, without
 * the trailing part. `plain` is a row that is no control itself, for a row
 * whose leading or trailing part holds controls of its own.
 */
export default {
  name: 'KioskListRow',

  props: {
    name: { type: String, required: true },
    caption: { type: String, default: null },
    /** a route: the row becomes a link */
    to: { type: [String, Object], default: null },
    /** hint instead of name and caption */
    title: { type: String, default: null },
    compact: { type: Boolean, default: false },
    /** not a control: no button, no click */
    plain: { type: Boolean, default: false }
  },

  methods: {
    onClick (event) {
      this.$emit('click', event)
    }
  }
}
</script>

<style lang="scss">
.kiosk-list-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  height: 56px;
  min-height: 48px;
  min-width: 0;
  padding: 0 4px;
  text-align: left;
  color: inherit !important;
  text-decoration: none;
  background: none;
  border: none;
  border-bottom: 1px solid var(--c-divider);
}

.kiosk-list-row-leading {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
}

.kiosk-list-row-text {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.kiosk-list-row-name,
.kiosk-list-row-caption {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

// name in the high text colour, caption 14 px in the medium one (change
// `refine-kiosk-audio-and-chrome`, spec `kiosk-popups` "Row text")
.kiosk-list-row-name {
  font-size: var(--fs-16);
  line-height: 20px;
  color: var(--c-text-high);
}

.kiosk-list-row-caption {
  font-size: var(--fs-14);
  line-height: 18px;
  color: var(--c-text-medium);
}

.kiosk-list-row-trailing {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.kiosk-list-row--compact {
  padding: 0 10px 0 8px;
  border-bottom: none;
  border-radius: var(--radius-m);
  background-color: var(--c-surface-3);

  .kiosk-list-row-name {
    font-size: var(--fs-14);
    line-height: 18px;
  }
}
</style>
