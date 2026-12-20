<template>
  <div class="kiosk-personen-verwaltung">
    <v-card outlined class="pa-4 mb-4">
      <div class="text-h6 mb-2 d-flex align-center">
        {{ $t('page.kiosk.personenVerwaltung.createTitle') }}
        <v-btn
          icon
          small
          class="ml-2"
          :aria-label="$t('page.kiosk.personenVerwaltung.imageTipsTitle')"
          @click="imageTipsDialog = true"
        >
          <v-icon small>info_outline</v-icon>
        </v-btn>
      </div>
      <v-text-field
        v-model="newPersonName"
        :label="$t('page.kiosk.personenVerwaltung.createName')"
        dense
        outlined
        hide-details="auto"
        class="mb-2"
      ></v-text-field>
      <v-file-input
        v-model="newPersonFiles"
        :label="$t('page.kiosk.personenVerwaltung.createFiles')"
        accept="image/jpeg,image/png"
        multiple
        small-chips
        show-size
        dense
        outlined
        hide-details="auto"
        class="mb-2"
      ></v-file-input>
      <v-alert v-if="createError" dense outlined type="error" class="mb-2">
        {{ $t('page.kiosk.personenVerwaltung.createError') }}
      </v-alert>
      <v-btn
        color="primary"
        :loading="creating"
        :disabled="!newPersonName || !newPersonFiles.length"
        @click="createPerson"
      >{{ $t('page.kiosk.personenVerwaltung.create') }}</v-btn>
    </v-card>

    <div class="text-h6 mb-2">{{ $t('page.kiosk.personenVerwaltung.people') }}</div>
    <KioskListState
      class="mb-4"
      :loading="peopleLoading"
      :error="peopleError"
      :empty="peopleAsOf !== null && people.length === 0"
      :empty-text="$t('page.kiosk.personenVerwaltung.empty')"
      :error-text="$t('page.kiosk.personenVerwaltung.fetchError')"
      :as-of="peopleAsOf"
      tiles
      :rows="4"
      :tile-size="150"
      @retry="loadPeople"
    >
      <div class="personen-verwaltung-people">
        <KioskCoverTile
          v-for="person in people"
          :key="person.name"
          class="personen-verwaltung-person"
          :class="{ 'personen-verwaltung-person--selected': person.name === selectedPersonName }"
          :aria-pressed="String(person.name === selectedPersonName)"
          :name="person.name"
          :author="$t('page.kiosk.personenVerwaltung.imageCount', { count: person.imageCount })"
          :image-url="firstImages[person.name] || null"
          @click="selectPerson(person.name)"
        ></KioskCoverTile>
      </div>
    </KioskListState>

    <v-card v-if="deletePersonError" outlined color="error" class="pa-4 mb-4">
      {{ $t('page.kiosk.personenVerwaltung.deletePersonError') }}
    </v-card>

    <template v-if="selectedPersonName">
      <div class="text-h6 mb-2 d-flex align-center flex-wrap personen-verwaltung-selected-head">
        <span class="mr-2">{{ $t('page.kiosk.personenVerwaltung.referenceImages') }} - {{ selectedPersonName }}</span>
        <v-spacer></v-spacer>
        <v-btn
          text
          class="control-destructive personen-verwaltung-delete-person"
          @click="requestDeletePerson(selectedPersonName)"
        >
          <v-icon left color="var(--c-error-text)">delete</v-icon>{{ $t('page.kiosk.personenVerwaltung.deletePerson') }}
        </v-btn>
      </div>

      <KioskListState
        class="mb-4"
        :loading="imagesLoading"
        :error="imagesError"
        :empty="imagesAsOf !== null && images.length === 0"
        :empty-text="$t('page.kiosk.personenVerwaltung.imagesEmpty')"
        :error-text="$t('page.kiosk.personenVerwaltung.imagesFetchError')"
        :as-of="imagesAsOf"
        tiles
        :rows="6"
        @retry="loadImages"
      >
      <v-row dense>
        <v-col v-for="image in images" :key="image.id" cols="4" sm="3" md="2">
          <v-card outlined>
            <v-img :src="image.url" aspect-ratio="1" class="grey darken-4"></v-img>
            <v-card-actions class="pa-1">
              <v-spacer></v-spacer>
              <v-btn
                icon
                class="control-destructive"
                :aria-label="$t('page.kiosk.personenVerwaltung.removeImage')"
                :loading="removingImageId === image.id"
                @click="requestRemoveImage(image)"
              >
                <v-icon color="var(--c-error-text)" small>delete</v-icon>
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
      </KioskListState>

      <v-card v-if="removeImageError" outlined color="error" class="pa-4 mb-4">
        {{ $t('page.kiosk.personenVerwaltung.removeImageError') }}
      </v-card>

      <v-card outlined class="pa-4 mb-4">
        <v-file-input
          v-model="uploadFiles"
          :label="$t('page.kiosk.personenVerwaltung.uploadFiles')"
          accept="image/jpeg,image/png"
          multiple
          small-chips
          show-size
          dense
          outlined
          hide-details="auto"
          class="mb-2"
        ></v-file-input>
        <v-alert v-if="uploadError" dense outlined type="error" class="mb-2">
          {{ $t('page.kiosk.personenVerwaltung.uploadError') }}
        </v-alert>
        <v-btn
          color="primary"
          :loading="uploading"
          :disabled="!uploadFiles.length"
          @click="uploadImages"
        >{{ $t('page.kiosk.personenVerwaltung.upload') }}</v-btn>
      </v-card>
    </template>

    <ConfirmDialog
      ref="confirmDialog"
      :confirmText="$t('page.kiosk.personenVerwaltung.confirm')"
      :cancelText="$t('page.kiosk.personenVerwaltung.cancel')"
    ></ConfirmDialog>

    <v-dialog v-model="imageTipsDialog" max-width="480">
      <v-card>
        <KioskDialogHead :title="$t('page.kiosk.personenVerwaltung.imageTipsTitle')" @close="imageTipsDialog = false"></KioskDialogHead>
        <v-card-text class="image-tips-text">{{ $t('page.kiosk.personenVerwaltung.imageTipsText') }}</v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="imageTipsDialog = false">{{ $t('page.kiosk.personenVerwaltung.imageTipsClose') }}</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script type="js">
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import KioskCoverTile from '@/components/kiosk/KioskCoverTile.vue'
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import KioskListState from '@/components/kiosk/KioskListState.vue'
import { singleton as doubleTakeService } from '@/utils/webservices/doubleTakeService'

export default {
  name: 'kioskPersonenVerwaltung',

  components: {
    ConfirmDialog,
    KioskCoverTile,
    KioskDialogHead,
    KioskListState
  },

  data: () => ({
    people: [],
    peopleLoading: true,
    peopleError: null,
    peopleAsOf: null,
    // name -> URL of the person's first reference picture, for its tile
    firstImages: {},

    newPersonName: '',
    newPersonFiles: [],
    creating: false,
    createError: false,

    selectedPersonName: null,
    images: [],
    imagesLoading: false,
    imagesError: null,
    imagesAsOf: null,

    uploadFiles: [],
    uploading: false,
    uploadError: false,

    deletePersonError: false,

    removingImageId: null,
    removeImageError: false,

    imageTipsDialog: false
  }),

  methods: {
    async loadPeople () {
      this.peopleLoading = true
      try {
        this.people = await doubleTakeService.getPeople()
        this.peopleError = null
        this.peopleAsOf = new Date()
        this.loadFirstImages()
      } catch (err) {
        this.peopleError = err
      }
      this.peopleLoading = false
    },

    /** The tiles' pictures; a person whose picture fails keeps its placeholder. */
    loadFirstImages () {
      this.people.forEach(person => {
        doubleTakeService.getFirstReferenceImage(person.name).then(image => {
          this.$set(this.firstImages, person.name, image ? image.url : null)
        }, () => {
          // the coloured placeholder with the name stays
        })
      })
    },

    async createPerson () {
      if (!this.newPersonName || !this.newPersonFiles.length) {
        return
      }
      this.creating = true
      this.createError = false
      try {
        await doubleTakeService.createPerson(this.newPersonName, this.newPersonFiles)
        this.newPersonName = ''
        this.newPersonFiles = []
        await this.loadPeople()
      } catch (err) {
        this.createError = true
      }
      this.creating = false
    },

    async selectPerson (name) {
      if (name !== this.selectedPersonName) {
        this.images = []
        this.imagesError = null
        this.imagesAsOf = null
      }
      this.selectedPersonName = name
      this.uploadFiles = []
      this.uploadError = false
      await this.loadImages()
    },

    async loadImages () {
      if (!this.selectedPersonName) {
        return
      }
      this.imagesLoading = true
      try {
        this.images = await doubleTakeService.getReferenceImages(this.selectedPersonName)
        this.imagesError = null
        this.imagesAsOf = new Date()
      } catch (err) {
        this.imagesError = err
      }
      this.imagesLoading = false
    },

    async uploadImages () {
      if (!this.selectedPersonName || !this.uploadFiles.length) {
        return
      }
      this.uploading = true
      this.uploadError = false
      try {
        await doubleTakeService.uploadReferenceImages(this.selectedPersonName, this.uploadFiles)
        this.uploadFiles = []
        await this.loadImages()
        await this.loadPeople()
      } catch (err) {
        this.uploadError = true
      }
      this.uploading = false
    },

    requestRemoveImage (image) {
      this.$refs.confirmDialog.open(
        this.$t('page.kiosk.personenVerwaltung.removeImageConfirm'),
        () => this.removeImage(image)
      )
    },

    async removeImage (image) {
      this.removingImageId = image.id
      this.removeImageError = false
      try {
        await doubleTakeService.deleteReferenceImage(this.selectedPersonName, image)
        await this.loadImages()
        await this.loadPeople()
      } catch (err) {
        this.removeImageError = true
      }
      this.removingImageId = null
    },

    requestDeletePerson (name) {
      this.$refs.confirmDialog.open(
        this.$t('page.kiosk.personenVerwaltung.deletePersonConfirm', { name }),
        () => this.deletePerson(name)
      )
    },

    async deletePerson (name) {
      this.deletePersonError = false
      try {
        await doubleTakeService.deletePerson(name)
        this.people = this.people.filter(person => person.name !== name)
        if (this.selectedPersonName === name) {
          this.selectedPersonName = null
          this.images = []
        }
      } catch (err) {
        this.deletePersonError = true
      }
    }
  },

  mounted () {
    this.loadPeople()
  }
}
</script>

<style lang="scss">
@import 'index.scss';

.personen-verwaltung-people {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
}

.personen-verwaltung-person {
  padding: 4px;
  border-radius: var(--radius-m);
  border: 2px solid transparent;
}

// selected: frame and pressed state, not the colour alone
.personen-verwaltung-person.personen-verwaltung-person--selected {
  border-color: var(--c-selected);
  background-color: var(--c-surface-2);
}

.image-tips-text {
  white-space: pre-line;
}
</style>
