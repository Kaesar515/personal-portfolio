import { Link } from '../layout/SiteLink';
import RevealHeading from '../layout/RevealHeading';

const linkStyle = 'text-cyan-400 hover:text-cyan-300 underline';

export default function PrivacyPage() {
  return (
    <div lang="de" className="min-h-screen py-24 sm:py-32">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealHeading as="h1" data-fabric-text className="text-3xl sm:text-4xl md:text-5xl break-words font-bold text-white mb-8" text="Datenschutzerklärung" />
        <div className="bg-gray-900/50 backdrop-blur-3xl rounded-lg p-6 sm:p-8 border border-gray-800 text-gray-300 leading-relaxed space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Verantwortlicher</h2>
            <address className="not-italic">Ali Ajib<br />c/o Federsitz<br />Marcel Schütte<br />Graefenhainweg 7A<br />30519 Hannover<br />Deutschland</address>
            <p className="mt-3">E-Mail: <a className={linkStyle} href="mailto:contact@aliajib.com">contact@aliajib.com</a></p>
          </section>
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Bereitstellung der Website</h2>
            <p>Diese Website wird bei Vercel Inc. gehostet. Beim Aufruf werden technisch notwendige Verbindungs- und Zugriffsdaten verarbeitet, beispielsweise IP-Adresse, Zeitpunkt, aufgerufene Adresse und Browserinformationen. Dies dient der Auslieferung der Website, dem sicheren Betrieb und der Fehlerbehebung. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; das berechtigte Interesse liegt in der zuverlässigen und sicheren Bereitstellung dieses Portfolios.</p>
            <p className="mt-3">Für Betriebs- und Sicherheitsdaten des Hosting-Anbieters gelten dessen Aufbewahrungskriterien, insbesondere die Erforderlichkeit für den Betrieb, die Fehleranalyse, die Abwehr von Missbrauch und gesetzliche Pflichten. Die unten genannte Frist für erledigte Kontaktanfragen gilt nicht für Hosting-Protokolle. Informationen zur Verarbeitung durch Vercel und zu möglichen internationalen Übermittlungen finden Sie in der <a className={linkStyle} href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von Vercel</a>.</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. Kontaktaufnahme und E-Mail-Versand</h2>
            <p>Wenn Sie mich per E-Mail oder Kontaktformular kontaktieren, verarbeite ich Ihren Namen, Ihre E-Mail-Adresse, den Betreff und den Inhalt Ihrer Nachricht zur Bearbeitung und Beantwortung Ihrer Anfrage. Pflichtangaben im Formular sind für die Bearbeitung erforderlich. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO für die Kommunikation; bei einer Anfrage im Zusammenhang mit einem Vertrag oder vorvertraglichen Maßnahmen gilt Art. 6 Abs. 1 lit. b DSGVO.</p>
            <p className="mt-3">Das Kontaktformular versendet die Nachricht über den E-Mail-Dienst Resend (Plus Five Five, Inc.). Eingehende Nachrichten an die oben genannte Kontaktadresse werden über Porkbun LLC an mein persönliches Gmail-Postfach (Google) weitergeleitet. Resend, Porkbun und Google verarbeiten die zur Zustellung und Bearbeitung erforderlichen Nachrichten- und Verbindungsdaten. Informationen zur Weiterleitung finden Sie in der <a className={linkStyle} href="https://porkbun.com/legal/agreement/privacy_policy" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von Porkbun</a> und der <a className={linkStyle} href="https://policies.google.com/privacy?hl=de" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von Google</a>. Von mir aufbewahrte gewöhnliche Kontaktanfragen werden spätestens zwölf Monate nach Abschluss der Anfrage gelöscht. Gesetzliche Aufbewahrungspflichten und eine erforderliche Aufbewahrung zur Geltendmachung oder Abwehr von Ansprüchen bleiben vorbehalten. Für Sicherungskopien und Betriebsdaten der Dienstleister gelten gesonderte Aufbewahrungskriterien.</p>
            <p className="mt-3">Bei einer Kontaktaufnahme per E-Mail verarbeite ich auch etwaige von Ihnen mitgesendete Anhänge zur Bearbeitung Ihres Anliegens. Die Kontaktaufnahme ist freiwillig; ohne Kontaktangaben kann ich Ihnen nicht antworten. Postkorrespondenz an die oben genannte Zustelladresse wird über den Adressdienst Federsitz zugestellt. Dabei erhält der Dienst die für die Zustellung und Weiterleitung erforderlichen Angaben und Postsendungen.</p>
            <p className="mt-3">Resend verarbeitet die zur Zustellung erforderlichen Nachrichten- und Versanddaten. Die Speicherdauer bei diesem Dienst ist von der Aufbewahrung in meinem Postfach zu unterscheiden. Resend beschreibt für seine Standardtarife eine Aufbewahrung von E-Mail- und Logdaten für 30 Tage. Weitere Informationen: <a className={linkStyle} href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Datenschutzerklärung</a> und <a className={linkStyle} href="https://resend.com/security" target="_blank" rel="noopener noreferrer">Aufbewahrung und Sicherheit</a>.</p>
          </section>
          <section id="hcaptcha">
            <h2 className="text-2xl font-bold text-white mb-4">4. Freiwillige Aktivierung von hCaptcha</h2>
            <p>Sie können mir jederzeit direkt an <a className={linkStyle} href="mailto:contact@aliajib.com">contact@aliajib.com</a> schreiben. Dafür ist hCaptcha nicht nötig. Für den Versand über das Formular nutze ich hCaptcha von Intuition Machines, Inc. (USA), um automatisierte Anfragen abzuwehren. Erst wenn Sie „hCaptcha aktivieren“ wählen, stellt Ihr Browser eine Verbindung zum Anbieter her.</p>
            <p className="mt-3">Mit der Aktivierung willigen Sie in die Speicherung und das Auslesen von Informationen auf Ihrem Gerät (§ 25 Abs. 1 TDDDG) und die Verarbeitung personenbezogener Daten zur Spamabwehr (Art. 6 Abs. 1 lit. a DSGVO) ein. Dazu gehören insbesondere IP-Adresse, Browser- und Geräteinformationen sowie Interaktionen bei der Prüfung. Die Verarbeitung kann auch in den USA erfolgen. Beim Absenden prüft der Server den Bestätigungscode bei hCaptcha. Die Bearbeitung Ihrer Nachricht ist in Abschnitt 3 beschrieben.</p>
            <p className="mt-3">Der Dienst kann Cookies zur Bot-Erkennung einsetzen, etwa das Cloudflare-Cookie <code>__cf_bm</code>, das nach 30 Minuten Inaktivität abläuft. Die Speicherdauer von Protokolldaten hängt vom Zweck ab, etwa der Fehleranalyse oder Missbrauchsabwehr. Einzelheiten finden Sie bei <a className={linkStyle} href="https://www.hcaptcha.com/privacy" target="_blank" rel="noopener noreferrer">hCaptcha</a>, in den <a className={linkStyle} href="https://www.hcaptcha.com/gdpr" target="_blank" rel="noopener noreferrer">Angaben zur Datenverarbeitung</a> und bei <a className={linkStyle} href="https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/" target="_blank" rel="noopener noreferrer">Cloudflare</a>.</p>
            <p className="mt-3">Die Aktivierung gilt nur für den aktuellen Versuch. Sie können Ihre Einwilligung über „Einwilligung widerrufen“ mit Wirkung für die Zukunft zurücknehmen. Dabei wird hCaptcha entladen und der Prüfcode verworfen. Der Widerruf berührt nicht die Rechtmäßigkeit der Verarbeitung vor dem Widerruf. Bereits gesetzte Cookies des Anbieters kann ich nicht löschen. Sie können diese in Ihrem Browser entfernen.</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Spracheinstellung und externe Links</h2>
            <p>Die Sprache ergibt sich aus der aufgerufenen Adresse. Deutsche Seiten beginnen mit /de/. Impressum und Datenschutzerklärung haben jeweils eine gemeinsame Adresse und sind auf Deutsch verfasst. Die Navigation kann die Sprache der vorherigen Seite aus dem Browserverlauf übernehmen. Für die Sprachwahl verwendet diese Website weder Cookies noch Local Storage.</p>
            <p className="mt-3">LinkedIn, GitHub und Google Maps sind als externe Links eingebunden. Beim Anklicken verlassen Sie diese Website; für die Verarbeitung auf den Zielseiten gelten die Hinweise der jeweiligen Anbieter. Die Schnellkontakt-Seite enthält normale Links und keine eingebetteten sozialen Feeds.</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Empfänger und internationale Verarbeitung</h2>
            <p>Empfänger können Vercel, hCaptcha, Resend, Porkbun, Google und bei Postkorrespondenz der Adressdienst Federsitz sein. Sie erhalten die für ihre jeweilige Aufgabe erforderlichen Informationen. Eine Verarbeitung außerhalb der EU beziehungsweise des EWR, insbesondere in den USA, kann stattfinden. Die Anbieter erläutern ihre jeweils anwendbaren Übermittlungsmechanismen, etwa Angemessenheitsregelungen oder vertragliche Garantien, in ihren verlinkten Datenschutzinformationen. Informationen über die für Ihre Anfrage einschlägigen Schutzmaßnahmen können Sie über die oben genannte Kontaktadresse anfordern.</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">7. Ihre Rechte</h2>
            <p>Sie haben unter den gesetzlichen Voraussetzungen das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit. Einer Verarbeitung auf Grundlage berechtigter Interessen können Sie aus Gründen widersprechen, die sich aus Ihrer besonderen Situation ergeben. Eine gegebenenfalls erteilte Einwilligung können Sie mit Wirkung für die Zukunft widerrufen. Für entsprechende Anliegen erreichen Sie mich unter der oben genannten E-Mail-Adresse.</p>
            <p className="mt-3">Sie können sich bei einer Datenschutzaufsichtsbehörde beschweren, insbesondere an Ihrem gewöhnlichen Aufenthaltsort, Ihrem Arbeitsplatz oder dem Ort eines vermuteten Verstoßes. Informationen zur hessischen Aufsicht: <a className={linkStyle} href="https://datenschutz.hessen.de/" target="_blank" rel="noopener noreferrer">Der Hessische Beauftragte für Datenschutz und Informationsfreiheit</a>.</p>
          </section>
          <p className="text-sm text-gray-400">Stand: 6. Oktober 2026 · <Link className={linkStyle} to="/impressum">Impressum</Link></p>
        </div>
      </div>
    </div>
  );
}
