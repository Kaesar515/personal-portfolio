import ActionIcon from '../layout/ActionIcon';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import RevealHeading from '../layout/RevealHeading';

const AboutPage = () => {
  const { t } = useTranslation();

  return (
    <div className="v2-page mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <header className="v2-page-heading mb-10 max-w-3xl">
        <RevealHeading as="h1" data-fabric-text className="text-4xl font-semibold tracking-tight text-white sm:text-5xl" text={t('v2.aboutPageTitle')} />
      </header>

      <div className="v2-about-layout grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <div className="v2-surface v2-about-intro max-w-2xl space-y-6 p-6 text-lg leading-relaxed sm:p-8">
          <p data-fabric-text className="text-xl leading-relaxed sm:text-2xl">{t('v2.aboutStory')}</p>
          <p data-fabric-text>{t('v2.aboutShort')}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-4 pt-2 text-base">
            <Link className="v2-text-link underline decoration-gray-500 underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" to="/projects">
              {t('v2.viewProjects')} <ActionIcon name="right" />
            </Link>
            <a className="v2-text-link underline decoration-gray-500 underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" href="https://www.linkedin.com/in/ali-ajib-5a5b5c/" target="_blank" rel="noopener noreferrer">
              <ActionIcon name="linkedin" /> {t('about.linkedinLink')}
            </a>
          </div>
        </div>

        <div className="v2-about-sections space-y-6">
          <section className="v2-surface v2-about-section p-6 sm:p-8" aria-labelledby="about-focus">
            <p className="mb-3 text-sm text-gray-400">{t('v2.focus')}</p>
            <h2 id="about-focus" className="mb-4 text-2xl font-medium text-white">{t('v2.focusTitle')}</h2>
            <p className="leading-relaxed text-gray-200">{t('v2.focusText')}</p>
          </section>

          <section className="v2-surface v2-about-section p-6 sm:p-8" aria-labelledby="about-background">
            <p className="mb-3 text-sm text-gray-400">{t('v2.background')}</p>
            <h2 id="about-background" className="mb-4 text-2xl font-medium text-white">{t('v2.backgroundTitle')}</h2>
            <div className="space-y-4 leading-relaxed text-gray-200">
              <p>{t('v2.backgroundText')}</p>
              <p>{t('v2.languagesText')}</p>
              <p>{t('v2.volunteeringText')}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
