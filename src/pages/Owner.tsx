import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Activity, BarChart3, CalendarRange, Download, Flag, Globe2, HandHeart, Landmark, Megaphone, Search, Server, Users } from 'lucide-react';
import { kindLabel, type Sponsor } from './Sponsor';
import { api } from '../api';
import { Eyebrow, Field, Loading, Problem, Screen, Seg, Sheet, Switch, useAction, useToast } from '../ui';
import { groupName, niceDate, useLoad } from '../lib/util';
import { t, tn } from '../lib/i18n';

interface OwnerMosque {
  id: string; name: string; city: string; country: string; verified: boolean; suspended: boolean; practice: boolean;
  createdAt: string; fajrTime: string | null; timezone: string; checkins: number; week: number; lastCheckin: string | null; members: number; admins: string;
}
interface OwnerData {
  mosques: OwnerMosque[];
  reports: { id: string; target_type: string; target_id: string; reason: string; reporter: string | null }[];
  totals: {
    users: number; strivers: number; mosques: number; checkins: number; users7: number; users30: number; checkinsToday: number;
    checkins7: number; people7: number; mosques7: number; waiting: number; sessions: number;
  };
  sponsors: Sponsor[];
  seasons: { id: string; name: string; startDate: string; endDate: string }[];
  days: { date: string; checkins: number; signups: number }[];
  ages: { bands: { label: string; n: number }[]; unknown: number };
  groups: Record<string, number>;
  countries: { country: string; mosques: number; members: number }[];
  settings: { notice: string; signupsOpen: boolean };
  system: { build: string; environment: string; region: string; dbMs: number; dbBytes: number; schema: number; upSec: number; cached: number; owners: number };
}
interface OwnerUser {
  id: string; email: string; name: string; createdAt: string; grp: string | null; age: number | null; mosqueId: string | null; mosque: string | null;
  checkins: number; lastCheckin: string | null; family: number; sessions: number; staffAt: string; owner: boolean;
}

type Tab = 'overview' | 'mosques' | 'people' | 'settings';
type Reload = () => void;
type Act = ReturnType<typeof useAction>;

/** The age bands arrive in English; these are the same words in the chosen language. */
function bandLabel(label: string) {
  return (
    {
      'Under 12': t('Under 12'), '12 to 17': t('12 to 17'), '18 to 29': t('18 to 29'),
      '30 to 44': t('30 to 44'), '45 to 59': t('45 to 59'), '60 and over': t('60 and over'),
    }[label] ?? label
  );
}

function size(bytes: number) {
  return bytes > 1e9 ? `${(bytes / 1e9).toFixed(2)} GB` : `${(bytes / 1e6).toFixed(1)} MB`;
}

async function download(path: string, name: string) {
  const blob = await api<Blob>(path, { raw: true });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
}

/** Rows of a label, a bar and a number: who is here, by age or by country. */
function Rows({ rows }: { rows: { label: string; n: number; sub?: string }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <div className="hbars">
      {rows.map((r) => (
        <div key={r.label}>
          <span className="truncate">{r.label}</span>
          <div className="meter"><i style={{ width: `${(r.n / max) * 100}%` }} /></div>
          <b className="num">{r.n.toLocaleString()}</b>
        </div>
      ))}
    </div>
  );
}

function Bars({ days, pick, label }: { days: OwnerData['days']; pick: (d: OwnerData['days'][number]) => number; label: string }) {
  const max = Math.max(1, ...days.map(pick));
  return (
    <div className="bars" role="img" aria-label={label}>
      {days.map((d) => (
        <div key={d.date} title={`${niceDate(d.date)}: ${pick(d)}`}>
          <span className="num">{pick(d) || ''}</span>
          <i style={{ height: `${(pick(d) / max) * 78}%` }} />
          <span>{Number(d.date.slice(8))}</span>
        </div>
      ))}
    </div>
  );
}

function Overview({ data, act, reload }: { data: OwnerData; act: Act; reload: Reload }) {
  const x = data.totals;
  const [chart, setChart] = useState<'checkins' | 'signups'>('checkins');
  return (
    <>
      <section className="hero">
        <Eyebrow>{t('Everything so far')}</Eyebrow>
        <div className="big num" style={{ marginTop: 12 }}>{x.checkins.toLocaleString()}<small>{t('Fajr check-ins')}</small></div>
        <div className="stats">
          <div><label>{t('Mosques')}</label><b className="num">{x.mosques.toLocaleString()}</b></div>
          <div><label>{t('Accounts')}</label><b className="num">{x.users.toLocaleString()}</b></div>
          <div><label>{t('Strivers')}</label><b className="num">{x.strivers.toLocaleString()}</b></div>
        </div>
      </section>
      <section className="card">
        <Eyebrow icon={<Activity size={15} />}>{t('Right now')}</Eyebrow>
        <div className="tiles">
          <div><b className="num">{x.checkinsToday.toLocaleString()}</b><span>{t('Check-ins today')}</span></div>
          <div><b className="num">{x.checkins7.toLocaleString()}</b><span>{t('Check-ins, last 7 days')}</span></div>
          <div><b className="num">{x.people7.toLocaleString()}</b><span>{t('People at Fajr, last 7 days')}</span></div>
          <div><b className="num">{x.mosques7.toLocaleString()}</b><span>{t('Mosques active, last 7 days')}</span></div>
          <div><b className="num">{x.users7.toLocaleString()}</b><span>{t('New accounts, last 7 days')}</span></div>
          <div><b className="num">{x.users30.toLocaleString()}</b><span>{t('New accounts, last 30 days')}</span></div>
          <div><b className="num">{x.waiting.toLocaleString()}</b><span>{t('Mosques waiting for approval')}</span></div>
          <div><b className="num">{x.sessions.toLocaleString()}</b><span>{t('Devices signed in')}</span></div>
        </div>
      </section>
      <section className="card">
        <div className="between" style={{ marginBottom: 10 }}>
          <Eyebrow icon={<BarChart3 size={15} />}>{t('Last 14 days')}</Eyebrow>
        </div>
        <Seg value={chart} onChange={setChart} options={[{ value: 'checkins', label: t('Check-ins') }, { value: 'signups', label: t('New accounts') }]} />
        <div style={{ marginTop: 14 }}>
          <Bars days={data.days} pick={(d) => d[chart]} label={chart === 'checkins' ? t('Check-ins for the last 14 days') : t('New accounts for the last 14 days')} />
        </div>
      </section>
      <section className="card">
        <Eyebrow icon={<Flag size={15} />}>{t('Open reports')}</Eyebrow>
        {data.reports.length ? (
          <div className="list">
            {data.reports.map((r) => (
              <div className="item" key={r.id}>
                <span className="grow">
                  <b>{r.reason}</b>
                  <span className="sub" style={{ display: 'block' }}>
                    {r.target_type === 'mosque' ? <Link to={`/m/${r.target_id}`}>{t('Open the mosque')}</Link> : `${r.target_type} ${r.target_id}`} · {t('from {who}', { who: r.reporter ?? t('a deleted account') })}
                  </span>
                </span>
                <button className="btn soft sm" disabled={act.busy} onClick={() => act.run(async () => { await api(`/owner/reports/${r.id}/resolve`, { method: 'POST' }); reload(); })}>{t('Done')}</button>
              </div>
            ))}
          </div>
        ) : <p className="muted small">{t('No open reports.')}</p>}
      </section>
      <section className="card">
        <Eyebrow icon={<Users size={15} />}>{t('Ages')}</Eyebrow>
        <p className="muted small" style={{ marginBottom: 10 }}>{t('People with their own account, by the age they gave.')}</p>
        <Rows rows={[...data.ages.bands.map((b) => ({ label: bandLabel(b.label), n: b.n })), ...(data.ages.unknown ? [{ label: t('Age not given'), n: data.ages.unknown }] : [])]} />
        <p className="muted small" style={{ marginTop: 12 }}>
          {t('Everyone, with family members and names on attendance lists:')} {['kids', 'youth', 'adults'].map((g) => `${groupName(g)} ${(data.groups[g] ?? 0).toLocaleString()}`).join(' · ')}
        </p>
      </section>
      {data.countries.length > 0 && (
        <section className="card">
          <Eyebrow icon={<Globe2 size={15} />}>{t('Countries')}</Eyebrow>
          <p className="muted small" style={{ marginBottom: 10 }}>{t('Mosques in each country.')}</p>
          <Rows rows={data.countries.map((c) => ({ label: c.country, n: c.mosques }))} />
        </section>
      )}
    </>
  );
}

function Mosques({ data, act, reload }: { data: OwnerData; act: Act; reload: Reload }) {
  const [q, setQ] = useState('');
  const [show, setShow] = useState<'all' | 'waiting' | 'quiet' | 'suspended'>(data.totals.waiting ? 'waiting' : 'all');
  const [open, setOpen] = useState<OwnerMosque | null>(null);
  const [typed, setTyped] = useState('');
  const toast = useToast();
  const needle = q.trim().toLowerCase();
  const list = data.mosques.filter((m) =>
    (show === 'all' || (show === 'waiting' && !m.verified && !m.suspended) || (show === 'quiet' && m.week === 0 && !m.suspended) || (show === 'suspended' && m.suspended)) &&
    (!needle || `${m.name} ${m.city} ${m.country} ${m.admins}`.toLowerCase().includes(needle)));
  const set = (m: OwnerMosque, body: object) => act.run(async () => { await api(`/owner/mosques/${m.id}`, { body }); setOpen(null); reload(); });
  const close = () => { setOpen(null); setTyped(''); };
  return (
    <>
      <section className="card form">
        <Eyebrow icon={<Landmark size={15} />}>{t('Mosques')}</Eyebrow>
        <p className="muted small">{t('Approved mosques appear on the world leaderboard. Tap a mosque for more.')}</p>
        <div className="searchbox"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Search by name, city or admin email')} aria-label={t('Search mosques')} /></div>
        <Seg value={show} onChange={setShow} options={[
          { value: 'all', label: t('All') }, { value: 'waiting', label: t('Waiting') }, { value: 'quiet', label: t('Quiet') }, { value: 'suspended', label: t('Suspended') },
        ]} />
        {show === 'quiet' && <p className="muted small">{t('Mosques with no check-in in the last 7 days.')}</p>}
        <div className="list">
          {list.map((m) => (
            <button className="item" key={m.id} onClick={() => setOpen(m)} style={{ textAlign: 'start' }}>
              <span className="grow">
                <b>{m.name}</b>
                <span className="sub" style={{ display: 'block' }}>
                  {[[m.city, m.country].filter(Boolean).join(', '), tn(m.members, '{n} member', '{n} members'), t('{n} this week', { n: m.week })].filter(Boolean).join(' · ')}
                </span>
              </span>
              <span className={`pill ${m.suspended ? 'grey' : m.verified ? '' : 'gold'}`}>{m.suspended ? t('Suspended') : m.verified ? t('Approved') : t('Waiting')}</span>
            </button>
          ))}
        </div>
        {!list.length && <p className="muted small">{t('No mosque matches.')}</p>}
        <button className="btn ghost" disabled={act.busy} onClick={() => act.run(() => download('/owner/export/mosques.csv', 'rijal-al-fajr-mosques.csv'))}><Download size={16} /> {t('Download all mosques (CSV)')}</button>
      </section>
      {open && (
        <Sheet title={open.name} onClose={close}>
          <div className="form">
            <div className="kv">
              <span>{t('Place')}</span><b>{[open.city, open.country].filter(Boolean).join(', ') || '—'}</b>
              <span>{t('Registered')}</span><b>{niceDate(open.createdAt.slice(0, 10), { day: 'numeric', month: 'short', year: 'numeric' })}</b>
              <span>{t('Members')}</span><b className="num">{open.members.toLocaleString()}</b>
              <span>{t('Check-ins')}</span><b className="num">{open.checkins.toLocaleString()}</b>
              <span>{t('Last check-in')}</span><b>{open.lastCheckin ? niceDate(open.lastCheckin, { day: 'numeric', month: 'short', year: 'numeric' }) : t('Never')}</b>
              <span>{t('Fajr time')}</span><b>{open.fajrTime ? `${open.fajrTime} (${open.timezone})` : t('Worked out from the sun ({zone})', { zone: open.timezone })}</b>
              <span>{t('Admins')}</span><b style={{ wordBreak: 'break-word' }}>{open.admins || t('None')}</b>
            </div>
            {open.admins && (
              <button className="btn ghost sm" onClick={() => navigator.clipboard?.writeText(open.admins).then(() => toast(t('Copied')))}>{t('Copy admin emails')}</button>
            )}
            <Link className="btn soft" to={`/m/${open.id}`}>{t('Open the mosque page')}</Link>
            <div className="grid2">
              <button className={`btn ${open.verified ? 'ghost' : ''}`} disabled={act.busy} onClick={() => set(open, { verified: !open.verified })}>{open.verified ? t('Unapprove') : t('Approve')}</button>
              <button className="btn ghost" disabled={act.busy} onClick={() => set(open, { suspended: !open.suspended })}>{open.suspended ? t('Restore') : t('Suspend')}</button>
            </div>
            {open.practice && (
              <button className="btn ghost" disabled={act.busy} onClick={() => set(open, { practice: false })}>{t('Turn practice mode off')}</button>
            )}
            <p className="muted small">{t('A suspended mosque is hidden and cannot take check-ins. Nothing is deleted, and it can be restored.')}</p>
            <Field label={t('Delete for good')} hint={t('This removes the mosque with its check-ins, challenges and attendance list. Type the name of the mosque to confirm.')}>
              <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={open.name} autoComplete="off" />
            </Field>
            <button className="btn danger" disabled={act.busy || typed.trim().toLowerCase() !== open.name.trim().toLowerCase()}
              onClick={() => act.run(async () => { await api(`/owner/mosques/${open.id}`, { method: 'DELETE', body: { name: typed } }); close(); reload(); })}>{t('Delete this mosque')}</button>
            {act.error && <div className="note err">{act.error}</div>}
          </div>
        </Sheet>
      )}
    </>
  );
}

function People({ act }: { act: Act }) {
  const [q, setQ] = useState('');
  const [asked, setAsked] = useState('');
  const [open, setOpen] = useState<OwnerUser | null>(null);
  const [pass, setPass] = useState('');
  const toast = useToast();
  // Wait for a pause in the typing before asking.
  useEffect(() => {
    const id = setTimeout(() => setAsked(q.trim()), 300);
    return () => clearTimeout(id);
  }, [q]);
  const found = useLoad(() => api<{ users: OwnerUser[] }>(`/owner/users?q=${encodeURIComponent(asked)}`), [asked]);
  const close = () => { setOpen(null); setPass(''); };
  const date = (d: string) => niceDate(d.slice(0, 10), { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <>
      <section className="card form">
        <Eyebrow icon={<Users size={15} />}>{t('People')}</Eyebrow>
        <p className="muted small">{t('Find an account by name or email. The newest accounts come first.')}</p>
        <div className="searchbox"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Name or email')} aria-label={t('Search people')} /></div>
        {found.error ? <div className="note err">{found.error.message}</div> : !found.data ? <Loading /> : (
          <div className="list">
            {found.data.users.map((u) => (
              <button className="item" key={u.id} onClick={() => setOpen(u)} style={{ textAlign: 'start' }}>
                <span className="grow" style={{ minWidth: 0 }}>
                  <b className="truncate" style={{ display: 'block' }}>{u.name}</b>
                  <span className="sub truncate" style={{ display: 'block' }}>{[u.email, u.mosque].filter(Boolean).join(' · ')}</span>
                </span>
                {u.owner ? <span className="pill gold">{t('Owner')}</span> : u.staffAt ? <span className="pill">{t('Staff')}</span> : null}
              </button>
            ))}
          </div>
        )}
        {found.data && !found.data.users.length && <p className="muted small">{t('No account matches.')}</p>}
        {found.data?.users.length === 50 && <p className="muted small">{t('Showing the first 50. Search to narrow it down.')}</p>}
        <button className="btn ghost" disabled={act.busy} onClick={() => act.run(() => download('/owner/export/users.csv', 'rijal-al-fajr-accounts.csv'))}><Download size={16} /> {t('Download all accounts (CSV)')}</button>
      </section>
      {open && (
        <Sheet title={open.name} onClose={close}>
          <div className="form">
            <div className="kv">
              <span>{t('Email')}</span><b style={{ wordBreak: 'break-word' }}>{open.email}</b>
              <span>{t('Joined')}</span><b>{date(open.createdAt)}</b>
              <span>{t('Age')}</span><b>{open.age ?? t('Not given')}{open.grp ? ` · ${groupName(open.grp)}` : ''}</b>
              <span>{t('Mosque')}</span><b>{open.mosqueId ? <Link to={`/m/${open.mosqueId}`}>{open.mosque}</Link> : t('None')}</b>
              <span>{t('Check-ins')}</span><b className="num">{open.checkins.toLocaleString()}</b>
              <span>{t('Last check-in')}</span><b>{open.lastCheckin ? date(open.lastCheckin) : t('Never')}</b>
              <span>{t('Family members')}</span><b className="num">{open.family}</b>
              <span>{t('Devices signed in')}</span><b className="num">{open.sessions}</b>
              {open.staffAt && <><span>{t('Staff at')}</span><b>{open.staffAt}</b></>}
            </div>
            <Field label={t('Set a new password')} hint={t('For someone who is locked out. Tell them the new password yourself; they are signed out everywhere and can change it after signing in.')}>
              <input value={pass} onChange={(e) => setPass(e.target.value)} minLength={8} maxLength={200} autoComplete="off" placeholder={t('At least 8 characters')} />
            </Field>
            <button className="btn" disabled={act.busy || pass.length < 8}
              onClick={() => act.run(async () => { await api(`/owner/users/${open.id}/password`, { body: { password: pass } }); toast(t('Password changed')); close(); found.reload(); })}>{t('Save new password')}</button>
            <button className="btn ghost" disabled={act.busy || !open.sessions}
              onClick={() => act.run(async () => { await api(`/owner/users/${open.id}/signout`, { method: 'POST' }); toast(t('Signed out everywhere')); close(); found.reload(); })}>{t('Sign out on every device')}</button>
            {!open.owner && (
              <button className="btn danger" disabled={act.busy}
                onClick={() => confirm(t('Delete {name} and all their check-ins? This cannot be undone.', { name: open.name })) &&
                  act.run(async () => { await api(`/owner/users/${open.id}`, { method: 'DELETE' }); toast(t('Account deleted')); close(); found.reload(); })}>{t('Delete this account')}</button>
            )}
            {act.error && <div className="note err">{act.error}</div>}
          </div>
        </Sheet>
      )}
    </>
  );
}

function Settings({ data, act, reload }: { data: OwnerData; act: Act; reload: Reload }) {
  const today = new Date().toISOString().slice(0, 10);
  const [season, setSeason] = useState({ name: '', startDate: today, endDate: today });
  const [notice, setNotice] = useState(data.settings.notice);
  const toast = useToast();
  const sys = data.system;
  const far = sys.dbMs > 400;
  return (
    <>
      <section className="card form">
        <Eyebrow icon={<Megaphone size={15} />}>{t('Notice to everyone')}</Eyebrow>
        <p className="muted small">{t('A short message at the top of the Today screen for every person, such as planned maintenance. Leave it empty to show nothing.')}</p>
        <Field label={t('Message')} hint={t('{n} of 280 characters', { n: notice.length })}>
          <textarea value={notice} onChange={(e) => setNotice(e.target.value)} maxLength={280} rows={3} />
        </Field>
        <div className="grid2">
          <button className="btn" disabled={act.busy || notice.trim() === data.settings.notice} onClick={() => act.run(async () => { await api('/owner/settings', { body: { notice } }); toast(t('Saved')); reload(); })}>{t('Save notice')}</button>
          <button className="btn ghost" disabled={act.busy || !data.settings.notice} onClick={() => act.run(async () => { await api('/owner/settings', { body: { notice: '' } }); setNotice(''); toast(t('Saved')); reload(); })}>{t('Clear')}</button>
        </div>
        <Switch label={t('New accounts allowed')} hint={t('Turn this off to pause sign-ups, for example during an attack. People who already have an account are not affected.')}
          checked={data.settings.signupsOpen} onChange={(v) => act.run(async () => { await api('/owner/settings', { body: { signupsOpen: v } }); reload(); })} />
      </section>
      <section className="card form">
        <Eyebrow icon={<CalendarRange size={15} />}>{t('Worldwide seasons')}</Eyebrow>
        <p className="muted small">{t('A season is a world table for a set of dates, such as a winter 40 days. Every approved mosque takes part.')}</p>
        {data.seasons.map((s) => (
          <div className="between" key={s.id}>
            <span><b>{s.name}</b><span className="muted small" style={{ display: 'block' }}>{t('{startDate} to {endDate}', { startDate: s.startDate, endDate: s.endDate })}</span></span>
            <button className="btn sm danger" disabled={act.busy} onClick={() => confirm(t('Delete this season?')) && act.run(async () => { await api(`/owner/seasons/${s.id}`, { method: 'DELETE' }); reload(); })}>{t('Delete')}</button>
          </div>
        ))}
        <Field label={t('New season')}><input value={season.name} onChange={(e) => setSeason({ ...season, name: e.target.value })} maxLength={60} placeholder={t('e.g. Winter 40 Days of Fajr')} /></Field>
        <div className="grid2">
          <Field label={t('First day')}><input type="date" value={season.startDate} onChange={(e) => setSeason({ ...season, startDate: e.target.value })} /></Field>
          <Field label={t('Last day')}><input type="date" value={season.endDate} onChange={(e) => setSeason({ ...season, endDate: e.target.value })} /></Field>
        </div>
        <button className="btn" disabled={act.busy || season.name.trim().length < 2} onClick={() => act.run(async () => { await api('/owner/seasons', { body: season }); setSeason({ ...season, name: '' }); reload(); })}>{t('Start season')}</button>
      </section>
      <section className="card">
        <Eyebrow icon={<HandHeart size={15} />}>{t('Sponsor offers')}</Eyebrow>
        {data.sponsors.length ? (
          <div className="list">
            {data.sponsors.map((s) => (
              <div className="item" key={s.id}>
                <span className="grow">
                  <b>{s.name}</b>
                  <span className="sub" style={{ display: 'block' }}>{s.scope === 'mosque' ? t('For {mosqueName}', { mosqueName: s.mosqueName }) : t('Open to {country}', { country: s.country })} · {s.kinds.map(kindLabel).join(', ')} · {s.email}</span>
                </span>
                <button className="btn sm danger" disabled={act.busy} onClick={() => confirm(t('Remove this offer?')) && act.run(async () => { await api(`/sponsors/${s.id}`, { method: 'DELETE' }); reload(); })}>{t('Remove')}</button>
              </div>
            ))}
          </div>
        ) : <p className="muted small">{t('No sponsor offers yet.')}</p>}
      </section>
      <section className="card form">
        <Eyebrow icon={<Server size={15} />}>{t('System')}</Eyebrow>
        <div className="kv">
          <span>{t('Database answer time')}</span><b className="num">{sys.dbMs} ms</b>
          <span>{t('Database size')}</span><b className="num">{size(sys.dbBytes)}</b>
          <span>{t('Server region')}</span><b>{sys.region || t('This computer')}</b>
          <span>{t('Environment')}</span><b>{sys.environment}</b>
          <span>{t('Version')}</span><b>{sys.build || '—'}</b>
          <span>{t('Database version')}</span><b className="num">{sys.schema}</b>
          <span>{t('Owners')}</span><b className="num">{sys.owners}</b>
        </div>
        {far && <div className="note">{t('The database is answering slowly. Check that the server and the database are in the same region, and that the database is not on a plan that goes to sleep.')}</div>}
        <button className="btn ghost" disabled={act.busy} onClick={reload}>{t('Measure again')}</button>
      </section>
    </>
  );
}

export function OwnerPage() {
  const { data, error, reload } = useLoad(() => api<OwnerData>('/owner'), []);
  const act = useAction();
  const [tab, setTab] = useState<Tab>('overview');
  if (error) return <Screen title={t('Owner console')} back="/me"><Problem error={error} retry={reload} /></Screen>;
  if (!data) return <Screen title={t('Owner console')} back="/me"><Loading /></Screen>;
  return (
    <Screen title={t('Owner console')} back="/me">
      <Seg value={tab} onChange={setTab} options={[
        { value: 'overview', label: t('Overview') },
        { value: 'mosques', label: data.totals.waiting ? t('Mosques ({n})', { n: data.totals.waiting }) : t('Mosques') },
        { value: 'people', label: t('People') },
        { value: 'settings', label: t('Settings') },
      ]} />
      {act.error && tab !== 'people' && <div className="note err">{act.error}</div>}
      {tab === 'overview' && <Overview data={data} act={act} reload={reload} />}
      {tab === 'mosques' && <Mosques data={data} act={act} reload={reload} />}
      {tab === 'people' && <People act={act} />}
      {tab === 'settings' && <Settings data={data} act={act} reload={reload} />}
    </Screen>
  );
}
