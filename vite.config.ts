/// <reference types="vitest/config" />
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Search engines need absolute addresses. Vercel and Netlify tell the build where the site will live;
 * a custom address goes into VITE_SITE_URL (see `.env.example`).
 */
function findSiteUrl(mode: string): string {
  const { VERCEL_PROJECT_PRODUCTION_URL, NETLIFY, URL: netlifyUrl } = process.env
  const url =
    loadEnv(mode, process.cwd()).VITE_SITE_URL ||
    (VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}`) ||
    (NETLIFY && netlifyUrl)

  if (!url && mode === 'production') {
    console.warn('\nVITE_SITE_URL is not set: canonical links and the sitemap will point to https://azerbus.example\n')
  }
  return (url || 'https://azerbus.example').replace(/\/+$/, '')
}

/** Makes `npm run preview` answer like the real hosting: `/ru/faq` → `ru/faq.html`, and real 404s. */
function hostingRules(): Plugin {
  return {
    name: 'hosting-rules',
    configurePreviewServer(server) {
      const dist = join(server.config.root, server.config.build.outDir)
      server.middlewares.use((request, response, next) => {
        const path = decodeURIComponent((request.url ?? '/').split('?')[0])
        if (path.startsWith('/assets/')) response.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        if (/\.\w+$/.test(path) || path === '/' || existsSync(join(dist, `${path}.html`))) return next()

        const isBooking = /^\/(en|ru|az)\/booking\//.test(path)
        response.statusCode = isBooking ? 200 : 404
        response.setHeader('Content-Type', 'text/html')
        response.end(readFileSync(join(dist, isBooking ? 'shell.html' : '404.html')))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode, isPreview }) => ({
  plugins: [react(), tailwindcss(), hostingRules()],
  appType: isPreview ? 'mpa' : 'spa',
  define: {
    'import.meta.env.VITE_SITE_URL': JSON.stringify(findSiteUrl(mode)),
  },
  server: {
    port: 3000,
  },
  build: {
    rollupOptions: {
      output: {
        // Long-lived vendor code stays cached between deployments of the app code.
        manualChunks: (id) =>
          /node_modules\/(react|react-dom|scheduler|react-router|react-router-dom|i18next|react-i18next)\//.test(id) ? 'vendor' : undefined,
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
}))
