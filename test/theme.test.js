'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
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

function parseColor(str) {
  const s = str.trim();
  const hex = /^#([0-9a-f]{6})$/i.exec(s);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return { rgb: [(n >> 16) & 255, (n >> 8) & 255, n & 255], a: 1 };
  }
  const rgba = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(s);
  if (rgba) {
    return {
      rgb: [Number(rgba[1]), Number(rgba[2]), Number(rgba[3])],
      a: rgba[4] !== undefined ? Number(rgba[4]) : 1,
    };
  }
  throw new Error(`Unsupported color: ${str}`);
}

function composite(fg, bgRgb) {
  return fg.rgb.map((c, i) => Math.round(c * fg.a + bgRgb[i] * (1 - fg.a)));
}

function relativeLuminance(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(rgb1, rgb2) {
  const l1 = relativeLuminance(rgb1);
  const l2 = relativeLuminance(rgb2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

test('xmas crimson text tokens meet WCAG AA 4.5:1 on panel, conflict badge, and spot plate surfaces', () => {
  const root = path.resolve(__dirname, '..');
  const spec = JSON.parse(fs.readFileSync(path.join(root, 'design/themes/xmas.json'), 'utf8'));
  const css = fs.readFileSync(path.join(root, 'design/themes/xmas.css'), 'utf8');
  const rig = fs.readFileSync(path.join(root, 'tools/spot_engine/post/overlay_rig.html'), 'utf8');

  const panel = parseColor(spec.palette['--panel']).rgb;
  const panel2 = parseColor(spec.palette['--panel-2']).rgb;
  const panelHover = parseColor(spec.palette['--panel-hover']).rgb;
  const bg = parseColor(spec.palette['--bg']).rgb;
  const conflictBg = parseColor(spec.palette['--status-conflict-bg']);
  const spotPlate = parseColor(spec.lowerThirds.spot.plateBg);
  const spotCapBg = parseColor(spec.captions.spot.bg);

  const surfaces = [
    ['--panel (#1c201e)', panel],
    ['--panel-2 (#242a27)', panel2],
    ['--panel-hover (#2d3531)', panelHover],
    ['conflict badge on --panel', composite(conflictBg, panel)],
    ['conflict badge on --panel-2', composite(conflictBg, panel2)],
    ['conflict badge on --panel-hover', composite(conflictBg, panelHover)],
    ['spot plate (opaque)', spotPlate.rgb],
    ['spot plate over --bg', composite(spotPlate, bg)],
    ['spot plate over #ffffff', composite(spotPlate, [255, 255, 255])],
  ];

  for (const key of ['--accent-crimson-bright', '--status-conflict-text', '--danger']) {
    const fg = parseColor(spec.palette[key]).rgb;
    for (const [label, surf] of surfaces) {
      const ratio = contrastRatio(fg, surf);
      assert.ok(ratio >= 4.5, `${key} (${spec.palette[key]}) on ${label}: ${ratio.toFixed(2)}:1 < 4.5:1`);
    }
  }

  const spotKicker = parseColor(spec.lowerThirds.spot.kickerColor).rgb;
  for (const [label, surf] of surfaces) {
    const ratio = contrastRatio(spotKicker, surf);
    assert.ok(ratio >= 4.5, `lowerThirds.spot.kickerColor on ${label}: ${ratio.toFixed(2)}:1 < 4.5:1`);
  }

  const spotCapHighlight = parseColor(spec.captions.spot.highlight).rgb;
  for (const [label, surf] of [
    ['spot caption bg over --bg', composite(spotCapBg, bg)],
    ['spot caption bg over #ffffff', composite(spotCapBg, [255, 255, 255])],
  ]) {
    const ratio = contrastRatio(spotCapHighlight, surf);
    assert.ok(ratio >= 4.5, `captions.spot.highlight on ${label}: ${ratio.toFixed(2)}:1 < 4.5:1`);
  }

  // Ensure CSS and overlay_rig.html stay in sync with xmas.json crimson text tokens
  const expected = spec.palette['--accent-crimson-bright'].toLowerCase();
  const cssBright = /--accent-crimson-bright:\s*(#[0-9a-f]{6})/i.exec(css);
  const cssDanger = /--danger:\s*(#[0-9a-f]{6})/i.exec(css);
  const cssSpotKicker = /\.nou-lt--spot\s*\{[^}]*--lt-kicker:\s*(#[0-9a-f]{6})/is.exec(css);
  const cssSpotCapHi = /\.nou-caption--spot\s*\{[^}]*--cap-highlight:\s*(#[0-9a-f]{6})/is.exec(css);
  const rigSpotKicker = /xmas:\s*\{[\s\S]*?spot:\s*\{[^}]*kickerColor:\s*'(#[0-9a-f]{6})'/i.exec(rig);

  assert.equal(cssBright && cssBright[1].toLowerCase(), expected);
  assert.equal(cssDanger && cssDanger[1].toLowerCase(), expected);
  assert.equal(cssSpotKicker && cssSpotKicker[1].toLowerCase(), expected);
  assert.equal(cssSpotCapHi && cssSpotCapHi[1].toLowerCase(), expected);
  assert.equal(rigSpotKicker && rigSpotKicker[1].toLowerCase(), expected);

  // Non-text crimson fills remain unchanged
  assert.equal(spec.palette['--accent-crimson'].toLowerCase(), '#c94a4a');
  assert.equal(spec.lowerThirds.news.accentBar.toLowerCase(), '#c94a4a');
  assert.equal(spec.lowerThirds.amv.ruleColor.toLowerCase(), '#c94a4a');
  assert.equal(spec.captions.news.accent.toLowerCase(), '#c94a4a');
});
