import { Link as RouterLink, NavLink as RouterNavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { legalPaths, localPath } from '../../lib/paths';

function SiteLink({ component, to, ...props }) {
  const Component = component;
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  return <Component {...props} to={localPath(to, language)}
    state={legalPaths.includes(to) ? { language } : undefined} />;
}

export function Link(props) {
  return <SiteLink component={RouterLink} {...props} />;
}

export function NavLink(props) {
  return <SiteLink component={RouterNavLink} {...props} />;
}
