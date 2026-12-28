import { LANGUAGE_NAMES, localizedPath, SUPPORTED_LANGUAGES } from '../lib/languages';
import { alternatesOf, SITE_NAME, SITE_URL } from '../lib/site';

/** Static HTML only: with JavaScript the visitor is taken to their language before reading any of this. */
export default function LanguageChoice() {
  const verification = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION;

  return (
    <>
      <title>{`${SITE_NAME}: intercity bus tickets in Azerbaijan, a demo project`}</title>
      <meta name="description" content="Choose a language: English, Русский, Azərbaycanca. A portfolio demo of a bus ticket service; the tickets are not real." />
      <link rel="canonical" href={`${SITE_URL}/`} />
      {alternatesOf('/').map(({ hrefLang, href }) => (
        <link key={hrefLang} rel="alternate" hrefLang={hrefLang} href={href} />
      ))}
      {verification && <meta name="google-site-verification" content={verification} />}
      <main className="grid min-h-svh place-items-center bg-sea p-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-ink-900">{SITE_NAME}</h1>
          <ul className="mt-6 space-y-3 text-xl font-bold text-ink-900">
            {SUPPORTED_LANGUAGES.map((language) => (
              <li key={language}>
                <a href={localizedPath(language, '/')} hrefLang={language} lang={language} className="underline underline-offset-4">
                  {LANGUAGE_NAMES[language]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
}
