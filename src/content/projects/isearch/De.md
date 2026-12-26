## Den Termin weiß ich noch. Aber wo ist die Datei?

Selbst wenn ich den Dateinamen kannte, dauerte mir die Suche unter Windows oft zu lange. Mit iSearch wollte ich solche Dateien sofort finden. Und wenn mir weder der Name noch der Ordner einfiel, wollte ich beschreiben können, woran ich mich noch erinnerte.

Bei einer Terminbestätigung weiß ich vielleicht noch, von welcher Praxis sie kam und worum es ging. Welchen Namen der Scanner dem PDF gegeben hat, weiß ich selten. Mich interessierte, wie weit ich mit diesen wenigen Anhaltspunkten komme, wenn die Suche vollständig auf meinem Rechner läuft.

## Drei Wege zur Datei

Beim Entwurf der Windows-Anwendung bin ich von der Frage ausgegangen, was ich über eine Datei noch weiß. Je nach Anhaltspunkt arbeitet die Suche anders.

### Ein Teil des Dateinamens

Ein Windows-Dienst liest Dateiinformationen aus dem NTFS-Dateisystem und verfolgt Änderungen. Für die Namen habe ich einen eigenen Index angelegt. Dadurch kann iSearch schon Dateien finden, während es noch deren Inhalte verarbeitet. Oft genügen einzelne Wortteile, auch in anderer Reihenfolge oder mit einem kleinen Tippfehler.

### Wörter aus dem Dokument

Für die Suche nach bestimmten Wörtern nutze ich die Volltextsuche von SQLite. So lassen sich Textstellen nachschlagen, ohne jedes Dokument erneut zu öffnen.

### Eine Beschreibung des Dokuments oder Fotos

Bei einer freien Beschreibung wandelt ein lokales Modell die Anfrage und die vorbereiteten Inhalte in Zahlenfolgen um, sogenannte Embeddings. Über deren Ähnlichkeit finde ich etwa ein Foto von einer Katze auf einem Bett, selbst wenn es noch den Dateinamen der Kamera trägt.

Ich habe die Treffer nach Dateien gruppiert und eine Vorschau eingebaut. So kann ich direkt prüfen, ob eine Textstelle oder ein Foto passt. Über eine optionale MCP-Verbindung können auch KI-Assistenten auf den Index zugreifen. Ich wähle den Ordner aus und entscheide, ob ich Textauszüge freigebe. Ein Cloud-Assistent kann diese Informationen an seinen Anbieter übertragen.

## Wo die Suche schnell ist und wo sie noch danebenliegt

Im Vergleich mit der Windows-Suche fanden beide Systeme bei jeder der beiden Aufgaben in allen 30 Durchläufen die richtige Datei. Bei beiden Messungen lieferte iSearch das Ergebnis schneller.

### Die richtige Seite zu finden war schwieriger

Im Alltag mache ich mit Dateinamen, genauen Formulierungen, Fotos und kurzen Dokumenten die besten Erfahrungen. In einem langen PDF geht es oft an vielen Stellen um dasselbe Thema. Bei der Suche nach Bedeutung steht manchmal die richtige Datei ganz oben, die gesuchte Passage erscheint aber erst weiter unten.

Nachdem ich das Zusammenspiel von Text- und Bildtreffern geändert hatte, habe ich dieselben 27 Anfragen erneut ausgewertet. Bei 15 statt 12 Anfragen war die richtige Seite unter den ersten drei Treffern. Bei den übrigen 12 Anfragen fehlte sie unter den ersten drei Treffern. Ein zusätzliches Modell zur Sortierung erzielte in einem anderen Versuch insgesamt mehr Treffer. Es verdrängte aber auch einen zuvor richtigen Treffer und kostete Zeit. Deshalb blieb es vorerst ein Experiment.

Als Nächstes will ich genauer unterscheiden, welche Seiten gar nicht im Index gelandet sind und welche lediglich zu weit unten stehen. Nur im zweiten Fall hilft es, die Rangfolge zu ändern.
