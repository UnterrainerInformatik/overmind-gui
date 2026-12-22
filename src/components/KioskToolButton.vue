<template>
  <button
    type="button"
    :class="['kiosk-tool-btn', { 'kiosk-tool-btn--active': active, 'kiosk-tool-btn--icon': iconOnly, 'kiosk-tool-btn--busy': busy }]"
    :aria-label="name || label"
    :aria-pressed="pressable ? String(active) : undefined"
    :title="name || label"
    :disabled="disabled || busy"
    :aria-busy="busy ? 'true' : undefined"
    @click="$emit('click', $event)"
  >
    <v-progress-circular v-if="busy" indeterminate size="24" width="3"></v-progress-circular>
    <v-icon v-else>{{ icon }}</v-icon>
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
    disabled: { type: Boolean, default: false },
    // its action is running: a spinner in place of the icon, not tappable
    busy: { type: Boolean, default: false }
  }
}
</script>

<style lang="scss">
@import '@/styles/_signs.scss';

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

  // at work, not unavailable
  &.kiosk-tool-btn--busy:disabled {
    opacity: 1;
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

    // the line shared with the shuffle toggle (styles/_signs.scss)
    &::after {
      @include on-line(6px, 3px);
    }
  }
}
</style>
