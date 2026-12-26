import ActionIcon from '../layout/ActionIcon';
import { useLayoutEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import RevealHeading from '../layout/RevealHeading';
import { useTranslation } from 'react-i18next';
import profilePhoto from '../../assets/images/profile/portrait-cutout.webp';
import { FeaturedWork } from '../projects/ProjectsPage';
import { WritingTeaser } from '../writing/WritingPage';
import ScrollCue from './ScrollCue';

export default function HomePage() {
  const { t } = useTranslation();
  const [pyramid, setPyramid] = useState(false);

  useLayoutEffect(() => {
    const viewport = window.matchMedia('(max-width: 600px) and (min-height: 600px) and (orientation: portrait)');
    const sync = () => setPyramid(viewport.matches);
    sync();
    viewport.addEventListener('change', sync);
    return () => viewport.removeEventListener('change', sync);
  }, []);

  const aboutAction = <Link className="v2-button" to="/about">{t('v2.aboutMe')}</Link>;

  return (
    <>
      <section id="home" className="v2-hero" aria-labelledby="hero-name">
        <div className="v2-hero-copy">
          <div data-fabric-text>
            <p className="v2-eyebrow">{t('v2.location', { defaultValue: 'Computer science · Frankfurt' })}</p>
            <RevealHeading as="h1" id="hero-name" text="Ali Ajib." accentSuffix="." appearOnLoad />
          </div>
          <div className="v2-portrait">
            <img src={profilePhoto} alt={t('altTexts.aliAjib')} fetchpriority="high" />
          </div>
          <div className="v2-hero-details" data-pyramid={pyramid ? '' : undefined}>
            <p className="v2-hero-intro" data-fabric-text>{t('v2.role')}</p>
            <div className="v2-hero-actions">
              {!pyramid && aboutAction}
              <a className="v2-button v2-button-primary" href="#projects">{t('v2.heroProjects')}</a>
              {pyramid && aboutAction}
              <Link className="v2-button" to="/contact">{t('v2.heroContact')}</Link>
            </div>
          </div>
        </div>
        <ScrollCue />
      </section>
      <div className="v2-home-sections">
        <FeaturedWork />
        <section id="about" className="v2-home-section">
          <RevealHeading data-fabric-text text={t('v2.aboutTitle')} />
          <div className="v2-surface v2-teaser">
            <p>{t('v2.aboutShort')}</p>
            <Link className="v2-text-link" to="/about">{t('v2.moreAbout')} <ActionIcon name="right" /></Link>
          </div>
        </section>
        <section id="writing" className="v2-home-section">
          <RevealHeading data-fabric-text text={t('v2.writing')} />
          <WritingTeaser />
        </section>
        <section id="contact" className="v2-home-section">
          <RevealHeading data-fabric-text text={t('v2.contactTitle')} />
          <div className="v2-surface v2-teaser">
            <p>{t('v2.contactIntro')}</p>
            <Link className="v2-text-link" to="/contact">{t('v2.getInTouch')} <ActionIcon name="right" /></Link>
          </div>
        </section>
      </div>
    </>
  );
}
