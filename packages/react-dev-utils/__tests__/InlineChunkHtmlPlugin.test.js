/**
 * Copyright (c) 2015-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const InlineChunkHtmlPlugin = require('../InlineChunkHtmlPlugin');

const makePlugin = (tests = [/runtime/]) =>
  new InlineChunkHtmlPlugin({}, tests);

describe('InlineChunkHtmlPlugin – getInlinedTag', () => {
  const assets = {
    'runtime.js': { source: () => 'console.log("runtime")' },
    'main.js': { source: () => 'console.log("main")' },
  };

  it('returns non-script tags unchanged', () => {
    const plugin = makePlugin();
    const tag = { tagName: 'link', attributes: { rel: 'stylesheet' } };
    expect(plugin.getInlinedTag('', assets, tag)).toBe(tag);
  });

  it('returns script tags without a src unchanged', () => {
    const plugin = makePlugin();
    const tag = { tagName: 'script', innerHTML: 'alert(1)' };
    expect(plugin.getInlinedTag('', assets, tag)).toBe(tag);
  });

  it('returns tag unchanged when no test pattern matches', () => {
    const plugin = makePlugin([/vendor/]);
    const tag = { tagName: 'script', attributes: { src: 'runtime.js' } };
    expect(plugin.getInlinedTag('', assets, tag)).toBe(tag);
  });

  it('returns tag unchanged when asset is not found', () => {
    const plugin = makePlugin([/missing/]);
    const tag = {
      tagName: 'script',
      attributes: { src: 'missing-chunk.js' },
    };
    expect(plugin.getInlinedTag('', assets, tag)).toBe(tag);
  });

  it('inlines script content when the src matches a test pattern', () => {
    const plugin = makePlugin([/runtime/]);
    const tag = { tagName: 'script', attributes: { src: 'runtime.js' } };
    const result = plugin.getInlinedTag('', assets, tag);
    expect(result).toEqual({
      tagName: 'script',
      innerHTML: 'console.log("runtime")',
      closeTag: true,
    });
  });

  it('strips publicPath prefix before matching the script name', () => {
    const plugin = makePlugin([/runtime/]);
    const tag = {
      tagName: 'script',
      attributes: { src: '/static/js/runtime.js' },
    };
    const assetsWithPath = {
      'runtime.js': { source: () => 'inlined' },
    };
    const result = plugin.getInlinedTag('/static/js/', assetsWithPath, tag);
    expect(result.innerHTML).toBe('inlined');
  });

  it('inlines using a RegExp test pattern', () => {
    const plugin = makePlugin([/^main\./]);
    const tag = { tagName: 'script', attributes: { src: 'main.abc123.js' } };
    const assetsWithHash = {
      'main.abc123.js': { source: () => 'main bundle' },
    };
    const result = plugin.getInlinedTag('', assetsWithHash, tag);
    expect(result.innerHTML).toBe('main bundle');
  });
});

describe('InlineChunkHtmlPlugin – constructor', () => {
  it('stores the htmlWebpackPlugin reference', () => {
    const fakePlugin = { getHooks: jest.fn() };
    const plugin = new InlineChunkHtmlPlugin(fakePlugin, [/runtime/]);
    expect(plugin.htmlWebpackPlugin).toBe(fakePlugin);
  });

  it('stores the tests array', () => {
    const tests = [/runtime/, /chunk/];
    const plugin = new InlineChunkHtmlPlugin({}, tests);
    expect(plugin.tests).toBe(tests);
  });
});
