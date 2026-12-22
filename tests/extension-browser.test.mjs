import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { RULES, SEVERITY_WEIGHT } from '../src/core/standards.mjs';
<<<<<<< HEAD
import { RULE_META, WEIGHT } from '../extension/rule-meta.js';

test('extension metadata matches the canonical rule catalog', () => {
  assert.deepEqual(Object.keys(RULE_META), Object.keys(RULES));
=======
import { RULE_META, WEIGHT } from '../extensions/chrome/rule-meta.js';
import { RULE_META as FIREFOX_RULE_META, WEIGHT as FIREFOX_WEIGHT } from '../extensions/firefox/rule-meta.js';

test('extension metadata matches the canonical rule catalog', () => {
  assert.deepEqual(Object.keys(RULE_META), Object.keys(RULES));
  assert.deepEqual(FIREFOX_RULE_META, RULE_META);
  assert.deepEqual(FIREFOX_WEIGHT, WEIGHT);
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)
  for (const [id, { severity, role, standards, title }] of Object.entries(RULES)) {
    assert.deepEqual(RULE_META[id], { severity, role, standards, title: { en: title.en, ko: title.ko } });
  }
  assert.deepEqual(WEIGHT, SEVERITY_WEIGHT);
});

test('rendered targets, accessible names and popup output', async (t) => {
  let chromium;
  try {
    ({ chromium } = await import('playwright'));
  } catch (error) {
    if (error.code !== 'ERR_MODULE_NOT_FOUND' || process.env.A11Y_TEST_BROWSER === '1') throw error;
    t.skip('Install optional Playwright and Chromium for rendered DOM regression tests');
    return;
  }
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ locale: 'en-US' });
  const fixture = await readFile(new URL('./extension-cases.html', import.meta.url), 'utf8');
  await page.setContent(fixture);
<<<<<<< HEAD
  const script = await readFile(new URL('../extension/audit-dom.js', import.meta.url), 'utf8');
  const audit = await page.evaluate(script);
=======
  const script = await readFile(new URL('../extensions/chrome/audit-dom.js', import.meta.url), 'utf8');
  const audit = await page.evaluate(script);
  const firefoxScript = await readFile(new URL('../extensions/firefox/audit-dom.js', import.meta.url), 'utf8');
  const firefoxAudit = await page.evaluate(firefoxScript);
  assert.deepEqual(firefoxAudit.findings, audit.findings);
  assert.deepEqual(firefoxAudit.checkedRuleIds, audit.checkedRuleIds);
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)
  const selectors = (rule) => audit.findings.filter((f) => f.ruleId === rule).map((f) => f.selector);
  assert.deepEqual(selectors('target-size'), ['button#tightA', 'button#tightB']);
  assert.deepEqual(selectors('button-name'), ['button#badRef', 'button#whitespace', 'button#hiddenText']);
  assert.deepEqual(selectors('form-label'), ['input#field']);
  assert.deepEqual(selectors('link-name'), ['a#badLink']);
  const browserRules = Object.values(RULES).filter(rule => ['both', 'browser'].includes(rule.mode));
  assert.deepEqual([...audit.checkedRuleIds].sort(), browserRules.map(rule => rule.id).sort());
  for (const id of audit.checkedRuleIds) assert.ok(RULE_META[id], id);
  for (const f of audit.findings) assert.ok(audit.checkedRuleIds.includes(f.ruleId));

  // Run the shipped popup with just the extension APIs stubbed. Use literal markup as display text.
  await page.addInitScript(() => {
    const result = { findings: [{ ruleId: 'link-name', detail: '<em>sample</em>' }] };
    window.chrome ??= {};
    chrome.runtime = { getManifest: () => ({ version: '9.8.7' }) };
    chrome.tabs = { query: async () => [{ id: 1 }] };
    chrome.scripting = { executeScript: async () => [{ result }] };
  });
  await page.route('https://popup.test/**', async (route) => {
    const file = new URL(route.request().url()).pathname.slice(1);
    if (!['popup.html', 'popup.js', 'rule-meta.js'].includes(file)) return route.abort();
<<<<<<< HEAD
    const body = await readFile(new URL('../extension/' + file, import.meta.url));
=======
    const body = await readFile(new URL('../extensions/chrome/' + file, import.meta.url));
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)
    await route.fulfill({ body, contentType: file.endsWith('.html') ? 'text/html' : 'text/javascript' });
  });
  await page.goto('https://popup.test/popup.html');
  const detail = page.locator('.item-meta');
  await page.waitForSelector('.item-meta', { timeout: 5000 }).catch(async (err) => {
    throw new Error(err.message + '\n' + await page.locator('body').innerText());
  });
  assert.match(await detail.textContent(), /2.4.3 적절한 링크 텍스트/);
  assert.match(await detail.textContent(), /<em>sample<\/em>/);
  assert.equal(await detail.locator('em').count(), 0);
  assert.equal(await page.locator('#version').textContent(), 'v9.8.7');
  await page.locator('#langToggle').click();
  assert.equal(await page.locator('html').getAttribute('lang'), 'ko');
<<<<<<< HEAD
=======

  const firefoxPage = await browser.newPage({ locale: 'en-US' });
  await firefoxPage.addInitScript(() => {
    const result = { findings: [{ ruleId: 'link-name', detail: 'Missing link name' }], url: 'https://example.com/', auditedAt: '2026-12-22T00:00:00.000Z' };
    window.browser = {
      runtime: { getManifest: () => ({ version: '9.8.7' }) },
      tabs: { query: async () => [{ id: 1 }] },
      scripting: { executeScript: async () => [{ result }] }
    };
  });
  await firefoxPage.route('https://firefox-popup.test/**', async (route) => {
    const file = new URL(route.request().url()).pathname.slice(1);
    if (!['popup.html', 'popup.js', 'rule-meta.js'].includes(file)) return route.abort();
    const body = await readFile(new URL('../extensions/firefox/' + file, import.meta.url));
    await route.fulfill({ body, contentType: file.endsWith('.html') ? 'text/html' : 'text/javascript' });
  });
  await firefoxPage.goto('https://firefox-popup.test/popup.html');
  await firefoxPage.waitForSelector('.item-meta', { timeout: 5000 });
  assert.equal(await firefoxPage.locator('#version').textContent(), 'v9.8.7');
  assert.equal(await firefoxPage.locator('#copyReport').textContent(), 'Copy report');
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)
});
