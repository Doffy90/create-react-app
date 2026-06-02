/**
 * Copyright (c) 2015-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const formatWebpackMessages = require('../formatWebpackMessages');

describe('formatWebpackMessages', () => {
  it('returns empty arrays when there are no errors or warnings', () => {
    const result = formatWebpackMessages({ errors: [], warnings: [] });
    expect(result).toEqual({ errors: [], warnings: [] });
  });

  it('formats a plain string error', () => {
    const result = formatWebpackMessages({
      errors: [{ message: './src/index.js\nSome error message' }],
      warnings: [],
    });
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toContain('./src/index.js');
  });

  it('strips webpack module header lines', () => {
    const result = formatWebpackMessages({
      errors: [
        {
          message:
            './src/App.js\nModule build failed (from ./node_modules/babel-loader/lib/index.js):\nActual error',
        },
      ],
      warnings: [],
    });
    expect(result.errors[0]).not.toMatch(/Module build failed \(from/);
    expect(result.errors[0]).toContain('Actual error');
  });

  it('transforms parsing errors into syntax errors', () => {
    const result = formatWebpackMessages({
      errors: [
        { message: './src/App.js\nLine 5:3: Parsing error: Unexpected token' },
      ],
      warnings: [],
    });
    expect(result.errors[0]).toContain('Syntax error: Unexpected token');
  });

  it('transforms CSS SyntaxError into friendly syntax error', () => {
    const result = formatWebpackMessages({
      errors: [
        {
          message:
            './src/App.css\nSyntaxError (5:3) Unexpected token foo\nrest of error',
        },
      ],
      warnings: [],
    });
    expect(result.errors[0]).toContain('Syntax error:');
  });

  it('cleans up named export errors', () => {
    const result = formatWebpackMessages({
      errors: [
        {
          message:
            "./src/App.js\nexport 'foo' was not found in './utils' (module has no exports)",
        },
      ],
      warnings: [],
    });
    expect(result.errors[0]).toContain(
      "Attempted import error: 'foo' is not exported from './utils'."
    );
  });

  it('cleans up default export errors', () => {
    const result = formatWebpackMessages({
      errors: [
        {
          message:
            "./src/App.js\nexport 'default' (imported as 'Utils') was not found in './utils' (module has no exports)",
        },
      ],
      warnings: [],
    });
    expect(result.errors[0]).toContain(
      "Attempted import error: './utils' does not contain a default export (imported as 'Utils')."
    );
  });

  it('suggests installing sass when sass import fails', () => {
    const result = formatWebpackMessages({
      errors: [
        {
          message: "./src/App.js\nModule not found: Cannot find module 'sass'",
        },
      ],
      warnings: [],
    });
    expect(result.errors[0]).toContain('npm install sass');
  });

  it('strips internal non-webpack stack frames', () => {
    const result = formatWebpackMessages({
      errors: [
        {
          message:
            './src/App.js\nSome error\n    at Object.<anonymous> (/home/user/node_modules/foo/index.js:1:1)',
        },
      ],
      warnings: [],
    });
    expect(result.errors[0]).not.toContain(
      'at Object.<anonymous> (/home/user/node_modules'
    );
  });

  it('keeps webpack: stack frames', () => {
    const result = formatWebpackMessages({
      errors: [
        {
          message:
            './src/App.js\nSome error\n    at Object.<anonymous> (webpack://./src/App.js:1:1)',
        },
      ],
      warnings: [],
    });
    expect(result.errors[0]).toContain('webpack://');
  });

  it('filters to only syntax errors when any syntax error exists', () => {
    const result = formatWebpackMessages({
      errors: [
        { message: './src/App.js\nSyntax error: Unexpected token (5:3)' },
        { message: './src/Other.js\nSome other unrelated error' },
      ],
      warnings: [],
    });
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toContain('Syntax error:');
  });

  it('formats warnings the same way as errors', () => {
    const result = formatWebpackMessages({
      errors: [],
      warnings: [{ message: './src/App.js\nSome warning message' }],
    });
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]).toContain('./src/App.js');
  });

  it('handles string message format (not object)', () => {
    const result = formatWebpackMessages({
      errors: ['./src/App.js\nPlain string error'],
      warnings: [],
    });
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toContain('./src/App.js');
  });

  it('strips trailing line number from file name', () => {
    const result = formatWebpackMessages({
      errors: [{ message: './src/App.js 10:5-20\nSome error' }],
      warnings: [],
    });
    expect(result.errors[0]).not.toMatch(/\d+:\d+-\d+/);
  });

  it('cleans up "Module not found: Error:" prefix', () => {
    const result = formatWebpackMessages({
      errors: [
        {
          message:
            './src/App.js\nModule not found: Error: Cannot find file: ./missing.js',
        },
      ],
      warnings: [],
    });
    expect(result.errors[0]).not.toContain('Module not found: Error:');
    expect(result.errors[0]).toContain('Cannot find file:');
  });
});
