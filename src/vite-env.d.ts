/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public address of the site, without a trailing slash. Always set by `vite.config.ts`. */
  readonly VITE_SITE_URL: string;
  /** Optional: the code Google Search Console gives to prove ownership of the site. */
  readonly VITE_GOOGLE_SITE_VERIFICATION?: string;
}
