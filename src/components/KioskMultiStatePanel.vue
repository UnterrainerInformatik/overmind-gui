<template>
  <div
    v-if="inline"
    class="multi-state-inline ma-1"
    role="group"
    :aria-label="plainLabel"
  >
    <div class="multi-state-inline-label">
      <span class="multi-state-inline-label-text" v-html="config.label"></span>
      <span v-if="note" class="multi-state-inline-note">
        <v-icon v-if="note.icon">{{ note.icon }}</v-icon>
        {{ note.text }}
      </span>
    </div>
    <div class="multi-state-inline-states">
      <button
        v-for="state in config.states"
        :key="state.id"
        type="button"
        class="multi-state-inline-state"
        :class="{
          'multi-state-inline-state--active': activeState && state.id === activeState.id,
          'multi-state-inline-state--pulse': pulses(state)
        }"
        :style="inlineStateStyle(state)"
        :aria-pressed="String(!!activeState && state.id === activeState.id)"
        @click="tapState(state)"
      >
        <v-icon v-if="state.icon">{{ state.icon }}</v-icon>
        <span v-html="state.label"></span>
      </button>
    </div>
  </div>
  <div v-else class="multi-state-panel-wrapper">
    <v-icon
      class="multi-state-hint-icon"
      small
    >format_list_bulleted</v-icon>
    <KioskPanel
      :isEnabled="calculateEnabled"
      pa="1"
      :compact="compact"
      @click="openDialog"
      :borderColorRaw="activeState && activeState.colorSelectedIcon ? activeState.colorSelectedIcon : null"
    >
      <template v-slot:title>
        <KioskStateAvatar
          :on="!!isOverrideActive"
          :color="isOverrideActive && activeState.colorSelectedIcon ? activeState.colorSelectedIcon : null"
          :size="compact ? 32 : 38"
        >
          <v-icon v-if="activeState && activeState.icon">{{ activeState.icon }}</v-icon>
          <v-icon v-else-if="config.icon">{{ config.icon }}</v-icon>
          <v-icon v-else>tune</v-icon>
        </KioskStateAvatar>
      </template>
      <template>
        <div class="multi-state-panel-content">
          <div class="multi-state-panel-label text-caption">
            <span v-html="config.label"></span>
          </div>
          <div class="multi-state-panel-state text-body-1 font-weight-bold">
            <span v-html="activeState ? activeState.label : ''"></span>
          </div>
        </div>
      </template>
    </KioskPanel>

    <v-dialog v-model="dialogOpen" max-width="320">
      <v-card>
        <KioskDialogHead :title="plainLabel" @close="dialogOpen = false"></KioskDialogHead>
        <v-list class="multi-state-list">
          <v-list-item
            v-for="state in config.states"
            :key="state.id"
            @click="selectState(state)"
            class="multi-state-item"
            :class="state.id === activeStateId ? 'multi-state-item-active' : 'multi-state-item-passive'"
            :style="state.colorDialog ? { backgroundColor: state.colorDialog } : {}"
          >
            <v-list-item-icon v-if="state.icon">
              <v-icon>{{ state.icon }}</v-icon>
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title><span v-html="state.label"></span></v-list-item-title>
              <v-list-item-subtitle v-if="state.description"><span v-html="state.description"></span></v-list-item-subtitle>
            </v-list-item-content>
          </v-list-item>
        </v-list>
      </v-card>
    </v-dialog>
  </div>
</template>

<script lang="js">
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import KioskPanel from '@/components/KioskPanel.vue'
import KioskStateAvatar from '@/components/KioskStateAvatar.vue'
import { singleton as plansService } from '@/utils/webservices/plansService'
import { dispatchMultiStateAction } from '@/types/multiStateButton'

// How long the inline display waits for the resolver to report a tapped state
// before it takes taps again.
const PENDING_MS = 3000

export default {
  name: 'KioskMultiStatePanel',

  props: {
    config: {
      type: Object,
      required: true
    },
    // the overview's low tile (openspec change `kiosk-overview-room-for-audio-bar`)
    compact: { type: Boolean, default: false },
    // all states side by side, one tap switches, no dialog (openspec change
    // `kiosk-frame-and-navigation`, decision 6)
    inline: { type: Boolean, default: false },
    // inline display: the state that pulses red while it is the active one
    // (openspec change `kiosk-entry-delay-pulse`)
    pulseStateId: { type: String, default: null },
    // inline display: `{ icon, text }` at the right of the head line, e.g.
    // "im Urlaub" while no state is marked (change
    // `kiosk-intrusion-alarm-vacation-and-pin`, D8)
    note: { type: Object, default: null }
  },

  components: {
    KioskDialogHead,
    KioskPanel,
    KioskStateAvatar
  },

  data: () => ({
    // null: not known yet, or none (see `resolveActiveState`)
    activeStateId: null,
    // every state that is on; only filled for a config with `actionsFor`
    activeStateIds: [],
    dialogOpen: false,
    // inline display: a transition is running, further taps are ignored ...
    busy: false,
    // ... and after it, until the resolver reports the new state (or the
    // time is up), so a quick second tap does not dispatch again
    pendingStateId: null,
    pendingUntil: 0,
    interval: null,
    polling: false
  }),

  computed: {
    activeState () {
      if (!this.config || !Array.isArray(this.config.states)) {
        return null
      }
      const byId = this.config.states.find(s => s.id === this.activeStateId)
      if (byId) return byId
      if (this.ownDefault) return null
      return this.config.states.find(s => s.id === this.config.defaultStateId) || null
    },
    // The default state says itself whether it holds, so "none" is possible
    // (change `kiosk-intrusion-alarm-vacation-and-pin`, D2).
    ownDefault () {
      const state = this.config.states.find(s => s.id === this.config.defaultStateId)
      return !!state && typeof state.isActive === 'function'
    },
    plainLabel () {
      return String((this.config && this.config.label) || '').replace(/<[^>]*>/g, '')
    },
    isOverrideActive () {
      return this.activeStateId != null && this.activeStateId !== this.config.defaultStateId
    }
  },

  // Optional parts of a config beside those in types/multiStateButton.ts
  // (change `kiosk-intrusion-alarm-vacation-and-pin`, D2):
  //   state.isActive()       in place of `planIdForCheckIfOn`; asked before the plans
  //   config.actionsFor(id, activeIds)  every action of a tap on `id`, in place
  //                          of the states' `offAction` and `onAction`
  //   config.intercept()     true: the tap is dealt with, nothing is sent
  methods: {
    async resolveActiveState () {
      if (!this.config || !Array.isArray(this.config.states)) {
        return this.config ? this.config.defaultStateId : null
      }
      const others = this.config.states.filter(s => s.id !== this.config.defaultStateId)
      const active = others.filter(s => s.isActive && s.isActive()).map(s => s.id)
      const all = !!this.config.actionsFor
      for (const state of others) {
        if (active.length > 0 && !all) break
        if (state.isActive || state.planIdForCheckIfOn == null) continue
        try {
          const enabled = await plansService.isPlanEnabled(state.planIdForCheckIfOn)
          if (enabled) {
            active.push(state.id)
          }
        } catch (e) {
          console.error('KioskMultiStatePanel: plan check failed', state.planIdForCheckIfOn, e)
        }
      }
      this.activeStateIds = active
      if (active.length > 0) {
        return active[0]
      }
      const home = this.config.states.find(s => s.id === this.config.defaultStateId)
      return this.ownDefault && !home.isActive() ? null : this.config.defaultStateId
    },

    async calculateEnabled () {
      const resolvedId = await this.resolveActiveState()
      this.activeStateId = resolvedId
      return resolvedId != null && resolvedId !== this.config.defaultStateId
    },

    pulses (state) {
      return this.pulseStateId !== null && state.id === this.pulseStateId &&
        !!this.activeState && state.id === this.activeState.id
    },

    inlineStateStyle (state) {
      const active = !!this.activeState && state.id === this.activeState.id
      // The pulse brings its own colours; inline ones would win over them.
      if (!active || this.pulses(state) || !(state.colorSelected || state.colorSelectedIcon)) {
        return {}
      }
      return {
        backgroundColor: state.colorSelected || null,
        borderColor: state.colorSelectedIcon || null
      }
    },

    // The same cadence KioskPanel polls `isEnabled` with; a check that is
    // still running is not started twice.
    async poll () {
      if (this.polling) return
      this.polling = true
      try {
        await this.calculateEnabled()
        if (this.pendingStateId != null && this.activeStateId === this.pendingStateId) {
          this.pendingStateId = null
        }
      } finally {
        this.polling = false
      }
    },

    async tapState (state) {
      if (this.busy) return
      if (this.config.intercept && this.config.intercept()) return
      if (this.pendingStateId != null && Date.now() < this.pendingUntil) return
      if (this.activeState && state.id === this.activeState.id) return
      this.busy = true
      try {
        await this.selectState(state)
      } finally {
        this.pendingStateId = state.id
        this.pendingUntil = Date.now() + PENDING_MS
        this.busy = false
      }
      // the marking follows the resolver, not the tap
      this.poll()
    },

    openDialog () {
      this.dialogOpen = true
    },

    async selectState (newState) {
      if (!newState) return
      if (newState.id === this.activeStateId) {
        this.dialogOpen = false
        return
      }
      if (this.config.actionsFor) {
        for (const action of this.config.actionsFor(newState.id, this.activeStateIds)) {
          try {
            await dispatchMultiStateAction(action)
          } catch (e) {
            console.error('KioskMultiStatePanel: action failed', e)
          }
        }
        this.dialogOpen = false
        return
      }
      const currentState = this.config.states.find(s => s.id === this.activeStateId)
      if (currentState && currentState.offAction) {
        try {
          await dispatchMultiStateAction(currentState.offAction)
        } catch (e) {
          console.error('KioskMultiStatePanel: offAction failed', e)
        }
      }
      if (newState.onAction) {
        try {
          await dispatchMultiStateAction(newState.onAction)
        } catch (e) {
          console.error('KioskMultiStatePanel: onAction failed', e)
        }
      }
      this.dialogOpen = false
    }
  },

  mounted () {
    if (this.inline) {
      this.poll()
      this.interval = setInterval(() => this.poll(), 500)
    }
  },

  beforeDestroy () {
    if (this.interval) {
      clearInterval(this.interval)
    }
  }
}
</script>

<style lang="scss">
@import 'index.scss';

.multi-state-panel-wrapper {
  position: relative;
  display: flex;
  align-items: stretch;
}

.multi-state-panel-wrapper > .v-card {
  flex: 1 1 auto;
}

.multi-state-hint-icon.v-icon {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
  font-size: var(--fs-16) !important;
  color: var(--c-text-on-fill) !important;
  pointer-events: none;
}

.multi-state-panel-content {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}

.multi-state-panel-label {
  font-size: var(--fs-12);
}

.multi-state-panel-state {
  margin-top: 2px;
}

.multi-state-list {
  padding-top: 0 !important;
  padding-bottom: 0 !important;
}

.multi-state-item {
  min-height: 80px;
}

.multi-state-item .v-list-item__icon {
  align-self: center;
  margin-top: 0;
  margin-bottom: 0;
}

.multi-state-item-active {
  opacity: 1;
  background-color: var(--c-surface-3);
}

// Not chosen: medium text instead of a faded row, which missed 4.5:1.
.multi-state-item-passive .v-list-item__title,
.multi-state-item-passive .v-list-item__subtitle,
.multi-state-item-passive .v-icon {
  color: var(--c-text-medium) !important;
}

// Inline display (openspec change `kiosk-frame-and-navigation`): label line,
// then one button per state. Active is marked by fill, border and weight, so it
// can be told apart without colour as well.
.multi-state-inline {
  height: var(--kiosk-action-tile-height);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 3px 6px 6px;
  border: 1px solid var(--c-surface-3);
  border-radius: var(--radius-m);
  background-color: var(--c-surface-1);
  overflow: hidden;
}

.multi-state-inline-label {
  flex: 0 0 auto;
  display: flex;
  gap: var(--sp-2);
  height: 18px;
  font-size: var(--fs-14);
  line-height: 18px;
  color: var(--c-text-medium);
  white-space: nowrap;
}

.multi-state-inline-label-text {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.multi-state-inline-note {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: var(--sp-1);
  color: var(--c-text-high);

  .v-icon {
    font-size: var(--fs-16);
    color: inherit;
  }
}

.multi-state-inline-states {
  flex: 1 1 auto;
  display: flex;
  gap: 4px;
  min-height: 0;
}

.multi-state-inline-state {
  flex: 1 1 0;
  min-width: 56px;
  min-height: 44px;
  // icon above the label, so a long label such as "Nickerchen" keeps the
  // button's whole width
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  padding: 0 4px;
  border: 1px solid var(--c-off-edge);
  border-radius: var(--radius-m);
  background-color: var(--c-off);
  color: var(--c-text-on-fill);
  font-size: var(--fs-14);
  line-height: 16px;
  cursor: pointer;
  overflow: hidden;

  .v-icon {
    font-size: var(--fs-20);
    color: inherit;
  }

  > span {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:active {
    filter: brightness(1.3);
  }
}

.multi-state-inline-state--active {
  background-color: var(--c-on);
  border: 2px solid var(--c-on-edge);
  color: var(--c-text-on-fill);
  font-weight: 700;
}

// The animation is in styles/_kiosk.scss.
.multi-state-inline-state--pulse {
  background-color: var(--c-error);
  border-color: var(--c-error-text);
}
</style>
