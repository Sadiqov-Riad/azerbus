/**
 * Last step of `npm run build`: writes finished HTML for every public page, plus the sitemap and
 * robots.txt. Rendering itself lives in `src/entry-server.tsx`; this file only deals with files.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const server = join(root, 'dist-ssr');

const { PAGES, renderPage, renderRobots, renderShell, renderSitemap, renderStartPage, SITE_NAME } = await import(
  pathToFileURL(join(server, 'entry-server.js')).href
);

const template = await readFile(join(dist, 'index.html'), 'utf8');
const EMPTY_ROOT = '<div id="root"></div>';
if (!template.includes(EMPTY_ROOT)) throw new Error('index.html has no empty #root to fill');

const manifest = JSON.parse(await readFile(join(dist, '.vite', 'manifest.json'), 'utf8'));

/** Files of a lazy module and everything it imports, except what `index.html` loads anyway. */
function filesOf(source, found = new Set()) {
  const chunk = manifest[source];
  if (!chunk) throw new Error(`${source} is missing from the build manifest`);
  if (chunk.isEntry || found.has(chunk.file) || template.includes(chunk.file)) return found;
  found.add(chunk.file);
  chunk.imports?.forEach((name) => filesOf(name, found));
  return found;
}

/** `/faq` → `src/pages/Faq.tsx`; the home page is part of the main file. */
function pageModule(path) {
  if (path === '/') return [];
  const name = path.startsWith('/routes/') ? 'RoutePage' : path[1].toUpperCase() + path.slice(2);
  return [`src/pages/${name}.tsx`];
}

/** The browser would otherwise learn about these files only after running the main one. */
const preload = (language, path) =>
  [`src/locales/${language}.json`, ...pageModule(path)]
    .flatMap((source) => [...filesOf(source)])
    .map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`)
    .join('');

// Replacements are functions, because `$` has a special meaning in replacement strings.
const fill = ({ language = 'en', head, body = '', data = '' }) =>
  template
    .replace(/<html lang="\w+"/, () => `<html lang="${language}"`)
    .replace(/<title>[^<]*<\/title>/, () => head)
    .replace(EMPTY_ROOT, () => `<div id="root"${data}>${body}</div>`);

async function write(file, content) {
  const path = join(dist, file);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
}

const renderedAt = new Date().toISOString();

// One at a time: the active language is shared by the whole process.
for (const { language, path } of PAGES) {
  const address = `/${language}${path === '/' ? '' : path}`;
  const page = await renderPage(language, path);
  if (!page.head.includes('<title>')) throw new Error(`${address} was rendered without a title`);
  await write(`${address}.html`, fill({ language, head: page.head + preload(language, path), body: page.body, data: ` data-page="${address}" data-rendered-at="${renderedAt}"` }));
}

// Pages that depend on the visitor (bookings) or do not exist have no HTML of their own.
// An outline stands there until JavaScript has rendered them.
const shell = (kind) =>
  fill({
    head: `<title>${SITE_NAME}</title><meta name="robots" content="noindex"/>`,
    body: `${renderShell(kind)}<noscript><style>[data-skeleton]{display:none}</style>This page needs JavaScript. <a href="/">Go to the start page</a></noscript>`,
  });
await write('shell.html', shell('booking'));
await write('404.html', shell('other'));

// The service worker gets the files every page needs, and a new version whenever any of the code changes.
const worker = await readFile(join(dist, 'sw.js'), 'utf8');
const core = [...new Set(template.match(/\/assets\/[^"]+/g))];
const version = createHash('sha256').update(JSON.stringify(manifest) + shell('booking') + worker).digest('hex').slice(0, 10);
const constants = { "const VERSION = 'development';": `const VERSION = '${version}';`, 'const CORE = [];': `const CORE = ${JSON.stringify(core)};` };
if (!Object.keys(constants).every((line) => worker.includes(line))) throw new Error('sw.js has lost its constants');
await write('sw.js', Object.entries(constants).reduce((text, [line, value]) => text.replace(line, () => value), worker));

await write('index.html', fill(renderStartPage()));
await write('sitemap.xml', renderSitemap());
await write('robots.txt', renderRobots());
await rm(server, { recursive: true, force: true });
await rm(join(dist, '.vite'), { recursive: true, force: true });

console.log(`✓ ${PAGES.length} pages prerendered`);
