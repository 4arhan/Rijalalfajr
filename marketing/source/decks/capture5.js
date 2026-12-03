// New screens for the audience packs: what a worshipper sees, and the admin's sharing tools.
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'http://localhost:8787';
const RAW = __dirname + '/raw/';
const only = process.argv[2] ? process.argv[2].split(',') : null;
const want = (n) => !only || only.includes(n);
(async () => {
  const browser = await chromium.launch();
  const login = await (await fetch(BASE + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'demo@rijalalfajr.app', password: 'fajr-demo-1' }) })).json();
  const T = login.token;
  const api = async (p, o = {}) => (await fetch(BASE + '/api' + p, { method: o.method ?? (o.body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', authorization: 'Bearer ' + T }, body: o.body ? JSON.stringify(o.body) : undefined })).json();
  const me = await api('/me');
  const home = me.strivers[0].homeMosqueId;
  const scr = await api(`/mosques/${home}/screen`);
  if (!scr.window.inWindow) throw new Error('not inside the Fajr window');
  const fake = new Date(scr.window.fajr).getTime() + 12 * 60000;
  const boxes = JSON.parse(fs.readFileSync(__dirname + '/boxes.json', 'utf8'));
  const box = async (name, locator) => { const b = await locator.first().boundingBox(); if (!b) throw new Error('no box for ' + name); boxes[name] = { x: b.x, y: b.y, w: b.width, h: b.height }; };

  const open = async (opts = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: opts.h ?? 800 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, reducedMotion: 'reduce', timezoneId: 'Europe/London' });
    await ctx.addInitScript(([t]) => {
      if (t) localStorage.setItem('raf.token', t); localStorage.setItem('raf.theme', 'light'); localStorage.setItem('raf.lang', 'en'); localStorage.setItem('raf.install', '1');
      const real = HTMLCanvasElement.prototype.toBlob;
      HTMLCanvasElement.prototype.toBlob = function (...a) { window.__drawn = this.toDataURL('image/png'); return real.apply(this, a); };
    }, [opts.signedOut ? '' : T]);
    const page = await ctx.newPage();
    await page.clock.install({ time: new Date(fake + (opts.shift ?? 0)) });
    page.on('pageerror', (e) => console.log('  pageerror', String(e).slice(0, 160)));
    return page;
  };
  const go = async (page, path, ready) => { await page.goto(BASE + path); if (ready) await ready(); await page.waitForLoadState('networkidle'); await page.waitForTimeout(700); };
  const shot = async (page, name) => { await page.waitForTimeout(400); await page.screenshot({ path: RAW + name + '.png' }); console.log('·', name); };
  const scrollTo = async (page, text, up = 96) => {
    await page.getByText(text, { exact: true }).first().evaluate((el, up) => { el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -up); }, up);
    await page.waitForTimeout(450);
  };
  const drawn = async (page, name) => {
    await page.waitForFunction(() => window.__drawn, null, { timeout: 15000 });
    const url = await page.evaluate(() => window.__drawn);
    fs.writeFileSync(RAW + name + '.png', Buffer.from(url.split(',')[1], 'base64'));
    await page.evaluate(() => { window.__drawn = null; });
    console.log('·', name, '(drawn)');
  };
  const tryIt = async (name, fn) => { if (!want(name)) return; try { await fn(); } catch (e) { console.log('FAILED', name, e.message.split('\n')[0]); } };

  // ---------- worshipper ----------
  let p = await open();
  await tryIt('u-awake', async () => {
    await go(p, '/', () => p.getByText('Your mosque', { exact: true }).waitFor());
    await box('awake.card', p.locator('.card.awake'));
    await shot(p, 'u-awake');
  });
  await tryIt('u-week', async () => {
    await go(p, '/', () => p.getByText('Your mosque', { exact: true }).waitFor());
    await scrollTo(p, 'My week');
    await shot(p, 'u-week');
  });
  await tryIt('u-find', async () => {
    await go(p, '/find', () => p.locator('.list .item').first().waitFor());
    await shot(p, 'u-find');
  });
  await tryIt('u-buddies', async () => {
    await go(p, '/buddies', () => p.getByText('Your code').waitFor());
    await shot(p, 'u-buddies');
  });
  await tryIt('u-review', async () => {
    await go(p, '/review', () => p.getByText('Month by month').waitFor());
    await shot(p, 'u-review');
  });
  await tryIt('u-me', async () => {
    await go(p, '/me', () => p.getByText('My patterns').waitFor());
    await shot(p, 'u-me');
  });
  await tryIt('u-patterns', async () => {
    await go(p, '/me', () => p.getByText('My patterns').waitFor());
    await scrollTo(p, 'My patterns');
    await shot(p, 'u-patterns');
  });
  await tryIt('u-privacy', async () => {
    await go(p, '/me', () => p.getByText('My patterns').waitFor());
    await scrollTo(p, 'My weekly goal');
    await box('privacy.goal', p.getByText('My weekly goal', { exact: true }));
    await box('privacy.lang', p.getByText('Language', { exact: true }));
    await box('privacy.hide', p.getByText('Hide my name on leaderboards', { exact: true }));
    await shot(p, 'u-privacy');
  });
  await tryIt('u-a2hs', async () => {
    await go(p, '/me', () => p.getByText('My patterns').waitFor());
    await p.getByRole('button', { name: /Add to your home screen/ }).click();
    await p.getByRole('dialog').waitFor();
    await shot(p, 'u-a2hs');
    await p.keyboard.press('Escape');
  });
  await tryIt('u-squads', async () => {
    await go(p, '/mosque', () => p.locator('.podium .who').first().waitFor());
    await scrollTo(p, 'Squads');
    await shot(p, 'u-squads');
  });
  await tryIt('u-families', async () => {
    await go(p, '/mosque', () => p.locator('.podium .who').first().waitFor());
    await scrollTo(p, 'Families');
    await shot(p, 'u-families');
  });
  await tryIt('u-card', async () => {
    await go(p, '/checkin', () => p.getByText('How it works').waitFor());
    await p.getByRole('button', { name: /Show my card instead/ }).click();
    await p.getByRole('dialog').locator('img').first().waitFor();
    await shot(p, 'u-card');
  });
  await tryIt('u-prizes', async () => {
    await go(p, '/mosque?tab=prizes', () => p.getByText('Prize wish-list').first().waitFor());
    await shot(p, 'u-prizes');
  });
  await tryIt('u-rules', async () => {
    await go(p, '/privacy', () => p.getByText('What we store').waitFor());
    await shot(p, 'u-rules');
  });
  await tryIt('u-streakcard', async () => {
    await go(p, '/me', () => p.getByText('My patterns').waitFor());
    await p.getByRole('button', { name: /Share my streak/ }).click();
    await drawn(p, 'u-streakcard');
  });

  // ---------- admin ----------
  await tryIt('a-weekly', async () => {
    await go(p, `/manage/${home}`, () => p.getByText('Attendance list').waitFor());
    await p.getByRole('button', { name: /Weekly poster/ }).click();
    await drawn(p, 'a-weekly');
  });
  await tryIt('a-share', async () => {
    await go(p, `/manage/${home}`, () => p.getByText('Attendance list').waitFor());
    await p.getByRole('button', { name: /Share your leaderboard/ }).click();
    await p.getByRole('dialog').waitFor();
    await shot(p, 'a-share');
  });
  await tryIt('a-event', async () => {
    await go(p, `/manage/${home}`, () => p.getByText('Attendance list').waitFor());
    await p.getByRole('button', { name: /After Fajr/ }).click();
    const d = p.getByRole('dialog'); await d.waitFor();
    await d.getByLabel('What is on?').fill('Breakfast and football');
    await d.getByLabel('Details (optional)').fill('In the hall, bring trainers');
    await shot(p, 'a-event');
  });
  await tryIt('a-target', async () => {
    await go(p, `/manage/${home}`, () => p.getByText('Attendance list').waitFor());
    await p.getByRole('button', { name: /Shared target/ }).click();
    await p.getByRole('dialog').waitFor();
    await shot(p, 'a-target');
  });
  await tryIt('a-more', async () => {
    await go(p, `/manage/${home}`, () => p.getByText('Attendance list').waitFor());
    await scrollTo(p, 'Classes', 110);
    await shot(p, 'a-more');
  });
  await tryIt('a-classes', async () => {
    await go(p, `/manage/${home}/classes`, () => p.getByText('New class').waitFor());
    await shot(p, 'a-classes');
    const cls = (await api(`/mosques/${home}/classes`)).classes?.[0];
    if (cls) { await go(p, `/class/${cls.id}`, () => p.getByText('Take attendance').waitFor()); await shot(p, 'a-class'); }
  });
  await tryIt('a-certs', async () => {
    const ch = (await api('/mosques/' + home)).challenges.find((c) => c.scopeType === 'mosque' && c.status === 'active');
    await go(p, `/challenge/${ch.id}/certificates`, () => p.getByText('This certifies that').first().waitFor());
    await shot(p, 'a-certs');
  });
  await tryIt('a-settings', async () => {
    await go(p, `/manage/${home}/settings`, () => p.getByText('Practice mode').first().waitFor());
    await scrollTo(p, 'Daily goal', 130);
    await shot(p, 'a-settings');
  });
  await p.context().close();

  await tryIt('a-public', async () => {
    const q = await open({ signedOut: true });
    await go(q, `/m/${home}`, () => q.locator('.podium .who').first().waitFor());
    await shot(q, 'a-public');
    await q.context().close();
  });
  fs.writeFileSync(__dirname + '/boxes.json', JSON.stringify(boxes, null, 1));
  await browser.close();
})().catch((e) => { console.error('CRASH', e.message.split('\n').slice(0, 5).join('\n')); process.exit(1); });
