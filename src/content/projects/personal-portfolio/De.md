## Eine eigene Website veröffentlichen

Mit diesem Portfolio fing meine Projektsammlung an. Ich wollte zeigen, woran ich arbeite, und selbst lernen, wie aus einer lokalen Website eine öffentlich erreichbare Seite wird. Beim Kontaktformular stellte sich eine konkrete Frage. Wie kann mir jemand über die Website eine E-Mail schicken, ohne dass die Zugangsdaten für den Versand im Browser landen?

## Was nach dem Absenden passiert

Der Browser nimmt die Nachricht entgegen. Auf dem Server prüfe ich die Eingaben und das CAPTCHA, bevor ich die Nachricht an den E-Mail-Dienst übergebe. Die Zugangsdaten bleiben auf dem Server. Damit die E-Mail etwa ein eingegebenes HTML-Tag als normalen Text anzeigt, maskiere ich Sonderzeichen vor dem Versand.

Was soll das Formular anzeigen, wenn der E-Mail-Dienst gar nicht antwortet? Ich habe die Wartezeit für diese Anfrage auf zehn Sekunden begrenzt. Danach zeigt das Formular eine Fehlermeldung an. Wer sich die Zeit nimmt, mir zu schreiben, soll erfahren, wenn ich den Versand nicht bestätigen kann.

## Wie ich den Versand ohne echte E-Mail teste

In einem Test simuliere ich einen E-Mail-Dienst, der keine Antwort schickt. Der Test prüft, ob der Server die Anfrage abbricht und den Fehler meldet, ohne interne Details an den Browser weiterzugeben. Ich lasse ihn sowohl für den lokalen Server als auch für die Funktion laufen, die ich auf der Website einsetze.

Ich halte fest, was schiefging und wie ich die Lösung geprüft habe. Wenn ich später mit einem KI-Assistenten am Code weiterarbeite, kann ich daran anknüpfen und vorgeschlagene Änderungen gleich testen. Ob die Zustellung klappt, kann ich erst nach der Veröffentlichung prüfen. Dafür muss ich über die Website eine echte Nachricht schicken und in meinem Postfach nachsehen.
