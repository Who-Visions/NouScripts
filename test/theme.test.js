'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { isChristmasWindow, resolveTheme, getThemeTokens, XMAS_SPEC } = require('../src/theme');

test('Christmas theme is OFF by default even during December', () => {
  assert.equal(resolveTheme({ date: '2026-12-25', env: {} }), 'default');
  assert.equal(resolveTheme({ mode: 'off', date: '2026-12-25', env: {} }), 'default');
});

test('Christmas date window is Dec 1 through Dec 26 inclusive', () => {
  assert.equal(isChristmasWindow('2026-11-30'), false);
  assert.equal(isChristmasWindow('2026-12-01'), true);
  assert.equal(isChristmasWindow('2026-12-19'), true);
  assert.equal(isChristmasWindow('2026-12-25'), true);
  assert.equal(isChristmasWindow('2026-12-26'), true);
  assert.equal(isChristmasWindow('2026-12-27'), false);
  assert.equal(isChristmasWindow('2027-01-01'), false);
});

test('auto mode activates xmas only inside Dec 1-26', () => {
  assert.equal(resolveTheme({ mode: 'auto', date: '2026-11-30', env: {} }), 'default');
  assert.equal(resolveTheme({ mode: 'auto', date: '2026-12-01', env: {} }), 'xmas');
  assert.equal(resolveTheme({ mode: 'auto', date: '2026-12-26', env: {} }), 'xmas');
  assert.equal(resolveTheme({ mode: 'auto', date: '2026-12-27', env: {} }), 'default');
});

test('explicit on/xmas toggle works regardless of date and env override works', () => {
  assert.equal(resolveTheme({ mode: 'on', date: '2026-07-04', env: {} }), 'xmas');
  assert.equal(resolveTheme({ mode: 'xmas', date: '2026-07-04', env: {} }), 'xmas');
  assert.equal(resolveTheme({ date: '2026-07-04', env: { NOUGEN_THEME: 'xmas' } }), 'xmas');
  assert.equal(resolveTheme({ date: '2026-12-10', env: { NOUGEN_THEME: 'auto' } }), 'xmas');
  assert.equal(resolveTheme({ date: '2026-06-10', env: { NOUGEN_THEME: 'auto' } }), 'default');
});

test('xmas token bundle includes palette, lowerThirds, and captions for news, amv, and spot', () => {
  assert.equal(XMAS_SPEC.defaultMode, 'off');
  const tokens = getThemeTokens({ mode: 'xmas' });
  assert.equal(tokens.name, 'xmas');
  assert.ok(tokens.palette['--accent-crimson']);
  assert.ok(tokens.palette['--accent-pine']);
  assert.ok(tokens.palette['--accent-gold']);
  for (const variant of ['news', 'amv', 'spot']) {
    assert.ok(tokens.lowerThirds[variant].accentBar);
    assert.ok(tokens.lowerThirds[variant].plateBg);
    assert.ok(tokens.captions[variant].bg);
    assert.ok(tokens.captions[variant].text);
  }
});
