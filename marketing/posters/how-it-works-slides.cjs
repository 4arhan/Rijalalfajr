// Makes the short slide deck "How it works, and the rules" for Heroes of Fajr, in the mosque's own colours.
//   node marketing/posters/how-it-works-slides.cjs
// It writes, next to this file:
//   <mosque>-heroes-of-fajr-how-it-works.pdf     the slides, one to a page, for a screen or a projector
//   slides/<mosque>-heroes-of-fajr-slide-1.jpg … the same slides as pictures (3840 by 2160), for WhatsApp or a TV
// Then `python3 marketing/posters/slides-to-pptx.py` puts those pictures into a PowerPoint file.
// The ten rules are the mosque's own, word for word. Everything that is said is in WORDS below. It needs Playwright.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const WORDS = {
  mosque: 'Virgin Mary Mosque',
  arabic: 'أبطال الفجر',
  name: 'Heroes of Fajr',
  title: 'How it works, and the rules',
  line: 'Pray Fajr at the mosque every day',
  facts: [['calendar', 'Sat 5 Dec – Sun 31 Jan'], ['clock', 'Fajr iqamah 5:00 AM'], ['users', 'Brothers and sisters, all ages']],
  steps: [
    ['Register', 'Register at the mosque. Everyone is welcome: brothers and sisters of every age.'],
    ['Pray Fajr at the mosque', 'In congregation at Virgin Mary Mosque, every day. Iqamah is at 5:00 AM.'],
    ['Check in', 'Once a day. It opens just before the adhan and closes at sunrise. A volunteer or a parent checks children in.'],
    ['Collect and win', 'Children collect a Hero card. Prizes every week, and grand prizes at graduation.'],
  ],
  dates: [['calendar', 'Every day from Sat 5 December to Sun 31 January'], ['gift', 'Graduation: Sat 6 February']],
  kids: [
    ['star', 'Collect a Hero card', 'Children get a card when they pray Fajr at the mosque. There are 50 to collect.'],
    ['book', 'A lesson on the back', 'A hadith or a dua to learn, and a question to talk about at home.'],
    ['gift', 'Weekly prizes', 'Win small prizes with the weekly quiz and the bring-a-friend bonus.'],
    ['coffee', 'Every Saturday', 'Refreshments, and a kids program with a renowned sheikh.'],
  ],
  win: ['Ranked by the most Fajr prayers attended.', ['Most Fajr prayers attended', 'A tie? The longest streak', 'Still a tie? The earliest arrival']],
  grand: 'Grand prizes for ages 5 – 16',
  prizes: [['1st', '$500'], ['2nd', '$250'], ['3rd', '$100']],
  prizeWorth: 'valued up to',
  grandWhen: 'Awarded at graduation, Sat 6 February.',
  more: [['gift', 'Weekly prizes', 'Win small prizes with the weekly quiz and the bring-a-friend bonus.'], ['users', 'A gift for everyone', 'Everyone gets a gift at graduation.']],
  rulesLine: 'Ten simple rules, fair for everyone',
  rules: [
    ['Dates', 'Every day from Saturday 5 December to Sunday 31 January.'],
    ['Who can join', 'Everyone is welcome. Register at the mosque. Grand prizes are for ages 5 – 16.'],
    ['What counts', 'Fajr prayed in congregation at Virgin Mary Mosque. Iqamah is at 5:00 AM.'],
    ['Check-in', 'Once a day. It opens just before the adhan and closes at sunrise.'],
    ['Kids', 'A volunteer or a parent checks children in at the mosque.'],
    ['Excused days', 'Sick or travelling? Your reward is still with Allah for your intention and effort.'],
    ['How to win', 'Ranked by the most Fajr prayers attended. Ties go to the longest streak, then the earliest arrival.'],
    ['Weekly prizes', 'Win small prizes with the weekly quiz and the bring-a-friend bonus. Everyone gets a gift at graduation.'],
    ['Grand prizes', 'Awarded at graduation, Sat 6 February.'],
    ['Fair play', 'False check-ins are removed. The organisers’ decision is final.'],
  ],
  reward: ['Prizes are a bonus.', 'The real reward is with Allah.'],
  bye: 'See you at Fajr',
  last: [['clock', 'Fajr iqamah 5:00 AM, every morning until Sunday 31 January'], ['pin', '143 Hogans Road, Hoppers Crossing VIC 3029'], ['users', 'Register at the mosque: brothers and sisters, all ages']],
  where: '143 Hogans Road, Hoppers Crossing VIC 3029',
};

const slug = WORDS.mosque.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const data = (file) => fs.readFileSync(path.join(__dirname, file)).toString('base64');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const GREEN = '#1c894b', DEEP = '#14653a', INK = '#1d4f31', GOLD = '#cbaf5b', SUN = '#ecd58c', CREAM = '#f2eee2', PALE_GREEN = '#dbe5d2', PALE_GOLD = '#ecdfb4';

// Icons from Lucide (lucide.dev, ISC licence): each is a list of shapes on a grid of 24.
const ICONS = {
  clock: [['circle', { cx: 12, cy: 12, r: 10 }], ['path', { d: 'M12 6v6l4 2' }]],
  users: [['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }], ['path', { d: 'M16 3.128a4 4 0 0 1 0 7.744' }], ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }], ['circle', { cx: 9, cy: 7, r: 4 }]],
  gift: [['path', { d: 'M12 7v14' }], ['path', { d: 'M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8' }], ['path', { d: 'M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5' }], ['rect', { x: 3, y: 7, width: 18, height: 4, rx: 1 }]],
  coffee: [['path', { d: 'M10 2v2' }], ['path', { d: 'M14 2v2' }], ['path', { d: 'M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1' }], ['path', { d: 'M6 2v2' }]],
  pin: [['path', { d: 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0' }], ['circle', { cx: 12, cy: 10, r: 3 }]],
  calendar: [['path', { d: 'M8 2v3' }], ['path', { d: 'M16 2v3' }], ['rect', { x: 3, y: 3, width: 18, height: 18, rx: 2 }], ['path', { d: 'M3 9h18' }]],
  book: [['path', { d: 'M12 7v14' }], ['path', { d: 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z' }]],
  star: [['path', { d: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9Z' }]],
};
const icon = (name, size, stroke, width = 2) => `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name].map(([tag, a]) => `<${tag} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('')}</svg>`;
const star8 = (size, fill) => `<svg viewBox="-12 -12 24 24" width="${size}" height="${size}"><rect x="-8" y="-8" width="16" height="16" rx="1.6" fill="${fill}"/><rect x="-8" y="-8" width="16" height="16" rx="1.6" fill="${fill}" transform="rotate(45)"/></svg>`;
/** The mosque skyline, as on the mosque's own posters. Drawn 420 wide and 190 tall, and shown `width` wide. */
function skyline(fill, width, doors = CREAM) {
  const dome = (cx, base, r, lift) => `M${cx - r} ${base}C${cx - r} ${base - r * 1.05} ${cx - r * 0.22} ${base - r * 1.16} ${cx} ${base - r * lift}C${cx + r * 0.22} ${base - r * 1.16} ${cx + r} ${base - r * 1.05} ${cx + r} ${base}Z`;
  const tower = (x, top, w) => `M${x - w / 2} 190V${top + w * 1.5}h${-w * 0.25}v${-w * 0.45}h${w * 0.25}V${top}L${x} ${top - w * 1.9}L${x + w / 2} ${top}v${w * 1.05}h${w * 0.25}v${w * 0.45}h${-w * 0.25}V190Z`;
  const d = ['M40 190V132h340v58Z', 'M118 132V104h184v28Z', dome(210, 106, 72, 1.62), dome(104, 134, 34, 1.5), dome(316, 134, 34, 1.5), tower(52, 66, 18), tower(368, 66, 18), tower(8, 118, 12), tower(412, 118, 12)].join('');
  return `<svg class="sky" viewBox="0 0 420 190" width="${width}" height="${width * 190 / 420}"><path d="${d}" fill="${fill}"/>${[150, 180, 210, 240, 270].map((x) => `<path d="M${x - 9} 190v-26a9 9 0 0 1 18 0v26Z" fill="${doors}"/>`).join('')}</svg>`;
}
const crescent = (size, fill) => `<svg class="moon" viewBox="0 0 100 100" width="${size}" height="${size}"><path d="M62 8A44 44 0 1 0 92 66A35 35 0 1 1 62 8Z" fill="${fill}"/><path d="M78 30l3.4 7.6 8.3 .9-6.2 5.6 1.7 8.2-7.2-4.2-7.2 4.2 1.7-8.2-6.2-5.6 8.3-.9Z" fill="${fill}"/></svg>`;
/** A star, a crescent and a lantern on strings, hanging from the top edge, as on the mosque's own posters. */
const hanging = (fill, height = 190) => `<svg class="hang" viewBox="0 0 250 190" width="${height * 250 / 190}" height="${height}" fill="${fill}" stroke="${fill}"><g stroke-width="2.5"><path d="M40 0v52M122 0v70M204 0v38"/></g><g stroke="none"><g transform="translate(40 74)"><rect x="-17" y="-17" width="34" height="34" rx="3"/><rect x="-17" y="-17" width="34" height="34" rx="3" transform="rotate(45)"/></g><path transform="translate(100 66) scale(.44)" d="M62 8A44 44 0 1 0 92 66A35 35 0 1 1 62 8Z"/></g><g fill="none" stroke-width="5" stroke-linejoin="round"><circle cx="204" cy="46" r="7"/><path d="M186 70l18-16 18 16M180 104l6-34h36l6 34-8 44h-32Z"/></g><path stroke="none" opacity=".45" d="M186 70h36l6 34-8 44h-32l-8-44Z"/><path stroke="none" d="M192 148h24v10h-24Z"/><circle stroke="none" cx="204" cy="170" r="7"/></svg>`;

const css = `
@font-face { font-family: Manrope; src: url(data:font/woff2;base64,${data('fonts/manrope-latin-wght-normal.woff2')}) format('woff2'); font-weight: 200 800; }
@font-face { font-family: Cairo; src: url(data:font/woff2;base64,${data('fonts/cairo-arabic-700-normal.woff2')}) format('woff2'); font-weight: 700; }
@font-face { font-family: Fredoka; src: url(data:font/woff2;base64,${data('../cards/fonts/fredoka-latin-700.woff2')}) format('woff2'); font-weight: 700; }
@page { size: 1920px 1080px; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1920px; background: ${CREAM}; font-family: Manrope, sans-serif; color: ${INK}; -webkit-font-smoothing: antialiased; }
.slide { position: relative; width: 1920px; height: 1080px; background: ${CREAM}; overflow: hidden; break-after: page; }
.ic { flex: none; display: block; }
.ar { font-family: Cairo, sans-serif; font-weight: 700; }
h1, h2, .big { font-family: Fredoka, Manrope, sans-serif; font-weight: 700; }

.head { position: absolute; left: 80px; top: 40px; right: 80px; height: 140px; display: flex; align-items: center; gap: 44px; }
.head img { height: 124px; }
.head .kick { display: flex; align-items: baseline; gap: 16px; font-size: 30px; font-weight: 800; color: ${GREEN}; }
.head .kick .ar { font-size: 34px; }
.head h2 { margin-top: -8px; font-size: 92px; line-height: 1.05; color: ${DEEP}; }
.hang { position: absolute; right: 70px; top: 0; }
.body { position: absolute; left: 80px; right: 80px; top: 204px; bottom: 150px; display: flex; flex-direction: column; justify-content: center; gap: 22px; }
.foot { position: absolute; left: 0; right: 0; bottom: 0; height: 58px; padding: 0 80px; display: flex; align-items: center; justify-content: space-between; background: ${GREEN}; color: #fff; font-size: 24px; font-weight: 700; }
.foot span { display: flex; align-items: center; gap: 10px; }
.slide > .sky { position: absolute; right: 150px; bottom: 58px; }
.n { flex: none; border-radius: 50%; background: ${GREEN}; color: #fff; font-family: Fredoka, sans-serif; font-weight: 700; text-align: center; }
.gold .n, .n.gold { background: ${GOLD}; color: ${DEEP}; }

/* 1: the title */
.title .left { position: absolute; left: 96px; top: 70px; width: 1010px; }
.title img { height: 190px; }
.title .ar { margin-top: 44px; font-size: 76px; line-height: 1.2; color: ${GREEN}; }
.title h1 { margin-top: -6px; font-size: 168px; line-height: 1.02; letter-spacing: -2px; color: ${DEEP}; white-space: nowrap; }
.title .sub { margin-top: 14px; font-size: 54px; font-weight: 800; color: ${GREEN}; }
.chips { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 44px; }
.chip { display: flex; align-items: center; gap: 14px; height: 76px; padding: 0 32px 0 24px; border-radius: 38px; background: ${PALE_GOLD}; font-size: 34px; font-weight: 800; color: ${DEEP}; white-space: nowrap; }
.chip:nth-child(2) { background: ${PALE_GREEN}; }
.title .panel { position: absolute; right: 80px; top: 70px; bottom: 70px; width: 640px; border-radius: 56px; background: linear-gradient(160deg, ${GREEN} 0%, ${DEEP} 80%); overflow: hidden; }
.title .panel .sky { position: absolute; left: 20px; bottom: 0; }
.title .panel .moon { position: absolute; left: 236px; top: 250px; }
.title .panel .hang { right: 195px; }
.title .panel p { position: absolute; left: 0; right: 0; top: 462px; text-align: center; font-size: 36px; font-weight: 700; line-height: 1.3; color: #eaf5eb; padding: 0 70px; }

/* 2: the four steps */
.steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 22px; }
.steps li { list-style: none; min-height: 470px; padding: 34px 32px; border-radius: 40px; background: ${PALE_GREEN}; }
.steps li:nth-child(even) { background: ${PALE_GOLD}; }
.steps .n { width: 92px; height: 92px; font-size: 56px; line-height: 92px; }
.steps strong { display: block; margin-top: 24px; font-size: 46px; font-weight: 800; line-height: 1.12; color: ${DEEP}; }
.steps p { margin-top: 14px; font-size: 33px; font-weight: 600; line-height: 1.32; }
.strip { display: flex; justify-content: center; gap: 56px; padding: 22px 30px; border-radius: 40px; background: #fbf7ea; font-size: 35px; font-weight: 800; color: ${DEEP}; }
.strip span { display: flex; align-items: center; gap: 14px; }

/* 3: for the children */
.kids { flex-direction: row; align-items: center; gap: 60px; }
.fan { position: relative; flex: none; width: 720px; height: 620px; }
.fan img { position: absolute; top: 96px; width: 316px; border-radius: 26px; border: 8px solid #fff; background: #fff; box-shadow: 0 16px 40px rgba(20, 60, 35, .28); }
.fan img:nth-child(1) { left: 0; transform: rotate(-7deg); }
.fan img:nth-child(2) { left: 404px; transform: rotate(7deg); }
.fan img:nth-child(3) { left: 202px; top: 66px; }
.list { flex: 1; display: flex; flex-direction: column; gap: 14px; }
.list li { list-style: none; display: flex; align-items: center; gap: 26px; padding: 16px 30px; border-radius: 36px; background: ${PALE_GREEN}; }
.list li:nth-child(even) { background: ${PALE_GOLD}; }
.list .n { width: 84px; height: 84px; display: flex; align-items: center; justify-content: center; }
.list strong { display: block; font-size: 40px; font-weight: 800; line-height: 1.15; color: ${DEEP}; }
.list p { margin-top: 4px; font-size: 31px; font-weight: 600; line-height: 1.3; }

/* 4: how to win, and the prizes */
.two { display: grid; grid-template-columns: 0.92fr 1.08fr; gap: 22px; }
.box { padding: 32px 36px; border-radius: 40px; background: ${PALE_GREEN}; }
.box.gold { background: ${PALE_GOLD}; }
.box h3 { display: flex; align-items: center; gap: 16px; font-size: 46px; font-weight: 800; color: ${DEEP}; }
.box > p { margin-top: 10px; font-size: 33px; font-weight: 600; line-height: 1.3; }
.rank { margin-top: 18px; display: flex; flex-direction: column; gap: 12px; }
.rank div { display: flex; align-items: center; gap: 20px; height: 78px; padding: 0 22px; border-radius: 26px; background: #f4f6ea; font-size: 34px; font-weight: 800; color: ${DEEP}; }
.rank .n { width: 52px; height: 52px; font-size: 32px; line-height: 52px; }
.tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 22px; }
.tiles div { padding: 20px 10px 18px; border-radius: 30px; background: #fbf7ea; text-align: center; }
.tiles .n { display: inline-block; width: 74px; height: 74px; font-size: 32px; line-height: 74px; }
.tiles div:first-child .n { background: ${GOLD}; color: ${DEEP}; }
.tiles small { display: block; margin-top: 8px; font-size: 26px; font-weight: 700; }
.tiles strong { display: block; font-family: Fredoka, sans-serif; font-size: 82px; font-weight: 700; line-height: 1.02; color: ${DEEP}; }
.box .when { margin-top: 20px; text-align: center; font-size: 33px; font-weight: 800; color: ${DEEP}; }
.pair { display: grid; grid-template-columns: 1.08fr 0.92fr; gap: 22px; }
.pair .box { display: flex; align-items: center; gap: 24px; padding: 24px 32px; }
.pair .n { width: 84px; height: 84px; display: flex; align-items: center; justify-content: center; }
.pair strong { display: block; font-size: 38px; font-weight: 800; color: ${DEEP}; }
.pair p { font-size: 30px; font-weight: 600; line-height: 1.28; }

/* 5 and 6: the rules */
.rules { gap: 15px; }
.rule { display: flex; align-items: center; gap: 30px; min-height: 126px; padding: 14px 36px 14px 26px; border-radius: 36px; background: ${PALE_GREEN}; }
.rule.gold { background: ${PALE_GOLD}; }
.rule .n { width: 84px; height: 84px; font-size: 50px; line-height: 84px; }
.rule strong { flex: none; width: 330px; font-size: 44px; font-weight: 800; line-height: 1.1; color: ${DEEP}; }
.rule p { font-size: 37px; font-weight: 600; line-height: 1.28; text-wrap: balance; }

/* 7: the last word */
.end { background: linear-gradient(150deg, ${GREEN} 0%, ${DEEP} 75%); color: #fff; text-align: center; }
.end > .sky { position: absolute; left: 50%; right: auto; bottom: 0; transform: translateX(-50%); opacity: .13; }
.end .logo { position: absolute; left: 80px; top: 46px; padding: 16px 24px; border-radius: 30px; background: ${CREAM}; }
.end .logo img { display: block; height: 104px; }
.end .moon { position: absolute; left: 50%; top: 96px; transform: translateX(-50%); }
.end .big { position: absolute; left: 0; right: 0; top: 262px; font-size: 118px; line-height: 1.12; }
.end .big span { display: block; color: ${SUN}; }
.end .bye { position: absolute; left: 50%; top: 566px; transform: translateX(-50%); height: 96px; padding: 0 56px; border-radius: 48px; background: ${SUN}; color: ${DEEP}; font-size: 50px; font-weight: 800; line-height: 96px; white-space: nowrap; }
.end ul { position: absolute; left: 0; right: 0; top: 716px; display: flex; flex-direction: column; align-items: center; gap: 16px; list-style: none; }
.end li { display: flex; align-items: center; gap: 16px; font-size: 38px; font-weight: 700; color: #f1f8f1; }
`;

const logo = `<img src="data:image/png;base64,${data(`${slug}-logo.png`)}" alt="${esc(WORDS.mosque)}">`;
const total = 7;
/** One slide with the logo, a heading, the hanging star, crescent and lantern, and the green band along the foot. */
const slide = (n, heading, body, kind = '') => `<section class="slide">
  <div class="head">${logo}<div><div class="kick">${esc(WORDS.name)} <span class="ar" dir="rtl" lang="ar">${esc(WORDS.arabic)}</span></div><h2>${esc(heading)}</h2></div></div>
  ${hanging(GOLD, 176)}
  <div class="body ${kind}">${body}</div>
  ${skyline(GREEN, 196)}
  <div class="foot"><span>${icon('pin', 26, '#fff', 2.3)}${esc(WORDS.where)}</span><span>${n} / ${total}</span></div>
</section>`;
const rules = (from) => WORDS.rules.slice(from, from + 5).map(([name, text], i) => `<div class="rule${(from + i) % 2 ? ' gold' : ''}"><b class="n">${from + i + 1}</b><strong>${esc(name)}</strong><p>${esc(text)}</p></div>`).join('');
const round = (name, gold) => `<b class="n${gold ? ' gold' : ''}">${icon(name, 46, gold ? DEEP : '#fff', 2.2)}</b>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(WORDS.mosque)} · ${esc(WORDS.name)} · ${esc(WORDS.title)}</title><style>${css}</style></head><body>
<section class="slide title">
  <div class="left">${logo}
    <div class="ar" dir="rtl" lang="ar" style="text-align:left">${esc(WORDS.arabic)}</div>
    <h1>${esc(WORDS.name)}</h1>
    <div class="sub">${esc(WORDS.title)}</div>
    <div class="chips">${WORDS.facts.map(([ic, text]) => `<div class="chip">${icon(ic, 38, DEEP, 2.3)}${esc(text)}</div>`).join('')}</div>
  </div>
  <div class="panel">${hanging(SUN, 200)}${crescent(170, SUN)}<p>${esc(WORDS.line)}</p>${skyline('#ffffff', 600, DEEP).replace('class="sky"', 'class="sky" opacity=".9"')}</div>
</section>
${slide(2, 'How it works', `<ol class="steps">${WORDS.steps.map(([name, text], i) => `<li><b class="n${i % 2 ? ' gold' : ''}" style="display:block">${i + 1}</b><strong>${esc(name)}</strong><p>${esc(text)}</p></li>`).join('')}</ol>
  <div class="strip">${WORDS.dates.map(([ic, text]) => `<span>${icon(ic, 40, GREEN, 2.3)}${esc(text)}</span>`).join('')}</div>`)}
${slide(3, 'For the children', `<div class="fan">${['front-blue', 'front-pink', 'back-lesson'].map((f) => `<img src="data:image/jpeg;base64,${data(`cards/${f}.jpg`)}" alt="">`).join('')}</div>
  <ul class="list">${WORDS.kids.map(([ic, name, text], i) => `<li>${round(ic, i % 2)}<div><strong>${esc(name)}</strong><p>${esc(text)}</p></div></li>`).join('')}</ul>`, 'kids')}
${slide(4, 'How to win', `<div class="two">
    <div class="box"><h3>${star8(34, GREEN)}The ranking</h3><p>${esc(WORDS.win[0])}</p><div class="rank">${WORDS.win[1].map((t, i) => `<div><b class="n">${i + 1}</b>${esc(t)}</div>`).join('')}</div></div>
    <div class="box gold"><h3>${icon('gift', 46, DEEP, 2.3)}${esc(WORDS.grand)}</h3><div class="tiles">${WORDS.prizes.map(([place, worth]) => `<div><b class="n">${esc(place)}</b><small>${esc(WORDS.prizeWorth)}</small><strong>${esc(worth)}</strong></div>`).join('')}</div><div class="when">${esc(WORDS.grandWhen)}</div></div>
  </div>
  <div class="pair">${WORDS.more.map(([ic, name, text], i) => `<div class="box${i ? '' : ' gold'}">${round(ic, i)}<div><strong>${esc(name)}</strong><p>${esc(text)}</p></div></div>`).join('')}</div>`)}
${slide(5, 'The rules', rules(0), 'rules')}
${slide(6, 'The rules', rules(5), 'rules')}
<section class="slide end">
  ${skyline('#ffffff', 1500, '#ffffff')}
  <div class="logo">${logo}</div>
  ${crescent(120, SUN)}
  <div class="big">${esc(WORDS.reward[0])}<span>${esc(WORDS.reward[1])}</span></div>
  <div class="bye">${esc(WORDS.bye)}</div>
  <ul>${WORDS.last.map(([ic, text]) => `<li>${icon(ic, 40, SUN, 2.3)}${esc(text)}</li>`).join('')}</ul>
</section>
</body></html>`.replace(/bring-a-friend/g, '<span style="white-space:nowrap">bring-a-friend</span>');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
  await page.setContent(html, { waitUntil: 'load' });
  // Nothing may be cut off: what a slide says has to fit inside its own space.
  const trouble = await page.evaluate(async () => {
    await document.fonts.ready;
    const found = [];
    document.querySelectorAll('.slide:not(.end)').forEach((s, i) => {
      const box = s.getBoundingClientRect(), body = s.querySelector('.body');
      const inside = body ? body.getBoundingClientRect() : box;
      for (const el of (body || s).querySelectorAll('*')) {
        if (el.closest('svg') && el.tagName !== 'svg') continue;
        const r = el.getBoundingClientRect();
        if (!r.width || el.closest('.fan')) continue;
        if (r.right > box.right - 40 || r.left < box.left + 40 && !el.closest('.sky') || r.bottom > inside.bottom + 1 && !el.closest('.sky') || r.top < inside.top - 1) found.push(`slide ${i + 1}: "${(el.className.baseVal ?? el.className) || el.tagName}" does not fit (${Math.round(r.left)}, ${Math.round(r.top - box.top)} to ${Math.round(r.right)}, ${Math.round(r.bottom - box.top)})`);
      }
    });
    return found;
  });
  if (trouble.length) console.log(`Check the slides:\n  ${trouble.slice(0, 30).join('\n  ')}`);
  fs.mkdirSync(path.join(__dirname, 'slides'), { recursive: true });
  const slides = page.locator('.slide');
  for (let i = 0; i < await slides.count(); i++) await slides.nth(i).screenshot({ path: path.join(__dirname, 'slides', `${slug}-heroes-of-fajr-slide-${i + 1}.jpg`), type: 'jpeg', quality: 93 });
  await page.pdf({ path: path.join(__dirname, `${slug}-heroes-of-fajr-how-it-works.pdf`), printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log(`made ${total} slides`);
})();
