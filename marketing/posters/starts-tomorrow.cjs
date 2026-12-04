// Makes the "starts tomorrow" poster for Heroes of Fajr: a picture to share on phones, three wide by four tall.
// It is in the mosque's own colours (the green and gold of its logo, on cream), and uses the mosque's logo.
//   node marketing/posters/starts-tomorrow.cjs
// It writes, next to this file:
//   <mosque>-heroes-of-fajr-starts-tomorrow.png     2160 by 2880 dots, for WhatsApp and Instagram; it also prints well on A4
// Everything that is said on the poster is in WORDS below. It needs Playwright.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const WORDS = {
  mosque: 'Virgin Mary Mosque',
  arabic: 'أبطال الفجر',
  name: 'Heroes of Fajr',
  line: 'Pray Fajr at the mosque every day',
  when: 'Saturday 5 December',
  headline: 'Starts tomorrow',
  time: '5:00 AM',
  timeOf: 'Fajr iqamah',
  until: 'Every morning until 31 January',
  who: 'Brothers and sisters',
  whoMore: 'all ages welcome',
  steps: [
    ['Register at the mosque', 'Brothers and sisters of every age.'],
    ['Pray Fajr at the mosque', 'Every morning from 5 December.\nCheck in when you arrive.'],
    ['Children collect a card', 'A new Hero card each morning, with a lesson on the back.'],
    ['Win prizes', 'Every week, and grand prizes at the graduation on Sat 6 February.'],
  ],
  prizesFor: 'Prizes are for children aged 5 to 16',
  prizes: [['1st', '$500'], ['2nd', '$250'], ['3rd', '$100']],
  prizeWorth: 'valued up to',
  prizesMore: 'Plus prizes every week, and a gift for every child who takes part.',
  saturday: 'Every Saturday: refreshments, and a kids program with a renowned sheikh.',
  where: '143 Hogans Road, Hoppers Crossing VIC 3029',
  action: 'Register at the mosque',
};

const slug = WORDS.mosque.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const data = (file) => fs.readFileSync(path.join(__dirname, file)).toString('base64');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// The colours of the logo, and the cream and the soft greens and golds of the mosque's own flyer.
const GREEN = '#1c894b', DEEP = '#14653a', INK = '#1d4f31', GOLD = '#cbaf5b', SUN = '#ecd58c', CREAM = '#f2eee2', PALE_GREEN = '#dbe5d2', PALE_GOLD = '#ecdfb4';

// Icons from Lucide (lucide.dev, ISC licence): each is a list of shapes on a grid of 24.
const ICONS = {
  clock: [['circle', { cx: 12, cy: 12, r: 10 }], ['path', { d: 'M12 6v6l4 2' }]],
  users: [['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }], ['path', { d: 'M16 3.128a4 4 0 0 1 0 7.744' }], ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }], ['circle', { cx: 9, cy: 7, r: 4 }]],
  gift: [['path', { d: 'M12 7v14' }], ['path', { d: 'M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8' }], ['path', { d: 'M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5' }], ['rect', { x: 3, y: 7, width: 18, height: 4, rx: 1 }]],
  coffee: [['path', { d: 'M10 2v2' }], ['path', { d: 'M14 2v2' }], ['path', { d: 'M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1' }], ['path', { d: 'M6 2v2' }]],
  pin: [['path', { d: 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0' }], ['circle', { cx: 12, cy: 10, r: 3 }]],
  calendar: [['path', { d: 'M8 2v3' }], ['path', { d: 'M16 2v3' }], ['rect', { x: 3, y: 3, width: 18, height: 18, rx: 2 }], ['path', { d: 'M3 9h18' }]],
};
const icon = (name, size, stroke, width = 2) => `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name].map(([tag, a]) => `<${tag} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('')}</svg>`;

/** A star of eight points, like the ones on the mosque's flyer: two squares, one turned. */
const star8 = (size, fill) => `<svg viewBox="-12 -12 24 24" width="${size}" height="${size}"><rect x="-8" y="-8" width="16" height="16" rx="1.6" fill="${fill}"/><rect x="-8" y="-8" width="16" height="16" rx="1.6" fill="${fill}" transform="rotate(45)"/></svg>`;

/** The skyline along the foot of the green panel: a mosque with one large dome, smaller ones and four minarets. Drawn 420 wide and 190 tall, and shown `width` wide. */
function skyline(fill, width) {
  const dome = (cx, base, r, lift) => `M${cx - r} ${base}C${cx - r} ${base - r * 1.05} ${cx - r * 0.22} ${base - r * 1.16} ${cx} ${base - r * lift}C${cx + r * 0.22} ${base - r * 1.16} ${cx + r} ${base - r * 1.05} ${cx + r} ${base}Z`;
  const tower = (x, top, w) => `M${x - w / 2} 190V${top + w * 1.5}h${-w * 0.25}v${-w * 0.45}h${w * 0.25}V${top}L${x} ${top - w * 1.9}L${x + w / 2} ${top}v${w * 1.05}h${w * 0.25}v${w * 0.45}h${-w * 0.25}V190Z`;
  const d = [
    'M40 190V132h340v58Z', 'M118 132V104h184v28Z',
    dome(210, 106, 72, 1.62), dome(104, 134, 34, 1.5), dome(316, 134, 34, 1.5),
    tower(52, 66, 18), tower(368, 66, 18), tower(8, 118, 12), tower(412, 118, 12),
  ].join('');
  const doors = [150, 180, 210, 240, 270].map((x) => `<path d="M${x - 9} 190v-26a9 9 0 0 1 18 0v26Z" fill="${DEEP}" opacity=".55"/>`).join('');
  return `<svg class="sky" viewBox="0 0 420 190" width="${width}" height="${width * 190 / 420}"><path d="${d}" fill="${fill}"/>${doors}</svg>`;
}
/** A crescent, open to the right, with a small star beside it. */
const crescent = (size, fill) => `<svg class="moon" viewBox="0 0 100 100" width="${size}" height="${size}"><path d="M62 8A44 44 0 1 0 92 66A35 35 0 1 1 62 8Z" fill="${fill}"/><path d="M78 30l3.4 7.6 8.3 .9-6.2 5.6 1.7 8.2-7.2-4.2-7.2 4.2 1.7-8.2-6.2-5.6 8.3-.9Z" fill="${fill}"/></svg>`;

const css = `
@font-face { font-family: Manrope; src: url(data:font/woff2;base64,${data('fonts/manrope-latin-wght-normal.woff2')}) format('woff2'); font-weight: 200 800; }
@font-face { font-family: Cairo; src: url(data:font/woff2;base64,${data('fonts/cairo-arabic-700-normal.woff2')}) format('woff2'); font-weight: 700; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1080px; height: 1440px; background: ${CREAM}; font-family: Manrope, sans-serif; color: ${INK}; -webkit-font-smoothing: antialiased; }
.poster { position: relative; width: 1080px; height: 1440px; padding: 30px 56px 30px; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
.ic { flex: none; display: block; }

.top { text-align: center; }
.top img { display: block; height: 126px; margin: 0 auto; }
.top .ar { margin-top: 10px; font-family: Cairo, sans-serif; font-weight: 700; font-size: 42px; line-height: 1.25; color: ${GREEN}; }
.top h1 { margin-top: -6px; font-size: 96px; font-weight: 800; line-height: 1.06; letter-spacing: -3px; color: ${DEEP}; }
.top p { margin-top: 2px; font-size: 27px; font-weight: 600; color: ${GREEN}; }

.start { position: relative; height: 240px; padding: 26px 40px 0; border-radius: 40px; background: linear-gradient(135deg, ${GREEN} 0%, ${DEEP} 78%); color: #fff; overflow: hidden; }
.start .sky { position: absolute; right: 26px; bottom: 0; opacity: .17; }
.start .moon { position: absolute; right: 40px; top: 22px; opacity: .95; }
.start .day { font-size: 25px; font-weight: 800; letter-spacing: 3.5px; text-transform: uppercase; color: ${SUN}; }
.start h2 { margin-top: -2px; font-size: 92px; font-weight: 800; line-height: 1.08; letter-spacing: -3px; }
.start .at { display: flex; align-items: center; gap: 18px; margin-top: 8px; }
.start .time { display: flex; align-items: center; gap: 12px; height: 62px; padding: 0 26px 0 18px; border-radius: 31px; background: ${SUN}; color: ${DEEP}; font-size: 33px; font-weight: 800; white-space: nowrap; }
.start .time b { font-weight: 800; }
.start .until { font-size: 24px; font-weight: 600; color: #e9f4ea; }

.who { display: flex; align-items: center; justify-content: center; gap: 16px; height: 70px; border-radius: 35px; background: ${PALE_GOLD}; font-size: 31px; font-weight: 800; color: ${DEEP}; }
.who span { font-weight: 600; }
.who i { width: 8px; height: 8px; border-radius: 50%; background: ${GREEN}; }

.how h3, .prizes h3 { display: flex; align-items: center; justify-content: center; gap: 16px; font-size: 34px; font-weight: 800; letter-spacing: -.5px; color: ${DEEP}; }
.how ol { list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 14px; }
.how li { display: flex; gap: 16px; min-height: 118px; padding: 17px 20px 15px 18px; border-radius: 26px; background: ${PALE_GREEN}; }
.how li b { flex: none; width: 50px; height: 50px; border-radius: 50%; background: ${GREEN}; color: #fff; font-size: 28px; font-weight: 800; line-height: 50px; text-align: center; }
.how li strong { display: block; font-size: 27px; font-weight: 800; line-height: 1.2; color: ${DEEP}; }
.how li span { display: block; margin-top: 4px; font-size: 22.5px; font-weight: 600; line-height: 1.28; color: ${INK}; text-wrap: balance; }

.prizes { padding: 20px 24px 18px; border-radius: 30px; background: ${PALE_GOLD}; }
.prizes h3 { font-size: 32px; }
.prizes .row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 14px; }
.prizes .row div { display: flex; align-items: center; gap: 14px; height: 84px; padding: 0 18px; border-radius: 22px; background: #fbf7ea; }
.prizes .row b { flex: none; width: 54px; height: 54px; border-radius: 50%; background: ${GREEN}; color: #fff; font-size: 21px; font-weight: 800; line-height: 54px; text-align: center; }
.prizes .row div:first-child b { background: ${GOLD}; color: ${DEEP}; }
.prizes .row small { display: block; font-size: 18px; font-weight: 700; line-height: 1.1; color: ${INK}; opacity: .85; }
.prizes .row strong { display: block; font-size: 40px; font-weight: 800; line-height: 1.08; letter-spacing: -1px; color: ${DEEP}; }
.prizes p { margin-top: 12px; text-align: center; font-size: 23px; font-weight: 700; color: ${INK}; }

.sat { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 22.5px; font-weight: 700; color: ${INK}; }
.foot { display: flex; align-items: center; justify-content: space-between; height: 72px; padding: 0 8px 0 24px; border-radius: 36px; background: ${PALE_GREEN}; }
.foot .where { display: flex; align-items: center; gap: 10px; font-size: 23px; font-weight: 700; color: ${DEEP}; }
.foot .go { height: 56px; padding: 0 28px; border-radius: 28px; background: ${GOLD}; color: ${DEEP}; font-size: 24px; font-weight: 800; line-height: 56px; }
`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(WORDS.mosque)} · ${esc(WORDS.name)} · ${esc(WORDS.headline)}</title><style>${css}</style></head><body>
<div class="poster">
  <div class="top">
    <img src="data:image/png;base64,${data(`${slug}-logo.png`)}" alt="${esc(WORDS.mosque)}">
    <div class="ar" dir="rtl" lang="ar">${esc(WORDS.arabic)}</div>
    <h1>${esc(WORDS.name)}</h1>
    <p>${esc(WORDS.line)}</p>
  </div>

  <div class="start">
    ${skyline('#ffffff', 330)}${crescent(64, SUN)}
    <div class="day">${esc(WORDS.when)}</div>
    <h2>${esc(WORDS.headline)}</h2>
    <div class="at"><div class="time">${icon('clock', 34, DEEP, 2.4)}<span>${esc(WORDS.timeOf)} <b>${esc(WORDS.time)}</b></span></div><div class="until">${esc(WORDS.until)}</div></div>
  </div>

  <div class="who">${icon('users', 36, DEEP, 2.3)}${esc(WORDS.who)}<i></i><span>${esc(WORDS.whoMore)}</span></div>

  <div class="how">
    <h3>${star8(24, GOLD)}How it works${star8(24, GOLD)}</h3>
    <ol>${WORDS.steps.map(([title, text], i) => `<li><b>${i + 1}</b><div><strong>${esc(title)}</strong><span>${esc(text).replace(/\n/g, '<br>')}</span></div></li>`).join('')}</ol>
  </div>

  <div class="prizes">
    <h3>${icon('gift', 36, DEEP, 2.3)}${esc(WORDS.prizesFor)}</h3>
    <div class="row">${WORDS.prizes.map(([place, worth]) => `<div><b>${esc(place)}</b><p style="margin:0;text-align:left"><small>${esc(WORDS.prizeWorth)}</small><strong>${esc(worth)}</strong></p></div>`).join('')}</div>
    <p>${esc(WORDS.prizesMore)}</p>
  </div>

  <div class="sat">${icon('coffee', 28, GREEN, 2.3)}${esc(WORDS.saturday)}</div>

  <div class="foot"><div class="where">${icon('pin', 28, GREEN, 2.3)}${esc(WORDS.where)}</div><div class="go">${esc(WORDS.action)}</div></div>
</div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1440 }, deviceScaleFactor: 2 });
  await page.setContent(html, { waitUntil: 'load' });
  // Nothing may be cut off or squeezed: every block has to fit inside the poster, and no line of a step may spill.
  const trouble = await page.evaluate(async () => {
    await document.fonts.ready;
    const poster = document.querySelector('.poster'), box = poster.getBoundingClientRect(), found = [];
    let last = box.top;
    for (const el of poster.children) {
      const r = el.getBoundingClientRect();
      if (r.top < last - 0.5) found.push(`"${el.className}" overlaps the block above it by ${(last - r.top).toFixed(0)} px`);
      if (r.bottom > box.bottom - 20) found.push(`"${el.className}" runs to ${(r.bottom - box.top).toFixed(0)} px of 1440`);
      last = r.bottom;
    }
    for (const el of poster.querySelectorAll('.start h2, .start .at, .who, .foot, .sat, .prizes h3, .prizes > p')) if (el.scrollWidth > el.clientWidth + 1) found.push(`"${el.className || el.tagName}" is too wide: ${el.textContent.trim().slice(0, 40)}`);
    return found;
  });
  if (trouble.length) console.log(`Check the poster:\n  ${trouble.join('\n  ')}`);
  const to = path.join(__dirname, `${slug}-heroes-of-fajr-starts-tomorrow.png`);
  await page.screenshot({ path: to, type: 'png' });
  await browser.close();
  console.log(`made ${path.basename(to)}`);
})();
