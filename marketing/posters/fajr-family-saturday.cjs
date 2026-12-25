// Makes two posters for the Saturday family Fajr with a guest speaker, both saying the same thing:
//   <mosque>-fajr-family-saturday-26-dec.png         in the bright blue and pink of the Hero cards
//   <mosque>-fajr-family-saturday-26-dec-green.png   in the mosque's own green, gold and cream
// Each is 2160 by 2700 dots (four wide by five tall), for WhatsApp and Instagram.
//   node marketing/posters/fajr-family-saturday.cjs
// Everything that is said is in WORDS. The speaker's picture is a cutout (no background) in speakers/. It needs Playwright.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const WORDS = {
  mosque: 'Virgin Mary Mosque',
  kicker: 'Heroes of Fajr', kickerMore: 'Saturday family morning', arabic: 'أبطال الفجر',
  lead: 'A special Fajr for the whole family',
  title: ['Bring the kids', 'to Fajr!'],
  titleGreen: ['Bring', 'the kids', 'to Fajr'],
  sub: 'Come for Fajr at 5:00 AM with your wife and children, sons and daughters.',
  after: 'After the prayer',
  story: ['The story of Luqman', 'The wise man, and his advice to his son.'],
  quote: '“O my son, establish prayer…”', quoteBy: 'Luqman to his son · Quran 31:17',
  points: [
    ['star', 'An inspiring talk made for kids', 'Short, lively and easy to follow.'],
    ['users', 'Interactive kids session', 'Games, questions and fun together.'],
    ['coffee', 'Refreshments', 'Something to eat and drink for everyone.'],
  ],
  programme: ['Pray Fajr together at 5:00 AM', 'The story of Luqman, made for kids', 'Games, questions and fun', 'Refreshments for everyone'],
  family: ['Bring the whole family', 'Your wife, your sons and your daughters.'],
  speakerLabel: 'Guest speaker', speaker: '', speakerMore: 'An inspiring talk made for kids',
  welcome: 'Boys and girls, brothers and sisters: everyone welcome',
  day: '26', weekday: 'Saturday', month: 'December 2026', monthShort: 'Dec',
  time: ['Fajr iqamah', '5:00 AM'], venue: ['Virgin Mary Mosque', '143 Hogans Road,\nHoppers Crossing'],
  photo: 'speakers/guest-2026-12-26-cutout.webp',
};
const slug = WORDS.mosque.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const data = (file) => fs.readFileSync(path.join(__dirname, file)).toString('base64');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const lines = (s) => esc(s).replace(/\n/g, '<br>');
const LOGO = `<img src="data:image/png;base64,${data(`${slug}-logo.png`)}" alt="${esc(WORDS.mosque)}">`;
const PHOTO = `data:image/webp;base64,${data(WORDS.photo)}`;

// Icons from Lucide (lucide.dev, ISC licence): each is a list of shapes on a grid of 24.
const ICONS = {
  clock: [['circle', { cx: 12, cy: 12, r: 10 }], ['path', { d: 'M12 6v6l4 2' }]],
  users: [['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }], ['path', { d: 'M16 3.128a4 4 0 0 1 0 7.744' }], ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }], ['circle', { cx: 9, cy: 7, r: 4 }]],
  coffee: [['path', { d: 'M10 2v2' }], ['path', { d: 'M14 2v2' }], ['path', { d: 'M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1' }], ['path', { d: 'M6 2v2' }]],
  pin: [['path', { d: 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0' }], ['circle', { cx: 12, cy: 10, r: 3 }]],
  book: [['path', { d: 'M12 7v14' }], ['path', { d: 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z' }]],
  star: [['path', { d: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9Z' }]],
};
const icon = (name, size, stroke, width = 2.2) => `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name].map(([tag, a]) => `<${tag} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('')}</svg>`;
/** A four-point sparkle, and a star of eight points (two squares, one turned). */
const sparkle = (x, y, s, fill = '#fff', o = 1) => `<path transform="translate(${x} ${y}) scale(${s})" opacity="${o}" d="M0-10C1-3 3-1 10 0C3 1 1 3 0 10C-1 3-3 1-10 0C-3-1-1-3 0-10Z" fill="${fill}"/>`;
const star8 = (x, y, s, fill, o = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}" fill="${fill}"><rect x="-8" y="-8" width="16" height="16" rx="1.6"/><rect x="-8" y="-8" width="16" height="16" rx="1.6" transform="rotate(45)"/></g>`;
/** The mosque skyline: drawn 420 wide and 190 tall, and shown `width` wide. */
function skyline(width, fill = '#fff') {
  const dome = (cx, base, r, lift) => `M${cx - r} ${base}C${cx - r} ${base - r * 1.05} ${cx - r * 0.22} ${base - r * 1.16} ${cx} ${base - r * lift}C${cx + r * 0.22} ${base - r * 1.16} ${cx + r} ${base - r * 1.05} ${cx + r} ${base}Z`;
  const tower = (x, top, w) => `M${x - w / 2} 190V${top + w * 1.5}h${-w * 0.25}v${-w * 0.45}h${w * 0.25}V${top}L${x} ${top - w * 1.9}L${x + w / 2} ${top}v${w * 1.05}h${w * 0.25}v${w * 0.45}h${-w * 0.25}V190Z`;
  const d = ['M40 190V132h340v58Z', 'M118 132V104h184v28Z', dome(210, 106, 72, 1.62), dome(104, 134, 34, 1.5), dome(316, 134, 34, 1.5), tower(52, 66, 18), tower(368, 66, 18), tower(8, 118, 12), tower(412, 118, 12)].join('');
  return `<svg class="sky" viewBox="0 0 420 190" width="${width}" height="${width * 190 / 420}"><path d="${d}" fill="${fill}"/></svg>`;
}
/** Rays of light, as behind the gold cards. */
const rays = (size, fill = '#fff', o = 0.13) => `<svg class="rays" viewBox="-100 -100 200 200" width="${size}" height="${size}">${Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M0 0L-9 -100L9 -100Z" fill="${fill}" opacity="${o}"/>`).join('')}</svg>`;
const FONTS = `
@font-face { font-family: Manrope; src: url(data:font/woff2;base64,${data('fonts/manrope-latin-wght-normal.woff2')}) format('woff2'); font-weight: 200 800; }
@font-face { font-family: Cairo; src: url(data:font/woff2;base64,${data('fonts/cairo-arabic-700-normal.woff2')}) format('woff2'); font-weight: 700; }
@font-face { font-family: Fredoka; src: url(data:font/woff2;base64,${data('../cards/fonts/fredoka-latin-700.woff2')}) format('woff2'); font-weight: 700; }
@font-face { font-family: Fredoka; src: url(data:font/woff2;base64,${data('../cards/fonts/fredoka-latin-600.woff2')}) format('woff2'); font-weight: 600; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1080px; height: 1350px; font-family: Manrope, sans-serif; -webkit-font-smoothing: antialiased; }
.ic { flex: none; display: block; }
`;
const page = (css, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(WORDS.mosque)} · ${esc(WORDS.title.join(' '))}</title><style>${FONTS}${css}</style></head><body>${body}</body></html>`;

// ---------------------------------------------------------------- 1. In the colours of the cards
function cards() {
  const NAVY = '#1a2f9c', BLUE = '#2a5fe8', PINK = '#f23f95', ROSE = '#d81572', SUN = '#ffd34d', GOLD = '#ffb800';
  /** A gold sticker with a zigzag edge: the time, where nobody can miss it. */
  const badge = (size, top, big, foot) => `<svg class="badge" viewBox="-100 -100 200 200" width="${size}" height="${size}"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe98a"/><stop offset="1" stop-color="${GOLD}"/></linearGradient></defs><path d="${Array.from({ length: 36 }, (_, i) => { const r = i % 2 ? 84 : 98, a = i * Math.PI / 18; return `${i ? 'L' : 'M'}${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`; }).join('')}Z" fill="url(#bg)" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><circle r="70" fill="none" stroke="${NAVY}" stroke-width="2.5" stroke-dasharray="1 7" stroke-linecap="round"/><text y="-22" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="21" letter-spacing="4" fill="${NAVY}">${esc(top)}</text><text y="18" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="38" fill="${NAVY}">${esc(big)}</text><text y="44" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="17" letter-spacing="3" fill="${ROSE}">${esc(foot)}</text></svg>`;
  const css = `
body { color: #fff; }
.poster { position: relative; width: 1080px; height: 1350px; padding: 44px 56px 0; overflow: hidden; background: linear-gradient(168deg, #1c3bc9 0%, ${BLUE} 30%, #7c44e0 60%, ${PINK} 92%); }
.poster > * { position: relative; }
.poster > svg.bg { position: absolute; inset: 0; }
.poster > .sky { position: absolute; left: 50%; bottom: 96px; transform: translateX(-50%); opacity: .3; }
.poster > .glow { position: absolute; left: -100px; right: -100px; bottom: -260px; height: 640px; background: radial-gradient(closest-side, rgba(255, 211, 77, .75), rgba(255, 150, 120, .35) 55%, rgba(255, 150, 120, 0)); }
.poster > .badge { position: absolute; right: 34px; top: 168px; transform: rotate(9deg); filter: drop-shadow(0 8px 0 rgba(15, 22, 100, .35)); }
.top { display: flex; justify-content: space-between; align-items: center; }
.logo { padding: 12px 18px; border-radius: 26px; background: #fff; box-shadow: 0 7px 0 rgba(15, 22, 100, .28); }
.logo img { display: block; height: 84px; }
.top .k { text-align: right; font-size: 21px; font-weight: 800; letter-spacing: 4px; text-transform: uppercase; color: ${SUN}; }
.top .k b { display: block; margin-top: 2px; font-family: Fredoka; font-size: 32px; font-weight: 600; letter-spacing: 0; text-transform: none; color: #fff; }
.lead { margin-top: 18px; display: flex; align-items: center; gap: 16px; font-size: 21px; font-weight: 800; letter-spacing: 4.5px; text-transform: uppercase; }
.lead i { width: 44px; height: 4px; border-radius: 2px; background: ${SUN}; }
h1 { margin-top: 2px; font-family: Fredoka; font-weight: 700; font-size: 108px; line-height: 1.04; letter-spacing: -1px; -webkit-text-stroke: 14px ${NAVY}; paint-order: stroke fill; filter: drop-shadow(0 7px 0 rgba(15, 22, 100, .55)); }
h1 span { display: block; color: ${SUN}; }
.sub { margin-top: 12px; width: 640px; font-size: 29px; font-weight: 700; line-height: 1.3; }
.mid { margin-top: 16px; display: flex; gap: 28px; align-items: flex-end; }
.left { flex: 1; }
.lab { font-size: 19px; font-weight: 800; letter-spacing: 4.5px; text-transform: uppercase; color: ${SUN}; }
.story { margin-top: 12px; padding: 16px 22px 15px 16px; border-radius: 28px; border: 4px solid ${SUN}; background: linear-gradient(135deg, #14237e, ${NAVY} 55%, #2747c9); box-shadow: 0 7px 0 rgba(15, 22, 100, .4); }
.story .row { display: flex; align-items: center; gap: 18px; }
.story b { flex: none; width: 64px; height: 64px; border-radius: 50%; background: linear-gradient(135deg, #ffe98a, ${GOLD}); display: flex; align-items: center; justify-content: center; }
.story strong { display: block; font-family: Fredoka; font-weight: 700; font-size: 38px; line-height: 1.08; }
.story span { display: block; margin-top: 2px; font-size: 21px; font-weight: 600; line-height: 1.25; color: #dfe6ff; }
.story q { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 14px; margin-top: 11px; padding-top: 10px; border-top: 2px dashed rgba(255, 255, 255, .28); quotes: none; font-family: Fredoka; font-weight: 600; font-size: 25px; color: ${SUN}; }
.story q small { font-family: Manrope; font-size: 17px; font-weight: 700; color: #dfe6ff; }
.left ul { list-style: none; margin-top: 12px; display: flex; flex-direction: column; gap: 11px; }
.left li { display: flex; align-items: center; gap: 18px; padding: 13px 22px 13px 16px; border-radius: 26px; background: #fff; color: ${NAVY}; box-shadow: 0 7px 0 rgba(15, 22, 100, .28); }
.left li b { flex: none; width: 58px; height: 58px; border-radius: 50%; background: ${ROSE}; display: flex; align-items: center; justify-content: center; }
.left li:nth-child(even) b { background: ${BLUE}; }
.left li strong { display: block; font-family: Fredoka; font-weight: 600; font-size: 30px; line-height: 1.12; }
.left li span { display: block; margin-top: 1px; font-size: 20.5px; font-weight: 600; line-height: 1.25; color: #3a468f; }
.who { position: relative; flex: none; width: 344px; }
.who > .rays { position: absolute; left: 50%; top: 190px; transform: translate(-50%, -50%); }
.who .ph { position: relative; height: 436px; border-radius: 172px 172px 0 0; border: 7px solid #fff; border-bottom: 0; overflow: hidden; background: linear-gradient(180deg, #fff3b0 0%, #ffd34d 48%, #ffa95e 100%); box-shadow: 0 0 0 5px ${SUN}; }
.who .ph .rays { position: absolute; left: 50%; top: 150px; transform: translate(-50%, -50%); }
.who .ph img { position: absolute; left: -2%; bottom: 0; width: 104%; }
.who .name { position: relative; padding: 14px 10px 16px; border-radius: 0 0 26px 26px; background: ${NAVY}; box-shadow: 0 0 0 5px ${SUN}; text-align: center; }
.who .name small { display: block; font-size: 17px; font-weight: 800; letter-spacing: 4.5px; text-transform: uppercase; color: ${SUN}; }
.who .name strong { display: block; margin-top: 2px; font-family: Fredoka; font-weight: 600; font-size: 34px; line-height: 1.1; }
.wel { margin-top: 20px; display: flex; align-items: center; justify-content: center; gap: 14px; height: 60px; border-radius: 30px; background: rgba(255, 255, 255, .2); border: 3px solid #fff; font-size: 26px; font-weight: 800; }
.bar { position: absolute !important; left: 56px; right: 56px; bottom: 44px; height: 150px; display: flex; border-radius: 34px; overflow: hidden; background: #fff; color: ${NAVY}; box-shadow: 0 8px 0 rgba(90, 10, 80, .3), 0 0 0 5px rgba(255, 255, 255, .35); }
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
  return page(css, `
<div class="poster">
  <svg class="bg" viewBox="0 0 1080 1350" width="1080" height="1350"><circle cx="930" cy="330" r="330" fill="#fff" opacity=".06"/><circle cx="930" cy="330" r="220" fill="#fff" opacity=".06"/>${[[600, 150, 2.2], [710, 262, 1.2, '#fff', .8], [770, 196, 1.3], [520, 60, 1, '#fff', .7], [985, 610, 1.4, '#fff', .8], [60, 640, 1.2, '#fff', .7], [690, 440, 1.1, '#fff', .7], [1030, 1090, 1.3, '#fff', .8], [40, 1100, 1, '#fff', .7]].map((s) => sparkle(...s)).join('')}</svg>
  <div class="glow"></div>${skyline(1040)}
  <div class="top"><div class="logo">${LOGO}</div><div class="k">${esc(WORDS.kicker)}<b>${esc(WORDS.kickerMore)}</b></div></div>
  ${badge(224, 'FAJR', WORDS.time[1], WORDS.weekday.toUpperCase())}
  <div class="lead"><i></i>${esc(WORDS.lead)}</div>
  <h1>${esc(WORDS.title[0])}<span>${esc(WORDS.title[1])}</span></h1>
  <p class="sub">${esc(WORDS.sub)}</p>
  <div class="mid">
    <div class="left"><div class="lab">${esc(WORDS.after)}</div>
      <div class="story"><div class="row"><b>${icon('book', 36, NAVY, 2.4)}</b><div><strong>${esc(WORDS.story[0])}</strong><span>${esc(WORDS.story[1])}</span></div></div><q>${esc(WORDS.quote)}<small>${esc(WORDS.quoteBy)}</small></q></div>
      <ul>${WORDS.points.map(([ic, name, text]) => `<li><b>${icon(ic, 32, '#fff')}</b><div><strong>${esc(name)}</strong><span>${esc(text)}</span></div></li>`).join('')}</ul></div>
    <div class="who">${rays(620)}<div class="ph">${rays(760, '#fff', 0.34)}<img src="${PHOTO}" alt=""></div><div class="name"><small>${esc(WORDS.speakerLabel)}</small>${WORDS.speaker ? `<strong>${esc(WORDS.speaker)}</strong>` : ''}</div></div>
  </div>
  <div class="wel">${icon('users', 32, '#fff', 2.4)}${esc(WORDS.welcome)}</div>
  <div class="bar">
    <div class="date"><b>${esc(WORDS.day)}</b><div><strong>${esc(WORDS.weekday)}</strong><span>${esc(WORDS.month)}</span></div></div>
    <div class="cell"><small>${icon('clock', 20, ROSE, 2.6)}Time</small><strong>${esc(WORDS.time[0])}<br>${esc(WORDS.time[1])}</strong></div>
    <div class="cell"><small>${icon('pin', 20, ROSE, 2.6)}Venue</small><strong>${esc(WORDS.venue[0])}</strong><span>${lines(WORDS.venue[1])}</span></div>
  </div>
</div>`);
}

// ---------------------------------------------------------------- 2. In the mosque's green, gold and cream
function green() {
  const DARK = '#0e3a23', DEEP = '#12512f', GREEN = '#17703f', GOLD = '#d9b84f', SUN = '#ecd27a', INK = '#16301f';
  const css = `
body { color: ${INK}; }
.poster { position: relative; width: 1080px; height: 1350px; overflow: hidden; background: linear-gradient(180deg, #f9f8f0 0%, #f3f6ec 52%, #e4eedd 100%); }
.poster > * { position: absolute; }
svg.bg { inset: 0; }
.logo { left: 56px; top: 38px; }
.logo img { display: block; height: 108px; }
.hero { right: 56px; top: 44px; text-align: right; font-size: 15px; font-weight: 800; letter-spacing: 5px; text-transform: uppercase; color: ${GREEN}; }
.hero b { display: block; margin-top: -4px; font-family: Cairo; font-weight: 700; font-size: 44px; line-height: 1.35; letter-spacing: 0; color: ${DARK}; }
.rule { left: 56px; right: 56px; top: 160px; height: 3px; border-radius: 2px; background: linear-gradient(90deg, ${GREEN}, ${GOLD} 38%, rgba(217, 184, 79, 0)); }
.tag { left: 56px; top: 188px; height: 36px; padding: 0 20px; border-radius: 18px; background: ${GREEN}; color: #fff; font-size: 15px; font-weight: 800; letter-spacing: 5px; line-height: 36px; text-transform: uppercase; }
h1 { left: 52px; top: 238px; font-size: 126px; font-weight: 800; line-height: .93; letter-spacing: -5.5px; color: ${DARK}; }
h1 span { display: block; width: max-content; }
h1 span:last-child { margin-left: -12px; padding: 0 22px 8px 12px; border-radius: 20px; background: linear-gradient(180deg, rgba(236, 210, 122, 0) 48%, ${SUN} 48%, #e6c960 100%); }
.sub { left: 56px; top: 612px; font-size: 30px; font-weight: 600; color: ${GREEN}; }
.list { left: 56px; top: 664px; width: 500px; z-index: 2; list-style: none; display: flex; flex-direction: column; gap: 10px; }
.list li { display: flex; align-items: center; gap: 16px; height: 62px; padding: 0 16px 0 13px; border-radius: 16px; background: #fff; border: 1.5px solid #e2ead9; box-shadow: 0 4px 12px rgba(18, 81, 47, .07); font-size: 25px; font-weight: 700; color: ${INK}; white-space: nowrap; }
.list li b { flex: none; width: 38px; height: 38px; border-radius: 11px; background: ${GREEN}; color: #fff; font-size: 17px; font-weight: 800; line-height: 38px; text-align: center; }
.wel { left: 56px; top: 960px; display: flex; align-items: center; gap: 10px; height: 46px; padding: 0 20px 0 16px; border-radius: 23px; border: 2px solid ${GREEN}; background: rgba(255, 255, 255, .7); font-size: 20.5px; font-weight: 700; color: ${DARK}; white-space: nowrap; }
.arch { left: 612px; top: 258px; width: 404px; height: 512px; }
.arch i { position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); border-radius: 999px 999px 0 0; }
.arch .o1 { width: 452px; height: 486px; border: 2px solid rgba(23, 112, 63, .32); border-bottom: 0; }
.arch .o2 { width: 498px; height: 514px; border: 2px solid rgba(23, 112, 63, .16); border-bottom: 0; }
.arch .halo { width: 560px; height: 560px; bottom: -20px !important; border-radius: 50% !important; background: radial-gradient(closest-side, rgba(180, 216, 176, .75), rgba(180, 216, 176, 0)); }
.arch .gold { width: 404px; height: 446px; background: linear-gradient(180deg, #f3dc86 0%, #e4c458 100%); box-shadow: inset 0 0 0 5px rgba(255, 255, 255, .45); overflow: hidden; }
.arch .gold .rays { position: absolute; left: 50%; top: 206px; transform: translate(-50%, -50%); }
.arch img { position: absolute; left: 0; bottom: 0; width: 404px; clip-path: inset(0 1.4% 0 .6%); }
.card { left: 596px; top: 770px; width: 436px; z-index: 2; padding: 18px 18px 22px; border-radius: 22px; background: #fff; box-shadow: 0 14px 34px rgba(18, 81, 47, .16); text-align: center; }
.card small { display: block; font-size: 14px; font-weight: 800; letter-spacing: 5.5px; text-transform: uppercase; color: ${GREEN}; }
.card strong { display: block; margin-top: 2px; font-size: 44px; font-weight: 800; line-height: 1.12; letter-spacing: -1.5px; color: ${DARK}; }
.card .chip { display: inline-flex; align-items: center; gap: 9px; margin-top: 12px; height: 40px; padding: 0 18px 0 13px; border-radius: 20px; background: ${GREEN}; color: #fff; font-size: 18.5px; font-weight: 700; white-space: nowrap; }
.card p { margin-top: 12px; font-size: 19.5px; font-weight: 600; line-height: 1.3; color: #2f4b3a; }
.strip { left: 56px; right: 56px; top: 1030px; height: 108px; display: flex; align-items: center; border-radius: 24px; background: #fff; border: 2px solid ${SUN}; box-shadow: 0 8px 22px rgba(18, 81, 47, .09); }
.strip > div { flex: 1; display: flex; align-items: center; gap: 16px; padding: 0 22px; }
.strip > div + div { border-left: 1.5px solid #e4e9da; }
.strip b { flex: none; width: 52px; height: 52px; border-radius: 50%; border: 2px solid ${GOLD}; background: #fbf5de; display: flex; align-items: center; justify-content: center; }
.strip strong { display: block; font-size: 25px; font-weight: 800; line-height: 1.15; letter-spacing: -.4px; color: ${GREEN}; white-space: nowrap; }
.strip span { display: block; margin-top: 3px; font-size: 18px; font-weight: 600; color: #2f4b3a; white-space: nowrap; }
.band { left: 0; right: 0; bottom: 0; height: 188px; padding: 0 56px 12px; display: flex; align-items: center; border-radius: 40px 40px 0 0; background: linear-gradient(120deg, ${GREEN} 0%, ${DEEP} 55%, ${DARK} 100%); color: #fff; overflow: hidden; }
.band::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 14px; opacity: .55; background: repeating-linear-gradient(45deg, ${GOLD} 0 2px, transparent 2px 11px), repeating-linear-gradient(-45deg, ${GOLD} 0 2px, transparent 2px 11px); }
.band .sky { position: absolute; right: 20px; bottom: 10px; opacity: .07; }
.tile { flex: none; width: 118px; height: 118px; border-radius: 20px; overflow: hidden; background: linear-gradient(160deg, #f1da84, ${GOLD}); box-shadow: 0 8px 18px rgba(0, 0, 0, .25); text-align: center; color: ${DARK}; }
.tile small { display: block; height: 32px; background: ${DARK}; color: ${SUN}; font-size: 14px; font-weight: 800; letter-spacing: 5px; line-height: 32px; text-transform: uppercase; }
.tile b { display: block; font-size: 70px; font-weight: 800; line-height: 82px; letter-spacing: -3px; }
.band .day { flex: none; width: 300px; padding-left: 22px; }
.band .day strong { display: block; font-size: 46px; font-weight: 800; line-height: 1.05; letter-spacing: -1.5px; }
.band .day span { display: block; margin-top: 4px; font-size: 23px; font-weight: 700; color: ${SUN}; }
.band .cell { flex: 1; height: 112px; padding-left: 40px; border-left: 1.5px solid rgba(255, 255, 255, .2); }
.band .cell small { display: flex; align-items: center; gap: 9px; font-size: 15px; font-weight: 800; letter-spacing: 5px; text-transform: uppercase; color: ${SUN}; }
.band .cell strong { display: block; margin-top: 8px; font-size: 35px; font-weight: 800; line-height: 1.08; letter-spacing: -1px; }
`;
  const [venueA, venueB] = WORDS.venue[0].replace(/ (?=\S+$)/, '\n').split('\n');
  return page(css, `
<div class="poster">
  <svg class="bg" viewBox="0 0 1080 1350" width="1080" height="1350">
    <defs><pattern id="tile" width="92" height="92" patternUnits="userSpaceOnUse"><g fill="none" stroke="${GREEN}" stroke-width="1.4"><rect x="20" y="20" width="52" height="52"/><rect x="20" y="20" width="52" height="52" transform="rotate(45 46 46)"/><circle cx="46" cy="46" r="10"/><path d="M0 46h9M83 46h9M46 0v9M46 83v9"/></g></pattern>
    <radialGradient id="fade" cx=".82" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".65" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="m"><rect width="1080" height="1350" fill="url(#fade)"/></mask></defs>
    <rect width="1080" height="1350" fill="url(#tile)" mask="url(#m)"/>
    ${sparkle(512, 262, 2.3, GOLD)}${sparkle(548, 302, .9, GREEN)}${sparkle(1034, 566, 1.3, GOLD, .9)}${star8(1016, 268, 1.25, GOLD)}${star8(604, 372, .7, GREEN)}${star8(1038, 318, .5, GREEN)}${star8(578, 628, .55, GOLD, .9)}
  </svg>
  <div class="logo">${LOGO}</div>
  <div class="hero">${esc(WORDS.kicker)}<b dir="rtl" lang="ar">${esc(WORDS.arabic)}</b></div>
  <div class="rule"></div>
  <div class="tag">${esc(WORDS.kickerMore)}</div>
  <h1>${WORDS.titleGreen.map((t) => `<span>${esc(t)}</span>`).join('')}</h1>
  <p class="sub">${esc(WORDS.lead)}</p>
  <ol class="list">${WORDS.programme.map((t, i) => `<li><b>0${i + 1}</b>${esc(t)}</li>`).join('')}</ol>
  <div class="wel">${icon('users', 24, GREEN, 2.3)}${esc(WORDS.welcome.replace(': everyone welcome', ' welcome'))}</div>
  <div class="arch"><i class="halo"></i><i class="o2"></i><i class="o1"></i><i class="gold">${rays(760, '#fff', 0.3)}</i><img src="${PHOTO}" alt=""></div>
  <div class="card"><small>${esc(WORDS.speakerLabel)}</small>${WORDS.speaker ? `<strong>${esc(WORDS.speaker)}</strong>` : ''}<div class="chip">${icon('book', 22, SUN, 2.3)}${esc(WORDS.story[0])}</div><p>${esc(WORDS.speakerMore)}</p></div>
  <div class="strip">
    <div><b>${icon('users', 26, GREEN, 2.2)}</b><p><strong>${esc(WORDS.family[0])}</strong><span>${esc(WORDS.family[1])}</span></p></div>
    <div><b>${icon('book', 26, GREEN, 2.2)}</b><p><strong>${esc(WORDS.quote)}</strong><span>${esc(WORDS.quoteBy)}</span></p></div>
  </div>
  <div class="band">${skyline(520)}
    <div class="tile"><small>${esc(WORDS.monthShort)}</small><b>${esc(WORDS.day)}</b></div>
    <div class="day"><strong>${esc(WORDS.weekday)}</strong><span>${esc(WORDS.day)} ${esc(WORDS.month)}</span></div>
    <div class="cell"><small>${icon('clock', 19, SUN, 2.6)}Time</small><strong>${esc(WORDS.time[0])}<br>${esc(WORDS.time[1])}</strong></div>
    <div class="cell"><small>${icon('pin', 19, SUN, 2.6)}Venue</small><strong>${esc(venueA)}<br>${esc(venueB)}</strong></div>
  </div>
</div>`);
}

(async () => {
  const browser = await chromium.launch();
  for (const [html, name] of [[cards(), ''], [green(), '-green']]) {
    const tab = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
    await tab.setContent(html, { waitUntil: 'load' });
    // Nothing may run into the thing below it, or off the side of the poster.
    const trouble = await tab.evaluate(async () => {
      await document.fonts.ready;
      const box = (q) => document.querySelector(q)?.getBoundingClientRect(), found = [];
      const under = (a, b, gap) => { const A = box(a), B = box(b); if (A && B && A.bottom > B.top - gap) found.push(`"${a}" ends at ${Math.round(A.bottom)} and "${b}" starts at ${Math.round(B.top)}`); };
      under('.wel', '.bar', 14); under('.wel', '.strip', 14); under('.sub', '.list', 6); under('h1', '.sub', 0); under('.list', '.wel', 8); under('.card', '.strip', 14); under('.strip', '.band', 14);
      for (const el of document.querySelectorAll('.poster *')) { if (el.closest('svg') || el.closest('.arch')) continue; const r = el.getBoundingClientRect(); if (r.width && (r.right > 1080 - 30 || r.left < 30) && !el.matches('.band, .band *, .glow, .rule') ) found.push(`"${el.className || el.tagName}" reaches ${Math.round(r.left)} to ${Math.round(r.right)}`); }
      for (const el of document.querySelectorAll('.list li, .strip > div, .band .cell, .bar .cell')) if (el.scrollWidth > el.clientWidth + 1) found.push(`"${el.textContent.trim().slice(0, 30)}" is too wide for its box`);
      const h = box('h1'), a = box('.arch img'); if (h && a && [...document.querySelectorAll('h1 span')].some((s) => s.getBoundingClientRect().right > a.left + 4)) found.push('the title runs into the picture');
      return found;
    });
    if (trouble.length) console.log(`Check the poster${name}:\n  ${trouble.join('\n  ')}`);
    const to = path.join(__dirname, `${slug}-fajr-family-saturday-26-dec${name}.png`);
    await tab.screenshot({ path: to, type: 'png' });
    console.log(`made ${path.basename(to)}`);
  }
  await browser.close();
})();
