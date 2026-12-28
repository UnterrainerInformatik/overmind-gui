<template>
  <div class="kiosk-alarm" :class="{ 'kiosk-alarm--narrow': narrow }">
    <!-- the house is away: said in words, in the warning colour with a symbol -->
    <p v-if="state && state.suspended" class="kiosk-alarm-hint kiosk-alarm-hint--warning" role="status">
      <v-icon>directions_walk</v-icon>
      <span>{{ $t('page.kiosk.alarm.suspended') }}</span>
    </p>
    <p v-else-if="state && !narrow && state.rooms.length > 0" class="kiosk-alarm-hint">
      <v-icon>touch_app</v-icon>
      <span>{{ $t('page.kiosk.alarm.hint') }}</span>
    </p>

    <p v-if="!state && store.failed" class="kiosk-alarm-notice">{{ $t('page.kiosk.alarm.unavailable') }}</p>
    <p v-else-if="state && state.rooms.length === 0" class="kiosk-alarm-notice">{{ $t('page.kiosk.alarm.noRooms') }}</p>

    <AlarmRoomMap
      v-if="state && state.rooms.length > 0"
      :state="state"
      :now="store.now"
      :narrow="narrow"
      :selected-room-id="narrow ? shownRoomId : null"
      @open="openRoom"
      @stop="stop"
    ></AlarmRoomMap>

    <!-- the phone: the room's alarms at once, below its floor -->
    <section v-if="narrow && listRoom" class="kiosk-alarm-list" :aria-label="$t('page.kiosk.alarm.listTitle', { room: listRoom.name })">
      <h2 class="kiosk-alarm-list-head">{{ listRoom.name }}</h2>
      <AlarmList
        compact
        :alarms="listAlarms"
        :themes="store.themes"
        :pending="pending"
        @edit="edit"
        @add="add"
        @change="change"
      ></AlarmList>
    </section>

    <!-- tablet and PC: a tap on a room opens its alarms over the page -->
    <v-dialog
      v-if="!narrow"
      :value="listOpen"
      content-class="alarm-popup alarm-popup--list"
      scrollable
      @input="closeList"
    >
      <v-card v-if="listRoom" class="alarm-popup-card" role="dialog" aria-modal="true" aria-labelledby="alarm-list-title">
        <KioskDialogHead
          class="alarm-popup-head"
          close-class="alarm-list-close"
          :title="$t('page.kiosk.alarm.listTitle', { room: listRoom.name })"
          title-id="alarm-list-title"
          @close="closeList(false)"
        >
          <template v-slot:after-title><span v-if="listNext" class="alarm-popup-sub">{{ listNext }}</span></template>
        </KioskDialogHead>
        <AlarmList
          :alarms="listAlarms"
          :themes="store.themes"
          :pending="pending"
          @edit="edit"
          @add="add"
          @change="change"
          @remove="remove"
        ></AlarmList>
      </v-card>
    </v-dialog>

    <AlarmEditor
      v-if="listRoom"
      v-model="editorOpen"
      :alarm="editorAlarm"
      :room="listRoom"
      :themes="store.themes"
      :compact="narrow"
      :busy="busy"
      :running="listRunning"
      @save="save"
      @remove="remove"
      @preview="preview"
    ></AlarmEditor>

    <ConfirmDialog
      ref="confirm"
      :confirmText="$t('page.kiosk.alarm.delete')"
      :cancelText="$t('control.cancel')"
    ></ConfirmDialog>

    <v-snackbar ref="note" v-model="note.shown" app bottom :timeout="6000" content-class="kiosk-alarm-note">
      <v-icon v-if="note.error" class="kiosk-alarm-note-icon">warning</v-icon>
      <span>{{ note.text }}</span>
    </v-snackbar>
  </div>
</template>

<script lang="js">
import Vue from 'vue'
import AlarmRoomMap from '@/components/alarm/AlarmRoomMap.vue'
import AlarmList from '@/components/alarm/AlarmList.vue'
import AlarmEditor from '@/components/alarm/AlarmEditor.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import { leftText } from '@/components/alarm/alarmText'
import { singleton as wakeAlarmService } from '@/utils/webservices/wakeAlarmService'
import { acquire, release, reload, loadThemes } from '@/utils/wakeAlarmState'
import { alarmsOf, dueAlarmsOf, defaultRoomId, bodyOf, refusalKey, runKindOf, PREVIEW_RECHECK_MS } from '@/utils/wakeAlarm'

/**
 * The kiosk page "Wecker" (openspec change `kiosk-wake-alarm`): the house with
 * the rooms that accept wake alarms, each with its next wake time. A tap on a
 * room opens its alarms: from 600 px on as a popup, below that the list stands
 * under the room's floor at once, for the room with the next ring. The alarms
 * are switched on and off, muted (light only), deleted and set here; a running
 * alarm or preview is stopped on the map.
 *
 * Everything shown is the server's state (`wakeAlarmState.ts`). Every change
 * is a `PUT` of the whole alarm, so volume and lead time are never reset; the
 * state is read again after each write, because the answer has no next ring.
 * A refused write shows the reason and the list falls back to what is stored.
 *
 * A preview leaves the editor and the list open, with every value as it is
 * (change `kiosk-wake-preview-stays-open`). The editor's preview button is not
 * offered while the server lists a preview or an alarm in the room, so its end
 * comes from the state, never from a timer of the page.
 */
export default {
  name: 'kioskWakeAlarm',

  components: { AlarmRoomMap, AlarmList, AlarmEditor, ConfirmDialog, KioskDialogHead },

  data: () => ({
    store: null,
    // the room whose list is open (popup) or chosen by a tap (phone)
    roomId: null,
    listOpen: false,
    editorOpen: false,
    // the alarm in the editor; null for a new one
    editorAlarm: null,
    // alarm id → the fields being written, shown at once by the list
    pending: {},
    busy: false,
    note: { shown: false, text: '', error: false }
  }),

  computed: {
    narrow () {
      return this.$vuetify.breakpoint.xsOnly
    },
    state () {
      return this.store ? this.store.state : null
    },
    /** The room the phone shows without a tap: the tapped one, else the one with the next ring. */
    shownRoomId () {
      if (!this.state) {
        return null
      }
      const tapped = this.state.rooms.some(r => r.audioRoomId === this.roomId)
      return tapped ? this.roomId : defaultRoomId(this.state)
    },
    listRoom () {
      if (!this.state) {
        return null
      }
      const id = this.narrow ? this.shownRoomId : this.roomId
      return this.state.rooms.find(r => r.audioRoomId === id) || null
    },
    listAlarms () {
      return this.listRoom ? alarmsOf(this.state, this.listRoom.audioRoomId) : []
    },
    /** What runs in the list's room: 'preview', 'alarm' or null. */
    listRunning () {
      return this.listRoom ? runKindOf(this.state, this.listRoom.audioRoomId) : null
    },
    /** "nächster in 7 Std 12 Min" beside the popup's title; nothing while away. */
    listNext () {
      if (!this.listRoom || this.state.suspended) {
        return ''
      }
      const due = dueAlarmsOf(this.state, this.listRoom.audioRoomId)
      const left = due.length > 0 ? leftText(this, due[0].nextRingAt, this.store.now) : ''
      return left ? this.$t('page.kiosk.alarm.next', { left }) : ''
    }
  },

  watch: {
    // a room the server no longer names closes its popup
    listRoom (room) {
      if (!room) {
        this.listOpen = false
        this.editorOpen = false
      }
    },
    // The end of a preview comes as an SSE event. If that one is lost the
    // button would stay grey: ask once when a preview is listed for too long.
    listRunning: {
      immediate: true,
      handler (kind) {
        clearTimeout(this.recheckTimer)
        this.recheckTimer = kind === 'preview' ? setTimeout(reload, PREVIEW_RECHECK_MS) : null
      }
    }
  },

  methods: {
    openRoom (roomId) {
      this.roomId = roomId
      if (!this.narrow) {
        this.listOpen = true
      }
    },
    closeList (open) {
      this.listOpen = !!open
    },
    edit (alarm) {
      this.editorAlarm = alarm
      this.editorOpen = true
    },
    add () {
      this.editorAlarm = null
      this.editorOpen = true
    },
    tell (text, error = false) {
      this.note = { shown: true, text, error }
    },
    /** A German sentence for the refusals the page knows, the server's reason otherwise. */
    refused (err) {
      const reason = err && err.serverReason
      const key = refusalKey(reason, err && err.status)
      this.tell(key ? this.$t('page.kiosk.alarm.refused.' + key) : reason || this.$t('page.kiosk.alarm.refused.other'), true)
    },
    /** On/off and mute: the whole alarm with the one field changed. */
    async change (alarm, fields) {
      if (this.pending[alarm.id]) {
        return
      }
      Vue.set(this.pending, alarm.id, fields)
      try {
        await wakeAlarmService.update(alarm.id, bodyOf(alarm, fields))
      } catch (err) {
        this.refused(err)
      }
      await reload()
      Vue.delete(this.pending, alarm.id)
    },
    remove (alarm) {
      this.$refs.confirm.open(this.$t('page.kiosk.alarm.deleteAsk', { time: alarm.time }), async () => {
        this.busy = true
        try {
          await wakeAlarmService.remove(alarm.id)
          this.editorOpen = false
        } catch (err) {
          this.refused(err)
        }
        await reload()
        this.busy = false
      })
    },
    async save (body) {
      if (this.busy) {
        return
      }
      this.busy = true
      const alarm = this.editorAlarm
      try {
        const answer = alarm ? await wakeAlarmService.update(alarm.id, body) : await wakeAlarmService.create(body)
        await reload()
        this.editorOpen = false
        this.tell(this.savedText(alarm ? alarm.id : answer && answer.id))
      } catch (err) {
        this.refused(err)
        await reload()
      }
      this.busy = false
    },
    /** "Läutet in 7 Std 12 Min", from the state read after the write: this catches a wrong day at once. */
    savedText (id) {
      if (this.state && this.state.suspended) {
        return this.$t('page.kiosk.alarm.suspended')
      }
      const stored = this.state ? this.state.alarms.find(a => a.id === id) : null
      const left = stored ? leftText(this, stored.nextRingAt, Date.now()) : ''
      return left ? this.$t('page.kiosk.alarm.rings', { left }) : this.$t('page.kiosk.alarm.saved')
    },
    /**
     * The editor and the list stay open. `busy` holds the button until the
     * state is read, which then lists the preview and keeps it greyed out.
     */
    async preview ({ theme, mediaUri, volume }) {
      if (!this.listRoom || this.busy || this.listRunning) {
        return
      }
      this.busy = true
      try {
        await wakeAlarmService.preview(this.listRoom.audioRoomId, theme, volume, mediaUri)
      } catch (err) {
        this.refused(err)
      }
      await reload()
      this.busy = false
    },
    async stop (roomId) {
      try {
        await wakeAlarmService.stop(roomId)
      } catch (err) {
        this.refused(err)
      }
      await reload()
    }
  },

  created () {
    this.store = acquire()
    loadThemes()
  },

  mounted () {
    // The message has to stand above the page's popups, which Vuetify hangs
    // on the application element; inside the page it is drawn below their scrim.
    const app = document.querySelector('.v-application')
    this.noteElement = this.$refs.note ? this.$refs.note.$el : null
    if (app && this.noteElement) {
      app.appendChild(this.noteElement)
    }
  },

  beforeDestroy () {
    clearTimeout(this.recheckTimer)
    release()
    if (this.noteElement && this.noteElement.parentNode) {
      this.noteElement.parentNode.removeChild(this.noteElement)
    }
  }
}
</script>

<style lang="scss">
// the rows, switches, buttons and popups this page shares with the vacuum page
@import '@/styles/_time-list.scss';

// between the page header and the audio bar; the page itself never scrolls
// from 600 px on
.kiosk-alarm {
  position: fixed;
  top: calc(var(--kiosk-top-inset, 0px) + var(--kiosk-header-height, 0px));
  right: 0;
  bottom: var(--kiosk-bottom-inset, 0px);
  left: 0;
  display: flex;
  flex-direction: column;
  padding: var(--sp-2) calc(var(--sp-3) + var(--safe-right)) var(--sp-3) calc(var(--sp-3) + var(--safe-left));
}

.kiosk-alarm-hint {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  min-height: 32px;
  margin: 0 0 var(--sp-1);
  padding: 0 var(--sp-1);
  font-size: var(--fs-14);
  color: var(--c-text-medium);

  .v-icon {
    font-size: var(--fs-20);
    color: inherit;
  }

  &--warning {
    color: var(--c-warning-text);
  }
}

.kiosk-alarm-notice {
  margin: 0;
  padding: var(--sp-4);
  font-size: var(--fs-16);
  color: var(--c-text-medium);
}

// the phone: the floor at the top, the room's list below, edge to edge
.kiosk-alarm--narrow {
  padding: 0;
  overflow-y: auto;

  .kiosk-alarm-hint {
    margin: 0;
    padding: 0 var(--sp-4);
  }
}

.kiosk-alarm-list {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 236px;
  border-top: 1px solid var(--c-divider);
  background-color: var(--c-surface-1);
}

.kiosk-alarm-list-head {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  height: 44px;
  margin: 0;
  padding: 0 var(--sp-4);
  font-size: var(--fs-12);
  font-weight: 400;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--c-text-medium);
}

.kiosk-alarm-note {
  font-size: var(--fs-16);
}

.v-icon.kiosk-alarm-note-icon {
  margin-right: var(--sp-2);
  font-size: var(--fs-20);
  color: var(--c-warning-text);
}
</style>
