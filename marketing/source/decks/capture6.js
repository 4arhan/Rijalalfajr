// Shots that show the site's address, taken as if on rijalalfajr.app, and "my card" with a working camera behind it.
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'http://localhost:8787';
const SITE = 'https://rijalalfajr.app';
const RAW = __dirname + '/raw/';
(async () => {
  const login = await (await fetch(BASE + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'demo@rijalalfajr.app', password: 'fajr-demo-1' }) })).json();
  const T = login.token;
  const api = async (p) => (await fetch(BASE + '/api' + p, { headers: { authorization: 'Bearer ' + T } })).json();
  const me = await api('/me');
  const home = me.strivers[0].homeMosqueId;
  const scr = await api(`/mosques/${home}/screen`);
  const fake = new Date(scr.window.fajr).getTime() + 12 * 60000;
  const init = ([t]) => {
    localStorage.setItem('raf.token', t); localStorage.setItem('raf.theme', 'light'); localStorage.setItem('raf.lang', 'en'); localStorage.setItem('raf.install', '1');
    const real = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (...a) { window.__drawn = this.toDataURL('image/png'); return real.apply(this, a); };
  };

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, reducedMotion: 'reduce', timezoneId: 'Europe/London', serviceWorkers: 'block' });
  await ctx.route(SITE + '/**', async (route) => {
    const req = route.request();
    const r = await fetch(req.url().replace(SITE, BASE), { method: req.method(), headers: { ...req.headers(), host: 'localhost:8787' }, body: req.postData() ?? undefined });
    const body = Buffer.from(await r.arrayBuffer());
    const headers = {}; r.headers.forEach((v, k) => { if (!['content-encoding', 'content-length', 'transfer-encoding'].includes(k)) headers[k] = v; });
    await route.fulfill({ status: r.status, headers, body });
  });
  await ctx.addInitScript(init, [T]);
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date(fake) });
  const drawn = async (name) => {
    await p.waitForFunction(() => window.__drawn, null, { timeout: 15000 });
    const url = await p.evaluate(() => window.__drawn);
    fs.writeFileSync(RAW + name + '.png', Buffer.from(url.split(',')[1], 'base64'));
    await p.evaluate(() => { window.__drawn = null; });
    console.log('·', name);
  };
  await p.goto(SITE + '/me'); await p.getByText('My patterns').waitFor(); await p.waitForTimeout(800);
  await p.getByRole('button', { name: /Share my streak/ }).click();
  await drawn('u-streakcard');
  await p.goto(SITE + `/manage/${home}`); await p.getByText('Attendance list').waitFor(); await p.waitForTimeout(800);
  await p.getByRole('button', { name: /Weekly poster/ }).click();
  await drawn('a-weekly');
  await p.goto(SITE + `/manage/${home}`); await p.getByText('Attendance list').waitFor(); await p.waitForTimeout(800);
  await p.getByRole('button', { name: /Share your leaderboard/ }).click();
  await p.getByRole('dialog').waitFor(); await p.waitForTimeout(600);
  await p.screenshot({ path: RAW + 'a-share.png' }); console.log('· a-share');
  await browser.close();

  const cam = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${__dirname}/cam.y4m`] });
  const c2 = await cam.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, reducedMotion: 'reduce', permissions: ['camera'], timezoneId: 'Europe/London' });
  await c2.addInitScript(([t]) => {
    localStorage.setItem('raf.token', t); localStorage.setItem('raf.theme', 'light'); localStorage.setItem('raf.lang', 'en'); localStorage.setItem('raf.install', '1');
    delete window.BarcodeDetector;
    const real = CanvasRenderingContext2D.prototype.getImageData;
    CanvasRenderingContext2D.prototype.getImageData = function (x, y, w, h) { real.call(this, x, y, 1, 1); return new ImageData(w, h); };
  }, [T]);
  const cp = await c2.newPage();
  await cp.goto(BASE + '/checkin');
  await cp.locator('video').waitFor();
  await cp.waitForTimeout(2000);
  await cp.getByRole('button', { name: /Show my card instead/ }).click();
  await cp.getByRole('dialog').locator('img').first().waitFor();
  await cp.waitForTimeout(700);
  await cp.screenshot({ path: RAW + 'u-card.png' }); console.log('· u-card');
  await cam.close();
})().catch((e) => { console.error('CRASH', e.message.split('\n').slice(0, 5).join('\n')); process.exit(1); });
