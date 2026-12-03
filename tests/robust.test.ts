// Age at sign-up, the owner console, and what happens when many requests arrive at once.
// These run with the in-memory cache switched on, as it is in production.
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../server/app.js';
import { openDb, type Db } from '../server/db.js';
import { fajrWindow } from '../server/fajr.js';
import { RateLimiter, TtlCache } from '../server/cache.js';

const LONDON = { lat: 51.5074, lng: -0.1278, timezone: 'Europe/London' };
const DAY = '2026-11-26';
const win = fajrWindow({ ...LONDON, calc_method: 'MuslimWorldLeague', open_before_min: 30, iqamah_after_min: 20, close_after_sunrise_min: 0 }, DAY);

let db: Db;
let now = new Date(win.fajr.getTime() + 5 * 60000);
let app: ReturnType<typeof createApp>;

async function call(method: string, path: string, opts: { token?: string; body?: unknown; ip?: string } = {}) {
  const res = await app.request('/api' + path, {
    method,
    headers: { 'content-type': 'application/json', ...(opts.token ? { authorization: `Bearer ${opts.token}` } : {}), ...(opts.ip ? { 'x-real-ip': opts.ip } : {}) },
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  });
  const text = await res.text();
  let json: any = text;
  try { json = JSON.parse(text); } catch { /* csv */ }
  return { status: res.status, json, headers: res.headers };
}

async function signup(email: string, name: string, age = 30) {
  const r = await call('POST', '/auth/signup', { body: { email, password: 'password123', name, age } });
  expect(r.status).toBe(200);
  const me = await call('GET', '/me', { token: r.json.token });
  return { token: r.json.token as string, self: me.json.strivers[0].id as string, userId: me.json.user.id as string };
}

let owner: Awaited<ReturnType<typeof signup>>;
let imam: Awaited<ReturnType<typeof signup>>;
let mosqueId: string;

beforeAll(async () => {
  db = process.env.TEST_DATABASE_URL ? await openDb({ url: process.env.TEST_DATABASE_URL }) : await openDb({ memory: true });
  app = createApp({ db: async () => db, now: () => now, ownerEmails: ['boss@example.com'] });
  owner = await signup('boss@example.com', 'The Owner');
  imam = await signup('imam@example.com', 'Imam Salih');
  mosqueId = (await call('POST', '/mosques', { token: imam.token, body: { name: 'Masjid al-Fajr', city: 'London', country: 'United Kingdom', ...LONDON } })).json.id;
});

describe('age at sign-up', () => {
  it('asks for an age and works out the group from it', async () => {
    const kid = await call('POST', '/auth/signup', { body: { email: 'kid@example.com', password: 'password123', name: 'Young Yahya', age: 9 } });
    const teen = await call('POST', '/auth/signup', { body: { email: 'teen@example.com', password: 'password123', name: 'Teen Talha', age: 15 } });
    const adult = await call('POST', '/auth/signup', { body: { email: 'adult@example.com', password: 'password123', name: 'Adult Adam', age: 41 } });
    const me = async (t: string) => (await call('GET', '/me', { token: t })).json.strivers[0];
    expect(await me(kid.json.token)).toMatchObject({ grp: 'kids', age: 9 });
    expect(await me(teen.json.token)).toMatchObject({ grp: 'youth', age: 15 });
    expect(await me(adult.json.token)).toMatchObject({ grp: 'adults', age: 41 });
  });

  it('refuses an age that cannot be right, and lets an age be corrected', async () => {
    for (const age of [0, 3, 111, 12.5, -4]) {
      expect((await call('POST', '/auth/signup', { body: { email: `bad${age}@example.com`, password: 'password123', name: 'Bad Age', age } })).status).toBe(400);
    }
    const r = await call('POST', '/auth/signup', { body: { email: 'fix@example.com', password: 'password123', name: 'Fix Me', age: 30 } });
    expect((await call('PATCH', '/me', { token: r.json.token, body: { age: 16 } })).status).toBe(200);
    expect((await call('GET', '/me', { token: r.json.token })).json.strivers[0]).toMatchObject({ grp: 'youth', age: 16 });
  });

  it('still takes a sign-up from a copy of the app saved before age was asked', async () => {
    const r = await call('POST', '/auth/signup', { body: { email: 'old@example.com', password: 'password123', name: 'Old App', grp: 'youth' } });
    expect(r.status).toBe(200);
    expect((await call('GET', '/me', { token: r.json.token })).json.strivers[0]).toMatchObject({ grp: 'youth', age: null });
  });
});

describe('many requests at once', () => {
  it('records one Fajr when the same person checks in fifty times in the same instant', async () => {
    const p = await signup('burst@example.com', 'Burst Bilal');
    const screen = (await call('GET', `/mosques/${mosqueId}/screen`, { token: imam.token })).json;
    const all = await Promise.all(Array.from({ length: 50 }, () => call('POST', '/checkin', { token: p.token, body: { code: screen.code, striverIds: [p.self] } })));
    expect(all.every((r) => r.status === 200)).toBe(true);
    expect(all.filter((r) => r.json.results[0].fresh)).toHaveLength(1);
    const [n] = await db.query<{ n: number }>(`select count(*)::int as n from checkins where striver_id = $1`, [p.self]);
    expect(n.n).toBe(1);
    const [m] = await db.query<{ n: number }>(`select count(*)::int as n from milestones where striver_id = $1`, [p.self]);
    expect(m.n).toBe(1);
  });

  it('checks in a crowd arriving together, each exactly once', async () => {
    const crowd = await Promise.all(Array.from({ length: 40 }, (_, i) => signup(`crowd${i}@example.com`, `Crowd Member ${i}`, 20 + i)));
    const screen = (await call('GET', `/mosques/${mosqueId}/screen`, { token: imam.token })).json;
    const all = await Promise.all(crowd.map((p) => call('POST', '/checkin', { token: p.token, body: { code: screen.code, striverIds: [p.self] } })));
    expect(all.every((r) => r.status === 200 && r.json.results[0].fresh && r.json.results[0].streak === 1)).toBe(true);
    const [n] = await db.query<{ n: number }>(`select count(*)::int as n from checkins where striver_id = any($1)`, [crowd.map((p) => p.self)]);
    expect(n.n).toBe(40);
    // The leaderboard is worked out afresh after a check-in, not served from the copy kept in memory.
    const board = await call('GET', `/mosques/${mosqueId}/leaderboard?period=week`, { token: imam.token });
    expect(board.json.total).toBeGreaterThanOrEqual(41);
  });

  it('checks in a whole family in one go', async () => {
    const dad = await signup('family@example.com', 'Abu Family', 40);
    for (const name of ['Child One', 'Child Two', 'Child Three']) await call('POST', '/family', { token: dad.token, body: { name, grp: 'kids' } });
    const ids = (await call('GET', '/me', { token: dad.token })).json.strivers.map((s: any) => s.id);
    const screen = (await call('GET', `/mosques/${mosqueId}/screen`, { token: imam.token })).json;
    const r = await call('POST', '/checkin', { token: dad.token, body: { code: screen.code, striverIds: ids } });
    expect(r.json.results).toHaveLength(4);
    expect(r.json.results.every((x: any) => x.fresh && x.streak === 1 && x.reached.length === 1)).toBe(true);
    const again = await call('POST', '/checkin', { token: dad.token, body: { code: screen.code, striverIds: ids } });
    expect(again.json.results.every((x: any) => !x.fresh && x.reached.length === 0)).toBe(true);
  });

  it('makes one account when the sign-up button is pressed many times', async () => {
    const all = await Promise.all(Array.from({ length: 12 }, () => call('POST', '/auth/signup', { body: { email: 'double@example.com', password: 'password123', name: 'Double Tap', age: 22 } })));
    expect(all.filter((r) => r.status === 200)).toHaveLength(1);
    expect(all.filter((r) => r.status === 409)).toHaveLength(11);
    const [n] = await db.query<{ users: number; strivers: number }>(
      `select (select count(*)::int from users where email = 'double@example.com') as users,
              (select count(*)::int from strivers s join users u on u.id = s.user_id where u.email = 'double@example.com') as strivers`,
    );
    expect(n).toEqual({ users: 1, strivers: 1 });
  });

  it('answers a mix of two hundred reads without an error', async () => {
    const paths = [`/mosques/${mosqueId}`, `/mosques/${mosqueId}/leaderboard?period=week`, `/mosques/${mosqueId}/community`, '/world?period=week', '/me', '/pulse', '/buddies', `/strivers/${imam.self}/stats`];
    const all = await Promise.all(Array.from({ length: 200 }, (_, i) => call('GET', paths[i % paths.length], { token: imam.token })));
    expect(all.map((r) => r.status).filter((s) => s !== 200)).toEqual([]);
  });

  it('does not let a squad take an eleventh member when two join at once', async () => {
    const people = await Promise.all(Array.from({ length: 14 }, (_, i) => signup(`squad${i}@example.com`, `Squad ${i}`)));
    await Promise.all(people.map((p) => call('PATCH', '/me', { token: p.token, body: { homeMosqueId: mosqueId } })));
    const made = await call('POST', '/squads', { token: people[0].token, body: { name: 'Dawn Patrol' } });
    const joins = await Promise.all(people.slice(1).map((p) => call('POST', '/squads/join', { token: p.token, body: { code: made.json.code } })));
    expect(joins.filter((r) => r.status === 200)).toHaveLength(9);
    const [n] = await db.query<{ n: number }>(`select count(*)::int as n from strivers where squad_id = $1`, [made.json.id]);
    expect(n.n).toBe(10);
  });
});

describe('guessing passwords', () => {
  it('makes an account wait after ten wrong passwords, and a right one clears the count', async () => {
    await signup('target@example.com', 'Target');
    const wrong = () => call('POST', '/auth/login', { body: { email: 'target@example.com', password: 'nope' }, ip: '9.9.9.9' });
    for (let i = 0; i < 10; i++) expect((await wrong()).status).toBe(401);
    const blocked = await wrong();
    expect(blocked.status).toBe(429);
    expect(blocked.json.error.retryAfterSec).toBeGreaterThan(0);
    // Even the right password waits, so guessing gains nothing.
    expect((await call('POST', '/auth/login', { body: { email: 'target@example.com', password: 'password123' } })).status).toBe(429);
    // Another account is not affected.
    expect((await call('POST', '/auth/login', { body: { email: 'imam@example.com', password: 'password123' } })).status).toBe(200);
  });

  it('counts tries in a sliding window', () => {
    const l = new RateLimiter();
    for (let i = 0; i < 3; i++) l.hit('k', 1000 + i);
    expect(l.blockedFor('k', 3, 60000, 2000)).toBeGreaterThan(0);
    expect(l.blockedFor('k', 3, 60000, 70000)).toBe(0);
  });
});

describe('the cache', () => {
  it('shares one load between people who ask together, and forgets by tag', async () => {
    const cache = new TtlCache();
    let loads = 0;
    const load = async () => { loads++; await new Promise((r) => setTimeout(r, 5)); return loads; };
    const got = await Promise.all(Array.from({ length: 20 }, () => cache.get('k', 1000, load, ['mosque:a'])));
    expect(loads).toBe(1);
    expect(new Set(got).size).toBe(1);
    cache.invalidate('mosque:b');
    await cache.get('k', 1000, load, ['mosque:a']);
    expect(loads).toBe(1);
    cache.invalidate('mosque:a');
    await cache.get('k', 1000, load, ['mosque:a']);
    expect(loads).toBe(2);
  });

  it('does not keep a failed load', async () => {
    const cache = new TtlCache();
    await expect(cache.get('k', 1000, async () => { throw new Error('down'); })).rejects.toThrow('down');
    expect(await cache.get('k', 1000, async () => 'up')).toBe('up');
  });

  it('marks the world table as safe to share and personal answers as private', async () => {
    expect((await call('GET', '/world')).headers.get('cache-control')).toContain('s-maxage');
    expect((await call('GET', '/me', { token: imam.token })).headers.get('cache-control')).toBe('private, no-store');
  });

  it('signs out at once, though sessions are remembered for a few seconds', async () => {
    const p = await signup('leaver@example.com', 'Leaver');
    expect((await call('GET', '/me', { token: p.token })).status).toBe(200);
    await call('POST', '/auth/logout', { token: p.token });
    expect((await call('GET', '/me', { token: p.token })).status).toBe(401);
  });
});

describe('owner console', () => {
  it('is closed to everyone but the owner', async () => {
    for (const [method, path] of [['GET', '/owner'], ['GET', '/owner/users'], ['GET', '/owner/export/users.csv'], ['POST', '/owner/settings'], ['DELETE', `/owner/mosques/${mosqueId}`], ['POST', `/owner/users/${imam.userId}/password`]] as const) {
      expect((await call(method, path, { token: imam.token, body: method === 'GET' ? undefined : {} })).status).toBe(403);
      expect((await call(method, path, { body: method === 'GET' ? undefined : {} })).status).toBe(401);
    }
  });

  it('shows totals, a fortnight of activity, ages and the state of the system', async () => {
    const o = (await call('GET', '/owner', { token: owner.token })).json;
    expect(o.totals.users).toBeGreaterThan(50);
    expect(o.totals.checkinsToday).toBeGreaterThanOrEqual(45);
    expect(o.totals.waiting).toBe(1);
    expect(o.days).toHaveLength(14);
    expect(o.days.at(-1).checkins).toBeGreaterThanOrEqual(45);
    expect(o.ages.bands.reduce((a: number, b: any) => a + b.n, 0) + o.ages.unknown).toBe(o.totals.users);
    expect(o.ages.bands.find((b: any) => b.label === 'Under 12').n).toBe(1);
    expect(o.mosques[0]).toMatchObject({ id: mosqueId, admins: 'imam@example.com' });
    expect(o.system.schema).toBe(5);
    expect(o.system.dbBytes).toBeGreaterThan(0);
    expect(o.settings).toEqual({ notice: '', signupsOpen: true });
  });

  it('finds an account, sets a new password for someone locked out, and signs them out everywhere', async () => {
    const p = await signup('forgot@example.com', 'Forgetful Faris', 33);
    const found = (await call('GET', '/owner/users?q=forgot', { token: owner.token })).json.users;
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ email: 'forgot@example.com', age: 33, grp: 'adults', sessions: 1, owner: false });
    expect((await call('POST', `/owner/users/${p.userId}/password`, { token: owner.token, body: { password: 'short' } })).status).toBe(400);
    expect((await call('POST', `/owner/users/${p.userId}/password`, { token: owner.token, body: { password: 'a-new-password' } })).status).toBe(200);
    // The old session stops working straight away, and so does the old password.
    expect((await call('GET', '/me', { token: p.token })).status).toBe(401);
    expect((await call('POST', '/auth/login', { body: { email: 'forgot@example.com', password: 'password123' } })).status).toBe(401);
    const back = await call('POST', '/auth/login', { body: { email: 'forgot@example.com', password: 'a-new-password' } });
    expect(back.status).toBe(200);
    expect((await call('POST', `/owner/users/${p.userId}/signout`, { token: owner.token })).status).toBe(200);
    expect((await call('GET', '/me', { token: back.json.token })).status).toBe(401);
  });

  it('removes an account, but never an owner', async () => {
    const p = await signup('remove@example.com', 'Remove Me');
    expect((await call('DELETE', `/owner/users/${p.userId}`, { token: owner.token })).status).toBe(200);
    expect((await call('GET', '/owner/users?q=remove@', { token: owner.token })).json.users).toHaveLength(0);
    expect((await call('GET', '/me', { token: p.token })).status).toBe(401);
    expect((await call('DELETE', `/owner/users/${owner.userId}`, { token: owner.token })).status).toBe(400);
  });

  it('shows a notice to everyone, and can pause new accounts', async () => {
    expect((await call('POST', '/owner/settings', { token: owner.token, body: { notice: 'Winter 40 starts on Monday.', signupsOpen: false } })).status).toBe(200);
    expect((await call('GET', '/me', { token: imam.token })).json.notice).toBe('Winter 40 starts on Monday.');
    const shut = await call('POST', '/auth/signup', { body: { email: 'toolate@example.com', password: 'password123', name: 'Too Late', age: 20 } });
    expect(shut.status).toBe(403);
    expect(shut.json.error.code).toBe('signups_closed');
    // People who already have an account can still sign in.
    expect((await call('POST', '/auth/login', { body: { email: 'imam@example.com', password: 'password123' } })).status).toBe(200);
    await call('POST', '/owner/settings', { token: owner.token, body: { notice: '', signupsOpen: true } });
    expect((await call('GET', '/me', { token: imam.token })).json.notice).toBeNull();
    expect((await call('POST', '/auth/signup', { body: { email: 'toolate@example.com', password: 'password123', name: 'Too Late', age: 20 } })).status).toBe(200);
  });

  it('exports accounts and mosques as spreadsheets', async () => {
    const users = await call('GET', '/owner/export/users.csv', { token: owner.token });
    expect(users.headers.get('content-type')).toContain('text/csv');
    expect(users.json.split('\n')[0]).toBe('email,name,age,group,mosque,country,check_ins,joined');
    expect(users.json).toContain('kid@example.com,Young Yahya,9,kids');
    const mosques = await call('GET', '/owner/export/mosques.csv', { token: owner.token });
    expect(mosques.json).toContain('Masjid al-Fajr,London,United Kingdom,false,false,false');
    expect((await call('GET', '/owner/export/secrets.csv', { token: owner.token })).status).toBe(404);
  });

  it('turns practice mode off for a mosque, and deletes one only when its name is typed', async () => {
    const extra = (await call('POST', '/mosques', { token: imam.token, body: { name: 'Test Mosque', city: 'Leeds', country: 'United Kingdom', practice: true, ...LONDON } })).json.id;
    expect((await call('POST', `/owner/mosques/${extra}`, { token: owner.token, body: { practice: false, verified: true } })).status).toBe(200);
    expect((await call('GET', `/mosques/${extra}`)).json.mosque).toMatchObject({ practice: false, verified: true });
    expect((await call('DELETE', `/owner/mosques/${extra}`, { token: owner.token, body: { name: 'wrong name' } })).status).toBe(400);
    expect((await call('DELETE', `/owner/mosques/${extra}`, { token: owner.token, body: { name: 'test mosque ' } })).status).toBe(200);
    expect((await call('GET', `/mosques/${extra}`)).status).toBe(404);
    expect((await call('GET', `/mosques/${mosqueId}`)).status).toBe(200);
  });
});
