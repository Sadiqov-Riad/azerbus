import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../../hooks/useLanguage';
import { localizedPath, type Language } from '../../lib/languages';
import { rememberLanguage } from '../../lib/languagePreference';

interface LanguageLinkProps {
  language: Language;
  className?: string;
  children: ReactNode;
}

/**
 * The current page in another language. It is an ordinary link and not a router one, because the
 * router lives inside one language: following it loads that language's own page.
 */
export default function LanguageLink({ language, className, children }: LanguageLinkProps) {
  const current = useLanguage();
  const { pathname, search } = useLocation();

  return (
    <a
      href={localizedPath(language, pathname) + search}
      hrefLang={language}
      lang={language}
      aria-current={language === current ? 'true' : undefined}
      onClick={() => rememberLanguage(language)}
      className={className}
    >
      {children}
    </a>
  );
}
