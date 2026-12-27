import { useTranslation } from 'react-i18next';
import { Link } from '../layout/SiteLink';
import ActionIcon from '../layout/ActionIcon';
import RevealHeading from '../layout/RevealHeading';
import SectionRail from '../layout/SectionRail';
import suewag from '../../assets/images/organizations/suewag.svg';
import frankfurtUas from '../../assets/images/organizations/frankfurt-uas.svg';
import ftn from '../../assets/images/organizations/ftn.jpg';

const sectionIds = ['overview', 'about-projects', 'about-experience', 'about-beyond'];

function Organization({ logo, name, role, wide = false }) {
  return (
    <header className="about-organization">
      <img src={logo} alt="" width={wide ? 96 : 44} height="44" />
      <div>
        <h3>{name}</h3>
        <span>{role}</span>
      </div>
    </header>
  );
}

export default function AboutPage() {
  const { t } = useTranslation();
  const paragraphs = key => t(`about.${key}`, { returnObjects: true }).map(text => (
    <p key={text}>{text}</p>
  ));

  return (
    <div className="v2-page v2-about-page">
      <SectionRail ids={sectionIds} labels="about.timeline" alwaysVisible />
      <header className="v2-page-heading" id="overview">
        <RevealHeading as="h1" data-fabric-text text={t('v2.aboutPageTitle')} />
      </header>
      <div className="v2-about-layout">
        <div className="v2-surface v2-about-intro">
          {paragraphs('introduction')}
          <div className="story-actions">
            <Link className="v2-button" to="/projects">
              {t('v2.viewProjects')} <ActionIcon name="right" />
            </Link>
            <a className="v2-button" href="https://www.linkedin.com/in/ali-ajib-5a5b5c/"
              target="_blank" rel="noopener noreferrer" aria-label={t('about.linkedinLink')}>
              <ActionIcon name="linkedin" /> LinkedIn
            </a>
          </div>
        </div>
        <section className="v2-surface" id="about-projects" aria-labelledby="about-projects-title">
          <h2 id="about-projects-title">{t('about.projectsTitle')}</h2>
          {paragraphs('projects')}
        </section>
        <section className="v2-surface" id="about-experience" aria-labelledby="about-experience-title">
          <h2 id="about-experience-title">{t('about.experienceTitle')}</h2>
          <Organization logo={suewag} wide name="Süwag Vertrieb AG &amp; Co. KG" role={t('about.workRole')} />
          <p>{t('about.work')}</p>
          <Organization logo={frankfurtUas} name="Frankfurt University of Applied Sciences" role={t('about.tutorRole')} />
          {paragraphs('teaching')}
        </section>
        <section className="v2-surface" id="about-beyond" aria-labelledby="about-beyond-title">
          <h2 id="about-beyond-title">{t('about.beyondTitle')}</h2>
          <Organization logo={ftn} name="Freie Turnerschaft Nord 1906 Frankfurt" role={t('about.volunteerRole')} />
          {paragraphs('volunteering')}
          <p className="about-interests">{t('about.interests')}</p>
        </section>
      </div>
    </div>
  );
}
