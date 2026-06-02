/**
 * Copyright (c) 2015-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

// Test the exported pure-helper internals by exercising measureFileSizesBeforeBuild
// and the canReadAsset / removeFileNameHash logic indirectly through it.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { measureFileSizesBeforeBuild } = require('../FileSizeReporter');

let tmpDir;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cra-fsr-'));
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe('measureFileSizesBeforeBuild', () => {
  it('resolves with an empty sizes map when the folder is empty', async () => {
    const result = await measureFileSizesBeforeBuild(tmpDir);
    expect(result.root).toBe(tmpDir);
    expect(result.sizes).toEqual({});
  });

  it('resolves with an empty sizes map when the folder does not exist', async () => {
    const missing = path.join(tmpDir, 'nonexistent');
    const result = await measureFileSizesBeforeBuild(missing);
    expect(result.root).toBe(missing);
    expect(result.sizes).toEqual({});
  });

  it('measures .js files', async () => {
    const jsFile = path.join(tmpDir, 'main.abc123.js');
    fs.writeFileSync(jsFile, 'console.log("hello world");');
    const result = await measureFileSizesBeforeBuild(tmpDir);
    // At least one key should be present for a .js file
    expect(Object.keys(result.sizes).length).toBeGreaterThan(0);
  });

  it('measures .css files', async () => {
    const cssFile = path.join(tmpDir, 'main.abc123.css');
    fs.writeFileSync(cssFile, 'body { margin: 0; }');
    const result = await measureFileSizesBeforeBuild(tmpDir);
    expect(Object.keys(result.sizes).length).toBeGreaterThan(0);
  });

  it('ignores service-worker.js files', async () => {
    fs.writeFileSync(
      path.join(tmpDir, 'service-worker.js'),
      'self.skipWaiting()'
    );
    const result = await measureFileSizesBeforeBuild(tmpDir);
    expect(result.sizes).toEqual({});
  });

  it('ignores precache manifest files', async () => {
    fs.writeFileSync(
      path.join(tmpDir, 'precache-manifest.abc123def456.js'),
      'self.__precacheManifest = []'
    );
    const result = await measureFileSizesBeforeBuild(tmpDir);
    expect(result.sizes).toEqual({});
  });

  it('ignores non-js/css files', async () => {
    fs.writeFileSync(path.join(tmpDir, 'logo.png'), 'binary');
    fs.writeFileSync(path.join(tmpDir, 'index.html'), '<html>');
    const result = await measureFileSizesBeforeBuild(tmpDir);
    expect(result.sizes).toEqual({});
  });

  it('strips content hash from the size map key', async () => {
    // Hash is a hex string between dots, e.g. main.abc123de.chunk.js
    const jsFile = path.join(tmpDir, 'main.abc123de.chunk.js');
    fs.writeFileSync(jsFile, 'console.log(1)');
    const result = await measureFileSizesBeforeBuild(tmpDir);
    const keys = Object.keys(result.sizes);
    // The key should NOT contain the hash
    expect(keys.some(k => k.includes('abc123de'))).toBe(false);
    // The key should still identify the file type
    expect(keys.some(k => k.includes('main') && k.endsWith('.js'))).toBe(true);
  });

  it('stores gzip sizes (numbers) for matched files', async () => {
    fs.writeFileSync(
      path.join(tmpDir, 'main.js'),
      'console.log("hello world");'.repeat(100)
    );
    const result = await measureFileSizesBeforeBuild(tmpDir);
    const sizes = Object.values(result.sizes);
    expect(sizes.every(s => typeof s === 'number' && s > 0)).toBe(true);
  });
});
