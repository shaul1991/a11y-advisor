import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const project = await mkdtemp(path.join(tmpdir(), 'a11y package '));
const manifest = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));

function run(command, args, { cwd = project, input } = {}) {
  const result = spawnSync(command, args, { cwd, input, encoding: 'utf8', timeout: 180000 });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return result.stdout;
}

try {
  let tarball = process.argv[2];
  if (tarball) {
    tarball = path.resolve(tarball);
  } else {
    const [packed] = JSON.parse(run('npm', ['pack', '--json', '--pack-destination', project], { cwd: root }));
    tarball = path.join(project, packed.filename);
  }

  await writeFile(path.join(project, 'package.json'), '{"private":true}\n');
  run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', tarball]);
  const bin = path.join(project, 'node_modules/.bin/a11y-advisor');
  assert.ok(run(bin, ['--help']).includes('v' + manifest.version));
  await writeFile(path.join(project, 'page.html'), '<html lang="en"><title>Fixture</title><main><h1>Test</h1><button></button></main></html>');
  const audit = JSON.parse(run(bin, ['check', 'page.html', '--json']));
  assert.equal(audit.version, manifest.version);
  assert.ok(audit.findings.some(f => f.ruleId === 'button-name'));

  const init = { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} };
  const rpc = JSON.parse(run(bin, ['mcp'], { input: JSON.stringify(init) + '\n' }));
  assert.equal(rpc.result.serverInfo.version, manifest.version);

  run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', 'playwright@' + manifest.devDependencies.playwright]);
  run(path.join(project, 'node_modules/.bin/playwright'), ['install', 'chromium']);
  const preload = path.join(project, 'fixture.cjs');
  await copyFile(path.join(root, 'tests/fixtures/package-browser.cjs'), preload);
  await copyFile(path.join(root, 'tests/fixtures/mobile-menu.html'), path.join(project, 'mobile-menu.html'));
  const report = JSON.parse(run(process.execPath, [
    '--require', preload, bin, 'check', 'https://192.0.2.1/', '--browser', '--json'
  ]));
  assert.equal(report.mode, 'browser-live');
  assert.equal(report.version, manifest.version);
  assert.ok(report.findings.some(f => f.ruleId === 'button-name'));
  assert.ok(report.checkedRuleIds.includes('color-contrast'));
  const mobile = JSON.parse(run(process.execPath, [
    '--require', preload, bin, 'check', 'https://192.0.2.1/', '--browser', '--mobile', '--open-menu', '#menu-toggle', '--json'
  ]));
  assert.equal(mobile.browserState.state, 'menu-open');
  assert.ok(mobile.findings.some(f => f.selector === 'button#menu-issue'));
  assert.deepEqual(mobile.initialAudit.findings, []);
  console.log('Verified installed tarball (CLI, MCP, Playwright Chromium):', path.basename(tarball));
} finally {
  await rm(project, { recursive: true, force: true });
}
