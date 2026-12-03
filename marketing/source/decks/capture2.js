// A few more screens: a regular who has stopped coming, joining an organisation, and check-in when it is closed.
const { chromium } = require('playwright');
const BASE = 'http://localhost:8787';
const RAW = __dirname + '/raw/';
const mode = process.argv[2];
(async () => {
  const browser = await chromium.launch();
  const login = await (await fetch(BASE + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'demo@rijalalfajr.app', password: 'fajr-demo-1' }) })).json();
  const T = login.token;
  const api = async (p, o = {}) => (await fetch(BASE + '/api' + p, { method: o.method ?? (o.body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', authorization: 'Bearer ' + T }, body: o.body ? JSON.stringify(o.body) : undefined })).json();
  const me = await api('/me');
  const home = me.strivers[0].homeMosqueId;
  const scr = await api(`/mosques/${home}/screen`);
  const fake = mode === 'closed' ? Date.parse(scr.window.closes) + 4 * 3600000 : new Date(scr.window.fajr).getTime() + 12 * 60000;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, reducedMotion: 'reduce', timezoneId: 'Europe/London' });
  await ctx.addInitScript(([t]) => { localStorage.setItem('raf.token', t); localStorage.setItem('raf.theme', 'light'); localStorage.setItem('raf.lang', 'en'); localStorage.setItem('raf.install', '1'); }, [T]);
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date(fake) });
  const shot = async (name) => { await p.waitForTimeout(500); await p.screenshot({ path: RAW + name + '.png' }); console.log('·', name); };
  if (mode === 'closed') {
    await p.goto(`${BASE}/c/${scr.code}`);
    await p.getByText('Check-in is closed right now').waitFor();
    await shot('c-closed');
  } else {
    const org = await api('/orgs/' + me.orgs[0].id);
    await api(`/mosques/${home}/org`, { body: { code: null } });
    await p.goto(`${BASE}/manage/${home}/settings`);
    await p.getByText('Organisation', { exact: true }).first().waitFor();
    await p.getByLabel('Organisation join code').fill(org.org.code);
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await shot('m-orgjoin');
    await api(`/mosques/${home}/org`, { body: { code: org.org.code } });
  }
  await browser.close();
})().catch((e) => { console.error('CRASH', e.message.split('\n').slice(0, 6).join('\n')); process.exit(1); });
