// Makes the "40 Days of Fajr" collector cards for a mosque: one card for each day.
// The front is the card to collect. The back teaches: thirteen short lessons of three days each
// (did you know, learn it, talk about it) and a last word on day 40. See LESSONS below.
//   node marketing/cards/make.cjs "Virgin Mary Mosque"
// It writes, next to this file:
//   <mosque>-40-days-full-set.pdf        one of each card, front then back, to print one set on both sides
//   <mosque>-40-days-print-by-day.pdf    for each day, a page of nine fronts and then a page of nine backs
//   <mosque>-40-days-lesson-guide.pdf    every lesson and its source on three pages, for the imam and teachers
//   <mosque>-40-days-collector-chart.pdf a chart for a child to colour in
//   <mosque>-40-days-preview.png         all forty fronts at a glance
//   <mosque>-40-days-lessons-preview.png all forty backs at a glance
//   png/                                 each front and back as a picture, about 600 dots per inch
// Everything in the PDFs is drawn as shapes and type, not pictures, so it prints sharp at any size.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const mosque = (require.main === module && process.argv[2]) || process.env.MOSQUE || 'Virgin Mary Mosque';
const slug = mosque.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const font = fs.readFileSync(path.join(__dirname, 'fonts/fredoka-latin-wght-normal.woff2')).toString('base64');
const naskh = fs.readFileSync(path.join(__dirname, 'fonts/noto-naskh-arabic-arabic-wght-normal.woff2')).toString('base64');
const DAYS = 40;

// ---------- colours ----------
const Y = '#ffd84a', Y2 = '#ffb21f', O = '#ff8a3d', K = '#ff5fa8', B = '#3f7bff', LB = '#a9d8ff', W = '#ffffff', CREAM = '#fff4c4';
// Six skies in blue and pink. a, b, c run from the top of the card to the bottom.
const SKIES = [
  { a: '#1c3bc9', b: '#3d7bff', c: '#ffa3d2', ink: '#1a2f9c', pop: K, dot: '#ff4fa3' },
  { a: '#f4237f', b: '#ff66ad', c: '#86c5ff', ink: '#a80f57', pop: B, dot: '#2f6bff' },
  { a: '#2466ee', b: '#5fa8ff', c: '#ffc6e2', ink: '#1b3fae', pop: K, dot: '#ff4fa3' },
  { a: '#cf1f86', b: '#9a55ee', c: '#4c88ff', ink: '#6d1a8a', pop: B, dot: '#ff4fa3' },
  { a: '#17257f', b: '#3552dc', c: '#ff80c2', ink: '#17257f', pop: K, dot: '#ff4fa3' },
  { a: '#e92d8c', b: '#ff6db2', c: '#93c9ff', ink: '#b3156a', pop: B, dot: '#2f6bff' },
];
const GRAND = { a: '#141f78', b: '#7a3fe0', c: '#ff5fa8', ink: '#141f78', pop: K, dot: '#ffb21f' };

// ---------- the forty cards ----------
const CARDS = [
  ['First Dawn', 'My 40 days start today!', 'sunrise'],
  ['Early Riser', 'Up before the sun!', 'clock'],
  ['Fajr Star', 'Shining bright at Fajr!', 'star'],
  ['Dawn Hero', 'Heroes get up for Fajr!', 'shieldStar'],
  ['High Five', 'Five dawns done!', 'burst'],
  ['Masjid Friend', 'I love my masjid!', 'mosque'],
  ['One Week Wonder', '7 days of Fajr, masha’Allah!', 'rosette', 'Week 1 done'],
  ['Moonlight Walker', 'Off to the masjid in the dark!', 'moon'],
  ['Pillow Beater', 'I beat my pillow today!', 'pillow'],
  ['Perfect Ten', '10 dawns, masha’Allah!', 'medal', '10 days'],
  ['First Row Fan', 'Early enough for the first row!', 'mat'],
  ['Wudu Champ', 'Fresh and ready for Fajr!', 'drop'],
  ['Adhan Answerer', 'I heard the call and I came!', 'minaret'],
  ['Two Week Titan', '14 days strong!', 'shieldNumber', 'Week 2 done'],
  ['Sunrise Seeker', 'I saw the sky turn pink!', 'sun'],
  ['Salam Spreader', 'Salam to everyone at Fajr!', 'bubble'],
  ['Brave Heart', 'Cold morning? I still came!', 'beanie'],
  ['Quran Friend', 'Dawn is a lovely time to read!', 'book'],
  ['Steady Stepper', 'Every step to the masjid counts!', 'steps'],
  ['Halfway Hero', '20 done, 20 to go!', 'trophy', '20 days'],
  ['Rocket Riser', 'Three weeks and flying!', 'rocket', 'Week 3 done'],
  ['Smile Bringer', 'I brought my smile to Fajr!', 'smiley'],
  ['Better Together', 'Fajr is better with friends!', 'hearts'],
  ['Sky Explorer', 'Stars above, masjid ahead!', 'planet'],
  ['Super 25', '25 dawns, masha’Allah!', 'rosette'],
  ['Dhikr Star', 'Remembering Allah at dawn!', 'tasbih'],
  ['Breakfast Buddy', 'Fajr first, then breakfast!', 'mug'],
  ['Four Week Legend', 'Four weeks of Fajr!', 'shieldNumber', 'Week 4 done'],
  ['Light Bringer', 'Bringing light to the dawn!', 'lantern'],
  ['Thirty Strong', '30 dawns, masha’Allah!', 'medal', '30 days'],
  ['Dawn Defender', 'Nothing stops my Fajr!', 'bolt'],
  ['Kindness Captain', 'A kind word for everyone!', 'gift'],
  ['Rain or Shine', 'Rain or shine, I come!', 'weather'],
  ['Golden Riser', 'Up with the adhan!', 'crown'],
  ['High Flyer', 'Five weeks, flying high!', 'balloon', 'Week 5 done'],
  ['Heart of Gold', 'Fajr makes my heart happy!', 'heart'],
  ['Almost There', 'Only 3 more to go!', 'mountain'],
  ['Salah Superstar', 'Strong in salah!', 'comet'],
  ['One More Dawn', 'Tomorrow is the big day!', 'calendar'],
  ['Champion of Fajr', '40 days of Fajr. Masha’Allah!', 'grand', 'All 40 days'],
].map(([title, line, art, tag], i) => ({ n: i + 1, title, line, art, tag }));

// ---------- the lessons on the backs ----------
// Thirteen lessons, three days each: day one tells it, day two is to learn or say, day three is to talk about.
// Everything is from the Quran, Sahih al-Bukhari or Sahih Muslim, and each card prints where it is from.
// The words are made simple for small children: have someone of knowledge read them before you print.
// In the text, *stars* make words bold and a new line starts a new paragraph.
const LESSONS = [
  {
    title: 'Safe with Allah', art: 'shieldStar', src: 'Sahih Muslim 657',
    cards: [
      { text: 'The Prophet ﷺ said:\n*“Whoever prays the morning prayer is under the protection of Allah.”*\nPray Fajr, and you start your day in Allah’s care!' },
      { when: 'Learn the hadith by heart', ar: 'مَنْ صَلَّى الصُّبْحَ فَهُوَ فِي ذِمَّةِ اللَّهِ', tr: 'Man sallas-subha fa huwa fi dhimmatillah', mean: '“Whoever prays the morning prayer is under the protection of Allah.”' },
      { ask: 'What does it mean to be under Allah’s protection? Who is the best protector of all?', mission: 'After Fajr, say “Alhamdulillah” for a new day in Allah’s care.' },
    ],
  },
  {
    title: 'A river at your door', art: 'river', src: 'Sahih al-Bukhari 528 · Sahih Muslim 667',
    cards: [
      { text: 'The Prophet ﷺ asked his companions:\n“Imagine there is *a river at your door*, and you bathe in it *five times every day*. Would any dirt be left on you?”\nThey said: “No dirt would be left at all!”' },
      { text: 'He ﷺ said:\n*“That is like the five daily prayers. With them, Allah wipes away sins.”*', chips: ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] },
      { ask: 'Can you name the five prayers in order? Why is salah like a river?', mission: 'Draw a river and write the five prayers beside it.' },
    ],
  },
  {
    title: 'The three knots', art: 'pillow', src: 'Sahih al-Bukhari 1142 · Sahih Muslim 776',
    cards: [
      { text: 'While you sleep, Shaytan ties *three knots* at the back of your head. On each one he says: “The night is long, so stay asleep!”\nRemember Allah: *one knot opens.* Make wudu: *two are open.* Pray: *all three are open*, and you start the day *lively and happy!*' },
      { src: 'Sahih al-Bukhari 6312', when: 'Say it when you wake up', ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', tr: 'Alhamdu lillahil-ladhi ahyana ba‘da ma amatana wa ilayhin-nushur', mean: '“All praise is for Allah, who gave us life after He took it away, and to Him we will be raised again.”', note: 'Remembering Allah opens the first knot!' },
      { ask: 'Which knot is the hardest to open? What helps you get out of bed for Fajr?', mission: 'Tomorrow, say the waking-up dua as soon as you open your eyes.' },
    ],
  },
  {
    title: 'Wudu makes you shine', art: 'drop', src: 'Sahih Muslim 244 · Sahih al-Bukhari 136',
    cards: [
      { src: 'Sahih Muslim 244', text: 'The Prophet ﷺ told us: when you wash your face, your hands and your feet in wudu, the wrong things they did *wash away with the water*, right down to *the last drop*, until you come out clean of sins!' },
      { src: 'Sahih al-Bukhari 136 · Sahih Muslim 246', text: 'On the Day of Judgement, the followers of Prophet Muhammad ﷺ will be called with *bright, shining faces, hands and feet*, glowing from the traces of their wudu.' },
      { ask: 'Which parts of you will shine on the Day of Judgement? Why?', mission: 'Make your wudu slowly and carefully today, and show someone at home how you do it.' },
    ],
  },
  {
    title: 'Closest to Allah', art: 'mat', src: 'Sahih Muslim 482 and 772',
    cards: [
      { src: 'Sahih Muslim 482', text: 'The Prophet ﷺ said:\n*“The closest a servant comes to his Lord is when he is in sujud, so make plenty of dua.”*\nWhen your forehead is on the ground, you are closest to Allah!' },
      { src: 'Sahih Muslim 772', when: 'Say it in sujud', ar: 'سُبْحَانَ رَبِّيَ الْأَعْلَى', tr: 'Subhana Rabbiyal-A‘la', mean: '“Glory be to my Lord, the Most High.”', note: 'The Prophet ﷺ said this in his sujud.' },
      { ask: 'When are we closest to Allah? What would you like to ask Him for?', mission: 'Make dua for your mum and dad today.' },
    ],
  },
  {
    title: 'Better than the world', art: 'planet', src: 'Sahih Muslim 725 · Sahih al-Bukhari 574',
    cards: [
      { src: 'Sahih Muslim 725', text: 'The Prophet ﷺ said:\n*“The two rak‘ahs of Fajr are better than the world and everything in it.”*\nThese are the two sunnah rak‘ahs we pray before the Fajr prayer.' },
      { src: 'Sahih al-Bukhari 574 · Sahih Muslim 635', text: 'The Prophet ﷺ said:\n*“Whoever prays the two cool prayers will enter Jannah.”*\nThe two cool prayers are *Fajr* and *Asr*.' },
      { ask: 'If you could have anything in the whole world, what would it be? What is even better than that?', mission: 'Pray the two sunnah rak‘ahs before Fajr tomorrow.' },
    ],
  },
  {
    title: 'Every step counts', art: 'steps', src: 'Sahih Muslim 666 · Sahih al-Bukhari 647',
    cards: [
      { src: 'Sahih Muslim 666', text: 'The Prophet ﷺ said: if you make wudu at home and then walk to the masjid to pray, *one step wipes away a sin* and *the next step lifts you up a level!*' },
      { src: 'Sahih al-Bukhari 647 · Sahih Muslim 649', text: 'After you pray, stay in your place for a little while. The angels keep making dua for you:', ar: 'اللَّهُمَّ صَلِّ عَلَيْهِ، اللَّهُمَّ ارْحَمْهُ', kind: 'learn', tr: 'Allahumma salli ‘alayh,\nAllahummar-hamh', mean: '“O Allah, bless him.\nO Allah, have mercy on him.”' },
      { ask: 'How many steps is it from your door to the masjid? What happens with each one?', mission: 'Count your steps on the way to Fajr tomorrow.' },
    ],
  },
  {
    title: 'Isha and Fajr', art: 'moon', src: 'Sahih Muslim 656 · Sahih al-Bukhari 615',
    cards: [
      { src: 'Sahih Muslim 656', text: 'The Prophet ﷺ said: whoever prays *Isha in congregation*, it is as if he prayed *half the night*. And whoever prays *Fajr in congregation*, it is as if he prayed *the whole night!*' },
      { src: 'Sahih al-Bukhari 615', text: 'The Prophet ﷺ said: if people knew the reward of praying Isha and Fajr in congregation, *they would come to them even if they had to crawl!*' },
      { ask: 'Why are Isha and Fajr the hardest prayers to come to? What makes them so special?', mission: 'Pray Isha tonight, then go to bed early, ready for Fajr.' },
    ],
  },
  {
    title: 'Two light words', art: 'tasbih', src: 'Sahih al-Bukhari 6406 · Sahih Muslim 2694',
    cards: [
      { text: 'The Prophet ﷺ said there are two phrases that are *light on the tongue*, *heavy on the scale* of good deeds, and *loved by the Most Merciful*.\nDo you know what they are?' },
      { when: 'The two light words', ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ', tr: 'SubhanAllahi wa bihamdih,\nSubhanAllahil-‘Azim', mean: '“Glory and praise be to Allah.\nGlory be to Allah, the Almighty.”' },
      { ask: 'Why do you think Allah loves these words? When could you say them?', mission: 'Say them on your way to Fajr, and teach them to someone at home.' },
    ],
  },
  {
    title: 'Allah is near', art: 'heart', src: 'Quran 2:186 · Sahih Muslim 2733',
    cards: [
      { src: 'The meaning of Quran 2:186', text: 'Allah says in the Quran:\n*“I am near. I answer the call of the one who calls on Me.”*\nYou can make dua at any time, in any place. Allah always hears you.' },
      { src: 'Sahih Muslim 2733', text: 'The Prophet ﷺ told us: when you make dua for a friend who is not there, an angel is with you and says:\n*“Ameen, and the same for you!”*' },
      { ask: 'What good thing would you ask Allah to give your best friend?', mission: 'Secret mission: make dua for a friend today, and don’t tell them!' },
    ],
  },
  {
    title: 'Wonders of the angels', art: 'lantern', src: 'Sahih al-Bukhari 6408 · Sahih Muslim 2689',
    cards: [
      { src: 'Sahih Muslim 2996', text: 'The Prophet ﷺ said:\n*“The angels were created from light.”*\nWe cannot see them, but they are real. Believing in the angels is part of our iman.' },
      { src: 'Sahih al-Bukhari 4857 · Sahih Muslim 174', text: 'The Prophet ﷺ saw the angel Jibril, and he had\n*six hundred wings!*\nSubhanAllah! How amazing is everything Allah creates.' },
      { fact: 'Angels go around looking for people who are remembering Allah. When they find them, they *surround them with their wings!*', ask: 'Where could the angels find us remembering Allah?', mission: 'Remember Allah with your family today.' },
    ],
  },
  {
    title: 'Angels at Fajr', art: 'sunrise', src: 'Sahih al-Bukhari 555 · Sahih Muslim 632',
    cards: [
      { text: 'Angels come to us in turns: some by night and some by day.\nThey all *meet at Fajr*, and again at Asr. So when you pray Fajr, *the angels are there with you!*' },
      { text: 'Then the angels of the night go up, and Allah asks them, though He knows best:\n*“How did you leave My servants?”*\nThey say: *“We left them praying, and we came to them praying.”*' },
      { ask: 'Who comes to Fajr that we cannot see? What will they say about you today?', mission: 'Tell someone at home about the angels of Fajr.' },
    ],
  },
  {
    title: 'Ameen with the angels', art: 'ameen', src: 'Sahih al-Bukhari 780 · Sahih Muslim 410',
    cards: [
      { text: 'At the end of al-Fatihah the imam says “Ameen”, *and the angels say it too!*\nThe Prophet ﷺ said: say Ameen as well, because whoever’s Ameen matches the Ameen of the angels, *his past sins are forgiven.*' },
      { when: 'Say it after al-Fatihah', ar: 'آمِين', tr: 'Ameen', mean: 'It means: “O Allah, please answer!”', note: 'Say it together with the imam.' },
      { ask: 'What does “Ameen” mean? Who is saying it with us at Fajr?', mission: 'At Fajr tomorrow, listen for the end of al-Fatihah and say Ameen with everyone.' },
    ],
  },
];
const FINALE = {
  title: 'Keep going!', art: 'grand', src: 'Sahih al-Bukhari 6464 · Sahih Muslim 783',
  text: '*40 days of Fajr.* Masha’Allah!\nThe Prophet ﷺ said:\n*“The deeds most loved by Allah are those done regularly, even if they are small.”*',
  ask: 'What will you keep doing after today?',
};
// The three kinds of back, and the last one. a, b, c colour the top band; tint is the paper.
const KINDS = {
  know: { label: 'Did you know?', a: '#1c3bc9', b: '#3d7bff', c: '#6fa8ff', ink: '#1a2f9c', pop: K, dot: '#ff4fa3', tint: '#eef4ff', soft: '#cfe0ff' },
  learn: { label: 'Learn it', a: '#e3207c', b: '#ff66ad', c: '#ff9ccb', ink: '#a80f57', pop: B, dot: '#2f6bff', tint: '#fff0f7', soft: '#ffd0e6' },
  say: { label: 'Say it', a: '#e3207c', b: '#ff66ad', c: '#ff9ccb', ink: '#a80f57', pop: B, dot: '#2f6bff', tint: '#fff0f7', soft: '#ffd0e6' },
  talk: { label: 'Talk about it', a: '#c91f8a', b: '#8d55ee', c: '#4c88ff', ink: '#5a1f9a', pop: B, dot: '#ff4fa3', tint: '#f5f0ff', soft: '#e0d4ff' },
  finale: { label: 'You did it!', a: '#141f78', b: '#7a3fe0', c: '#ff5fa8', ink: '#141f78', pop: K, dot: '#ff4fa3', tint: '#fff9e3', soft: '#ffe69a' },
};
/** Which lesson a day belongs to, which of its three cards it is, and what kind of back that makes. */
function lessonOf(n) {
  if (n === DAYS) return { lesson: FINALE, c: FINALE, kind: 'finale', li: LESSONS.length, part: 0 };
  const li = Math.floor((n - 1) / 3), part = (n - 1) % 3, lesson = LESSONS[li], c = lesson.cards[part];
  return { lesson, c, li, part, kind: part === 2 ? 'talk' : c.kind || (c.ar ? 'say' : part === 0 ? 'know' : 'learn') };
}

// ---------- drawing helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const f = (x) => +x.toFixed(2);
const shape = (tag, geom, fill, o = {}) => ({ tag, geom, fill, ...o });
const P = (d, fill, o) => shape('path', `d="${d}"`, fill, o);
const C = (cx, cy, r, fill, o) => shape('circle', `cx="${cx}" cy="${cy}" r="${r}"`, fill, o);
const E = (cx, cy, rx, ry, fill, o) => shape('ellipse', `cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"`, fill, o);
const R = (x, y, w, h, rx, fill, o) => shape('rect', `x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"`, fill, o);
const L = (d, stroke, sw, o) => shape('path', `d="${d}"`, 'none', { s: stroke, sw, ...o });
const T = (text, x, y, size, fill, o = {}) => ({ text, x, y, size, fill, ...o });

/** A star, or with many points and a shallow dip, a seal. */
function starPath(cx, cy, outer, inner, points = 5, turn = -90) {
  let d = '';
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = ((turn + (i * 180) / points) * Math.PI) / 180;
    d += `${i ? 'L' : 'M'}${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}`;
  }
  return d + 'z';
}
function heartPath(cx, cy, s) {
  const p = (x, y) => `${f(cx + x * s)} ${f(cy + y * s)}`;
  return `M${p(0, 0.9)}C${p(-0.2, 0.7)} ${p(-1, 0.25)} ${p(-1, -0.3)}C${p(-1, -0.75)} ${p(-0.45, -0.95)} ${p(0, -0.5)}C${p(0.45, -0.95)} ${p(1, -0.75)} ${p(1, -0.3)}C${p(1, 0.25)} ${p(0.2, 0.7)} ${p(0, 0.9)}z`;
}
function sparklePath(x, y, s) {
  const k = s * 0.22;
  return `M${f(x)} ${f(y - s)}C${f(x)} ${f(y - k)} ${f(x + k)} ${f(y)} ${f(x + s)} ${f(y)}C${f(x + k)} ${f(y)} ${f(x)} ${f(y + k)} ${f(x)} ${f(y + s)}C${f(x)} ${f(y + k)} ${f(x - k)} ${f(y)} ${f(x - s)} ${f(y)}C${f(x - k)} ${f(y)} ${f(x)} ${f(y - k)} ${f(x)} ${f(y - s)}z`;
}
/** Two eyes, a smile and rosy cheeks. */
const face = (cx, cy, k, ink) => [
  C(cx - 9 * k, cy, 3.3 * k, ink, { o: false }), C(cx + 9 * k, cy, 3.3 * k, ink, { o: false }),
  L(`M${f(cx - 8 * k)} ${f(cy + 8 * k)}q${f(8 * k)} ${f(8 * k)} ${f(16 * k)} 0`, ink, 3.2 * k, { o: false }),
  C(cx - 16 * k, cy + 7 * k, 3.6 * k, K, { o: false, op: 0.55 }), C(cx + 16 * k, cy + 7 * k, 3.6 * k, K, { o: false, op: 0.55 }),
];

/** Draws the shapes twice: first fat and white, to give a sticker edge, then in colour. */
function draw(shapes) {
  const tr = (s) => (s.t ? ` transform="${s.t}"` : '');
  const edge = shapes.filter((s) => s.tag && s.o !== false)
    .map((s) => `<${s.tag} ${s.geom}${tr(s)} fill="${s.fill === 'none' ? 'none' : W}" stroke="${W}" stroke-width="${(s.sw || 0) + 7}"/>`).join('');
  const body = shapes.map((s) => s.tag
    ? `<${s.tag} ${s.geom}${tr(s)} fill="${s.fill}"${s.s ? ` stroke="${s.s}" stroke-width="${s.sw}"` : ''}${s.op ? ` opacity="${s.op}"` : ''}/>`
    : `<text x="${s.x}" y="${s.y}" font-size="${s.size}" font-weight="${s.w || 700}" fill="${s.fill}" text-anchor="middle"${tr(s)}>${esc(s.text)}</text>`).join('');
  return `<g stroke-linejoin="round" stroke-linecap="round">${edge}${body}</g>`;
}

const SHIELD = 'M50 6l36 11v27c0 23-15 39-36 48C29 83 14 67 14 44V17z';
const two = (n) => (n > 9 ? 0.82 : 1);

// ---------- the pictures, each in a box of 100 by 100 ----------
const ART = {
  sunrise: (p) => [
    L('M50 12v13M24 24l8 10M76 24l-8 10M9 47l12 4M91 47l-12 4', Y, 6.5),
    P('M19 70a31 31 0 0 1 62 0z', Y), ...face(50, 55, 0.85, p.ink),
    R(7, 68, 86, 12, 6, W), R(22, 84, 56, 8, 4, LB),
  ],
  clock: (p) => [
    C(26, 22, 11, p.pop), C(74, 22, 11, p.pop), L('M30 84l-7 9M70 84l7 9', p.pop, 7), R(45, 8, 10, 10, 4, p.pop),
    C(50, 55, 35, Y), C(50, 55, 26.5, W, { o: false }),
    L('M50 55V37M50 55l12 8', p.ink, 4.6, { o: false }), C(50, 55, 3.4, p.ink, { o: false }),
    L('M50 32v3M50 75v3M27 55h3M70 55h3', p.ink, 2.6, { o: false, op: 0.45 }),
  ],
  star: (p) => [P(starPath(50, 53, 45, 21), Y), ...face(50, 52, 1, p.ink)],
  shieldStar: (p) => [P(SHIELD, p.pop), P('M50 15l27 8v21c0 18-11 31-27 38z', W, { o: false, op: 0.18 }), P(starPath(50, 47, 25, 11.5), Y, { o: false, s: W, sw: 3 })],
  burst: (p) => [P(starPath(50, 50, 46, 35, 12), Y), C(50, 50, 28, W, { o: false }), T(p.n, 50, 64, 40 * two(p.n), p.ink)],
  mosque: (p) => [
    R(7, 38, 11, 50, 3, W), P('M5 40l7.5-15 7.5 15z', p.pop), R(82, 38, 11, 50, 3, W), P('M80 40l7.5-15 7.5 15z', p.pop),
    L('M50 40V27', Y2, 4), C(50, 23, 4.5, Y2),
    P('M29 88V61a21 21 0 0 1 42 0v27z', W), P(heartPath(50, 57, 8.5), K, { o: false }),
    P('M43 88V78a7 7 0 0 1 14 0v10z', p.pop, { o: false }), R(3, 86, 94, 7, 3.5, LB),
  ],
  rosette: (p) => [
    P('M34 62L22 96l14-6 8 9 8-30z', p.pop), P('M66 62l12 34-14-6-8 9-8-30z', p.pop),
    P(starPath(50, 42, 38, 32, 16), Y), C(50, 42, 25, W, { o: false }), L('M50 21a21 21 0 1 0 .1 0', Y2, 2, { o: false, op: 0.7 }),
    T(p.n, 50, 54.5, 34 * two(p.n), p.ink),
  ],
  moon: (p) => [
    P('M66 10a42 42 0 1 0 24 62A34 34 0 0 1 66 10z', CREAM),
    P(starPath(74, 40, 13, 5.8), p.pop), P(sparklePath(88, 18, 8), Y, { o: false }), P(sparklePath(60, 62, 5), Y, { o: false }),
  ],
  pillow: (p) => [
    P('M12 46c0-12 6-16 14-14 16 3 32 3 48 0 8-2 14 2 14 14v22c0 12-6 16-14 14-16-3-32-3-48 0-8 2-14-2-14-14z', W),
    L('M30 46v24M44 48v20M58 48v20M72 46v24', LB, 3.5, { o: false }),
    T('Z', 64, 28, 26, Y), T('z', 82, 15, 17, Y),
  ],
  medal: (p) => [
    P('M28 4h17l11 32H39z', p.pop), P('M72 4H55L44 36h17z', B === p.pop ? K : B),
    C(50, 62, 32, Y2), C(50, 62, 25, Y, { o: false }), T(p.n, 50, 74.5, 34 * two(p.n), p.ink),
  ],
  mat: (p) => {
    const t = 'rotate(-9 50 50)';
    return [
      L('M30 9v-5M40 9v-5M50 9v-5M60 9v-5M70 9v-5M30 91v5M40 91v5M50 91v5M60 91v5M70 91v5', W, 3, { t }),
      R(23, 8, 54, 84, 6, p.pop, { t }), R(29.5, 14.5, 41, 71, 3, 'none', { t, s: W, sw: 2.6, o: false }),
      P('M37 78V46a13 13 0 0 1 26 0v32z', Y, { t, o: false }), P(starPath(50, 30, 5.5, 2.4), W, { t, o: false }),
    ];
  },
  drop: (p) => [
    P('M50 6C50 6 19 43 19 62a31 31 0 0 0 62 0C81 43 50 6 50 6z', '#6cc6ff'),
    L('M33 62a17 17 0 0 0 9 15', W, 5, { o: false, op: 0.8 }), ...face(52, 58, 0.8, p.ink),
    P(sparklePath(84, 26, 8), Y, { o: false }), P(sparklePath(14, 34, 5.5), Y, { o: false }),
  ],
  minaret: (p) => [
    L('M71 26q9 10 0 21M81 17q16 19 0 39', Y, 5.5), L('M29 26q-9 10 0 21M19 17q-16 19 0 39', Y, 5.5),
    R(40, 36, 20, 56, 3, W), R(33, 46, 34, 8, 4, p.pop), P('M38 38l12-23 12 23z', p.pop), C(50, 12, 4, Y2),
    P('M45 92V81a5 5 0 0 1 10 0v11z', p.pop, { o: false }), R(47, 60, 6, 9, 3, LB, { o: false }),
  ],
  shieldNumber: (p) => [P(SHIELD, p.pop), P('M50 15l27 8v21c0 18-11 31-27 38-16-7-27-20-27-38V23z', W, { o: false, op: 0.2 }), T(p.n, 50, 61, 36 * two(p.n), W), P(starPath(50, 22, 6, 2.7), Y, { o: false })],
  sun: (p) => [
    L('M50 3v12M50 85v12M3 50h12M85 50h12M17 17l9 9M74 74l9 9M83 17l-9 9M26 74l-9 9', Y, 6.5),
    C(50, 50, 28, Y), ...face(50, 48, 1, p.ink),
  ],
  bubble: (p) => [
    P('M10 22q0-12 12-12h56q12 0 12 12v32q0 12-12 12H50L30 86V66h-8q-12 0-12-12z', W),
    T('Salam!', 50, 46, 20, p.ink), P(heartPath(74, 80, 9), K), P(sparklePath(16, 84, 6), Y, { o: false }),
  ],
  beanie: (p) => [
    C(50, 15, 11, W), P('M17 68a33 33 0 0 1 66 0z', p.pop),
    L('M26 48q24-11 48 0', W, 4.5, { o: false, op: 0.85 }), L('M21 58q29-10 58 0', Y, 4.5, { o: false }),
    R(10, 64, 80, 22, 11, W), L('M26 70v10M38 70v10M50 70v10M62 70v10M74 70v10', LB, 3.2, { o: false }),
  ],
  book: (p) => [
    P('M6 32v54c15-5 31-4 44 4 13-8 29-9 44-4V32c-15-5-31-4-44 4-13-8-29-9-44-4z', p.pop),
    P('M50 30C40 22 25 21 13 25v50c12-4 27-3 37 5z', W, { o: false }), P('M50 30c10-8 25-9 37-5v50c-12-4-27-3-37 5z', W, { o: false }),
    L('M21 38c8-2 15-1 22 3M21 49c8-2 15-1 22 3M21 60c8-2 15-1 22 3M57 41c7-4 14-5 22-3M57 52c7-4 14-5 22-3M57 63c7-4 14-5 22-3', LB, 2.8, { o: false }),
    P(sparklePath(50, 12, 9), Y), P(sparklePath(78, 14, 5), Y, { o: false }), P(sparklePath(22, 14, 5), Y, { o: false }),
  ],
  steps: (p) => {
    const print = (x, y, turn) => [
      E(x, y, 11, 16, W, { t: `rotate(${turn} ${x} ${y})` }), E(x, y + 25, 8, 8.5, W, { t: `rotate(${turn} ${x} ${y})` }),
      L(`M${x - 6} ${y - 6}h12M${x - 7} ${y}h14M${x - 6} ${y + 6}h12`, p.pop, 2.6, { o: false, t: `rotate(${turn} ${x} ${y})` }),
    ];
    return [...print(33, 52, -14), ...print(66, 30, 14), P(sparklePath(86, 76, 7), Y, { o: false }), P(sparklePath(14, 18, 6), Y, { o: false })];
  },
  trophy: (p) => [
    L('M26 20H11v6a17 17 0 0 0 17 17M74 20h15v6a17 17 0 0 1-17 17', Y2, 7.5),
    R(44, 58, 12, 16, 0, Y2), R(27, 74, 46, 13, 6, Y2), P('M24 8h52v30a26 26 0 0 1-52 0z', Y),
    T(p.n, 50, 44, 26, p.ink), R(35, 77.5, 30, 6, 3, W, { o: false, op: 0.55 }),
  ],
  rocket: (p) => {
    const t = 'rotate(28 50 50)';
    return [
      P('M39 70q11 30 11 30t11-30z', Y, { t }), P('M44 70q6 17 6 17t6-17z', O, { t, o: false }),
      P('M32 44L14 68l20-5z', p.pop, { t }), P('M68 44l18 24-20-5z', p.pop, { t }),
      P('M50 2c17 13 23 34 18 60H32C27 36 33 15 50 2z', W, { t }), P('M38.5 19c3-7 7-12 11.5-17 4.5 5 8.5 10 11.5 17z', p.pop, { t, o: false }),
      C(50, 37, 9, '#6cc6ff', { t, o: false, s: p.pop, sw: 4 }), R(37, 62, 26, 9, 3.5, p.pop, { t }),
    ];
  },
  smiley: (p) => [C(50, 50, 42, Y), C(34, 42, 4.6, p.ink, { o: false }), C(66, 42, 4.6, p.ink, { o: false }), L('M29 56q21 23 42 0', p.ink, 5, { o: false }), C(22, 56, 6, K, { o: false, op: 0.5 }), C(78, 56, 6, K, { o: false, op: 0.5 })],
  hearts: (p) => [P(heartPath(40, 54, 32), K), L('M19 44q2-12 13-13', W, 4.5, { o: false, op: 0.7 }), P(heartPath(72, 34, 19), Y), P(sparklePath(84, 76, 7), W, { o: false })],
  planet: (p) => [
    E(50, 52, 46, 13, 'none', { s: Y, sw: 6.5, t: 'rotate(-18 50 52)' }), C(50, 52, 27, p.pop),
    L('M27 44q23-9 44 0M25 58q25 9 50-2', W, 3.6, { o: false, op: 0.4 }),
    L('M6.25 66.2A46 13 -18 0 0 93.75 37.8', Y, 6.5, { o: false }),
    P(sparklePath(84, 14, 8), Y, { o: false }), P(sparklePath(14, 22, 5.5), W, { o: false }), P(sparklePath(80, 86, 5), W, { o: false }),
  ],
  tasbih: (p) => {
    const beads = Array.from({ length: 14 }, (_, i) => {
      const a = ((i * 360) / 14 - 90) * (Math.PI / 180);
      return C(f(50 + 31 * Math.cos(a)), f(42 + 31 * Math.sin(a)), 6.8, i % 2 ? W : Y);
    });
    return [L('M50 11a31 31 0 1 0 .1 0', W, 2.5, { op: 0.8 }), ...beads, C(50, 79, 6, p.pop), P('M44 84h12l4 14H40z', p.pop), L('M46 88v8M50 88v8M54 88v8', W, 1.6, { o: false, op: 0.7 }), P(sparklePath(50, 42, 10), W, { o: false, op: 0.9 })];
  },
  mug: (p) => [
    L('M35 25q-7-8 0-15M50 23q-7-9 0-17M65 25q-7-8 0-15', W, 5),
    L('M70 48h7a11 11 0 0 1 0 22h-7', W, 8), P('M20 36h52v38q0 14-14 14H34q-14 0-14-14z', W),
    R(20, 50, 52, 13, 0, p.pop, { o: false }), P(heartPath(46, 56.5, 5), W, { o: false }),
  ],
  lantern: (p) => [
    C(50, 10, 6.5, 'none', { s: Y2, sw: 4.5 }), P('M32 28l18-12 18 12z', Y2), P('M30 28h40l6 46H24z', Y),
    P('M37 35h26l4 33H33z', CREAM, { o: false }), P('M50 42c7 9 9 13 9 17a9 9 0 0 1-18 0c0-4 2-8 9-17z', O, { o: false }), P('M50 52c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z', Y, { o: false }),
    R(25, 74, 50, 10, 4, Y2), R(34, 84, 32, 8, 3.5, Y2),
  ],
  bolt: (p) => [C(50, 50, 42, p.pop), C(50, 50, 34, W, { o: false, op: 0.16 }), P('M57 10L25 57h21l-6 33 36-49H54z', Y, { o: false, s: W, sw: 3.5 })],
  gift: (p) => [
    P('M50 32C39 12 20 15 24 28c2 7 15 7 26 4zM50 32c11-20 30-17 26-4-2 7-15 7-26 4z', Y),
    R(17, 46, 66, 44, 7, W), R(11, 31, 78, 19, 7, p.pop), R(43, 31, 14, 59, 0, Y, { o: false }), L('M17 60h66', LB, 2.5, { o: false, op: 0.01 }),
  ],
  weather: (p) => [
    L('M68 6v8M92 32h-8M86 14l-6 6M47 12l6 7', Y, 5.5), C(66, 34, 20, Y),
    P('M24 72a17 17 0 0 1 3-33 23 23 0 0 1 44 3 15 15 0 0 1 5 30z', W),
    P('M32 79c-4 6-5.5 9-5.5 11a5.5 5.5 0 0 0 11 0c0-2-1.5-5-5.5-11z', '#55b8ff'), P('M50 79c-4 6-5.5 9-5.5 11a5.5 5.5 0 0 0 11 0c0-2-1.5-5-5.5-11z', '#55b8ff'), P('M68 79c-4 6-5.5 9-5.5 11a5.5 5.5 0 0 0 11 0c0-2-1.5-5-5.5-11z', '#55b8ff'),
  ],
  crown: (p) => [
    P('M13 78L8 30l23 19L50 15l19 34 23-19-5 48z', Y), R(12, 72, 76, 13, 5, Y2),
    C(8, 28, 5.5, Y2), C(50, 13, 5.5, Y2), C(92, 28, 5.5, Y2),
    C(50, 57, 5.5, K, { o: false }), C(30, 61, 3.8, B, { o: false }), C(70, 61, 3.8, B, { o: false }), L('M22 78.500h56', W, 2.4, { o: false, op: 0.6 }),
  ],
  balloon: (p) => [
    L('M41 74l3 12M59 74l-3 12', W, 2.8), R(40, 84, 20, 13, 4, Y2),
    P('M50 4a33 33 0 0 1 33 33c0 18-18 30-25 39H42C35 67 17 55 17 37A33 33 0 0 1 50 4z', p.pop),
    P('M50 4c-10 9-14 21-14 33s6 28 10 39h8c4-11 10-27 10-39S60 13 50 4z', W, { o: false }), P('M50 4c-3 9-4 21-4 33s2 28 3 39h2c1-11 3-27 3-39S53 13 50 4z', Y, { o: false }),
  ],
  heart: (p) => [P(heartPath(50, 52, 42), Y), L('M19 40q2-16 17-18', W, 5.5, { o: false, op: 0.75 }), P(sparklePath(86, 16, 9), W, { o: false }), P(sparklePath(12, 80, 6.5), W, { o: false }), P(sparklePath(84, 82, 5), W, { o: false })],
  mountain: (p) => [
    L('M40 30V7', W, 4), P('M40 7l24 8-24 8z', K),
    P('M3 90L40 30l20 32 10-14 27 42z', W), P('M40 30l11 18-6 5-5-6-6 6-5-5z', LB, { o: false }), P('M70 48l9 14-5 3-4-4-4 3-3-5z', LB, { o: false }),
    P(sparklePath(84, 26, 7), Y, { o: false }),
  ],
  comet: (p) => [
    L('M8 90L42 56M8 64l22-22M36 92l18-18', W, 5.5, { op: 0.85 }),
    P(starPath(62, 38, 34, 16), Y), ...face(62, 37, 0.78, p.ink),
  ],
  calendar: (p) => [
    R(13, 18, 74, 72, 11, W), P('M13 42V29a11 11 0 0 1 11-11h52a11 11 0 0 1 11 11v13z', p.pop, { o: false }),
    L('M32 9v15M68 9v15', Y2, 7), T(p.n, 50, 79, 34, p.ink), P(starPath(50, 30.5, 5.5, 2.4), W, { o: false }),
  ],
  river: () => [
    L('M9 30q10.2-12 20.5 0t20.5 0 20.5 0 20.5 0', W, 8.5), L('M9 52q10.2-12 20.5 0t20.5 0 20.5 0 20.5 0', '#6cc6ff', 8.5), L('M9 74q10.2-12 20.5 0t20.5 0 20.5 0 20.5 0', W, 8.5),
    P(sparklePath(86, 10, 7), Y, { o: false }), P(sparklePath(13, 92, 5.5), Y, { o: false }),
  ],
  ameen: (p) => [
    P('M10 22q0-12 12-12h56q12 0 12 12v32q0 12-12 12H50L30 86V66h-8q-12 0-12-12z', W),
    T('Ameen!', 50, 45.5, 17.5, p.ink), P(sparklePath(74, 80, 9), Y), P(sparklePath(16, 84, 6), Y, { o: false }),
  ],
  grand: (p) => [
    L('M24 30H9v6a17 17 0 0 0 17 17M76 30h15v6a17 17 0 0 1-17 17', Y2, 7.5),
    R(44, 66, 12, 12, 0, Y2), R(24, 78, 52, 16, 7, Y2), P('M22 18h56v30a28 28 0 0 1-56 0z', Y),
    T('40', 50, 54, 28, p.ink), P(starPath(50, 9, 11, 5), W, { s: Y2, sw: 2 }), R(33, 82.5, 34, 7, 3.5, W, { o: false, op: 0.6 }),
    P(sparklePath(10, 12, 8), Y, { o: false }), P(sparklePath(90, 12, 8), Y, { o: false }), P(sparklePath(6, 72, 5), W, { o: false }), P(sparklePath(94, 72, 5), W, { o: false }),
  ],
};

// A small generator that always gives the same numbers for the same card, so a card never changes between runs.
function seeded(seed) {
  let x = (seed * 2654435761) % 4294967296;
  return () => ((x = (x * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

/** The row of little mosques at the foot of the sky. */
function skyline(sky, flip) {
  const dome = (x, r, base) => `M${f(x - r)} ${base}a${r} ${r} 0 0 1 ${r * 2} 0z`;
  const tower = (x, top) => `<rect x="${f(x - 1.1)}" y="${top + 1.8}" width="2.2" height="${68.5 - top - 1.8}" rx=".4"/><path d="M${f(x - 1.5)} ${top + 2}L${x} ${top}l1.5 2z"/>`;
  const g = `
    <path d="M2.5 68.500v-4.200q7-3.4 14-1.200t13 .6q8-3.2 16-.8t15.5-1.600v7.200z" fill="${W}" opacity=".3"/>
    <g fill="${W}">
      <path d="${dome(31.5, 5, 65)}"/><rect x="25.3" y="64.8" width="12.4" height="3.7"/><rect x="31.15" y="58.7" width=".7" height="1.7" rx=".3"/>
      ${tower(22.3, 59.6)}${tower(40.7, 59.6)}
      <path d="${dome(11.5, 3, 66.3)}"/><rect x="7.5" y="66.2" width="8" height="2.3"/>
      <path d="${dome(51.5, 3.4, 66)}"/><rect x="47.1" y="65.9" width="8.8" height="2.6"/>${tower(58.3, 62.4)}
    </g>
    <path d="M29.9 68.500v-2a1.6 1.6 0 0 1 3.2 0v2z" fill="${sky.c}"/>
    <path d="M10.7 68.500v-1a.8 .8 0 0 1 1.6 0v1zM50.7 68.500v-1a.8 .8 0 0 1 1.6 0v1z" fill="${sky.c}"/>`;
  return flip ? `<g transform="translate(63 0) scale(-1 1)">${g}</g>` : g;
}

/** One card, 63 by 88 millimetres, as an SVG picture. */
function card(c) {
  const n = c.n;
  const grand = n === DAYS;
  const special = !!c.tag;
  const sky = grand ? GRAND : SKIES[(n - 1) % SKIES.length];
  const id = `d${n}`;
  const rnd = seeded(n);
  const cx = 31.5, cy = 28.8;

  // Sparkles and dots scattered where there is nothing else.
  const free = (x, y) => Math.hypot(x - cx, y - cy) > 16.5 && Math.hypot(x - 51.2, y - 11) > 9 && !(y < 15.5 && x < 43) && !(y > 43.5 && y < 59.5) && y < 61;
  let stars = '';
  for (let made = 0, tries = 0; made < 12 && tries < 400; tries++) {
    const x = 5.5 + rnd() * 52, y = 5.5 + rnd() * 55;
    if (!free(x, y)) continue;
    stars += made < 7 ? `<path d="${sparklePath(x, y, 0.7 + rnd() * 0.9)}" opacity="${f(0.65 + rnd() * 0.35)}"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.22 + rnd() * 0.22)}" opacity=".8"/>`;
    made++;
  }
  let confetti = '';
  if (grand) {
    for (let i = 0; i < 46; i++) {
      const x = 4 + rnd() * 55, y = 4 + rnd() * 56, col = [Y, W, '#ff9fd0', '#8fc4ff'][Math.floor(rnd() * 4)];
      if (!free(x, y)) continue;
      confetti += rnd() > 0.5 ? `<rect x="${f(x)}" y="${f(y)}" width="1.3" height=".55" rx=".2" fill="${col}" transform="rotate(${Math.round(rnd() * 180)} ${f(x)} ${f(y)})"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r=".42" fill="${col}"/>`;
    }
  }
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180, w = (6.5 * Math.PI) / 180, r = 20.5;
    return `<path d="M${cx} ${cy}L${f(cx + r * Math.cos(a - w))} ${f(cy + r * Math.sin(a - w))}L${f(cx + r * Math.cos(a + w))} ${f(cy + r * Math.sin(a + w))}z"/>`;
  }).join('');
  const dots = Array.from({ length: DAYS }, (_, i) => {
    const x = f(6.7 + (i * 49.6) / (DAYS - 1));
    return i + 1 === n ? `<circle cx="${x}" cy="79.6" r=".78" fill="${sky.dot}"/><circle cx="${x}" cy="79.6" r="1.15" fill="none" stroke="${sky.dot}" stroke-width=".22"/>`
      : `<circle cx="${x}" cy="79.6" r=".46" fill="${i + 1 < n ? sky.dot : '#dde3f6'}"/>`;
  }).join('');
  const badge = special
    ? `<path d="${starPath(51.2, 11, 7.6, 6.3, 14)}" fill="url(#gold${id})"/><circle cx="51.2" cy="11" r="5.5" fill="${W}"/>`
    : `<circle cx="51.2" cy="11" r="6.5" fill="${W}"/><circle cx="51.2" cy="11" r="5.7" fill="none" stroke="${sky.b}" stroke-width=".25" opacity=".55"/>`;
  const art = ART[c.art]({ ...sky, n });

  return `<svg class="card" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 63 88" width="63mm" height="88mm" font-family="Fredoka" data-n="${n}">
  <defs>
    <linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky.a}"/><stop offset=".56" stop-color="${sky.b}"/><stop offset=".86" stop-color="${sky.c}"/></linearGradient>
    <linearGradient id="gold${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a6"/><stop offset=".5" stop-color="${Y}"/><stop offset="1" stop-color="${Y2}"/></linearGradient>
    <clipPath id="clip${id}"><rect x="2.5" y="2.5" width="58" height="83" rx="3.4"/></clipPath>
  </defs>
  <rect width="63" height="88" fill="${W}"/>
  <g clip-path="url(#clip${id})">
    <rect x="2.5" y="2.5" width="58" height="83" fill="url(#sky${id})"/>
    <g fill="${W}"><circle cx="${f(8 + rnd() * 10)}" cy="${f(40 + rnd() * 12)}" r="9" opacity=".06"/><circle cx="${f(48 + rnd() * 8)}" cy="${f(30 + rnd() * 14)}" r="7" opacity=".07"/><circle cx="${f(14 + rnd() * 30)}" cy="4" r="11" opacity=".05"/></g>
    ${special ? `<g fill="${W}" opacity=".085"><path d="M30 2.500h9L13 68.500H4z"/><path d="M45 2.500h3.500L22.5 68.500H19z"/></g>` : ''}
    <g fill="${W}" opacity=".075">${rays}</g>
    <circle cx="${cx}" cy="${cy}" r="16" fill="${W}" opacity=".13"/><circle cx="${cx}" cy="${cy}" r="12.6" fill="${W}" opacity=".13"/>
    <g fill="${grand ? Y : W}">${stars}</g>${confetti}
    ${skyline(sky, n % 2 === 0)}
    <rect x="2.5" y="68.5" width="58" height="17" fill="${W}"/>
  </g>
  ${special ? `<rect x="2.95" y="2.95" width="57.1" height="82.1" rx="3" fill="none" stroke="url(#gold${id})" stroke-width=".9"/>` : `<rect x="3.3" y="3.3" width="56.4" height="81.4" rx="2.7" fill="none" stroke="${W}" stroke-width=".22" opacity=".4"/>`}

  <text class="fit" data-max="37" x="6.4" y="9.7" font-size="2.65" font-weight="600" letter-spacing=".2" fill="${W}">${esc(mosque.toUpperCase())}</text>
  ${special
    ? `<g class="tag"><rect x="6.3" y="11.5" width="20" height="3.7" rx="1.85" fill="url(#gold${id})"/><path d="${starPath(8.6, 13.35, 1.05, 0.48)}" fill="${sky.ink}"/><text x="10.3" y="14.33" font-size="1.95" font-weight="700" letter-spacing=".14" fill="${sky.ink}">${esc(c.tag.toUpperCase())}</text></g>`
    : `<text x="6.4" y="13.5" font-size="1.85" font-weight="500" letter-spacing=".24" fill="${W}" opacity=".9">40 DAYS OF FAJR</text>`}

  ${badge}
  <text x="51.2" y="8.25" font-size="1.7" font-weight="700" letter-spacing=".22" text-anchor="middle" fill="${sky.ink}" opacity=".8">DAY</text>
  <text x="51.2" y="14.35" font-size="${n > 9 ? 5.5 : 6}" font-weight="700" text-anchor="middle" fill="${sky.ink}">${n}</text>

  <ellipse cx="${cx}" cy="43" rx="8" ry="1.15" fill="${sky.ink}" opacity=".16"/>
  <g transform="translate(${cx - 13.8} ${cy - 13.8}) scale(.276)">${draw(art)}</g>

  <text class="fit" data-max="50" x="31.5" y="51.15" font-size="6.3" font-weight="700" text-anchor="middle" fill="${sky.ink}" opacity=".3">${esc(c.title)}</text>
  <text class="fit" data-max="50" x="31.5" y="50.7" font-size="6.3" font-weight="700" text-anchor="middle" fill="${grand ? Y : W}">${esc(c.title)}</text>
  <g class="pill"><rect x="10" y="53.1" width="43" height="5.1" rx="2.55" fill="${W}"/><text class="fit" data-max="46" x="31.5" y="56.58" font-size="2.65" font-weight="600" text-anchor="middle" fill="${sky.ink}">${esc(c.line)}</text></g>

  <g fill="${sky.ink}" font-weight="600" font-size="2.05">
    <text x="6.5" y="74.9">Name</text><text x="39.7" y="74.9">Date</text>
  </g>
  <g stroke="${sky.b}" stroke-width=".28" stroke-linecap="round"><path d="M13 75.300H37.300M45.3 75.300H56.5"/></g>
  ${dots}
  <text x="31.5" y="83.55" font-size="1.65" font-weight="600" letter-spacing=".26" text-anchor="middle" fill="${sky.ink}" opacity=".85">RIJAL AL-FAJR</text>
</svg>`;
}

/** Turns a line of lesson text into HTML: *stars* become bold, and the ﷺ sign gets the Arabic font. */
const rich = (t) => esc(t).replace(/\*(.+?)\*/g, '<b>$1</b>').replace(/ﷺ/g, '<span class="saw">ﷺ</span>');
const paras = (t) => t.split('\n').map((l) => `<p>${rich(l)}</p>`).join('');
const lines = (t) => t.split('\n').map(rich).join('<br>');
const BOOK = '<svg viewBox="0 0 10 8" width="2.6mm" height="2.08mm"><path d="M.6 1.3C2.2.6 3.8.7 5 1.6 6.2.7 7.8.6 9.4 1.3v5.4C7.8 6 6.2 6.1 5 7 3.8 6.1 2.2 6 .6 6.7z" fill="none" stroke="currentColor" stroke-width=".9" stroke-linejoin="round"/><path d="M5 1.6V7" stroke="currentColor" stroke-width=".9"/></svg>';

/**
 * The back of a day's card: 63 by 88 millimetres, the same size as the front.
 * `size` holds the type sizes that were measured to fit, see measure().
 */
function back(n, size = {}) {
  const { lesson, c, kind, li, part } = lessonOf(n);
  const k = KINDS[kind];
  const fin = kind === 'finale';
  const rnd = seeded(n + 97);
  const twinkles = Array.from({ length: 6 }, (_, i) => `<path d="${sparklePath(f(30 + rnd() * 26), f(1.8 + rnd() * 15.5), f(0.5 + rnd() * 0.75))}" opacity="${f(0.3 + rnd() * 0.35)}"/>`).join('');
  const arLen = c.ar ? c.ar.replace(/[ً-ْٰ]/g, '').length : 0;

  let body = '';
  if (c.text) body += paras(c.text);
  if (c.chips) body += `<div class="chips">${c.chips.map((x, i) => `<span><i>${i + 1}</i>${esc(x)}</span>`).join('')}</div>`;
  if (c.ar) {
    body += `${c.when ? `<span class="lab">${esc(c.when)}</span>` : ''}
      <div class="ar ${arLen > 28 ? 'long' : arLen < 9 ? 'big' : ''}" dir="rtl" lang="ar">${esc(c.ar)}</div>
      <p class="tr">${lines(c.tr)}</p><p class="mean">${lines(c.mean)}</p>${c.note ? `<p class="note">${rich(c.note)}</p>` : ''}`;
  }
  if (c.fact) body += paras(c.fact);
  if (c.ask) body += `<div class="bubble"><span class="lab">Ask a friend</span><p>${rich(c.ask)}</p></div>`;
  if (c.mission) body += `<div class="mission"><span class="lab">Your mission</span><p>${rich(c.mission)}</p></div>`;

  const vars = `--a:${k.a};--b:${k.b};--c:${k.c};--ink:${k.ink};--pop:${k.dot};--tint:${k.tint};--soft:${k.soft}`;
  const days = fin ? 'THE LAST DAY' : `LESSON ${li + 1} OF ${LESSONS.length}`;
  const dots = fin ? `<svg viewBox="0 0 10 10" width="2.6mm" height="2.6mm"><path d="${starPath(5, 5.2, 5, 2.2)}" fill="${Y2}"/></svg>`
    : `<i>${[0, 1, 2].map((i) => `<u${i <= part ? ' class="on"' : ''}></u>`).join('')}</i>`;
  return `<div class="back" data-n="${n}" style="${vars}"><div class="in">
    <div class="head">
      <svg class="deco" viewBox="0 0 58 19.6" preserveAspectRatio="none"><g fill="${W}"><circle cx="52" cy="2" r="9" opacity=".08"/><circle cx="6" cy="20" r="8" opacity=".07"/>${twinkles}</g></svg>
      <div class="meta"><span>${days}</span><span class="day">DAY ${n}</span></div>
      <div class="ttl"><svg class="ico" viewBox="-7 -7 114 114" font-family="Fredoka">${draw(ART[lesson.art]({ ink: k.ink, pop: k.pop, n }))}</svg><h2${size.ts ? ` style="font-size:${size.ts}mm"` : ''}>${esc(lesson.title)}</h2></div>
    </div>
    <div class="chip">${esc(k.label)}${dots}</div>
    <div class="body"${size.fs ? ` style="font-size:${size.fs}mm"` : ''}><div class="fill">${body}</div></div>
    <div class="foot">
      <div class="src">${BOOK}<span>${esc(c.src || lesson.src)}</span></div>
      <div class="care">Keep this card somewhere clean and safe.</div>
      <div class="brand"${size.bs ? ` style="font-size:${size.bs}mm"` : ''}>${esc(mosque.toUpperCase())}  ·  RIJAL AL-FAJR</div>
    </div>
  </div></div>`;
}

/** Every lesson and where it is from, on plain pages, for the imam and whoever teaches the children. */
function guide() {
  const box = (kind, day, inner) => `<div class="g-box" style="--ink:${KINDS[kind].ink};--tint:${KINDS[kind].tint};--soft:${KINDS[kind].soft}"><span class="g-lab">Day ${day} · ${esc(KINDS[kind].label)}</span>${inner}</div>`;
  const inner = (c, lesson) => `${c.text ? paras(c.text) : ''}${c.chips ? `<p>${c.chips.join(' · ')}</p>` : ''}${c.ar ? `${c.when ? `<p><em>${esc(c.when)}:</em></p>` : ''}<p class="g-ar" dir="rtl" lang="ar">${esc(c.ar)}</p><p><b>${rich(c.tr.replace(/\n/g, ' '))}</b></p><p>${rich(c.mean.replace(/\n/g, ' '))}</p>${c.note ? `<p>${rich(c.note)}</p>` : ''}` : ''}${c.fact ? paras(c.fact) : ''}${c.ask ? `<p><em>Ask a friend:</em> ${rich(c.ask)}</p>` : ''}${c.mission ? `<p><em>Your mission:</em> ${rich(c.mission)}</p>` : ''}<p class="g-src">${esc(c.src || lesson.src)}</p>`;
  const rows = LESSONS.map((lesson, li) => {
    const d = li * 3 + 1;
    return `<section class="g-row"><div class="g-head"><b>${li + 1}</b><h3>${esc(lesson.title)}</h3><span>Days ${d} to ${d + 2}</span></div>
      <div class="g-cards">${lesson.cards.map((c, i) => box(lessonOf(d + i).kind, d + i, inner(c, lesson))).join('')}</div></section>`;
  }).join('');
  return `<div class="guide">
    <h1>40 Days of Fajr: what the cards teach</h1>
    <p class="g-sub">${esc(mosque)} · Rijal al-Fajr · for the imam, teachers and parents</p>
    <div class="g-how">
      <p>The back of every card carries a small lesson. There are <b>thirteen lessons of three days each</b>, and a last word on day 40. Staying on one idea for three mornings gives it time to settle: the child hears it, then learns it, then talks about it.</p>
      <ol>
        <li><b>Day one, the blue card: Did you know?</b> Read it aloud together after Fajr.</li>
        <li><b>Day two, the pink card: Learn it or say it.</b> Say it together a few times. Who can say it by heart?</li>
        <li><b>Day three, the purple card: Talk about it.</b> The children ask each other the question in pairs, one or two tell the group, and everyone takes the mission home.</li>
      </ol>
      <p>Everything is taken from the Quran, Sahih al-Bukhari and Sahih Muslim, and each card prints its source (hadith numbers follow sunnah.com). The wording has been made simple for young children, so <b>please read it through before printing</b> and change anything you would say differently.</p>
    </div>
    ${rows}
    <section class="g-row"><div class="g-head"><b>★</b><h3>${esc(FINALE.title)}</h3><span>Day 40</span></div>
      <div class="g-cards one">${box('finale', DAYS, inner(FINALE, FINALE))}</div></section>
  </div>`;
}

/** An A4 chart with a circle for each day, for a child to colour in. */
function chart() {
  const cells = CARDS.map((c) => {
    const col = (c.n - 1) % 8, row = Math.floor((c.n - 1) / 8);
    const x = 24.5 + col * 23, y = 86 + row * 39;
    const pink = (col + row) % 2 === 1, ring = pink ? '#ff5fa8' : '#3f7bff', ink = pink ? '#b3156a' : '#1b3fae';
    const top = c.tag
      ? `<path d="${starPath(x, y, 10.6, 9.1, 16)}" fill="#fff6cf" stroke="${Y2}" stroke-width=".6" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="7.6" fill="${W}" stroke="${Y2}" stroke-width=".35" stroke-dasharray="1 1"/>`
      : `<circle cx="${x}" cy="${y}" r="9.4" fill="${W}" stroke="${ring}" stroke-width=".6" stroke-dasharray="1.5 1.3" stroke-linecap="round"/>`;
    return `${top}<text x="${x}" y="${y + 3.3}" font-size="9" font-weight="700" text-anchor="middle" fill="${ink}" opacity=".32">${c.n}</text>
      <text class="fit" data-max="21.5" x="${x}" y="${y + 15.2}" font-size="2.7" font-weight="600" text-anchor="middle" fill="${ink}">${esc(c.title)}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="210mm" height="297mm" font-family="Fredoka">
  <defs><linearGradient id="charttop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c3bc9"/><stop offset=".55" stop-color="#5f7bff"/><stop offset="1" stop-color="#ff5fa8"/></linearGradient>
  <clipPath id="chartclip"><rect x="10" y="10" width="190" height="52" rx="8"/></clipPath></defs>
  <rect width="210" height="297" fill="${W}"/>
  <rect x="10" y="10" width="190" height="52" rx="8" fill="url(#charttop)"/>
  <g clip-path="url(#chartclip)" fill="${W}"><circle cx="182" cy="14" r="26" opacity=".1"/><circle cx="24" cy="66" r="20" opacity=".08"/>
    ${[[178, 22, 2.8], [190, 40, 2], [171, 37, 1.5], [186, 54, 1.4], [193, 17, 1.3]].map(([x, y, s]) => `<path d="${sparklePath(x, y, s)}" opacity=".9"/>`).join('')}</g>
  <text x="20" y="32.5" font-size="15.5" font-weight="700" fill="${W}">My 40 Days of Fajr</text>
  <text x="20.3" y="42.5" font-size="5" font-weight="600" letter-spacing=".5" fill="${W}">${esc(mosque.toUpperCase())}</text>
  <text x="20.3" y="53" font-size="4.3" font-weight="500" fill="${W}" opacity=".95">Colour in a circle every time you collect a card. Can you collect all 40?</text>
  ${cells}
  <text x="20" y="279" font-size="5" font-weight="600" fill="#1b3fae">My name</text><path d="M43 279.600H120" stroke="#5f7bff" stroke-width=".4" stroke-linecap="round"/>
  <text x="128" y="279" font-size="5" font-weight="600" fill="#b3156a">I started on</text><path d="M158 279.600H190" stroke="#ff5fa8" stroke-width=".4" stroke-linecap="round"/>
  <text x="105" y="289.5" font-size="2.9" font-weight="600" letter-spacing=".5" text-anchor="middle" fill="#1b3fae" opacity=".8">RIJAL AL-FAJR</text>
</svg>`;
}

// ---------- pages ----------
const css = `
@font-face { font-family: Fredoka; src: url(data:font/woff2;base64,${font}) format('woff2'); font-weight: 300 700; }
@page { size: 210mm 297mm; margin: 0; }
* { box-sizing: border-box; margin: 0; }
html, body { background: #fff; font-family: Fredoka, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
svg { display: block; }
.sheet { position: relative; width: 210mm; height: 297mm; overflow: hidden; break-after: page; }
.sheet .grid { position: absolute; left: 10.500mm; top: 16.500mm; display: grid; grid-template-columns: repeat(3, 63mm); grid-auto-rows: 88mm; }
.sheet .marks { position: absolute; inset: 0; width: 210mm; height: 297mm; }
.sheet .tip { position: absolute; top: 6mm; left: 0; right: 0; text-align: center; font-size: 7.500pt; font-weight: 500; color: #5d6692; }
.sheet .grid > .gap { width: 63mm; height: 88mm; }
@font-face { font-family: Naskh; src: url(data:font/woff2;base64,${naskh}) format('woff2'); font-weight: 400 700; }
.back { position: relative; width: 63mm; height: 88mm; background: #fff; overflow: hidden; color: #1d2760; text-align: center; }
.back .in { position: absolute; left: 2.5mm; top: 2.5mm; width: 58mm; height: 83mm; border-radius: 3.4mm; overflow: hidden; background: var(--tint); display: flex; flex-direction: column; }
.back .head { position: relative; flex: none; height: 19.6mm; padding: 2.6mm 3.2mm 0; color: #fff; text-align: left; background: linear-gradient(112deg, var(--a), var(--b) 58%, var(--c)); }
.back .deco { position: absolute; left: 0; top: 0; width: 58mm; height: 19.6mm; }
.back .meta { position: relative; display: flex; justify-content: space-between; align-items: center; height: 4.3mm; font-size: 1.95mm; font-weight: 600; letter-spacing: .24mm; }
.back .day { height: 4.3mm; line-height: 4.3mm; padding: 0 2.1mm; border-radius: 2.15mm; background: #fff; color: var(--ink); font-size: 2.3mm; font-weight: 700; letter-spacing: .14mm; }
.back .ttl { position: relative; display: flex; align-items: center; gap: 1.5mm; height: 9.4mm; margin-top: .5mm; }
.back .ico { flex: none; width: 9.4mm; height: 9.4mm; }
.back h2 { flex: 1; min-width: 0; white-space: nowrap; font-size: 4.9mm; font-weight: 700; line-height: 1.1; }
.back .chip { position: relative; flex: none; align-self: center; display: flex; align-items: center; gap: 1.5mm; height: 5.6mm; margin-top: -2.8mm; padding: 0 2.8mm; border-radius: 2.8mm; background: #fff; border: .3mm solid var(--soft); color: var(--ink); font-size: 2.4mm; font-weight: 700; letter-spacing: .2mm; text-transform: uppercase; }
.back .chip i { display: flex; gap: .7mm; }
.back .chip u { width: 1.35mm; height: 1.35mm; border-radius: 50%; background: var(--soft); }
.back .chip u.on { background: var(--pop); }
.back .body { flex: 1; min-height: 0; margin: 1.7mm 3.3mm 1.3mm; display: flex; align-items: center; overflow: hidden; font-size: 4.3mm; }
.back .fill { width: 100%; }
.back .fill > * + * { margin-top: .5em; }
.back p { line-height: 1.23; font-weight: 500; text-wrap: balance; }
.back b { font-weight: 700; color: var(--ink); }
.back .saw { font-family: Naskh; font-weight: 500; font-size: 1.1em; line-height: 0; }
.back .lab { display: block; font-size: .62em; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; color: var(--pop); }
.back .ar { margin-top: .22em; padding: .12em .45em .3em; border-radius: 2.4mm; background: #fff; border: .3mm solid var(--soft); color: var(--ink); font-family: Naskh; font-size: 1.75em; font-weight: 600; line-height: 1.7; }
.back .ar.long { font-size: 1.36em; }
.back .ar.big { font-size: 2.9em; line-height: 1.45; }
.back .tr { font-weight: 700; color: var(--ink); }
.back .mean { margin-top: .32em; }
.back .note { font-size: .84em; font-weight: 600; color: var(--pop); }
.back .chips { display: flex; flex-wrap: wrap; justify-content: center; gap: .32em; }
.back .chips span { display: flex; align-items: center; gap: .28em; padding: .2em .55em .2em .22em; border-radius: 1em; background: #fff; border: .3mm solid var(--soft); font-size: .86em; font-weight: 600; color: var(--ink); }
.back .chips i { width: 1.35em; height: 1.35em; line-height: 1.35em; border-radius: 50%; background: var(--pop); color: #fff; font-style: normal; font-size: .82em; font-weight: 700; }
.back .bubble, .back .mission { position: relative; padding: .42em .6em .52em; border-radius: 2.6mm; text-align: left; }
.back .bubble { background: #fff; border: .35mm solid var(--soft); }
.back .bubble::after { content: ''; position: absolute; left: 5.2mm; bottom: -1.28mm; width: 2.1mm; height: 2.1mm; background: #fff; border-right: .35mm solid var(--soft); border-bottom: .35mm solid var(--soft); transform: rotate(45deg); }
.back .bubble p { margin-top: .2em; font-weight: 600; text-wrap: pretty; }
.back .bubble:last-child { margin-bottom: 1.5mm; }
.back .mission { margin-top: .8em; background: #fff1b8; }
.back .mission .lab { color: #a86100; }
.back .mission p { margin-top: .2em; text-wrap: pretty; }
.back .foot { flex: none; padding: 0 2.6mm 2.3mm; }
.back .src { display: inline-flex; align-items: center; gap: 1.1mm; height: 4.2mm; padding: 0 2.1mm; border-radius: 2.1mm; background: #fff; border: .25mm solid var(--soft); color: var(--ink); font-size: 1.95mm; font-weight: 600; white-space: nowrap; }
.back .care { margin-top: .9mm; font-size: 1.55mm; font-weight: 500; color: #5d6692; }
.back .brand { margin-top: .45mm; font-size: 1.55mm; font-weight: 600; letter-spacing: .24mm; color: var(--ink); opacity: .85; white-space: pre; }
.guide { color: #1d2760; font-size: 8.1pt; line-height: 1.32; }
.guide h1 { font-size: 19pt; font-weight: 700; color: #1a2f9c; }
.guide .g-sub { margin-top: 1mm; font-size: 9pt; font-weight: 600; color: #a80f57; }
.guide .g-how { margin: 4mm 0 5mm; padding: 3.5mm 4.5mm; border-radius: 3mm; background: #f3f6ff; font-size: 8.6pt; }
.guide .g-how ol { margin: 1.6mm 0 1.6mm 5mm; }
.guide .g-how li { margin-top: .6mm; }
.guide .g-row { break-inside: avoid; margin-top: 3.4mm; }
.guide .g-head { display: flex; align-items: center; gap: 2mm; }
.guide .g-head b { width: 6mm; height: 6mm; line-height: 6mm; border-radius: 50%; background: #1a2f9c; color: #fff; text-align: center; font-size: 9pt; }
.guide .g-head h3 { font-size: 11.5pt; font-weight: 700; color: #1a2f9c; }
.guide .g-head span { font-size: 8pt; font-weight: 600; color: #5d6692; }
.guide .g-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; margin-top: 1.4mm; }
.guide .g-cards.one { grid-template-columns: 1fr; }
.guide .g-box { padding: 2mm 2.6mm 2.2mm; border-radius: 2.4mm; background: var(--tint); border: .25mm solid var(--soft); }
.guide .g-box p + p { margin-top: .8mm; }
.guide .g-box b { color: var(--ink); }
.guide .g-lab { display: block; margin-bottom: .9mm; font-size: 6.6pt; font-weight: 700; letter-spacing: .25mm; text-transform: uppercase; color: var(--ink); }
.guide .g-ar { font-family: Naskh; font-size: 13pt; font-weight: 600; line-height: 1.6; color: var(--ink); }
.guide .g-src { font-size: 7pt; font-weight: 600; color: #5d6692; }
.guide .saw { font-family: Naskh; font-size: 1.1em; line-height: 0; }
.guide em { font-style: normal; font-weight: 600; color: var(--ink); }
`;
/** Short lines in the margin to cut by, and a faint line between the cards. */
function marks() {
  let d = '', hair = '';
  for (let k = 0; k <= 3; k++) {
    const x = 10.5 + k * 63, y = 16.5 + k * 88;
    d += `M${x} 10.500v4.500M${x} 282v4.500M4.5 ${y}h4.500M201 ${y}h4.5`;
    if (k > 0 && k < 3) hair += `M${x} 16.500v264M10.5 ${y}h189`;
  }
  return `<svg class="marks" viewBox="0 0 210 297"><path d="${hair}" stroke="#d9ddec" stroke-width=".1" fill="none"/><path d="${d}" stroke="#5d6692" stroke-width=".18" fill="none"/></svg>`;
}
const sheet = (cards, tip) => `<div class="sheet"><div class="tip">${esc(tip)}</div><div class="grid">${cards.join('')}</div>${marks()}</div>`;
const doc = (body) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`;
const HOW = 'print at 100% (no “fit to page”) on thick white card, then cut along the marks';
const FLIP = 'print on the other side of that sheet, turning the paper over on its long edge';
/** A page of backs for a page of fronts. The rows are turned around, so each back lands behind its own front. */
const backSheet = (days, sizes, tip) => {
  const cells = [];
  for (let i = 0; i < days.length; i += 3) {
    const row = days.slice(i, i + 3).map((n) => back(n, sizes[n]));
    while (row.length < 3) row.push('<div class="gap"></div>');
    cells.push(...row.reverse());
  }
  return sheet(cells, tip);
};

/** Shrinks any line that is too long for its space, and sizes the white pill and gold tag to their words. */
async function fit(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const t of document.querySelectorAll('text.fit')) {
      const max = +t.dataset.max, len = t.getComputedTextLength();
      if (len > max) t.setAttribute('font-size', (parseFloat(t.getAttribute('font-size')) * max / len).toFixed(3));
    }
    for (const g of document.querySelectorAll('g.pill')) {
      const w = g.querySelector('text').getComputedTextLength() + 6.4, r = g.querySelector('rect');
      r.setAttribute('x', 31.5 - w / 2);
      r.setAttribute('width', w);
    }
    for (const g of document.querySelectorAll('g.tag')) g.querySelector('rect').setAttribute('width', g.querySelector('text').getComputedTextLength() + 5.8);
  });
}

/**
 * Finds, for the back of each day, the largest type that fits: the lesson's name on one line,
 * the lesson itself in the space between the top band and the source, and the mosque's name at the foot.
 */
async function measure(browser) {
  const page = await browser.newPage();
  await page.setContent(doc(`<div style="display:flex;flex-wrap:wrap">${CARDS.map((c) => back(c.n)).join('')}</div>`), { waitUntil: 'load' });
  const sizes = await page.evaluate(async () => {
    await document.fonts.ready;
    const found = {};
    for (const b of document.querySelectorAll('.back')) {
      const shrink = (el, from, least, tooBig) => {
        let size = from;
        el.style.fontSize = `${size}mm`;
        while (tooBig() && size > least) el.style.fontSize = `${(size -= 0.04).toFixed(2)}mm`;
        return +size.toFixed(2);
      };
      const h = b.querySelector('h2'), body = b.querySelector('.body'), fill = b.querySelector('.fill'), brand = b.querySelector('.brand');
      found[b.dataset.n] = {
        ts: shrink(h, 4.9, 3, () => h.scrollWidth > h.clientWidth),
        fs: shrink(body, 4.3, 2.2, () => fill.offsetHeight > body.clientHeight),
        bs: shrink(brand, 1.55, 1, () => brand.scrollWidth > brand.clientWidth),
      };
    }
    return found;
  });
  await page.close();
  return sizes;
}

async function main() {
  const browser = await chromium.launch();
  const out = (name) => path.join(__dirname, name);
  const pdf = async (html, name) => {
    const page = await browser.newPage();
    await page.setContent(doc(html), { waitUntil: 'load' });
    await fit(page);
    await page.pdf({ path: out(name), width: '210mm', height: '297mm', printBackground: true, preferCSSPageSize: true });
    await page.close();
  };
  const sizes = await measure(browser);
  const days = CARDS.map((c) => c.n);

  // One of each card: a page of fronts, then the page of their backs.
  const all = CARDS.map(card);
  const setPages = [];
  for (let i = 0; i < all.length; i += 9) {
    const last = Math.min(i + 9, DAYS);
    setPages.push(sheet(all.slice(i, i + 9), `${mosque} · 40 Days of Fajr · cards ${i + 1} to ${last}, front · ${HOW}`));
    setPages.push(backSheet(days.slice(i, i + 9), sizes, `${mosque} · 40 Days of Fajr · cards ${i + 1} to ${last}, back · ${FLIP}`));
  }
  await pdf(setPages.join(''), `${slug}-40-days-full-set.pdf`);

  // For each day, nine of the same card and then nine of its back: print as many pairs of pages as there are children.
  await pdf(CARDS.map((c) => {
    const { lesson } = lessonOf(c.n);
    return sheet(Array.from({ length: 9 }, () => card(c)), `${mosque} · 40 Days of Fajr · Day ${c.n}: ${c.title}, front · ${HOW}`)
      + backSheet(Array(9).fill(c.n), sizes, `${mosque} · 40 Days of Fajr · Day ${c.n}, back: ${lesson.title} · ${FLIP}`);
  }).join(''), `${slug}-40-days-print-by-day.pdf`);

  await pdf(chart(), `${slug}-40-days-collector-chart.pdf`);
  await pdf(`<style>@page { margin: 13mm 12mm 12mm; }</style>${guide()}`, `${slug}-40-days-lesson-guide.pdf`);

  // Pictures: every front and back on its own, and all forty together.
  const allBacks = days.map((n) => back(n, sizes[n]));
  fs.rmSync(out('png'), { recursive: true, force: true });
  fs.mkdirSync(out('png'));
  const one = await browser.newPage({ deviceScaleFactor: 6.3 });
  await one.setContent(doc(`<div id="row" style="display:inline-flex;gap:4mm;padding:4mm;background:#fff">${all.join('')}${allBacks.join('')}</div>`), { waitUntil: 'load' });
  await fit(one);
  const fronts = one.locator('svg.card'), behind = one.locator('.back');
  for (let i = 0; i < DAYS; i++) {
    const name = `png/day-${String(i + 1).padStart(2, '0')}-${CARDS[i].title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    await fronts.nth(i).screenshot({ path: out(`${name}.png`) });
    await behind.nth(i).screenshot({ path: out(`${name}-back.png`) });
  }
  await one.close();

  const lessons = await browser.newPage({ deviceScaleFactor: 2 });
  await lessons.setContent(doc(`<div id="wall" style="display:inline-grid;grid-template-columns:repeat(6,63mm);gap:3mm;padding:5mm;background:#eef1fb">${allBacks.join('')}</div>`), { waitUntil: 'load' });
  await lessons.evaluate(() => document.fonts.ready);
  await lessons.locator('#wall').screenshot({ path: out(`${slug}-40-days-lessons-preview.png`) });
  await lessons.close();

  const wall = await browser.newPage({ deviceScaleFactor: 2 });
  await wall.setContent(doc(`<div id="wall" style="display:inline-grid;grid-template-columns:repeat(8,63mm);gap:3mm;padding:5mm;background:#eef1fb">${all.join('')}</div>`), { waitUntil: 'load' });
  await fit(wall);
  await wall.locator('#wall').screenshot({ path: out(`${slug}-40-days-preview.png`) });
  await browser.close();
  console.log(`made ${DAYS} cards for ${mosque}`);
}

// Run as a program, this makes the files. Required from another script, it lends out its parts.
if (require.main === module) main();
else module.exports = { mosque, DAYS, CARDS, LESSONS, FINALE, KINDS, SKIES, GRAND, ART, lessonOf, card, back, chart, guide, css, doc, sheet, backSheet, fit, measure, draw, seeded, starPath, heartPath, sparklePath, face, P, C, E, R, L, T };
