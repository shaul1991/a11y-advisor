import fs from 'node:fs/promises';
import path from 'node:path';
<<<<<<< HEAD
=======
import { fileURLToPath } from 'node:url';
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)
import { renderLandingHtml, renderLlmsFullTxt, renderLlmsTxt, renderRobotsTxt, renderSitemapXml } from '../web/worker.mjs';

const WORKER_API_BASE = process.env.A11Y_API_BASE || 'https://a11y-advisor-web.shaul1991.workers.dev';
const PAGES_ORIGIN = 'https://a11y-advisor.js.org';
<<<<<<< HEAD
const docsDir = path.resolve(new URL('../docs', import.meta.url).pathname);
=======
const docsDir = path.resolve(fileURLToPath(new URL('../docs', import.meta.url)));
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)

await fs.writeFile(path.join(docsDir, 'index.html'), renderLandingHtml({ apiBase: WORKER_API_BASE, siteOrigin: PAGES_ORIGIN, assetBase: PAGES_ORIGIN }), 'utf8');
await fs.writeFile(path.join(docsDir, 'robots.txt'), renderRobotsTxt(PAGES_ORIGIN), 'utf8');
await fs.writeFile(path.join(docsDir, 'sitemap.xml'), renderSitemapXml(PAGES_ORIGIN), 'utf8');
await fs.writeFile(path.join(docsDir, 'llms.txt'), renderLlmsTxt(PAGES_ORIGIN), 'utf8');
await fs.writeFile(path.join(docsDir, 'llms-full.txt'), renderLlmsFullTxt(PAGES_ORIGIN), 'utf8');

console.log(`Generated SEO/GEO-ready GitHub Pages bundle in ${docsDir}`);
