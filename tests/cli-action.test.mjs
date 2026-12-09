import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
const cli = path.join(root, 'bin/a11y-advisor.mjs');

async function temporaryDirectory(t) {
  const cwd = await mkdtemp(path.join(tmpdir(), 'a11y-cli-'));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  return cwd;
}

function check(args, options = {}) {
  const { preload, ...processOptions } = options;
  const nodeArgs = preload ? ['--require', preload] : [];
  const result = spawnSync(process.execPath, [...nodeArgs, cli, 'check', ...args], {
    encoding: 'utf8', ...processOptions
  });
  if (result.error) throw result.error;
  return result;
}

test('invalid gate options fail with a usage error before starting the audit', () => {
  for (const options of [
    ['--min-score'], ['--min-score', ''], ['--min-score', 'NaN'], ['--min-score', '-1'],
    ['--min-score', '101'], ['--min-score', '--json'], ['--fail-on'], ['--fail-on', 'unknown']
  ]) {
    for (const mode of [[], ['--crawl']]) {
      const result = check(['https://unreachable.test', ...mode, ...options]);
      assert.equal(result.status, 2, options.join(' '));
      assert.ok(result.stderr.includes(options[0]));
    }
  }
});

test('browser mode directs cookie users to browser storage state', () => {
  const result = check(['https://site.test/', '--browser', '--cookie', 'theme=dark']);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /--storage-state/);
});

test('crawl evaluates site-wide gates and returns partial evidence on audit failure', async t => {
  const cwd = await temporaryDirectory(t);
  const preload = path.join(cwd, 'fixture.cjs');
  // Serve deterministic HTML in memory through the public CLI network interface.
  await writeFile(preload, `
    require('node:dns/promises').lookup = async () => [{ address: '93.184.216.34', family: 4 }];
    globalThis.fetch = async url => {
      const pathname = new URL(url).pathname;
      if (pathname === '/error') return new Response('Unavailable', { status: 503 });
      if (pathname === '/asset') return new Response('asset', { headers: { 'content-type': 'text/plain' } });
      const content = pathname === '/partial' ? '<a href="/error">Next</a>' : '<button></button>';
      const html = '<html lang="en"><title>Test</title><main><h1>Test</h1>' + content + '</main></html>';
      return new Response(html, { headers: { 'content-type': 'text/html' } });
    };
  `);
  function crawl(pathname, ...gates) {
    const result = check(['https://site.test' + pathname, '--crawl', '--json', ...gates], { preload });
    return { result, summary: JSON.parse(result.stdout).summary };
  }

  const { result, summary } = crawl('/', '--fail-on', 'CRITICAL');
  assert.equal(summary.pagesAudited, 1);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /severity >= critical/);
  assert.equal(crawl('/', '--min-score', String(summary.averageScore)).result.status, 0);
  assert.equal(crawl('/', '--min-score', String(summary.averageScore + 1)).result.status, 1);
  const partial = crawl('/partial');
  assert.equal(partial.summary.pagesAudited, 1);
  assert.equal(partial.summary.pagesFailed, 1);
  assert.equal(partial.result.status, 1);
  for (const target of ['/error', '/asset']) {
    const empty = crawl(target);
    assert.equal(empty.summary.pagesAudited, 0);
    assert.equal(empty.result.status, 1);
  }
});

test('Action audit preserves literal target names and propagates the gate exit code', async t => {
  const cwd = await temporaryDirectory(t);
  const action = await readFile(path.join(root, 'action.yml'), 'utf8');
  const step = action.split('      run: |\n')[1].split('    - name:')[0];
  assert.doesNotMatch(step, /\$\{\{/);
  for (const name of ['--help', "customer's home page.html"]) {
    await writeFile(path.join(cwd, name), '<button></button>');
    const output = path.join(cwd, 'action-output');
    await writeFile(output, '');
    const result = spawnSync('bash', ['-e', '-c', step], {
      encoding: 'utf8', cwd,
      env: { ...process.env, ACTION_PATH: root, AUDIT_TARGET: name, AUDIT_LANG: 'en',
        AUDIT_STANDARD: 'wcag', AUDIT_MIN_SCORE: '0', AUDIT_FAIL_ON: 'critical',
        RUNNER_TEMP: cwd, GITHUB_OUTPUT: output }
    });
    assert.equal(result.status, 0, result.stderr);
    const outputs = await readFile(output, 'utf8');
    assert.match(outputs, /^code=1$/m);
    const report = outputs.match(/^report=(.+)$/m)[1];
    assert.match(await readFile(report, 'utf8'), /button-name/);
    const enforce = action.match(/run: (exit [^\n]+)/)[1];
    const exit = spawnSync('bash', ['-c', enforce], { env: { AUDIT_EXIT_CODE: '1' } });
    assert.equal(exit.status, 1);
  }
});
