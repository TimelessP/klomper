// The built page (dist/) in Chromium, without a server: requests are answered from disk, and any other host is refused and reported.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), DIST = path.join(ROOT, 'dist');
export const SIZES = { desktop: [1280, 800], phone: [390, 844], landscape: [844, 390], small: [320, 640], square: [884, 1000], tablet: [1024, 768] };
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain' };

export async function launch({ gpu = false } = {}) {
  let pw; try { pw = createRequire(path.join(process.env.PLAYWRIGHT_DIR || process.cwd(), 'x.js'))('playwright-core'); } catch { throw new Error('playwright-core not found. Install it in a scratch folder and set PLAYWRIGHT_DIR to that folder (see skills/klomper-testing/SKILL.md)'); }
  const executablePath = process.env.CHROME || ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((f) => fs.existsSync(f));
  return pw.chromium.launch({ executablePath, args: [...(gpu ? ['--use-angle=gl', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']), '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
}
let browser = null;
/** settings: laid over the page's own (SET in §4) · rig: a kept machine · wait for: the page has loaded and shows its instruments */
export async function openPage({ size = 'desktop', touch = false, dark = false, gpu = false, settings = { seen: true }, rig = null } = {}) {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) throw new Error('dist/ is missing: npm run build first');
  browser ||= await launch({ gpu }); const [width, height] = Array.isArray(size) ? size : SIZES[size], ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, colorScheme: dark ? 'dark' : 'light', serviceWorkers: 'block' }), errors = [];
  await ctx.addInitScript(([set, kept]) => { if (!localStorage.getItem('klomper/set')) localStorage.setItem('klomper/set', JSON.stringify(set)); if (kept && !localStorage.getItem('klomper/rig')) localStorage.setItem('klomper/rig', JSON.stringify(kept)); }, [settings, rig]);
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname !== 'klomper.local') { errors.push(`asks another host: ${u.href}`); return r.abort(); } const f = path.join(DIST, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname)); if (!f.startsWith(DIST) || !fs.existsSync(f) || u.pathname === '/sw.js') return r.fulfill({ status: 404, body: '' });
    let body = fs.readFileSync(f); if (f.endsWith('index.html')) { const s = body.toString(), i = s.lastIndexOf('GAME.boot();'); if (i < 0) throw new Error('index.html no longer ends with GAME.boot();'); body = `${s.slice(0, i)}window.K = { SIM, GAME, INPUT, CAM, LAYERS, SHEETS, BOARD, TELL, SET, VIEW, RIGV, LAND, R, SOUND };\n${s.slice(i)}`; } return r.fulfill({ body, contentType: TYPES[path.extname(f)] || 'application/octet-stream' }); });
  const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(String(e.stack || e))); page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text().slice(0, 400)); });
  await page.goto('http://klomper.local/'); await page.waitForFunction(() => window.K && K.CAM.want && !document.querySelector('#load:not(.gone)'), null, { timeout: 45000 }); await page.waitForTimeout(400); return { page, ctx, errors };
}
export const close = async () => { await browser?.close(); browser = null; };

/** what a person would see at once: leaked words, a page too wide, text that spills, targets that are small, covered or off the screen */
export const audit = (page) => page.evaluate(() => { const bad = [], W = innerWidth, H = innerHeight, shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }); }, name = (e) => `${e.id ? `#${e.id}` : e.tagName.toLowerCase()} "${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 28)}"`;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const p = w.currentNode.parentElement; if (!/^(script|style)$/i.test(p.tagName) && shown(p) && /\b(undefined|null|NaN)\b|\[object|\$\{/.test(w.currentNode.data)) bad.push(`leaked text in ${name(p)}`); }
  if (document.documentElement.scrollWidth > W + 1) bad.push(`the page is ${document.documentElement.scrollWidth - W} px too wide`); for (const t of document.querySelectorAll('.tile')) { if (!shown(t)) continue; const r = t.getBoundingClientRect(); if (r.left < -1 || r.right > W + 1 || r.bottom > H + 1) bad.push(`${name(t)} sticks out of the screen`); }
  for (const b of document.querySelectorAll('button, a[href], input, [role="slider"]')) { if (!shown(b) || b.closest('[inert]')) continue; const r = b.getBoundingClientRect(); if (b.scrollWidth > b.clientWidth + 2 && b.tagName !== 'INPUT' && getComputedStyle(b).overflowX === 'visible' && getComputedStyle(b).display !== 'inline') bad.push(`text spills out of ${name(b)}`); if (r.width < 40 || r.height < 40) bad.push(`small target ${Math.round(r.width)}x${Math.round(r.height)}: ${name(b)}`);
    const x = r.left + r.width / 2, y = r.top + r.height / 2, box = b.closest('.s-body')?.getBoundingClientRect(); if (box && (y < box.top || y > box.bottom)) continue; if (x < 0 || x > W) { bad.push(`${name(b)} is off the screen`); continue; } if (y < 0 || y > H) continue; const t = document.elementFromPoint(x, y); if (t && !b.contains(t) && !t.contains(b)) bad.push(`${name(b)} is covered by ${name(t)}`); } return [...new Set(bad)]; });
