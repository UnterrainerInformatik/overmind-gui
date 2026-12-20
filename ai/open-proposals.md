# Open proposals

Draft primers waiting to be turned into an OpenSpec change (`/opsx:propose`).

As soon as an item is turned into a change (a directory exists under
`openspec/changes/`), **delete its entry here** — do not tick it off, do not
keep it as a done marker. OpenSpec is the record from that point on; this file
stays short and only ever lists work that is still un-proposed.

## UI/UX-Durchsicht 2026-12-20: sieben offene Proposals

Ergebnis eines Durchgangs durch alle 18 Seiten im Headless-Chrome in Tablet- (1280x800), Handy-
(390x844) und Desktop-Größe (1920x1080), je Seite mit einem axe-core-Lauf, dazu eine Durchsicht des
Codes. Maßstab: WCAG 2.2 AA, die Touch-Vorgaben von Material 3 und Apple HIG und die üblichen
Dashboard-Heuristiken. Jeder der Punkte unten ist ein OpenSpec-Change; die Unterpunkte sind
sein Umfang und können beim Anlegen des Change gekürzt werden. Proposal A (Kiosk-Rahmen und
Navigation) ist der Change `kiosk-frame-and-navigation`; Verweise auf „A.n“ unten meinen ihn.
Empfohlene Reihenfolge der übrigen: H (klein, unabhängig), G, F, C, B, D, E. Die Entscheidungen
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
  Rollos Elternschlafzimmer auf Nickerchen und zurück. Die Schaltkacheln der Übersicht bleiben;
  F betrifft die Planseiten und Nebenfunktionen, nicht diese Kacheln.
- **Die PV-Übersicht (`KioskPowerPanel`) behält alle Werte.** Sie zeigt auf einen Blick sehr viel:
  Ladestand der Batterie, Bezug aus dem Netz, PV-Leistung und die großen Verbraucher. Kein Proposal
  vereinfacht sie, verkleinert sie oder nimmt ihr Werte. Umgebaut wird nur die Richtungsanzeige von
  Netz und Batterie (Proposal H).
- **Gesamtkarte:** liegt vor, Generator und Bilder in
  `/mnt/data/nextcloud/projects/grundstuecksplan/` (siehe G.12).
- **Mock:** `ai/mocks/kiosk-mock.html`, ein antippbarer Prototyp in 1024x600 (siehe G.13). Er ist
  die Vorlage für G, F und H; Geräte im Garten, Klimawerte und Audio-Zonen darin sind Beispiele.

### B. Handy und kleine Bildschirme

1. **Grundrisse am Handy.** Bei 390 px liegen alle drei Geschoße nebeneinander, jedes etwa 120 px
   breit; Symbole und Wertkarten überlappen und sind weder lesbar noch treffbar. Gelöst durch G
   (am Handy ein Geschoß je Unterkarte).
2. **Übersicht am Handy.** Die Status-Panels behalten ihre festen Breiten und lassen die halbe
   Breite leer; die Seite ist 888 px höher als der Bildschirm, bevor der erste Schalter kommt.
   Panels die Breite füllen lassen (zweispaltiges Raster für die kleinen) und die Schalter nach
   oben holen oder den Statusblock einklappbar machen.
3. **`KioskPersonen` am Handy.** Die Navigationsspalte nimmt 40 % der Breite, das Video bekommt den
   Rest. Auf schmalen Bildschirmen die Navigation als Zeile über oder unter das Video legen.
4. **Klassische Listen am Handy.** In `Appliances` und `WindowContacts` liegt die Batterie-Anzeige
   über dem Zeitstempel, Namen brechen dreizeilig mit hängendem Einzug um. Unter `sm` ein
   zweizeiliges Zeilenlayout (Name / Zustand + Zeit).
5. **Viewport-Einheiten und Safe Areas.** `100vh` steht an 10 Stellen (`App.vue`,
   `EventsTimeline`, `EventMediaDialog`, `KioskMigrations`, `KioskAudioBar`); in mobilen Browsern
   ist das höher als der sichtbare Bereich, und auf `KioskContact` war die Audio-Leiste in
   Handy-Größe unten abgeschnitten. Auf `100dvh` mit `100vh` als Rückfall umstellen,
   `viewport-fit=cover` setzen und `env(safe-area-inset-*)` in die fixen Teile aufnehmen
   (Infoleiste, Audio-Leiste, Zahnrad, Zurück-Knopf).
6. **12 px horizontaler Überlauf** auf allen Grundriss-Seiten in Tablet- und Desktop-Größe
   (`scrollWidth` > Viewport). Das Element finden und beheben.
7. **Installierbar.** Es gibt kein Web-App-Manifest und kein `theme-color`; mit beidem öffnet die
   GUI auf Tablet und Handy vom Startbildschirm aus im Vollbild.

### C. Barrierefreiheit und Touch-Grundlagen (WCAG 2.2 AA)

1. **Touch-Ziele.** Icon-Knöpfe sind 36x36 (Aktionen in `KioskCameras`, Löschen direkt neben
   Bearbeiten), 28x28 (Zahnrad, Knöpfe in Zeilen) und 20x20 (Wiederholen in `KioskMigrations`); die
   Event-Filter sind 40 px hoch. WCAG 2.5.8 verlangt 24 px, die Plattform-Richtlinien 44-48 px.
   44 px als Hausminimum festlegen, mit mindestens 8 px Abstand zwischen einer zerstörenden und
   einer harmlosen Aktion.
2. **Zugängliche Namen.** 99 reine Icon-`v-btn` stehen 36 `aria-label` im Code gegenüber; axe
   meldet unbenannte Knöpfe auf jeder klassischen Seite (64 auf Plans, 17 auf WindowContacts),
   unbenannte Links, Schieberegler (`AudioSeekSlider`, Lautstärke), Fortschrittsbalken (17 auf der
   Übersicht), die zwei `datetime-local`-Felder des Event-Filters und den Music-Assistant-iframe
   (kein `title`).
3. **Kontrast.** axe zählt 264 Verstöße auf Appliances, 32 auf WindowContacts, 14 auf KioskCameras,
   5 auf der Übersicht. Typisch: graue Beschriftung auf der dunkelblauen `off`-Kachel (3,7:1),
   dunkelgrünes „Zuletzt erreichbar“ auf Dunkelgrau, umrandete Chips, die wie deaktiviert
   aussehen, dunkelrotes Löschen-Symbol. Text auf 4,5:1 heben, Symbole und Ränder auf 3:1.
4. **Schriftgröße.** 9-11 px Text steht auf den Grundrissen (bis zu 38 Beschriftungen auf
   `KioskContact`), in den Zeitstempeln der klassischen Listen und bei den IDs auf Plans. 12 px als
   Untergrenze, 14 px für alles, was am Wand-Tablet auf Armlänge lesbar sein muss.
5. **Tastaturfokus.** `.noFocus` entfernt die Fokusmarkierung der Kiosk-Kacheln, eine
   `:focus-visible`-Regel gibt es nirgends. Kiosk läuft auch am PC: einen sichtbaren Fokusring
   einführen.
6. **Zustand nicht nur über Farbe.** Ein/Aus ist Gelb gegen Blau, die Raumflächen im Klimaplan sind
   grün/türkis/orange ohne Legende, und Rot steht sowohl für einen Alarm als auch für das normale
   Strom-Symbol auf `KioskContact`. Form, Symbol oder Text dazunehmen und Rot den Alarmen
   vorbehalten.
7. **Tooltips tragen Bedeutung.** Viele Icon-Knöpfe werden nur durch einen Hover-Tooltip erklärt
   (17 davon über `v-html`), der bei Touch nie erscheint. Der Name gehört an das Bedienelement
   (siehe 2); `v-html` durch reinen Text ersetzen.
8. **`lang` und Überschriften.** `<html lang="en">` bleibt `en`, obwohl die GUI deutsch läuft; aus
   der i18n-Locale setzen. Keine Seite hat eine `h1`; der gemeinsame Seitenkopf aus A.2/A.3 löst
   das.
9. **Reduzierte Bewegung.** Die Puls-Animationen und die Laufschrift der Infoleiste beachten
   `prefers-reduced-motion`; die übrigen Animationen und Übergänge (Flip-Card, gestreifte
   Leistungsbalken) prüfen.

### D. Design-Tokens und einheitliches Erscheinungsbild

1. **Farb-Tokens.** 259 Farbliterale mit 108 verschiedenen Hex-Werten in den Komponenten, insgesamt
   12 CSS-Variablen. Einen semantischen Satz festlegen (Flächenstufen, Textstufen, ein, aus,
   ok/Warnung/Fehler/Info, offline) als CSS-Variablen aus dem Vuetify-Theme und die Literale
   schrittweise ersetzen.
2. **Schriftskala.** Etwa 15 verschiedene `font-size`-Werte zwischen 9 und 28 px, je Komponente
   gesetzt. Auf eine Skala mit 5-6 Stufen verringern (Untergrenze siehe C.4).
3. **Abstände, Radien, Schatten.** Kiosk-Kacheln, klassische Zeilen, Chips und Dialoge haben je
   eigene Radien und Innenabstände; einen Satz wählen. 103 `!important` und 74 Inline-`style=""`
   zeigen, wo die Komponenten gegen Vuetify arbeiten; das meiste verschwindet mit den Tokens.
4. **z-index-Skala.** Die Werte 2, 5, 10, 20, 25, 30, 1000, 2000 und 2001 sind über die Dateien
   verstreut. Die Ebenen (Inhalt, fixe Teile, Leiste, Dialog, Alarm) an einer Stelle benennen.
5. **Theme-Farben.** `off: #000065` ist auf dem fast schwarzen Hintergrund kaum als Kachel zu
   erkennen; `primary`/`secondary` sind zwei Grautöne. Die dunkle Palette gemeinsam mit C.3
   überarbeiten. Entscheiden, ob das helle Theme unterstützt wird; wenn nicht, den Schalter
   entfernen.
6. **Begriffe und Sprache.** `page.kiosk.toggleDetails` ist zwischen den Dateien vertauscht (de-AT
   sagt „Show details“, en-US sagt „Details anzeigen“), der deutsche Kiosk zeigt also Englisch.
   41 weitere Texte sind in beiden Dateien gleich; „Events“, „Nodes“ und „Archiv“ stehen in der
   deutschen GUI nebeneinander. Den Tausch beheben, die 41 durchgehen und je Sache einen Begriff
   festlegen.
7. **Datum und Zahlen.** Die Filter von Events und Archiv nutzen das `datetime-local`-Feld des
   Browsers, das auf einem englisch eingestellten Gerät `mm/dd/yyyy, hh:mm AM` zeigt, neben
   `20.12.2026` überall sonst. Durchgehend ein Format (und einen Picker) nach Locale verwenden;
   ebenso bei Dezimalkomma und -punkt (`23,8 °C` und `23.75 °C` stehen beide auf `KioskContact`).

### E. Rückmeldung, Zustände und die klassischen Verwaltungsseiten

1. **Laden.** `ModalLoading` sperrt die ganze App; Listen und Kacheln erscheinen sonst leer und
   füllen sich später. Skelett- oder Platzhalter-Kacheln an Ort und Stelle verwenden und die Seite
   bedienbar lassen.
2. **Fehler und leere Zustände.** „Ereignisse konnten nicht geladen werden“ nennt keinen Grund und
   hat keinen Knopf zum Wiederholen; leere Listen zeigen nichts. Jeder Liste die drei Zustände
   geben: leer / Fehler mit Wiederholen / veraltet („Stand 08:50“ wie beim Wetter-Panel).
3. **Geräteliste.** 193 Zeilen, rund 10 000 px Scrollweg, keine Suche, kein Filter, keine
   Gruppierung. Suchfeld, Filter nach Typ und Zustand (offline, Batterie schwach) und Gruppierung
   nach Raum oder Typ ergänzen; eine virtuelle Liste erwägen.
4. **Pläne-Liste.** Zeigt rohe Prioritäten (`999999`, `2000000`) und rohe Cron-Ausdrücke
   (`0 11 * * *`), IDs in 9 px. Die Priorität als Rang oder Bezeichnung zeigen, den Cron als Satz
   („täglich 11:00“), und auch hier eine Suche ergänzen.
5. **System-Seite.** Ein Knopf auf einer leeren Seite. Entweder mit Migrationen und Kameras in eine
   Einstellungs-/Admin-Seite zusammenlegen (siehe A.5) oder ergänzen, was dorthin gehört (Version,
   Server-Zustand, Verbindungszustand, Sprache).
6. **Veraltetes als gut dargestellt.** `KioskCameras` schreibt „Zuletzt erreichbar (04.09.2026)“ in
   Grün bei Kameras mit „aktiv“. Farbe und Wortlaut sollen dem Alter des Werts folgen.
7. **Zerstörende Aktionen.** Löschen von den Alltagsaktionen der Zeile trennen (Überlaufmenü oder
   klarer Abstand, siehe C.1) und im Snackbar ein Rückgängig anbieten, wo das Backend es erlaubt.

### F. Kiosk-Seiten an die Audio-Bedienung angleichen

Vom Benutzer entschieden (2026-12-20): Die Leute kommen mit der Audio-Bedienung gut zurecht. Sie
ist das Vorbild; die älteren Kiosk-Seiten gleichen sich ihr an, nicht umgekehrt. Die ältere
Bedienung: je Thema eine Seite, erreichbar über eine Kachel der Übersicht und verlassen über die
„zurück“-Kachel; große umrandete Kacheln; ein Tippen wirkt sofort; Gelb heißt ein, Blau heißt aus.
Die Audio-Bedienung: eine feste Leiste, Popups über der offenen Seite, ein Plan mit beschrifteter
Werkzeugleiste, Listen und Karten, Schließen mit X.

1. **Ein Plan mit Werkzeugleiste statt fünf Seiten.** Licht, Steckdosen, Fenster/Klima, Melder und
   Präsenz sind heute fünf Seiten mit demselben Grundriss; der Wechsel kostet „zurück“ + Kachel.
   Wie im Audio-Plan (`AudioPlanDialog`, `AudioPlanMap`) eine beschriftete Werkzeugleiste über
   einem Plan, das Werkzeug wählt die Ebene. Ein Tippen. Das zuletzt gewählte Werkzeug je Gerät
   merken. Vom Benutzer am 2026-12-20 entschieden: Audio wird ein Werkzeug desselben Plans und
   gilt für das ganze Grundstück (Überblick, Haus, alle Gärten); die Werkzeugleiste schaltet dabei
   auf die sieben Audio-Werkzeuge um, ein Pfeil führt zurück zum vorigen Werkzeug. Das eigene
   Popup entfällt. Die Stream-Karten werden zu einer Zeile unter der Karte; Tippen wählt das Ziel
   der Audio-Leiste. Das Ziel links in der Audio-Leiste öffnet den Plan im Werkzeug Audio.
   Audio-Zonen außerhalb des Hauses kommen erst später dazu (geplant: Hütte, Pool, Pergola im
   Pool-Garten; die Terrasse gehört zum Haus); bis dahin zeigen die Gärten im Werkzeug Audio nichts.
2. **Popup über der Seite statt Seitenwechsel.** Nebenfunktionen (Kamera-Verwaltung, Migrationen,
   Personen-Verwaltung, „Show details“) als Popup mit X über der Seite öffnen, wie Warteschlange,
   Radio und Hörbücher. Damit entfallen dort „zurück“-Kachel und die Punkte A.2 bis A.4; A gilt
   dann nur noch für die Seiten, die Seiten bleiben.
3. **Gemeinsame Bausteine aus den Audio-Teilen.** Werkzeugknopf (Symbol + Beschriftung),
   Listenzeile (`AudioListRow`), Kachel mit Bild (`AudioCoverTile`), Karte mit Farbstreifen
   (`AudioStreamCard`) und Dialogkopf mit X zu allgemeinen Kiosk-Bausteinen machen und auf den
   älteren Seiten statt `KioskLinkPanel` und den Einzellösungen verwenden.
4. **Eine Farbbedeutung im Plan.** Im Audio-Plan heißt Blau „gehört zur Hauptgruppe“ und Gelb
   „Stream von Zimmer Stefan“; auf den Plänen für Licht und Steckdosen heißt Blau aus und Gelb ein.
   Sobald beides Werkzeuge eines Plans sind (Punkt 1), eine gemeinsame Regel festlegen, zusammen
   mit D.1.
5. **Was an den Audio-Teilen selbst bleibt.** Die Transportknöpfe der Stream-Karten sind 28x28 px
   (12 davon im Audio-Plan), die Werkzeugknöpfe am Handy 40x48 ohne Beschriftung (Maße aus C.1).
   Am Handy laufen die Stream-Karten als eine Zeile rechts aus dem Bild, ohne Hinweis auf weitere
   Karten.
6. **Die Music-Assistant-Seite entfällt (vom Benutzer bestätigt).** `KioskAudio` (der iframe), die Route `kioskAudio` und
   die Kachel „Audio“ der Übersicht entfernen; Der
   Playlist-Editor bleibt über die Warteschlange erreichbar. Damit läuft die Audio-Leiste auf
   jeder Kiosk-Seite.

### G. Lageplan mit Regionen und Minimap

Vom Benutzer gewünscht und am 2026-12-20 in allen Punkten entschieden. Zum Haus kommen der Garten
rund ums Haus und der Pool-Garten dazu (rechts vom Hausgrundstück, nach oben versetzt). Auf einen
Bildschirm passt das nicht mehr in bedienbarer Größe.

1. **Jedes Element einmal gesetzt.** Alle Elemente (Symbole, Flächen, Wertkarten,
   Präsenz-Kalibrierung) bekommen ihre Position einmal. Im Haus bleiben das die Bildpixel von
   `plan.png` (`iconPos` „x,y[,Anker]“, `coords` der Flächen); alle bestehenden Positionen bleiben
   gültig. Im Garten sind es die Bildpixel der Gesamtkarte (1276x1037).
2. **Unterkarten sind Ausschnitte mit anderem Maßstab.** Eine Unterkarte ist ein Rechteck der
   Gesamtkarte; die Position eines Elements auf ihr wird umgerechnet (Versatz + Maßstab), nie eigens
   gesetzt. Hauspositionen werden je Geschoß von `plan.png` auf die Gesamtkarte umgerechnet, über
   ein Rechteckpaar je Geschoß (Punkt 12). Die Umrechnung als reine Funktion mit Unit-Tests, wie
   `utils/planPosition.ts`.
3. **Vier Regionen, als Daten, nicht im Code:** Haus (die drei Geschoße nebeneinander, das heutige
   `plan.png`), Garten oben, Garten unten, Pool-Garten. Der Garten ums Haus hat zwei Ausschnitte im
   Querformat, weil das Grundstück hochkant ist. Rechtecke in der Gesamtkarte (x, y, Breite, Höhe):
   Garten oben 0,260,551,360; Garten unten 0,600,551,437; Pool-Garten 551,0,725,475. Sie
   überlappen sich um 20 px; ein Element gehört zur ersten Region, in der es liegt.
4. **Überblick = die Gesamtkarte.** Beide Grundstücke maßstäblich, das Erdgeschoß an seinem Platz,
   Keller und 1. Stock als Einsätze unten rechts. Am Tablet 536x436, daneben die Liste der vier
   Regionen mit Zustand. Im Überblick wird nicht gesteuert: jedes Element ist ein Punkt in der
   Farbe seines Zustands. Tippen auf einen Garten öffnet dessen Ausschnitt, Tippen auf ein Geschoß
   das Haus. Ein Alarm lässt das betroffene Geschoß bzw. die Region langsam pulsieren (1 Hz), bei
   `prefers-reduced-motion` steht ein fester roter Rahmen.
5. **Mini-Minimap als Zurück-Knopf.** In jeder Region steht die Karte klein (60x48) links in der
   Werkzeugleiste, die aktuelle Region markiert. Tippen auf eine andere Region wechselt direkt,
   Tippen auf die aktuelle führt zum Überblick. Dafür gibt es eine eigene Fassung der Karte ohne
   Schrift und mit kräftigen Linien (Punkt 12). Ein Alarm pulsiert auch hier.
6. **Letzte Region merken.** Je Gerät in der zuletzt benutzten Region starten, sonst im Haus.
7. **Geschoße: am Tablet und PC nebeneinander, am Handy getrennt.** Die Region „Haus“ zeigt am
   Tablet und PC alle drei Geschoße nebeneinander wie heute, damit kein Tippen dazukommt. Am Handy
   (Notfallbedienung) zerfällt sie in drei Unterkarten, eine je Geschoß. Die Grenze über die Breite
   festlegen, nicht über die Geräteerkennung.
8. **Für alle Werkzeuge.** In `Floorplan.vue` einmal bauen, sodass Licht, Steckdosen,
   Fenster/Klima, Melder, Präsenz und Audio (`AudioPlanMap`, `audioPlanGeometry.ts`, siehe F.1) es
   gleich bekommen. Ein kurzer Zoom-Übergang beim Wechsel, bei `prefers-reduced-motion` ohne.
9. **Das Haus im Garten-Ausschnitt ist nur Anzeige.** Seine Elemente erscheinen als kleine Punkte
   (Audio: kleine Flächen), ein Rahmen „Haus öffnen“ liegt darüber, ein Tippen öffnet das Haus.
10. **Geräteliste neben dem Garten-Ausschnitt.** Rechts vom Ausschnitt stehen die Elemente der
    Region als Kacheln (Name, Zustand); Tippen schaltet wie auf der Karte. So im Mock, vom Benutzer
    nicht eigens bestätigt.
11. **„Region aus“.** Im Werkzeug Licht steht rechts in der Leiste „<Region> aus (n)“ und schaltet
    alle Lichter der Region aus. „Alle Lichter aus“ fürs ganze Haus braucht es nicht („Alle weg“
    macht das); „alle aus, außer hier“ wird nicht gebaut.
12. **Karten.** Generator `/mnt/data/nextcloud/projects/grundstuecksplan/generate.py` (Maße in
    Metern), Bilder in `out/`: `detailplan-fire-tablet.png` und `@2x` (1276x1037, die Gesamtkarte)
    und `minimap.png` und `@2x` (320 px breit, dieselbe Karte ohne Schrift, Linien 6-fach,
    Geschoße als Flächen). Rechtecke der Haus-Außenkante je Geschoß (x, y, Breite, Höhe), links in
    `plan.png` (gemessen), rechts in der Gesamtkarte (aus dem Generator gerechnet): Keller
    0,41,426,375 → 600.6,647.7,300.0,263.6; Erdgeschoß 458,1,392,345 → 71.7,401.4,234.8,201.4;
    1. Stock 852,45,424,375 → 945.1,647.7,304.6,268.4. Das Erdgeschoß ist in `plan.png` um etwa
    3 % anders verzerrt als im Scan; im Überblick sind das höchstens 3 px.
13. **Mock.** `ai/mocks/kiosk-mock.html`: Festgelegtes und nächste Schritte oben, dann ein
    Prototyp, je fünf Karten für Licht, Fenster/Klima und Audio, der Alarm, die Startseite mit der
    PV-Übersicht. Prüfen: Headless-Chrome mit `--allow-file-access-from-files`; `?test` tippt den
    Prototyp durch und schreibt das Ergebnis in den Seitentitel.

### H. PV-Übersicht: Richtung von Netz und Batterie

Vom Benutzer am 2026-12-20 entschieden. Heute (`KioskPowerPanel`, Daten in `KioskOverview.vue`)
teilen sich Kacheln mit `isNegativeEnabled` in zwei Hälften mit der Null in der Mitte: Netzbezug
wächst nach rechts (orange bis rot), Einspeisung nach links (grün); bei der Batterie ist der
positive Wert grün nach rechts, der negative gelb nach links.

1. **Ein Balken über die ganze Kachelbreite.** Einspeisung und Ladung: grün, wächst von links nach
   rechts. Netzbezug und Entladung: orange, wächst von rechts nach links.
2. **Vorzeichen prüfen.** Vor dem Umbau am lebenden System feststellen, welches Vorzeichen
   `batteryPower` (Appliance 177) beim Laden hat und welches die Summe von Appliance 145 beim
   Bezug; das war ohne Login nicht prüfbar.
3. **Alles andere bleibt:** Werte, Symbole, Maxima, Ladestand-Striche, Detailansicht auf der
   Rückseite, die übrigen Kacheln.
