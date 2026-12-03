// Pretends the seed runs on 28 November 2026, so the demo matches the earlier screenshots.
const Real = Date;
const offset = Real.parse('2026-11-28T02:38:00Z') - Real.now();
class Fake extends Real {
  constructor(...a) { if (a.length === 0) super(Real.now() + offset); else super(...a); }
  static now() { return Real.now() + offset; }
}
globalThis.Date = Fake;
