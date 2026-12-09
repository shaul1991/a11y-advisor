import fs from 'node:fs/promises';
import path from 'node:path';
import { renderLandingHtml, renderLlmsFullTxt, renderLlmsTxt, renderRobotsTxt, renderSitemapXml } from '../web/worker.mjs';

const WORKER_API_BASE = process.env.A11Y_API_BASE || 'https://a11y-advisor-web.shaul1991.workers.dev';
const PAGES_ORIGIN = 'https://shaul1991.github.io/a11y-advisor';
const docsDir = path.resolve(new URL('../docs', import.meta.url).pathname);

await fs.writeFile(path.join(docsDir, 'index.html'), renderLandingHtml({ apiBase: WORKER_API_BASE, siteOrigin: PAGES_ORIGIN, assetBase: PAGES_ORIGIN }), 'utf8');
await fs.writeFile(path.join(docsDir, 'robots.txt'), renderRobotsTxt(PAGES_ORIGIN), 'utf8');
await fs.writeFile(path.join(docsDir, 'sitemap.xml'), renderSitemapXml(PAGES_ORIGIN), 'utf8');
await fs.writeFile(path.join(docsDir, 'llms.txt'), renderLlmsTxt(PAGES_ORIGIN), 'utf8');
await fs.writeFile(path.join(docsDir, 'llms-full.txt'), renderLlmsFullTxt(PAGES_ORIGIN), 'utf8');

console.log(`Generated SEO/GEO-ready GitHub Pages bundle in ${docsDir}`);
