import { Link } from '../layout/SiteLink';
import RevealHeading from '../layout/RevealHeading';

export default function ImpressumPage() {
  return (
    <div lang="de" className="min-h-screen py-24 sm:py-32">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealHeading as="h1" data-fabric-text className="text-4xl md:text-5xl font-bold text-white mb-8" text="Impressum" />
        <div className="bg-gray-900/50 backdrop-blur-3xl rounded-lg p-6 sm:p-8 border border-gray-800 text-gray-300 space-y-6">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Anbieter dieser Website</h2>
            <address className="not-italic leading-relaxed">
              Ali Ajib<br />
              c/o Federsitz<br />
              Marcel Schütte<br />
              Graefenhainweg 7A<br />
              30519 Hannover<br />
              Deutschland
            </address>
          </section>
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Kontakt</h2>
            <p>E-Mail: <a href="mailto:contact@aliajib.com" className="text-cyan-400 hover:text-cyan-300 underline">contact@aliajib.com</a></p>
            <p className="mt-2"><Link to="/contact" className="text-cyan-400 hover:text-cyan-300 underline">Kontaktformular</Link></p>
          </section>
          <p><Link to="/privacy" className="text-cyan-400 hover:text-cyan-300 underline">Datenschutzerklärung</Link></p>
        </div>
      </div>
    </div>
  );
}
