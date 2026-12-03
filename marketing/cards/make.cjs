// Makes the Fajr collector cards for a mosque: an A4 sheet to print and cut, and a picture of each card.
//   node marketing/cards/make.cjs "Virgin Mary Mosque"
const { chromium } = require('playwright');
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const mosque = process.argv[2] || 'Virgin Mary Mosque';
const slug = mosque.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const font = readFileSync(join(__dirname, '../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2')).toString('base64');

// Four cards to collect. Each has its own sky.
const CARDS = [
  { title: 'Fajr Star', line: 'I prayed Fajr at the mosque!', sky: ['#1b4fd8', '#4f8dff', '#ff8cc6'], accent: '#ffe45c', art: 'star' },
  { title: 'Dawn Hero', line: 'Up before the sun!', sky: ['#ff4f9a', '#ff8cc6', '#6fb6ff'], accent: '#fff3a3', art: 'sun' },
  { title: 'Early Bird', line: 'First to the masjid!', sky: ['#2563eb', '#7cc4ff', '#ffc2e0'], accent: '#ff5fa8', art: 'moon' },
  { title: 'Fajr Champion', line: 'Another dawn, masha’Allah!', sky: ['#e83e8c', '#b565f0', '#3f7bff'], accent: '#ffe45c', art: 'trophy' },
];

const ART = {
  star: (c) => `<path d="M50 6l11.8 26.6 28.9 2.9-21.7 19.3 6.3 28.4L50 68.6 24.7 83.2 31 54.8 9.3 35.5l28.9-2.9z" fill="${c}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><circle cx="41" cy="46" r="3.6" fill="#1d2b6b"/><circle cx="59" cy="46" r="3.6" fill="#1d2b6b"/><path d="M41 56q9 9 18 0" fill="none" stroke="#1d2b6b" stroke-width="3.4" stroke-linecap="round"/>`,
  sun: (c) => `<g stroke="${c}" stroke-width="6" stroke-linecap="round"><path d="M50 4v12M50 84v12M4 50h12M84 50h12M17 17l9 9M74 74l9 9M83 17l-9 9M26 74l-9 9"/></g><circle cx="50" cy="50" r="27" fill="${c}" stroke="#fff" stroke-width="4"/><circle cx="41" cy="46" r="3.6" fill="#8a2a5c"/><circle cx="59" cy="46" r="3.6" fill="#8a2a5c"/><path d="M41 56q9 9 18 0" fill="none" stroke="#8a2a5c" stroke-width="3.4" stroke-linecap="round"/>`,
  moon: (c) => `<path d="M68 12a40 40 0 1 0 20 62A33 33 0 0 1 68 12z" fill="#fff6c7" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M76 30l3.6 8 8.7.9-6.5 5.8 1.9 8.5-7.7-4.4-7.7 4.4 1.9-8.5-6.5-5.8 8.7-.9z" fill="${c}"/>`,
  trophy: (c) => `<path d="M30 14h40v22a20 20 0 0 1-40 0z" fill="${c}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M30 20H16v6a14 14 0 0 0 14 14M70 20h14v6a14 14 0 0 1-14 14" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><rect x="45" y="54" width="10" height="14" fill="${c}"/><rect x="32" y="68" width="36" height="10" rx="4" fill="${c}" stroke="#fff" stroke-width="3"/><path d="M50 22l3 6.6 7.2.7-5.4 4.8 1.6 7L50 37.500l-6.400 3.600 1.600-7-5.400-4.800 7.200-.700z" fill="#fff"/>`,
};

const card = (c, i) => `
<div class="card" style="--a:${c.sky[0]};--b:${c.sky[1]};--c:${c.sky[2]};--accent:${c.accent}">
  <svg class="stars" viewBox="0 0 63 88" aria-hidden="true">
    ${[[9, 17, 0.9], [53, 21, 0.6], [12, 30, 0.7], [56, 36, 0.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".9"/>`).join('')}
  </svg>
  <div class="no">${i + 1}<small>/4</small></div>
  <div class="mosque">${mosque}</div>
  <svg class="art" viewBox="0 0 100 100">${ART[c.art](c.accent)}</svg>
  <h1>${c.title}</h1>
  <p class="line">${c.line}</p>
  <svg class="hill" viewBox="0 0 63 22" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 22V14q8-5 16-2t15 1q9-4 17-1t15-2v12z" fill="#fff" opacity=".28"/>
    <g fill="#fff" opacity=".95">
      <path d="M22 22v-7a9.5 9.500 0 0 1 19 0v7z"/>
      <rect x="12" y="8" width="4" height="14" rx="1"/><path d="M11.300 8.500l2.700-4.500 2.700 4.500z"/>
      <rect x="47" y="8" width="4" height="14" rx="1"/><path d="M46.300 8.500l2.700-4.500 2.700 4.500z"/>
    </g>
    <path d="M28.500 22v-5a3 3 0 0 1 6 0v5z" fill="var(--a)"/>
  </svg>
  <div class="foot">
    <div class="field"><span>Name</span><i></i></div>
    <div class="field short"><span>Date</span><i></i></div>
    <div class="brand">Rijal al-Fajr · rijalalfajr.app</div>
  </div>
</div>`;

const css = `
@font-face { font-family: Manrope; src: url(data:font/woff2;base64,${font}) format('woff2'); font-weight: 200 800; }
* { box-sizing: border-box; margin: 0; }
body { font-family: Manrope, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.card { position: relative; width: 63mm; height: 88mm; border-radius: 4mm; overflow: hidden; color: #fff; text-align: center;
  background: radial-gradient(circle at 50% 108%, var(--c) 0 34%, transparent 62%), linear-gradient(170deg, var(--a), var(--b) 62%, var(--c)); }
.card::after { content: ''; position: absolute; inset: 1.600mm; border: .5mm dashed rgba(255,255,255,.75); border-radius: 3mm; pointer-events: none; }
.stars, .hill { position: absolute; left: 0; width: 100%; }
.stars { top: 0; height: 100%; }
.hill { bottom: 17.500mm; height: 17mm; }
.no { position: absolute; top: 4mm; right: 4.500mm; width: 9.500mm; height: 9.500mm; border-radius: 50%; background: #fff; color: var(--a); font-weight: 800; font-size: 12pt; line-height: 9.500mm; }
.no small { font-size: 6pt; }
.mosque { position: absolute; top: 5mm; left: 5mm; right: 16mm; text-align: left; font-weight: 800; font-size: 7.600pt; letter-spacing: .06em; text-transform: uppercase; line-height: 1.2; text-shadow: 0 .3mm .6mm rgba(0,0,40,.25); }
.art { position: absolute; top: 14mm; left: 50%; width: 27mm; height: 27mm; margin-left: -13.500mm; filter: drop-shadow(0 1mm 1.200mm rgba(20,20,80,.3)); }
h1 { position: absolute; top: 42mm; left: 3mm; right: 3mm; font-size: 17.500pt; font-weight: 800; letter-spacing: -.01em; line-height: 1; text-shadow: 0 .5mm 0 rgba(20,20,80,.28); }
.line { z-index: 2; position: absolute; top: 49.800mm; left: 50%; transform: translateX(-50%); white-space: nowrap; background: #fff; color: var(--a); font-weight: 800; font-size: 7.400pt; padding: 1mm 3mm; border-radius: 99mm; }
.foot { position: absolute; left: 0; right: 0; bottom: 0; height: 18mm; background: #fff; color: #27306b; padding: 2.600mm 5mm 0; display: grid; grid-template-columns: 1fr 17mm; gap: 0 3mm; }
.field { display: flex; align-items: flex-end; gap: 1.200mm; font-size: 6.400pt; font-weight: 700; height: 6.500mm; }
.field i { flex: 1; border-bottom: .35mm solid var(--b); height: 100%; }
.brand { grid-column: 1 / -1; font-size: 5.600pt; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--a); padding-top: 1.800mm; }
`;

(async () => {
  const browser = await chromium.launch();
  // The sheet: nine cards on A4, with a hairline to cut along.
  const order = [0, 1, 2, 3, 0, 1, 2, 3, 0];
  const sheet = `<!doctype html><meta charset="utf-8"><style>${css}
    @page { size: A4; margin: 0; }
    .sheet { width: 210mm; height: 297mm; padding: 14mm 9mm 0; display: grid; grid-template-columns: repeat(3, 63mm); grid-auto-rows: 88mm; gap: 1.500mm; justify-content: center; }
    .sheet .card { outline: .2mm solid #c9cfe6; }
    .tip { position: absolute; top: 5mm; left: 0; width: 210mm; text-align: center; font-size: 8pt; font-weight: 600; color: #6b7399; }
  </style><div class="tip">${mosque} · Fajr collector cards · print on card at 100% size, then cut along the lines</div>
  <div class="sheet">${order.map((n) => card(CARDS[n], n)).join('')}</div>`;
  const page = await browser.newPage();
  await page.setContent(sheet, { waitUntil: 'load' });
  await page.pdf({ path: join(__dirname, `${slug}-fajr-cards-a4.pdf`), format: 'A4', printBackground: true });

  // Each card on its own, and all four side by side for a preview.
  const one = await browser.newPage({ deviceScaleFactor: 4 });
  await one.setContent(`<!doctype html><meta charset="utf-8"><style>${css} body { background: #eef1fb; } .row { display: inline-flex; gap: 5mm; padding: 6mm; }</style><div class="row">${CARDS.map(card).join('')}</div>`, { waitUntil: 'load' });
  await one.locator('.row').screenshot({ path: join(__dirname, `${slug}-fajr-cards-preview.png`) });
  const cards = one.locator('.card');
  for (let i = 0; i < CARDS.length; i++) {
    await cards.nth(i).screenshot({ path: join(__dirname, `${slug}-card-${i + 1}-${CARDS[i].title.toLowerCase().replace(/\W+/g, '-')}.png`), omitBackground: true });
  }
  await browser.close();
  console.log('made the sheet and', CARDS.length, 'cards for', mosque);
})();
