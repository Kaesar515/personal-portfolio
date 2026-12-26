## Was wäre, wenn eine Notiz schon reichen würde?

Ich wollte herausfinden, wie viel von der KI, die wir täglich nutzen, direkt auf den kleinen Geräten laufen kann, die wir ohnehin dabeihaben. Eine Notiz-App war für mich der passende Anfang. Wenn mir etwas einfällt, möchte ich es aufschreiben und das Handy wieder einstecken. Dafür jedes Mal einen Prompt zu formulieren, wäre mir zu umständlich.

Ich wollte Flutter lernen und eine Android-App entwickeln, die im Hintergrund Aufgaben, Termine und Routinen aus meinen Notizen herausliest. Die Verarbeitung darf warten, bis das Gerät bereit ist. Auf meine ursprüngliche Notiz möchte ich jederzeit zugreifen können.

## Was passiert, wenn das Handy wieder in der Tasche steckt

Die erste Antwort eines Sprachmodells war ein Etappenziel. Viel länger hat mich beschäftigt, wann das Modell arbeiten darf, welche Informationen es bekommt und wann die App eine Antwort verwerfen muss.

Über Dart, eine Schnittstelle in C++ und LiteRT-LM habe ich ein vortrainiertes Gemma-Modell in die Flutter-App eingebunden. Die Notizverarbeitung im Hintergrund und der Chat nutzen dieselbe lokale Laufzeitumgebung.

### Wenn das Handy zu heiß oder die Notiz zu lang wird

Meldet Android eine zu hohe Wärmebelastung, kann QtO eine Notiz in der Warteschlange lassen, bis das Gerät abgekühlt ist. Eine weitere Grenze ist das Kontextfenster. Es bestimmt, wie viele Informationen das Modell auf einmal verarbeiten kann. Ist die Eingabe zu lang, kann QtO es mit einer kürzeren Fassung erneut versuchen.

### Auch eine richtige Antwort kann zu spät kommen

Verschiebe ich während der Verarbeitung einen Termin von Freitag auf Montag, ist selbst eine fehlerfreie Antwort zum Freitag schon überholt. Deshalb prüft QtO vor dem Speichern, ob die Notiz noch denselben Stand hat wie beim Einlesen. Veraltete Ergebnisse verwirft die App. Der ursprüngliche Text bleibt erhalten.

## Vom ersten Versuch bis zu Google Play

Heute kann ich eine unfertige Notiz speichern und später in Ruhe entscheiden, welche Vorschläge ich übernehme. Auch der Chat läuft auf dem Smartphone. Sobald das Modell installiert ist, arbeiten beide Funktionen lokal.

Ich habe mit denselben Notizen unterschiedliche Prompts getestet. Dabei habe ich auf die Sprache, die Zuordnung der Termine und die Lesbarkeit der Antworten für die App geachtet. Im Oktober 2026 habe ich die App zusätzlich aus einer separaten Kopie des Quellcodes gebaut. Beide Android-Builds liefen erfolgreich durch. Pro Durchlauf bestanden 932 Flutter-Tests, zwei wurden übersprungen.

Für die Veröffentlichung musste ich auch abgebrochene Modell-Downloads berücksichtigen. Vor der Aktivierung prüft die App Dateigröße und Prüfsumme. Ob eine Antwort inhaltlich stimmt, ist schwieriger zu beurteilen. Bei einem Versuch ergänzte das Modell eine Endzeit, die ich nie angegeben hatte. Deshalb kann ich einen vorgeschlagenen Termin vor der Bestätigung noch ändern.
