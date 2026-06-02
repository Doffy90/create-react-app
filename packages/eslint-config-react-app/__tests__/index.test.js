/**
 * Copyright (c) 2015-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

// The eslint-patch is designed to run inside ESLint's module resolution context.
// Mock it so the config files can be loaded standalone in unit tests.
jest.mock('@rushstack/eslint-patch/modern-module-resolution', () => {});

const config = require('../index');
const baseConfig = require('../base');
const jestConfig = require('../jest');

describe('eslint-config-react-app base config', () => {
  it('exports an object', () => {
    expect(typeof baseConfig).toBe('object');
  });

  it('sets root: true', () => {
    expect(baseConfig.root).toBe(true);
  });

  it('uses @babel/eslint-parser', () => {
    expect(baseConfig.parser).toBe('@babel/eslint-parser');
  });

  it('enables browser, commonjs, es6, jest, and node environments', () => {
    expect(baseConfig.env.browser).toBe(true);
    expect(baseConfig.env.commonjs).toBe(true);
    expect(baseConfig.env.es6).toBe(true);
    expect(baseConfig.env.jest).toBe(true);
    expect(baseConfig.env.node).toBe(true);
  });

  it('sets sourceType to module', () => {
    expect(baseConfig.parserOptions.sourceType).toBe('module');
  });
});

describe('eslint-config-react-app main config', () => {
  it('exports an object', () => {
    expect(typeof config).toBe('object');
  });

  it('extends base config', () => {
    expect(config.extends).toBeDefined();
  });

  it('registers required plugins', () => {
    expect(config.plugins).toContain('import');
    expect(config.plugins).toContain('jsx-a11y');
    expect(config.plugins).toContain('react-hooks');
  });

  it('defines rules as an object', () => {
    expect(typeof config.rules).toBe('object');
  });

  it('sets react-hooks/rules-of-hooks to error', () => {
    expect(config.rules['react-hooks/rules-of-hooks']).toBe('error');
  });

  it('sets react-hooks/exhaustive-deps to warn', () => {
    expect(config.rules['react-hooks/exhaustive-deps']).toBe('warn');
  });

  it('bans import/no-webpack-loader-syntax at error level', () => {
    expect(config.rules['import/no-webpack-loader-syntax']).toBe('error');
  });

  it('sets no-undef to error', () => {
    expect(config.rules['no-undef']).toBe('error');
  });

  it('restricts confusing browser globals', () => {
    const rule = config.rules['no-restricted-globals'];
    expect(Array.isArray(rule)).toBe(true);
    expect(rule[0]).toBe('error');
    // Should include at least one known confusing global
    expect(rule).toContain('event');
  });

  it('restricts require.ensure in favour of import()', () => {
    const rule = config.rules['no-restricted-properties'];
    expect(Array.isArray(rule)).toBe(true);
    const requireEnsure = rule.find(
      r => r && r.object === 'require' && r.property === 'ensure'
    );
    expect(requireEnsure).toBeDefined();
  });

  it('includes a TypeScript override', () => {
    const tsOverride = config.overrides.find(
      o => o.files && o.files.includes('**/*.ts?(x)')
    );
    expect(tsOverride).toBeDefined();
    expect(tsOverride.parser).toBe('@typescript-eslint/parser');
  });

  it('TypeScript override disables no-undef (handled by tsc)', () => {
    const tsOverride = config.overrides.find(
      o => o.files && o.files.includes('**/*.ts?(x)')
    );
    expect(tsOverride.rules['no-undef']).toBe('off');
  });
});

describe('eslint-config-react-app jest config', () => {
  it('exports an object', () => {
    expect(typeof jestConfig).toBe('object');
  });

  it('registers jest and testing-library plugins', () => {
    expect(jestConfig.plugins).toContain('jest');
    expect(jestConfig.plugins).toContain('testing-library');
  });

  it('has an override for test files', () => {
    const testOverride = jestConfig.overrides[0];
    expect(testOverride.files).toBeDefined();
    expect(testOverride.files.some(f => f.includes('__tests__'))).toBe(true);
  });

  it('sets jest/no-identical-title to error', () => {
    const rules = jestConfig.overrides[0].rules;
    expect(rules['jest/no-identical-title']).toBe('error');
  });

  it('sets jest/valid-expect to error', () => {
    const rules = jestConfig.overrides[0].rules;
    expect(rules['jest/valid-expect']).toBe('error');
  });

  it('sets testing-library/no-debugging-utils to error', () => {
    const rules = jestConfig.overrides[0].rules;
    expect(rules['testing-library/no-debugging-utils']).toBe('error');
  });

  it('enables jest/globals environment in test files', () => {
    const testOverride = jestConfig.overrides[0];
    expect(testOverride.env['jest/globals']).toBe(true);
  });
});
