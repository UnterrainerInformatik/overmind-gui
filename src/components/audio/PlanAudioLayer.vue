<template>
  <div :class="['plan-audio-layer', { 'plan-audio-layer--unavailable': !state }]">
    <Floorplan
      planKind="audio"
      icon="speaker"
      :displayAreas="displayAreas"
      :regionSummary="regionSummary"
    >
      <template v-slot:house-layer="{ rect }">
        <AudioPlanMap
          v-if="state"
          part="map"
          :state="state"
          :tool="plan.audioTool"
          :rect="rect"
          :panel-room-id="panelRoom ? panelRoom.id : null"
          @focus-stream="focusStream"
          @open-panel="openPanel"
        ></AudioPlanMap>
      </template>
      <template v-slot:status="{ view }">
        <AudioPlanMap
          v-if="state && view.sheet === 'house'"
          part="chips"
          :state="state"
          :tool="plan.audioTool"
          :panel-room-id="panelRoom ? panelRoom.id : null"
          @focus-stream="focusStream"
          @open-panel="openPanel"
        ></AudioPlanMap>
        <div
          v-if="state"
          ref="streams"
          v-scroll-fade
          class="plan-audio-streams"
          role="group"
          :aria-label="$t('plan.status.streams')"
        >
          <AudioStreamChip
            v-for="stream in streams"
            :key="stream.key"
            :stream="stream"
            :selected="stream.key === selectedKey"
            :pulse="stream.key === pulseKey"
            @select="select"
          ></AudioStreamChip>
        </div>
        <div v-else class="plan-audio-unavailable">
          <v-icon>volume_off</v-icon>
          <span>{{ $t('page.kiosk.audio.unavailable') }}</span>
        </div>
      </template>
    </Floorplan>

    <!-- over the lower part of the plan, above the audio bar (design D10) -->
    <div v-if="panelRoom" :class="['plan-audio-sheet', { 'plan-audio-sheet--narrow': plan.narrow }]">
      <AudioBalancePanel
        v-if="plan.audioTool === 'balance'"
        :key="`balance-${panelRoom.id}`"
        :room="panelRoom"
        @close="closePanel"
      ></AudioBalancePanel>
      <AudioEqPanel
        v-if="plan.audioTool === 'eq'"
        :key="`eq-${panelRoom.id}`"
        :room="panelRoom"
        @close="closePanel"
      ></AudioEqPanel>
    </div>
  </div>
</template>

<script lang="js">
import Floorplan from '@/components/floorplan/Floorplan.vue'
import AudioPlanMap from '@/components/audio/AudioPlanMap.vue'
import AudioStreamChip from '@/components/audio/AudioStreamChip.vue'
import AudioBalancePanel from '@/components/audio/AudioBalancePanel.vue'
import AudioEqPanel from '@/components/audio/AudioEqPanel.vue'
import { acquire, release } from '@/utils/audioState'
import { scrollFade } from '@/directives/scrollFade'
import { MAIN_GROUP_COLOR, WEB_PLAYER_COLOR } from '@/utils/webservices/audioService'
import { audioSelection, selectAudioTarget, resolveTarget, mainGroupRooms } from '@/utils/audioTarget'
import { planAppliances, refreshPlanAppliances } from '@/utils/audioPlanAppliances'
import { layoutRooms } from '@/utils/audioPlanGeometry'
import { hasBalance } from '@/utils/audioBalance'
import { hasEq } from '@/utils/audioEq'
import { planView } from '@/utils/planView'
import { token } from '@/utils/tokens'

const PULSE_MS = 1500
// not reachable: the offline colour (readable-display)
const UNAVAILABLE_COLOR = () => token('--c-offline')

/**
 * The tool Audio of the kiosk plan (openspec change `kiosk-plan-tools`, design
 * D6-D10), with the logic of the former audio plan popup: `Floorplan` brings
 * the views, the minimap and the site overview; the rooms are drawn over the
 * house plan and its floors through its `house-layer` slot, and on the site
 * map as display only (`displayAreas`). Below the map stand the rooms without
 * an area and one chip per stream; a chip selects the audio bar's target. The
 * active audio tool lives in `planView.audioTool`, set by the tool bar.
 */
export default {
  name: 'PlanAudioLayer',

  directives: { scrollFade },

  components: {
    Floorplan,
    AudioPlanMap,
    AudioStreamChip,
    AudioBalancePanel,
    AudioEqPanel
  },

  data: () => ({
    plan: planView,
    store: null,
    selection: audioSelection,
    appliances: planAppliances,
    pulseKey: null,
    // the room whose Balance or EQ panel is open; the active audio tool says which
    panelRoomId: null
  }),

  computed: {
    state () {
      return this.store ? this.store.state : null
    },
    mainName () {
      return this.state && this.state.mainGroup.name ? this.state.mainGroup.name : this.$t('page.kiosk.audio.mainGroup')
    },
    selectedKey () {
      const target = resolveTarget(this.state, this.selection.key, this.mainName)
      return target ? target.key : 'main'
    },
    /** The open panel's room as the state has it now; null once it no longer qualifies for the active tool. */
    panelRoom () {
      if (this.panelRoomId === null || !this.state) {
        return null
      }
      const tool = this.plan.audioTool
      const qualifies = tool === 'balance' ? hasBalance : tool === 'eq' ? hasEq : null
      if (!qualifies) {
        return null
      }
      const room = this.state.rooms.find(r => `${r.id}` === `${this.panelRoomId}`)
      return room && qualifies(room) ? room : null
    },
    /**
     * The main group, then every solo room that can be a target, then every
     * available web player in the server's order. Web players never reach the map.
     */
    streams () {
      if (!this.state) {
        return []
      }
      const g = this.state.mainGroup
      const main = {
        key: 'main',
        kind: 'main',
        targetId: g.targetId,
        name: this.mainName,
        color: MAIN_GROUP_COLOR,
        playback: g.playback,
        volume: g.volume,
        roomCount: mainGroupRooms(this.state).length
      }
      const solo = this.state.rooms
        .filter(r => r.available && !r.grouped && !r.pinned && r.targetId)
        .map(r => ({
          key: `room:${r.id}`,
          kind: 'room',
          targetId: r.targetId,
          name: r.name,
          color: r.color,
          playback: r.playback,
          volume: r.volume
        }))
      const players = (this.state.players || [])
        .filter(p => p.available && p.targetId)
        .map(p => ({
          key: `player:${p.targetId}`,
          kind: 'player',
          targetId: p.targetId,
          name: p.name,
          color: WEB_PLAYER_COLOR,
          playback: p.playback,
          volume: p.volume
        }))
      return [main, ...solo, ...players]
    },
    /** Every room with an area, in its stream's colour, for the site map (display only). */
    displayAreas () {
      if (!this.state || !this.appliances.index) {
        return []
      }
      const layout = layoutRooms(this.state.rooms, this.appliances.index)
      return this.state.rooms
        .filter(room => layout.has(`${room.id}`))
        .map(room => ({
          key: `${room.id}`,
          polygons: layout.get(`${room.id}`).polygons.map(p => p.points),
          color: this.fillOf(room),
          opacity: room.available ? 0.7 : 0.3
        }))
    }
  },

  watch: {
    'plan.audioTool' () {
      this.closePanel()
    },
    'plan.view' () {
      this.closePanel()
    },
    /** Closed for good once the room no longer qualifies, so it does not come back by itself. */
    panelRoom (room) {
      if (!room) {
        this.closePanel()
      }
    }
  },

  methods: {
    fillOf (room) {
      if (!room.available) {
        return UNAVAILABLE_COLOR()
      }
      return room.grouped || room.pinned ? MAIN_GROUP_COLOR : room.color
    },
    playing (room) {
      const playback = room.grouped || room.pinned ? this.state.mainGroup.playback : room.playback
      return room.available && !!playback && playback.state === 'playing'
    },
    /** A row of the site overview's region list: how many rooms play (all rooms are in the house). */
    regionSummary (regionId) {
      const n = regionId === 'house' && this.state ? this.state.rooms.filter(r => this.playing(r)).length : 0
      const key = n === 0 ? 'none' : n === 1 ? 'one' : 'some'
      return { active: n, text: this.$t('plan.audioState.' + key, { n }) }
    },
    select (key) {
      selectAudioTarget(key)
    },
    openPanel (roomId) {
      this.panelRoomId = roomId
    },
    closePanel () {
      this.panelRoomId = null
    },
    focusStream (key) {
      this.clearPulse()
      this.pulseKey = key
      this.pulseTimer = setTimeout(() => { this.pulseKey = null }, PULSE_MS)
      this.$nextTick(() => {
        const row = this.$refs.streams
        const chip = row && row.querySelector(`[data-key="${key}"]`)
        if (chip) {
          // the row only, never the page
          const left = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2
          row.scrollTo({ left: Math.max(0, left), behavior: 'smooth' })
        }
      })
    },
    clearPulse () {
      if (this.pulseTimer) {
        clearTimeout(this.pulseTimer)
        this.pulseTimer = null
      }
      this.pulseKey = null
    }
  },

  created () {
    this.pulseTimer = null
    this.store = acquire()
    refreshPlanAppliances()
  },

  beforeDestroy () {
    this.clearPulse()
    release()
  }
}
</script>

<style lang="scss">
// no box of its own: `Floorplan` is laid out exactly as with the device tools
.plan-audio-layer {
  display: contents;
}

// 48 px: one row of 44 px chips; scrolls sideways on its own, never the page
.plan-audio-streams {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 48px;
  padding: 0 8px;
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.plan-audio-unavailable {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 48px;
  padding: 0 8px;
  opacity: 0.5;
}

// the balance and EQ panels: a sheet at the bottom of the page content, over
// the rows below the map and the map's lower part, above the audio bar
.plan-audio-sheet {
  position: fixed;
  left: 0;
  right: 0;
  bottom: calc(var(--kiosk-audio-bar-height, 60px) + var(--safe-bottom, 0px));
  z-index: 5;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  max-height: calc(var(--app-height) - var(--kiosk-top-inset, 0px) - var(--kiosk-header-height, 0px) - var(--kiosk-audio-bar-height, 60px) - var(--safe-bottom, 0px) - 8px);
  pointer-events: none;

  &.plan-audio-sheet--narrow {
    max-height: calc(var(--app-height) - var(--kiosk-top-inset, 0px) - var(--kiosk-header-height, 0px) - var(--kiosk-audio-bar-height, 60px) - var(--safe-bottom, 0px) - 56px);
  }

  .audio-balance-panel,
  .audio-eq-panel {
    position: relative;
    top: auto;
    right: auto;
    bottom: auto;
    left: auto;
    flex: 0 1 auto;
    min-height: 0;
    max-height: 100%;
    pointer-events: auto;
  }

  .audio-eq-panel {
    height: 300px;
  }
}
</style>
