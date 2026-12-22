import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
<<<<<<< HEAD
=======
import { fileURLToPath } from 'node:url';
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)
import { auditHtml } from '../src/core/html-audit.mjs';
import { generateConsultingPrompt, renderHtmlReport } from '../src/core/consulting.mjs';
import { validatePublicUrl, isPrivateIp } from '../src/core/fetch-safe.mjs';
import { RULES, STANDARDS, listRulesByStandard } from '../src/core/standards.mjs';
import { handleRpcMessage } from '../src/mcp/server.mjs';

const execFileAsync = promisify(execFile);
<<<<<<< HEAD
const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
=======
const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)

test('clean accessible HTML document scores 100 with zero findings', () => {
  const html = `<!doctype html>
  <html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Accessible Demo Page</title>
  </head>
  <body>
    <a href="#main" class="skip">Skip to main content</a>
    <header><nav><a href="/pricing">View pricing</a></nav></header>
    <main id="main">
      <h1>Welcome</h1>
      <h2>Details</h2>
      <img src="chart.png" alt="Quarterly accessibility compliance growth chart" />
      <form>
        <label for="email">Work Email</label>
        <input id="email" type="email" />
        <button type="submit">Subscribe</button>
      </form>
      <table>
        <tr><th scope="col">Standard</th><th scope="col">Region</th></tr>
        <tr><td>WCAG 2.2</td><td>Global</td></tr>
      </table>
    </main>
  </body>
  </html>`;

  const res = auditHtml(html, { url: 'https://example.com/' });
  assert.equal(res.summary.score, 100);
  assert.equal(res.summary.grade, 'A');
  assert.equal(res.findings.length, 0);
});

test('inaccessible HTML triggers expected rules with compliance mappings', () => {
  const badHtml = `<!doctype html>
  <html>
  <head>
    <meta name="viewport" content="width=device-width, user-scalable=no, maximum-scale=1.0" />
  </head>
  <body>
    <header><nav><a href="/more">More</a><a href="/icon"></a></nav></header>
    <h3>Skipped heading</h3>
    <img src="hero.png" />
    <img src="photo.jpg" alt="IMG_2026.png" />
    <input type="text" name="q" />
    <button><svg></svg></button>
    <div tabindex="3">Hijacked tab order</div>
    <div aria-hidden="true"><button>Ghost button</button></div>
    <div id="dup">A</div><div id="dup">B</div>
    <iframe src="https://example.com/embed"></iframe>
    <table><tr><td>Cell without header</td></tr></table>
    <video autoplay src="promo.mp4"></video>
  </body>
  </html>`;

  const res = auditHtml(badHtml);
  const ids = new Set(res.findings.map((f) => f.ruleId));
  for (const expected of [
    'html-has-lang',
    'document-title',
    'meta-viewport-zoom',
    'img-alt',
    'img-alt-suspicious',
    'form-label',
    'button-name',
    'link-name',
    'link-ambiguous',
    'landmark-main',
    'skip-link',
    'heading-h1',
    'tabindex-positive',
    'aria-hidden-focus',
    'duplicate-id',
    'iframe-title',
    'table-headers',
    'media-autoplay'
  ]) {
    assert.ok(ids.has(expected), `Expected rule ${expected} to be flagged`);
  }
  assert.ok(res.summary.score < 50);
  assert.ok(res.summary.bySeverity.critical >= 4);
});

test('AI consulting prompt includes KWCAG 2.2 mapping and manual checklist in Korean', () => {
  const res = auditHtml('<button></button><img src="a.png">');
  const prompt = generateConsultingPrompt(res, { lang: 'ko', standard: 'kwcag' });
  assert.match(prompt, /KWCAG 2\.2/);
  assert.match(prompt, /1\.1\.1 적절한 대체 텍스트 제공/);
  assert.match(prompt, /수동 검토 체크리스트/);
  assert.match(prompt, /Before \/ After/);

  const htmlReport = renderHtmlReport(res, { lang: 'ko', standard: 'kwcag' });
  assert.match(htmlReport, /<html lang="ko">/);
  assert.match(htmlReport, /AI 컨설팅 프롬프트 복사/);
});

test('SSRF protection blocks localhost, private IPs, metadata, and non-http schemes', async () => {
  assert.equal(isPrivateIp('127.0.0.1'), true);
  assert.equal(isPrivateIp('169.254.169.254'), true);
  assert.equal(isPrivateIp('10.0.0.5'), true);
  assert.equal(isPrivateIp('192.168.1.10'), true);
  assert.equal(isPrivateIp('::1'), true);
  assert.equal(isPrivateIp('93.184.216.34'), false);

  await assert.rejects(() => validatePublicUrl('http://127.0.0.1:8080/', { resolveDns: false }));
  await assert.rejects(() => validatePublicUrl('http://localhost/admin', { resolveDns: false }));
  await assert.rejects(() => validatePublicUrl('http://169.254.169.254/latest/meta-data/', { resolveDns: false }));
  await assert.rejects(() => validatePublicUrl('file:///etc/passwd', { resolveDns: false }));
  const ok = await validatePublicUrl('https://93.184.216.34/', { resolveDns: false });
  assert.equal(ok, 'https://93.184.216.34/');
});

test('all 5 standards, 5 languages, and 26 rules are consistently mapped', () => {
  assert.equal(Object.keys(STANDARDS).length, 5);
  assert.equal(Object.keys(RULES).length, 26);
  const kwcagList = listRulesByStandard('kwcag');
  assert.equal(kwcagList.length, 26);
  assert.ok(kwcagList.every((r) => Boolean(r.standardRef && r.title.en && r.title.ko && r.title.ja && r.title.zh && r.title.es)));
});

test('v0.2.0 new rules detect dialog-accessible, form-error-describedby, aria-valid-role, and meta-refresh-redirect', () => {
  const html = `<!doctype html><html lang="en"><head><title>T</title><meta http-equiv="refresh" content="5;url=https://example.com"></head>
  <body><main><h1>H</h1>
    <dialog open><p>Hi</p></dialog>
    <label for="e">Email</label><input id="e" aria-invalid="true" />
    <div role="notarole">Bad role</div>
  </main></body></html>`;
  const res = auditHtml(html);
  const ids = new Set(res.findings.map((f) => f.ruleId));
  for (const r of ['meta-refresh-redirect', 'dialog-accessible', 'form-error-describedby', 'aria-valid-role']) {
    assert.ok(ids.has(r), `Expected ${r}`);
  }
});

test('multi-page crawler aggregates average score and site-wide repeated issues', async () => {
  const { crawlSite } = await import('../src/core/crawl.mjs');
  const pages = {
    'https://site.test/': { finalUrl: 'https://site.test/', status: 200, contentType: 'text/html', html: '<html lang="en"><head><title>Home</title></head><body><main><h1>Home</h1><a href="/about">About</a><img src="a.png"></main></body></html>' },
    'https://site.test/about': { finalUrl: 'https://site.test/about', status: 200, contentType: 'text/html', html: '<html lang="en"><head><title>About</title></head><body><main><h1>About</h1><img src="b.png"></main></body></html>' }
  };
  const res = await crawlSite('https://site.test/', { maxPages: 5, fetchFn: async (u) => pages[u] });
  assert.equal(res.summary.pagesAudited, 2);
  assert.equal(res.commonIssues[0].ruleId, 'img-alt');
  assert.equal(res.commonIssues[0].affectedPages, 2);
});

test('Cloudflare Worker serves landing HTML, blocks SSRF, and audits posted HTML', async () => {
  const worker = (await import('../web/worker.mjs')).default;
  const homeRes = await worker.fetch(new Request('https://a11y-advisor-web.test/'));
  assert.equal(homeRes.status, 200);
  const homeHtml = await homeRes.text();
  assert.match(homeHtml, /a11y-advisor/);
<<<<<<< HEAD
=======
  assert.match(homeHtml, /a11y-advisor-chrome-extension\.zip/);
  assert.match(homeHtml, /a11y-advisor-firefox-extension\.zip/);
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)

  const ssrfRes = await worker.fetch(new Request('https://a11y-advisor-web.test/api/audit?url=http://127.0.0.1/'));
  assert.equal(ssrfRes.status, 400);

  const postRes = await worker.fetch(new Request('https://a11y-advisor-web.test/api/audit-html', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ html: '<button></button>', lang: 'ja', standard: 'jis' })
  }));
  assert.equal(postRes.status, 200);
  const postData = await postRes.json();
  assert.equal(postData.audit.findings[0].ruleId, 'button-name');
  assert.match(postData.consultingPrompt, /JIS X 8341-3/);
});

test('MCP JSON-RPC handler supports initialize, tools/list, audit_html, and get_standard_mapping', async () => {
  const initRes = await handleRpcMessage({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
  assert.equal(initRes.result.serverInfo.name, 'a11y-advisor');

  const listRes = await handleRpcMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  const toolNames = listRes.result.tools.map((t) => t.name);
  assert.deepEqual(toolNames, ['audit_url', 'crawl_site', 'audit_html', 'get_standard_mapping', 'generate_vpat', 'compare_audits']);

  const callRes = await handleRpcMessage({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'audit_html',
      arguments: { html: '<img src="x.png">', lang: 'ko', standard: 'kwcag' }
    }
  });
  const parsed = JSON.parse(callRes.result.content[0].text);
  assert.equal(parsed.audit.findings[0].ruleId, 'img-alt');
  assert.match(parsed.consultingPrompt, /KWCAG 2\.2/);
});

<<<<<<< HEAD
test('Chrome Extension manifest meets MV3 and Chrome Web Store 132-char description limit', async () => {
  const raw = await fs.readFile(path.join(ROOT, 'extension/manifest.json'), 'utf8');
  const manifest = JSON.parse(raw);
  assert.equal(manifest.manifest_version, 3);
  assert.ok(manifest.description.length <= 132, `Description too long: ${manifest.description.length}`);
  assert.deepEqual(manifest.permissions, ['activeTab', 'scripting']);
  assert.equal(manifest.icons['128'], 'icons/icon-128.png');
=======
test('browser extension manifests meet Chrome and Firefox requirements', async () => {
  const chrome = JSON.parse(await fs.readFile(path.join(ROOT, 'extensions/chrome/manifest.json'), 'utf8'));
  const firefox = JSON.parse(await fs.readFile(path.join(ROOT, 'extensions/firefox/manifest.json'), 'utf8'));
  assert.equal(chrome.manifest_version, 3);
  assert.ok(chrome.description.length <= 132, `Description too long: ${chrome.description.length}`);
  assert.deepEqual(chrome.permissions, ['activeTab', 'scripting']);
  assert.equal(chrome.icons['128'], 'icons/icon-128.png');
  assert.equal(firefox.manifest_version, 3);
  assert.ok(firefox.browser_specific_settings.gecko.id);
  assert.deepEqual(firefox.browser_specific_settings.gecko.data_collection_permissions.required, ['none']);
  assert.deepEqual(firefox.permissions, chrome.permissions);
  assert.equal(firefox.icons['128'], chrome.icons['128']);
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)
});

test('CLI check runs on docs/index.html and passes CI gate with score 100', async () => {
  const { stdout } = await execFileAsync(process.execPath, [
    path.join(ROOT, 'bin/a11y-advisor.mjs'),
    'check',
    path.join(ROOT, 'docs/index.html'),
    '--json',
    '--min-score',
    '90',
    '--fail-on',
    'critical'
  ]);
  const parsed = JSON.parse(stdout);
  assert.equal(parsed.summary.score, 100);
  assert.equal(parsed.findings.length, 0);
});

test('v0.3.0 generates VPAT 2.5 Markdown, KWCAG 2.2 HTML, UTF-8 BOM CSV, white-label HTML, and compare/PR reports', async () => {
  const { generateVpatMarkdown, generateKwcagChecklistHtml, generateCsvReport } = await import('../src/core/compliance-reports.mjs');
  const { compareAudits, formatPrComment } = await import('../src/core/compare.mjs');
  const { sendWebhookNotification } = await import('../src/core/webhook.mjs');

  const prev = auditHtml('<html lang="ko"><head><title>Prev</title></head><body><main><h1>Hi</h1><img src="a.png"><button></button></main></body></html>', { url: 'https://example.com/' });
  const curr = auditHtml('<html lang="ko"><head><title>Curr</title></head><body><main><h1>Hi</h1><img src="a.png" alt="Acme company emblem"><button>Save</button></main></body></html>', { url: 'https://example.com/' });

  const vpat = generateVpatMarkdown(prev, { productName: 'DemoApp', vendor: 'Acme' });
  assert.match(vpat, /ITI VPAT® Version 2\.5/);
  assert.match(vpat, /Pending manual evaluation/);
  assert.match(vpat, /Table 1: Success Criteria, Level A/);
  assert.match(vpat, /Automated findings: img-alt \(1\)/);
  // ITI VPAT 2.5 strictly restricts "Not Evaluated" to Level AAA — never in Level A/AA table cells
  assert.doesNotMatch(vpat, /\|\s*\*\*Not Evaluated\*\*\s*\|/);

  const kwcag = generateKwcagChecklistHtml(prev, { productName: '데모앱', brandName: 'MyAgency' });
  assert.match(kwcag, /MyAgency · KWCAG 2\.2 \(33개 공식 검사항목\) 사전 진단표/);
  assert.match(kwcag, /자동 발견 사항 있음/);
  assert.match(kwcag, /4\.2\.1 웹 애플리케이션 접근성 준수/);
  assert.match(kwcag, /2\.4\.3 적절한 링크 텍스트/);
  assert.doesNotMatch(kwcag, /4\.1\.2 이름, 역할, 값/);

  const { KWCAG_22_ITEMS } = await import('../src/core/standards.mjs');
  assert.equal(KWCAG_22_ITEMS.length, 33);

  const csv = generateCsvReport(prev, { lang: 'ko' });
  assert.ok(csv.startsWith('\uFEFFRule ID,'));
  assert.match(csv, /img-alt/);

  const wl = renderHtmlReport(prev, { lang: 'en', brandName: 'CustomBrand' });
  assert.match(wl, /<h1>CustomBrand<\/h1>/);

  const cmp = compareAudits(prev, curr);
  assert.equal(cmp.status, 'improved');
  assert.ok(cmp.scoreDelta > 0);
  assert.equal(cmp.resolved.length, 2);
  assert.equal(cmp.regressions.length, 0);

  const pr = formatPrComment(curr, { comparison: cmp });
  assert.match(pr, /100\/100/);
  assert.match(pr, /vs baseline/);

  // Webhook SSRF block
  await assert.rejects(() => sendWebhookNotification('http://127.0.0.1/hook', curr));

  // MCP v0.3.0 tools
  const vpatRes = await handleRpcMessage({
    jsonrpc: '2.0',
    id: 10,
    method: 'tools/call',
    params: { name: 'generate_vpat', arguments: { html: '<img src="x.png">', productName: 'TestApp' } }
  });
  assert.match(vpatRes.result.content[0].text, /VPAT® 2\.5/);

  const cmpRes = await handleRpcMessage({
    jsonrpc: '2.0',
    id: 11,
    method: 'tools/call',
    params: { name: 'compare_audits', arguments: { previous: prev, current: curr } }
  });
  assert.equal(JSON.parse(cmpRes.result.content[0].text).status, 'improved');
});
