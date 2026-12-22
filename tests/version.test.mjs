import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { VERSION } from '../src/core/version.mjs';

test('release manifests agree with runtime version', async () => {
  async function json(file) {
    return JSON.parse(await readFile(new URL('../' + file, import.meta.url), 'utf8'));
  }
  const registry = await json('server.json');
  const marketplace = await json('.claude-plugin/marketplace.json');
<<<<<<< HEAD
  for (const item of [await json('package.json'), await json('extension/manifest.json'),
=======
  for (const item of [await json('package.json'), await json('extensions/chrome/manifest.json'),
    await json('extensions/firefox/manifest.json'),
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)
    await json('.claude-plugin/plugin.json'), marketplace.plugins[0], registry, ...registry.packages]) {
    assert.equal(item.version, VERSION);
  }
});
