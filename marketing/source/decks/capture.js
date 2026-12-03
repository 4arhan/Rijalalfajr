// Screens for the two decks, from the seeded demo. Server must run with DEMO_NOW inside the Fajr window.
const { chromium } = require('playwright');
const BASE = 'http://localhost:8787';
const RAW = __dirname + '/raw/';
const PHONE = { width: 390, height: 800 };
const step = (s) => console.log('·', s);

(async () => {
  const browser = await chromium.launch();
  const login = await (await fetch(BASE + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'demo@rijalalfajr.app', password: 'fajr-demo-1' }) })).json();
  const T = login.token;
  const api = async (p, o = {}) => (await fetch(BASE + '/api' + p, { method: o.method ?? (o.body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(o.token === null ? {} : { authorization: 'Bearer ' + (o.token ?? T) }) }, body: o.body ? JSON.stringify(o.body) : undefined })).json();
  const me = await api('/me');
  const home = me.strivers[0].homeMosqueId;
  const kid = me.strivers.find((s) => !s.self).id;
  const scr = await api(`/mosques/${home}/screen`);
  if (!scr.window.inWindow) throw new Error('not inside the Fajr window');
  const fake = new Date(scr.window.fajr).getTime() + 12 * 60000;

  // Some people have already arrived this morning, and a volunteer is on the team.
  const roster = await api(`/mosques/${home}/roster`);
  for (const p of roster.people.filter((p) => p.member && !me.strivers.some((s) => s.id === p.id)).slice(0, 21)) await api(`/mosques/${home}/mark`, { body: { striverId: p.id } });
  const vol = await api('/auth/signup', { token: null, body: { email: 'bilal.ahmed@example.com', password: 'password123', name: 'Bilal Ahmed', grp: 'adults' } });
  await api(`/mosques/${home}/staff`, { body: { email: 'bilal.ahmed@example.com', role: 'volunteer' } });

  const open = async (opts = {}) => {
    const ctx = await browser.newContext({ viewport: opts.viewport ?? PHONE, deviceScaleFactor: opts.scale ?? 2, hasTouch: !opts.desktop, isMobile: !opts.desktop, reducedMotion: opts.motion ? 'no-preference' : 'reduce', timezoneId: 'Europe/London', ...(opts.ctx ?? {}) });
    await ctx.addInitScript(([t]) => { if (t) localStorage.setItem('raf.token', t); localStorage.setItem('raf.theme', 'light'); localStorage.setItem('raf.lang', 'en'); localStorage.setItem('raf.install', '1'); }, [opts.signedOut ? '' : T]);
    const page = await ctx.newPage();
    await page.clock.install({ time: new Date(fake) });
    page.on('pageerror', (e) => console.log('  pageerror', String(e).slice(0, 160)));
    return page;
  };
  const go = async (page, path, ready) => { await page.goto(BASE + path); if (ready) await ready(); await page.waitForLoadState('networkidle'); await page.waitForTimeout(600); };
  const shot = async (page, name) => { await page.waitForTimeout(350); await page.screenshot({ path: RAW + name + '.png' }); step(name); };
  const scrollTo = async (page, text) => {
    await page.getByText(text, { exact: true }).first().evaluate((el) => { el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -96); });
    await page.waitForTimeout(400);
  };

  // ---------- check-in deck ----------
  let p = await open({ viewport: { width: 1180, height: 760 }, scale: 1.5, desktop: true });
  await go(p, `/manage/${home}/screen`, () => p.locator('.qrbox img').waitFor());
  await shot(p, 'c-screen');
  await p.context().close();

  // The camera, pointed at the code. Decoding is switched off so the viewfinder stays on screen.
  const cam = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${__dirname}/cam.y4m`] });
  {
    const ctx = await cam.newContext({ viewport: PHONE, deviceScaleFactor: 2, hasTouch: true, isMobile: true, reducedMotion: 'reduce', permissions: ['camera'] });
    await ctx.addInitScript(([t]) => {
      localStorage.setItem('raf.token', t); localStorage.setItem('raf.theme', 'light'); localStorage.setItem('raf.lang', 'en');
      delete window.BarcodeDetector;
      const real = CanvasRenderingContext2D.prototype.getImageData;
      CanvasRenderingContext2D.prototype.getImageData = function (x, y, w, h) { real.call(this, x, y, 1, 1); return new ImageData(w, h); };
    }, [T]);
    const cp = await ctx.newPage();
    await cp.goto(BASE + '/checkin');
    await cp.locator('video').waitFor();
    await cp.waitForTimeout(2500);
    await cp.screenshot({ path: RAW + 'c-scan.png' });
    step('c-scan');
    await cam.close();
  }

  // A newcomer: scans, signs up on the spot, and is checked in.
  p = await open({ signedOut: true, motion: true });
  await go(p, `/c/${scr.code}`, () => p.getByText('You are at').waitFor());
  await p.getByLabel('Your name').fill('Hamza Siddiqui');
  await p.getByLabel('Email').fill('hamza.s@example.com');
  await p.getByLabel('Password').fill('password123');
  await shot(p, 'c-signup');
  await p.locator('form button.btn').click();
  await p.getByText('Fajr checked in').waitFor();
  await p.waitForTimeout(420);
  await p.screenshot({ path: RAW + 'c-first.png' }); step('c-first');
  await p.context().close();

  // The demo family, at the printed poster: the location check is explained.
  p = await open();
  await go(p, `/c/${scr.posterCode}`, () => p.getByText('Who is here?').waitFor());
  await shot(p, 'c-poster-phone');
  // ... and at the screen: both are ticked, one tap checks them in.
  await go(p, `/c/${scr.code}`, () => p.getByText('Who is here?').waitFor());
  await shot(p, 'c-family');
  await p.context().close();
  p = await open({ motion: true });
  await go(p, `/c/${scr.code}`, () => p.getByText('Who is here?').waitFor());
  await p.getByRole('button', { name: /Check in 2 people/ }).click();
  await p.getByText('Fajr checked in').waitFor();
  await p.waitForTimeout(430);
  await p.screenshot({ path: RAW + 'c-done.png' }); step('c-done');
  await p.context().close();

  p = await open();
  await go(p, '/', () => p.getByText('Your mosque', { exact: true }).waitFor());
  await shot(p, 'c-today');
  await go(p, '/mosque', () => p.locator('.podium .who').first().waitFor());
  await shot(p, 'c-podium');
  await go(p, `/kids/${kid}`, () => p.getByText('My Fajr stars').waitFor());
  await shot(p, 'c-kids');
  await p.getByRole('button', { name: /Show my card/ }).click();
  await p.getByRole('dialog').locator('img').waitFor();
  await shot(p, 'c-kidcard');
  await go(p, `/manage/${home}/list`, () => p.locator('.list .rowbtn').first().waitFor());
  await shot(p, 'c-list');
  await go(p, `/manage/${home}/print`, () => p.locator('.sheet-print img').waitFor());
  await shot(p, 'c-poster');
  await p.getByRole('button', { name: /Member cards/ }).click();
  await p.locator('.pcard img').first().waitFor();
  await p.evaluate(() => { document.querySelector('.cards').scrollIntoView({ block: 'start' }); window.scrollBy(0, -110); });
  await shot(p, 'c-cards');
  await go(p, '/me', () => p.getByText('My patterns').waitFor());
  await p.getByRole('button', { name: /Ask to be excused/ }).click();
  const dlg = p.getByRole('dialog');
  await dlg.getByLabel('Reason').selectOption('travel');
  await dlg.getByLabel('A note (optional)').fill('Visiting family in Leeds');
  await shot(p, 'c-excuse');
  await p.context().close();

  // ---------- mosques and organisations deck ----------
  p = await open({ signedOut: true, viewport: { width: 1440, height: 860 }, scale: 1.25, desktop: true });
  await go(p, '/', () => p.locator('.l-copy h1').waitFor());
  await shot(p, 'm-landing');
  await p.context().close();

  p = await open();
  await go(p, '/new-mosque', () => p.getByLabel('Mosque name').waitFor());
  await p.getByLabel('Mosque name').fill('Masjid al-Ihsan');
  await p.getByLabel('City').fill('Bradford');
  await p.getByLabel('Country').selectOption('United Kingdom').catch(() => {});
  await p.getByLabel('Latitude').fill('53.7950');
  await p.getByLabel('Longitude').fill('-1.7594');
  await shot(p, 'm-register');
  await go(p, `/manage/${home}/settings`, () => p.getByText('Practice mode').first().waitFor());
  await scrollTo(p, 'Fajr and check-in times');
  await shot(p, 'm-times');
  await scrollTo(p, 'Admins and volunteers');
  await shot(p, 'm-staff');
  await scrollTo(p, 'Organisation');
  await shot(p, 'm-orgjoin');
  await go(p, `/manage/${home}`, () => p.getByText('Attendance list').waitFor());
  await shot(p, 'm-manage');
  await scrollTo(p, 'Asking to be excused');
  await shot(p, 'm-requests');
  await scrollTo(p, 'Attendance list');
  await shot(p, 'm-tools');
  await api(`/mosques/${home}`, { method: 'PATCH', body: { practice: true } });
  await go(p, `/manage/${home}`, () => p.getByText('Practice mode is on', { exact: false }).waitFor());
  await shot(p, 'm-practice');
  await api(`/mosques/${home}`, { method: 'PATCH', body: { practice: false } });
  await go(p, `/manage/${home}/import`, () => p.locator('textarea').waitFor());
  await p.locator('textarea').fill('Name\tGroup\tClass\nKhadija Begum\tKids\tYear 5\nYahya Patel\tKids\tYear 5\nMaryam Hussain\tYouth\tYear 9\nZakariya Khan\tKids\tYear 3\nSafiya Rahman\tKids\tYear 3\nIsmail Mohamed\tYouth\tYear 9');
  await p.getByText('6 names ready').waitFor();
  await p.evaluate(() => window.scrollBy(0, 240));
  await shot(p, 'm-import');
  const ch = (await api('/mosques/' + home)).challenges.find((c) => c.scopeType === 'mosque' && c.status === 'active');
  await go(p, `/challenge/${ch.id}/edit`, () => p.getByText('Prizes').first().waitFor());
  await scrollTo(p, 'Prizes');
  await shot(p, 'm-challenge-edit');
  await go(p, `/challenge/${ch.id}`, () => p.locator('.podium .who').first().waitFor());
  await p.getByRole('button', { name: 'Kids' }).click();
  await shot(p, 'm-challenge');
  await go(p, `/manage/${home}/wishes`, () => p.locator('.offer').first().waitFor());
  await shot(p, 'm-wishes');
  await go(p, `/manage/${home}/missing`, () => p.locator('.card').first().waitFor());
  await shot(p, 'm-missing');
  await go(p, `/manage/${home}/sponsors`, () => p.locator('.card').first().waitFor());
  await shot(p, 'm-sponsors');
  await go(p, '/mosque?tab=life', () => p.locator('.honour-list li').first().waitFor());
  await shot(p, 'm-life');
  await scrollTo(p, 'Milestones');
  await shot(p, 'm-feed');
  await go(p, '/world', () => p.locator('.card.tight .list .item').first().waitFor());
  await shot(p, 'm-world');
  await go(p, `/org/${me.orgs[0].id}`, () => p.getByText('Top strivers', { exact: false }).waitFor());
  await shot(p, 'm-org');
  await go(p, '/me', () => p.getByText('My patterns').waitFor());
  await p.getByRole('button', { name: /Start an organisation/ }).click();
  await p.getByRole('dialog').getByLabel('Name').fill('Bradford Council of Mosques');
  await shot(p, 'm-orgsheet');
  await p.context().close();
  await browser.close();
})().catch((e) => { console.error('CRASH', e.message.split('\n').slice(0, 6).join('\n')); process.exit(1); });
