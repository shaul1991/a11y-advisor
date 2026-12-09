import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
const cli = fileURLToPath(new URL('../bin/a11y-advisor.mjs', import.meta.url));
const preload = fileURLToPath(new URL('./fixtures/package-browser.cjs', import.meta.url));
const url = 'https://192.0.2.1/';
let skipBrowser = false;
try {
  createRequire(import.meta.url).resolve('playwright');
} catch (error) {
  if (error.code !== 'MODULE_NOT_FOUND' || process.env.A11Y_TEST_BROWSER === '1') throw error;
  skipBrowser = 'Install optional Playwright to test rendered menu states';
}

function node(args) {
  const result = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', timeout: 35000 });
  if (result.error) throw result.error;
  return result;
}

function browserCheck(target, ...flags) {
  return node(['--require', preload, cli, 'check', target, '--browser', '--json', ...flags]);
}

function buttonIssues(audit) {
  return audit.findings.filter(finding => finding.ruleId === 'button-name').map(finding => finding.selector);
}

test('mobile menu flags reject incompatible modes and missing arguments before navigation', () => {
  for (const flags of [
    ['--mobile'],
    ['--open-menu', '#toggle'],
    ['--browser', '--mobile', '--crawl'],
    ['--browser', '--menu-visible', 'nav'],
    ['--browser', '--open-menu'],
    ['--browser', '--open-menu', '  '],
    ['--browser', '--open-menu', '#toggle', '--menu-visible'],
  ]) {
    const result = node([cli, 'check', url, ...flags]);
    assert.equal(result.status, 2, flags.join(' '));
    assert.match(result.stderr, /--browser|--mobile|--open-menu|--menu-visible|--crawl/);
  }
});

test('Chromium CLI separates desktop, mobile initial, and asynchronously opened menu findings', { skip: skipBrowser }, () => {
  const desktopRun = browserCheck(url);
  assert.equal(desktopRun.status, 0, desktopRun.stderr);
  const desktop = JSON.parse(desktopRun.stdout);
  assert.equal(desktop.browserState.device, 'desktop');
  assert.deepEqual(desktop.browserState.viewport, { width: 1280, height: 800 });
  assert.equal(desktop.browserState.state, 'initial');
  assert.deepEqual(buttonIssues(desktop), ['button#desktop-issue']);

  const initialRun = browserCheck(url, '--mobile', '--fail-on', 'critical');
  assert.equal(initialRun.status, 0, initialRun.stderr);
  const initial = JSON.parse(initialRun.stdout);
  assert.equal(initial.browserState.device, 'mobile');
  assert.deepEqual(initial.browserState.viewport, { width: 412, height: 839 });
  assert.equal(initial.browserState.state, 'initial');
  assert.deepEqual(buttonIssues(initial), []);

  const openedRun = browserCheck(url, '--mobile', '--open-menu', '#menu-toggle', '--fail-on', 'critical');
  assert.equal(openedRun.status, 1, openedRun.stderr);
  const opened = JSON.parse(openedRun.stdout);
  assert.equal(opened.browserState.device, 'mobile');
  assert.equal(opened.browserState.state, 'menu-open');
  assert.deepEqual(opened.initialAudit.browserState, initial.browserState);
  assert.deepEqual(buttonIssues(opened.initialAudit), []);
  assert.deepEqual(buttonIssues(opened), ['button#menu-issue']);
  assert.ok(opened.summary.score < opened.initialAudit.summary.score);
  assert.match(openedRun.stderr, /CI Gate failed/);
});

test('explicit menu visibility works without aria-controls and leaves an already open menu expanded', { skip: skipBrowser }, () => {
  for (const query of ['?unlinked', '?unlinked&expanded']) {
    const run = browserCheck(url + query, '--mobile', '--open-menu', '#menu-toggle', '--menu-visible', '.mobile-nav');
    assert.equal(run.status, 0, run.stderr);
    const report = JSON.parse(run.stdout);
    assert.equal(report.browserState.state, 'menu-open');
    assert.deepEqual(buttonIssues(report), ['button#menu-issue']);
    assert.deepEqual(buttonIssues(report.initialAudit), query.includes('expanded') ? ['button#menu-issue'] : []);
  }
});

test('a missing panel identifier and ambiguous or invalid selectors fail without producing an audit', { skip: skipBrowser }, () => {
  for (const [flags, message] of [
    [['--open-menu', '#menu-toggle'], /--menu-visible/],
    [['--open-menu', 'button'], /strict mode|multiple/i],
    [['--open-menu', '#menu-toggle', '--menu-visible', '['], /selector/i]
  ]) {
    const run = browserCheck(url + '?unlinked', '--mobile', ...flags);
    assert.notEqual(run.status, 0);
    assert.match(run.stderr, message);
    assert.equal(run.stdout.trim(), '');
  }
});

test('menu audit fails if the trigger changes aria-expanded but the panel never appears', { skip: skipBrowser }, () => {
  // Use the engine timeout to bound this negative test even on CI.
  const script = `
    import { auditWithBrowser } from './src/core/browser-audit.mjs';
    await auditWithBrowser('${url}?stuck', {
      timeoutMs: 2000, mobile: true, openMenu: '#menu-toggle', menuVisible: '#never-open'
    });
  `;
  const run = node(['--require', preload, '--input-type=module', '-e', script]);
  assert.notEqual(run.status, 0, run.stderr);
  assert.match(run.stderr, /never-open/);
});
