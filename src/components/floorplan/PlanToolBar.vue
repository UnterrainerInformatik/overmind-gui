<template>
  <div
    ref="bar"
    v-scroll-fade
    :class="['plan-tool-bar', { 'plan-tool-bar--row': row, 'plan-tool-bar--audio': isAudio }]"
    role="toolbar"
    :aria-label="isAudio ? $t('plan.audioTools') : $t('plan.tools')"
  >
    <template v-if="isAudio">
      <KioskToolButton
        class="plan-tool-back"
        icon="arrow_back"
        :label="$t('plan.back')"
        :name="backName"
        :pressable="false"
        @click="leaveAudio"
      ></KioskToolButton>
      <span class="plan-tool-back-divider" aria-hidden="true"></span>
      <KioskToolButton
        v-for="t in audioTools"
        :key="t.name"
        :class="`plan-audio-tool plan-audio-tool--${t.name}`"
        :icon="t.icon"
        :label="$t(`page.kiosk.audio.plan.tools.${t.name}`)"
        :active="plan.audioTool === t.name"
        :iconOnly="iconOnlyFor(plan.audioTool === t.name)"
        :disabled="!audioAvailable"
        @click="plan.audioTool = t.name"
      ></KioskToolButton>
      <span class="plan-tool-back-divider" aria-hidden="true"></span>
      <KioskToolButton
        class="plan-audio-regroup"
        :icon="regroupIcon"
        :label="$t('page.kiosk.audio.regroup.action')"
        :pressable="false"
        :iconOnly="iconOnlyFor(false)"
        :disabled="!audioAvailable"
        :busy="regroup.running"
        @click="regroupAll"
      ></KioskToolButton>
    </template>
    <template v-else>
      <KioskToolButton
        v-for="t in deviceTools"
        :key="t.id"
        :class="`plan-tool plan-tool--${t.id}`"
        :icon="t.icon"
        :label="$t(t.key)"
        :active="t.id === tool"
        :iconOnly="iconOnlyFor(t.id === tool)"
        @click="chooseTool(t.id)"
      ></KioskToolButton>
      <KioskToolButton
        class="plan-tool plan-tool--audio"
        :icon="audioTool.icon"
        :label="$t(audioTool.key)"
        :iconOnly="iconOnlyFor(false)"
        @click="chooseAudio"
      ></KioskToolButton>
      <span class="plan-tool-bar-spacer"></span>
      <KioskToolButton
        v-if="offersDetails"
        class="plan-tool-details"
        icon="info"
        :label="$t('plan.details')"
        :name="$t('plan.detailsLabel')"
        :active="plan.details"
        :iconOnly="row"
        @click="plan.details = !plan.details"
      ></KioskToolButton>
    </template>

    <!-- every tool with its name, out of sight: tells whether the names fit -->
    <div v-if="!row" ref="measure" class="plan-tool-bar-measure" aria-hidden="true">
      <template v-if="isAudio">
        <span class="kiosk-tool-btn"><i class="v-icon material-icons">arrow_back</i>{{ $t('plan.back') }}</span>
        <span class="plan-tool-back-divider"></span>
        <span v-for="t in audioTools" :key="t.name" class="kiosk-tool-btn">
          <i class="v-icon material-icons">{{ t.icon }}</i>{{ $t(`page.kiosk.audio.plan.tools.${t.name}`) }}
        </span>
        <span class="plan-tool-back-divider"></span>
        <span class="kiosk-tool-btn"><i class="v-icon material-icons">{{ regroupIcon }}</i>{{ $t('page.kiosk.audio.regroup.action') }}</span>
      </template>
      <template v-else>
        <span v-for="t in deviceTools" :key="t.id" class="kiosk-tool-btn">
          <i class="v-icon material-icons">{{ t.icon }}</i>{{ $t(t.key) }}
        </span>
        <span class="kiosk-tool-btn"><i class="v-icon material-icons">{{ audioTool.icon }}</i>{{ $t(audioTool.key) }}</span>
        <span v-if="offersDetails" class="kiosk-tool-btn"><i class="v-icon material-icons">info</i>{{ $t('plan.details') }}</span>
      </template>
    </div>
  </div>
</template>

<script lang="js">
import Vue from 'vue'
import KioskToolButton from '@/components/KioskToolButton.vue'
import { scrollFade } from '@/directives/scrollFade'
import { PLAN_TOOLS, AUDIO_TOOLS, toolById, pageTitleKey } from '@/utils/planTools'
import { planView, openAudioTool, audioReturnLocation, leaveAudioTool } from '@/utils/planView'
import { debugState } from '@/utils/debugMode'
import { audioStore } from '@/utils/audioState'
import { audioCommand } from '@/mixins/audioCommand'
import { singleton as audioService } from '@/utils/webservices/audioService'

// gap between the buttons, as in the style below
const GAP_PX = 4

// Shared by the bar in the header and the narrow screen's row, and kept when
// the page is left: the action runs on the server either way.
const regroupState = Vue.observable({ running: false })

/**
 * The tool bar of the kiosk plan page (openspec change `kiosk-plan-tools`,
 * design D4): the device tools, Audio and the "Details" toggle, or, with the
 * tool Audio, the back arrow ("Zurück", set apart by a line; change
 * `refine-kiosk-audio-and-chrome`, D7), the six audio tools and the action
 * "Alle zusammen" (change `audio-home-and-stale-values`, D5). Shown in the page
 * header, and below 600 px as a row of icons of its own (`row`).
 *
 * A device tool replaces the address (the device's back action does not walk
 * through every tool tried); Audio is pushed, so that back leaves it. Where the
 * names of all tools do not fit, the tools other than the active one show
 * their icon only.
 */
export default {
  name: 'PlanToolBar',

  mixins: [audioCommand],

  directives: { scrollFade },

  components: {
    KioskToolButton
  },

  props: {
    // the narrow screen's row below the header: icons only
    row: { type: Boolean, default: false }
  },

  data: () => ({
    plan: planView,
    debug: debugState,
    audio: audioStore,
    audioTools: AUDIO_TOOLS,
    audioTool: toolById('audio'),
    regroup: regroupState,
    regroupIcon: 'group_work',
    tight: false
  }),

  computed: {
    tool () {
      return this.$route.params.tool
    },
    isAudio () {
      return this.tool === 'audio'
    },
    deviceTools () {
      return PLAN_TOOLS.filter((t) => t.id !== 'audio' && (!t.debugOnly || this.debug.on))
    },
    offersDetails () {
      const def = toolById(this.tool)
      return !!def && def.details
    },
    audioAvailable () {
      return !!this.audio.state
    },
    iconsOnly () {
      return this.row || this.tight
    },
    /** The back arrow says where it leads (spec "Way back from the Audio tool"). */
    backName () {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const from = this.plan.audioReturn
      const location = audioReturnLocation()
      let target = ''
      if (location.path !== undefined) {
        const key = pageTitleKey({ name: from && from.name })
        target = key && this.$te(key) ? this.$t(key) : ''
      } else {
        const def = toolById(location.params.tool)
        target = def ? this.$t(def.key) : ''
      }
      return this.$t('plan.audioBack', { target })
    },
    // what the measurement depends on
    measureKey () {
      return [this.tool, this.deviceTools.length, this.offersDetails, this.$i18n.locale, !!this.plan.regionAction, this.row].join()
    }
  },

  watch: {
    measureKey () {
      this.$nextTick(this.fit)
    }
  },

  methods: {
    iconOnlyFor (active) {
      return this.row || (this.tight && !active)
    },
    chooseTool (id) {
      if (id === this.tool) {
        return
      }
      this.$router.replace({ name: 'kioskPlan', params: { tool: id }, query: this.$route.query }).catch(() => {
        // a second tap while the first one is still navigating
      })
    },
    chooseAudio () {
      this.$router.push(openAudioTool({ tool: this.tool })).catch(() => {
        // a second tap while the first one is still navigating
      })
    },
    leaveAudio () {
      this.$router.push(leaveAudioTool()).catch(() => {
        // a second tap while the first one is still navigating
      })
    },
    /** Every room back into the main group; rooms left out are named once. */
    async regroupAll () {
      if (regroupState.running) {
        return
      }
      regroupState.running = true
      let skipped = []
      try {
        await this.runAudioCommand(async () => {
          skipped = await audioService.regroup()
        }, 'page.kiosk.audio.regroup.failed')
      } finally {
        regroupState.running = false
      }
      if (skipped.length > 0) {
        const rooms = this.audio.state ? this.audio.state.rooms : []
        const names = skipped.map((id) => {
          const room = rooms.find((r) => String(r.id) === String(id))
          return room ? room.name : String(id)
        })
        this.$store.dispatch('gui/snackbar/snackbarEnqueue', {
          color: 'warning',
          headingTKey: 'message.warning.heading',
          descriptionTKey: 'page.kiosk.audio.regroup.skipped',
          status: null,
          message: names.join(', ')
        })
      }
    },
    /** Names for every tool where they fit, else icons for the inactive ones. */
    fit () {
      const bar = this.$refs.bar
      const measure = this.$refs.measure
      if (!bar || !measure || this.row) {
        this.tight = false
        return
      }
      const items = measure.children
      let needed = 0
      for (let i = 0; i < items.length; i++) {
        needed += items[i].getBoundingClientRect().width
      }
      needed += GAP_PX * Math.max(0, items.length - 1)
      this.tight = needed > bar.clientWidth
    }
  },

  mounted () {
    this.fit()
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.fit())
      this.resizeObserver.observe(this.$refs.bar)
    } else {
      window.addEventListener('resize', this.fit)
    }
    // the icon font may arrive after the first measurement
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => this.fit())
    }
  },

  beforeDestroy () {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
    } else {
      window.removeEventListener('resize', this.fit)
    }
  }
}
</script>

<style lang="scss">
.plan-tool-bar {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  height: 48px;
  overflow: hidden;
}

.plan-tool-bar-spacer {
  flex: 1 1 auto;
}

// the audio tools scroll sideways where they do not fit, with the shared fade
// at the cut edge (styles/_kiosk.scss `scroll-fade-x`)
.plan-tool-bar--audio {
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  &.plan-tool-bar--row {
    justify-content: flex-start;
  }
}

// sets the back arrow apart from the tools
.plan-tool-back-divider {
  flex: 0 0 1px;
  align-self: center;
  width: 1px;
  height: 28px;
  margin: 0 4px;
  background-color: var(--c-divider);
}

// the narrow screen's own row below the header: seven 44 px icons fit into 360 px
.plan-tool-bar--row {
  width: 100%;
  padding: 0 4px;
  gap: 0;
  justify-content: space-between;
  background-color: var(--c-surface-1);
  border-bottom: 1px solid var(--c-divider);

  .plan-tool-bar-spacer {
    display: none;
  }

  // "Zurück" with its name and the six audio tools just fit into 360 px
  .plan-tool-back {
    padding: 0 4px;
  }

  .plan-tool-back-divider {
    margin: 0 1px;
  }
}

.plan-tool-bar-measure {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  display: flex;
  // wider than the bar it would make the audio tools scroll
  overflow: hidden;
  visibility: hidden;
  pointer-events: none;

  .kiosk-tool-btn {
    display: inline-flex;
  }
}
</style>
