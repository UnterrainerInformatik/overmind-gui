<template>
  <div ref="root" class="alarm-map" :class="{ 'alarm-map--narrow': narrow }">
    <div
      v-for="sheet in sheets"
      :key="sheet.id"
      class="alarm-map-sheet"
      :data-sheet="sheet.id"
      :style="{ width: `${sheet.width}px`, height: `${sheet.height}px` }"
      role="group"
      :aria-label="sheet.label"
    >
      <div class="alarm-map-clip">
        <img class="alarm-map-image" :src="image" alt="" :style="sheet.imageStyle">
      </div>
      <svg
        class="alarm-map-svg"
        :viewBox="`${sheet.rect.x} ${sheet.rect.y} ${sheet.rect.w} ${sheet.rect.h}`"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <g
          v-for="r in sheet.rooms"
          :key="r.room.audioRoomId"
          class="alarm-map-room"
          :class="{ 'alarm-map-room--running': r.mark.kind === 'running', 'alarm-map-room--selected': isSelected(r.room) }"
          :data-room-id="r.room.audioRoomId"
        >
          <polygon
            v-for="p in r.geometry.polygons"
            :key="p.key"
            :points="p.points.join(',')"
            vector-effect="non-scaling-stroke"
            @click="tap(r)"
          ></polygon>
        </g>
      </svg>
      <AlarmRoomMark
        v-for="r in sheet.rooms"
        :key="`mark-${r.room.audioRoomId}`"
        class="alarm-map-mark"
        :room="r.room"
        :mark="r.mark"
        :suspended="suspended"
        :now="now"
        :style="r.style"
        @open="$emit('open', r.room.audioRoomId)"
        @stop="$emit('stop', r.room.audioRoomId)"
      ></AlarmRoomMark>
    </div>

    <!-- rooms without an area on the plan, or all of them while the plan's
         areas are not known: the same marks in a row, with their names -->
    <div v-if="loose.length" class="alarm-map-loose">
      <div v-for="r in loose" :key="`loose-${r.room.audioRoomId}`" class="alarm-map-loose-room" :data-room-id="r.room.audioRoomId">
        <span class="alarm-map-loose-name">{{ r.room.name }}</span>
        <AlarmRoomMark
          :room="r.room"
          :mark="r.mark"
          :suspended="suspended"
          :now="now"
          @open="$emit('open', r.room.audioRoomId)"
          @stop="$emit('stop', r.room.audioRoomId)"
        ></AlarmRoomMark>
      </div>
    </div>
  </div>
</template>

<script lang="js">
import AlarmRoomMark from '@/components/alarm/AlarmRoomMark.vue'
import { acquire, release } from '@/utils/audioState'
import { planAppliances, refreshPlanAppliances } from '@/utils/audioPlanAppliances'
import { layoutRooms } from '@/utils/audioPlanGeometry'
import { FLOORS, REGIONS, fitInto, floorOf } from '@/utils/planGeometry'
import { roomMark } from '@/utils/wakeAlarm'

const HOUSE = REGIONS.find(r => r.id === 'house').rect
// a floor on the phone is at most this high, so the list below it is in sight
const FLOOR_MAX_HEIGHT = 290
// half a mark's width, kept free beside its centre so it does not leave the
// screen; the whole plan may use this much of the page's side padding
const MARK_HALF_WIDTH = 64
const PAGE_PADDING = 10

/**
 * The house with its rooms for the alarm page (openspec change
 * `kiosk-wake-alarm`): the pale house plan and, on it, the rooms the server
 * says accept alarms, each with its mark in the centre of its area. The areas
 * are those of the Audio tool (`audioPlanGeometry.ts`: a room is its lights'
 * areas). Other rooms are just plan and do not react.
 *
 * From 600 px on the whole house plan is shown, fitted into the page. Below
 * that only the floors holding such a room, one below the other.
 */
export default {
  name: 'AlarmRoomMap',

  components: { AlarmRoomMark },

  props: {
    /** the wake alarm state (`WakeState`) */
    state: { type: Object, required: true },
    now: { type: Number, required: true },
    narrow: { type: Boolean, default: false },
    /** the room whose list is shown beside the map (phone) */
    selectedRoomId: { type: Number, default: null }
  },

  data: () => ({
    audio: null,
    appliances: planAppliances,
    width: 0,
    height: 0,
    observer: null
  }),

  computed: {
    image () {
      return this.$store.state.gui.floorplan
    },
    suspended () {
      return this.state.suspended
    },
    /** Every audio room's area; empty while the audio state or the appliances are missing. */
    layout () {
      const audio = this.audio && this.audio.state
      if (!audio || !this.appliances.index) {
        return new Map()
      }
      return layoutRooms(audio.rooms, this.appliances.index)
    },
    rooms () {
      return this.state.rooms.map(room => ({
        room,
        mark: roomMark(this.state, room.audioRoomId),
        geometry: this.layout.get(`${room.audioRoomId}`) || null
      }))
    },
    placed () {
      return this.image && this.width > 0 ? this.rooms.filter(r => r.geometry) : []
    },
    loose () {
      const placed = this.placed
      return this.rooms.filter(r => !placed.includes(r))
    },
    sheets () {
      if (this.placed.length === 0) {
        return []
      }
      if (!this.narrow) {
        return [this.sheet('house', HOUSE, this.$t('page.kiosk.alarm.map'), this.placed, Math.max(100, this.height))]
      }
      return FLOORS
        .map(floor => ({ floor, rooms: this.placed.filter(r => floorOf(this.centre(r.geometry)).id === floor.id) }))
        .filter(f => f.rooms.length > 0)
        .map(f => this.sheet(f.floor.id, f.floor.house, this.$t(f.floor.key), f.rooms, FLOOR_MAX_HEIGHT))
    }
  },

  methods: {
    /**
     * The middle of the room's largest area, not of all its areas together:
     * a room may reach over a staircase into the next floor (Keller/Vorraum),
     * and the middle of that box lies in another room.
     */
    centre (geometry) {
      return [geometry.centroid.x, geometry.centroid.y]
    },
    sheet (id, rect, label, rooms, maxHeight) {
      const size = fitInto(rect, this.width, maxHeight)
      const scale = size.w / rect.w
      return {
        id,
        rect,
        label,
        width: size.w,
        height: size.h,
        imageStyle: {
          width: `${HOUSE.w * scale}px`,
          height: `${HOUSE.h * scale}px`,
          left: `${-rect.x * scale}px`,
          top: `${-rect.y * scale}px`
        },
        rooms: rooms.map(r => {
          const [x, y] = this.centre(r.geometry)
          const left = (x - rect.x) * scale
          // centred on the room; moved only as far as the screen's edge asks for
          const reach = MARK_HALF_WIDTH - (id === 'house' ? PAGE_PADDING : (this.width - size.w) / 2)
          const kept = size.w > 2 * reach ? Math.min(size.w - reach, Math.max(reach, left)) : size.w / 2
          return { ...r, style: { left: `${kept}px`, top: `${(y - rect.y) * scale}px` } }
        })
      }
    },
    isSelected (room) {
      return this.narrow && this.state.rooms.length > 1 && room.audioRoomId === this.selectedRoomId
    },
    /** A tap on the area is a tap on its mark; a running room only stops by its button. */
    tap (r) {
      if (r.mark.kind !== 'running') {
        this.$emit('open', r.room.audioRoomId)
      }
    },
    measure () {
      const root = this.$refs.root
      if (root) {
        this.width = root.clientWidth
        this.height = root.clientHeight
      }
    }
  },

  created () {
    this.audio = acquire()
    refreshPlanAppliances()
  },

  mounted () {
    this.measure()
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => this.measure())
      this.observer.observe(this.$refs.root)
    }
    window.addEventListener('resize', this.measure)
  },

  beforeDestroy () {
    release()
    if (this.observer) {
      this.observer.disconnect()
    }
    window.removeEventListener('resize', this.measure)
  }
}
</script>

<style lang="scss">
// fills what the page gives it; the house plan is fitted into it
.alarm-map {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
  min-height: 0;
}

// the floors stand below each other and take their own height
.alarm-map--narrow {
  flex: 0 0 auto;
}

.alarm-map-sheet {
  position: relative;
  flex: none;
}

.alarm-map-clip {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  overflow: hidden;
}

// pale: the plan is the ground the alarm rooms stand on
.alarm-map-image {
  position: absolute;
  max-width: none;
  opacity: 0.45;
}

.alarm-map-svg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.alarm-map-room polygon {
  fill: var(--c-highlight);
  fill-opacity: 0.16;
  stroke: var(--c-highlight);
  stroke-width: 2;
  cursor: pointer;
}

.alarm-map-room--selected polygon {
  stroke-width: 4;
}

.alarm-map-room--running polygon {
  fill: var(--c-on);
  fill-opacity: 0.55;
  stroke: var(--c-on-edge);
  cursor: default;
}

.alarm-map-mark {
  position: absolute;
  transform: translate(-50%, -50%);
}

.alarm-map-loose {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--sp-4);
  padding: var(--sp-4);
}

.alarm-map-loose-room {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-2);
}

.alarm-map-loose-name {
  font-size: var(--fs-16);
  color: var(--c-text-high);
}
</style>
