// A small in-memory cache, kept for as long as this copy of the server lives.
// On Vercel one copy answers many requests at once, so a short-lived cache takes
// the repeated work (leaderboards, the world table, session look-ups) off the database.

interface Entry {
  value: Promise<unknown>;
  expires: number;
  tags: string[];
}

export class TtlCache {
  private map = new Map<string, Entry>();
  constructor(private max = 2000) {}

  /**
   * The cached value for a key, or the result of `load`. People asking for the same
   * thing at the same moment share one load, so a burst costs one trip to the database.
   */
  get<T>(key: string, ttlMs: number, load: () => Promise<T>, tags: string[] = []): Promise<T> {
    const now = Date.now();
    const hit = this.map.get(key);
    if (hit && hit.expires > now) return hit.value as Promise<T>;
    const value = load();
    const entry: Entry = { value, expires: now + ttlMs, tags };
    this.map.delete(key);
    this.map.set(key, entry);
    // A failed load is not kept.
    value.catch(() => {
      if (this.map.get(key) === entry) this.map.delete(key);
    });
    if (this.map.size > this.max) this.trim(now);
    return value;
  }

  peek<T>(key: string): Promise<T> | undefined {
    const hit = this.map.get(key);
    return hit && hit.expires > Date.now() ? (hit.value as Promise<T>) : undefined;
  }

  set<T>(key: string, ttlMs: number, value: T, tags: string[] = []) {
    this.map.delete(key);
    this.map.set(key, { value: Promise.resolve(value), expires: Date.now() + ttlMs, tags });
    if (this.map.size > this.max) this.trim(Date.now());
  }

  delete(key: string) {
    this.map.delete(key);
  }

  /** Forget everything that carries one of these tags. */
  invalidate(...tags: (string | null | undefined)[]) {
    const set = new Set(tags.filter(Boolean) as string[]);
    if (!set.size) return;
    for (const [key, e] of this.map) if (e.tags.some((t) => set.has(t))) this.map.delete(key);
  }

  clear() {
    this.map.clear();
  }

  get size() {
    return this.map.size;
  }

  private trim(now: number) {
    for (const [key, e] of this.map) if (e.expires <= now) this.map.delete(key);
    // Still too many: drop the oldest.
    for (const key of this.map.keys()) {
      if (this.map.size <= this.max) break;
      this.map.delete(key);
    }
  }
}

/** Counts events per key in a sliding window: used to slow down password guessing. */
export class RateLimiter {
  private hits = new Map<string, number[]>();

  /** How many seconds until `key` may try again, or 0 when it is under the limit. */
  blockedFor(key: string, limit: number, windowMs: number, now = Date.now()): number {
    const list = (this.hits.get(key) ?? []).filter((t) => t > now - windowMs);
    if (list.length) this.hits.set(key, list);
    else this.hits.delete(key);
    return list.length >= limit ? Math.max(1, Math.ceil((list[0] + windowMs - now) / 1000)) : 0;
  }

  hit(key: string, now = Date.now()) {
    const list = this.hits.get(key) ?? [];
    list.push(now);
    this.hits.set(key, list);
    if (this.hits.size > 20000) {
      // Never let a flood of made-up keys grow without end.
      for (const k of this.hits.keys()) {
        if (this.hits.size <= 10000) break;
        this.hits.delete(k);
      }
    }
  }

  reset(key: string) {
    this.hits.delete(key);
  }
}
