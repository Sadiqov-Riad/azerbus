import ShareImage from '../components/layout/ShareImage';
import { LANGUAGE_NAMES, localizedPath, SUPPORTED_LANGUAGES } from '../lib/languages';
import { alternatesOf, SITE_NAME, SITE_URL } from '../lib/site';

/** Static HTML only: with JavaScript the visitor is taken to their language before reading any of this. */
export default function LanguageChoice() {
  const title = `${SITE_NAME}: intercity bus tickets in Azerbaijan, a demo project`;
  const description =
    'Choose a language: English, Русский, Azərbaycanca. A portfolio demo of a bus ticket service; the tickets are not real.';
  const verification = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION;

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={`${SITE_URL}/`} />
      {alternatesOf('/').map(({ hrefLang, href }) => (
        <link key={hrefLang} rel="alternate" hrefLang={hrefLang} href={href} />
      ))}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={`${SITE_URL}/`} />
      <ShareImage language="en" alt="The AzerBus home page with a map of bus routes, and an e-ticket with a QR code" />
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
