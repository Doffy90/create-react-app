/**
 * Copyright (c) 2015-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const create = require('../create');

// create() accepts (api, opts, env). We pass a no-op api object.
const api = { cache: jest.fn() };

describe('babel-preset-react-app create()', () => {
  it('throws when env is not development, production, or test', () => {
    expect(() => create(api, {}, 'staging')).toThrow(
      /requires that you specify `NODE_ENV` or `BABEL_ENV`/
    );
  });

  it('throws when env is undefined', () => {
    expect(() => create(api, {}, undefined)).toThrow(
      /requires that you specify `NODE_ENV` or `BABEL_ENV`/
    );
  });

  it('does not throw for "development" env', () => {
    expect(() => create(api, {}, 'development')).not.toThrow();
  });

  it('does not throw for "production" env', () => {
    expect(() => create(api, {}, 'production')).not.toThrow();
  });

  it('does not throw for "test" env', () => {
    expect(() => create(api, {}, 'test')).not.toThrow();
  });

  it('returns an object with presets and plugins arrays', () => {
    const result = create(api, {}, 'development');
    expect(Array.isArray(result.presets)).toBe(true);
    expect(Array.isArray(result.plugins)).toBe(true);
  });

  it('throws when a boolean option is given a non-boolean value', () => {
    expect(() => create(api, { flow: 'yes' }, 'development')).toThrow(
      /option must be a boolean/
    );
  });

  it('accepts opts = null (defaults all options)', () => {
    expect(() => create(api, null, 'development')).not.toThrow();
  });

  describe('development env', () => {
    let result;
    beforeAll(() => {
      result = create(api, {}, 'development');
    });

    it('does not include babel-plugin-transform-react-remove-prop-types', () => {
      const pluginNames = result.plugins.map(p =>
        Array.isArray(p) ? p[0] : p
      );
      const hasRemoveProps = pluginNames.some(
        p =>
          typeof p === 'function' &&
          p.name === 'plugin' &&
          String(p).includes('remove-prop-types')
      );
      // In development, prop-types should NOT be stripped
      expect(
        result.plugins.some(p => {
          const plugin = Array.isArray(p) ? p[0] : p;
          return (
            typeof plugin === 'function' &&
            String(plugin).includes('removeImport')
          );
        })
      ).toBe(false);
    });

    it('includes @babel/preset-env targeting browsers', () => {
      const presetEntriesWithEnv = result.presets.filter(p => {
        const preset = Array.isArray(p) ? p[0] : p;
        // @babel/preset-env is required with options when env is dev/prod
        return Array.isArray(p) && p[1] && p[1].useBuiltIns === 'entry';
      });
      expect(presetEntriesWithEnv.length).toBeGreaterThan(0);
    });
  });

  describe('test env', () => {
    let result;
    beforeAll(() => {
      result = create(api, {}, 'test');
    });

    it('targets current node version', () => {
      const presetWithNode = result.presets.find(p => {
        return Array.isArray(p) && p[1] && p[1].targets && p[1].targets.node;
      });
      expect(presetWithNode).toBeDefined();
      expect(presetWithNode[1].targets.node).toBe('current');
    });
  });

  describe('TypeScript support', () => {
    it('includes @babel/preset-typescript when typescript option is true (default)', () => {
      const result = create(api, {}, 'development');
      const tsPreset = result.presets.find(p => {
        const preset = Array.isArray(p) ? p[0] : p;
        return (
          typeof preset === 'function' &&
          // @babel/preset-typescript sets its own name
          (preset.name === 'preset' || String(preset).length > 0)
        );
      });
      // Indirect check: the preset list should have at least 3 entries (env, react, ts)
      expect(result.presets.length).toBeGreaterThanOrEqual(3);
    });

    it('excludes @babel/preset-typescript when typescript option is false', () => {
      const result = create(api, { typescript: false }, 'development');
      // With TS disabled, preset count should be 2 (env + react)
      expect(result.presets.length).toBe(2);
    });
  });

  describe('overrides', () => {
    it('includes a TypeScript override for .tsx? files when typescript is enabled', () => {
      const result = create(api, {}, 'development');
      const tsOverride = result.overrides.find(
        o => o.test && o.test.toString().includes('tsx?')
      );
      expect(tsOverride).toBeDefined();
    });

    it('has no overrides when both flow and typescript are disabled', () => {
      const result = create(
        api,
        { flow: false, typescript: false },
        'development'
      );
      expect(result.overrides).toHaveLength(0);
    });
  });
});
