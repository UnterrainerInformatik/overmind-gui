const store = {

  namespaced: true,

  state: () => ({
    config: {
      servers: {
        uinf: {
          protocol: process.env.VUE_APP_PROTOCOL ? process.env.VUE_APP_PROTOCOL : 'https',
          address: process.env.VUE_APP_ADDRESS ? process.env.VUE_APP_ADDRESS : 'overmindserver.unterrainer.info',
          port: process.env.VUE_APP_PORT ? process.env.VUE_APP_PORT : '443'
          // protocol: process.env.VUE_APP_PROTOCOL ? process.env.VUE_APP_PROTOCOL : 'http', // DEV
          // address: process.env.VUE_APP_ADDRESS ? process.env.VUE_APP_ADDRESS : 'localhost', // DEV
          // port: process.env.VUE_APP_PORT ? process.env.VUE_APP_PORT : '8080' // DEV
        }
      },
      endpoint: {
        application: {
          name: '/',
          version: '/version',
          health: '/health',
          datetime: '/datetime'
        },
        crontabs: '/setup/crontabs',
        logs: '/setup/logs',
        appliances: '/setup/appliances',
        guiSwitches: '/setup/guiswitches',
        localizedData: '/localizeddata',
        plans: '/plans',
        orderedPlans: '/orderedplans',
        execute: '/execute',
        triggerEvent: '/triggerevent',
        reload: '/setup/reload',
        applianceToMappings: '/setup/appliancetomappings',
        mappingEntries: '/setup/mappingentries',
        usedSwitches: '/usedswitches',
        guiWindowContacts: '/setup/guiwindowcontacts',
        initialize: '/setupappliance',
        reboot: '/restartappliance',
        reloadAppliances: '/setup/reload',
        sunRiseSet: '/sunriseset',
        // Camera registry (java-overmind-server change camera-registry-and-node-routing).
        // Plain /setup/* CRUD collections like the entries above; the two test
        // endpoints hang an action off a single entry, so their path carries
        // the id as a {id} placeholder that axiosUtils.postToPath() fills in.
        cameras: '/setup/cameras',
        cameraTest: '/setup/cameras/{id}/test',
        nodes: '/setup/nodes',
        nodeTest: '/setup/nodes/{id}/test',
        // The probe hangs off the node rather than off a camera because the
        // setup assistant probes a camera that does not exist yet - a
        // /setup/cameras/{id}/... route could not serve that caller at all.
        // The node is the machine that can reach the camera, so it takes the
        // URL to probe in the body; the stored camera's settings dialog simply
        // passes the URL it already has.
        nodeStreamProbe: '/setup/nodes/{id}/streamProbe',
        // Camera media, resolved by overmind to the node that holds the camera
        // (top-level, not /setup/... - computed/streamed rather than stored,
        // same precedent as /usedswitches and /reconciliation). The GUI never
        // addresses a node or a Frigate key; see frigateService.ts for the
        // shapes these answer with.
        cameraStream: '/cameras/{id}/stream',
        cameraEvents: '/cameras/{id}/events',
        // The merged route is what the events page asks: one request per node
        // instead of one per camera, and a node that is down is a named gap in
        // the answer rather than a failed call. The media of an event is not
        // listed here at all - the server sends the URLs with the event, so
        // they are read from the payload instead of built from a template.
        cameraEventsMerged: '/cameras/events',
        // The long-term event archive (openspec change `archive-save-button`)
        // and the permanent delete of a recording (openspec change
        // `event-permanent-delete`). One comment, because they are one story:
        // a saved event lives in two places and the delete has to reach both.
        // The archive routes were verified 2026-09-23 on a deployed server
        // (see archiveService.ts). A server without the archive configured
        // answers 404, which the events page swallows for the archive and
        // reports for the delete.
        //   POST   eventArchive  -> { archiveId }
        //   GET    archiveItems  -> { items: [...] }
        //   DELETE archiveItems/{archiveId} -> 204
        //   DELETE cameraEvent   -> 204, the event and its media gone at the
        //          source. 404 is counted as success by both deletes alike:
        //          what is already gone is the state the caller asked for.
        // A single archive item is addressed through the house CRUD helper -
        // `axiosUtils.del(server, 'archiveItems', archiveId)` appends the id and
        // resolves to '/archive/items/{archiveId}' - so it needs no entry of its
        // own, while the two paths that carry placeholders are filled by
        // `axiosUtils.postToPath()` and `axiosUtils.deleteFromPath()`.
        archiveItems: '/archive/items',
        // How full the archive ring is (openspec change `recording-ring-buffer`,
        // design.md D4) - **guessed**, like the node's ring figures:
        //   GET archiveUsage -> { capacityBytes, usedBytes, oldestStartTime? }
        archiveUsage: '/archive/usage',
        eventArchive: '/cameras/{id}/events/{eventId}/archive',
        // The event itself. `cameraEvents` above is the same path without the
        // event id and is only ever read; this one is only ever deleted.
        cameraEvent: '/cameras/{id}/events/{eventId}',
        // A camera's recording jobs (openspec change `camera-recording-jobs`).
        // The server calls a job a *window*; this contract is known, not
        // guessed - see recordingJobsService.ts. A refusal carries `{ reason }`.
        //   POST cameraRecordingJobs, body { endTime, storageChoice } -> window
        //   GET  cameraRecordingJobs  -> { windows: [...] }, past and present
        //   POST cameraRecordingJobEnd -> the ended window
        cameraRecordingJobs: '/cameras/{id}/continuousRecording',
        cameraRecordingJobEnd: '/cameras/{id}/continuousRecording/{windowId}/end',
        // Path + shape confirmed 2026-08-22 against java-overmind-server's
        // deployed reconciliation endpoints (top-level, not /setup/... —
        // matches the /usedswitches precedent for computed/status endpoints).
        // GET /reconciliation entries carry errorNodes AND pendingNodes
        // (each {applianceId, name, attemptCount, errorMessages}); there is
        // no bulk retry-pending endpoint, only retry (single) and
        // retry/errors (bulk) — see FieldReconciliationCoordinator.java.
        migrations: '/reconciliation',
        migrationsRetry: '/reconciliation/retry',
        migrationsRetryErrors: '/reconciliation/retry/errors',
        // Wake alarms (openspec change `kiosk-wake-alarm`; java-overmind-server
        // change `wake-alarm`); the shapes are in wakeAlarmService.ts.
        wakeAlarmState: '/wakealarm/state',
        wakeAlarms: '/wakealarms',
        wakeAlarmThemes: '/wakealarm/themes',
        wakeAlarmStop: '/wakealarm/rooms/{roomId}/stop',
        wakeAlarmPreview: '/wakealarm/rooms/{roomId}/preview',
        // The cleaning programs of the robot vacuums (openspec change
        // `kiosk-vacuum-program`); the shapes are in vacuumProgramService.ts.
        vacuumPrograms: '/vacuumprograms',
        // House audio through Music Assistant (openspec change `kiosk-audio-bar`).
        // The contract is java-overmind-server's change
        // `audio-music-assistant-bridge` - its specs are authoritative; see
        // audioService.ts for the shapes and the fields read tolerantly.
        // Commands answer 204; `{command}` is play|pause|next|previous.
        audioState: '/audio/state',
        audioRoomGrouped: '/audio/rooms/{roomId}/grouped',
        audioRoomVolume: '/audio/rooms/{roomId}/volume',
        audioRoomLightLinked: '/audio/rooms/{roomId}/lightLinked',
        // server spec `audio-manual-mute` (java-overmind-server)
        audioRoomManualMuted: '/audio/rooms/{roomId}/manualMuted',
        // one speaker of a group room (server change `audio-speaker-reconnect-restore-and-balance`)
        audioRoomSpeakerVolume: '/audio/rooms/{roomId}/speakers/{playerId}/volume',
        // a room's EQ or crossover (server change `audio-room-eq`)
        audioRoomEq: '/audio/rooms/{roomId}/eq',
        audioRoomEqReset: '/audio/rooms/{roomId}/eq/reset',
        // every room back into the main group (server change `audio-regroup-away-stop-and-liveness`)
        audioRegroup: '/audio/regroup',
        audioTargetCommand: '/audio/targets/{targetId}/{command}',
        audioTargetSeek: '/audio/targets/{targetId}/seek',
        audioTargetVolume: '/audio/targets/{targetId}/volume',
        audioTargetQueue: '/audio/targets/{targetId}/queue',
        audioTargetQueuePlay: '/audio/targets/{targetId}/queue/play',
        audioTargetPlayMedia: '/audio/targets/{targetId}/playMedia',
        audioTargetShuffle: '/audio/targets/{targetId}/shuffle',
        audioRadio: '/audio/radio',
        audioPlaylists: '/audio/playlists',
        // The playlist editor (openspec change `kiosk-playlist-editor`), same
        // contract (`audio-library`). Edits answer 204; positions are 0-based.
        audioPlaylist: '/audio/playlists/{playlistId}',
        audioPlaylistTracks: '/audio/playlists/{playlistId}/tracks',
        audioPlaylistTracksMove: '/audio/playlists/{playlistId}/tracks/move',
        audioSearch: '/audio/search',
        // album tracks in album order (server change `audio-playlist-start-at-track`)
        audioAlbumTracks: '/audio/albums/{albumId}/tracks',
        // audiobooks and podcasts (openspec change `kiosk-audiobooks`, design D1)
        audioAudiobooks: '/audio/audiobooks',
        audioAudiobook: '/audio/audiobooks/{audiobookId}',
        audioPodcasts: '/audio/podcasts',
        audioPodcastEpisodes: '/audio/podcasts/{podcastId}/episodes',
        audioPlayed: '/audio/played',
        // The intrusion alarm, owned by the server (java-overmind-server change
        // `server-intrusion-alarm`; GUI change `kiosk-intrusion-alarm-from-server`).
        // See intrusionAlarmService.ts for the shapes.
        intrusionAlarm: '/intrusionalarm',
        intrusionAlarmConfirm: '/intrusionalarm/confirm',
        intrusionAlarmDisarm: '/intrusionalarm/disarm',
        intrusionAlarmUnlock: '/intrusionalarm/unlock',
        intrusionAlarmVacationResume: '/intrusionalarm/vacation/resume',
        intrusionAlarmVacationEnd: '/intrusionalarm/vacation/end',
        sseAppliances: '/sse/appliances',
        sseTransportsRegister: '/sse/transports/register',
        sseTransportsDeregister: '/sse/transports/deregister'
      }
    }
  }),

  mutations: {
  },

  actions: {
  },

  getters: {
    config: state => {
      return state.config
    }
  }

}

export default store
