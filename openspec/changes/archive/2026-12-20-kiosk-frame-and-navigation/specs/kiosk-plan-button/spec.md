## MODIFIED Requirements

### Requirement: Sunblocker reference configuration

Die Kiosk-Übersicht SHALL eine Sunblocker-Instanz ausliefern: `planId: 116`, Beschriftung "SUNBLOCKER" in Versalien, türkise Aktiv-Farben (`#004d40` für Rahmen und Avatar, `rgba(0, 18, 15, 0.9)` als Füllung) und `maxWidth: '280px'`. Sunblocker ist eine Sommerfunktion (senkt die richtigen Rollos zur richtigen Zeit gegen die Sonneneinstrahlung) und kein Alltagsschalter: Das Panel MUST im Abschnitt "Haus und Garten" stehen, hinter der letzten Navigationskachel und vor dem Einstellungs-Knopf, und MUST NOT im Abschnitt "Häufig" stehen.

Im aktiven Zustand MUST das Panel unter der Beschriftung folgende Hinweiszeile zeigen: `Nicht vergessen 'Terrassentüre auf' einzuschalten, falls Du auf die Terrasse gehst...`

#### Scenario: Sunblocker inaktiv
- **WHEN** Plan 116 nicht eingeschaltet ist
- **THEN** zeigt der Sunblocker-Knopf die blaue Standardfarbe der Schaltkacheln und keine Hinweiszeile

#### Scenario: Sunblocker aktiv
- **WHEN** Plan 116 eingeschaltet ist
- **THEN** zeigt der Sunblocker-Knopf türkisen Rahmen, türkisen Avatar, türkise Füllung und die Hinweiszeile

#### Scenario: Schalter-Reihe springt nicht
- **WHEN** Plan 116 ein- oder ausgeschaltet wird
- **THEN** bleibt die Höhe der Reihe "Haus und Garten" unverändert, weil der Platz der Hinweiszeile dauerhaft reserviert ist

#### Scenario: Beschriftung in Versalien
- **WHEN** die Kiosk-Übersicht gerendert wird
- **THEN** trägt der Knopf die Beschriftung "SUNBLOCKER" in Versalien, in beiden Zuständen

#### Scenario: Hinweis bleibt kompakt
- **WHEN** der aktive Sunblocker-Knopf auf dem Kiosk-Tablet (1024 × 600 px) gerendert wird
- **THEN** wird der Hinweistext vollständig unterhalb der Beschriftung angezeigt, ohne Abschneiden

#### Scenario: Sunblocker einschalten
- **WHEN** Plan 116 ausgeschaltet ist und der Benutzer den Sunblocker-Knopf antippt
- **THEN** wird Plan 116 getoggelt und der Knopf erscheint nach dem nächsten Poll-Tick türkis mit Hinweiszeile

#### Scenario: Sunblocker ausschalten
- **WHEN** Plan 116 eingeschaltet ist und der Benutzer den Sunblocker-Knopf antippt
- **THEN** wird Plan 116 getoggelt und der Knopf erscheint nach dem nächsten Poll-Tick wieder blau ohne Hinweiszeile

#### Scenario: Position in der Übersicht
- **WHEN** die Kiosk-Übersicht gerendert wird
- **THEN** steht der Sunblocker-Knopf in der Reihe "Haus und Garten" hinter der Kachel "Audio" und vor dem Einstellungs-Knopf

#### Scenario: Gleiche Farben wie URLAUB
- **WHEN** Plan 116 und Plan 102 beide eingeschaltet sind
- **THEN** zeigen der SUNBLOCKER- und der URLAUB-Knopf dieselben Rahmen-, Avatar- und Füllfarben
