// The printed poster and a member card on their own, as paper.
const { chromium } = require('playwright');
const BASE = 'http://localhost:8787';
(async () => {
  const browser = await chromium.launch();
  const login = await (await fetch(BASE + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'demo@rijalalfajr.app', password: 'fajr-demo-1' }) })).json();
  const me = await (await fetch(BASE + '/api/me', { headers: { authorization: 'Bearer ' + login.token } })).json();
  const home = me.strivers[0].homeMosqueId;
  const ctx = await browser.newContext({ viewport: { width: 520, height: 1000 }, deviceScaleFactor: 2.5, reducedMotion: 'reduce' });
  await ctx.addInitScript(([t]) => { localStorage.setItem('raf.token', t); localStorage.setItem('raf.theme', 'light'); localStorage.setItem('raf.lang', 'en'); }, [login.token]);
  const p = await ctx.newPage();
  await p.goto(`${BASE}/manage/${home}/print`);
  await p.locator('.sheet-print img').waitFor();
  await p.waitForTimeout(600);
  await p.locator('.sheet-print').screenshot({ path: __dirname + '/raw/poster-sheet.png' });
  await p.getByRole('button', { name: /Member cards/ }).click();
  await p.locator('.pcard img').first().waitFor();
  await p.waitForTimeout(500);
  await p.locator('.pcard').nth(0).screenshot({ path: __dirname + '/raw/card1.png' });
  await p.locator('.pcard').nth(3).screenshot({ path: __dirname + '/raw/card2.png' });
  await browser.close();
  console.log('ok');
})();
