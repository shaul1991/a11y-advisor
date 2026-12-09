import { VERSION } from './version.mjs';
import fs from 'node:fs/promises';
import { validatePublicUrl } from './fetch-safe.mjs';
import { RULES } from './standards.mjs';
import { summarizeFindings } from './html-audit.mjs';

const AUDIT_DOM_PATH = new URL('../../extension/audit-dom.js', import.meta.url);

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
    const hasHeaders = headers && Object.keys(headers).length > 0;
    if (hasHeaders) ctxOpts.serviceWorkers = 'block';
    const context = await browser.newContext(ctxOpts);
    if (hasHeaders) {
      const targetOrigin = new URL(safeUrl).origin;
      await context.route('**/*', async (route) => {
        const request = route.request();
        if (new URL(request.url()).origin !== targetOrigin) return route.continue();
        // Keep custom headers on this hop only. Chromium follows the returned redirect itself.
        let response;
        try {
          response = await route.fetch({
            headers: { ...request.headers(), ...headers }, maxRedirects: 0, timeout: timeoutMs
          });
          await route.fulfill({ response });
        } catch {
          await route.abort('failed');
        } finally {
          await response?.dispose();
        }
      });
    }
    const page = await context.newPage();
    await page.goto(safeUrl, { waitUntil: 'networkidle', timeout: timeoutMs });
    const raw = await page.evaluate(scriptSource);

    const enrichedFindings = raw.findings.map((f) => {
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
      version: VERSION,
      mode: 'browser-live',
      url: raw?.url || safeUrl,
      auditedAt: new Date().toISOString(),
      summary: summarizeFindings(enrichedFindings),
      checkedRuleIds: raw.checkedRuleIds,
      findings: enrichedFindings
    };
  } finally {
    await browser.close();
  }
}
