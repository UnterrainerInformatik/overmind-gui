# Open proposals

Draft primers waiting to be turned into an OpenSpec change (`/opsx:propose`).

As soon as an item is turned into a change (a directory exists under
`openspec/changes/`), **delete its entry here** — do not tick it off, do not
keep it as a done marker. OpenSpec is the record from that point on; this file
stays short and only ever lists work that is still un-proposed.

## UI/UX-Durchsicht 2026-12-20: zwei offene Proposals

Ergebnis eines Durchgangs durch alle 18 Seiten im Headless-Chrome in Tablet- (1280x800), Handy-
(390x844) und Desktop-Größe (1920x1080), je Seite mit einem axe-core-Lauf, dazu eine Durchsicht des
Codes. Maßstab: WCAG 2.2 AA, die Touch-Vorgaben von Material 3 und Apple HIG und die üblichen
Dashboard-Heuristiken. Jeder der Punkte unten ist ein OpenSpec-Change; die Unterpunkte sind
sein Umfang und können beim Anlegen des Change gekürzt werden. Proposal A (Kiosk-Rahmen und
Navigation) ist der Change `kiosk-frame-and-navigation`; Verweise auf „A.n“ unten meinen ihn.
Proposal H (PV-Übersicht: Richtung von Netz und Batterie) ist der Change
`kiosk-power-panel-direction`. Proposal G (Lageplan mit Regionen und Minimap) ist der Change
`site-plan-regions-minimap`; Verweise auf „G.n“ unten meinen ihn. Proposal F (ein Plan mit
Werkzeugleiste, Audio als Werkzeug) ist der Change `kiosk-plan-tools`. Die übrigen Punkte (B, C,
D, E und der Rest von F als F2) sind zu vier größeren Proposals zusammengelegt, in der empfohlenen
Reihenfolge 1 bis 4; bei jedem steht, aus welchen Punkten es besteht. Proposal 1 (Bedienelemente:
Touch, Namen, Fokus und Sprache; aus C.1, C.2, C.5, C.7, C.8, C.9, D.6, D.7 und E.7) ist der Change
`accessible-controls-and-locale`. Proposal 2 (Design-Tokens und Lesbarkeit; aus D.1 bis D.5, C.3,
C.4 und C.6) ist der Change `design-tokens-and-readability`; das helle Theme entfällt
(Entscheidung vom 2026-12-20). Unten stehen 3 und 4. Die Entscheidungen
des Benutzers vom 2026-12-20 sind eingearbeitet; offene Punkte gibt es keine mehr.

Die Audio-Leiste und ihre Popups (Audio-Plan mit allen sieben Werkzeugen, Warteschlange, Radio,
Hörbücher, Playlist-Editor) wurden in Tablet- und Handy-Größe geöffnet, nur lesend. Nicht
abgedeckt: der Music-Assistant-iframe der Audio-Seite (braucht den Token), die Dialoge der
Grundriss-Seiten und der Kamera-Assistent; die wurden nur gelesen, nicht bedient.

Kein Mangel: der dunkelrote Seitenhintergrund (`.sse-disconnected`). Er zeigt absichtlich
eindringlich, dass die Seite keine SSE-Verbindung hat und deshalb nicht funktioniert; im Live-Betrieb
ist er nicht zu sehen. Er bleibt, wie er ist.

### Vorgaben des Benutzers für alle Proposals (2026-12-20)

- **Wichtigstes Gerät ist das Tablet mit 1024x600.** Alles wird zuerst dafür ausgelegt und dort
  geprüft; danach PC, das Handy ist Notfallbedienung.
- **Statuszeile oben und Audio-Leiste unten sind immer da** und ändern ihre Höhe nie. Ein Alarm
  verschiebt oder verzerrt nichts. Dem Inhalt bleiben damit 1024x508 px. Nur Unterseiten (Dialoge)
  dürfen die Audio-Leiste verdecken.
- **Die häufigen Bedienfälle bleiben ein Tippen auf der Startseite**, nie in einem Untermenü:
  heimkommen / gehen / schlafen umschalten, Rollos Erdgeschoß runter, TV, Rollos 1. Stock rauf,
  Rollos Elternschlafzimmer auf Nickerchen und zurück. Die Schaltkacheln der Übersicht bleiben.
- **Die PV-Übersicht (`KioskPowerPanel`) behält alle Werte.** Sie zeigt auf einen Blick sehr viel:
  Ladestand der Batterie, Bezug aus dem Netz, PV-Leistung und die großen Verbraucher. Kein Proposal
  vereinfacht sie, verkleinert sie oder nimmt ihr Werte. Umgebaut wird nur die Richtungsanzeige von
  Netz und Batterie (Change `kiosk-power-panel-direction`).
- **Gesamtkarte:** liegt vor, Generator und Bilder in
  `/mnt/data/nextcloud/projects/grundstuecksplan/` (siehe Change `site-plan-regions-minimap`).
- **Mock:** `ai/mocks/kiosk-mock.html`, ein antippbarer Prototyp in 1024x600. Er war
  die Vorlage für G und F; Geräte im Garten, Klimawerte und Audio-Zonen darin sind Beispiele.

### 3. Zustände, Listen und gemeinsame Kiosk-Bausteine

Aus E.1 bis E.6 und F2. Die gemeinsamen Bausteine aus den Audio-Teilen (6) sind die Grundlage
für die Listen (4, 5) und die Popups (7); die System-Seite (8) geht im Popup-Umbau auf.
Zu F2: der Plan mit Werkzeugleiste, Audio als Werkzeug, die Stream-Zeile und der gemeinsame
Werkzeugknopf sind der Change `kiosk-plan-tools`; Audio und Personen bleiben Seiten und werden
über das Einstellungs-Menü geöffnet (Entscheidung vom 2026-12-20).

1. **Laden.** `ModalLoading` sperrt die ganze App; Listen und Kacheln erscheinen sonst leer und
   füllen sich später. Skelett- oder Platzhalter-Kacheln an Ort und Stelle verwenden und die Seite
   bedienbar lassen.
2. **Fehler und leere Zustände.** „Ereignisse konnten nicht geladen werden“ nennt keinen Grund und
   hat keinen Knopf zum Wiederholen; leere Listen zeigen nichts. Jeder Liste die drei Zustände
   geben: leer / Fehler mit Wiederholen / veraltet („Stand 08:50“ wie beim Wetter-Panel).
3. **Veraltetes als gut dargestellt.** `KioskCameras` schreibt „Zuletzt erreichbar (04.09.2026)“ in
   Grün bei Kameras mit „aktiv“. Farbe und Wortlaut sollen dem Alter des Werts folgen.
4. **Geräteliste.** 193 Zeilen, rund 10 000 px Scrollweg, keine Suche, kein Filter, keine
   Gruppierung. Suchfeld, Filter nach Typ und Zustand (offline, Batterie schwach) und Gruppierung
   nach Raum oder Typ ergänzen; eine virtuelle Liste erwägen.
5. **Pläne-Liste.** Zeigt rohe Prioritäten (`999999`, `2000000`) und rohe Cron-Ausdrücke
   (`0 11 * * *`), IDs in 9 px. Die Priorität als Rang oder Bezeichnung zeigen, den Cron als Satz
   („täglich 11:00“), und auch hier eine Suche ergänzen.
6. **Gemeinsame Bausteine aus den Audio-Teilen.** Listenzeile (`AudioListRow`), Kachel mit Bild
   (`AudioCoverTile`) und Dialogkopf mit X zu allgemeinen Kiosk-Bausteinen machen und auf den
   älteren Seiten statt `KioskLinkPanel` und den Einzellösungen verwenden.
7. **Popup über der Seite statt Seitenwechsel.** Nebenfunktionen (Kamera-Verwaltung, Migrationen,
   Personen-Verwaltung) als Popup mit X über der Seite öffnen, wie Warteschlange, Radio und
   Hörbücher. Damit entfallen dort die Punkte A.2 bis A.4; A gilt dann nur noch für die Seiten,
   die Seiten bleiben.
8. **System-Seite.** Ein Knopf auf einer leeren Seite. Entweder mit Migrationen und Kameras in eine
   Einstellungs-/Admin-Seite zusammenlegen (siehe A.5) oder ergänzen, was dorthin gehört (Version,
   Server-Zustand, Verbindungszustand, Sprache).

### 4. Handy und kleine Bildschirme

Aus B.2 bis B.7 (B.1, Grundrisse am Handy, ist durch G gelöst). Zuletzt, weil das Handy
Notfallbedienung ist und 3 die Listen und Seiten umbaut, die hier ein schmales Layout bekommen.

1. **Übersicht am Handy.** Die Status-Panels behalten ihre festen Breiten und lassen die halbe
   Breite leer; die Seite ist 888 px höher als der Bildschirm, bevor der erste Schalter kommt.
   Panels die Breite füllen lassen (zweispaltiges Raster für die kleinen) und die Schalter nach
   oben holen oder den Statusblock einklappbar machen.
2. **`KioskPersonen` am Handy.** Die Navigationsspalte nimmt 40 % der Breite, das Video bekommt den
   Rest. Auf schmalen Bildschirmen die Navigation als Zeile über oder unter das Video legen.
3. **Klassische Listen am Handy.** In `Appliances` und `WindowContacts` liegt die Batterie-Anzeige
   über dem Zeitstempel, Namen brechen dreizeilig mit hängendem Einzug um. Unter `sm` ein
   zweizeiliges Zeilenlayout (Name / Zustand + Zeit).
4. **Viewport-Einheiten und Safe Areas.** `100vh` steht an 10 Stellen (`App.vue`,
   `EventsTimeline`, `EventMediaDialog`, `KioskMigrations`, `KioskAudioBar`); in mobilen Browsern
   ist das höher als der sichtbare Bereich, und auf `KioskContact` war die Audio-Leiste in
   Handy-Größe unten abgeschnitten. Auf `100dvh` mit `100vh` als Rückfall umstellen,
   `viewport-fit=cover` setzen und `env(safe-area-inset-*)` in die fixen Teile aufnehmen
   (Infoleiste, Audio-Leiste, Zahnrad, Zurück-Knopf).
5. **12 px horizontaler Überlauf** auf allen Grundriss-Seiten in Tablet- und Desktop-Größe
   (`scrollWidth` > Viewport). Das Element finden und beheben.
6. **Installierbar.** Es gibt kein Web-App-Manifest und kein `theme-color`; mit beidem öffnet die
   GUI auf Tablet und Handy vom Startbildschirm aus im Vollbild.
