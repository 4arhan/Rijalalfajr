// The Today screen with the position of the five tabs, for "Find your way around".
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'http://localhost:8787';
(async () => {
  const browser = await chromium.launch();
  const login = await (await fetch(BASE + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'demo@rijalalfajr.app', password: 'fajr-demo-1' }) })).json();
  const T = login.token;
  const api = async (p) => (await fetch(BASE + '/api' + p, { headers: { authorization: 'Bearer ' + T } })).json();
  const me = await api('/me');
  const scr = await api(`/mosques/${me.strivers[0].homeMosqueId}/screen`);
  const fake = new Date(scr.window.fajr).getTime() + 12 * 60000;
  const boxes = JSON.parse(fs.readFileSync(__dirname + '/boxes.json', 'utf8'));
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, reducedMotion: 'reduce', timezoneId: 'Europe/London' });
  await ctx.addInitScript(([t]) => { localStorage.setItem('raf.token', t); localStorage.setItem('raf.theme', 'light'); localStorage.setItem('raf.lang', 'en'); localStorage.setItem('raf.install', '1'); }, [T]);
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date(fake) });
  await p.goto(BASE + '/');
  await p.getByText('Your mosque', { exact: true }).waitFor();
  await p.waitForLoadState('networkidle'); await p.waitForTimeout(900);
  const links = p.locator('nav.nav a');
  const names = ['today', 'mosque', 'scan', 'world', 'me'];
  for (let i = 0; i < 5; i++) { const b = await links.nth(i).boundingBox(); boxes['nav.' + names[i]] = { x: b.x, y: b.y, w: b.width, h: b.height }; }
  await p.screenshot({ path: __dirname + '/raw/u-today.png' });
  fs.writeFileSync(__dirname + '/boxes.json', JSON.stringify(boxes, null, 1));
  console.log(names.map((n) => n + ':' + JSON.stringify(boxes['nav.' + n])).join('\n'));
  await browser.close();
})().catch((e) => { console.error('CRASH', e.message.split('\n').slice(0, 5).join('\n')); process.exit(1); });
