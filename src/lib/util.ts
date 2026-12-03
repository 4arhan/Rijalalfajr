import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, keepShown, lastShown, noteGets, type Win } from '../api';
import { dateLocale, t, tn } from './i18n';

/**
 * Load data for a screen, with reload. A screen that has been open before shows what it
 * showed last time straight away, and swaps in the fresh answer when it arrives, so moving
 * between tabs does not start from a blank screen each time.
 */
export function useLoad<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    let live = true;
    const [promise, gets] = noteGets(() => fnRef.current());
    // The same loader asking for the same things gives the same kind of answer.
    const key = gets.length ? `${fnRef.current.toString()}|${gets.join('|')}` : null;
    const before = key ? lastShown<T>(key) : undefined;
    if (before !== undefined) {
      setData(before);
      setError(null);
    }
    promise.then(
      (d) => {
        if (key) keepShown(key, d);
        if (live) {
          setData(d);
          setError(null);
        }
      },
      // With something already on the screen, a failed refresh leaves it there.
      (e) => live && before === undefined && setError(e instanceof ApiError ? e : new ApiError(0, 'error', String(e?.message ?? e))),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, reload, setData };
}

export function useNow(everyMs = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), everyMs);
    return () => clearInterval(t);
  }, [everyMs]);
  return now;
}

export function timeIn(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat(dateLocale(), { timeZone, hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
}

export function untilText(iso: string, now: Date) {
  const mins = Math.max(0, Math.round((new Date(iso).getTime() - now.getTime()) / 60000));
  const unit = (n: number, u: 'hour' | 'minute') => new Intl.NumberFormat(dateLocale(), { style: 'unit', unit: u, unitDisplay: 'narrow' }).format(n);
  const h = Math.floor(mins / 60);
  return h ? `${unit(h, 'hour')} ${unit(mins % 60, 'minute')}` : unit(mins, 'minute');
}

/** The part of the day at a mosque, which sets the sky behind the Today screen. */
export function skyPhase(win: Win | undefined, timeZone: string, now: Date): 'night' | 'dawn' | 'day' {
  if (!win || win.inWindow) return 'dawn';
  // Still waiting for today's Fajr: it is night.
  if (win.date === win.today) return 'night';
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', hourCycle: 'h23' }).format(now));
  return hour < 18 ? 'day' : 'night';
}

export function hijri(d = new Date()) {
  try {
    return new Intl.DateTimeFormat(`${dateLocale()}-ca-islamic-umalqura`, { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  } catch {
    return '';
  }
}

export function niceDate(date: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) {
  const [y, m, d] = date.split('-').map(Number);
  return new Intl.DateTimeFormat(dateLocale(), { ...opts, timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function addDays(date: string, n: number) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

/** A count with its noun, in the chosen language: plural(3, 'day') gives "3 days". */
export function plural(n: number, one: string, many = one + 's') {
  return tn(n, `{n} ${one}`, `{n} ${many}`);
}

/** The three age groups. A mosque can rename them; these are the names until it does. */
export function groupName(g: string) {
  return g === 'kids' ? t('Kids') : g === 'youth' ? t('Youth') : t('Adults');
}

/** A group label from the server: translated while it is still the default English one. */
export function showLabel(label: string) {
  return label === 'Kids' ? t('Kids') : label === 'Youth' ? t('Youth') : label === 'Adults' ? t('Adults') : label;
}

/** A name from a leaderboard: only the stand-in for a hidden name is translated. */
export function showName(name: string) {
  return name === 'Anonymous striver' ? t('Anonymous striver') : name;
}

export function distanceText(m: number) {
  return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`;
}

export function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error(t('This device cannot share its location.')));
    navigator.geolocation.getCurrentPosition(resolve, (e) => reject(new Error(e.code === 1 ? t('Location permission was refused.') : t('Could not find your location.'))), {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 30000,
    });
  });
}

/** A stable random id for this browser, sent with check-ins so staff can spot one phone used for many accounts. */
export function deviceId() {
  let id = localStorage.getItem('raf.device');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('raf.device', id);
  }
  return id;
}

/** Fajr hadith shown on the Today screen, one per day. */
export const HADITH = [
  { text: 'Whoever prays the dawn prayer is under the protection of Allah.', source: 'Sahih Muslim 657' },
  { text: 'The two rak‘ahs of Fajr are better than this world and all it contains.', source: 'Sahih Muslim 725' },
  { text: 'Whoever prays Isha in congregation, it is as if he stood half the night. And whoever prays Fajr in congregation, it is as if he prayed the whole night.', source: 'Sahih Muslim 656' },
  { text: 'Whoever prays the two cool prayers will enter Paradise.', source: 'Sahih al-Bukhari 574' },
  { text: 'Give glad tidings to those who walk to the mosques in the dark of complete light on the Day of Resurrection.', source: 'Sunan Abi Dawud 561' },
  { text: 'Angels come to you in succession by night and day, and they gather at the Fajr and Asr prayers.', source: 'Sahih al-Bukhari 555' },
];
