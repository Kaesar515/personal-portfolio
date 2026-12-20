import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { contentEntries, contentText } from '../../data/content';
import ContentText from './ContentText';
import RevealHeading from '../layout/RevealHeading';
import { usePointerScroll } from '../layout/pointerScroll';

const articles = contentEntries('writing').sort((left, right) => right.entry.date.localeCompare(left.entry.date));
const examples = import.meta.env.MODE === 'review' ? [1, 2, 3, 4, 5, 6].map(number => ({
  slug: `review-article-${number}`,
  review: true,
  entry: {
    copy: {
      en: { title: `Sample article ${number}`, summary: 'Empty article for layout review.' },
      de: { title: `Beispielartikel ${number}`, summary: 'Leerer Artikel zur Layout-Vorschau.' },
    },
  },
})) : [];

function useWriting() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || 'en';
  return {
    t, language,
    entries: [...articles, ...examples.filter(example => !articles.some(article => article.slug === example.slug))],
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
        <span aria-hidden="true">→</span>
      </Link>
    </li>)}
  </ul>;
}

export function WritingTeaser() {
  const { t, entries, labels } = useWriting();
  const track = useRef(null);
  const pointer = usePointerScroll(track, 'y');
  const archive = <Link className="v2-text-link" to="/writing">{t('v2.exploreWriting')} →</Link>;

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
    <p>{t('v2.writingIntro')}</p>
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
    <Link className="v2-text-link" to="/writing">← {t('v2.backWriting')}</Link>
    <RevealHeading key={slug} as="h1" data-fabric-text text={article ? labels(article).title : t('v2.articleNotFound')} />
    <div className="v2-surface v2-teaser">
      {article?.review ? <p>{labels(article).summary}</p> : article
        ? <ContentText source={contentText(article.directory, language)} />
        : <p>{t('v2.articleNotFoundIntro')}</p>}
    </div>
  </section>;

  return <section className="v2-page v2-reading">
    <RevealHeading as="h1" data-fabric-text text={t('v2.writingTitle')} />
    <p data-fabric-text>{t('v2.writingIntro')}</p>
    {entries.length ? <WritingList entries={entries} labels={labels} /> : <div className="v2-surface v2-teaser">
      <h2>{t('v2.writingEmpty')}</h2>
      <p>{t('v2.writingEmptyIntro')}</p>
    </div>}
  </section>;
}
