// Three screens again, with the position of the parts the slides point at.
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'http://localhost:8787';
const RAW = __dirname + '/raw/';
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
  const roster = await api(`/mosques/${home}/roster`);
  for (const p of roster.people.filter((p) => p.member && !me.strivers.some((s) => s.id === p.id)).slice(0, 21)) await api(`/mosques/${home}/mark`, { body: { striverId: p.id } });

  const boxes = {};
  const box = async (page, name, locator) => {
    const b = await locator.first().boundingBox();
    if (!b) throw new Error('no box for ' + name);
    return (boxes[name] = { x: b.x, y: b.y, w: b.width, h: b.height });
  };
  const open = async (viewport, scale) => {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: scale, reducedMotion: 'reduce', timezoneId: 'Europe/London', hasTouch: viewport.width < 500, isMobile: viewport.width < 500 });
    await ctx.addInitScript(([t]) => { localStorage.setItem('raf.token', t); localStorage.setItem('raf.theme', 'light'); localStorage.setItem('raf.lang', 'en'); localStorage.setItem('raf.install', '1'); }, [T]);
    const p = await ctx.newPage();
    await p.clock.install({ time: new Date(fake) });
    return p;
  };

  let p = await open({ width: 1180, height: 760 }, 1.5);
  await p.goto(`${BASE}/manage/${home}/screen`);
  await p.locator('.qrbox img').waitFor();
  await p.waitForTimeout(1200);
  await box(p, 'screen.qr', p.locator('.qrbox'));
  await box(p, 'screen.count', p.locator('.kiosk .count'));
  await box(p, 'screen.names', p.locator('.k-list'));
  await box(p, 'screen.thanks', p.locator('.k-thanks'));
  await p.screenshot({ path: RAW + 'c-screen.png' });
  await p.context().close();

  p = await open({ width: 390, height: 800 }, 2);
  await p.goto(`${BASE}/manage/${home}`);
  await p.getByText('Asking to be excused').waitFor();
  await p.waitForTimeout(900);
  await box(p, 'manage.count', p.locator('.hero .big'));
  await box(p, 'manage.stats', p.locator('.hero .stats'));
  await box(p, 'manage.screen', p.locator('.hero .cta'));
  await box(p, 'manage.approve', p.getByRole('button', { name: 'Approve' }));
  await box(p, 'manage.match', p.locator('.card.match'));
  await p.screenshot({ path: RAW + 'm-manage.png' });

  await p.goto(`${BASE}/manage/${home}/list`);
  await p.locator('.list .rowbtn').first().waitFor();
  await p.waitForTimeout(900);
  await box(p, 'list.days', p.locator('.seg').first());
  await box(p, 'list.search', p.locator('input[type=search]'));
  await box(p, 'list.add', p.getByRole('button', { name: 'Add', exact: true }));
  await box(p, 'list.scan', p.getByRole('button', { name: 'Scan a member card' }));
  await box(p, 'list.tick', p.locator('.check.on'));
  await p.screenshot({ path: RAW + 'c-list.png' });
  fs.writeFileSync(__dirname + '/boxes.json', JSON.stringify(boxes, null, 1));
  console.log(Object.keys(boxes).join(' '));
  await browser.close();
})().catch((e) => { console.error('CRASH', e.message.split('\n').slice(0, 5).join('\n')); process.exit(1); });
