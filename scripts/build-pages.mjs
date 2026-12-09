import fs from 'node:fs/promises';
import path from 'node:path';
import { renderLandingHtml } from '../web/worker.mjs';

const WORKER_API_BASE = process.env.A11Y_API_BASE || 'https://a11y-advisor-web.shaul1991.workers.dev';
const outFile = path.resolve(new URL('../docs/index.html', import.meta.url).pathname);

await fs.writeFile(outFile, renderLandingHtml({ apiBase: WORKER_API_BASE }), 'utf8');
console.log(`Generated ${outFile} (API base: ${WORKER_API_BASE})`);
