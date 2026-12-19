# Nou Christmas Theme (`xmas`) — Usage Note

A broadcast-grade Christmas variant of the Nou palette, lower-thirds, and caption styles for **news**, **AMV**, and **spots**.
Follows `DESIGN.md`: opaque graphite-pine surfaces, 1px dividers, matte holly crimson (`#c94a4a`), evergreen pine (`#2d5a43` / `#6eb38c`), and champagne gold (`#e8c070`). No blur halos, neon gradients, or non-essential animations.

## Activation & Toggle

The theme is **OFF by default**. Three modes are supported:

| Mode | Behavior |
| --- | --- |
| `off` (default) | Standard Nou theme. |
| `auto` | Activates `xmas` automatically from **December 1 through December 26** (inclusive, local calendar); standard theme otherwise. |
| `on` / `xmas` | Forces `xmas` on regardless of date. |

### 1. CSS / Web / Electron UI
Include `design/themes/xmas.css` and toggle the attribute on the root element:
```html
<html data-theme="xmas">
```
Use `.nou-lt` (default news) with `.nou-lt--amv` or `.nou-lt--spot` for lower-thirds, and `.nou-caption` with `.nou-caption--amv` or `.nou-caption--spot` for captions.

### 2. Node / JS (`src/theme.js`)
```js
const { resolveTheme, getThemeTokens } = require('./src/theme');

resolveTheme();                           // 'default' (OFF by default)
resolveTheme({ mode: 'auto' });           // 'xmas' on Dec 1-26, else 'default'
resolveTheme({ mode: 'on' });             // 'xmas'
const tokens = getThemeTokens({ mode: 'xmas' });
// tokens.palette, tokens.lowerThirds.{news,amv,spot}, tokens.captions.{news,amv,spot}
```
Environment override: `NOUGEN_THEME=xmas` or `NOUGEN_THEME=auto` (ignored when an explicit `mode` is passed).

### 3. Spot Engine / Overlay Rig (`tools/spot_engine/post/`)
- **Environment**: `NOUGEN_THEME=xmas` (or `auto`) before running `post.py`.
- **Profile JSON**: set `"theme": "xmas"` or `"theme": "auto"` (optional `"theme_date": "YYYY-MM-DD"` for deterministic renders).
- **URL query**: `overlay_rig.html?theme=xmas` (or `?theme=auto`).
- **Lower-thirds data** in `overlay_data.json`:
```json
{
  "theme": "xmas",
  "caption_layout": { "variant": "news" },
  "lower_thirds": [
    { "from": 24, "to": 144, "variant": "news", "kicker": "HOLIDAY BRIEF", "title": "Main Headline", "subtitle": "Desk Update" }
  ]
}
```
Supported `variant` values: `"news"` (holly crimson bar), `"amv"` (champagne gold bar), `"spot"` (evergreen pine bar).

## Files
- `design/themes/xmas.json` — canonical palette, lower-third, and caption tokens.
- `design/themes/xmas.css` — drop-in CSS custom properties and `.nou-lt` / `.nou-caption` classes.
- `src/theme.js` — JS resolver (`resolveTheme`, `isChristmasWindow`, `getThemeTokens`).
- `tools/spot_engine/post/overlay_rig.html` & `post.py` — canvas overlay and post-pass integration.
