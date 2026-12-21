<template>
  <div class="home">
    <v-container fluid :class="['ma-0 pa-0 d-flex personen', { 'personen--narrow': narrow }]">
      <div ref="navColumn" class="d-flex flex-column personen-nav">
        <KioskListRow
          class="personen-link-row personen-manage-link"
          :name="$t('page.kiosk.linkPersonenVerwaltung')"
          @click="openPopup('persons')"
        >
          <template v-slot:leading><v-icon>manage_accounts</v-icon></template>
          <template v-slot:trailing><v-icon>chevron_right</v-icon></template>
        </KioskListRow>
        <KioskListRow
          class="personen-link-row"
          :name="$t('page.kiosk.linkPersonenEvents')"
          to="/app/kioskpersonenevents"
        >
          <template v-slot:leading><v-icon>event_note</v-icon></template>
          <template v-slot:trailing><v-icon>chevron_right</v-icon></template>
        </KioskListRow>
        <KioskListRow
          class="personen-link-row"
          :name="$t('page.kiosk.linkPersonenArchiv')"
          to="/app/kioskpersonenarchiv"
        >
          <template v-slot:leading><v-icon>inventory_2</v-icon></template>
          <template v-slot:trailing><v-icon>chevron_right</v-icon></template>
        </KioskListRow>

        <v-card v-if="cameras.length > 1" outlined class="ma-1 pa-2 personen-camera-switch control-filters">
          <v-select
            v-model="selectedCameraId"
            :items="cameraItems"
            :label="$t('page.kiosk.personen.camera')"
            dense
            outlined
            hide-details="auto"
          ></v-select>
        </v-card>
      </div>

      <v-card v-if="camerasError" outlined color="error" class="ma-1 pa-4 personen-state">
        <v-icon left color="var(--c-text-on-fill)">warning</v-icon>
        {{ $t('page.kiosk.personen.registryError') }}
      </v-card>

      <v-card v-else-if="streamError" outlined color="error" class="ma-1 pa-4 personen-state">
        <v-icon left color="var(--c-text-on-fill)">warning</v-icon>
        {{ $t('page.kiosk.personen.streamError', { name: selectedCameraName }) }}
      </v-card>

      <v-card v-else-if="!camerasLoading && cameras.length === 0" outlined class="ma-1 pa-4 personen-state">
        <div class="mb-2">{{ $t('page.kiosk.personen.noCamera') }}</div>
        <KioskListRow
          class="personen-link-row personen-cameras-link"
          :name="$t('page.kiosk.linkCameras')"
          @click="openPopup('cameras')"
        >
          <template v-slot:leading><v-icon>videocam</v-icon></template>
          <template v-slot:trailing><v-icon>chevron_right</v-icon></template>
        </KioskListRow>
      </v-card>

      <KioskVideoStreamPanel
        v-else-if="streamHandle"
        :width="videoWidth"
        :height="videoHeight"
        :url="streamHandle.url"
        :mode="streamHandle.mode"
        :overlayObjects="trackedPersons"
        :rtc="true"
      ></KioskVideoStreamPanel>
    </v-container>
  </div>
</template>

<script type="js">
// @ is an alias to /src
import KioskVideoStreamPanel from '@/components/KioskVideoStreamPanel.vue'
import KioskListRow from '@/components/kiosk/KioskListRow.vue'
import { openPopup } from '@/utils/kioskPopup'
import { singleton as frigateService } from '@/utils/webservices/frigateService'
import { singleton as camerasService } from '@/utils/webservices/camerasService'
import { Debouncer } from '@/utils/debouncer'

export default {
  name: 'kioskPersonen',

  components: {
    KioskVideoStreamPanel,
    KioskListRow
  },

  data: () => ({
    interval: null,
    trackedPersons: [],
    debouncer: new Debouncer(),
    videoWidth: 640,
    videoHeight: 480,

    cameras: [],
    camerasLoading: true,
    camerasError: false,
    selectedCameraId: null,

    streamHandle: null,
    streamError: false
  }),

  watch: {
    // the layout changes with the breakpoint, which follows a resize late
    narrow () {
      this.$nextTick(() => this.updateVideoSize())
    },
    /**
     * Switching camera drops the boxes of the previous one before the new
     * stream is even resolved: they belong to another picture, and leaving them
     * on screen would draw them over the new one until the next poll.
     */
    selectedCameraId () {
      this.trackedPersons = []
      this.streamHandle = null
      this.streamError = false
      this.loadStreamHandle()
      this.debouncer.debounce(async () => this.getTrackedPersons())
    }
  },

  computed: {
    narrow () {
      return this.$vuetify.breakpoint.xsOnly
    },
    cameraItems () {
      return this.cameras.map(camera => ({ value: camera.id, text: camera.displayName }))
    },

    selectedCameraName () {
      const camera = this.cameras.find(candidate => candidate.id === this.selectedCameraId)
      return camera ? camera.displayName : ''
    }
  },

  methods: {
    openPopup (name) {
      openPopup(this.$router, name)
    },

    getNavColumnWidth () {
      const el = this.$refs.navColumn
      return el ? el.getBoundingClientRect().width : 0
    },

    updateVideoSize () {
      const margin = 32
      const aspect = 16 / 9
      // below 600 px the links are a row above the video, which then has the
      // whole width (change `phone-and-small-screens`, D3); the width itself,
      // as Vuetify's breakpoint follows a resize only after a delay
      const navColumnWidth = window.innerWidth < 600 ? 0 : this.getNavColumnWidth()
      let width = window.innerWidth - margin - navColumnWidth
      let height = width / aspect
      // The kiosk info bar and the page header take their height off the top
      // of the viewport.
      const maxHeight = window.innerHeight - this.$vuetify.application.bar - this.$vuetify.application.top - margin
      if (height > maxHeight) {
        height = maxHeight
        width = height * aspect
      }
      this.videoWidth = Math.round(width)
      this.videoHeight = Math.round(height)
    },

    /**
     * Which camera is shown here is a setting in the registry, not a constant:
     * the page takes the cameras flagged for the live page, in the configured
     * order, and shows the first one.
     */
    async loadCameras () {
      this.camerasLoading = true
      this.camerasError = false
      try {
        this.cameras = await camerasService.getCamerasForLivePage()
      } catch (err) {
        this.camerasError = true
        this.cameras = []
      }
      this.camerasLoading = false
      if (this.cameras.length) {
        this.selectedCameraId = this.cameras[0].id
      }
    },

    async loadStreamHandle () {
      if (this.selectedCameraId === null) {
        return
      }
      const cameraId = this.selectedCameraId
      this.streamError = false
      try {
        const handle = await frigateService.getStreamHandle(cameraId)
        // a switch while this was in flight must not attach the old stream
        if (cameraId !== this.selectedCameraId) {
          return
        }
        this.streamHandle = handle
      } catch (err) {
        if (cameraId === this.selectedCameraId) {
          this.streamError = true
        }
      }
    },

    async getTrackedPersons () {
      if (this.selectedCameraId === null) {
        return
      }
      const cameraId = this.selectedCameraId
      try {
        const persons = await frigateService.getTrackedPersons(cameraId)
        if (cameraId !== this.selectedCameraId) {
          return
        }
        this.trackedPersons = persons
      } catch (err) {
        // Detection source unreachable: keep the video playing without boxes
        // rather than erroring.
      }
    }
  },

  async mounted () {
    this.$nextTick(() => this.updateVideoSize())
    window.addEventListener('resize', this.updateVideoSize)
    await this.loadCameras()
    // Selecting the first camera fires the watcher, which resolves the stream
    // and reads the boxes once; only the repeat is set up here.
    this.interval = setInterval(() => this.debouncer.debounce(async () => this.getTrackedPersons()), 2000)
  },

  beforeDestroy () {
    window.removeEventListener('resize', this.updateVideoSize)
    if (this.interval) {
      clearInterval(this.interval)
    }
  }
}
</script>

<style lang="scss">
@import 'index.scss';

// the column left of the video keeps the width of the former link tiles
.personen-nav {
  flex: 0 0 auto;
  width: 220px;
  margin: 4px;
}

.personen-camera-switch {
  max-width: 220px;
}

.personen-state {
  align-self: flex-start;
  max-width: 520px;
}

// Below 600 px (change `phone-and-small-screens`, D3): the same three links
// as one row above the video, icon over name and without the chevron; camera
// selector, video and state cards follow at the content width.
.personen--narrow {
  flex-direction: column;

  .personen-nav {
    flex-direction: row !important;
    flex-wrap: wrap;
    width: auto;
  }

  .personen-nav > .personen-link-row {
    flex: 1 1 0;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    height: 64px;
    padding: 0 4px;
    text-align: center;

    .kiosk-list-row-text {
      flex: 0 0 auto;
      max-width: 100%;
    }

    .kiosk-list-row-name {
      font-size: var(--fs-14);
      line-height: 18px;
    }

    .kiosk-list-row-trailing {
      display: none;
    }
  }

  .personen-camera-switch {
    flex: 1 1 100%;
    max-width: none;
  }

  .personen-state {
    align-self: stretch;
    max-width: 100%;
  }
}
</style>
