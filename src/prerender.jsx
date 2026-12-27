import { renderToString, renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { metadata } from './lib/metadata';
export { origin, urls } from './lib/metadata';

export function render(path) {
  const { title, entries, lang, indexable } = metadata({ pathname: path });
  const head = renderToStaticMarkup(<>
    <title>{title}</title>
    {entries.map(([Tag, attrs, json], i) => Tag === 'script'
      ? <script key={i} data-page="" {...attrs} dangerouslySetInnerHTML={{ __html: json }} />
      : <Tag key={i} data-page="" {...attrs} />)}
  </>);
  const body = renderToString(<StaticRouter location={path}><App /></StaticRouter>);
  return { lang, head, body, indexable };
}
