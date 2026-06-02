/**
 * Copyright (c) 2015-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const getCacheIdentifier = require('../getCacheIdentifier');

describe('getCacheIdentifier', () => {
  it('returns only the environment string when no packages are given', () => {
    expect(getCacheIdentifier('development', [])).toBe('development');
  });

  it('includes the environment and package name', () => {
    const result = getCacheIdentifier('production', ['jest']);
    expect(result).toMatch(/^production:jest@/);
  });

  it('appends the resolved package version', () => {
    const result = getCacheIdentifier('test', ['jest']);
    // Should look like "test:jest@27.x.x"
    expect(result).toMatch(/^test:jest@\d+\.\d+/);
  });

  it('appends multiple packages in order', () => {
    const result = getCacheIdentifier('development', ['jest', 'react']);
    expect(result).toMatch(/^development:jest@.+:react@/);
  });

  it('silently skips packages that cannot be resolved', () => {
    const result = getCacheIdentifier('test', [
      'this-package-does-not-exist-xyz',
    ]);
    // Should include the package name but no version (just the trailing @)
    expect(result).toBe('test:this-package-does-not-exist-xyz@');
  });

  it('treats null environment as empty string', () => {
    const result = getCacheIdentifier(null, []);
    expect(result).toBe('');
  });

  it('treats undefined environment as empty string', () => {
    const result = getCacheIdentifier(undefined, []);
    expect(result).toBe('');
  });

  it('coerces numeric environment to string', () => {
    const result = getCacheIdentifier(42, []);
    expect(result).toBe('42');
  });
});
