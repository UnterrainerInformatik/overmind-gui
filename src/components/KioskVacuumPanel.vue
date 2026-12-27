<template>
  <div class="kiosk-vacuum-panel" :class="'kiosk-vacuum-panel--' + shown">
    <!-- the state: symbol and words, never colour alone -->
    <p class="kiosk-vacuum-state">
      <v-icon class="kiosk-vacuum-state-icon" aria-hidden="true">{{ stateIcon }}</v-icon>
      <span class="kiosk-vacuum-state-text">{{ $t('page.kiosk.vacuum.state.' + shown) }}</span>
      <span class="kiosk-vacuum-state-name">{{ vacuum.name }}</span>
    </p>

    <!-- The main control: the overview's switch tile, larger. On sends the
         vacuum over its floor, off sends it back to its station. -->
    <button
      type="button"
      role="switch"
      class="kiosk-vacuum-switch"
      :class="['kiosk-vacuum-switch--' + switchState, { 'kiosk-vacuum-switch--busy': switchBusy }]"
      :aria-checked="switchState === 'on' ? 'true' : 'false'"
      :aria-busy="switchBusy ? 'true' : undefined"
      :aria-disabled="switchLocked ? 'true' : undefined"
      :disabled="!usable"
      @click="tapSwitch"
    >
      <span class="kiosk-vacuum-switch-avatar" aria-hidden="true">
        <v-icon :class="{ 'kiosk-vacuum-spin': switchBusy }">{{ switchIcon }}</v-icon>
      </span>
      <span class="kiosk-vacuum-switch-text">
        <span class="kiosk-vacuum-switch-title">{{ $t('page.kiosk.vacuum.switch', { floor: floorName }) }}</span>
        <span v-if="switchNote" class="kiosk-vacuum-switch-note">{{ switchNote }}</span>
      </span>
    </button>

    <!-- what a tap on one of the buttons below is waiting for -->
    <p class="kiosk-vacuum-note" role="status">{{ buttonNote }}</p>

    <!-- Two smaller buttons, always in the same place; one that does not apply
         is disabled, not removed. -->
    <div class="kiosk-vacuum-buttons">
      <button
        v-if="entrance"
        type="button"
        class="kiosk-vacuum-btn kiosk-vacuum-btn--entrance"
        :aria-busy="busyCommand === 'cleanEntrance' ? 'true' : undefined"
        :disabled="!usable || !!pending || !entranceEnabled"
        @click="$emit('command', 'cleanEntrance')"
      >
        <v-icon :class="{ 'kiosk-vacuum-spin': busyCommand === 'cleanEntrance' }" aria-hidden="true">{{ busyCommand === 'cleanEntrance' ? 'autorenew' : 'door_front' }}</v-icon>
        <span>{{ $t('page.kiosk.vacuum.entrance') }}</span>
      </button>
      <span v-else></span>
      <button
        type="button"
        class="kiosk-vacuum-btn kiosk-vacuum-btn--pause"
        :aria-busy="pauseBusy ? 'true' : undefined"
        :disabled="!usable || !!pending || !pause.enabled"
        @click="$emit('command', pause.command)"
      >
        <v-icon :class="{ 'kiosk-vacuum-spin': pauseBusy }" aria-hidden="true">{{ pauseBusy ? 'autorenew' : pauseIcon }}</v-icon>
        <span>{{ $t('page.kiosk.vacuum.' + pauseLabel) }}</span>
      </button>
    </div>
  </div>
</template>

<script lang="js">
import { switchState, switchCommand, takesCommands, hasEntrance, entranceEnabled, pauseButton } from '@/utils/vacuumState'

const STATE_ICONS = {
  docked: 'battery_charging_full',
  active: 'cleaning_services',
  paused: 'pause_circle',
  stopped: 'report_problem',
  gone: 'link_off'
}

/**
 * The controls of one robot vacuum on the vacuum page (openspec change
 * `kiosk-vacuum-page`): its state, the switch and the two smaller buttons.
 * It sends nothing itself: a tap emits `command` with the command's name, the
 * page sends it and hands back what is waited for as `pending`.
 *
 * While a command is waited for nothing takes a tap, except the switch during
 * a start that may take minutes (`pending.cancellable`, the Deebot): there a
 * tap sends the vacuum back to its station.
 */
export default {
  name: 'KioskVacuumPanel',

  props: {
    // the appliance as `vacuumLive.ts` publishes it
    vacuum: { type: Object, required: true },
    // `vacuumState.shownState` of it
    shown: { type: String, required: true },
    floorName: { type: String, required: true },
    // the command that was sent and is waited for, or null
    pending: { type: Object, default: null }
  },

  computed: {
    /** Reachable and not read-only. */
    usable () {
      return this.shown !== 'gone' && takesCommands(this.vacuum)
    },
    switchState () {
      return this.usable ? switchState(this.shown) : 'unknown'
    },
    stateIcon () {
      return STATE_ICONS[this.shown]
    },
    busyCommand () {
      return this.pending ? this.pending.command : null
    },
    /** The switch itself is waited for: a start of the floor or the way home. */
    switchBusy () {
      return this.busyCommand === 'clean' || this.busyCommand === 'dock'
    },
    cancellable () {
      return !!this.pending && this.pending.cancellable
    },
    /** The switch takes no tap, but is not unavailable. */
    switchLocked () {
      return !!this.pending && !this.cancellable
    },
    switchIcon () {
      if (this.switchState === 'unknown') {
        return 'link_off'
      }
      return this.switchBusy ? 'autorenew' : 'power_settings_new'
    },
    switchNote () {
      if (this.shown === 'gone') {
        return ''
      }
      if (!this.usable) {
        return this.$t('page.kiosk.vacuum.readOnly')
      }
      if (this.busyCommand === 'cleanEntrance' && this.cancellable) {
        return this.$t('page.kiosk.vacuum.entranceCancel')
      }
      if (this.switchBusy) {
        return this.$t(this.cancellable ? 'page.kiosk.vacuum.waitingCancel' : 'page.kiosk.vacuum.waiting')
      }
      return this.$t(this.switchState === 'on' ? 'page.kiosk.vacuum.switchOn' : 'page.kiosk.vacuum.switchOff')
    },
    /** Said once for the button that waits; the switch says its own. */
    buttonNote () {
      return this.pending && !this.switchBusy ? this.$t('page.kiosk.vacuum.waiting') : ''
    },
    entrance () {
      return hasEntrance(this.vacuum)
    },
    entranceEnabled () {
      return entranceEnabled(this.shown)
    },
    pause () {
      return pauseButton(this.shown)
    },
    pauseBusy () {
      return this.busyCommand === 'pause' || this.busyCommand === 'resume'
    },
    // while its command is waited for the button keeps the name that was tapped
    pauseLabel () {
      return this.pauseBusy ? this.busyCommand : this.pause.command
    },
    pauseIcon () {
      return this.pause.command === 'resume' ? 'play_arrow' : 'pause'
    }
  },

  methods: {
    tapSwitch () {
      if (!this.usable) {
        return
      }
      if (this.pending) {
        if (this.cancellable) {
          this.$emit('command', 'dock')
        }
        return
      }
      const command = switchCommand(this.shown)
      if (command) {
        this.$emit('command', command)
      }
    }
  }
}
</script>

<style lang="scss">
.kiosk-vacuum-panel {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  min-width: 0;
  min-height: 0;
  padding: var(--sp-4) var(--sp-5);
  border: 1px solid var(--c-divider);
  border-radius: var(--radius-m);
  background-color: var(--c-surface-1);
}

.kiosk-vacuum-state {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  min-height: 32px;
  margin: 0;
  font-size: var(--fs-24);
  line-height: 28px;
  color: var(--c-text-high);
}

.v-icon.kiosk-vacuum-state-icon {
  font-size: var(--fs-28);
  color: var(--c-on-edge);
}

.kiosk-vacuum-panel--docked .v-icon.kiosk-vacuum-state-icon {
  color: var(--c-off-edge);
}

.kiosk-vacuum-panel--stopped .v-icon.kiosk-vacuum-state-icon {
  color: var(--c-warning-text);
}

.kiosk-vacuum-panel--gone {
  .kiosk-vacuum-state,
  .v-icon.kiosk-vacuum-state-icon {
    color: var(--c-text-medium);
  }
}

.kiosk-vacuum-state-name {
  margin-left: auto;
  font-size: var(--fs-14);
  color: var(--c-text-medium);
  white-space: nowrap;
}

// The switch tile: the fills, edges and round state symbol of the overview's
// switch tiles (filled circle when on, outlined when off).
.kiosk-vacuum-switch {
  flex: 0 1 128px;
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  min-height: 78px;
  padding: 0 var(--sp-5);
  border: 1px solid var(--c-off-edge);
  border-radius: var(--radius-m);
  background-color: var(--c-off);
  color: var(--c-text-on-fill);
  text-align: left;
  cursor: pointer;

  &--on {
    border-color: var(--c-on-edge);
    background-color: var(--c-on);

    .kiosk-vacuum-switch-avatar {
      border-color: transparent;
      background-color: var(--c-on-strong);
    }

    .kiosk-vacuum-switch-title {
      font-weight: 500;
    }
  }

  // a device that does not answer: offline grey, never red
  &--unknown {
    border-color: var(--c-offline);
    background-color: var(--c-surface-2);
    color: var(--c-text-medium);
    cursor: default;

    .kiosk-vacuum-switch-avatar {
      border-color: var(--c-offline);
    }
  }

  &[aria-disabled='true'] {
    cursor: default;
  }
}

.kiosk-vacuum-switch-avatar {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border: 2px solid currentColor;
  border-radius: var(--radius-full);

  .v-icon {
    font-size: var(--fs-28);
    color: inherit;
  }
}

.kiosk-vacuum-switch-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.kiosk-vacuum-switch-title {
  font-size: var(--fs-28);
  line-height: 32px;
}

.kiosk-vacuum-switch-note {
  font-size: var(--fs-16);
  line-height: 20px;
}

.kiosk-vacuum-note {
  flex: 0 0 auto;
  min-height: 20px;
  margin: auto 0 calc(-1 * var(--sp-2));
  font-size: var(--fs-14);
  line-height: 20px;
  color: var(--c-text-medium);
  text-align: right;
}

.kiosk-vacuum-buttons {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--sp-2);
}

.kiosk-vacuum-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-2);
  height: 64px;
  padding: 0 var(--sp-4);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-m);
  background-color: var(--c-surface-1);
  color: var(--c-text-high);
  font-size: var(--fs-20);
  white-space: nowrap;
  cursor: pointer;

  .v-icon {
    font-size: var(--fs-24);
    color: inherit;
  }

  &:hover,
  &:focus-visible {
    background-color: var(--c-hover);
  }

  &:active {
    background-color: var(--c-pressed);
  }

  &:disabled {
    border-color: var(--c-divider);
    background-color: var(--c-surface-1);
    color: var(--c-text-disabled);
    cursor: default;
  }

  // at work, not unavailable
  &[aria-busy='true']:disabled {
    border-color: var(--c-border);
    color: var(--c-text-high);
  }
}

// the symbol of the control that waits turns; with reduced motion it stands
// (styles/_controls.scss) and the words say it
.v-icon.kiosk-vacuum-spin {
  animation: kiosk-vacuum-spin 1.2s linear infinite;
}

@keyframes kiosk-vacuum-spin {
  to {
    transform: rotate(360deg);
  }
}

// the phone: the overview's tile height, smaller buttons
@media (max-width: 599px) {
  .kiosk-vacuum-panel {
    flex: 0 0 auto;
    gap: var(--sp-2);
    padding: var(--sp-3);
  }

  .kiosk-vacuum-state {
    font-size: var(--fs-20);
    line-height: 24px;
  }

  .kiosk-vacuum-switch {
    flex: 0 0 auto;
    gap: var(--sp-3);
    padding: var(--sp-2) var(--sp-4);
  }

  .kiosk-vacuum-switch-avatar {
    width: 40px;
    height: 40px;

    .v-icon {
      font-size: var(--fs-24);
    }
  }

  .kiosk-vacuum-switch-title {
    font-size: var(--fs-20);
    line-height: 22px;
  }

  .kiosk-vacuum-switch-note {
    font-size: var(--fs-14);
    line-height: 18px;
  }

  .kiosk-vacuum-note {
    margin: 0;
  }

  .kiosk-vacuum-btn {
    height: 48px;
    padding: 0 var(--sp-2);
    font-size: var(--fs-14);
  }
}
</style>
