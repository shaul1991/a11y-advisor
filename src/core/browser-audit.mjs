import fs from 'node:fs/promises';
import path from 'node:path';
import { validatePublicUrl } from './fetch-safe.mjs';
import { RULES } from './standards.mjs';
import { summarizeFindings } from './html-audit.mjs';

const AUDIT_DOM_PATH = path.resolve(new URL('../../extension/audit-dom.js', import.meta.url).pathname);

export async function auditWithBrowser(targetUrl, { timeoutMs = 20000, storageState = null, headers = null } = {}) {
  const safeUrl = await validatePublicUrl(targetUrl);
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    throw new Error(
      'Optional --browser mode requires Playwright. Install it once with `npm i -D playwright && npx playwright install chromium`, or omit --browser to run the zero-dependency static audit.'
    );
  }

  const scriptSource = await fs.readFile(AUDIT_DOM_PATH, 'utf8');
  const browser = await playwright.chromium.launch({ headless: true });
  try {
    const ctxOpts = { viewport: { width: 1280, height: 800 } };
    if (storageState) ctxOpts.storageState = storageState;
    if (headers && Object.keys(headers).length) ctxOpts.extraHTTPHeaders = headers;
    const context = await browser.newContext(ctxOpts);
    const page = await context.newPage();
    await page.goto(safeUrl, { waitUntil: 'networkidle', timeout: timeoutMs });
    const raw = await page.evaluate((src) => {
      // Execute the shared extension/audit-dom.js evaluator inside the rendered page
      return Function(`return (${src.trim().replace(/;$/, '')})`)();
    }, scriptSource);

    const enrichedFindings = (raw?.findings || []).map((f) => {
      const rule = RULES[f.ruleId];
      return {
        ruleId: f.ruleId,
        severity: rule?.severity || 'moderate',
        role: rule?.role || 'developer',
        legalRisk: rule?.legalRisk || 'medium',
        standards: rule?.standards || {},
        selector: f.selector || null,
        snippet: f.snippet || null,
        detail: f.detail || null
      };
    });

    return {
      tool: 'a11y-advisor',
      version: '0.2.0',
      mode: 'browser-live',
      url: raw?.url || safeUrl,
      auditedAt: new Date().toISOString(),
      summary: summarizeFindings(enrichedFindings),
      findings: enrichedFindings
    };
  } finally {
    await browser.close();
  }
}
