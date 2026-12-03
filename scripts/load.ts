// A stress test: one real server, one real Postgres, and a Fajr rush of people.
//   DATABASE_URL=postgres://... npx tsx scripts/load.ts [people] [at once]
// Use an EMPTY database made for this. Never point it at real data.
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { createApp } from '../server/app.js';
import { openDb } from '../server/db.js';
import { fajrWindow } from '../server/fajr.js';

const PEOPLE = Number(process.argv[2] ?? 1000);
const AT_ONCE = Number(process.argv[3] ?? 200);
const MOSQUES = 5;
const PLACE = { lat: 51.5074, lng: -0.1278, timezone: 'Europe/London' };
const DAY = '2026-11-26';
const win = fajrWindow({ ...PLACE, calc_method: 'MuslimWorldLeague', open_before_min: 30, iqamah_after_min: 20, close_after_sunrise_min: 0 }, DAY);
const clock = { now: new Date(win.fajr.getTime() + 5 * 60000) };

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL to an empty test database.');
const db = await openDb({ url: process.env.DATABASE_URL });
const [{ n: already }] = await db.query<{ n: number }>(`select count(*)::int as n from users`);
if (already > 0) throw new Error('This database already has accounts. The load test needs an empty one.');

const api = createApp({ db: async () => db, now: () => clock.now, ownerEmails: ['owner@load.test'] });
const root = new Hono();
root.route('/', api);
const server = serve({ fetch: root.fetch, port: 0 });
await new Promise((r) => setTimeout(r, 200));
const base = `http://127.0.0.1:${(server.address() as { port: number }).port}/api`;

type Shot = { ms: number; status: number };
async function call(method: string, path: string, opts: { token?: string; body?: unknown; ip?: string } = {}) {
  const t0 = performance.now();
  let status = 0;
  let json: any = null;
  try {
    const res = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json', ...(opts.token ? { authorization: `Bearer ${opts.token}` } : {}), ...(opts.ip ? { 'x-real-ip': opts.ip } : {}) },
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
    status = res.status;
    json = await res.json().catch(() => null);
  } catch {
    status = 0;
  }
  return { ms: performance.now() - t0, status, json };
}

/** Runs the jobs with at most `limit` in flight, like that many phones tapping at the same moment. */
async function pool<T>(jobs: (() => Promise<T>)[], limit: number): Promise<T[]> {
  const out: T[] = new Array(jobs.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, jobs.length) }, async () => {
    while (next < jobs.length) {
      const i = next++;
      out[i] = await jobs[i]();
    }
  }));
  return out;
}

const table: Record<string, string | number>[] = [];
function report(name: string, shots: Shot[], sec: number) {
  const ms = shots.map((s) => s.ms).sort((a, b) => a - b);
  const at = (p: number) => Math.round(ms[Math.min(ms.length - 1, Math.floor(ms.length * p))]);
  const failed = shots.filter((s) => s.status === 0 || s.status >= 500).length;
  const refused = shots.filter((s) => s.status >= 400 && s.status < 500).length;
  table.push({ step: name, requests: shots.length, 'per second': Math.round(shots.length / sec), 'median ms': at(0.5), 'p95 ms': at(0.95), 'p99 ms': at(0.99), 'slowest ms': Math.round(ms[ms.length - 1]), failed, refused });
}
async function step(name: string, jobs: (() => Promise<Shot>)[], limit = AT_ONCE) {
  const t0 = performance.now();
  const shots = await pool(jobs, limit);
  report(name, shots, (performance.now() - t0) / 1000);
  return shots;
}

// ---- set-up: an owner, mosques, and a month of history so the tables have something to sort ----
const owner = (await call('POST', '/auth/signup', { body: { email: 'owner@load.test', password: 'password123', name: 'The Owner', age: 40 } })).json.token as string;
const mosques: { id: string; admin: string }[] = [];
for (let i = 0; i < MOSQUES; i++) {
  const admin = (await call('POST', '/auth/signup', { body: { email: `imam${i}@load.test`, password: 'password123', name: `Imam ${i}`, age: 45 } })).json.token as string;
  const id = (await call('POST', '/mosques', { token: admin, body: { name: `Load Masjid ${i}`, city: 'London', country: 'United Kingdom', ...PLACE } })).json.id as string;
  await call('POST', `/owner/mosques/${id}`, { token: owner, body: { verified: true } });
  mosques.push({ id, admin });
}

// ---- 1. everyone signs up at once ----
const people: { token: string; self: string; mosque: number }[] = [];
await step('Sign up', Array.from({ length: PEOPLE }, (_, i) => async () => {
  const r = await call('POST', '/auth/signup', { ip: `10.${(i >> 16) & 255}.${(i >> 8) & 255}.${i & 255}`, body: { email: `p${i}@load.test`, password: 'password123', name: `Person ${i}`, age: 8 + (i % 70) } });
  if (r.status === 200) people.push({ token: r.json.token, self: '', mosque: i % MOSQUES });
  return r;
}));
await step('Open the app (/me)', people.map((p) => async () => {
  const r = await call('GET', '/me', { token: p.token });
  if (r.status === 200) p.self = r.json.strivers[0].id;
  return r;
}));
await step('Choose a home mosque', people.map((p) => () => call('PATCH', '/me', { token: p.token, body: { homeMosqueId: mosques[p.mosque].id } })));

// Thirty earlier dawns for most people, written straight into the database.
await db.query(
  `insert into checkins (id, striver_id, mosque_id, fajr_date, method)
   select md5(s.id || d::text), s.id, s.home_mosque_id, to_char(date '${DAY}' - d, 'YYYY-MM-DD'), 'qr'
   from strivers s, generate_series(1, 30) d where s.home_mosque_id is not null and (hashtext(s.id || d::text) % 10) < 7
   on conflict do nothing`,
).catch((e) => console.log('history skipped:', (e as Error).message));

// ---- 2. the Fajr rush: everyone scans within the same minute ----
const codes = await Promise.all(mosques.map(async (m) => (await call('GET', `/mosques/${m.id}/screen`, { token: m.admin })).json.code as string));
await step('Scan: preview', people.map((p) => () => call('POST', '/checkin/preview', { token: p.token, body: { code: codes[p.mosque] } })));
const fresh = { n: 0 };
await step('Scan: check in', people.map((p) => async () => {
  const r = await call('POST', '/checkin', { token: p.token, body: { code: codes[p.mosque], striverIds: [p.self] } });
  if (r.status === 200 && r.json.results?.[0]?.fresh) fresh.n++;
  return r;
}));
// A nervous double tap from everyone, plus a second device: nothing may be counted twice.
await step('Scan again (double taps)', people.flatMap((p) => [0, 1].map(() => () => call('POST', '/checkin', { token: p.token, body: { code: codes[p.mosque], striverIds: [p.self] } }))));

// ---- 3. everyone looks at the app straight after ----
await step('Today screen (4 calls each)', people.flatMap((p) => [
  () => call('GET', `/strivers/${p.self}/stats`, { token: p.token }),
  () => call('GET', `/mosques/${mosques[p.mosque].id}`, { token: p.token }),
  () => call('GET', '/buddies', { token: p.token }),
  () => call('GET', '/pulse', { token: p.token }),
]));
await step('Mosque leaderboard', people.map((p, i) => () => call('GET', `/mosques/${mosques[p.mosque].id}/leaderboard?period=${['week', 'month', 'all'][i % 3]}`, { token: p.token })));
await step('World leaderboard', people.map((p) => () => call('GET', '/world?period=week&sort=total&group=mosque&country=', { token: p.token })));
await step('Sign in again', people.slice(0, Math.min(300, people.length)).map((p, i) => () => call('POST', '/auth/login', { ip: `11.0.${(i >> 8) & 255}.${i & 255}`, body: { email: `p${i}@load.test`, password: 'password123' } })), 50);
await step('Owner console', Array.from({ length: 20 }, () => () => call('GET', '/owner', { token: owner })), 5);

// ---- what is in the database afterwards ----
const [today] = await db.query<{ n: number; people: number }>(`select count(*)::int as n, count(distinct striver_id)::int as people from checkins where fajr_date = $1`, [DAY]);
const [accounts] = await db.query<{ n: number }>(`select count(*)::int as n from users where email like 'p%@load.test'`);
console.table(table);
console.log(`People: ${PEOPLE}, at most ${AT_ONCE} requests in flight, ${MOSQUES} mosques, one server process.`);
console.log(`Accounts made: ${accounts.n} of ${PEOPLE}. Check-ins today: ${today.n} rows for ${today.people} people (first-time answers: ${fresh.n}).`);
const ok = accounts.n === PEOPLE && today.n === PEOPLE && today.people === PEOPLE && fresh.n === PEOPLE && table.every((r) => r.failed === 0);
console.log(ok ? 'PASS: nothing failed, nothing lost, nothing counted twice.' : 'FAIL: see the numbers above.');
server.close();
process.exit(ok ? 0 : 1);
