// Controlroom: Playwright shots of one URL, used by the web and url types.
// Env: BASE_URL, PATHS (JSON array), OUT_DIR. Run with NODE_PATH pointing at an install of playwright.
// A PATHS entry is "/route" (whole page) or {"path": "/route", "name": "settings-dialog", "selector": ".dialog", "click": "#open"}:
// the optional click opens the changed view, and the selector crops the shot to the changed area (with padding).
// "size" picks a named size from SIZES (JSON: name -> {width, height, scale}): full (default, 2560x1440 pixels), crop (default
// when a selector is set), mobile (use it when the mobile layout changes); a size other than full or crop adds "-<size>" to the file name.
const { chromium } = require('playwright');
const slug = (s) => s.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
(async () => {
  const b = await chromium.launch();
  const sizes = JSON.parse(process.env.SIZES || '{"full":{"width":1440,"height":810,"scale":1.7778},"crop":{"width":1440,"height":900,"scale":2}}');
  for (const e of JSON.parse(process.env.PATHS || '["/"]')) {
    const o = typeof e === 'string' ? { path: e } : e;
    const sz = o.size || (o.selector ? 'crop' : 'full');
    if (!sizes[sz]) throw new Error(`unknown size: ${sz}`);
    const c = await b.newContext({ viewport: { width: sizes[sz].width, height: sizes[sz].height }, deviceScaleFactor: sizes[sz].scale });
    const p = await c.newPage();
    await p.goto(process.env.BASE_URL.replace(/\/$/, '') + o.path, { waitUntil: 'networkidle' });
    if (o.click) await p.click(o.click);
    const name = (o.name ? slug(o.name) : (o.path === '/' ? 'home' : slug(o.path))) + (sz === 'full' || sz === 'crop' ? '' : `-${slug(sz)}`);
    const file = `${process.env.OUT_DIR}/web-${name}.png`;
    if (o.selector) {
      const box = await p.locator(o.selector).first().boundingBox();
      if (!box) throw new Error(`selector not found: ${o.selector}`);
      const pad = 24, x = Math.max(0, box.x - pad), y = Math.max(0, box.y - pad);
      await p.screenshot({ path: file, fullPage: true, clip: { x, y, width: box.width + 2 * pad, height: box.height + 2 * pad } });
    } else await p.screenshot({ path: file, fullPage: true });
    await c.close();
  }
  await b.close();
})();
