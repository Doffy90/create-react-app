/**
 * Copyright (c) 2015-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const printBuildError = require('../printBuildError');

let consoleSpy;

beforeEach(() => {
  consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  consoleSpy.mockRestore();
});

describe('printBuildError', () => {
  it('prints the error message for a plain error', () => {
    printBuildError(new Error('Build failed'));
    const output = consoleSpy.mock.calls.flat().join('\n');
    expect(output).toContain('Build failed');
  });

  it('prints a helpful Terser message when stack contains "from Terser"', () => {
    const err = new Error('SomeModule from Terser');
    err.stack =
      'Error: SomeModule from Terser\n' +
      '    Unexpected token [/path/to/file.js:10,5][some context]';
    printBuildError(err);
    const output = consoleSpy.mock.calls.flat().join('\n');
    expect(output).toContain('Failed to minify the code from this file');
    expect(output).toContain('/path/to/file.js');
  });

  it('falls back to bundle-level minify message when Terser stack is unparseable', () => {
    const err = new Error('from Terser');
    err.stack = 'Error: from Terser\n    at unmatched stack frame';
    printBuildError(err);
    const output = consoleSpy.mock.calls.flat().join('\n');
    expect(output).toContain('Failed to minify the bundle');
  });

  it('prints a link to the minify help page for Terser errors', () => {
    const err = new Error('from Terser');
    err.stack =
      'Error: from Terser\n' +
      '    Unexpected token [/path/to/file.js:1,0][ctx]';
    printBuildError(err);
    const output = consoleSpy.mock.calls.flat().join('\n');
    expect(output).toContain('https://cra.link/failed-to-minify');
  });

  it('prints the raw error when err has no message property', () => {
    printBuildError('string error');
    const output = consoleSpy.mock.calls.flat().join('\n');
    expect(output).toContain('string error');
  });

  it('handles null without throwing', () => {
    expect(() => printBuildError(null)).not.toThrow();
  });

  it('handles undefined without throwing', () => {
    expect(() => printBuildError(undefined)).not.toThrow();
  });

  it('omits line:column suffix when column is 0', () => {
    const err = new Error('from Terser');
    err.stack =
      'Error: from Terser\n' +
      '    Unexpected token [/path/to/file.js:10,0][ctx]';
    printBuildError(err);
    const output = consoleSpy.mock.calls.flat().join('\n');
    // column 0 should not appear as ":0" after the line number
    expect(output).not.toMatch(/file\.js:10:0/);
    expect(output).toContain('file.js:10');
  });
});
