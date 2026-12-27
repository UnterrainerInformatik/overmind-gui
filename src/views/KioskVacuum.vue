<template>
  <div class="kiosk-vacuum">
    <p v-if="store.loaded && vacuums.length === 0" class="kiosk-vacuum-none">{{ $t('page.kiosk.vacuum.none') }}</p>

    <template v-if="vacuums.length > 0">
      <!-- One tab per floor, the ground floor first. Every tab shows the state
           of its vacuum, chosen or not, so nothing is hidden. -->
      <div class="kiosk-vacuum-tabs" role="tablist" :aria-label="$t('page.kiosk.vacuum.tabs')">
        <button
          v-for="entry in entries"
          :key="entry.vacuum.id"
          :id="'kiosk-vacuum-tab-' + entry.vacuum.id"
          ref="tabs"
          type="button"
          role="tab"
          class="kiosk-vacuum-tab"
          :class="['kiosk-vacuum-tab--' + entry.shown, { 'kiosk-vacuum-tab--chosen': entry.vacuum.id === chosenId }]"
          :aria-selected="entry.vacuum.id === chosenId ? 'true' : 'false'"
          :aria-controls="'kiosk-vacuum-tabpanel'"
          :aria-label="$t('page.kiosk.vacuum.tab', { floor: entry.floorName, state: $t('page.kiosk.vacuum.state.' + entry.shown) })"
          :tabindex="entry.vacuum.id === chosenId ? 0 : -1"
          @click="choose(entry.vacuum.id)"
          @keydown.left.prevent="step(-1)"
          @keydown.right.prevent="step(1)"
        >
          <v-icon class="kiosk-vacuum-tab-icon" aria-hidden="true">{{ entry.icon }}</v-icon>
          <span class="kiosk-vacuum-tab-text">
            <span class="kiosk-vacuum-tab-floor">{{ entry.floorName }}</span>
            <span class="kiosk-vacuum-tab-state">{{ $t('page.kiosk.vacuum.state.' + entry.shown) }}</span>
          </span>
        </button>
      </div>

      <div
        v-if="chosen"
        id="kiosk-vacuum-tabpanel"
        class="kiosk-vacuum-tabpanel"
        role="tabpanel"
        :aria-labelledby="'kiosk-vacuum-tab-' + chosen.vacuum.id"
      >
        <KioskVacuumPanel
          :key="chosen.vacuum.id"
          :vacuum="chosen.vacuum"
          :shown="chosen.shown"
          :floor-name="chosen.floorName"
          :pending="store.pending[chosen.vacuum.id] || null"
          @command="send(chosen.vacuum, $event)"
        ></KioskVacuumPanel>
        <!-- the vacuum's program: beside its controls, below them on the phone -->
        <KioskVacuumProgram
          :key="'program-' + chosen.vacuum.id"
          :vacuum="chosen.vacuum"
          :floor-name="chosen.floorName"
          :entry="chosenProgram"
          :tried="store.programsTried"
          :busy="store.programBusy[chosen.vacuum.id] || null"
          :now="store.now"
          @toggle="switchProgram(chosen, $event)"
          @edit="openEditor('list')"
          @add="openEditor('add')"
          @reload="reloadPrograms"
        ></KioskVacuumProgram>
      </div>
    </template>

    <KioskVacuumProgramEditor
      v-if="chosen"
      ref="editor"
      v-model="editorOpen"
      :entry="chosenProgram"
      :enabled="chosenEnabled"
      :floor-name="chosen.floorName"
      :floor="chosen.floor"
      :start="editorStart"
      :compact="narrow"
      :busy="!!store.programBusy[chosen.vacuum.id]"
      :now="store.now"
      @save="saveSlot(chosen, $event)"
      @remove="removeSlot(chosen, $event)"
    ></KioskVacuumProgramEditor>

    <ConfirmDialog
      ref="confirm"
      :confirmText="$t('page.kiosk.alarm.delete')"
      :cancelText="$t('control.cancel')"
    ></ConfirmDialog>

    <v-snackbar ref="note" v-model="note.shown" app bottom :timeout="8000" content-class="kiosk-vacuum-message">
      <v-icon class="kiosk-vacuum-message-icon" :class="{ 'kiosk-vacuum-message-icon--ok': note.ok }" aria-hidden="true">{{ note.ok ? 'check_circle' : 'warning' }}</v-icon>
      <span>{{ note.text }}</span>
    </v-snackbar>
  </div>
</template>

<script lang="js">
import KioskVacuumPanel from '@/components/KioskVacuumPanel.vue'
import KioskVacuumProgram from '@/components/KioskVacuumProgram.vue'
import KioskVacuumProgramEditor from '@/components/KioskVacuumProgramEditor.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { daysLabel } from '@/components/alarm/alarmText'
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'
import { acquire, release, setPending, loadPrograms, writeProgram } from '@/utils/vacuumLive'
import { shownState, floorOf, takesCommands, pendingFor, pendingResult } from '@/utils/vacuumState'
import { sortSlots, saveBody, removeBody, startWhen, refusalKey } from '@/utils/vacuumProgram'

const STATE_ICONS = {
  docked: 'battery_charging_full',
  active: 'cleaning_services',
  paused: 'pause_circle',
  stopped: 'report_problem',
  gone: 'link_off'
}

// how often a waited-for command is checked against the vacuum's state and its time
const CHECK_MS = 1000

/**
 * The kiosk page "Saugroboter" (openspec change `kiosk-vacuum-page`): one tab
 * per robot vacuum, named by its floor, the ground floor first and chosen when
 * the page opens. The chosen tab shows the vacuum's switch and buttons
 * (`KioskVacuumPanel`).
 *
 * Everything shown is the server's state (`vacuumLive.ts`). A command is sent
 * through `POST /execute`, whose answer is 204 also when the vacuum did not
 * take it; so the page waits for the state to follow and says so when it does
 * not (30 s; 4 minutes for a start of the Deebot and for the way home, see
 * `vacuumState.ts`).
 *
 * Beside the controls stands the vacuum's weekly program (openspec change
 * `kiosk-vacuum-program`): `KioskVacuumProgram` shows it, `KioskVacuumProgramEditor`
 * sets its times, and this page writes. The server holds and starts the
 * programs, so nothing of it goes to the vacuum: the switch is `PUT {enabled}`,
 * a saved or deleted time `PUT {slots}` with the whole list, each written at
 * once (`vacuumLive.writeProgram`), and the answer is what is shown. A
 * refusal names the floor and the reason; when the outcome is not known the
 * stored program has been read again and the message says so.
 */
export default {
  name: 'kioskVacuum',

  components: { KioskVacuumPanel, KioskVacuumProgram, KioskVacuumProgramEditor, ConfirmDialog },

  data: () => ({
    store: null,
    // the tab the user tapped; null: the first one
    tappedId: null,
    editorOpen: false,
    // the view the editor opens with: `list`, or `add` for a first time
    editorStart: 'list',
    note: { shown: false, text: '', ok: false }
  }),

  computed: {
    narrow () {
      return this.$vuetify.breakpoint.xsOnly
    },
    vacuums () {
      return this.store ? this.store.vacuums : []
    },
    entries () {
      return this.vacuums.map(vacuum => {
        const shown = shownState(vacuum, this.store.now)
        const floor = floorOf(vacuum)
        return {
          vacuum,
          shown,
          icon: STATE_ICONS[shown],
          floor,
          floorName: floor ? this.$t('plan.floor.' + floor) : vacuum.name
        }
      })
    },
    chosenId () {
      if (this.vacuums.some(v => v.id === this.tappedId)) {
        return this.tappedId
      }
      return this.vacuums.length > 0 ? this.vacuums[0].id : null
    },
    chosen () {
      return this.entries.find(e => e.vacuum.id === this.chosenId) || null
    },
    /** The chosen vacuum's program as the route sent it; null until read. */
    chosenProgram () {
      return (this.chosen && this.store.programs[this.chosen.vacuum.id]) || null
    },
    /** Its switch as the state tells it; null while the program has no times. */
    chosenEnabled () {
      const value = this.chosen && this.chosen.vacuum.state ? this.chosen.vacuum.state.programEnabled : undefined
      return typeof value === 'boolean' ? value : null
    }
  },

  watch: {
    // a live change may be what a command waits for
    vacuums () {
      this.check()
    }
  },

  methods: {
    choose (id) {
      this.tappedId = id
    },
    /** Arrow keys move between the tabs, as in every tab list. */
    step (by) {
      const index = this.vacuums.findIndex(v => v.id === this.chosenId)
      const next = this.vacuums[(index + by + this.vacuums.length) % this.vacuums.length]
      if (next) {
        this.tappedId = next.id
        this.$nextTick(() => {
          const tab = (this.$refs.tabs || []).find(el => el.id === 'kiosk-vacuum-tab-' + next.id)
          if (tab) {
            tab.focus()
          }
        })
      }
    },
    tell (text, ok = false) {
      this.note = { shown: true, text, ok }
    },
    /**
     * Send one command to one vacuum. While another one is waited for nothing
     * is sent, except `dock` during a start that can be cancelled.
     */
    async send (vacuum, command) {
      const waiting = this.store.pending[vacuum.id]
      if (!takesCommands(vacuum) || (waiting && !(waiting.cancellable && command === 'dock'))) {
        return
      }
      const pending = pendingFor(vacuum, command)
      setPending(vacuum.id, pending)
      try {
        await appliancesService.vacuumCommand(vacuum.id, command)
      } catch (err) {
        if (this.store.pending[vacuum.id] === pending) {
          setPending(vacuum.id, null)
        }
        this.tell(this.$t('page.kiosk.vacuum.refused', { name: vacuum.name }))
        return
      }
      this.check()
    },
    // ---- the program

    reloadPrograms () {
      loadPrograms()
    },
    /** The editor shows what is stored now: another kiosk may have changed the times. */
    openEditor (start) {
      this.editorStart = start
      this.editorOpen = true
      loadPrograms()
    },
    /**
     * A refused change: the floor, and the reason in German for what a user
     * can cause, the server's own words otherwise. When the outcome is not
     * known (503, no answer) the program was read again: say that it may not
     * have been saved.
     */
    programRefused (entry, err) {
      const floor = entry.floorName
      if (err && err.outcomeUnknown) {
        this.tell(this.$t('page.kiosk.vacuum.program.unknown', { floor }))
        return
      }
      const reason = err && err.serverReason
      const key = refusalKey(reason, err && err.status)
      const why = key ? this.$t('page.kiosk.vacuum.program.reason.' + key) : reason
      this.tell(why
        ? this.$t('page.kiosk.vacuum.program.refusedWhy', { floor, reason: why })
        : this.$t('page.kiosk.vacuum.program.refused', { floor }))
    },
    whenText (nextStart) {
      const when = startWhen(nextStart, Date.now())
      const day = when.day === 'today' || when.day === 'tomorrow'
        ? this.$t('page.kiosk.vacuum.program.' + when.day)
        : this.$t('page.kiosk.alarm.day.' + when.day)
      return this.$t('page.kiosk.vacuum.program.when', { day, time: when.time })
    },
    /** One write at a time per vacuum; the card and the editor are locked meanwhile. */
    async writeProgram (entry, body) {
      if (this.store.programBusy[entry.vacuum.id]) {
        return null
      }
      try {
        return await writeProgram(entry.vacuum.id, body)
      } catch (err) {
        this.programRefused(entry, err)
        return null
      }
    },
    /** The switch "Programm": only the program, nothing goes to the vacuum. */
    switchProgram (entry, enabled) {
      this.writeProgram(entry, { enabled })
    },
    /** "Speichern" of one time: the whole list at once; the first time switches the program on. */
    async saveSlot (entry, { index, slot }) {
      const program = this.store.programs[entry.vacuum.id]
      const stored = await this.writeProgram(entry, saveBody(program ? program.slots : [], index, slot))
      if (!stored) {
        return
      }
      if (this.$refs.editor) {
        this.$refs.editor.showList()
      }
      this.tell(stored.nextStart !== null
        ? this.$t('page.kiosk.vacuum.program.savedNext', { when: this.whenText(stored.nextStart) })
        : this.$t('page.kiosk.vacuum.program.saved'), true)
    },
    /** Delete the time at `index` of the sorted list, after one question. */
    removeSlot (entry, index) {
      const program = this.store.programs[entry.vacuum.id]
      const slot = program ? sortSlots(program.slots)[index] : null
      if (!slot) {
        return
      }
      this.$refs.confirm.open(this.$t('page.kiosk.vacuum.program.deleteAsk', { time: slot.time, days: daysLabel(this, slot.days) }), async () => {
        // what is stored now: the list may have been read again while the question stood
        const now = this.store.programs[entry.vacuum.id]
        const stored = await this.writeProgram(entry, removeBody(now ? now.slots : [], index))
        if (!stored) {
          return
        }
        if (stored.slots.length === 0) {
          this.editorOpen = false
        } else if (this.$refs.editor) {
          this.$refs.editor.showList()
        }
      })
    },

    /** End the waits whose state has followed or whose time is over. */
    check () {
      if (!this.store) {
        return
      }
      const now = Date.now()
      for (const key of Object.keys(this.store.pending)) {
        const id = Number(key)
        const vacuum = this.vacuums.find(v => v.id === id)
        if (!vacuum) {
          if (this.store.loaded) {
            setPending(id, null)
          }
          continue
        }
        const result = pendingResult(this.store.pending[id], shownState(vacuum, now), now)
        if (result !== 'waiting') {
          setPending(id, null)
        }
        if (result === 'timeout') {
          this.tell(this.$t('page.kiosk.vacuum.noReaction', { name: vacuum.name }))
        }
      }
    }
  },

  created () {
    this.store = acquire()
    this.checkTimer = setInterval(() => this.check(), CHECK_MS)
  },

  mounted () {
    // The message has to stand above the page's popup, which Vuetify hangs on
    // the application element; inside the page it is drawn below its scrim.
    const app = document.querySelector('.v-application')
    this.noteElement = this.$refs.note ? this.$refs.note.$el : null
    if (app && this.noteElement) {
      app.appendChild(this.noteElement)
    }
  },

  beforeDestroy () {
    clearInterval(this.checkTimer)
    release()
    if (this.noteElement && this.noteElement.parentNode) {
      this.noteElement.parentNode.removeChild(this.noteElement)
    }
  }
}
</script>

<style lang="scss">
@import '@/styles/_signs.scss';
// the rows, buttons and popups of the program's editor, shared with the wake alarm page
@import '@/styles/_time-list.scss';

// between the page header and the audio bar; from 600 px on the page never scrolls
.kiosk-vacuum {
  position: fixed;
  top: calc(var(--kiosk-top-inset, 0px) + var(--kiosk-header-height, 0px));
  right: 0;
  bottom: var(--kiosk-bottom-inset, 0px);
  left: 0;
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  padding: var(--sp-3) calc(var(--sp-4) + var(--safe-right)) var(--sp-3) calc(var(--sp-4) + var(--safe-left));
  overflow-y: auto;
}

// on a wide screen the controls keep the tablet's size, in the middle
.kiosk-vacuum-tabs,
.kiosk-vacuum-tabpanel {
  width: 100%;
  max-width: 992px;
  margin: 0 auto;
}

.kiosk-vacuum-none {
  margin: 0;
  padding: var(--sp-4);
  font-size: var(--fs-16);
  color: var(--c-text-medium);
}

.kiosk-vacuum-tabs {
  flex: 0 0 auto;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: var(--sp-2);
}

// the vacuum's controls and, beside them, its program
.kiosk-vacuum-tabpanel {
  flex: 0 1 372px;
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  gap: var(--sp-3);
  min-height: 0;
}

.kiosk-vacuum-tab {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  min-width: 0;
  height: 72px;
  padding: 0 var(--sp-5);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-m);
  background-color: var(--c-surface-1);
  color: var(--c-text-high);
  text-align: left;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background-color: var(--c-surface-2);
  }
}

.v-icon.kiosk-vacuum-tab-icon {
  flex: none;
  font-size: var(--fs-28);
  color: var(--c-on-edge);
}

.kiosk-vacuum-tab--docked .v-icon.kiosk-vacuum-tab-icon {
  color: var(--c-off-edge);
}

.kiosk-vacuum-tab--stopped .v-icon.kiosk-vacuum-tab-icon {
  color: var(--c-warning-text);
}

.kiosk-vacuum-tab--gone .v-icon.kiosk-vacuum-tab-icon {
  color: var(--c-text-medium);
}

.kiosk-vacuum-tab-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.kiosk-vacuum-tab-floor {
  font-size: var(--fs-20);
  line-height: 24px;
}

.kiosk-vacuum-tab-state {
  font-size: var(--fs-14);
  line-height: 18px;
  color: var(--c-text-medium);
  white-space: nowrap;
}

// the chosen tab: filled and underlined as the active tool of the plan's
// tool bar, so it is told by more than its colour
.kiosk-vacuum-tab.kiosk-vacuum-tab--chosen {
  border-color: var(--c-selected);
  background-color: var(--c-selected);
  color: var(--c-text-on-fill);

  .kiosk-vacuum-tab-floor {
    font-weight: 500;
  }

  .kiosk-vacuum-tab-state,
  .v-icon.kiosk-vacuum-tab-icon {
    color: var(--c-text-on-fill);
  }

  &::after {
    @include on-line(20px, 6px);
  }
}

.kiosk-vacuum-message {
  font-size: var(--fs-16);
}

.v-icon.kiosk-vacuum-message-icon {
  margin-right: var(--sp-2);
  font-size: var(--fs-20);
  color: var(--c-warning-text);

  &--ok {
    color: var(--c-ok-text);
  }
}

@media (max-width: 599px) {
  .kiosk-vacuum {
    padding: var(--sp-3);
  }

  // one column: the program below the controls
  .kiosk-vacuum-tabpanel {
    flex: 0 0 auto;
    grid-template-columns: minmax(0, 1fr);
  }

  .kiosk-vacuum-tab {
    height: 64px;
    gap: var(--sp-2);
    padding: 0 var(--sp-3);
  }

  .v-icon.kiosk-vacuum-tab-icon {
    font-size: var(--fs-24);
  }

  .kiosk-vacuum-tab-floor {
    font-size: var(--fs-16);
    line-height: 20px;
  }
}
</style>
