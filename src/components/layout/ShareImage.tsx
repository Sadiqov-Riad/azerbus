import type { Language } from '../../lib/languages';
import { SITE_URL } from '../../lib/site';

/** The picture messengers and social networks show next to a link. They need the full address of the file. */
export default function ShareImage({ language, alt }: { language: Language; alt: string }) {
  return (
    <>
      <meta property="og:image" content={`${SITE_URL}/og-${language}.jpg`} />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={alt} />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  );
}
