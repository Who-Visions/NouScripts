'use strict';

const fs = require('fs');
const path = require('path');

const XMAS_SPEC_PATH = path.join(__dirname, '..', 'design', 'themes', 'xmas.json');
const XMAS_SPEC = JSON.parse(fs.readFileSync(XMAS_SPEC_PATH, 'utf8'));

const DEFAULT_THEME = {
  name: 'default',
  palette: {
    '--bg': '#141414',
    '--panel': '#202020',
    '--panel-solid': '#202020',
    '--panel-2': '#282828',
    '--panel-hover': '#333333',
    '--line': '#2f2f3a',
    '--line-subtle': '#24242e',
    '--text': '#f2eee6',
    '--muted': '#bdb8ad',
    '--faint': '#827d73',
    '--accent-gold': '#e8b86d',
    '--accent-iris': '#bc8cff',
    '--accent-green': '#a9c79b',
    '--danger': '#ffb4ab',
    '--warn': '#e8b86d',
    '--focus': '#e8b86d',
    '--control-ink': '#141414',
  },
  lowerThirds: {
    news: {
      plateBg: 'rgba(20, 20, 20, 0.94)',
      plateBorder: '#2f2f3a',
      accentBar: '#e8b86d',
      kickerColor: '#e8b86d',
      titleColor: '#f2eee6',
      subtitleColor: '#bdb8ad',
      ruleColor: '#2f2f3a',
    },
    amv: {
      plateBg: 'rgba(20, 20, 20, 0.88)',
      plateBorder: '#bc8cff',
      accentBar: '#bc8cff',
      kickerColor: '#bc8cff',
      titleColor: '#f2eee6',
      subtitleColor: '#bdb8ad',
      ruleColor: '#2f2f3a',
    },
    spot: {
      plateBg: 'rgba(24, 24, 26, 0.94)',
      plateBorder: '#2f2f3a',
      accentBar: '#a9c79b',
      kickerColor: '#e8b86d',
      titleColor: '#f2eee6',
      subtitleColor: '#bdb8ad',
      ruleColor: '#2f2f3a',
    },
  },
  captions: {
    news: {
      bg: 'rgba(0, 0, 0, 0.55)',
      border: 'transparent',
      accent: '#e8b86d',
      text: '#ffffff',
      highlight: '#e8b86d',
    },
    amv: {
      bg: 'rgba(0, 0, 0, 0.55)',
      border: 'transparent',
      accent: '#bc8cff',
      text: '#ffffff',
      highlight: '#bc8cff',
    },
    spot: {
      bg: 'rgba(0, 0, 0, 0.55)',
      border: 'transparent',
      accent: '#a9c79b',
      text: '#ffffff',
      highlight: '#e8b86d',
    },
  },
};

const THEMES = {
  default: DEFAULT_THEME,
  xmas: XMAS_SPEC,
};

/**
 * Returns true if `date` falls within the Christmas window (Dec 1–26 inclusive, local calendar).
 * @param {Date|string} [date]
 * @returns {boolean}
 */
function isChristmasWindow(date = new Date()) {
  const d = typeof date === 'string' ? parseLocalDate(date) : date;
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return false;
  const { month, startDay, endDay } = XMAS_SPEC.dateWindow;
  return d.getMonth() + 1 === month && d.getDate() >= startDay && d.getDate() <= endDay;
}

function parseLocalDate(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str).trim());
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return new Date(str);
}

/**
 * Resolve active theme name ('default' | 'xmas').
 * OFF by default. Accepts mode: 'off' | 'auto' | 'on' | 'xmas' | 'default'.
 * @param {object} [opts]
 * @param {string} [opts.mode] - explicit toggle ('off' | 'auto' | 'on' | 'xmas' | 'default')
 * @param {Date|string} [opts.date] - date for 'auto' window check (Dec 1–26)
 * @param {object} [opts.env] - environment map (checks NOUGEN_THEME when mode is omitted)
 * @returns {'default'|'xmas'}
 */
function resolveTheme({ mode, date = new Date(), env = process.env } = {}) {
  const raw = (mode ?? (env && env.NOUGEN_THEME) ?? 'off').toString().trim().toLowerCase();
  if (raw === 'on' || raw === 'xmas') return 'xmas';
  if (raw === 'auto') return isChristmasWindow(date) ? 'xmas' : 'default';
  return 'default';
}

/**
 * Return the full token bundle for the resolved theme.
 */
function getThemeTokens(opts = {}) {
  const name = resolveTheme(opts);
  return { ...THEMES[name], name };
}

module.exports = {
  THEMES,
  XMAS_SPEC,
  isChristmasWindow,
  resolveTheme,
  getThemeTokens,
};
