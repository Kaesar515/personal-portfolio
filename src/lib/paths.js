export const legalPaths = ['/impressum', '/privacy'];

export function pagePath(pathname) {
  return pathname.replace(/^\/de(?=\/|$)/, '').replace(/\/+$/, '') || '/';
}

export function languageFor({ pathname }) {
  return /^\/de(?:\/|$)/.test(pathname) ? 'de' : 'en';
}

export function localPath(path, language) {
  return language === 'de' && !legalPaths.includes(path) ? '/de' + path : path;
}
