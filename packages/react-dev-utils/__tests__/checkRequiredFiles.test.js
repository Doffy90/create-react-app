/**
 * Copyright (c) 2015-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const checkRequiredFiles = require('../checkRequiredFiles');

let tmpDir;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cra-test-'));
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe('checkRequiredFiles', () => {
  it('returns true when all files exist', () => {
    const fileA = path.join(tmpDir, 'index.html');
    const fileB = path.join(tmpDir, 'index.js');
    fs.writeFileSync(fileA, '');
    fs.writeFileSync(fileB, '');

    expect(checkRequiredFiles([fileA, fileB])).toBe(true);
  });

  it('returns true for an empty file list', () => {
    expect(checkRequiredFiles([])).toBe(true);
  });

  it('returns false when a file does not exist', () => {
    const missing = path.join(tmpDir, 'missing.js');
    expect(checkRequiredFiles([missing])).toBe(false);
  });

  it('returns false when only the second file is missing', () => {
    const existing = path.join(tmpDir, 'index.html');
    const missing = path.join(tmpDir, 'missing.js');
    fs.writeFileSync(existing, '');

    expect(checkRequiredFiles([existing, missing])).toBe(false);
  });

  it('returns false when the first file is missing', () => {
    const missing = path.join(tmpDir, 'missing.html');
    const existing = path.join(tmpDir, 'index.js');
    fs.writeFileSync(existing, '');

    expect(checkRequiredFiles([missing, existing])).toBe(false);
  });

  it('logs a descriptive message when a file is missing', () => {
    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    const missing = path.join(tmpDir, 'App.js');

    checkRequiredFiles([missing]);

    const allOutput = spy.mock.calls.flat().join('\n');
    expect(allOutput).toContain('App.js');
    expect(allOutput).toContain(tmpDir);

    spy.mockRestore();
  });
});
