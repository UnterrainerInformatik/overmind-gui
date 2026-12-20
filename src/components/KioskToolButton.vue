<template>
  <button
    type="button"
    :class="['kiosk-tool-btn', { 'kiosk-tool-btn--active': active, 'kiosk-tool-btn--icon': iconOnly }]"
    :aria-label="name || label"
    :aria-pressed="pressable ? String(active) : undefined"
    :title="name || label"
    :disabled="disabled"
    @click="$emit('click', $event)"
  >
    <v-icon>{{ icon }}</v-icon>
    <span v-if="!iconOnly" class="kiosk-tool-btn-label">{{ label }}</span>
  </button>
</template>

<script lang="js">
/**
 * One tool of a kiosk tool bar (openspec change `kiosk-plan-tools`, design
 * D5): icon and name, at least 44 × 44 px, the name as accessible name also
 * when only the icon is shown. The active tool is filled and underlined, so it
 * is told apart by more than its colour, and exposed as pressed.
 */
export default {
  name: 'KioskToolButton',

  props: {
    icon: { type: String, required: true },
    label: { type: String, required: true },
    // the accessible name when it differs from the label
    name: { type: String, default: null },
    active: { type: Boolean, default: false },
    // false for a plain action such as the back arrow: no pressed state
    pressable: { type: Boolean, default: true },
    iconOnly: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false }
  }
}
</script>

<style lang="scss">
.kiosk-tool-btn {
  flex: 0 0 auto;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 44px;
  height: 44px;
  padding: 0 10px;
  border-radius: var(--radius-m);
  color: var(--c-text-high);
  font-size: var(--fs-14);
  white-space: nowrap;
  cursor: pointer;

  .v-icon {
    color: inherit;
    font-size: var(--fs-24);
  }

  &:hover,
  &:focus-visible {
    background-color: var(--c-hover);
  }

  &:active {
    background-color: var(--c-pressed);
  }

  &:disabled {
    opacity: 0.38;
    cursor: default;
  }

  &.kiosk-tool-btn--icon {
    padding: 0;
    width: 44px;
  }

  // fill and a white underline: not by colour alone
  &.kiosk-tool-btn--active {
    background-color: var(--c-selected);
    color: var(--c-text-on-fill);
    font-weight: 500;

    &::after {
      content: '';
      position: absolute;
      left: 6px;
      right: 6px;
      bottom: 3px;
      height: 3px;
      border-radius: var(--radius-s);
      background-color: var(--c-text-on-fill);
    }
  }
}
</style>
