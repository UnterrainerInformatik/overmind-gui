## MODIFIED Requirements

### Requirement: Sunblocker reference configuration

Die Kiosk-Übersicht SHALL eine Sunblocker-Instanz ausliefern: `planId: 116`, Beschriftung "SUNBLOCKER" in Versalien, türkise Aktiv-Farben (`#004d40` für Rahmen und Avatar, `rgba(0, 18, 15, 0.9)` als Füllung), ohne eigene Maximalbreite. Sunblocker ist ein Schalter und steht bei den Schaltern: Das Panel MUST im Abschnitt "Häufig" stehen, als letzte Kachel direkt hinter "Terrassentüre auf", zwei von zwölf Spalten breit und so hoch wie die anderen Schaltkacheln (siehe `kiosk-overview-tiles`), und MUST NOT im Abschnitt "Haus und Garten" stehen.

Im aktiven Zustand MUST das Panel unter der Beschriftung folgende Hinweiszeile zeigen: `„Terrassentüre auf“ nicht vergessen`

#### Scenario: Sunblocker inaktiv
- **WHEN** Plan 116 nicht eingeschaltet ist
- **THEN** zeigt der Sunblocker-Knopf die blaue Standardfarbe der Schaltkacheln und keine Hinweiszeile

#### Scenario: Sunblocker aktiv
- **WHEN** Plan 116 eingeschaltet ist
- **THEN** zeigt der Sunblocker-Knopf türkisen Rahmen, türkisen Avatar, türkise Füllung und die Hinweiszeile

#### Scenario: Schalter-Reihe springt nicht
- **WHEN** Plan 116 ein- oder ausgeschaltet wird
- **THEN** bleiben die Höhe der Kachel und die Lage ihrer Beschriftung unverändert, weil der Platz der Hinweiszeile dauerhaft reserviert ist

#### Scenario: Beschriftung in Versalien
- **WHEN** die Kiosk-Übersicht gerendert wird
- **THEN** trägt der Knopf die Beschriftung "SUNBLOCKER" in Versalien, in beiden Zuständen

#### Scenario: Hinweis bleibt kompakt
- **WHEN** der aktive Sunblocker-Knopf auf dem Kiosk-Tablet (1024 × 600 px) gerendert wird
- **THEN** wird der Hinweistext vollständig unterhalb der Beschriftung angezeigt, auf höchstens zwei Zeilen, ohne Abschneiden, und die Kachel ist so hoch wie die Kachel "Terrassentüre auf"

#### Scenario: Sunblocker einschalten
- **WHEN** Plan 116 ausgeschaltet ist und der Benutzer den Sunblocker-Knopf antippt
- **THEN** wird Plan 116 getoggelt und der Knopf erscheint nach dem nächsten Poll-Tick türkis mit Hinweiszeile

#### Scenario: Sunblocker ausschalten
- **WHEN** Plan 116 eingeschaltet ist und der Benutzer den Sunblocker-Knopf antippt
- **THEN** wird Plan 116 getoggelt und der Knopf erscheint nach dem nächsten Poll-Tick wieder blau ohne Hinweiszeile

#### Scenario: Position in der Übersicht
- **WHEN** die Kiosk-Übersicht gerendert wird
- **THEN** steht der Sunblocker-Knopf im Abschnitt "Häufig" direkt hinter der Kachel "Terrassentüre auf", und die Reihe "Haus und Garten" enthält ihn nicht

#### Scenario: Gleiche Farben wie URLAUB
- **WHEN** Plan 116 und Plan 102 beide eingeschaltet sind
- **THEN** zeigen der SUNBLOCKER- und der URLAUB-Knopf dieselben Rahmen-, Avatar- und Füllfarben
