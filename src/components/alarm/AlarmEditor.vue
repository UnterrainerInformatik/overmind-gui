<template>
  <v-dialog
    :value="value"
    :fullscreen="compact"
    content-class="alarm-popup alarm-popup--editor"
    scrollable
    persistent
    @input="$emit('input', $event)"
    @keydown="key"
  >
    <v-card
      v-if="draft"
      class="alarm-editor"
      :class="{ 'alarm-editor--compact': compact, 'alarm-editor--picking': picking }"
      role="dialog"
      aria-modal="true"
      aria-labelledby="alarm-editor-title"
    >
      <!-- the song search is a part of the editor, not a page: the draft stays as it is -->
      <template v-if="picking">
        <KioskDialogHead
          class="alarm-popup-head"
          back
          :closable="false"
          :title="$t('page.kiosk.alarm.songTitle')"
          title-id="alarm-editor-title"
          @back="picking = false"
        >
          <template v-slot:after-title><span v-if="!compact" class="alarm-popup-sub">{{ $t('page.kiosk.alarm.songFor', { room: room.name }) }}</span></template>
        </KioskDialogHead>
        <AudioLibrarySearch
          class="alarm-editor-search"
          pick-only
          :chosen-uri="song ? song.uri : null"
          @pick="take"
        ></AudioLibrarySearch>
      </template>

      <KioskDialogHead
        v-if="!picking"
        class="alarm-popup-head"
        close-class="alarm-editor-close"
        :title="$t('page.kiosk.alarm.editorTitle')"
        title-id="alarm-editor-title"
        @close="$emit('input', false)"
      >
        <template v-slot:after-title><span v-if="!compact" class="alarm-popup-sub">{{ room.name }}</span></template>
      </KioskDialogHead>

      <div v-if="!picking" class="alarm-editor-body">
        <div class="alarm-editor-time">
          <AlarmTimeWheel
            v-model="hour"
            :class="{ 'alarm-wheel--short': compact }"
            :count="24"
            :label="$t('page.kiosk.alarm.hours')"
          ></AlarmTimeWheel>
          <span class="alarm-editor-colon" aria-hidden="true">:</span>
          <AlarmTimeWheel
            v-model="minute"
            :class="{ 'alarm-wheel--short': compact }"
            :count="60"
            :step="5"
            :label="$t('page.kiosk.alarm.minutes')"
          ></AlarmTimeWheel>
          <!-- the clock times that follow from the time: always in view, in every room -->
          <span class="alarm-editor-note alarm-editor-lead-times">{{ $t('page.kiosk.alarm.' + timesKey, lead) }}</span>
        </div>

        <div class="alarm-editor-fields">
          <!-- the note stands in the label's line, whose height is fixed: nothing below moves when it comes or goes -->
          <div class="alarm-editor-daylabel">
            <span id="alarm-editor-days" class="alarm-editor-label">{{ $t('page.kiosk.alarm.fieldDays') }}</span>
            <span v-if="draft.days === ''" class="alarm-editor-note alarm-editor-once-note">{{ $t('page.kiosk.alarm.onceSentence') }}</span>
          </div>
          <!-- one group "Tage" for the days and "Nur einmal": the inner group of KioskWeekdays gets no name, so it is not announced a second time -->
          <div class="alarm-editor-dayrow" role="group" aria-labelledby="alarm-editor-days">
            <KioskWeekdays v-model="draft.days" :compact="compact"></KioskWeekdays>
            <button
              type="button"
              class="alarm-theme alarm-once"
              :class="{ 'alarm-theme--on': draft.days === '' }"
              :aria-pressed="draft.days === '' ? 'true' : 'false'"
              @click="draft.days = toggleOnce(draft.days, rememberedDays)"
            >{{ $t('page.kiosk.alarm.once') }}</button>
          </div>

          <!-- one choice: a theme's sound or a song of the library -->
          <span id="alarm-editor-theme" class="alarm-editor-label">{{ $t('page.kiosk.alarm.fieldSound') }}</span>
          <div class="alarm-editor-themes alarm-editor-sound" role="radiogroup" aria-labelledby="alarm-editor-theme">
            <button
              v-for="theme in offered"
              :key="theme.id"
              type="button"
              role="radio"
              class="alarm-theme"
              :class="{ 'alarm-theme--on': !music && theme.id === draft.theme }"
              :aria-checked="!music && theme.id === draft.theme ? 'true' : 'false'"
              :data-theme="theme.id"
              @click="chooseTheme(theme.id)"
            >
              <v-icon>{{ theme.icon }}</v-icon>
              <span>{{ theme.label }}</span>
            </button>
            <!-- the chosen song stands on the chip; its divided end opens the search again -->
            <span class="alarm-song" :class="{ 'alarm-theme--on': music, 'alarm-song--chosen': music && song }">
              <button
                type="button"
                role="radio"
                class="alarm-theme alarm-song-main"
                :aria-checked="music ? 'true' : 'false'"
                @click="chooseMusic"
              >
                <v-icon>{{ music && !song ? 'search' : 'music_note' }}</v-icon>
                <span class="alarm-song-title">{{ soundLabel }}</span>
              </button>
              <button
                v-if="music && song"
                type="button"
                class="alarm-song-change"
                :aria-label="$t('page.kiosk.alarm.songChange')"
                @click="picking = true"
              >
                <v-icon>edit</v-icon>
              </button>
            </span>
          </div>

          <!-- a song has no colours of its own: a room with a colour lamp takes a theme's -->
          <template v-if="music && room.light === 'colour'">
            <span id="alarm-editor-colours" class="alarm-editor-label">{{ $t('page.kiosk.alarm.fieldColours') }}</span>
            <div class="alarm-editor-themes alarm-editor-colours" role="radiogroup" aria-labelledby="alarm-editor-colours">
              <button
                v-for="theme in offered"
                :key="theme.id"
                type="button"
                role="radio"
                class="alarm-theme"
                :class="{ 'alarm-theme--on': theme.id === draft.theme }"
                :aria-checked="theme.id === draft.theme ? 'true' : 'false'"
                :data-theme="theme.id"
                @click="draft.theme = theme.id"
              >
                <v-icon>{{ theme.icon }}</v-icon>
                <span>{{ theme.label }}</span>
              </button>
            </div>
          </template>

          <!-- from 600 px on a slider's label stands before it: the bedroom's editor with a song fits 1024x600 only so -->
          <div class="alarm-editor-row">
            <span class="alarm-editor-label">{{ $t('page.kiosk.alarm.fieldVolume') }}</span>
            <div class="alarm-editor-slider">
              <v-slider
                v-model="draft.volume"
                class="alarm-editor-volume"
                :aria-label="$t('page.kiosk.alarm.fieldVolume')"
                :min="0"
                :max="100"
                :step="1"
                :color="sliderColors.color"
                :track-color="sliderColors.trackColor"
                hide-details
                dense
              ></v-slider>
              <span class="alarm-editor-value">{{ draft.volume }}</span>
            </div>
          </div>

          <!-- a switched light has no lead: it goes on at the wake time; the stored value is sent unchanged -->
          <template v-if="room.light === 'switch'">
            <span class="alarm-editor-label">{{ $t('page.kiosk.alarm.fieldLight') }}</span>
            <span class="alarm-editor-note alarm-editor-room-light"><v-icon>info</v-icon><span>{{ $t('page.kiosk.alarm.roomSwitch') }}</span></span>
          </template>
          <div v-if="room.light !== 'switch'" class="alarm-editor-row">
            <span class="alarm-editor-label">{{ $t('page.kiosk.alarm.fieldLead') }}</span>
            <div class="alarm-editor-slider">
              <v-slider
                v-model="draft.lightLeadMinutes"
                class="alarm-editor-lead"
                :aria-label="$t('page.kiosk.alarm.fieldLead')"
                :min="minLead"
                :max="maxLead"
                :step="1"
                :color="sliderColors.color"
                :track-color="sliderColors.trackColor"
                hide-details
                dense
              ></v-slider>
              <span class="alarm-editor-value">{{ $t('page.kiosk.alarm.leadValue', { n: draft.lightLeadMinutes }) }}</span>
            </div>
          </div>
          <span v-if="room.light === 'dimmer'" class="alarm-editor-note alarm-editor-room-light"><v-icon>info</v-icon><span>{{ $t('page.kiosk.alarm.roomDimmer') }}</span></span>
        </div>
      </div>

      <div v-if="!picking" class="alarm-editor-foot">
        <button type="button" class="alarm-button alarm-editor-preview" :disabled="busy || songMissing || !!running" @click="$emit('preview', { theme: draft.theme, mediaUri: mediaUri, volume: draft.volume })">
          <v-icon>play_arrow</v-icon>
          <span>{{ previewText }}</span>
        </button>
        <!-- on the phone the row has no room for it -->
        <button v-if="compact && alarm" type="button" class="alarm-button alarm-editor-delete" :disabled="busy" @click="$emit('remove', alarm)">
          <v-icon>delete</v-icon>
          <span>{{ $t('page.kiosk.alarm.delete') }}</span>
        </button>
        <span class="alarm-editor-fill"></span>
        <button type="button" class="alarm-button alarm-button--primary alarm-editor-save" :disabled="busy || songMissing" @click="save">
          {{ $t('page.kiosk.alarm.save') }}
        </button>
      </div>
    </v-card>
  </v-dialog>
</template>

<script lang="js">
import KioskDialogHead from '@/components/kiosk/KioskDialogHead.vue'
import KioskWeekdays from '@/components/kiosk/KioskWeekdays.vue'
import AlarmTimeWheel from '@/components/alarm/AlarmTimeWheel.vue'
import AudioLibrarySearch from '@/components/audio/AudioLibrarySearch.vue'
import { themeLabel, themeIcon } from '@/components/alarm/alarmText'
import { volumeSliderColors } from '@/utils/audioVolumeColors'
import {
  MIN_LIGHT_LEAD_MINUTES, MAX_LIGHT_LEAD_MINUTES,
  bodyOf, newAlarm, leadTimes, timesKey, minutesOf, clockOf, toggleOnce
} from '@/utils/wakeAlarm'

/**
 * Sets one alarm (openspec change `kiosk-wake-alarm`): two wheels for the
 * time, seven round weekday buttons (`KioskWeekdays`; none = once), the themes of the server
 * under their German names, the volume and the lead time of the light as
 * sliders, and below the wheels the clock times that follow. Nothing but the
 * song search needs a keyboard. "Vorschau" names the room, so nobody is woken
 * by mistake; it leaves the editor open and is greyed out while a preview
 * ("Vorschau läuft") or an alarm runs in the room (`running`, the server's
 * state; change `kiosk-wake-preview-stays-open`). Saving switches the alarm on: who sets a time wants to be woken.
 *
 * Change `kiosk-wake-alarm-rooms-and-own-music`: the row "Ton" offers "Eigene
 * Musik" beside the themes. Choosing it opens the song search in the editor's
 * place (`picking`); the chosen title then stands on the chip, whose pencil
 * opens the search again. A theme tapped in that row takes the song away; the
 * song is remembered until the editor closes, so the way back needs no new
 * search. Without a song there is nothing to save or to hear. In a room with a
 * colour lamp a song gets a second row, "Farben", with the themes. The room's
 * kind of light (`room.light`, the server's) decides the rest: a dimmer gets a
 * line that it only gets brighter, a switched light the same and no lead time.
 *
 * Change `kiosk-wake-alarm-once-button`: "Nur einmal" stands with the days,
 * right of them and on the phone below. It is chosen exactly while no day is,
 * so it has no state of its own. A tap takes the days away; a second tap
 * brings back the ones chosen last since the editor opened (`rememberedDays`),
 * so a slip costs one tap. The sentence that the alarm rings once stands in
 * the line of the label "Tage", which keeps its height: nothing below moves.
 *
 * A tap beside the editor does not close it, so a time that is being set is
 * not lost by a slip (change `kiosk-vacuum-program`); the X and Escape close
 * it without saving.
 *
 * The editor only collects: `save` carries the whole alarm for the page to
 * write. `alarm` is null for a new one.
 */
export default {
  name: 'AlarmEditor',

  components: { KioskDialogHead, KioskWeekdays, AlarmTimeWheel, AudioLibrarySearch },

  props: {
    value: { type: Boolean, default: false },
    alarm: { type: Object, default: null },
    room: { type: Object, required: true },
    themes: { type: Array, default: () => [] },
    /** the phone's form: full screen, delete in the foot */
    compact: { type: Boolean, default: false },
    busy: { type: Boolean, default: false },
    /** what the server lists as running in the room: 'preview', 'alarm' or null */
    running: { type: String, default: null }
  },

  data: () => ({
    draft: null,
    // "Eigene Musik" is chosen; the alarm has a song only with `song` as well
    music: false,
    // { uri, name } of the song chosen last; kept when a theme is tapped
    song: null,
    // the song search stands in the editor's place
    picking: false,
    // the last days that were not empty since the editor opened: what a tap on the chosen "Nur einmal" brings back
    rememberedDays: '',
    minLead: MIN_LIGHT_LEAD_MINUTES,
    maxLead: MAX_LIGHT_LEAD_MINUTES
  }),

  computed: {
    sliderColors () {
      return volumeSliderColors()
    },
    hour: {
      get () {
        return Math.floor(minutesOf(this.draft.time) / 60)
      },
      set (hour) {
        this.draft.time = clockOf(hour * 60 + this.minute)
      }
    },
    minute: {
      get () {
        return minutesOf(this.draft.time) % 60
      },
      set (minute) {
        this.draft.time = clockOf(this.hour * 60 + minute)
      }
    },
    /** The server's themes; the alarm's own too when the server no longer lists it. */
    offered () {
      const ids = this.themes.map(t => t.id)
      if (!ids.includes(this.draft.theme)) {
        ids.push(this.draft.theme)
      }
      return ids.map(id => ({ id, label: themeLabel(this, id, this.themes), icon: themeIcon(id) }))
    },
    lead () {
      return leadTimes(this.draft.time, this.draft.lightLeadMinutes)
    },
    /** "Vorschau läuft" says why the button is grey; during an alarm it keeps its text. */
    previewText () {
      if (this.running === 'preview') {
        return this.$t('page.kiosk.alarm.previewRunning')
      }
      return this.compact ? this.$t('page.kiosk.alarm.preview') : this.$t('page.kiosk.alarm.previewRoom', { room: this.room.name })
    },
    /** the song the alarm is saved and previewed with; null for a theme's sound */
    mediaUri () {
      return this.music && this.song ? this.song.uri : null
    },
    songMissing () {
      return this.music && !this.song
    },
    timesKey () {
      return timesKey(this.room.light, !!this.mediaUri)
    },
    soundLabel () {
      if (!this.music) {
        return this.$t('page.kiosk.alarm.ownMusic')
      }
      return this.song ? this.song.name : this.$t('page.kiosk.alarm.songChoose')
    }
  },

  watch: {
    value: {
      immediate: true,
      handler (open) {
        if (open) {
          this.draft = this.alarm ? bodyOf(this.alarm) : newAlarm(this.room.audioRoomId, this.themes)
          const uri = this.alarm ? this.alarm.mediaUri : null
          // a song whose title the server could not give is still the alarm's song
          this.song = uri ? { uri, name: this.alarm.mediaName || this.$t('page.kiosk.alarm.ownMusic') } : null
          this.music = !!uri
          // the days of the alarm opened before are forgotten
          this.rememberedDays = this.draft.days
        }
        this.picking = false
      }
    },
    'draft.days' (days) {
      if (days) {
        this.rememberedDays = days
      }
    }
  },

  methods: {
    toggleOnce,
    /** `persistent` also keeps Vuetify from closing on Escape, so the editor does it. */
    key (event) {
      if (event.key === 'Escape') {
        this.$emit('input', false)
      }
    },
    chooseTheme (id) {
      this.music = false
      this.draft.theme = id
    },
    /** With a song from before it is chosen again at once; without one the search opens. */
    chooseMusic () {
      this.music = true
      if (!this.song) {
        this.picking = true
      }
    },
    take (track) {
      this.song = { uri: track.uri, name: track.title || track.uri }
      this.music = true
      this.picking = false
    },
    save () {
      if (!this.songMissing) {
        this.$emit('save', bodyOf(this.draft, { enabled: true, mediaUri: this.mediaUri }))
      }
    }
  }
}
</script>

<style lang="scss">
@import '@/styles/_slider.scss';

// its own line below the wheels
.alarm-editor-lead-times {
  flex: 0 0 100%;
  margin-top: var(--sp-2);
  text-align: center;
}

// what the room's light can do when it is less than colours
.alarm-editor-room-light {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-2);

  .v-icon {
    flex: 0 0 auto;
    font-size: var(--fs-20);
    color: var(--c-text-medium);
  }
}

// the song search in the editor's place: as tall as the popup may be
.alarm-editor--picking.v-card {
  height: 100vh;
}

.alarm-editor-search {
  flex: 1 1 auto;
  min-height: 0;

  // the playlist editor's styles are not loaded on this page
  .audio-editor-toolbar {
    display: flex;
    align-items: center;
    padding: var(--sp-3) var(--sp-4);
  }

  .audio-queue-cover {
    margin-right: var(--sp-3);
  }
}

.v-icon.audio-search-chosen {
  color: var(--c-text-high);
}

.alarm-editor-themes {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
}

.alarm-theme {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-2);
  height: 48px;
  padding: 0 var(--sp-4);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-m);
  color: var(--c-text-high);
  font-size: var(--fs-16);
  cursor: pointer;

  .v-icon {
    font-size: var(--fs-20);
    color: inherit;
  }

  &:hover {
    background-color: var(--c-hover);
  }
}

// the themes stay on one line from 600 px on; the song's chip gives way
.alarm-editor-sound {
  flex-wrap: nowrap;

  .alarm-theme {
    flex: 0 0 auto;
  }
}

// "Eigene Musik": one chip of two buttons, the title and the pencil
.alarm-song {
  display: inline-flex;
  flex: 0 1 auto;
  min-width: 0;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-m);

  .alarm-theme.alarm-song-main {
    flex: 0 1 auto;
    min-width: 0;
    height: 46px;
    border: 0;
    background-color: transparent;
    color: inherit;
    font-weight: inherit;
  }
}

.alarm-song-title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.alarm-song-change {
  flex: 0 0 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-left: 1px solid var(--c-on-edge);
  color: inherit;
  cursor: pointer;

  .v-icon {
    font-size: var(--fs-20);
    color: inherit;
  }
}

// chosen: the On fill, its edge and bold, so not by colour alone
.alarm-theme--on {
  border-color: var(--c-on-edge);
  background-color: var(--c-on);
  color: var(--c-text-on-fill);
  font-weight: 500;

  &:hover {
    background-color: var(--c-on);
  }
}

// the label "Tage" and the note that the alarm rings once in one line of fixed
// height (20 px with the label's margin), so the note costs no height
.alarm-editor-daylabel {
  display: flex;
  // not baseline: the note's larger letters would move the label by a pixel
  align-items: center;
  gap: var(--sp-3);
  height: 18px;
  margin-top: 2px;
  overflow: hidden;
  white-space: nowrap;

  .alarm-editor-label {
    margin-top: 0;
    line-height: 18px;
  }

  .alarm-editor-note {
    overflow: hidden;
    line-height: 18px;
    text-overflow: ellipsis;
  }
}

// "Nur einmal" stands right of the days, further away than the days are apart.
// A column too narrow for both (a phone in landscape) puts it on the next
// line, and the days wrap there as they did without it
.alarm-editor-dayrow {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2) var(--sp-4);

  .alarm-editor-days {
    flex: 0 1 auto;
  }
}

// a chip like the themes of "Ton", not the circle of a day
.alarm-once {
  flex: 0 0 auto;
  white-space: nowrap;
}

.alarm-editor-row {
  display: grid;
  grid-template-columns: 112px 1fr;
  align-items: center;
  gap: var(--sp-2);

  .alarm-editor-label {
    margin-top: 0;
  }
}

.alarm-editor-slider {
  display: grid;
  grid-template-columns: 1fr 96px;
  align-items: center;
  gap: var(--sp-4);
  height: 44px;

  @include kiosk-slider(24px);
}

.alarm-editor-value {
  font-size: var(--fs-16);
  font-weight: 500;
  text-align: right;
  color: var(--c-text-high);
}

// the phone: the chips wrap and a slider's label stands above it; the frame
// of the phone's editor is in styles/_time-list.scss
.alarm-editor--compact {
  .alarm-theme {
    padding: 0 var(--sp-3);
  }

  // the phone: the chips wrap, a chosen song takes a line of its own
  .alarm-editor-sound {
    flex-wrap: wrap;
  }

  .alarm-song--chosen {
    flex: 1 1 100%;

    .alarm-song-main {
      flex: 1 1 auto;
      justify-content: flex-start;
    }
  }

  // the phone has no room beside a slider: its label stands above
  .alarm-editor-row {
    grid-template-columns: 1fr;

    .alarm-editor-label {
      margin-top: 2px;
    }
  }

  .alarm-editor-slider {
    grid-template-columns: 1fr 64px;
    gap: var(--sp-3);
  }

  // the seven days take the phone's width: "Nur einmal" on its own line below, 44 px like them
  .alarm-editor-dayrow {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: stretch;
    gap: var(--sp-2);
  }

  .alarm-once {
    align-self: flex-start;
    height: 44px;
  }
}
</style>
