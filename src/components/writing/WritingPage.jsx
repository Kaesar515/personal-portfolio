import ActionIcon from '../layout/ActionIcon';
import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { contentEntries, contentText } from '../../data/content';
import ContentText from './ContentText';
import RevealHeading from '../layout/RevealHeading';
import { usePointerScroll } from '../layout/pointerScroll';

const articles = contentEntries('writing').sort((left, right) => right.entry.date.localeCompare(left.entry.date));
function useWriting() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || 'en';
  return {
    t, language,
    entries: articles,
    labels: item => item.entry.copy[language] || item.entry.copy.en,
  };
}

function WritingList({ entries, labels, compact = false }) {
  const Heading = compact ? 'h3' : 'h2';
  return <ul className="v2-writing-list">
    {entries.map(item => <li key={item.slug} className="v2-surface v2-writing-entry">
      <Link to={`/writing/${item.slug}`}>
        <Heading>{labels(item).title}</Heading>
        <p>{labels(item).summary}</p>
        <ActionIcon name="right" />
      </Link>
    </li>)}
  </ul>;
}

export function WritingTeaser() {
  const { t, entries, labels } = useWriting();
  const track = useRef(null);
  const pointer = usePointerScroll(track, 'y');
  const archive = <Link className="v2-text-link" to="/writing">{t('v2.exploreWriting')} <ActionIcon name="right" /></Link>;

  function browseWithKeyboard(event) {
    const list = track.current;
    if (!list || list.scrollHeight <= list.clientHeight || !['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    pointer.stop();
    const step = list.querySelector('li')?.offsetHeight + 8 || 70;
    if (event.key === 'Home' || event.key === 'End') {
      list.scrollTop = event.key === 'Home' ? 0 : list.scrollHeight;
    } else {
      list.scrollTop += event.key === 'ArrowUp' ? -step : step;
    }
  }

  if (!entries.length) return <div className="v2-surface v2-teaser">
    <p>{t('v2.writingEmptyIntro')}</p>
    {archive}
  </div>;

  return <div className="v2-writing-teaser">
    <p data-fabric-text>{t('v2.writingIntro')}</p>
    <div className="v2-writing-viewport" ref={track} role="region" aria-label={t('v2.browseWriting')} tabIndex={0}
      onPointerMove={pointer.move} onPointerLeave={pointer.leave} onWheel={pointer.stop} onKeyDown={browseWithKeyboard}>
      <WritingList entries={entries} labels={labels} compact />
    </div>
    {archive}
  </div>;
}

export default function WritingPage() {
  const { slug } = useParams();
  const { t, language, entries, labels } = useWriting();
  const article = slug && entries.find(item => item.slug === slug);

  if (slug) return <section className="v2-page v2-reading">
    <Link className="v2-text-link" to="/writing"><ActionIcon name="left" /> {t('v2.backWriting')}</Link>
    <RevealHeading key={slug} as="h1" data-fabric-text text={article ? labels(article).title : t('v2.articleNotFound')} />
    <div className="v2-surface v2-teaser">
      {article
        ? <ContentText source={contentText(article.directory, language)} />
        : <p>{t('v2.articleNotFoundIntro')}</p>}
    </div>
  </section>;

  return <section className="v2-page v2-reading">
    <RevealHeading as="h1" data-fabric-text text={t('v2.writingTitle')} />
    {entries.length > 0 && <p data-fabric-text>{t('v2.writingIntro')}</p>}
    {entries.length ? <WritingList entries={entries} labels={labels} /> : <div className="v2-surface v2-teaser">
      <h2>{t('v2.writingEmpty')}</h2>
      <p>{t('v2.writingEmptyIntro')}</p>
    </div>}
  </section>;
}
