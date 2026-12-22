import { VERSION } from './version.mjs';
import fs from 'node:fs/promises';
import { validatePublicUrl } from './fetch-safe.mjs';
import { RULES } from './standards.mjs';
import { summarizeFindings } from './html-audit.mjs';

<<<<<<< HEAD
const AUDIT_DOM_PATH = new URL('../../extension/audit-dom.js', import.meta.url);
=======
const AUDIT_DOM_PATH = new URL('../../extensions/chrome/audit-dom.js', import.meta.url);
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)

async function auditPage(page, scriptSource, browserState) {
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
    url: raw.url,
    browserState,
    auditedAt: new Date().toISOString(),
    summary: summarizeFindings(enrichedFindings),
    checkedRuleIds: raw.checkedRuleIds,
    findings: enrichedFindings
  };
}

// Runs in Chromium. Playwright visibility alone also includes offscreen and transparent drawers.
function isMenuOnscreen({ selector, triggerSelector, requireExpanded }) {
  const matches = document.querySelectorAll(selector);
  if (matches.length > 1) throw new Error(`Menu selector matched multiple elements: ${selector}`);
  const panel = matches[0];
  if (!panel || !panel.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
  if (panel.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
  const rect = panel.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0 || rect.right <= 0 || rect.bottom <= 0 ||
      rect.left >= innerWidth || rect.top >= innerHeight) return false;
  return !requireExpanded || document.querySelector(triggerSelector)?.getAttribute('aria-expanded') !== 'false';
}

async function showMenu(page, { openMenu, menuVisible, mobile, timeoutMs }) {
  const trigger = page.locator(`css=${openMenu}`);
  await trigger.waitFor({ state: 'visible', timeout: timeoutMs });
  const { expanded, controlledPanel } = await trigger.evaluate(el => {
    const ids = (el.getAttribute('aria-controls') || '').trim().split(/\s+/);
    return {
      expanded: el.getAttribute('aria-expanded'),
      controlledPanel: ids.length === 1 && ids[0] ? '#' + CSS.escape(ids[0]) : null
    };
  });
  const selector = menuVisible || controlledPanel;
  if (!selector) {
    throw new Error('Provide --menu-visible with the CSS selector of the opened menu or its contents when the trigger has no single aria-controls target.');
  }
  const visibility = { selector, triggerSelector: openMenu, requireExpanded: false };
  const visibleBefore = await page.evaluate(isMenuOnscreen, visibility);
  if (expanded !== 'true' && (expanded === 'false' || !visibleBefore)) {
    if (mobile) await trigger.tap({ timeout: timeoutMs });
    else await trigger.click({ timeout: timeoutMs });
    // An already visible panel with a collapsed trigger needs a state change as evidence.
    visibility.requireExpanded = visibleBefore && expanded === 'false';
  }
  try {
    await page.waitForFunction(isMenuOnscreen, visibility, { timeout: timeoutMs });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.waitForFunction(isMenuOnscreen, visibility, { timeout: timeoutMs });
  } catch (error) {
    throw new Error(`Could not confirm the open menu for --open-menu "${openMenu}" with panel "${selector}": ${error.message}`, { cause: error });
  }
  return selector;
}

export async function auditWithBrowser(targetUrl, {
  timeoutMs = 20000, storageState = null, headers = null,
  mobile = false, openMenu = null, menuVisible = null
} = {}) {
  if (menuVisible && !openMenu) throw new Error('--menu-visible requires --open-menu.');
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
    const ctxOpts = mobile
      ? { ...playwright.devices['Pixel 7'] }
      : { viewport: { width: 1280, height: 800 } };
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
    const browserState = {
      device: mobile ? 'mobile' : 'desktop',
      viewport: page.viewportSize(),
      state: 'initial'
    };
    const initialAudit = await auditPage(page, scriptSource, browserState);
    if (!openMenu) return initialAudit;

    const panelSelector = await showMenu(page, { openMenu, menuVisible, mobile, timeoutMs });
    const openedAudit = await auditPage(page, scriptSource, {
      ...browserState, state: 'menu-open', openMenu, menuVisible: panelSelector
    });
    return { ...openedAudit, initialAudit };
  } finally {
    await browser.close();
  }
}
