## Fünf Personen, eine laufende Simulation

In unserem Java-Kurs an der Uni haben wir zu fünft rund drei Monate lang eine Anwendung für Eclipse SUMO entwickelt. Wir wollten in den laufenden Verkehr eingreifen und die Folgen sowohl auf der Karte als auch in der Statistik sehen.

Mich interessierte, wie eine Java-Oberfläche bedienbar bleibt, während ein zweites Programm laufend neue Fahrzeugpositionen berechnet. Beim Zusammenführen unserer Arbeit zeigte sich, wie eng die einzelnen Teile zusammenhingen. Ein einziges zusätzliches Auto konnte die Simulation, die Karte und die Zahlen auf dem Bildschirm verändern.

## Wie Karte und Statistik denselben Stand zeigen

Ich habe an der Java-Anbindung gearbeitet, die die Verbindung zu SUMO aufbaut, die Simulation schrittweise voranbringt und die Verbindung wieder schließt. Für den Hintergrundthread, in dem diese Schritte ablaufen, war ich verantwortlich. So konnte JavaFX Eingaben verarbeiten und die Karte zeichnen, während SUMO weiterrechnete.

### Eine Momentaufnahme pro Schritt

Liest die Oberfläche Fahrzeugpositionen und Durchschnittsgeschwindigkeit getrennt aus, kann die Simulation dazwischen schon einen Schritt weiter sein. Die Anzeige wirkt dann plausibel, obwohl Karte und Zahlen unterschiedliche Zeitpunkte beschreiben.

Wir haben Fahrzeugpositionen, Ampelzustände und statistische Werte in einem Java-Record namens SimSnapshot zusammengefasst. Bei jedem Schritt entsteht eine neue Momentaufnahme. Sobald JavaFX das nächste Bild zeichnet, greift es auf die jüngste davon zu.

### Die einzelnen Teile zusammenführen

Als unser fünftes Teammitglied dazukam, habe ich dessen Code in die bestehende Anwendung integriert. Dabei wechselte ich häufig zwischen Simulationslogik und Oberfläche. Um Leistungsprobleme einzugrenzen, habe ich den Weg einer Aktualisierung vom SUMO-Befehl bis zum fertigen Bild verfolgt.

## Was wir gemeinsam zeigen konnten

Wir konnten Fahrzeuge hinzufügen, Ampeln schalten, Belastungstests durchführen und die Entwicklung der Statistik live verfolgen. Am Ende eines Durchlaufs ließ sich ein CSV-Protokoll für die spätere Auswertung speichern. Für das Projekt haben wir als Team eine gute Note bekommen.

Für spätere Projekte habe ich mir mitgenommen, früh zu klären, was zu einer vollständigen Aktualisierung gehört. Die gemeinsame Momentaufnahme half uns, das Zusammenspiel der gesamten Anwendung zu verstehen, auch wenn wir an verschiedenen Teilen arbeiteten.
