// Makes the "Heroes of Fajr" collector cards for a mosque: fifty days of Fajr, and one card for each day.
// There are two editions, Men and Women. The design, the pictures and the lessons are the same in both:
// what differs is the name printed on the cards and the sheets, and the words on one front (see WORDS below).
// The front is the card to collect. The back teaches: sixteen short lessons of three days each
// (did you know, learn it, talk about it), then a day to look back and a last word on day 50. See LESSONS below.
//   node marketing/cards/make.cjs "Virgin Mary Mosque"          both editions
//   node marketing/cards/make.cjs "Virgin Mary Mosque" women    only one
// It writes, into a folder for each edition (men/ and women/) next to this file:
//   <mosque>-50-days-<edition>-full-set.pdf        one of each card, front then back, to print one set on both sides
//   <mosque>-50-days-<edition>-print-by-day.pdf    for each day, a page of nine fronts and then a page of nine backs
//   <mosque>-50-days-<edition>-lesson-guide.pdf    every lesson and its source, with notes, for the imam and teachers
//   <mosque>-50-days-<edition>-collector-chart.pdf a chart for a child to colour in, a row for each week
//   <mosque>-50-days-<edition>-certificate.pdf     a certificate for the child who collects all fifty
//   <mosque>-50-days-<edition>-parent-letter.pdf   a page to send home on the first day
//   <mosque>-50-days-<edition>-poster.pdf          a poster for the noticeboard
//   <mosque>-50-days-<edition>-card-box.pdf        a box to cut out, fold and glue, to keep the fifty cards in
//   <mosque>-50-days-<edition>-proof-sheet.pdf     one sheet to print first: it checks the size, the two sides and the colours
//   <mosque>-50-days-<edition>-print-order.pdf     a page for the print shop: the card, the settings and how many of each
//   <mosque>-50-days-<edition>-planner.pdf         all fifty days on a page, for whoever hands out the cards
//   <mosque>-50-days-<edition>-preview.png         all fifty fronts at a glance
//   <mosque>-50-days-<edition>-lessons-preview.png all fifty backs at a glance
//   png/                                           each front and back as a picture, about 600 dots per inch
// Everything in the PDFs is drawn as shapes and type, not pictures, so it prints sharp at any size.
// It needs Playwright. pdf-lib is asked for too (npm install, in this folder), but the cards can be made without it: see byDay().
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
let pdfLib = null;
try { pdfLib = require('pdf-lib'); } catch { /* not installed: the browser writes the print-by-day file by itself */ }

const mosque = (require.main === module && process.argv[2]) || process.env.MOSQUE || 'Virgin Mary Mosque';
const slug = mosque.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// The fonts: one file for each weight, cut from the variable fonts with fontTools (varLib.instancer).
// A variable font is written into a PDF as drawings; these are embedded as real fonts, which print shops prefer.
const fontFaces = (family, stem) => [400, 500, 600, 700].map((w) => {
  const data = fs.readFileSync(path.join(__dirname, `fonts/${stem}-${w}.woff2`)).toString('base64');
  return `@font-face { font-family: ${family}; src: url(data:font/woff2;base64,${data}) format('woff2'); font-weight: ${w}; }`;
}).join('\n');
const DAYS = 50;
// The programme and its editions. To add or rename an edition, change it here: nothing else needs to know.
const PROGRAMME = 'Heroes of Fajr';
const EDITIONS = { men: 'Men', women: 'Women' };
let edition = EDITIONS[process.env.EDITION] ? process.env.EDITION : 'men';
/** The name printed on every card and sheet: the programme, and which edition this is. */
const programme = () => `${PROGRAMME} – ${EDITIONS[edition]}`;
/** The name of one of the files of the edition being made. */
const fileName = (what) => `${slug}-${DAYS}-days-${edition}-${what}`;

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

// ---------- the fifty cards ----------
// Each is [name, line under the name, picture] and, for a gold card, the words on its tag:
// the end of every week, every tenth day, halfway and the last day.
const CARDS = [
  ['First Dawn', 'My 50 days start today!', 'sunrise'],
  ['Early Riser', 'Up before the sun!', 'clock'],
  ['Fajr Star', 'Shining bright at Fajr!', 'star'],
  ['Dawn Hero', 'Heroes get up for Fajr!', 'shieldStar'],
  ['High Five', 'Five dawns done!', 'fiveStars'],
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
  ['Terrific Twenty', '20 dawns, masha’Allah!', 'crest', '20 days'],
  ['Rocket Riser', 'Three weeks and flying!', 'rocket', 'Week 3 done'],
  ['Smile Bringer', 'I brought my smile to Fajr!', 'smiley'],
  ['Better Together', 'Fajr is better with friends!', 'hearts'],
  ['Sky Explorer', 'Stars above, masjid ahead!', 'planet'],
  ['Halfway Hero', '25 done, 25 to go!', 'halfStar', 'Halfway!'],
  ['Dhikr Star', 'Remembering Allah at dawn!', 'tasbih'],
  ['Breakfast Buddy', 'Fajr first, then breakfast!', 'mug'],
  ['Four Week Legend', 'Four weeks of Fajr!', 'laurel', 'Week 4 done'],
  ['Light Bringer', 'Bringing light to the dawn!', 'lantern'],
  ['Thirty Strong', '30 dawns, masha’Allah!', 'dumbbell', '30 days'],
  ['Dawn Defender', 'Nothing stops my Fajr!', 'bolt'],
  ['Kindness Captain', 'A kind word for everyone!', 'gift'],
  ['Rain or Shine', 'Rain or shine, I come!', 'weather'],
  ['Golden Riser', 'Up with the adhan!', 'crown'],
  ['High Flyer', 'Five weeks, flying high!', 'balloon', 'Week 5 done'],
  ['Heart of Gold', 'Fajr makes my heart happy!', 'heart'],
  ['Fully Charged', 'Early to bed, full of power!', 'battery'],
  ['Morning Bloom', 'Growing a little every dawn!', 'flower'],
  ['Firm Anchor', 'Fajr holds my day steady!', 'anchor'],
  ['Fantastic Forty', '40 dawns, masha’Allah!', 'kite', '40 days'],
  ['Masjid Magnet', 'The masjid pulls me in!', 'magnet'],
  ['Smooth Sailor', 'Six weeks, sailing on!', 'sailboat', 'Week 6 done'],
  ['Rainbow Riser', 'Every dawn has its colours!', 'rainbow'],
  ['Qibla Finder', 'I know which way to face!', 'compass'],
  ['Day Opener', 'Fajr is the key to my day!', 'key'],
  ['Sweet Start', 'A sweet start to the day!', 'honey'],
  ['Almost There', 'Only 3 more to go!', 'mountain'],
  ['Salah Superstar', 'Strong in salah!', 'comet'],
  ['One More Dawn', 'Tomorrow is the big day!', 'calendar', 'Week 7 done'],
  ['Champion of Fajr', '50 days of Fajr. Masha’Allah!', 'grand', 'All 50 days'],
].map(([title, line, art, tag], i) => ({ n: i + 1, title, line, art, tag }));
if (CARDS.length !== DAYS) throw new Error(`There are ${CARDS.length} cards for ${DAYS} days.`);
// Where the words on a front differ between the editions: the day, then its name and line. The pictures never differ.
// Day 11: the first row is the best row for men, so the women's card praises coming early instead (see Sahih Muslim 440).
const WORDS = {
  women: { 11: ['Early for Salah', 'On my mat before the prayer starts!'] },
};
/** A card with the words of the edition being made. */
const worded = (c) => { const w = (WORDS[edition] || {})[c.n]; return w ? { ...c, title: w[0], line: w[1] } : c; };

// ---------- the lessons on the backs ----------
// Sixteen lessons, three days each: day one tells it, day two is to learn or say, day three is to talk about.
// Everything is from the Quran, Sahih al-Bukhari or Sahih Muslim, and each card prints where it is from.
// The words are made simple for small children: have someone of knowledge read them before you print.
// Both editions carry the same words. Inside quotation marks, "he" and "him" stay as the hadith has them;
// everywhere else the words are written so that they fit boys and girls alike.
// In the text, *stars* make words bold and a new line starts a new paragraph.
const LESSONS = [
  {
    title: 'Safe with Allah', art: 'shieldStar', src: 'Sahih Muslim 657',
    cards: [
      { text: 'The Prophet ﷺ said:\n*“Whoever prays the morning prayer is under the protection of Allah.”*\nPray Fajr, and you start your day in Allah’s care!' },
      { when: 'Learn it by heart', ar: 'مَنْ صَلَّى الصُّبْحَ\nفَهُوَ فِي ذِمَّةِ اللَّهِ', tr: 'Man sallas-subha\nfahuwa fi dhimmatillah', mean: '“Whoever prays the morning prayer is under the protection of Allah.”' },
      { ask: 'What does it mean to be under Allah’s protection? Who is the best protector?', mission: 'Say the hadith by heart to someone at home.' },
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
      { text: 'The Prophet ﷺ told us: while you sleep, Shaytan ties *three knots* at the back of your head. On each one he says: “The night is long, so stay asleep!”\nWake up and remember Allah: *one knot opens.* Make wudu: *two are open.* Pray: *all three are open*, and you start the day *lively and happy!*' },
      { src: 'Sahih al-Bukhari 6312', when: 'Say it when you wake up', ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا\nبَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', tr: 'Alhamdu lillahil-ladhi ahyana\nba‘da ma amatana wa ilayhin-nushur', mean: '“All praise is for Allah, who gave us life after He took it away, and to Him we will be raised again.”' },
      { src: 'Sahih al-Bukhari 1142 and 6312', ask: 'Which knot is the hardest to open? What helps you get up for Fajr?', mission: 'Open the first knot tomorrow: say the waking-up dua as soon as you open your eyes!' },
    ],
  },
  {
    title: 'Wudu makes you shine', art: 'drop', src: 'Sahih Muslim 244 · Sahih al-Bukhari 136',
    cards: [
      { src: 'Sahih Muslim 244', text: 'The Prophet ﷺ told us: when you wash your face, your hands and your feet in wudu, the wrong things they did *wash away with the water*, right down to *the last drop*, until you come out clean of sins!' },
      { src: 'Sahih al-Bukhari 136 · Sahih Muslim 246', text: 'The Prophet ﷺ said: on the Day of Judgement his followers will be called with *bright, shining faces, hands and feet*, glowing from the traces of their wudu.' },
      { ask: 'Which parts of you will shine on the Day of Judgement? Why?', mission: 'Make wudu slowly and carefully today, and show someone at home.' },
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
      { ask: 'If you could have anything in the world, what would it be? What is even better?', mission: 'Pray the two sunnah rak‘ahs before the Fajr prayer tomorrow.' },
    ],
  },
  {
    title: 'Every step counts', art: 'steps', src: 'Sahih Muslim 666 · Sahih al-Bukhari 647',
    cards: [
      { src: 'Sahih Muslim 666', text: 'The Prophet ﷺ said: if you make wudu at home and then walk to the masjid for one of the five prayers, *one step wipes away a sin* and *the next step lifts you up a level!*' },
      { src: 'Sahih al-Bukhari 647', text: 'The Prophet ﷺ said: while you stay in your place after you pray, the angels make dua for you:', ar: 'اللَّهُمَّ صَلِّ عَلَيْهِ، اللَّهُمَّ ارْحَمْهُ', arSize: 4.5, kind: 'learn', tr: 'Allahumma salli ‘alayh,\nAllahummar-hamh', mean: '“O Allah, bless him.\nO Allah, have mercy on him.”' },
      { ask: 'How many steps is it from your door to the masjid? What happens with each one?', mission: 'Count your steps on the way to Fajr tomorrow.' },
    ],
  },
  {
    title: 'Isha and Fajr', art: 'moon', src: 'Sahih Muslim 656 · Sahih al-Bukhari 615',
    cards: [
      { src: 'Sahih Muslim 656', text: 'The Prophet ﷺ said: whoever prays *Isha in congregation*, it is like praying *half the night*. And whoever prays *Fajr in congregation*, it is like praying *the whole night!*' },
      { src: 'Sahih al-Bukhari 615', text: 'The Prophet ﷺ said: if people knew the reward of praying Isha and Fajr in congregation, *they would come to them even if they had to crawl!*' },
      { ask: 'Why can Isha and Fajr feel hard to come to? What makes them so special?', mission: 'Pray Isha tonight, then go to bed early, ready for Fajr.' },
    ],
  },
  {
    title: 'Two light words', art: 'tasbih', src: 'Sahih al-Bukhari 6682 · Sahih Muslim 2694',
    cards: [
      { text: 'The Prophet ﷺ said there are two phrases that are *light on the tongue*, *heavy on the scale* of good deeds, and *loved by the Most Merciful*.\nDo you know what they are?' },
      { ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ', tr: 'SubhanAllahi wa bihamdih,\nSubhanAllahil-‘Azim', mean: '“Glory and praise be to Allah.\nGlory be to Allah, the Most Great.”' },
      { ask: 'Why do you think Allah loves these words? When could you say them?', mission: 'Say them on your way to Fajr, and teach them to someone at home.' },
    ],
  },
  {
    title: 'Allah is near', art: 'heart', src: 'Quran 2:186 · Sahih Muslim 2733',
    cards: [
      { src: 'The meaning of Quran 2:186', text: 'Allah says in the Quran:\n*“I am near. I answer the call of the one who calls on Me.”*\nYou can make dua at any time, day or night. Allah always hears you.' },
      { src: 'Sahih Muslim 2733', text: 'The Prophet ﷺ told us: when you make dua for another Muslim who is not there, an angel is with you and says:\n*“Ameen, and the same for you!”*' },
      { ask: 'What good thing would you ask Allah to give your best friend?', mission: 'Secret mission: make dua for a friend today, and don’t tell them!' },
    ],
  },
  {
    title: 'What Allah loves most', art: 'clock', src: 'Sahih al-Bukhari 527 · Sahih Muslim 85',
    cards: [
      { text: 'A companion asked the Prophet ﷺ:\n“Which deed does Allah love most?”\nHe ﷺ said: *“Prayer at its proper time.”*\n“And then?”\n*“Being good to your parents.”*' },
      { when: 'Learn it by heart', ar: 'الصَّلَاةُ عَلَى وَقْتِهَا', tr: 'As-salatu ‘ala waqtiha', mean: '“Prayer at its proper time.”', note: 'This is the deed that Allah loves most!' },
      { ask: 'Which deed does Allah love most? And which comes next?', mission: 'Do something kind for your mum or dad today, before they ask!' },
    ],
  },
  {
    title: 'After every prayer', art: 'thirtyThree', src: 'Sahih al-Bukhari 843 · Sahih Muslim 595',
    cards: [
      { text: 'Some poor companions came to the Prophet ﷺ. They said: the rich pray and fast like us, but they also have money to give in charity!\nHe ﷺ taught them how to *catch up:* after every prayer, say *SubhanAllah*, *Alhamdulillah* and *Allahu Akbar* *thirty-three times.*' },
      { src: 'Sahih al-Bukhari 843 · Sahih Muslim 597', when: 'Say it after every prayer', ar: 'سُبْحَانَ اللَّهِ، الْحَمْدُ لِلَّهِ،\nاللَّهُ أَكْبَرُ', tr: 'SubhanAllah, Alhamdulillah,\nAllahu Akbar', mean: '“Glory be to Allah. All praise is for Allah. Allah is the Greatest.”', note: 'Thirty-three times each!' },
      { src: 'Sahih al-Bukhari 843 · Sahih Muslim 597', ask: 'How many is 33 and 33 and 33? What do the three phrases mean?', mission: 'After Fajr tomorrow, stay in your place and say all three. Count on your fingers!' },
    ],
  },
  {
    title: 'Before you sleep', art: 'bed', src: 'Sahih al-Bukhari 568 · Sahih Muslim 647',
    cards: [
      { text: 'The Prophet ﷺ *did not like sleeping before Isha*, and he *did not like talking after it.*\nSo pray Isha, then off to bed. Getting up for Fajr starts the night before!' },
      { src: 'Sahih al-Bukhari 6314', when: 'Say it when you go to bed', ar: 'اللَّهُمَّ بِاسْمِكَ أَمُوتُ وَأَحْيَا', tr: 'Allahumma bismika\namutu wa ahya', mean: '“O Allah, in Your name I die and I live.”', note: 'The Prophet ﷺ said this when he lay down to sleep.' },
      { src: 'Sahih al-Bukhari 568 and 6314', ask: 'What do you do before you go to sleep? What would help you get up for Fajr?', mission: 'Say the bedtime dua tonight, and the waking-up dua in the morning!' },
    ],
  },
  {
    title: 'Wonders of the angels', art: 'lantern', src: 'Sahih al-Bukhari 6408 · Sahih Muslim 2689',
    cards: [
      { src: 'Sahih Muslim 2996 and 8', text: 'The Prophet ﷺ said:\n*“The angels were created from light.”*\nWe cannot see them, but they are real. Believing in the angels is part of our iman.' },
      { src: 'Sahih al-Bukhari 4857 and 6408', text: 'The Prophet ﷺ saw the angel Jibril, and he had *six hundred wings!*\nAnd Allah has angels who go around looking for people who are remembering Him. When they find them, they *surround them with their wings!*' },
      { ask: 'Where could the angels find us remembering Allah?', mission: 'Remember Allah with your family today.' },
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
      { text: 'At the end of al-Fatihah we say “Ameen”, *and the angels say it too!*\nThe Prophet ﷺ said: whoever’s Ameen matches the Ameen of the angels, *their past sins are forgiven.*' },
      { when: 'Say it after al-Fatihah', ar: 'آمِين', tr: 'Ameen', mean: 'It means: “O Allah, please answer!”', note: 'Say it when the imam finishes al-Fatihah.' },
      { ask: 'What does “Ameen” mean? Who is saying it with us at Fajr?', mission: 'At Fajr tomorrow, listen for the end of al-Fatihah and say Ameen with everyone.' },
    ],
  },
];
if (LESSONS.length * 3 + 2 !== DAYS) throw new Error(`${LESSONS.length} lessons of three days and two last days do not make ${DAYS} days.`);
// The day before the last has no new lesson: it looks back over all of them.
const REVIEW = {
  title: 'Look back', art: 'cards', src: `Days 1 to ${DAYS - 2}`,
  ask: `You have learned ${LESSONS.length} lessons! Which one do you remember best?`,
  mission: 'Lay out all your cards at home and teach one lesson to your family.',
};
const FINALE = {
  title: 'Keep going!', art: 'grand', src: 'Sahih al-Bukhari 6464 · Sahih Muslim 783',
  text: 'The Prophet ﷺ said:\n*“The deeds most loved by Allah are those done regularly, even if they are small.”*',
  ask: 'What will you keep doing after today? Will I see you at Fajr tomorrow?',
};
// One question for each lesson, in order, and a last one for the last day. Every answer is on the cards.
const QUIZ = [
  ['Who is under the protection of Allah?', 'Whoever prays the morning prayer.'],
  ['The five daily prayers are like what at your door?', 'A river that you bathe in five times every day.'],
  ['How many knots does Shaytan tie while you sleep? What opens them?', 'Three. Remembering Allah, making wudu and praying.'],
  ['Which parts of you will shine on the Day of Judgement? Why?', 'Faces, hands and feet, from the traces of wudu.'],
  ['When are we closest to Allah?', 'In sujud, so we make plenty of dua.'],
  ['What is better than the world and everything in it?', 'The two rak‘ahs of Fajr.'],
  ['You make wudu at home and walk to the masjid for the prayer. What does each step do?', 'One step wipes away a sin and the next lifts you up a level.'],
  ['Praying Isha in congregation is like praying how much of the night? And Fajr?', 'Half the night, and the whole night.'],
  ['Which words are light on the tongue and heavy on the scale?', 'SubhanAllahi wa bihamdih, SubhanAllahil-‘Azim.'],
  ['You make dua for another Muslim who is not there. What does the angel say?', '“Ameen, and the same for you!”'],
  ['Which deed does Allah love most? And which comes next?', 'Prayer at its proper time, then being good to your parents.'],
  ['What do we say thirty-three times each after every prayer?', 'SubhanAllah, Alhamdulillah and Allahu Akbar.'],
  ['What do we say when we go to bed?', 'Allahumma bismika amutu wa ahya.'],
  ['What were the angels created from?', 'Light.'],
  ['At which two prayers do the angels of the night and of the day meet?', 'Fajr and Asr.'],
  ['What do we say at the end of al-Fatihah? Who says it too?', 'Ameen. The angels say it too.'],
  ['Which deeds does Allah love most?', 'Those done regularly, even if they are small.'],
];
// The three kinds of back, and the last one. a, b, c colour the top band, dark enough for white words; tint is the paper.
const KINDS = {
  know: { label: 'Did you know?', a: '#1c3bc9', b: '#2a5fe8', c: '#3d7bff', ink: '#1a2f9c', pop: K, tint: '#eef4ff', soft: '#cfe0ff' },
  learn: { label: 'Learn it', a: '#b80f63', b: '#d81572', c: '#f23f95', ink: '#a80f57', pop: B, tint: '#fff0f7', soft: '#ffd0e6' },
  say: { label: 'Say it', a: '#b80f63', b: '#d81572', c: '#f23f95', ink: '#a80f57', pop: B, tint: '#fff0f7', soft: '#ffd0e6' },
  talk: { label: 'Talk about it', a: '#b5187c', b: '#7c44e0', c: '#3f78f5', ink: '#5a1f9a', pop: B, tint: '#f5f0ff', soft: '#e0d4ff' },
  finale: { label: 'You did it!', a: '#141f78', b: '#6b34d0', c: '#f0408f', ink: '#141f78', pop: K, tint: '#fff9e3', soft: '#ffe69a' },
};
// The day to look back is one big "talk about it".
KINDS.review = { ...KINDS.talk, label: 'Look back' };
/** The words on the white chip of a back: what kind of card it is, or for words to say, when to say them. */
const labelOf = (c, kind) => c.when || KINDS[kind].label;
/**
 * Which lesson a day belongs to, which of its three cards it is, and what kind of back that makes.
 * The last two days stand alone: the day to look back, and the last word.
 */
function lessonOf(n) {
  if (n === DAYS) return { lesson: FINALE, c: FINALE, kind: 'finale', li: LESSONS.length, part: 2, alone: true };
  if (n === DAYS - 1) return { lesson: REVIEW, c: REVIEW, kind: 'review', li: LESSONS.length, part: 2, alone: true };
  const li = Math.floor((n - 1) / 3), part = (n - 1) % 3, lesson = LESSONS[li], c = lesson.cards[part];
  return { lesson, c, li, part, kind: part === 2 ? 'talk' : c.kind || (c.ar ? 'say' : part === 0 ? 'know' : 'learn') };
}
/** The day a card of a lesson falls on: the lesson by its name, and which of its three cards. */
const dayOf = (title, part = 1) => LESSONS.findIndex((l) => l.title === title) * 3 + part;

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

// Each sticker colour, a touch lighter at the top of a shape and deeper at its foot, so a picture looks rounded and not flat.
const SHADES = {
  [Y]: ['#ffe680', '#ffc233'], [Y2]: ['#ffc54a', '#f79d0a'], [K]: ['#ff84bc', '#f43d92'], [B]: ['#6798ff', '#2c63ee'],
  [W]: ['#ffffff', '#e2e9ff'], [LB]: ['#c3e4ff', '#8ec8fb'], [CREAM]: ['#fffadf', '#ffe9a3'], '#6cc6ff': ['#97d8ff', '#45adf6'], '#55b8ff': ['#84ccff', '#33a2f2'],
};
const shadeOf = (col) => (SHADES[col] ? `url(#shade-${col.slice(1)})` : col);
/** The shadings, once for a whole page: every picture on the page points at these. */
const SHADE_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(SHADES).map(([col, [top, foot]]) => `<linearGradient id="shade-${col.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${foot}"/></linearGradient>`).join('')}</defs></svg>`;

/**
 * Draws the shapes as a sticker: first a soft shadow in the card's ink, pushed down and to the right,
 * then every shape fat and white, for the sticker's edge, then the colours, each one softly shaded.
 */
function draw(shapes, ink, shadow = true) {
  const tr = (s) => (s.t ? ` transform="${s.t}"` : '');
  const outline = (col) => shapes.filter((s) => s.tag && s.o !== false)
    .map((s) => `<${s.tag} ${s.geom}${tr(s)} fill="${s.fill === 'none' ? 'none' : col}" stroke="${col}" stroke-width="${(s.sw || 0) + 7}"/>`).join('');
  const body = shapes.map((s) => s.tag
    ? `<${s.tag} ${s.geom}${tr(s)} fill="${s.flat ? s.fill : shadeOf(s.fill)}"${s.s ? ` stroke="${s.s}" stroke-width="${s.sw}"` : ''}${s.op ? ` opacity="${s.op}"` : ''}/>`
    : `<text x="${s.x}" y="${s.y}" font-size="${s.size}" font-weight="${s.w || 700}" fill="${s.fill}" text-anchor="middle"${tr(s)}>${esc(s.text)}</text>`).join('');
  return `<g stroke-linejoin="round" stroke-linecap="round">${shadow ? `<g transform="translate(1.7 3)" opacity=".26">${outline(ink)}</g>` : ''}${outline(W)}${body}</g>`;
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
  // A plump pillow, fast asleep.
  pillow: (p) => {
    const t = 'rotate(-7 50 55)';
    return [
      P('M14 42c-3-12 6-17 15-12 14 5 28 5 42 0 9-5 18 0 15 12-3 9-3 17 0 26 3 12-6 17-15 12-14-5-28-5-42 0-9 5-18 0-15-12 3-9 3-17 0-26z', W, { t }),
      P('M14.6 71c2 9 8 12 14.400 9 14-5 28-5 42 0 6.400 3 12.400 0 14.400-9-2 4-7 5-12 3-15-5-32-5-47 0-5 2-10 1-12-3z', LB, { t, o: false, op: 0.75 }),
      L('M33 53q5.500 5 11 0M56 53q5.500 5 11 0', p.ink, 3.2, { t, o: false }), E(50, 64, 3.2, 3.8, p.ink, { t, o: false }),
      C(29, 61, 4, K, { t, o: false, op: 0.5 }), C(71, 61, 4, K, { t, o: false, op: 0.5 }),
      T('Z', 66, 24, 24, Y), T('z', 83, 12, 16, Y),
    ];
  },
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
    L('M88 20v14M82 23.5l12 7M94 23.5l-12 7', W, 2.2, { o: false, op: 0.9 }), L('M12 30v10M7.7 32.5l8.600 5M16.3 32.5l-8.600 5', W, 1.9, { o: false, op: 0.8 }),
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
  // Better Together: two hearts, side by side like friends.
  hearts: (p) => [
    P(heartPath(40, 54, 32), K), L('M17 45q1-11 11-13', W, 4, { o: false, op: 0.7 }), ...face(40, 51, 0.72, p.ink),
    P(heartPath(74, 33, 19), Y), ...face(74, 30.5, 0.46, p.ink), P(sparklePath(84, 76, 7), W, { o: false }),
  ],
  planet: (p) => [
    E(50, 52, 46, 13, 'none', { s: Y, sw: 6.5, t: 'rotate(-18 50 52)' }), C(50, 52, 27, p.pop),
    L('M27 44q23-9 44 0M25 58q25 9 50-2', W, 3.6, { o: false, op: 0.4 }),
    L('M6.25 66.2A46 13 -18 0 0 93.75 37.8', Y, 6.5, { o: false }),
    P(sparklePath(84, 14, 8), Y, { o: false }), P(sparklePath(14, 22, 5.5), W, { o: false }), P(sparklePath(80, 86, 5), W, { o: false }),
  ],
  tasbih: (p) => {
    const beads = Array.from({ length: 14 }, (_, i) => {
      const a = ((i * 360) / 14 - 90) * (Math.PI / 180);
      return C(f(50 + 31 * Math.cos(a)), f(40 + 31 * Math.sin(a)), 6.8, i % 2 ? W : Y);
    });
    return [L('M50 9a31 31 0 1 0 .1 0', W, 2.5, { op: 0.8 }), ...beads, E(50, 79, 4.2, 6, Y2), L('M50 85v12M44.500 86l-3 10M55.500 86l3 10', p.pop, 3.2), P(sparklePath(50, 40, 10), W, { o: false, op: 0.9 })];
  },
  mug: (p) => [
    L('M35 25q-7-8 0-15M50 23q-7-9 0-17M65 25q-7-8 0-15', W, 5),
    L('M70 48h7a11 11 0 0 1 0 22h-7', W, 8), P('M20 36h52v38q0 14-14 14H34q-14 0-14-14z', W),
    R(20, 36, 52, 9, 0, p.pop, { o: false }), ...face(46, 60, 0.8, p.ink), P(heartPath(46, 80.5, 3.6), K, { o: false }),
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
    P('M24 72a17 17 0 0 1 3-33 23 23 0 0 1 44 3 15 15 0 0 1 5 30z', W), ...face(47, 54, 0.72, p.ink),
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
  heart: (p) => [P(heartPath(50, 52, 42), Y), L('M19 40q2-16 17-18', W, 5.5, { o: false, op: 0.75 }), ...face(50, 46, 1.05, p.ink), P(sparklePath(86, 16, 9), W, { o: false }), P(sparklePath(12, 80, 6.5), W, { o: false }), P(sparklePath(84, 82, 5), W, { o: false })],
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
  // High Five: five stars, fanned like fingers.
  fiveStars: (p) => [
    ...[-56, -28, 0, 28, 56].map((a, i) => {
      const r = (a * Math.PI) / 180, x = 50 + 36 * Math.sin(r), y = 62 - 36 * Math.cos(r);
      return P(starPath(f(x), f(y), i === 2 ? 15 : 12.5, i === 2 ? 7 : 5.8, 5, -90 + a), i % 2 ? Y2 : Y);
    }),
    C(50, 70, 17, p.pop), T(p.n, 50, 80, 28, W),
  ],
  // Halfway Hero: a star, half of it gold and half still to win.
  halfStar: (p) => {
    const pt = (i) => { const r = i % 2 ? 21.5 : 46, a = ((-90 + i * 36) * Math.PI) / 180; return `${f(50 + r * Math.cos(a))} ${f(52 + r * Math.sin(a))}`; };
    return [
      P(starPath(50, 52, 46, 21.5), W), P(`M${pt(0)}L${pt(9)}L${pt(8)}L${pt(7)}L${pt(6)}L${pt(5)}z`, Y, { o: false }),
      L(`M${pt(0)}L${pt(5)}`, Y2, 1.6, { o: false }), C(50, 54, 15.5, p.pop, { o: false }), T(p.n, 50, 61.5, 20, W),
    ];
  },
  // Super 25: a jewel.
  crest: (p) => [P('M24 10h52l18 24-44 60L6 34z', p.pop), P('M29 18h42l12 16-33 46-33-46z', W, { o: false, op: 0.22 }), T(p.n, 50, 55, 30, W), P(sparklePath(86, 12, 8), Y, { o: false }), P(sparklePath(13, 80, 6), Y, { o: false })],
  // Four Week Legend: a wreath of leaves.
  laurel: (p) => {
    const leaf = (a, side) => {
      const r = (a * Math.PI) / 180, x = 50 + side * 35 * Math.cos(r), y = 54 + 35 * Math.sin(r);
      return E(f(x), f(y), 9, 4.3, Math.round(a / 25) % 2 ? Y : Y2, { t: `rotate(${f(side * (a - 62))} ${f(x)} ${f(y)})` });
    };
    return [
      ...[100, 125, 150, 175, 200, 225, 250].flatMap((a) => [leaf(180 - a, 1), leaf(180 - a, -1)]),
      C(50, 53, 23, W), T(p.n, 50, 64.5, 32, p.ink), P(starPath(50, 12, 8, 3.6), Y), R(42, 88, 16, 7, 3.5, p.pop),
    ];
  },
  // Thirty Strong: a dumbbell.
  dumbbell: (p) => [
    R(24, 45, 52, 10, 3, LB), R(8, 30, 9, 40, 4.500, p.pop), R(17, 22, 12, 56, 5, Y), R(71, 22, 12, 56, 5, Y), R(83, 30, 9, 40, 4.500, p.pop),
    L('M21 30v40M75 30v40', W, 2.4, { o: false, op: 0.55 }), C(50, 50, 17, W), T(p.n, 50, 58, 22 * (p.n > 9 ? 0.92 : 1), p.ink),
  ],
  // Fully Charged: a battery, full to the top.
  battery: (p) => [
    R(37, 5, 26, 15, 5, p.pop), R(20, 15, 60, 80, 13, W),
    R(28, 23, 44, 64, 7, Y, { o: false }), ...face(50, 45, 0.85, p.ink),
    P('M54 62L43 75h7l-3 9 11-13h-7z', p.pop, { o: false }),
    P(sparklePath(91, 26, 7.5), Y, { o: false }), P(sparklePath(9, 70, 6), Y, { o: false }),
  ],
  // Morning Bloom: a flower, open to the dawn.
  flower: (p) => [
    L('M50 60q-4 17 0 36', W, 6), P('M49 86c-11-13-22-12-29-6 9 10 19 12 29 6z', LB), P('M51 80c9-11 19-11 26-6-8 9-17 11-26 6z', LB),
    ...Array.from({ length: 6 }, (_, i) => { const a = ((i * 60 - 90) * Math.PI) / 180; return C(f(50 + 21.5 * Math.cos(a)), f(38 + 21.5 * Math.sin(a)), 14, i % 2 ? W : p.pop); }),
    C(50, 38, 15.5, Y), ...face(50, 36.5, 0.6, p.ink),
  ],
  // Firm Anchor.
  anchor: (p) => [
    C(50, 14, 8, 'none', { s: Y2, sw: 6 }), L('M50 23V86M33 39H67', Y, 8.5), L('M17 60q3 24 33 26q30-2 33-26', Y, 8.5),
    P('M17 43L5 64l22-3z', p.pop), P('M83 43l12 21-22-3z', p.pop),
    P(sparklePath(84, 17, 7), W, { o: false }), P(sparklePath(15, 24, 5), W, { o: false }),
  ],
  // Fantastic Forty: a kite, leaning into the wind, with a bow on its tail.
  kite: (p) => {
    const t = 'rotate(18 50 37)';
    return [
      L('M50 74c-7 4-8 9-4 14', W, 3, { t }), P('M46 88l-9-4.500v10zM46 88l9-4.500v10z', Y, { t }),
      P('M50 1L87 37 50 74 13 37z', p.pop, { t }), P('M50 1L87 37H50z', W, { t, o: false, op: 0.22 }), P('M50 37H13l37 37z', W, { t, o: false, op: 0.1 }),
      L('M50 1V74M13 37H87', W, 2, { t, o: false, op: 0.55 }), C(50, 37, 17, W, { o: false }), T(p.n, 50, 45.3, 22, p.ink),
    ];
  },
  // Masjid Magnet.
  magnet: (p) => [
    L('M29 16V6M19 18l-6-8M39 18l6-8M71 16V6M61 18l-6-8M81 18l6-8', Y, 4.5),
    P('M18 26h22v30a10 10 0 0 0 20 0V26h22v30a32 32 0 0 1-64 0z', p.pop),
    R(18, 26, 22, 13, 0, W, { o: false }), R(60, 26, 22, 13, 0, W, { o: false }), L('M27 62a23 23 0 0 0 9 17', W, 4.5, { o: false, op: 0.45 }),
  ],
  // Smooth Sailor: a little boat on the waves.
  sailboat: (p) => [
    L('M48 9V70', W, 4), P('M48 9l15 5-15 5z', K), P('M53 16L87 64H53z', W), P('M43 26L17 64h26z', Y),
    P('M9 70h82L78 88H24z', p.pop), L('M19 77h62', W, 2.6, { o: false, op: 0.6 }),
    L('M3 96q8-7 16 0t16 0 16 0 16 0 16 0 14 0', '#6cc6ff', 5),
  ],
  // Rainbow Riser: a rainbow in blue, yellow and pink, with a cloud at each foot.
  rainbow: () => [
    L('M14 68a36 36 0 0 1 72 0', K, 9.5), L('M23.500 68a26.500 26.500 0 0 1 53 0', Y, 9.5), L('M33 68a17 17 0 0 1 34 0', '#6cc6ff', 9.5),
    P('M9 88a8.500 8.500 0 0 1 1-17 11 11 0 0 1 21-1 8 8 0 0 1 4 18z', W), P('M91 88a8.500 8.500 0 0 0-1-17 11 11 0 0 0-21-1 8 8 0 0 0-4 18z', W),
    P(sparklePath(50, 12, 7), Y, { o: false }),
  ],
  // Qibla Finder: a compass.
  compass: (p) => [
    C(50, 9, 6, 'none', { s: Y2, sw: 4.5 }), C(50, 55, 39, p.pop), C(50, 55, 30, W, { o: false }),
    L('M50 29v4.500M50 76.500v4.500M24 55h4.500M71.500 55h4.500', p.ink, 2.6, { o: false, op: 0.4 }),
    P('M50 33l8 22H42z', K, { o: false, t: 'rotate(38 50 55)' }), P('M50 77l8-22H42z', B, { o: false, t: 'rotate(38 50 55)' }), C(50, 55, 3.6, Y2, { o: false }),
    P(starPath(71.3, 27.7, 6.5, 2.9), Y, { o: false }),
  ],
  // Day Opener: a golden key.
  key: () => {
    const t = 'rotate(-38 50 50)';
    return [
      R(38, 44, 54, 12, 5, Y, { t }), R(67, 54, 9, 15, 2.5, Y, { t }), R(81, 54, 9, 20, 2.5, Y, { t }),
      C(24, 50, 20, Y2, { t }), C(24, 50, 13.5, Y, { t, o: false }), P(starPath(24, 50, 8.5, 3.8), W, { t, o: false }),
      P(sparklePath(22, 20, 7.5), W, { o: false }), P(sparklePath(90, 76, 6), W, { o: false }),
    ];
  },
  // Sweet Start: a jar of honey.
  honey: (p) => [
    R(27, 7, 46, 14, 6, p.pop), R(33, 18, 34, 11, 0, W),
    P('M22 38q0-10 10-10h36q10 0 10 10v36q0 16-16 16H38q-16 0-16-16z', Y2),
    P('M57 28h13v9a6.500 6.500 0 0 1-13 0z', Y, { o: false }), L('M31 43v25', W, 4.5, { o: false, op: 0.55 }),
    R(36, 47, 30, 26, 7, W, { o: false }), P(heartPath(51, 60.5, 8), K, { o: false }),
    P(sparklePath(89, 22, 8), Y, { o: false }), P(sparklePath(10, 70, 6), Y, { o: false }),
  ],
  // After every prayer: thirty-three, and a bead for each of the three phrases.
  thirtyThree: (p) => [
    C(50, 47, 40, p.pop), C(50, 47, 31, W, { o: false }), T('33', 50, 59.5, 35, p.ink),
    C(29, 85, 7, Y), C(50, 91, 7, Y), C(71, 85, 7, Y),
  ],
  // Before you sleep: a bed, made and ready.
  bed: (p) => [
    R(8, 30, 13, 60, 5, p.pop), R(80, 50, 12, 40, 5, p.pop), R(16, 60, 70, 18, 4, W),
    R(24, 47, 25, 16, 8, LB), R(47, 51, 39, 27, 8, Y), R(47, 51, 9, 27, 4, W, { o: false, op: 0.6 }),
    T('z', 60, 37, 21, Y), T('z', 76, 23, 15, Y), P(sparklePath(90, 12, 6), W, { o: false }),
  ],
  // Look back: the cards you have collected, held like a hand of cards.
  cards: (p) => [
    R(31, 22, 38, 54, 6, p.pop, { t: 'rotate(-24 50 94)' }), R(31, 22, 38, 54, 6, p.pop === K ? B : K, { t: 'rotate(24 50 94)' }),
    R(31, 17, 38, 54, 6, W), R(35.5, 21.5, 29, 45, 3.5, 'none', { s: LB, sw: 1.8, o: false }), P(starPath(50, 43, 11.5, 5.2), Y, { o: false }),
  ],
  grand: (p) => [
    L('M24 30H9v6a17 17 0 0 0 17 17M76 30h15v6a17 17 0 0 1-17 17', Y2, 7.5),
    R(44, 66, 12, 12, 0, Y2), R(24, 78, 52, 16, 7, Y2), P('M22 18h56v30a28 28 0 0 1-56 0z', Y),
    T(DAYS, 50, 54, 28, p.ink), P(starPath(50, 9, 11, 5), W, { s: Y2, sw: 2 }), R(33, 82.5, 34, 7, 3.5, W, { o: false, op: 0.6 }),
    P(sparklePath(10, 12, 8), Y, { o: false }), P(sparklePath(90, 12, 8), Y, { o: false }), P(sparklePath(6, 72, 5), W, { o: false }), P(sparklePath(94, 72, 5), W, { o: false }),
  ],
};

// A small generator that always gives the same numbers for the same card, so a card never changes between runs.
function seeded(seed) {
  let x = (seed * 2654435761) % 4294967296;
  return () => ((x = (x * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

/**
 * The row of little mosques at the foot of the sky. It is one long picture, three cards wide,
 * and each card of a lesson shows its third: lay the three side by side and the skyline joins up.
 */
function skyline(sky, part, base) {
  // A pointed dome on its drum, a minaret with a balcony, and an arched doorway with the light on inside.
  const dome = (x, r, lift, tall = 1.3) => `<path d="M${f(x - r)} ${f(base - lift)}c${f(-0.16 * r)} ${f(-0.62 * tall * r)} ${f(0.6 * r)} ${f(-0.8 * tall * r)} ${r} ${f(-tall * r)}c${f(0.4 * r)} ${f(0.2 * tall * r)} ${f(1.16 * r)} ${f(0.38 * tall * r)} ${r} ${f(tall * r)}z"/><rect x="${f(x - r - 1.1)}" y="${f(base - lift - 0.2)}" width="${f(r * 2 + 2.2)}" height="${f(lift + 0.2)}"/>`;
  const tower = (x, h) => `<rect x="${f(x - 1.05)}" y="${f(base - h + 1.9)}" width="2.1" height="${f(h - 1.9)}" rx=".3"/><rect x="${f(x - 1.6)}" y="${f(base - h + 2.9)}" width="3.2" height=".75" rx=".3"/><path d="M${f(x - 1.25)} ${f(base - h + 2)}L${x} ${f(base - h)}l1.25 2z"/>`;
  const door = (x, w, h) => `<path d="M${f(x - w)} ${base}v${-h}a${w} ${w} 0 0 1 ${w * 2} 0v${h}z"/>`;
  const hills = Array.from({ length: 4 }, () => 'q7-3.4 14-1.2t13 .6q8-3.2 16.5 .6').join('');
  const doors = [[9.5, 0.8, 0.9], [30, 1.2, 1.4], [50.5, 0.9, 1], [65.5, 0.9, 1], [87, 1.8, 2.1], [108.5, 0.9, 1], [123.5, 0.9, 1], [144, 1.2, 1.4], [164.5, 0.8, 0.9]];
  return `<g transform="translate(${f(2.5 - 58 * part)} 0)">
    <path d="M0 ${base}v-4.2${hills}v5.4z" fill="${W}" opacity=".3"/>
    <g fill="${W}">${dome(9.5, 2.8, 2.2)}${tower(19, 5.6)}${dome(30, 3.7, 2.4)}${tower(41.5, 6.6)}${dome(50.5, 3.1, 2.1)}
      ${dome(65.5, 3.1, 2.1)}${tower(75, 6.9)}${dome(87, 4.6, 2.2, 1.24)}${tower(99, 6.9)}${dome(108.5, 3.1, 2.1)}
      ${dome(123.5, 3.1, 2.1)}${tower(132.5, 6.6)}${dome(144, 3.7, 2.4)}${tower(155, 5.6)}${dome(164.5, 2.8, 2.2)}</g>
    <g fill="${Y}" opacity=".3">${doors.map(([x, w, h]) => `<circle cx="${x}" cy="${f(base - h * 0.7)}" r="${f(w * 1.9)}"/>`).join('')}</g>
    <g fill="${Y2}">${doors.map((d) => door(...d)).join('')}</g>
    <g fill="${Y}">${doors.map(([x, w, h]) => door(x, w * 0.55, h * 0.72)).join('')}</g>
  </g>`;
}

// What is behind each picture: a night sky, the glow of dawn or clouds. Any other picture gets a burst of rays.
const SCENES = {
  night: ['moon', 'planet', 'comet', 'lantern', 'steps', 'star', 'clock', 'pillow', 'compass'],
  dawn: ['sunrise', 'sun', 'mosque', 'minaret', 'mat', 'book', 'tasbih', 'bubble', 'mug', 'calendar', 'smiley', 'hearts', 'heart', 'gift', 'flower', 'honey'],
  cloud: ['weather', 'balloon', 'rocket', 'mountain', 'beanie', 'drop', 'rainbow', 'kite', 'sailboat'],
};
const cloud = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-9 3a4 4 0 0 1 .6-7.9 5.6 5.6 0 0 1 10.6-1.500A4.6 4.6 0 0 1 9 3z"/>`;
/** How special a card is: 0 for an everyday card, 1 for the end of a week, 2 for every tenth day and for halfway, 3 for the last day. */
const tierOf = (c) => (c.n === DAYS ? 3 : !c.tag ? 0 : c.n % 10 === 0 || c.n * 2 === DAYS ? 2 : 1);

/** One card, 63 by 88 millimetres, as an SVG picture. */
// The mosque's own logo, if there is a picture of it next to this file (<mosque>-logo.png): it goes on a white tile at the top of every card front, in place of the name.
const LOGO = (() => { const f = path.join(__dirname, `${slug}-logo.png`); return fs.existsSync(f) ? `data:image/png;base64,${fs.readFileSync(f).toString('base64')}` : ''; })();
function card(plain) {
  const c = worded(plain), n = c.n;
  const grand = n === DAYS, tier = tierOf(c), special = tier > 0;
  const sky = grand ? GRAND : SKIES[(n - 1) % SKIES.length];
  const id = `d${n}`;
  const rnd = seeded(n);
  const cx = 31.5, cy = grand ? 30.9 : 30.2, half = grand ? 17.25 : 16;
  const { lesson, part, alone } = lessonOf(n);
  const scene = Object.keys(SCENES).find((k) => SCENES[k].includes(c.art)) || 'burst';
  const footTop = 71;
  // The window the picture is fitted into, see fit(): left, top, right, bottom. Gold cards start lower, to clear their tag.
  const win = special ? [15, 16.8, 48, 47.2] : [15, 15.6, 48, 47.2];

  // Sparkles scattered where there is nothing else.
  const free = (x, y) => Math.hypot(x - 31.5, y - 31.5) > 20.5 && Math.hypot(x - 50.8, y - 11) > 9.2 && !(y < 15.8 && x < 43) && y < 47.5 && x > 5.6 && x < 57.4;
  let stars = '';
  for (let made = 0, tries = 0; made < 11 && tries < 600; tries++) {
    const x = 5.5 + rnd() * 52, y = 5.5 + rnd() * 43;
    if (!free(x, y)) continue;
    stars += made < 7 ? `<path d="${sparklePath(x, y, 0.7 + rnd() * 0.9)}" opacity="${f(0.65 + rnd() * 0.35)}"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.22 + rnd() * 0.22)}" opacity=".8"/>`;
    made++;
  }
  let confetti = '';
  if (grand) {
    for (let i = 0; i < 60; i++) {
      const x = 4 + rnd() * 55, y = 4 + rnd() * 44, col = [Y, W, '#ff9fd0', '#8fc4ff'][Math.floor(rnd() * 4)];
      if (!free(x, y)) continue;
      confetti += rnd() > 0.5 ? `<rect x="${f(x)}" y="${f(y)}" width="1.3" height=".55" rx=".2" fill="${col}" transform="rotate(${Math.round(rnd() * 180)} ${f(x)} ${f(y)})"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r=".42" fill="${col}"/>`;
    }
  }
  // Rays behind the picture: a few short ones on an everyday card, a full sunburst on a gold one.
  const count = special ? 16 : 12, reach = special ? 46 : 23.5, spread = ((special ? 5 : 6.5) * Math.PI) / 180;
  const rays = Array.from({ length: count }, (_, i) => {
    const a = (i * 2 * Math.PI) / count;
    return `<path d="M${cx} ${cy}L${f(cx + reach * Math.cos(a - spread))} ${f(cy + reach * Math.sin(a - spread))}L${f(cx + reach * Math.cos(a + spread))} ${f(cy + reach * Math.sin(a + spread))}z"/>`;
  }).join('');
  const behind = special || scene === 'burst' ? `<g fill="${special ? '#ffe98a' : W}" opacity="${special ? 0.17 : 0.075}">${rays}</g>`
    : scene === 'dawn' ? `<g fill="${W}"><circle cx="31.5" cy="${footTop}" r="41" opacity=".05"/><circle cx="31.5" cy="${footTop}" r="31" opacity=".06"/><circle cx="31.5" cy="${footTop}" r="21" opacity=".08"/></g>`
    : scene === 'cloud' ? `<g fill="${W}" opacity=".17">${cloud(9, 24, 1.05)}${cloud(54, 37, 1.25)}${cloud(8.5, 45, 0.8)}${cloud(40, 6, 0.7)}</g>`
    : `<g fill="${W}">${Array.from({ length: 34 }, () => `<circle cx="${f(4 + rnd() * 55)}" cy="${f(4 + rnd() * 52)}" r="${f(0.14 + rnd() * 0.2)}" opacity="${f(0.35 + rnd() * 0.5)}"/>`).join('')}</g>`;

  // The foot of the card. Under the name and date: the lesson's emblem and which of its three days this is,
  // a bar that fills over the fifty days with a notch for each week, the card's number, and a mark of how rare it is.
  const x0 = 19, x1 = 46.6, wide = x1 - x0, by = 79.5, done = (wide * n) / DAYS;
  const emblem = `<circle cx="9.3" cy="${by}" r="2.75" fill="${sky.b}"/><g transform="translate(7.25 ${f(by - 2.05)}) scale(.041)">${draw(ART[lesson.art]({ ...sky, n }), sky.ink, false)}</g>`;
  const pips = alone ? `<path d="${starPath(15, by, 1.3, 0.58)}" fill="${Y2}"/>`
    : [0, 1, 2].map((i) => `<circle cx="${f(13.6 + i * 1.5)}" cy="${by}" r=".5" fill="${i <= part ? sky.dot : '#cfd7f2'}"/>`).join('');
  // A notch at the end of every week, but not where it would sit in the rounded end of the bar.
  const notches = Array.from({ length: Math.floor(DAYS / 7) }, (_, i) => (i + 1) * 7).filter((d) => d <= DAYS - 3)
    .map((d) => `<rect x="${f(x0 + (wide * d) / DAYS - 0.14)}" y="${by - 1}" width=".28" height="2" fill="${W}"/>`).join('');
  const bar = `<rect x="${x0}" y="${by - 1}" width="${wide}" height="2" rx="1" fill="#d3daf4"/>
    <clipPath id="bar${id}"><rect x="${x0}" y="${by - 1}" width="${wide}" height="2" rx="1"/></clipPath>
    <rect x="${x0}" y="${by - 1}" width="${f(done)}" height="2" fill="${grand ? `url(#foil${id})` : sky.dot}" clip-path="url(#bar${id})"/>${notches}
    <path d="${starPath(f(x0 + done), by, 2.15, 0.98)}" fill="${Y}" stroke="${sky.ink}" stroke-width=".32" stroke-linejoin="round"/>`;
  const number = `<text x="56.5" y="${by + 0.95}" font-size="2.7" font-weight="700" text-anchor="end" fill="${sky.ink}">${n}<tspan font-size="1.9" font-weight="600" opacity=".8">/${DAYS}</tspan></text>`;
  const rx = 55.3, ry = 82.75, gold = `fill="${Y2}" stroke="${sky.ink}" stroke-width=".2" stroke-linejoin="round"`;
  const rarity = tier === 0 ? `<circle cx="${rx}" cy="${ry}" r=".55" fill="${sky.ink}" opacity=".75"/>`
    : tier === 1 ? `<path d="M${rx} ${ry - 1.05}l.85 1.05-.85 1.05-.85-1.05z" ${gold}/>`
    : Array.from({ length: tier === 3 ? 3 : 1 }, (_, i) => `<path d="${starPath(f(rx - i * 2.2), ry, 1.05, 0.47)}" ${gold}/>`).join('');

  // A gold card has a frame that looks like foil: the more special the card, the thicker the frame.
  const fw = [0, 1.15, 1.45, 1.7][tier];
  const frame = special
    ? `<rect x="${2.5 + fw / 2}" y="${2.5 + fw / 2}" width="${58 - fw}" height="${83 - fw}" rx="${f(3.4 - fw / 2)}" fill="none" stroke="url(#foil${id})" stroke-width="${fw}"/>
       <rect x="2.59" y="2.59" width="57.82" height="82.82" rx="3.31" fill="none" stroke="#b47609" stroke-width=".18"/>
       <rect x="${2.5 + fw}" y="${2.5 + fw}" width="${58 - fw * 2}" height="${83 - fw * 2}" rx="${f(3.4 - fw)}" fill="none" stroke="#b47609" stroke-width=".16" opacity=".85"/>`
    : `<rect x="3.3" y="3.3" width="56.4" height="81.4" rx="2.7" fill="none" stroke="${W}" stroke-width=".22" opacity=".4"/>`;
  const bx = 50.8;
  const badge = special
    ? `<path d="${starPath(bx, 11, 7.5, 6.25, 14)}" fill="url(#foil${id})" stroke="#b47609" stroke-width=".18" stroke-linejoin="round"/><circle cx="${bx}" cy="11" r="5.45" fill="${W}"/>`
    : `<circle cx="${bx}" cy="11" r="6.5" fill="${W}"/><circle cx="${bx}" cy="11" r="5.7" fill="none" stroke="${sky.b}" stroke-width=".25" opacity=".55"/>`;
  // The title: white, or gold on the biggest days, with an outline in the card's ink so it reads on any sky.
  const ty = 53.6, title = `class="fit" data-max="50" x="31.5" font-size="6.3" font-weight="700" text-anchor="middle"`;

  return `<svg class="card" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 63 88" width="63mm" height="88mm" font-family="Fredoka" data-n="${n}">
  <defs>
    <linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky.a}"/><stop offset=".56" stop-color="${sky.b}"/><stop offset=".86" stop-color="${sky.c}"/></linearGradient>
    <linearGradient id="gold${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".45" stop-color="${Y}"/><stop offset="1" stop-color="${Y2}"/></linearGradient>
    <linearGradient id="foil${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e39d18"/><stop offset=".14" stop-color="#ffd84a"/><stop offset=".27" stop-color="#fff6c2"/><stop offset=".4" stop-color="#ffc530"/><stop offset=".58" stop-color="#d48a10"/><stop offset=".76" stop-color="#ffd84a"/><stop offset=".88" stop-color="#fff6c2"/><stop offset="1" stop-color="#eda51c"/></linearGradient>
    <clipPath id="low${id}"><rect x="0" y="51.9" width="63" height="4"/></clipPath>
    <clipPath id="clip${id}"><rect x="2.5" y="2.5" width="58" height="83" rx="3.4"/></clipPath>
  </defs>
  <rect width="63" height="88" fill="${W}"/>
  <g clip-path="url(#clip${id})">
    <rect x="2.5" y="2.5" width="58" height="83" fill="url(#sky${id})"/>
    <g fill="${W}"><circle cx="${f(8 + rnd() * 10)}" cy="${f(40 + rnd() * 12)}" r="9" opacity=".06"/><circle cx="${f(48 + rnd() * 8)}" cy="${f(30 + rnd() * 14)}" r="7" opacity=".07"/><circle cx="${f(14 + rnd() * 30)}" cy="4" r="11" opacity=".05"/></g>
    ${behind}
    ${special ? `<g fill="${W}" opacity=".13"><path d="M36 2.500h7L15 ${footTop}H8z"/><path d="M47 2.500h2.500L21.500 ${footTop}H19z"/></g>` : ''}
    <circle cx="${cx}" cy="${cy}" r="${f(half + 2.2)}" fill="${W}" opacity=".13"/><circle cx="${cx}" cy="${cy}" r="${f(half - 1.2)}" fill="${W}" opacity=".13"/>
    <g fill="${grand ? Y : W}">${stars}</g>${confetti}
    ${skyline(sky, alone ? 1 : part, footTop)}
    <rect x="2.5" y="${footTop}" width="58" height="${85.5 - footTop}" fill="${W}"/>
  </g>
  ${frame}

  ${LOGO
    ? `<rect x="5.4" y="4.6" width="17.4" height="9.7" rx="2" fill="#fff"/><image href="${LOGO}" x="6.4" y="5.4" width="15.4" height="8.1" preserveAspectRatio="xMidYMid meet"/>`
    : `<text class="fit" data-max="36" x="6.6" y="9.9" font-size="2.65" font-weight="600" letter-spacing=".2" fill="${W}">${esc(mosque.toUpperCase())}</text>`}
  <g${LOGO ? ' transform="translate(0 3.7)"' : ''}>${special
    ? `<g class="tag"><rect x="6.5" y="11.7" width="20" height="4" rx="2" fill="url(#gold${id})" stroke="#b47609" stroke-width=".16"/><path d="${starPath(8.9, 13.7, 1.15, 0.52)}" fill="${sky.ink}"/><text x="10.7" y="14.75" font-size="2.15" font-weight="700" letter-spacing=".14" fill="${sky.ink}">${esc(c.tag.toUpperCase())}</text></g>`
    : LOGO ? '' : `<text x="6.6" y="13.9" font-size="2.1" font-weight="600" letter-spacing=".24" fill="${W}">${DAYS} DAYS OF FAJR</text>`}</g>

  ${badge}
  <text x="${bx}" y="8.3" font-size="1.9" font-weight="700" letter-spacing=".22" text-anchor="middle" fill="${sky.ink}">DAY</text>
  <text x="${bx}" y="14.45" font-size="${n > 9 ? 5.5 : 6}" font-weight="700" text-anchor="middle" fill="${sky.ink}">${n}</text>

  <g class="art" data-box="${win.join(' ')}" transform="translate(${f(cx - half)} ${f(cy - half)}) scale(${f(half / 50)})">${draw(ART[c.art]({ ...sky, n }), sky.ink)}</g>

  <text ${title} y="${ty + 0.55}" fill="${sky.ink}" stroke="${sky.ink}" stroke-width="1.25" stroke-linejoin="round" opacity=".45">${esc(c.title)}</text>
  <text ${title} y="${ty}" fill="${tier >= 2 ? Y : W}" stroke="${sky.ink}" stroke-width="1.25" stroke-linejoin="round" paint-order="stroke">${esc(c.title)}</text>
  ${tier >= 2 ? `<text ${title} y="${ty}" fill="${Y2}" clip-path="url(#low${id})">${esc(c.title)}</text>` : ''}
  <g class="pill"><rect x="10" y="56.8" width="43" height="5.8" rx="2.9" fill="${W}"/><text class="fit" data-max="47" x="31.5" y="60.9" font-size="3.4" font-weight="600" text-anchor="middle" fill="${sky.ink}">${esc(c.line)}</text></g>

  <g fill="${sky.ink}" font-weight="600" font-size="2.2">
    <text x="6.5" y="75.5">Name</text><text x="39.9" y="75.5">Date</text>
  </g>
  <g stroke="${sky.b}" stroke-width=".3" stroke-linecap="round"><path d="M13.500 75.900H37.800M45.800 75.900H56.500"/></g>
  ${emblem}${pips}${bar}${number}
  <text class="fit" data-max="33" x="31.5" y="83.4" font-size="1.95" font-weight="700" letter-spacing=".24" text-anchor="middle" fill="${sky.ink}">${esc(programme().toUpperCase())}</text>${rarity}
</svg>`;
}

/** Turns a line of lesson text into HTML: *stars* become bold, and the ﷺ sign gets the Arabic font. */
const rich = (t) => esc(t).replace(/\*(.+?)\*/g, '<b>$1</b>').replace(/ﷺ/g, '<span class="saw">ﷺ</span>');
const paras = (t) => t.split('\n').map((l) => `<p>${rich(l)}</p>`).join('');
const lines = (t) => t.split('\n').map((l) => `<span>${rich(l)}</span>`).join('');
const BOOK = '<svg viewBox="0 0 10 8" width="2.6mm" height="2.08mm"><path d="M.6 1.3C2.2.6 3.8.7 5 1.6 6.2.7 7.8.6 9.4 1.3v5.4C7.8 6 6.2 6.1 5 7 3.8 6.1 2.2 6 .6 6.7z" fill="none" stroke="currentColor" stroke-width=".9" stroke-linejoin="round"/><path d="M5 1.6V7" stroke="currentColor" stroke-width=".9"/></svg>';

const ARROW = '<svg viewBox="0 0 10 8" width="2.5mm" height="2mm"><path d="M1 4h7M5.3 1.200L8.300 4l-3 2.800" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** The glow behind a lesson's emblem. It grows over the three days: a soft disc, then a ring of dots, then rays. */
function halo(part, full) {
  const cx = 11.3, cy = 10.8;
  const ring = (turn, each) => Array.from({ length: 16 }, (_, i) => { const a = ((i + turn) * Math.PI) / 8; return each(Math.cos(a), Math.sin(a)); }).join('');
  let s = `<circle cx="54" cy="0" r="10" opacity=".08"/><circle cx="${cx}" cy="${cy}" r="8.7" opacity=".16"/>`;
  if (part >= 1 || full) s += ring(0, (x, y) => `<circle cx="${f(cx + x * 9.35)}" cy="${f(cy + y * 9.35)}" r=".32" opacity=".85"/>`);
  if (part >= 2 || full) s += `<g stroke="${W}" stroke-width=".55" stroke-linecap="round" opacity=".7">${ring(0.5, (x, y) => `<path d="M${f(cx + x * 9.7)} ${f(cy + y * 9.7)}L${f(cx + x * 10.45)} ${f(cy + y * 10.45)}"/>`)}</g>`;
  return `<svg class="halo" viewBox="0 0 58 22.4"><g fill="${W}">${s}</g></svg>`;
}
/** A little star to colour in, on the corner of the Arabic words, for when they are known by heart. */
const starToColour = (ink) => `<svg class="star" viewBox="0 0 12 12"><circle cx="6" cy="6" r="5.5" fill="${W}" stroke="${ink}" stroke-width=".7"/><path d="${starPath(6, 6.3, 3.9, 1.75)}" fill="${W}" stroke="${ink}" stroke-width=".6" stroke-linejoin="round"/></svg>`;

/**
 * The back of a day's card: 63 by 88 millimetres, the same size as the front.
 * `size` holds the type sizes and line spacing that were measured to fit, see measure().
 */
function back(n, size = {}) {
  const { lesson, c, kind, li, part, alone } = lessonOf(n);
  const k = KINDS[kind];
  const fin = kind === 'finale';
  const arLen = c.ar ? c.ar.replace(/[ً-ْٰ\n]/g, '').length : 0;

  let body = '';
  if (c.text) body += paras(c.text);
  if (c.chips) body += `<div class="chips">${c.chips.map((x, i) => `<span><i>${i + 1}</i>${esc(x)}</span>`).join('')}</div>`;
  if (c.ar) {
    body += `<div class="ar ${arLen > 28 ? 'long' : arLen < 9 ? 'big' : arLen < 20 ? 'short' : ''}" dir="rtl" lang="ar"${c.arSize ? ` style="font-size:${c.arSize}mm"` : ''}>${starToColour(k.ink)}${c.ar.split('\n').map(esc).join('<br>')}</div>
      <p class="tr">${lines(c.tr)}</p><p class="mean">${lines(c.mean)}</p>${c.note ? `<p class="note">${rich(c.note)}</p>` : ''}`;
  }
  if (c.fact) body += paras(c.fact);
  if (c.ask) body += `<div class="bubble"><span class="lab">Ask a friend</span><p>${rich(c.ask)}</p></div>`;
  if (c.mission) body += `<div class="mission"><span class="tick"></span><span class="lab">Your mission</span><p>${rich(c.mission)}</p></div>`;

  const vars = `--a:${k.a};--b:${k.b};--c:${k.c};--ink:${k.ink};--tint:${k.tint};--soft:${k.soft}${size.lh ? `;--lh:${size.lh}` : ''}`;
  // The last card of a lesson says what is coming, so there is something to look forward to and to guess at.
  const next = part !== 2 || fin ? '' : alone ? `Next: day ${DAYS}, the last card!` : li + 1 < LESSONS.length ? `Next lesson: ${LESSONS[li + 1].title}` : 'Next: a day to look back!';
  const days = fin ? 'THE LAST DAY' : alone ? `ALL ${LESSONS.length} LESSONS` : `LESSON ${li + 1} OF ${LESSONS.length}`;
  const dots = alone ? `<svg viewBox="0 0 10 10" width="2.6mm" height="2.6mm"><path d="${starPath(5, 5.2, 5, 2.2)}" fill="${Y2}"/></svg>`
    : `<i>${[0, 1, 2].map((i) => `<u${i <= part ? ' class="on"' : ''}></u>`).join('')}</i>`;
  return `<div class="back" data-n="${n}" style="${vars}"><div class="in">
    <div class="head">
      ${halo(part, alone)}
      <svg class="ico" viewBox="-7 -7 114 114" font-family="Fredoka">${draw(ART[lesson.art]({ ink: k.ink, pop: k.pop, n }), k.ink)}</svg>
      <div class="meta"><span>${days}</span><span class="day">DAY ${n}</span></div>
      <div class="ttl"><h2${size.ts ? ` style="font-size:${size.ts}mm"` : ''}>${esc(lesson.title)}</h2></div>
    </div>
    <div class="chip">${esc(labelOf(c, kind))}${dots}</div>
    <div class="body"${size.fs ? ` style="font-size:${size.fs}mm"` : ''}><div class="fill">${body}</div></div>
    <div class="foot">
      <div class="src">${BOOK}<span>${esc(c.src || lesson.src)}</span></div>
      ${next ? `<div class="next">${ARROW}<span>${esc(next)}</span></div>` : '<div class="care">Keep this card somewhere clean and safe.</div>'}
    </div>
  </div></div>`;
}

/** Every lesson and where it is from, on plain pages, for the imam and whoever teaches the children. */
function guide() {
  const box = (kind, day, c, lesson) => `<div class="g-box" style="--ink:${KINDS[kind].ink};--tint:${KINDS[kind].tint};--soft:${KINDS[kind].soft}"><span class="g-lab">Day ${day} · ${esc(labelOf(c, kind))}</span>${inner(c, lesson)}</div>`;
  const inner = (c, lesson) => `${c.text ? paras(c.text) : ''}${c.chips ? `<p>${c.chips.join(' · ')}</p>` : ''}${c.ar ? `<p class="g-ar" dir="rtl" lang="ar">${esc(c.ar.replace(/\n/g, ' '))}</p><p><b>${rich(c.tr.replace(/\n/g, ' '))}</b></p><p>${rich(c.mean.replace(/\n/g, ' '))}</p>${c.note ? `<p>${rich(c.note)}</p>` : ''}` : ''}${c.fact ? paras(c.fact) : ''}${c.ask ? `<p><em>Ask a friend:</em> ${rich(c.ask)}</p>` : ''}${c.mission ? `<p><em>Your mission:</em> ${rich(c.mission)}</p>` : ''}<p class="g-src">${esc(c.src || lesson.src)}</p>`;
  const rows = LESSONS.map((lesson, li) => {
    const d = li * 3 + 1;
    return `<section class="g-row"><div class="g-head"><b>${li + 1}</b><h3>${esc(lesson.title)}</h3><span>Days ${d} to ${d + 2}</span></div>
      <div class="g-cards">${lesson.cards.map((c, i) => box(lessonOf(d + i).kind, d + i, c, lesson)).join('')}</div></section>`;
  }).join('');
  const note = (title, from, to) => (to ? `days ${dayOf(title, from)} to ${dayOf(title, to)}` : `day ${dayOf(title, from)}`);
  return `<div class="guide">
    <h1>${DAYS} Days of Fajr: what the cards teach</h1>
    <p class="g-sub">${esc(mosque)} · ${esc(programme())} · for the imam, teachers and parents</p>
    <div class="g-how">
      <p>The back of every card carries a small lesson. There are <b>${LESSONS.length} lessons of three days each</b>, then a day to look back and a last word on day ${DAYS}. Staying on one idea for three mornings gives it time to settle: the child hears it, then learns it, then talks about it.</p>
      <ol>
        <li><b>Day one, the blue card: Did you know?</b> Read it aloud together after Fajr.</li>
        <li><b>Day two, the pink card: Learn it or say it.</b> Say it together a few times. Who can say it by heart? Where the card has Arabic words, the child colours in the little star on their corner once they know them.</li>
        <li><b>Day three, the purple card: Talk about it.</b> The children ask each other the question in pairs, one or two tell the group, and everyone takes the mission home and ticks its box when it is done.</li>
      </ol>
      <p>Every lesson has its own picture. It is large at the top of its three backs, where its glow grows from day to day, and small at the foot of its three fronts, beside three dots that show which of the three days the card is. Laid side by side, the three fronts of a lesson join into one row of mosques. On every front a bar fills up over the ${DAYS} days, with a notch for each week. The third card of a lesson names the next lesson at its foot, to give the children something to look forward to.</p>
      <p>Everything is taken from the Quran, Sahih al-Bukhari and Sahih Muslim, and each card prints its source (hadith numbers follow sunnah.com). Words inside quotation marks are a direct translation; where there are none, the hadith is retold more simply for young children. <b>Please read it all through before printing</b> and change anything you would say differently.</p>
      <p>The cards come in two editions, ${Object.values(EDITIONS).join(' and ')}. The design, the pictures and the lessons are the same in both. What differs is the name printed on the cards and the sheets, and the words on the front of day 11: “First Row Fan” for the men, because the first row is the best row for men, and “Early for Salah” for the women (see Sahih Muslim 440). This guide belongs to <b>${esc(programme())}</b>.</p>
    </div>
    ${rows}
    <section class="g-row"><div class="g-head"><b><svg viewBox="0 0 10 10"><path d="${starPath(5, 5.3, 4.4, 1.95)}" fill="${W}"/></svg></b><h3>${esc(REVIEW.title)}</h3><span>Day ${DAYS - 1} · no new lesson: a day for the quiz below</span></div>
      <div class="g-cards one">${box('review', DAYS - 1, REVIEW, REVIEW)}</div></section>
    <section class="g-row"><div class="g-head"><b><svg viewBox="0 0 10 10"><path d="${starPath(5, 5.3, 4.4, 1.95)}" fill="${W}"/></svg></b><h3>${esc(FINALE.title)}</h3><span>Day ${DAYS}</span></div>
      <div class="g-cards one">${box('finale', DAYS, FINALE, FINALE)}</div></section>
    <section class="g-row g-notes g-quiz"><div class="g-head"><b>?</b><h3>The big quiz</h3><span>for day ${DAYS - 1}, the day to look back, or any other morning</span></div>
      <p>One question for each lesson, in order, and a last one for day ${DAYS}. Ask the whole group, or make two teams. Every answer is on the cards.</p>
      <ol>${QUIZ.map(([q, a]) => `<li><b>${rich(q)}</b> ${rich(a)}</li>`).join('')}</ol></section>
    <section class="g-row g-notes"><div class="g-head"><b>!</b><h3>Notes for the teacher</h3><span>what the cards leave to you</span></div>
      <ul>
        <li><b>Sins wiped away (days ${dayOf('A river at your door', 2)}, ${dayOf('Wudu makes you shine', 1)}, ${dayOf('Every step counts', 1)} and ${dayOf('Ameen with the angels', 1)}).</b> The cards keep the words of the hadith. The scholars explain that these are the smaller sins, and that the major ones need repentance (see Sahih Muslim 233).</li>
        <li><b>Dua in sujud (${note('Closest to Allah', 1, 3)}).</b> The hadith encourages plenty of dua in sujud. The schools differ on the details of making dua inside the obligatory prayer, so the cards leave the how and when to you.</li>
        <li><b>Days ${dayOf('Better than the world', 1)} and ${dayOf('Better than the world', 2)}.</b> That “the two rak‘ahs of Fajr” are the two sunnah rak‘ahs before the obligatory prayer, and that “the two cool prayers” are Fajr and Asr, is the explanation of the scholars. That is why those sentences stand outside the quotation marks.</li>
        <li><b>The angels’ dua (${note('Every step counts', 2)}).</b> Other sahih narrations add: as long as he has not broken his wudu (Sahih al-Bukhari 445).</li>
        <li><b>Day ${dayOf('Isha and Fajr', 2)}.</b> The words of the hadith are “what is in the Isha and the morning prayer”. “In congregation” is how it is understood.</li>
        <li><b>What Allah loves most (${note('What Allah loves most', 1)}).</b> The hadith goes on to a third answer: jihad in the way of Allah. The card keeps to the first two, which a child can act on today. Day ${DAYS} says that the deeds most loved by Allah are those done regularly: one hadith names the deed, the other the way to do it. The question as the card has it, about the deed most loved by Allah, is in Sahih al-Bukhari 527 and in Sahih Muslim 85c on sunnah.com; the first narration in Sahih Muslim asks which deed is best.</li>
        <li><b>After every prayer (${note('After every prayer', 1, 3)}).</b> In the story of the poor companions the words are “thirty-three times”. That it is thirty-three of each is in Sahih Muslim 597, which counts ninety-nine and completes one hundred with: La ilaha illallah, wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa huwa ‘ala kulli shay’in qadir. Whoever says this is forgiven, even if the sins are like the foam of the sea.</li>
        <li><b>Before you sleep (${note('Before you sleep', 1, 3)}).</b> Imam an-Nawawi explains, in Riyad as-Salihin, that what is disliked after Isha is ordinary talk that there is no need for. Talk about good, such as learning, or talking with a guest or with someone who needs something, is not disliked. In the dua, sleep is spoken of as a death and waking as a return to life: the waking-up dua of day ${dayOf('The three knots', 2)} answers it. Young children may need this said gently.</li>
        <li><b>Ameen (${note('Ameen with the angels', 1, 3)}).</b> The cards do not say whether Ameen is said aloud or quietly, because the schools differ. Follow the practice of your masjid.</li>
        <li><b>He and him.</b> Inside quotation marks the words stay as the hadith has them. Everywhere else the cards are worded for boys and girls alike, and the two editions carry the same lessons.</li>
      </ul></section>
    <section class="g-row g-notes"><div class="g-head"><b>+</b><h3>Printing the cards</h3><span>for whoever prints and cuts them</span></div>
      <ul>
        <li><b>Which file.</b> “Print by day” has two pages for each day: nine fronts of that day’s card, then their nine backs. Print the pair once for every nine children. “Full set” has one of each card on ${Math.ceil(DAYS / 9)} sheets, for a single set or a sample.</li>
        <li><b>Two editions.</b> ${Object.values(EDITIONS).join(' and ')} have their own files. The name of the edition is printed at the foot of every card, on the white band, so the two piles can be told apart.</li>
        <li><b>One sheet first.</b> The proof sheet has six of the cards and, printed on it, three things to check: the size, the two sides and the colours. Print it on the card you mean to use, before all the others.</li>
        <li><b>Paper.</b> A4, thick white card that is not glossy, so that the children can write on it: 300 gsm at a print shop, or the thickest your own printer takes.</li>
        <li><b>Size.</b> Print at 100% (“actual size”), never “fit to page”. The line at the foot of every sheet then measures 100 mm. The cards are 63 by 88 mm, the size of ordinary playing cards, so they fit card sleeves and albums.</li>
        <li><b>Both sides.</b> Print the page of fronts, then the page of backs on the other side of the same sheet, turning the paper over on its long edge. Held up to the light, each back should sit behind its own front.</li>
        <li><b>Cutting.</b> Cut along the short marks in the margins: four cuts across and four down. Keep the sheets in day order, and the piles of cards come out in day order too.</li>
        <li><b>At a print shop.</b> Hand over the print order page with the files: it lists the card, the settings and how many of each page. The PDF files can be sent as they are; they are sharp at any size. The folder of pictures has every front and back on its own, at about 600 dots per inch.</li>
        <li><b>For each child.</b> At the start, one collector chart to colour in day by day, one letter for parents and one card box. On day ${DAYS}, one certificate.</li>
        <li><b>The card box.</b> One sheet for each child, to cut out, fold and glue at home. It holds all ${DAYS} cards.</li>
        <li><b>The poster.</b> For the noticeboard, a week or two before you start. Write the date and the time of Fajr on it.</li>
        <li><b>The planner.</b> All ${DAYS} days on one page, for whoever hands out the cards: the card of each day, what its back teaches, a line for the date and a box to tick.</li>
      </ul></section>
  </div>`;
}

/** An A4 chart with a circle for each day, for a child to colour in: a row for each week, and the last day on its own. */
function chart() {
  const cells = CARDS.map((c) => {
    const last = c.n === DAYS, col = (c.n - 1) % 7, row = Math.floor((c.n - 1) / 7);
    const x = last ? 105 : 27 + col * 26, y = last ? 262 : 79 + row * 25, k = last ? 1.28 : 1;
    const pink = (col + row) % 2 === 1, ring = pink ? '#ff5fa8' : '#3f7bff', ink = pink ? '#b3156a' : '#1b3fae';
    const top = c.tag
      ? `<path d="${starPath(x, y, 9.6 * k, 8.25 * k, 16)}" fill="#fff6cf" stroke="${Y2}" stroke-width=".6" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${f(6.9 * k)}" fill="${W}" stroke="${Y2}" stroke-width=".35" stroke-dasharray="1 1"/>`
      : `<circle cx="${x}" cy="${y}" r="8.8" fill="${W}" stroke="${ring}" stroke-width=".6" stroke-dasharray="1.5 1.3" stroke-linecap="round"/>`;
    return `${top}<text x="${x}" y="${f(y + 3 * k)}" font-size="${f(8.3 * k)}" font-weight="700" text-anchor="middle" fill="${ink}" opacity=".32">${c.n}</text>
      <text class="fit" data-max="${last ? 40 : 24}" x="${x}" y="${f(y + (last ? 18.6 : 13.9))}" font-size="${last ? 3.6 : 2.7}" font-weight="${last ? 700 : 600}" text-anchor="middle" fill="${ink}">${esc(worded(c).title)}</text>`;
  }).join('');
  const weeks = Array.from({ length: Math.floor((DAYS - 1) / 7) }, (_, row) => `<text transform="translate(12.9 ${79 + row * 25}) rotate(-90)" font-size="2.5" font-weight="700" letter-spacing=".35" text-anchor="middle" fill="#5d6692">WEEK ${row + 1}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="210mm" height="297mm" font-family="Fredoka">
  <defs><linearGradient id="charttop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c3bc9"/><stop offset=".55" stop-color="#5f7bff"/><stop offset="1" stop-color="#ff5fa8"/></linearGradient>
  <clipPath id="chartclip"><rect x="10" y="10" width="190" height="52" rx="8"/></clipPath></defs>
  <rect width="210" height="297" fill="${W}"/>
  <rect x="10" y="10" width="190" height="52" rx="8" fill="url(#charttop)"/>
  <g clip-path="url(#chartclip)" fill="${W}"><circle cx="182" cy="14" r="26" opacity=".1"/><circle cx="24" cy="66" r="20" opacity=".08"/>
    ${[[178, 22, 2.8], [190, 40, 2], [171, 37, 1.5], [186, 54, 1.4], [193, 17, 1.3]].map(([x, y, s]) => `<path d="${sparklePath(x, y, s)}" opacity=".9"/>`).join('')}</g>
  <text x="20" y="32.5" font-size="15.5" font-weight="700" fill="${W}">My ${DAYS} Days of Fajr</text>
  <text class="fit" data-max="150" x="20.3" y="42.5" font-size="5" font-weight="600" letter-spacing=".5" fill="${W}">${esc(`${mosque} · ${programme()}`.toUpperCase())}</text>
  <text x="20.3" y="53" font-size="4.3" font-weight="500" fill="${W}" opacity=".95">Colour in a circle every time you collect a card. Can you collect all ${DAYS}?</text>
  ${weeks}${cells}
  <text x="20" y="263.5" font-size="5" font-weight="600" fill="#1b3fae">My name</text><path d="M42 264.100H86" stroke="#5f7bff" stroke-width=".4" stroke-linecap="round"/>
  <text x="124" y="263.5" font-size="5" font-weight="600" fill="#b3156a">I started on</text><path d="M155.500 264.100H190" stroke="#ff5fa8" stroke-width=".4" stroke-linecap="round"/>
  <text x="105" y="289.5" font-size="2.9" font-weight="600" letter-spacing=".5" text-anchor="middle" fill="#1b3fae" opacity=".8">${esc(programme().toUpperCase())}</text>
</svg>`;
}

/** An A4 certificate for the child who has collected every card. */
function certificate() {
  const sky = GRAND, cx = 105, cy = 75, ink = sky.ink;
  const rnd = seeded(DAYS * 7);
  const rays = Array.from({ length: 20 }, (_, i) => {
    const a = (i * Math.PI) / 10, w = (4.5 * Math.PI) / 180, r = 150;
    return `<path d="M${cx} ${cy}L${f(cx + r * Math.cos(a - w))} ${f(cy + r * Math.sin(a - w))}L${f(cx + r * Math.cos(a + w))} ${f(cy + r * Math.sin(a + w))}z"/>`;
  }).join('');
  let stars = '';
  for (let made = 0, tries = 0; made < 64 && tries < 2000; tries++) {
    const x = 18 + rnd() * 174, y = 17 + rnd() * 90;
    if (Math.hypot(x - cx, y - cy) < 44 || (y < 40 && Math.abs(x - cx) < 64)) continue;
    const col = [Y, W, '#ff9fd0', '#8fc4ff'][Math.floor(rnd() * 4)];
    stars += made % 4 === 0 ? `<path d="${sparklePath(x, y, 1.4 + rnd() * 2.2)}" fill="${Y}"/>`
      : made % 4 === 1 ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.5 + rnd() * 0.6)}" fill="${W}" opacity=".85"/>`
      : `<rect x="${f(x)}" y="${f(y)}" width="3.4" height="1.4" rx=".5" fill="${col}" transform="rotate(${Math.round(rnd() * 180)} ${f(x)} ${f(y)})"/>`;
    made++;
  }
  const rule = (x1, x2, y) => `<path d="M${x1} ${y}H${x2}" stroke="${sky.b}" stroke-width=".5" stroke-linecap="round"/>`;
  const title = `class="fit" data-max="156" x="105" font-size="21" font-weight="700" text-anchor="middle"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="210mm" height="297mm" font-family="Fredoka">
  <defs>
    <linearGradient id="certsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky.a}"/><stop offset=".56" stop-color="${sky.b}"/><stop offset=".9" stop-color="${sky.c}"/></linearGradient>
    <linearGradient id="certfoil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e39d18"/><stop offset=".14" stop-color="#ffd84a"/><stop offset=".27" stop-color="#fff6c2"/><stop offset=".4" stop-color="#ffc530"/><stop offset=".58" stop-color="#d48a10"/><stop offset=".76" stop-color="#ffd84a"/><stop offset=".88" stop-color="#fff6c2"/><stop offset="1" stop-color="#eda51c"/></linearGradient>
    <clipPath id="certclip"><rect x="12" y="12" width="186" height="273" rx="7"/></clipPath>
    <clipPath id="certband"><rect x="12" y="12" width="186" height="113"/></clipPath>
    <clipPath id="certlow"><rect x="0" y="157.3" width="210" height="14"/></clipPath>
  </defs>
  <rect width="210" height="297" fill="${W}"/>
  <g clip-path="url(#certclip)"><g clip-path="url(#certband)">
    <rect x="12" y="12" width="186" height="113" fill="url(#certsky)"/>
    <g fill="#ffe98a" opacity=".17">${rays}</g>
    <circle cx="${cx}" cy="${cy}" r="43" fill="${W}" opacity=".13"/><circle cx="${cx}" cy="${cy}" r="35" fill="${W}" opacity=".13"/>
    ${stars}
    <g transform="translate(-74 0) scale(2)">${skyline(sky, 0, 62.5)}</g>
  </g></g>
  <rect x="13.5" y="13.5" width="183" height="270" rx="5.6" fill="none" stroke="url(#certfoil)" stroke-width="3"/>
  <rect x="12.15" y="12.15" width="185.7" height="272.7" rx="6.9" fill="none" stroke="#b47609" stroke-width=".3"/>
  <rect x="15" y="15" width="180" height="267" rx="4.2" fill="none" stroke="#b47609" stroke-width=".25" opacity=".85"/>

  <text class="fit" data-max="150" x="105" y="28.5" font-size="6.6" font-weight="600" letter-spacing=".6" text-anchor="middle" fill="${W}">${esc(mosque.toUpperCase())}</text>
  <text class="fit" data-max="150" x="105" y="35.6" font-size="4.2" font-weight="600" letter-spacing=".7" text-anchor="middle" fill="${W}">${esc(programme().toUpperCase())}  ·  ${DAYS} DAYS OF FAJR</text>
  <g transform="translate(${cx - 33} ${cy - 33}) scale(.66)">${draw(ART.grand({ ...sky, n: DAYS }), ink)}</g>

  <text x="105" y="141.5" font-size="5.2" font-weight="700" letter-spacing="1.7" text-anchor="middle" fill="#b3156a">CERTIFICATE</text>
  <text ${title} y="164.6" fill="${ink}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round" opacity=".4">Champion of Fajr</text>
  <text ${title} y="163" fill="${Y}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round" paint-order="stroke">Champion of Fajr</text>
  <text ${title} y="163" fill="${Y2}" clip-path="url(#certlow)">Champion of Fajr</text>

  <text x="105" y="183" font-size="6" font-weight="500" text-anchor="middle" fill="#1d2760">This certificate is given to</text>
  ${rule(48, 162, 203)}
  <g font-size="6.4" font-weight="600" text-anchor="middle" fill="${ink}">
    <text x="105" y="216">who prayed Fajr at the masjid for ${DAYS} days</text>
    <text x="105" y="225.5">and collected all ${DAYS} cards. Masha’Allah!</text>
  </g>

  <rect x="30" y="234" width="150" height="29.5" rx="5" fill="#fff9e3" stroke="#ffe69a" stroke-width=".4"/>
  <text x="105" y="242" font-size="4.8" font-weight="500" text-anchor="middle" fill="#1d2760">The Prophet <tspan font-family="Naskh" font-size="5.4">ﷺ</tspan> said:</text>
  <g font-size="5.3" font-weight="700" text-anchor="middle" fill="${ink}">
    <text x="105" y="249.2">“The deeds most loved by Allah are those</text>
    <text x="105" y="255.8">done regularly, even if they are small.”</text>
  </g>
  <text x="105" y="260.8" font-size="3" font-weight="600" letter-spacing=".1" text-anchor="middle" fill="#5d6692">${esc(FINALE.src)}</text>

  <g font-size="4.6" font-weight="600" fill="${ink}"><text x="30" y="276">Date</text><text x="116" y="276">Imam</text></g>
  ${rule(42, 94, 276.6)}${rule(130, 180, 276.6)}
</svg>`;
}

/** A page to send home on the first day: what the fifty days are, and how a parent can help. */
function letter() {
  const emblem = (art, i) => `<svg viewBox="-9 -9 118 118" font-family="Fredoka" style="background:${i % 2 ? '#f23f95' : '#2a5fe8'}">${draw(ART[art]({ ink: i % 2 ? '#a80f57' : '#1a2f9c', pop: i % 2 ? B : K, n: DAYS }), '#1a2f9c', false)}</svg>`;
  const lessons = LESSONS.map((l, i) => `<li>${emblem(l.art, i)}<span><b>${esc(l.title)}</b>Days ${i * 3 + 1} to ${i * 3 + 3}</span></li>`).join('')
    + `<li>${emblem(REVIEW.art, LESSONS.length)}<span><b>${esc(REVIEW.title)}</b>Day ${DAYS - 1}</span></li>`
    + `<li>${emblem(FINALE.art, LESSONS.length + 1)}<span><b>${esc(FINALE.title)}</b>Day ${DAYS}</span></li>`;
  const mini = (n, turn, x) => `<div class="l-card" style="left:${x - 31.5}mm;transform:rotate(${turn}deg) scale(.4)">${card(CARDS[n - 1])}</div>`;
  const kind = (k, day, colour, what) => `<div style="--ink:${KINDS[k].ink};--tint:${KINDS[k].tint};--soft:${KINDS[k].soft}"><b>${day} · ${colour}</b><span>${esc(KINDS[k].label)}</span>${what}</div>`;
  const rnd = seeded(77);
  const stars = Array.from({ length: 16 }, () => `<path d="${sparklePath(f(4 + rnd() * 100), f(3 + rnd() * 38), f(0.7 + rnd() * 1.1))}" opacity="${f(0.5 + rnd() * 0.4)}"/>`).join('');
  return `<div class="sheet letter">
    <div class="l-top">
      <svg class="l-stars" viewBox="0 0 186 44"><g fill="${W}"><circle cx="172" cy="2" r="30" opacity=".1"/><circle cx="14" cy="50" r="22" opacity=".08"/>${stars}</g></svg>
      <div class="l-title"><p>${esc(mosque)} · ${esc(programme())}</p><h1>${DAYS} Days of Fajr</h1><h2>A note for parents</h2></div>
      ${mini(1, -9, 126)}${mini(DAYS / 2, 2, 147)}${mini(DAYS, 11, 168)}
    </div>
    <div class="l-body">
      <p class="l-hi">Assalamu alaykum,</p>
      <p>For the next ${DAYS} days your child is invited to pray Fajr at the masjid. Every morning they come, they are given a card to keep. There are <b>${DAYS} different cards</b> to collect, one for each day, and a chart to colour in at home.</p>
      <h3>What is on the cards</h3>
      <p>The front is the card to collect. The back teaches a little, in words made simple for children: about salah, Fajr and Isha, wudu, dua, dhikr, kindness to parents and the angels. Everything is taken from the Quran, Sahih al-Bukhari and Sahih Muslim, and every card prints where it is from. Each lesson stays for three mornings, so that it has time to settle:</p>
      <div class="l-three">
        ${kind('know', 'Day one', 'blue', 'A hadith or an ayah, told simply.')}
        ${kind('learn', 'Day two', 'pink', 'A few words to learn or to say, some of them in Arabic.')}
        ${kind('talk', 'Day three', 'purple', 'A question to ask, and a small mission to do at home.')}
      </div>
      <h3>How you can help</h3>
      <ol class="l-help">
        <li><b>Read today’s card together.</b> It takes a minute.</li>
        <li><b>Ask about it.</b> On the third day the card has a question. Ask it at the table, and let your child teach you the answer.</li>
        <li><b>Help with the mission,</b> and let your child tick its box.</li>
        <li><b>Colour the chart,</b> one circle for every card.</li>
        <li><b>Early to bed.</b> Getting up for Fajr starts the night before.</li>
        <li><b>Keep the cards together,</b> somewhere clean and safe: they carry the name of Allah and the words of His Messenger ${rich('ﷺ')}.</li>
        <li><b>Come along if you can.</b> Children love to do what they see.</li>
      </ol>
      <h3>The lessons</h3>
      <ul class="l-lessons">${lessons}</ul>
      <div class="l-fill"><span>We start on</span><i></i><span>Fajr at the masjid is at</span><i></i></div>
    </div>
    <p class="l-foot">${esc(programme().toUpperCase())}</p>
  </div>`;
}

/** A poster for the noticeboard, to say that the fifty days are coming. */
function poster() {
  const sky = SKIES[0], ink = sky.ink, cx = 105, cy = 172, base = 131;
  const rnd = seeded(4040);
  const rays = Array.from({ length: 20 }, (_, i) => {
    const a = (i * Math.PI) / 10, w = (4.5 * Math.PI) / 180, r = 260;
    return `<path d="M${cx} ${cy}L${f(cx + r * Math.cos(a - w))} ${f(cy + r * Math.sin(a - w))}L${f(cx + r * Math.cos(a + w))} ${f(cy + r * Math.sin(a + w))}z"/>`;
  }).join('');
  let stars = '';
  for (let made = 0, tries = 0; made < 46 && tries < 3000; tries++) {
    const x = 18 + rnd() * 174, y = 18 + rnd() * 222;
    if ((y < 126 && Math.abs(x - cx) < 88) || (y > 124 && y < 238 && Math.abs(x - cx) < 96 - (y > 215 ? 40 : 0))) continue;
    stars += made % 3 ? `<path d="${sparklePath(f(x), f(y), f(1.2 + rnd() * 2.4))}" fill="${made % 2 ? W : Y}" opacity="${f(0.7 + rnd() * 0.3)}"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.4 + rnd() * 0.6)}" fill="${W}" opacity=".8"/>`;
    made++;
  }
  const title = (y, fill) => {
    const t = `class="fit" data-max="158" x="105" font-size="37" font-weight="700" text-anchor="middle"`;
    return (word) => `<text ${t} y="${y + 2.6}" fill="${ink}" stroke="${ink}" stroke-width="6.4" stroke-linejoin="round" opacity=".45">${word}</text><text ${t} y="${y}" fill="${fill}" stroke="${ink}" stroke-width="6.4" stroke-linejoin="round" paint-order="stroke">${word}</text>`;
  };
  // Five cards held like a hand of cards: [day, turn, across, down].
  const fan = [[1, -18, -50, 9], [43, 18, 50, 9], [DAYS / 2, -9, -26, 2.4], [9, 9, 26, 2.4], [DAYS, 0, 0, 0]]
    .map(([n, turn, dx, dy]) => `<div class="p-card" style="left:${f(cx + dx - 31.5)}mm;top:${f(cy + dy - 44)}mm;transform:rotate(${turn}deg) scale(.9)"><i></i><div>${card(CARDS[n - 1])}</div></div>`).join('');
  const rule = (x1, x2, y) => `<path d="M${x1} ${y}H${x2}" stroke="${sky.b}" stroke-width=".5" stroke-linecap="round"/>`;
  return `<div class="sheet poster">
  <svg class="bg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" font-family="Fredoka">
    <defs>
      <linearGradient id="postersky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky.a}"/><stop offset=".55" stop-color="${sky.b}"/><stop offset=".92" stop-color="${sky.c}"/></linearGradient>
      <clipPath id="posterclip"><rect x="12" y="12" width="186" height="273" rx="7"/></clipPath>
    </defs>
    <rect width="210" height="297" fill="${W}"/>
    <g clip-path="url(#posterclip)">
      <rect x="12" y="12" width="186" height="${base * 2 - 12}" fill="url(#postersky)"/>
      <g fill="${W}" opacity=".075">${rays}</g>
      <g fill="${W}"><circle cx="${cx}" cy="${cy}" r="92" opacity=".07"/><circle cx="${cx}" cy="${cy}" r="66" opacity=".08"/></g>
      ${stars}
      <g transform="translate(-74 0) scale(2)">${skyline(sky, 0, base)}</g>
    </g>
    <rect x="12.6" y="12.6" width="184.8" height="271.8" rx="6.4" fill="none" stroke="${sky.b}" stroke-width=".5" opacity=".5"/>
    <text class="fit" data-max="160" x="105" y="26.6" font-size="7.4" font-weight="600" letter-spacing=".7" text-anchor="middle" fill="${W}">${esc(mosque.toUpperCase())}</text>
    <text class="fit" data-max="160" x="105" y="33.7" font-size="4.7" font-weight="600" letter-spacing=".8" text-anchor="middle" fill="${Y}">${esc(programme().toUpperCase())}</text>
    ${title(66, Y)(`${DAYS} Days`)}${title(101, W)('of Fajr')}
    <rect x="24" y="109.5" width="162" height="13" rx="6.5" fill="${W}"/>
    <text class="fit" data-max="150" x="105" y="118.7" font-size="7.8" font-weight="600" text-anchor="middle" fill="${ink}">Come to Fajr. Collect a card every morning!</text>
    <g font-weight="600" text-anchor="middle" fill="${ink}">
      <text x="105" y="270.6" font-size="5.4">${DAYS} cards to collect  ·  a little lesson on every card  ·  a certificate on day ${DAYS}</text>
    </g>
    <g font-size="5" font-weight="600" fill="${ink}"><text x="26" y="280.4">We start on</text><text x="104" y="280.4">Fajr at the masjid is at</text></g>
    ${rule(56, 98, 281)}${rule(158, 186, 281)}
  </svg>
  ${fan}
  </div>`;
}

/**
 * A box for the fifty cards, to cut out, fold and glue: the back, a side, the front and the other side in a row,
 * with a lid above the back and a floor below it. Inside it is 67 by 92 millimetres, and 22 deep:
 * fifty cards on thick card make a pile of 15 to 19 millimetres.
 */
function box() {
  const sky = SKIES[0], ink = sky.ink;
  const x0 = 10, glue = 12, wide = 67, deep = 22, high = 92, tuck = 14, flap = 13;
  const xB = x0 + glue, xS = xB + wide, xF = xS + deep, xT = xF + wide, xR = xT + deep;
  const yT = 71, yB = yT + high, mid = xF + wide / 2;
  // The line to cut along, clockwise from where the lid meets the back.
  const tongue = (x1, x2, y, dir) => `L${x1} ${y}L${x1 + (x2 > x1 ? 1 : -1)} ${y + dir * 6}Q${x1 + (x2 > x1 ? 1.5 : -1.5)} ${y + dir * tuck} ${x1 + (x2 > x1 ? 10 : -10)} ${y + dir * tuck}L${x2 + (x2 > x1 ? -10 : 10)} ${y + dir * tuck}Q${x2 + (x2 > x1 ? -1.5 : 1.5)} ${y + dir * tuck} ${x2 + (x2 > x1 ? -1 : 1)} ${y + dir * 6}L${x2} ${y}`;
  const ear = (x1, x2, y, dir) => `L${x1} ${y}L${x1 + (x2 > x1 ? 2.5 : -2.5)} ${y + dir * flap}L${x2 + (x2 > x1 ? -2.5 : 2.5)} ${y + dir * flap}L${x2} ${y}`;
  const cut = `M${xB} ${yT}${tongue(xB, xS, yT - deep, -1)}L${xS} ${yT}${ear(xS, xF, yT, -1)}L${mid - 8} ${yT}a8 8 0 0 0 16 0L${xT} ${yT}${ear(xT, xR, yT, -1)}`
    + `L${xR} ${yB}${ear(xR, xT, yB, 1)}L${xF} ${yB}${ear(xF, xS, yB, 1)}${tongue(xS, xB, yB + deep, 1)}L${xB} ${yB}L${x0} ${yB - 7}L${x0} ${yT + 7}z`;
  const folds = `M${xB} ${yT}V${yB}M${xS} ${yT}V${yB}M${xF} ${yT}V${yB}M${xT} ${yT}V${yB}M${xB} ${yT}H${xF}M${xT} ${yT}H${xR}M${xB} ${yB}H${xF}M${xT} ${yB}H${xR}M${xB} ${yT - deep}H${xS}M${xB} ${yB + deep}H${xS}`;
  const rnd = seeded(909);
  const sprinkle = (x, y, w, h, count, col = W) => Array.from({ length: count }, () => `<path d="${sparklePath(f(x + 2 + rnd() * (w - 4)), f(y + 2 + rnd() * (h - 4)), f(0.7 + rnd() * 1.1))}" fill="${col}" opacity="${f(0.6 + rnd() * 0.4)}"/>`).join('');
  const side = (x) => `<text transform="translate(${x + deep / 2 + 1.9} ${yT + high / 2}) rotate(-90)" font-size="5.2" font-weight="700" letter-spacing=".9" text-anchor="middle" fill="${W}">${DAYS} DAYS OF FAJR</text>`;
  const title = (y, word) => { const t = `x="${mid}" font-size="10.4" font-weight="700" text-anchor="middle"`; return `<text ${t} y="${y + 0.8}" fill="${ink}" stroke="${ink}" stroke-width="2" stroke-linejoin="round" opacity=".45">${word}</text><text ${t} y="${y}" fill="${W}" stroke="${ink}" stroke-width="2" stroke-linejoin="round" paint-order="stroke">${word}</text>`; };
  const step = (n, y, ...lines) => `<circle cx="${x0 + 4}" cy="${y - 1.7}" r="3.6" fill="#f23f95"/><text x="${x0 + 4}" y="${y}" font-size="4.6" font-weight="700" text-anchor="middle" fill="${W}">${n}</text>${lines.map((l, i) => `<text x="${x0 + 11}" y="${y + i * 5.6}" font-size="4.3" font-weight="500" fill="#1d2760">${l}</text>`).join('')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="210mm" height="297mm" font-family="Fredoka">
  <defs>
    <linearGradient id="boxsky" gradientUnits="userSpaceOnUse" x1="0" y1="${yT}" x2="0" y2="${yB}"><stop offset="0" stop-color="${sky.a}"/><stop offset=".56" stop-color="${sky.b}"/><stop offset=".94" stop-color="${sky.c}"/></linearGradient>
    <clipPath id="boxcut"><path d="${cut}"/></clipPath>
    <clipPath id="boxback"><rect x="${xB}" y="${yT}" width="${wide}" height="${high}"/></clipPath>
    <clipPath id="boxfront"><rect x="${xF}" y="${yT}" width="${wide}" height="${high}"/></clipPath>
  </defs>
  <rect width="210" height="297" fill="${W}"/>
  <text x="${x0}" y="22" font-size="10.5" font-weight="700" fill="${ink}">A box for my Fajr cards</text>
  <text class="fit" data-max="188" x="${x0}" y="29.6" font-size="4.4" font-weight="500" fill="#5d6692">${esc(mosque)} · ${esc(programme())} · print at 100% on thick white card</text>

  <g clip-path="url(#boxcut)">
    <rect x="${x0}" y="${yT - deep - tuck}" width="${xR - x0}" height="${high + (deep + tuck) * 2}" fill="#eef4ff"/>
    <rect x="${xB}" y="${yT}" width="${xR - xB}" height="${high}" fill="url(#boxsky)"/>
    <rect x="${xB}" y="${yT - deep}" width="${wide}" height="${deep}" fill="${sky.a}"/><rect x="${xB}" y="${yB}" width="${wide}" height="${deep}" fill="#f47fba"/>
    ${sprinkle(xB, yT - deep, wide, deep, 9)}${sprinkle(xB, yB, wide, deep, 7)}
    ${sprinkle(xB, yT, wide, 17, 6)}${sprinkle(xB, yT + 56, wide, 15, 4)}${sprinkle(xF, yT + 18, 13, 30, 3)}${sprinkle(xT - 13, yT + 18, 13, 30, 3)}${sprinkle(xS, yT, deep, 14, 2)}${sprinkle(xT, yT, deep, 14, 2)}
    <g clip-path="url(#boxback)"><g transform="translate(${f(xB + wide / 2 - 29 - 2.5)} 0)">${skyline(sky, 0, yB)}</g></g>
    <g clip-path="url(#boxfront)">
      <circle cx="${mid}" cy="${yT + 37}" r="21" fill="${W}" opacity=".13"/><circle cx="${mid}" cy="${yT + 37}" r="16.5" fill="${W}" opacity=".13"/>
      <g transform="translate(${f(xF + wide / 2 - 29 - 2.5)} 0)">${skyline(sky, 1, yB)}</g>
    </g>
  </g>
  <text class="fit" data-max="${wide - 10}" x="${mid}" y="${yT + 14.5}" font-size="3.3" font-weight="600" letter-spacing=".3" text-anchor="middle" fill="${W}">${esc(mosque.toUpperCase())}</text>
  <g transform="translate(${f(mid - 15.5)} ${yT + 21}) scale(.31)">${draw(ART.sunrise({ ...sky, n: 1 }), ink)}</g>
  ${title(yT + 62.5, 'My Fajr Cards')}
  <rect x="${xF + 8}" y="${yT + 67.5}" width="${wide - 16}" height="9.4" rx="4.7" fill="${W}"/>
  <text x="${xF + 12}" y="${yT + 73.6}" font-size="3.1" font-weight="600" fill="${ink}">Name</text><path d="M${xF + 22} ${yT + 74.2}H${xT - 12}" stroke="${sky.b}" stroke-width=".3" stroke-linecap="round"/>

  <text x="${xB + wide / 2}" y="${yT + 26}" font-size="7.2" font-weight="700" text-anchor="middle" fill="${W}">${DAYS} Days of Fajr</text>
  <text x="${xB + wide / 2}" y="${yT + 36}" font-size="3.9" font-weight="600" text-anchor="middle" fill="${W}">Keep your cards together,</text>
  <text x="${xB + wide / 2}" y="${yT + 41.4}" font-size="3.9" font-weight="600" text-anchor="middle" fill="${W}">somewhere clean and safe.</text>
  <text x="${xB + wide / 2}" y="${yT + 51}" font-size="2.9" font-weight="600" letter-spacing=".45" text-anchor="middle" fill="${W}">${esc(programme().toUpperCase())}</text>
  ${side(xS)}${side(xT)}
  <text transform="translate(${x0 + glue / 2 + 1.3} ${yT + high / 2}) rotate(-90)" font-size="3.6" font-weight="600" letter-spacing=".5" text-anchor="middle" fill="#7f8bc4">GLUE HERE</text>

  <path d="${folds}" fill="none" stroke="${W}" stroke-width=".3" stroke-dasharray="1.6 1.2" opacity=".9"/>
  <path d="M${xB} ${yT - deep}H${xS}M${xB} ${yB + deep}H${xS}M${xB} ${yT}V${yB}" fill="none" stroke="#7f8bc4" stroke-width=".3" stroke-dasharray="1.6 1.2"/>
  <path d="${cut}" fill="none" stroke="#1d2760" stroke-width=".3" stroke-linejoin="round"/>

  <text x="${x0}" y="213" font-size="6.4" font-weight="700" fill="${ink}">How to make it</text>
  ${step(1, 224, 'Cut out the box along the dark line. Ask a grown-up to help.')}
  ${step(2, 234, 'Fold along every dotted line, so that the pictures stay on the outside.', 'For neat folds, first press along each line with a ruler and an empty pen.')}
  ${step(3, 249.6, 'Put glue on the tab that says “glue here”, and stick it inside the far side.')}
  ${step(4, 259.6, 'At the bottom, fold in the two small flaps, then tuck in the pink floor.')}
  ${step(5, 269.6, 'Put your cards in. Fold in the two small flaps at the top and tuck in the lid.')}
  ${ruler(x0, 280.2)}
  <text x="105" y="287" font-size="2.9" font-weight="600" letter-spacing=".5" text-anchor="middle" fill="#1b3fae" opacity=".8">${esc(programme().toUpperCase())}</text>
</svg>`;
}

// ---------- pages ----------
const css = `
${fontFaces('Fredoka', 'fredoka-latin')}
@page { size: 210mm 297mm; margin: 0; }
* { box-sizing: border-box; margin: 0; }
html, body { background: #fff; font-family: Fredoka, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
svg { display: block; }
.sheet { position: relative; width: 210mm; height: 297mm; overflow: hidden; break-after: page; }
.sheet .grid { position: absolute; left: 10.500mm; top: 16.500mm; display: grid; grid-template-columns: repeat(3, 63mm); grid-auto-rows: 88mm; }
.sheet .marks { position: absolute; inset: 0; width: 210mm; height: 297mm; }
.sheet .tip { position: absolute; top: 6mm; left: 0; right: 0; text-align: center; font-size: 7pt; font-weight: 500; color: #5d6692; white-space: nowrap; }
.sheet .grid > .gap { width: 63mm; height: 88mm; }
${fontFaces('Naskh', 'noto-naskh-arabic')}
.back { position: relative; width: 63mm; height: 88mm; background: #fff; overflow: hidden; color: #1d2760; text-align: center; }
.back .in { position: absolute; left: 2.5mm; top: 2.5mm; width: 58mm; height: 83mm; border-radius: 3.4mm; overflow: hidden; background: var(--tint); display: flex; flex-direction: column; }
.back .head { position: relative; flex: none; height: 22.4mm; padding: 2.6mm 3.2mm 0 22.4mm; color: #fff; text-align: left; background: linear-gradient(112deg, var(--a), var(--b) 58%, var(--c)); }
.back .halo { position: absolute; left: 0; top: 0; width: 58mm; height: 22.4mm; }
.back .ico { position: absolute; left: 2.6mm; top: 2.1mm; width: 17.4mm; height: 17.4mm; }
.back .meta { position: relative; display: flex; justify-content: space-between; align-items: center; height: 4.3mm; font-size: 1.95mm; font-weight: 600; letter-spacing: .18mm; white-space: nowrap; }
.back .day { height: 4.3mm; line-height: 4.3mm; padding: 0 2.1mm; border-radius: 2.15mm; background: #fff; color: var(--ink); font-size: 2.3mm; font-weight: 700; letter-spacing: .14mm; }
.back .ttl { position: relative; display: flex; align-items: center; height: 11.6mm; margin-top: .5mm; }
.back h2 { flex: 1; min-width: 0; max-height: 11.6mm; overflow: hidden; font-size: 4.9mm; font-weight: 700; line-height: 1.06; text-wrap: balance; }
.back .chip { position: relative; flex: none; align-self: center; display: flex; align-items: center; gap: 1.5mm; height: 5.6mm; margin-top: -2.8mm; padding: 0 2.8mm; border-radius: 2.8mm; background: #fff; border: .3mm solid var(--soft); color: var(--ink); font-size: 2.4mm; font-weight: 700; letter-spacing: .2mm; text-transform: uppercase; white-space: nowrap; }
.back .chip i { display: flex; gap: .7mm; }
.back .chip u { width: 1.6mm; height: 1.6mm; border-radius: 50%; background: #fff; border: .25mm solid var(--ink); }
.back .chip u.on { background: var(--ink); }
.back .body { flex: 1; min-height: 0; margin: 1.7mm 3.3mm 1.3mm; display: flex; align-items: center; font-size: 4.3mm; }
.back .fill { width: 100%; }
.back .fill > * + * { margin-top: .5em; }
.back p { line-height: var(--lh, 1.23); font-weight: 500; text-wrap: balance; }
.back b { font-weight: 700; color: var(--ink); }
.back .saw { font-family: Naskh; font-weight: 500; font-size: 1.1em; line-height: 0; }
.back .lab { display: block; font-size: 2.3mm; font-weight: 700; letter-spacing: .2mm; text-transform: uppercase; color: var(--ink); }
.back .ar { position: relative; padding: .3em .3em .1em; border-radius: 2.4mm; background: #fff; border: .3mm solid var(--soft); color: var(--ink); font-family: Naskh; font-size: 5.2mm; font-weight: 600; line-height: 1.62; text-wrap: balance; }
.back .ar.long { font-size: 5mm; }
.back .ar.short { font-size: 6.5mm; }
.back .ar.big { font-size: 10mm; line-height: 1.2; padding: .34em .3em .12em; }
.back .star { position: absolute; right: -2.4mm; top: -1.4mm; width: 5.6mm; height: 5.6mm; }
.back .tr { font-weight: 700; color: var(--ink); }
.back .tr span, .back .mean span { display: block; }
.back .mean { margin-top: .32em; font-size: .9em; }
.back .note { font-size: .9em; font-weight: 600; color: var(--ink); }
.back .chips { display: flex; flex-wrap: wrap; justify-content: center; gap: .32em; }
.back .chips span { display: flex; align-items: center; gap: .28em; padding: .2em .55em .2em .22em; border-radius: 1em; background: #fff; border: .3mm solid var(--soft); font-size: .86em; font-weight: 600; color: var(--ink); }
.back .chips i { width: 1.35em; height: 1.35em; line-height: 1.35em; border-radius: 50%; background: var(--ink); color: #fff; font-style: normal; font-size: .82em; font-weight: 700; }
.back .bubble, .back .mission { position: relative; padding: .42em .6em .52em; border-radius: 2.6mm; text-align: left; }
.back .bubble { background: #fff; border: .35mm solid var(--soft); }
.back .bubble::after { content: ''; position: absolute; left: 5.2mm; bottom: -1.28mm; width: 2.1mm; height: 2.1mm; background: #fff; border-right: .35mm solid var(--soft); border-bottom: .35mm solid var(--soft); transform: rotate(45deg); }
.back .bubble p { margin-top: .2em; font-weight: 600; text-wrap: pretty; }
.back .bubble:last-child { margin-bottom: 1.5mm; }
.back .mission { margin-top: .8em; background: #fff1b8; }
.back .mission .lab { color: #7a4600; }
.back .mission p { margin-top: .2em; padding-right: .3em; text-wrap: pretty; }
.back .tick { position: absolute; right: 2mm; top: -1.5mm; width: 5.2mm; height: 5.2mm; border-radius: 1.3mm; background: #fff; border: .4mm solid #a86100; }
.back .foot { flex: none; padding: 0 2.6mm 1.9mm; }
.back .src { display: inline-flex; align-items: center; gap: 1.1mm; height: 4.2mm; padding: 0 2.1mm; border-radius: 2.1mm; background: #fff; border: .25mm solid var(--soft); color: var(--ink); font-size: 1.95mm; font-weight: 600; white-space: nowrap; }
.back .care { height: 2.12mm; margin-top: .7mm; font-size: 1.85mm; line-height: 2.12mm; font-weight: 600; color: var(--ink); }
.back .next { display: flex; justify-content: center; align-items: center; gap: .9mm; height: 2.12mm; margin-top: .7mm; font-size: 1.95mm; line-height: 2.12mm; font-weight: 700; color: var(--ink); white-space: nowrap; }
.guide { color: #1d2760; font-size: 8.1pt; line-height: 1.32; }
.guide h1 { font-size: 19pt; font-weight: 700; color: #1a2f9c; }
.guide .g-sub { margin-top: 1mm; font-size: 9pt; font-weight: 600; color: #a80f57; }
.guide .g-how { margin: 4mm 0 5mm; padding: 3.5mm 4.5mm; border-radius: 3mm; background: #f3f6ff; font-size: 8.6pt; }
.guide .g-how ol { margin: 1.6mm 0 1.6mm 5mm; }
.guide .g-how li { margin-top: .6mm; }
.guide .g-how p + p { margin-top: 1.4mm; }
.guide .g-head b svg { display: inline-block; width: 3.6mm; height: 3.6mm; vertical-align: -.55mm; }
.guide .g-row { break-inside: avoid; margin-top: 3.4mm; }
.guide .g-notes { margin-top: 5mm; break-inside: auto; }
.guide .g-notes .g-head, .guide .g-quiz > p { break-after: avoid; }
.guide .g-notes ul { margin: 1.6mm 0 0 5mm; font-size: 8.6pt; }
.guide .g-notes li { margin-top: .9mm; break-inside: avoid; }
.guide .g-notes li b { color: #1a2f9c; }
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
.guide .g-quiz > p { margin-top: 1.4mm; font-size: 8.6pt; }
.guide .g-quiz ol { margin: 1.2mm 0 0 5mm; columns: 2; column-gap: 8mm; font-size: 8.6pt; }
.guide .g-quiz li { break-inside: avoid; padding-top: .9mm; }
.letter { color: #1d2760; font-size: 10.6pt; line-height: 1.36; }
.letter .l-top { position: absolute; left: 12mm; top: 12mm; width: 186mm; height: 44mm; border-radius: 6mm; overflow: hidden; background: linear-gradient(112deg, #1c3bc9, #5f7bff 55%, #ff5fa8); color: #fff; }
.letter .l-stars { position: absolute; left: 0; top: 0; width: 186mm; height: 44mm; }
.letter .l-title { position: absolute; left: 9mm; top: 6.6mm; }
.letter .l-title p { font-size: 8.4pt; font-weight: 600; letter-spacing: .3mm; text-transform: uppercase; }
.letter .l-title h1 { margin-top: .8mm; font-size: 28pt; font-weight: 700; line-height: 1.12; }
.letter .l-title h2 { font-size: 13pt; font-weight: 600; }
.letter .l-card { position: absolute; top: -22mm; width: 63mm; height: 88mm; border-radius: 3.2mm; overflow: hidden; }
.letter .l-body { position: absolute; left: 14mm; top: 62mm; width: 182mm; }
.letter .l-body b { color: #1a2f9c; }
.letter .l-hi { margin-bottom: 1.4mm; font-size: 12.5pt; font-weight: 700; color: #a80f57; }
.letter h3 { margin: 4.8mm 0 1.5mm; font-size: 13.5pt; font-weight: 700; color: #1a2f9c; }
.letter .l-three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; margin-top: 2.4mm; }
.letter .l-three div { padding: 2.2mm 3mm 2.6mm; border-radius: 3mm; background: var(--tint); border: .3mm solid var(--soft); font-size: 10pt; }
.letter .l-three b { display: block; font-size: 7.4pt; letter-spacing: .25mm; text-transform: uppercase; color: var(--ink); }
.letter .l-three span { display: block; font-size: 12.5pt; font-weight: 700; color: var(--ink); }
.letter .l-help { padding: 0; list-style: none; counter-reset: help; columns: 2; column-gap: 7mm; }
.letter .l-help li { position: relative; break-inside: avoid; padding: 0 0 2.4mm 8mm; counter-increment: help; }
.letter .l-help li::before { content: counter(help); position: absolute; left: 0; top: .3mm; width: 5.6mm; height: 5.6mm; border-radius: 50%; background: #f23f95; color: #fff; text-align: center; font-size: 9pt; font-weight: 700; line-height: 5.6mm; }
.letter .l-lessons { display: grid; grid-template-columns: repeat(5, 1fr); gap: 3.2mm 2.4mm; padding: 0; list-style: none; }
.letter .l-lessons li { display: flex; align-items: center; gap: 1.7mm; font-size: 7.8pt; line-height: 1.18; color: #5d6692; }
.letter .l-lessons svg { flex: none; width: 10mm; height: 10mm; border-radius: 50%; }
.letter .l-lessons b { display: block; font-size: 8.8pt; }
.letter .l-fill { display: flex; align-items: flex-end; gap: 2.5mm; margin-top: 6.5mm; font-weight: 600; color: #1a2f9c; }
.letter .l-fill i { flex: 1; height: 5mm; border-bottom: .35mm solid #5f7bff; }
.letter .l-foot { position: absolute; left: 0; right: 0; bottom: 7.5mm; text-align: center; font-size: 7pt; font-weight: 600; letter-spacing: .5mm; color: #1b3fae; opacity: .8; }
.letter .saw { font-family: Naskh; font-size: 1.1em; line-height: 0; }
.poster .bg { position: absolute; left: 0; top: 0; width: 210mm; height: 297mm; }
.proof { grid-column: 1 / 4; width: 189mm; height: 88mm; padding: 5mm 6mm 4mm; color: #1d2760; font-size: 10.2pt; line-height: 1.32; }
.proof .pr-in { height: 100%; padding: 4mm 6mm; border: .4mm solid #cfe0ff; border-radius: 4mm; background: #f6f9ff; }
.proof h2 { font-size: 15pt; font-weight: 700; line-height: 1.15; color: #1a2f9c; }
.proof h2 span { margin-left: 3mm; font-size: 9.6pt; font-weight: 600; color: #a80f57; }
.proof b { color: #1a2f9c; }
.proof code { font-family: inherit; font-weight: 600; color: #a80f57; }
.proof ol { list-style: none; margin-top: 3mm; padding: 0; counter-reset: pr; }
.proof li { position: relative; padding: 0 0 2.6mm 8.4mm; counter-increment: pr; }
.proof li::before { content: counter(pr); position: absolute; left: 0; top: -.1mm; width: 5.8mm; height: 5.8mm; border-radius: 50%; background: #f23f95; color: #fff; text-align: center; font-size: 9pt; font-weight: 700; line-height: 5.8mm; }
.proof .pr-rule { width: 150mm; height: 5mm; margin: .6mm 0 .2mm; }
.proof .pr-ok { display: flex; align-items: center; gap: 2.4mm; font-weight: 600; color: #1a2f9c; }
.proof .pr-ok i { flex: none; width: 5mm; height: 5mm; border-radius: 1.2mm; background: #fff; border: .4mm solid #1a2f9c; }
.proof .pr-lab { margin: 4.2mm 0 .8mm; font-size: 7.4pt; font-weight: 700; letter-spacing: .25mm; text-transform: uppercase; color: #a80f57; }
.proof .pr-fill { display: flex; align-items: flex-end; gap: 2mm; }
.proof .pr-fill i { flex: 1; height: 7mm; border-bottom: .35mm solid #5f7bff; }
.proof .pr-set span { white-space: nowrap; }
.proof .pr-fill i.long { flex: 2.4; }
.order, .plan { padding: 12mm 14mm 0; color: #1d2760; font-size: 9.3pt; line-height: 1.33; }
.plan { padding: 12mm 11.5mm 0; }
.order h1, .plan h1 { font-size: 21pt; font-weight: 700; line-height: 1.1; color: #1a2f9c; }
.order .o-sub, .plan .o-sub { margin-top: 1mm; font-weight: 600; color: #a80f57; }
.order .o-lead { margin-top: 3mm; padding: 2.4mm 4mm; border-radius: 3mm; background: #f3f6ff; }
.order h2 { display: flex; align-items: center; gap: 2.2mm; margin: 4.5mm 0 1.5mm; font-size: 13pt; font-weight: 700; color: #1a2f9c; }
.order h2 i { flex: none; width: 6.2mm; height: 6.2mm; border-radius: 50%; background: #f23f95; color: #fff; font-style: normal; font-size: 9.6pt; line-height: 6.2mm; text-align: center; }
.order b { color: #1a2f9c; }
.order code { font-family: inherit; font-weight: 600; color: #a80f57; white-space: nowrap; }
.order .o-two { display: grid; grid-template-columns: 1fr 60mm; gap: 7mm; align-items: start; margin-top: 2mm; }
.order ul { list-style: none; padding: 0; }
.order .o-ticks li { position: relative; padding: 0 0 1.5mm 7.2mm; }
.order .o-ticks li::before { content: ''; position: absolute; left: 0; top: .3mm; width: 4mm; height: 4mm; border-radius: 1mm; background: #fff; border: .35mm solid #1a2f9c; }
.order table { width: 100%; border-collapse: collapse; font-size: 8.8pt; }
.order th { padding: 1.1mm 2mm; background: #1a2f9c; color: #fff; font-weight: 600; text-align: left; }
.order td { padding: 1mm 2mm; border-bottom: .25mm solid #dfe6fb; }
.order .o-count th, .order .o-count td { text-align: center; }
.order .o-fill { display: flex; align-items: flex-end; gap: 2mm; margin-top: 1.5mm; font-weight: 600; color: #1a2f9c; }
.order .o-fill i { flex: 1; height: 6mm; border-bottom: .35mm solid #5f7bff; }
.order .o-note { font-size: 8.8pt; font-weight: 500; color: #5d6692; }
.order .o-know li { position: relative; padding: 0 0 1.1mm 4.6mm; }
.order .o-know li::before { content: ''; position: absolute; left: .6mm; top: 1.5mm; width: 1.6mm; height: 1.6mm; border-radius: 50%; background: #f23f95; }
.order .o-foot, .plan .o-foot { position: absolute; left: 0; right: 0; bottom: 7.5mm; text-align: center; font-size: 7pt; font-weight: 600; letter-spacing: .5mm; color: #1b3fae; opacity: .8; }
.plan .p-key { display: grid; grid-template-columns: 1fr 1fr; gap: .8mm 6mm; margin-top: 3mm; padding: 2.2mm 4mm; border-radius: 3mm; background: #f3f6ff; font-size: 8.4pt; line-height: 1.3; }
.plan .p-key span { display: flex; align-items: center; gap: 1.6mm; }
.plan .p-key b { color: var(--ink); }
.plan .p-key i, .plan .what em i { flex: none; width: 2.3mm; height: 2.3mm; border-radius: 50%; background: var(--ink); }
.plan s { flex: none; height: 3.7mm; padding: 0 1.7mm; border-radius: 1.85mm; background: #ffe58a; color: #7a4600; font-size: 6.4pt; font-weight: 700; line-height: 3.7mm; text-decoration: none; white-space: nowrap; }
.plan .p-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 0 6mm; margin-top: 2.6mm; }
.plan ol { list-style: none; padding: 0; }
.plan li { display: flex; align-items: center; gap: 2mm; height: 8.6mm; border-bottom: .2mm solid #dfe6fb; }
.plan li.week { border-bottom: .5mm solid #9fb2ee; }
.plan li.head { height: 5.4mm; border-bottom: .35mm solid #1a2f9c; font-size: 6.8pt; font-weight: 700; letter-spacing: .15mm; text-transform: uppercase; color: #1a2f9c; }
.plan .h-box { width: 8.4mm; margin-left: -2.1mm; text-align: center; }
.plan .h-n { width: 7.6mm; margin-left: -2.1mm; text-align: center; }
.plan .h-date { width: 12mm; text-align: center; }
.plan .box { flex: none; width: 4.2mm; height: 4.2mm; border-radius: 1mm; border: .35mm solid #1a2f9c; }
.plan .n { flex: none; width: 7.6mm; height: 5.4mm; border-radius: 2.7mm; background: var(--ink); color: #fff; font-size: 8.6pt; font-weight: 700; line-height: 5.4mm; text-align: center; }
.plan .date { flex: none; width: 12mm; height: 5.2mm; border-bottom: .3mm solid #9fb2ee; text-decoration: none; }
.plan .what { flex: 1; min-width: 0; line-height: 1.17; white-space: nowrap; overflow: hidden; }
.plan .what b { display: flex; align-items: center; gap: 2mm; height: 3.9mm; font-size: 9pt; font-weight: 700; }
.plan .what em { display: flex; align-items: center; gap: 1.2mm; font-style: normal; font-size: 7.3pt; font-weight: 500; color: #5d6692; }
.plan .p-note { margin-top: 2.6mm; font-size: 8.4pt; line-height: 1.33; }
.poster .p-card { position: absolute; width: 63mm; height: 88mm; }
.poster .p-card i { position: absolute; left: 1.3mm; top: 2mm; width: 63mm; height: 88mm; border-radius: 3.2mm; background: #10186b; opacity: .3; }
.poster .p-card div { position: absolute; left: 0; top: 0; width: 63mm; height: 88mm; border-radius: 3.2mm; overflow: hidden; }
`;
/** A line of exactly 100 millimetres with a tick every ten, to check that a page was printed at full size. Drawn in millimetres. */
function ruler(x, y, ink = '#5d6692', label = '100 mm when printed at 100%') {
  let d = `M${x} ${y}h100`;
  for (let k = 0; k <= 10; k++) { const h = k % 5 ? 0.9 : 1.7; d += `M${x + k * 10} ${f(y - h)}v${h}`; }
  return `<path d="${d}" stroke="${ink}" stroke-width=".2" fill="none"/><text x="${x + 102}" y="${y}" font-family="Fredoka" font-size="2.3" font-weight="500" fill="${ink}">${label}</text>`;
}
/** Short lines in the margin to cut by, a faint line between the cards, and the ruler at the foot. `rows` is how many rows of cards the sheet has. */
function marks(rows = 3) {
  let d = '', hair = '';
  for (let k = 0; k <= 3; k++) {
    const x = 10.5 + k * 63, y = 16.5 + k * 88;
    d += `M${x} 10.500v4.500M${x} 282v4.500M4.5 ${y}h4.500M201 ${y}h4.5`;
    if (k > 0 && k < 3) hair += `M${x} 16.500v${rows * 88}`;
    if (k > 0 && k < rows) hair += `M10.5 ${y}h189`;
  }
  return `<svg class="marks" viewBox="0 0 210 297"><path d="${hair}" stroke="#d9ddec" stroke-width=".1" fill="none"/><path d="${d}" stroke="#5d6692" stroke-width=".18" fill="none"/>${ruler(34, 290.6)}</svg>`;
}
const sheet = (cards, tip, rows = 3) => `<div class="sheet"><div class="tip">${esc(tip)}</div><div class="grid">${cards.join('')}</div>${marks(rows)}</div>`;
const doc = (body, title = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${css}</style></head><body>${SHADE_DEFS}${body}</body></html>`;
const HOW = 'print at 100% (no “fit to page”) on thick white card, then cut along the marks';
const FLIP = 'print on the other side of that sheet, turning the paper over on its long edge';
/** A page of backs for a page of fronts. The rows are turned around, so each back lands behind its own front. */
const backCells = (days, sizes) => {
  const cells = [];
  for (let i = 0; i < days.length; i += 3) {
    const row = days.slice(i, i + 3).map((n) => back(n, sizes[n]));
    while (row.length < 3) row.push('<div class="gap"></div>');
    cells.push(...row.reverse());
  }
  return cells;
};
const backSheet = (days, sizes, tip) => sheet(backCells(days, sizes), tip);

// ---------- pages for whoever prints, and whoever hands out the cards ----------
// The proof sheet shows a blue, a pink and a purple card, a gold one and the last; behind them are backs of every kind.
const PROOF_DAYS = [1, 2, 3, 4, 7, DAYS];
/** One sheet to print before all the others: six of the cards and, where the bottom row would be, what to check. */
function proofSheet(sizes) {
  const who = `${mosque} · ${programme()}`;
  const front = `<div class="proof"><div class="pr-in">
    <h2>Proof sheet<span>Print this one first, on the card and with the settings you will use for all the others.</span></h2>
    <ol>
      <li><b>Size.</b> This line must measure exactly 100 mm:
        <svg class="pr-rule" viewBox="0 0 150 5">${ruler(1, 3.9, '#1a2f9c', '100 mm')}</svg>
        If it does not, the page was shrunk or enlarged. Print it again at 100% (“actual size”).</li>
      <li><b>Both sides.</b> Hold the sheet up to the light. Each back should sit behind its own front, and the cut marks of the two sides should meet, to within a millimetre. If they are further out, ask for the second side to be shifted.</li>
      <li><b>Colour and card.</b> Look at it in daylight. Are the blues and pinks bright enough? Is the card stiff enough? Can you write on it in pencil?</li>
    </ol>
    <p class="pr-ok"><i></i>All three are right: print the rest on the same card, with the same settings.</p>
  </div></div>`;
  const behind = `<div class="proof"><div class="pr-in">
    <h2>Proof sheet, the back<span>Behind each card on the other side is its own back.</span></h2>
    <p class="pr-lab">The order</p>
    <p class="pr-set">${['A4', '<b>300 gsm uncoated white card</b>', 'colour', 'both sides, turned over on the long edge', '<b>100%</b> (“actual size”)', 'best quality'].map((t) => `<span>${t}</span>`).join(' · ')}</p>
    <p class="pr-lab">This proof was printed</p>
    <p class="pr-fill"><span>on</span><i></i><span>gsm card, at</span><i class="long"></i><span>on</span><i></i></p>
    <p class="pr-lab">Then</p>
    <p>The cards for everyone are in the file <code>${esc(fileName('print-by-day.pdf'))}</code>. One copy of it makes cards for nine children. The print order page has the rest.</p>
  </div></div>`;
  return sheet([...PROOF_DAYS.map((d) => card(CARDS[d - 1])), front], `${who} · proof sheet, front · ${HOW}`, 2)
    + sheet([...backCells(PROOF_DAYS, sizes), behind], `${who} · proof sheet, back · ${FLIP}`, 2);
}

/** One page for the print shop: which file, which card, which settings, and how many of each page. */
function order() {
  const name = (what) => `<code>…-${what}.pdf</code>`;
  const counts = [1, 2, 3, 4, 5, 6].map((k) => `<tr><td>${k === 1 ? 'up to 9' : `${(k - 1) * 9 + 1} to ${k * 9}`}</td><td>${k}</td><td>${k * DAYS}</td></tr>`).join('');
  const others = [
    ['collector-chart', '100 gsm paper', 'one side, 100%', 'one for each child'],
    ['parent-letter', '100 gsm paper', 'one side, 100%', 'one for each child'],
    ['card-box', '200 to 250 gsm uncoated card', 'one side, 100%', 'one for each child'],
    ['certificate', '250 to 300 gsm uncoated card', 'one side, 100%', `one for each child, for day ${DAYS}`],
    ['poster', 'A3 or larger', 'one side, enlarged to fit', 'one or two'],
    ['lesson-guide', 'plain paper', 'both sides', 'one for each teacher'],
    ['planner', 'plain paper', 'one side', 'one, for whoever hands out the cards'],
    ['full-set', 'as for the cards', 'both sides, 100%', 'only for a single set or a sample'],
  ].map(([what, paper, how, many]) => `<tr><td>${name(what)}</td><td>${paper}</td><td>${how}</td><td>${many}</td></tr>`).join('');
  return `<div class="sheet order">
    <h1>Print order</h1>
    <p class="o-sub">${esc(mosque)} · ${esc(programme())} · for the print shop</p>
    <p class="o-lead">Hand this page over with the files, or read it out at the counter. The cards need thick card, which self-service copiers usually cannot take, so have them printed at the counter.<br>Every file name starts with <code>${esc(fileName(''))}</code> Below, <code>…</code> stands for that.</p>

    <h2><i>1</i>First, one proof sheet</h2>
    <p>${name('proof-sheet')} · One sheet, on the same card and with the same settings as the cards. What to check is printed on it.</p>

    <h2><i>2</i>The cards</h2>
    <p>${name('print-by-day')} · 100 pages: for each day, a page of nine fronts and then a page of their nine backs. <b>One copy makes cards for nine children.</b></p>
    <div class="o-two">
      <ul class="o-ticks">
        <li>A4, <b>300 gsm uncoated white card</b> (250 gsm will also do)</li>
        <li><b>Colour, both sides</b>, turned over on the long edge</li>
        <li><b>100%</b> (“actual size”): no “fit to page”, no “shrink to fit”</li>
        <li><b>Best quality</b>, printed straight from the PDF</li>
        <li>Copies <b>uncollated</b>: all of day 1, then all of day 2, and so on</li>
      </ul>
      <div>
        <table class="o-count"><tr><th>Children</th><th>Copies</th><th>A4 sheets</th></tr>${counts}</table>
        <p class="o-fill"><span>We need</span><i></i><span>copies.</span></p>
      </div>
    </div>

    <h2><i>3</i>Cutting</h2>
    <ul class="o-ticks">
      <li><b>Guillotine along the short marks</b> in the margins: four cuts across and four down.</li>
      <li><b>Keep the sheets in day order</b> while cutting. Each of the nine piles of cards then runs from day 1 to day ${DAYS}, with the cards for each morning together.</li>
    </ul>
    <p class="o-note">Every card has a white edge of 2.5 mm, so a cut that is a millimetre out will not show.</p>

    <h2><i>4</i>The other pages</h2>
    <table><tr><th>File</th><th>Paper</th><th>Print</th><th>How many</th></tr>${others}</table>

    <h2 class="plain">Good to know</h2>
    <ul class="o-know">
      <li>The files are drawn as shapes and type, not as pictures, so they are sharp at any size. Nothing needs to be converted or resized.</li>
      <li>The colours are bright screen colours (RGB). Print makes the blues a little softer. If the printer has a “vivid” or “presentation” setting for RGB colours, try it on the proof sheet.</li>
      <li>Uncoated card can be written on in pencil and pen: the children write their name on the cards and tick the boxes on the backs. Coated or laminated card looks glossier, but cannot be written on.</li>
    </ul>
    <p class="o-foot">${esc(programme().toUpperCase())}</p>
  </div>`;
}

/** One page with every day, for whoever hands out the cards: the card of the day, what its back teaches, and a box to tick. */
function planner() {
  const tone = { know: '#2a5fe8', learn: '#e0257e', say: '#e0257e', talk: '#7c44e0', review: '#7c44e0', finale: '#c47d0a' };
  const row = (plain) => {
    const c = worded(plain), { lesson, kind } = lessonOf(c.n);
    const { c: taught } = lessonOf(c.n);
    const what = kind === 'review' ? 'the big quiz' : kind === 'finale' ? 'the certificates' : labelOf(taught, kind);
    return `<li${c.n % 7 === 0 ? ' class="week"' : ''} style="--ink:${tone[kind]}"><i class="box"></i><b class="n">${c.n}</b><u class="date"></u><span class="what"><b>${esc(c.title)}${c.tag ? `<s>${esc(c.tag)}</s>` : ''}</b><em><i></i>${esc(lesson.title)} · ${esc(what)}</em></span></li>`;
  };
  const half = Math.ceil(DAYS / 2);
  const head = '<li class="head"><span class="h-box">Given</span><span class="h-n">Day</span><span class="h-date">Date</span><span>The card, and what its back teaches</span></li>';
  const key = (kind, text) => `<span style="--ink:${tone[kind]}"><i></i>${text}</span>`;
  return `<div class="sheet plan">
    <h1>The ${DAYS} days at a glance</h1>
    <p class="o-sub">${esc(mosque)} · ${esc(programme())} · for whoever hands out the cards</p>
    <div class="p-key">
      ${key('know', '<b>Did you know?</b> Read the back aloud together.')}
      ${key('learn', '<b>Learn it or say it.</b> Say it together a few times.')}
      ${key('talk', '<b>Talk about it.</b> Ask in pairs, and send the mission home.')}
      <span><s>Gold</s>A gold card for a big day: celebrate it together.</span>
    </div>
    <div class="p-cols"><ol>${head}${CARDS.slice(0, half).map(row).join('')}</ol><ol>${head}${CARDS.slice(half).map(row).join('')}</ol></div>
    <p class="p-note">The line after every seventh day marks the end of a week. Day ${DAYS - 1} has no new lesson: the big quiz is in the lesson guide. On day ${DAYS}, give out the certificates.</p>
    <p class="o-foot">${esc(programme().toUpperCase())}</p>
  </div>`;
}

/** Shrinks any line that is too long for its space, sizes the white pill and gold tag to their words, and fits each picture to its window. */
async function fit(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const t of document.querySelectorAll('text.fit')) {
      const max = +t.dataset.max, len = t.getComputedTextLength();
      if (len > max) t.setAttribute('font-size', (parseFloat(t.getAttribute('font-size')) * max / len).toFixed(3));
    }
    for (const g of document.querySelectorAll('g.pill')) {
      const w = g.querySelector('text').getComputedTextLength() + 6.2, r = g.querySelector('rect');
      r.setAttribute('x', 31.5 - w / 2);
      r.setAttribute('width', w);
    }
    for (const g of document.querySelectorAll('g.tag')) g.querySelector('rect').setAttribute('width', g.querySelector('text').getComputedTextLength() + 6.2);
    // A narrow lantern and a wide crown should look the same size on the card: each fills its window, with room for the sticker's edge.
    for (const g of document.querySelectorAll('g.art')) {
      const [l, t, r, b] = g.dataset.box.split(' ').map(Number), e = g.getBBox(), pad = 3.5;
      const s = Math.min((r - l) / (e.width + pad * 2), (b - t) / (e.height + pad * 2), 0.37);
      g.setAttribute('transform', `translate(${((l + r) / 2 - (e.x + e.width / 2) * s).toFixed(2)} ${((t + b) / 2 - (e.y + e.height / 2) * s).toFixed(2)}) scale(${s.toFixed(4)})`);
    }
  });
}

/**
 * Finds, for the back of each day, the largest type that fits: the lesson's name on one or two lines,
 * and the lesson itself in the space between the top band and the source. Where room is left over,
 * the lines are then set a little further apart, which is easier on young eyes.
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
      const h = b.querySelector('h2'), body = b.querySelector('.body'), fill = b.querySelector('.fill');
      const ts = shrink(h, 4.9, 3, () => h.scrollWidth > h.clientWidth || h.scrollHeight > h.clientHeight + 1);
      const fs = shrink(body, 4.3, 2.2, () => fill.offsetHeight > body.clientHeight);
      let lh = 1.23;
      while (lh < 1.36) {
        b.style.setProperty('--lh', (lh + 0.01).toFixed(2));
        if (fill.offsetHeight > body.clientHeight) break;
        lh = +(lh + 0.01).toFixed(2);
      }
      found[b.dataset.n] = { ts, fs, lh };
    }
    return found;
  });
  await page.close();
  return sizes;
}

/**
 * Writes the print-by-day file with each card stored once and drawn nine times on its sheet, which makes it about six times smaller
 * than when the browser lays out all nine. The browser makes two files, which are never saved: every front and back alone on a
 * small page, and the hundred sheets with only their marks. pdf-lib then draws the cards onto the sheets.
 * `tips(card)` gives the lines at the top of the front and of the back sheet; `to` is where to save.
 */
async function byDay(browser, sizes, tips, to, title) {
  const { PDFDocument } = pdfLib;
  const PT = 72 / 25.4, EDGE = 8; // The card sits 8 px in from the corner of its page: 6 pt, and whole pixels, so the browser does not nudge it.
  const print = async (html) => {
    const page = await browser.newPage();
    await page.setContent(doc(html, title), { waitUntil: 'load' });
    await fit(page);
    const bytes = await page.pdf({ printBackground: true, preferCSSPageSize: true });
    await page.close();
    return bytes;
  };
  const alone = (inner) => `<div style="position:relative;width:67mm;height:92mm;break-after:page"><div style="position:absolute;left:${EDGE}px;top:${EDGE}px">${inner}</div></div>`;
  const ones = await PDFDocument.load(await print(`<style>@page { size: 68mm 93mm; }</style>${CARDS.map((c) => alone(card(c))).join('')}${CARDS.map((c) => alone(back(c.n, sizes[c.n]))).join('')}`), { updateMetadata: false });
  // The sheets are see-through, so that they can lie on top of the cards, as the marks do when the browser lays out a sheet.
  const sheets = await PDFDocument.load(await print(`<style>html, body { background: transparent; }</style>${CARDS.map((c) => tips(c).map((tip) => sheet([], tip)).join('')).join('')}`), { updateMetadata: false });
  if (ones.getPageCount() !== DAYS * 2 || sheets.getPageCount() !== DAYS * 2) throw new Error(`The pages for the print-by-day file came out wrong: ${ones.getPageCount()} cards and ${sheets.getPageCount()} sheets, where there should be ${DAYS * 2} of each.`);

  const made = await PDFDocument.create();
  // The browser rounds the size of a page up to whole dots and hangs what is on it from the top, so the card is measured from the top of the page as it is.
  const top = ones.getPage(0).getHeight() - EDGE * 0.75, cut = { left: EDGE * 0.75, bottom: top - 88 * PT, right: EDGE * 0.75 + 63 * PT, top };
  const faces = await made.embedPages(ones.getPages(), ones.getPages().map(() => cut));
  const lines = await made.embedPages(sheets.getPages());
  const W = 210 * PT, H = 297 * PT;
  for (let d = 0; d < DAYS; d++) {
    for (const side of [0, 1]) {
      const page = made.addPage([W, H]);
      for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) page.drawPage(faces[side * DAYS + d], { x: (10.5 + col * 63) * PT, y: H - (16.5 + (row + 1) * 88) * PT });
      page.drawPage(lines[d * 2 + side], { x: 0, y: 0 });
    }
  }
  made.setTitle(title);
  made.setCreator('Chromium');
  made.setProducer(`${ones.getProducer() || 'Skia/PDF'}, with the pages laid out by pdf-lib`);
  // No object streams: the plainest kind of PDF, which every printer's software reads.
  fs.writeFileSync(to, await made.save({ useObjectStreams: false }));
}

/** Makes every file of one edition, into its own folder. `sizes` are the type sizes of the backs, see measure(). */
async function make(browser, sizes) {
  const dir = path.join(__dirname, edition);
  fs.mkdirSync(dir, { recursive: true });
  const out = (name) => path.join(dir, name);
  const file = fileName;
  const pdf = async (html, name) => {
    const page = await browser.newPage();
    // The title is what a print shop's queue shows: whose cards these are, and which of the files.
    const what = name.slice(file('').length).replace(/\.pdf$/, '').replace(/-/g, ' ');
    await page.setContent(doc(html, `${mosque} · ${programme()} · ${what}`), { waitUntil: 'load' });
    await fit(page);
    await page.pdf({ path: out(name), width: '210mm', height: '297mm', printBackground: true, preferCSSPageSize: true });
    await page.close();
  };
  const days = CARDS.map((c) => c.n);
  const who = `${mosque} · ${programme()}`;

  // One of each card: a page of fronts, then the page of their backs.
  const all = CARDS.map(card);
  const setPages = [];
  for (let i = 0; i < all.length; i += 9) {
    const last = Math.min(i + 9, DAYS);
    setPages.push(sheet(all.slice(i, i + 9), `${who} · cards ${i + 1} to ${last}, front · ${HOW}`));
    setPages.push(backSheet(days.slice(i, i + 9), sizes, `${who} · cards ${i + 1} to ${last}, back · ${FLIP}`));
  }
  await pdf(setPages.join(''), file('full-set.pdf'));

  // For each day, nine of the same card and then nine of its back: print as many pairs of pages as there are children.
  const tips = (c) => [`${who} · Day ${c.n}: ${worded(c).title}, front · ${HOW}`, `${who} · Day ${c.n}, back: ${lessonOf(c.n).lesson.title} · ${FLIP}`];
  if (pdfLib) await byDay(browser, sizes, tips, out(file('print-by-day.pdf')), `${who} · print by day`);
  else {
    console.log('pdf-lib is not installed, so the print-by-day file is about six times larger than it could be. It prints the same.');
    await pdf(CARDS.map((c) => sheet(Array.from({ length: 9 }, () => card(c)), tips(c)[0]) + backSheet(Array(9).fill(c.n), sizes, tips(c)[1])).join(''), file('print-by-day.pdf'));
  }

  await pdf(chart(), file('collector-chart.pdf'));
  await pdf(certificate(), file('certificate.pdf'));
  await pdf(letter(), file('parent-letter.pdf'));
  await pdf(poster(), file('poster.pdf'));
  await pdf(box(), file('card-box.pdf'));
  await pdf(proofSheet(sizes), file('proof-sheet.pdf'));
  await pdf(order(), file('print-order.pdf'));
  await pdf(planner(), file('planner.pdf'));
  await pdf(`<style>@page { margin: 13mm 12mm 12mm; }</style>${guide()}`, file('lesson-guide.pdf'));

  // Pictures: every front and back on its own.
  const allBacks = days.map((n) => back(n, sizes[n]));
  fs.rmSync(out('png'), { recursive: true, force: true });
  fs.mkdirSync(out('png'));
  const one = await browser.newPage({ deviceScaleFactor: 6.3 });
  await one.setContent(doc(`<div id="row" style="display:inline-flex;gap:4mm;padding:4mm;background:#fff">${all.join('')}${allBacks.join('')}</div>`), { waitUntil: 'load' });
  await fit(one);
  const fronts = one.locator('svg.card'), behind = one.locator('.back');
  for (let i = 0; i < DAYS; i++) {
    const name = `png/day-${String(i + 1).padStart(2, '0')}-${worded(CARDS[i]).title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    await fronts.nth(i).screenshot({ path: out(`${name}.png`) });
    await behind.nth(i).screenshot({ path: out(`${name}-back.png`) });
  }
  await one.close();

  // All the cards together, to look over: every back, and every front.
  const wall = async (cells, cols, name) => {
    const page = await browser.newPage({ deviceScaleFactor: 1.5 });
    await page.setContent(doc(`<div id="wall" style="display:inline-grid;grid-template-columns:repeat(${cols},63mm);gap:3mm;padding:5mm;background:#eef1fb">${cells.join('')}</div>`), { waitUntil: 'load' });
    await fit(page);
    await page.locator('#wall').screenshot({ path: out(name) });
    await page.close();
  };
  await wall(allBacks, 6, file('lessons-preview.png'));
  await wall(all, 10, file('preview.png'));
  console.log(`made ${DAYS} cards for ${who}`);
}

async function main() {
  const asked = (process.argv[3] || '').toLowerCase();
  if (asked && !EDITIONS[asked]) throw new Error(`There is no "${asked}" edition: choose from ${Object.keys(EDITIONS).join(', ')}.`);
  const browser = await chromium.launch();
  const sizes = await measure(browser);
  for (const key of asked ? [asked] : Object.keys(EDITIONS)) {
    edition = key;
    await make(browser, sizes);
  }
  await browser.close();
}

// Run as a program, this makes the files. Required from another script, it lends out its parts.
if (require.main === module) main();
else module.exports = { mosque, DAYS, PROGRAMME, EDITIONS, programme, setEdition: (key) => { edition = key; }, worded, CARDS, LESSONS, REVIEW, FINALE, QUIZ, KINDS, SKIES, GRAND, ART, lessonOf, labelOf, tierOf, card, back, chart, certificate, letter, poster, box, guide, proofSheet, order, planner, fileName, ruler, css, doc, sheet, backSheet, fit, measure, draw, seeded, starPath, heartPath, sparklePath, face, P, C, E, R, L, T };
