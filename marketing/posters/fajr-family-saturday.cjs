// Makes the poster for the Saturday family Fajr with a guest speaker, in the bright blue and pink of the Hero cards.
//   node marketing/posters/fajr-family-saturday.cjs
// It writes <mosque>-fajr-family-saturday-26-dec.png (2160 by 2700) next to this file. Everything said is in WORDS. It needs Playwright.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const WORDS = {
  mosque: 'Virgin Mary Mosque',
  kicker: 'Heroes of Fajr', kickerMore: 'Saturday family morning',
  lead: 'A special Fajr for the whole family',
  title: ['Bring the kids', 'to Fajr!'],
  sub: 'Come for Fajr at 5:00 AM with your wife and children, sons and daughters.',
  findOut: 'After the prayer',
  points: [
    ['book', 'The story of Luqman', 'The wise man, and his advice to his son.'],
    ['star', 'An inspiring talk made for kids', 'Short, lively and easy to follow.'],
    ['users', 'Interactive kids session', 'Games, questions and fun together.'],
    ['coffee', 'Refreshments', 'Something to eat and drink for everyone.'],
  ],
  speakerLabel: 'Guest speaker', speaker: '',
  welcome: 'Boys and girls, brothers and sisters: everyone welcome',
  day: '26', weekday: 'Saturday', month: 'December 2026',
  time: ['Fajr iqamah', '5:00 AM'], venue: ['Virgin Mary Mosque', '143 Hogans Road,\nHoppers Crossing'],
  photo: 'speakers/guest-2026-12-26.jpg',
};
const slug = WORDS.mosque.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const data = (file) => fs.readFileSync(path.join(__dirname, file)).toString('base64');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// The colours of the cards.
const NAVY = '#1a2f9c', BLUE = '#2a5fe8', PINK = '#f23f95', ROSE = '#d81572', SUN = '#ffd34d', GOLD = '#ffb800';

const ICONS = {
  clock: [['circle', { cx: 12, cy: 12, r: 10 }], ['path', { d: 'M12 6v6l4 2' }]],
  users: [['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }], ['path', { d: 'M16 3.128a4 4 0 0 1 0 7.744' }], ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }], ['circle', { cx: 9, cy: 7, r: 4 }]],
  coffee: [['path', { d: 'M10 2v2' }], ['path', { d: 'M14 2v2' }], ['path', { d: 'M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1' }], ['path', { d: 'M6 2v2' }]],
  pin: [['path', { d: 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0' }], ['circle', { cx: 12, cy: 10, r: 3 }]],
  book: [['path', { d: 'M12 7v14' }], ['path', { d: 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z' }]],
  star: [['path', { d: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9Z' }]],
};
const icon = (name, size, stroke, width = 2.2) => `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name].map(([tag, a]) => `<${tag} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('')}</svg>`;
const sparkle = (x, y, s, o = 1) => `<path transform="translate(${x} ${y}) scale(${s})" opacity="${o}" d="M0-10C1-3 3-1 10 0C3 1 1 3 0 10C-1 3-3 1-10 0C-3-1-1-3 0-10Z" fill="#fff"/>`;
function skyline(width) {
  const dome = (cx, base, r, lift) => `M${cx - r} ${base}C${cx - r} ${base - r * 1.05} ${cx - r * 0.22} ${base - r * 1.16} ${cx} ${base - r * lift}C${cx + r * 0.22} ${base - r * 1.16} ${cx + r} ${base - r * 1.05} ${cx + r} ${base}Z`;
  const tower = (x, top, w) => `M${x - w / 2} 190V${top + w * 1.5}h${-w * 0.25}v${-w * 0.45}h${w * 0.25}V${top}L${x} ${top - w * 1.9}L${x + w / 2} ${top}v${w * 1.05}h${w * 0.25}v${w * 0.45}h${-w * 0.25}V190Z`;
  const d = ['M40 190V132h340v58Z', 'M118 132V104h184v28Z', dome(210, 106, 72, 1.62), dome(104, 134, 34, 1.5), dome(316, 134, 34, 1.5), tower(52, 66, 18), tower(368, 66, 18), tower(8, 118, 12), tower(412, 118, 12)].join('');
  return `<svg class="sky" viewBox="0 0 420 190" width="${width}" height="${width * 190 / 420}"><path d="${d}" fill="#fff"/></svg>`;
}

/** Rays of light, as behind the gold cards. */
const rays = (size) => `<svg class="rays" viewBox="-100 -100 200 200" width="${size}" height="${size}">${Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M0 0L-9 -100L9 -100Z" fill="#fff" opacity=".13"/>`).join('')}</svg>`;
/** A gold sticker with a zigzag edge: the time, where nobody can miss it. */
const badge = (size, top, big) => `<svg class="badge" viewBox="-100 -100 200 200" width="${size}" height="${size}"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe98a"/><stop offset="1" stop-color="${GOLD}"/></linearGradient></defs><path d="${Array.from({ length: 36 }, (_, i) => { const r = i % 2 ? 84 : 98, a = i * Math.PI / 18; return `${i ? 'L' : 'M'}${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`; }).join('')}Z" fill="url(#bg)" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><circle r="70" fill="none" stroke="${NAVY}" stroke-width="2.5" stroke-dasharray="1 7" stroke-linecap="round"/><text y="-22" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="21" letter-spacing="4" fill="${NAVY}">${esc(top)}</text><text y="18" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="38" fill="${NAVY}">${esc(big)}</text><text y="44" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="17" letter-spacing="3" fill="${ROSE}">SATURDAY</text></svg>`;

const css = `
@font-face { font-family: Manrope; src: url(data:font/woff2;base64,${data('fonts/manrope-latin-wght-normal.woff2')}) format('woff2'); font-weight: 200 800; }
@font-face { font-family: Fredoka; src: url(data:font/woff2;base64,${data('../cards/fonts/fredoka-latin-700.woff2')}) format('woff2'); font-weight: 700; }
@font-face { font-family: Fredoka; src: url(data:font/woff2;base64,${data('../cards/fonts/fredoka-latin-600.woff2')}) format('woff2'); font-weight: 600; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1080px; height: 1350px; font-family: Manrope, sans-serif; color: #fff; -webkit-font-smoothing: antialiased; }
.poster { position: relative; width: 1080px; height: 1350px; padding: 44px 56px 0; overflow: hidden; background: linear-gradient(168deg, #1c3bc9 0%, ${BLUE} 30%, #7c44e0 60%, ${PINK} 92%); }
.poster > svg.bg { position: absolute; inset: 0; }
.poster > .sky { position: absolute; left: 50%; bottom: 96px; transform: translateX(-50%); opacity: .3; }
.poster > .glow { position: absolute; left: -100px; right: -100px; bottom: -260px; height: 640px; background: radial-gradient(closest-side, rgba(255, 211, 77, .75), rgba(255, 150, 120, .35) 55%, rgba(255, 150, 120, 0)); }
.badge { position: absolute !important; right: 34px; top: 168px; transform: rotate(9deg); filter: drop-shadow(0 8px 0 rgba(15, 22, 100, .35)); }
.who { position: relative; }
.who .rays { position: absolute; left: 50%; top: 190px; transform: translate(-50%, -50%); }
.who .ph, .who .name { position: relative; }
.poster > * { position: relative; }
.ic { flex: none; display: block; }
.top { display: flex; justify-content: space-between; align-items: center; }
.logo { padding: 12px 18px; border-radius: 26px; background: #fff; box-shadow: 0 8px 24px rgba(10, 20, 90, .25); }
.logo img { display: block; height: 84px; }
.top .k { text-align: right; font-size: 21px; font-weight: 800; letter-spacing: 4px; text-transform: uppercase; color: ${SUN}; }
.top .k b { display: block; margin-top: 2px; font-family: Fredoka; font-size: 32px; font-weight: 600; letter-spacing: 0; text-transform: none; color: #fff; }
.lead { margin-top: 22px; display: flex; align-items: center; gap: 16px; font-size: 21px; font-weight: 800; letter-spacing: 4.5px; text-transform: uppercase; }
.lead i { width: 44px; height: 4px; border-radius: 2px; background: ${SUN}; }
h1 { margin-top: 2px; font-family: Fredoka; font-weight: 700; font-size: 114px; line-height: 1.04; letter-spacing: -1px; -webkit-text-stroke: 14px ${NAVY}; paint-order: stroke fill; filter: drop-shadow(0 7px 0 rgba(15, 22, 100, .55)); }
h1 span { display: block; color: ${SUN}; }
.sub { margin-top: 18px; width: 640px; font-size: 29px; font-weight: 700; line-height: 1.3; }
.mid { margin-top: 24px; display: flex; gap: 28px; align-items: flex-end; }
.left { flex: 1; }
.lab { font-size: 19px; font-weight: 800; letter-spacing: 4.5px; text-transform: uppercase; color: ${SUN}; }
.left ul { list-style: none; margin-top: 12px; display: flex; flex-direction: column; gap: 12px; }
.left li { display: flex; align-items: center; gap: 18px; padding: 15px 22px 15px 16px; border-radius: 26px; background: #fff; color: ${NAVY}; box-shadow: 0 7px 0 rgba(15, 22, 100, .28); }
.left li b { flex: none; width: 60px; height: 60px; border-radius: 50%; background: ${BLUE}; display: flex; align-items: center; justify-content: center; }
.left li:nth-child(even) b { background: ${ROSE}; }
.left li strong { display: block; font-family: Fredoka; font-weight: 600; font-size: 31px; line-height: 1.12; }
.left li span { display: block; margin-top: 2px; font-size: 21px; font-weight: 600; line-height: 1.25; color: #3a468f; }
.who { flex: none; width: 344px; }
.who .ph { height: 426px; border-radius: 172px 172px 0 0; border: 7px solid #fff; border-bottom: 0; background: url(data:image/jpeg;base64,${data(WORDS.photo)}) center top / cover; box-shadow: 0 0 0 5px ${SUN}; }
.who .name { position: relative; padding: 14px 10px 16px; border-radius: 0 0 26px 26px; background: ${NAVY}; box-shadow: 0 0 0 5px ${SUN}; text-align: center; }
.who .name small { display: block; font-size: 17px; font-weight: 800; letter-spacing: 4.5px; text-transform: uppercase; color: ${SUN}; }
.who .name strong { display: block; margin-top: 2px; font-family: Fredoka; font-weight: 600; font-size: 34px; line-height: 1.1; }
.wel { margin-top: 22px; display: flex; align-items: center; justify-content: center; gap: 14px; height: 62px; border-radius: 31px; background: rgba(255, 255, 255, .2); border: 3px solid #fff; font-size: 26px; font-weight: 800; }
.bar { position: absolute; left: 56px; right: 56px; bottom: 44px; height: 150px; display: flex; border-radius: 34px; overflow: hidden; background: #fff; color: ${NAVY}; box-shadow: 0 8px 0 rgba(90, 10, 80, .3), 0 0 0 5px rgba(255, 255, 255, .35); }
.bar .date { flex: none; width: 400px; display: flex; align-items: center; gap: 18px; padding: 0 30px; background: linear-gradient(135deg, ${SUN}, ${GOLD}); }
.bar .date b { font-family: Fredoka; font-weight: 700; font-size: 104px; line-height: 1; letter-spacing: -2px; }
.bar .date strong { display: block; font-family: Fredoka; font-weight: 600; font-size: 40px; line-height: 1.05; }
.bar .date span { display: block; font-size: 24px; font-weight: 700; }
.bar .cell { flex: 1; padding: 20px 0 0 26px; border-left: 2px solid #dfe5ff; }
.bar .cell:nth-child(2) { flex: 0.72; border-left: 0; }
.bar .cell small { display: flex; align-items: center; gap: 8px; font-size: 17px; font-weight: 800; letter-spacing: 4px; text-transform: uppercase; color: ${ROSE}; }
.bar .cell strong { display: block; margin-top: 6px; font-family: Fredoka; font-weight: 600; font-size: 31px; line-height: 1.12; white-space: nowrap; }
.bar .cell span { display: block; margin-top: 2px; font-size: 18px; font-weight: 700; line-height: 1.2; color: #3a468f; }
`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(WORDS.mosque)} · ${esc(WORDS.title.join(' '))}</title><style>${css}</style></head><body>
<div class="poster">
  <svg class="bg" viewBox="0 0 1080 1350" width="1080" height="1350"><circle cx="930" cy="330" r="330" fill="#fff" opacity=".06"/><circle cx="930" cy="330" r="220" fill="#fff" opacity=".06"/>${[[600, 150, 2.2], [710, 250, 1.2, .8], [1010, 190, 1.6], [520, 60, 1, .7], [985, 610, 1.4, .8], [60, 640, 1.2, .7], [680, 420, 1.1, .7], [1030, 1090, 1.3, .8], [40, 1100, 1, .7]].map((s) => sparkle(...s)).join('')}</svg>
  <div class="glow"></div>${skyline(1040)}
  <div class="top"><div class="logo"><img src="data:image/png;base64,${data(`${slug}-logo.png`)}" alt="${esc(WORDS.mosque)}"></div><div class="k">${esc(WORDS.kicker)}<b>${esc(WORDS.kickerMore)}</b></div></div>
  ${badge(224, 'FAJR', '5:00 AM')}
  <div class="lead"><i></i>${esc(WORDS.lead)}</div>
  <h1>${esc(WORDS.title[0])}<span>${esc(WORDS.title[1])}</span></h1>
  <p class="sub">${esc(WORDS.sub)}</p>
  <div class="mid">
    <div class="left"><div class="lab">${esc(WORDS.findOut)}</div><ul>${WORDS.points.map(([ic, name, text]) => `<li><b>${icon(ic, 34, '#fff')}</b><div><strong>${esc(name)}</strong><span>${esc(text)}</span></div></li>`).join('')}</ul></div>
    <div class="who">${rays(620)}<div class="ph"></div><div class="name"><small>${esc(WORDS.speakerLabel)}</small>${WORDS.speaker ? `<strong>${esc(WORDS.speaker)}</strong>` : ''}</div></div>
  </div>
  <div class="wel">${icon('users', 32, '#fff', 2.4)}${esc(WORDS.welcome)}</div>
  <div class="bar">
    <div class="date"><b>${esc(WORDS.day)}</b><div><strong>${esc(WORDS.weekday)}</strong><span>${esc(WORDS.month)}</span></div></div>
    <div class="cell"><small>${icon('clock', 20, ROSE, 2.6)}Time</small><strong>${esc(WORDS.time[0])}<br>${esc(WORDS.time[1])}</strong></div>
    <div class="cell"><small>${icon('pin', 20, ROSE, 2.6)}Venue</small><strong>${esc(WORDS.venue[0])}</strong><span>${esc(WORDS.venue[1]).replace(/\n/g, '<br>')}</span></div>
  </div>
</div></body></html>`;
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  await page.setContent(html, { waitUntil: 'load' });
  const low = await page.evaluate(async () => { await document.fonts.ready; return [document.querySelector('.wel').getBoundingClientRect().bottom, document.querySelector('.bar').getBoundingClientRect().top]; });
  if (low[0] > low[1] - 12) console.log(`Check the poster: the welcome line ends at ${Math.round(low[0])}, the date bar starts at ${Math.round(low[1])}`);
  const to = path.join(__dirname, `${slug}-fajr-family-saturday-26-dec.png`);
  await page.screenshot({ path: to, type: 'png' });
  await browser.close();
  console.log(`made ${path.basename(to)}`, low.map(Math.round).join(' / '));
})();
