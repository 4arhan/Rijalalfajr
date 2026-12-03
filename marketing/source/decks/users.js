// Pack 1: for worshippers and families. How check-in works, from the first scan onwards.
const { makeDeck, loadDims } = require('./kit');

(async () => {
  await loadDims();
  const k = makeDeck('Rijal al-Fajr · Guide for worshippers and families');
  const { C } = k;
  let s;
  const P1 = 'PART 1 · GET STARTED', P2 = 'PART 2 · CHECK IN AT FAJR', P3 = 'PART 3 · YOUR FAMILY', P4 = 'PART 4 · KEEP IT GOING', P5 = 'PART 5 · GOOD TO KNOW';

  // ================= introduction =================
  k.section('Introduction');
  s = k.titleSlide({
    kicker: 'A GUIDE FOR WORSHIPPERS AND FAMILIES',
    title: 'How check-in works',
    sub: 'From your first scan to your fortieth dawn: everything you need at Fajr',
    notes: 'This guide is for the people who come to Fajr: worshippers, parents and children. It covers getting started, checking in at the door, bringing the family, what you get afterwards, and your privacy. Mosque admins and volunteers have a separate guide.',
  });
  k.pic(s, 'c-scan.png', { x: 7.25, y: 1.35, h: 5.15, alt: 'The Check in screen: the phone camera pointed at the mosque QR code' });
  k.pic(s, 'c-done.png', { x: 9.45, y: 0.7, h: 5.8, alt: 'Checked in: Fajr checked in at Masjid an-Noor, streak 22 days' });

  k.quote({
    quote: 'Whoever prays the dawn prayer is under the protection of Allah.',
    source: 'Sahih Muslim 657',
    body: 'Rijal al-Fajr helps you keep to Fajr at the mosque, with your family, your friends and your community beside you.',
    notes: 'Start with why. Praying Fajr in congregation is its own reward. The app is only encouragement: it helps you keep going, and lets the people around you keep you company.',
  });

  s = k.content({ kicker: 'OVERVIEW', title: 'In this guide', notes: 'Five short parts. Getting started takes a few minutes and is done once. Checking in is what you do each Fajr. Then your family, what keeps you going, and a few things worth knowing about fair play and privacy.' });
  const parts = [
    ['Rocket', 'Get started', ['Create an account', 'Choose your mosque', 'Add it to your phone']],
    ['ScanLine', 'Check in at Fajr', ['Three ways to check in', 'Scan, choose, done', 'When it is open', 'If it goes wrong']],
    ['Users', 'Your family', ['Children on your account', 'No phone? Still counted']],
    ['Flame', 'Keep it going', ['Streaks and milestones', 'Buddies and squads', 'Your progress', 'Being excused']],
    ['ShieldCheck', 'Good to know', ['Fair play', 'Your privacy', 'Questions people ask']],
  ];
  for (const [i, [ic, t, items]] of parts.entries()) {
    const x = 0.6 + i * 2.475;
    k.card(s, x, 1.6, 2.2, 3.4, { name: t });
    k.num(s, i + 1, x + 0.25, 1.85, 0.5);
    await k.dot(s, ic, x + 1.45, 1.85, 0.5, 'soft');
    k.txt(s, t, { x: x + 0.25, y: 2.58, w: 1.8, h: 0.4, fontSize: 17, bold: true });
    k.txt(s, items.map((it, j) => ({ text: it, options: { bullet: { indent: 12 }, breakLine: j < items.length - 1 } })), { x: x + 0.25, y: 3.12, w: 1.82, h: 2.0, fontSize: 13, color: C.accent6, paraSpaceAfter: 6 });
  }
  k.card(s, 0.6, 5.25, 12.1, 1.08, { fill: C.accent1, t: 88, flat: true, name: 'Who it is for' });
  k.txt(s, 'WHO IT IS FOR', { x: 0.9, y: 5.25, w: 1.6, h: 1.08, fontSize: 11, bold: true, color: C.accent1, charSpacing: 2, valign: 'middle' });
  const who = [['User', 'Worshippers', 'Checking in each Fajr'], ['Baby', 'Parents', 'Bringing the whole family'], ['HeartHandshake', 'Children and elders', 'No phone needed']];
  for (const [i, [ic, t, d]] of who.entries()) {
    const x = 2.75 + i * 3.35;
    await k.dot(s, ic, x, 5.48, 0.62, 'green');
    k.txt(s, t, { x: x + 0.8, y: 5.42, w: 2.4, h: 0.36, fontSize: 16, bold: true });
    k.txt(s, d, { x: x + 0.8, y: 5.77, w: 2.4, h: 0.36, fontSize: 13, color: C.accent6 });
  }
  k.txt(s, 'Running a mosque? See the companion guide for mosque admins and volunteers.', { x: 0.6, y: 6.5, w: 12.1, h: 0.28, fontSize: 13, italic: true, color: C.accent1 });

  // ================= part 1: get started =================
  k.section('Get started');
  s = k.content({
    kicker: P1,
    title: 'Get started in three steps',
    notes: 'Done once, in a few minutes. Open rijalalfajr.app in your phone’s browser and create a free account. Choose your mosque: search for it or tap Mosques near me. Then add the page to your home screen so it opens like an app. Or skip all this and scan the code at your mosque: you sign up there, and it becomes your home mosque.',
  });
  await k.phones3(s, [
    ['u-landing.jpg', 'Create a free account', 'At rijalalfajr.app: a name, an age group, an email and a password.', 'The welcome page with the form to create an account'],
    ['u-find.jpg', 'Choose your mosque', 'Search by name or city, or tap “Mosques near me”.', 'Find a mosque: a search box and a list of mosques'],
    ['u-a2hs.jpg', 'Add it to your home screen', 'Me → Add to your home screen. It then opens like an app.', 'Add to your home screen: four steps for iPhone or Android'],
  ]);

  s = k.content({
    kicker: P1,
    title: 'Find your way around',
    notes: 'Five tabs at the bottom of every screen. One, Today: your streak, today’s Fajr times and your buddies. Two, Mosque: the podium, the community and the prizes at your mosque. Three, Check in: the scanner, and your own card. Four, World: mosques ranked around the world. Five, Me: your family, your progress and your settings.',
  });
  const todayPic = k.pic(s, 'u-today.jpg', { x: 0.55, y: 1.5, h: 5.3, alt: 'The Today screen: 21 days in a row, with the five tabs along the bottom' });
  ['nav.today', 'nav.mosque', 'nav.scan', 'nav.world', 'nav.me'].forEach((b, i) => k.mark(s, todayPic, 'u-today.jpg', 'phone', b, i + 1, 'above'));
  const tabs = [
    ['Today', 'Your streak, today’s Fajr times and your buddies.'],
    ['Mosque', 'The podium, the community and the prizes.'],
    ['Check in', 'The scanner, and your own card.'],
    ['World', 'Mosques ranked around the world.'],
    ['Me', 'Your family, your progress and your settings.'],
  ];
  tabs.forEach(([t, b], i) => k.step(s, i + 1, t, b, 3.95, 1.62 + i * 1.03, 5.4, { d: 0.4, titleSize: 17, bodyH: 0.48 }));
  k.pic(s, 'u-me.jpg', { x: 9.85, y: 1.5, h: 5.3, alt: 'The Me tab: 41 Fajr prayers at the mosque, the last five weeks and badges' });

  // ================= part 2: check in at Fajr =================
  k.section('Check in at Fajr');
  s = k.content({
    kicker: P2,
    title: 'Check-in in one minute',
    notes: 'Four numbers sum it up. The code on the mosque screen changes every 30 seconds. There are three ways to check in. You check in once per Fajr, at any registered mosque. And children need no phone and no account.',
  });
  const stats = [
    ['30 s', 'how often the code on the mosque screen changes'],
    ['3', 'ways to check in: the screen, the poster, or the attendance list'],
    ['1', 'check-in per person per Fajr, at any registered mosque'],
    ['0', 'phones or accounts needed for children'],
  ];
  stats.forEach(([big, label], i) => {
    const x = 0.6 + i * 3.1;
    k.card(s, x, 1.7, 2.8, 2.6, { name: `Stat ${big}` });
    k.txt(s, big, { x: x + 0.3, y: 1.95, w: 2.2, h: 1.0, fontSize: 54, bold: true, color: i === 0 ? C.accent2 : C.accent1 });
    k.txt(s, label, { x: x + 0.3, y: 3.05, w: 2.2, h: 1.05, fontSize: 15 });
  });
  k.card(s, 0.6, 4.65, 12.1, 2.05, { fill: C.accent1, t: 88, flat: true, name: 'Opening hours band' });
  await k.dot(s, 'Clock', 0.95, 5.05, 0.7, 'green');
  k.txt(s, 'Open only around Fajr', { x: 1.95, y: 5.0, w: 5.0, h: 0.4, fontSize: 20, bold: true });
  k.txt(s, 'From shortly before the adhan until sunrise, worked out from your mosque’s location or its own timetable.', { x: 1.95, y: 5.45, w: 5.2, h: 0.95, fontSize: 15, color: C.accent6 });
  [['Opens', '5:17'], ['Adhan', '5:47'], ['Closes', '7:51']].forEach(([label, time], i) => {
    const x = 7.65 + i * 1.62;
    k.card(s, x, 5.05, 1.42, 1.25, { name: `${label} time` });
    k.txt(s, label, { x, y: 5.2, w: 1.42, h: 0.3, fontSize: 13, color: C.accent6, align: 'center' });
    k.txt(s, time, { x, y: 5.52, w: 1.42, h: 0.55, fontSize: 26, bold: true, align: 'center', color: i === 1 ? C.accent2 : C.text1 });
  });
  k.txt(s, 'Example: Birmingham, 28 November', { x: 7.65, y: 6.38, w: 4.7, h: 0.25, fontSize: 11, color: C.accent6 });

  s = k.content({
    kicker: P2,
    title: 'Your Fajr morning, from start to finish',
    notes: 'The whole morning in one picture. Before Fajr you can tap I’m awake so your buddies see you are up. When check-in opens you scan the code at the entrance and tick your children. After the prayer you see your streak and any milestone. At sunrise check-in closes until the next day.',
  });
  await k.lanes(s, [['Before Fajr', ''], ['Check-in opens', '5:17'], ['Adhan and iqamah', '5:47 · 6:07'], ['After the prayer', ''], ['Sunrise', '7:51']], [
    ['UserRound', 'You', [
      'Tap “I’m awake”. Your buddies see you are up.',
      'Arrive, and scan the code at the entrance.',
      'Pray. Your check-in is already done.',
      'See your streak, your milestones and the podium.',
      'Check-in closes until tomorrow’s Fajr.',
    ]],
    ['Baby', 'Your children', [
      'They come with you. No phone needed.',
      'Tick them when you scan, or they show their card.',
      'They pray beside you.',
      'A new star lights on their chart.',
      'Missed a tick? A volunteer can fix it for two days.',
    ]],
    ['Landmark', 'The mosque', [
      'The screen shows when check-in opens.',
      'The code changes every 30 seconds.',
      'The count climbs as names arrive.',
      'Others can say Masha’Allah for your milestone.',
      'The screen shows tomorrow’s time.',
    ]],
  ]);

  s = k.content({
    kicker: P2,
    title: 'Three ways to check in',
    notes: 'Most people scan the code on the mosque screen. Where there is no screen, the mosque hangs a printed poster, which checks that your phone is at the mosque. And if you have no phone, a volunteer ticks your name or scans your card.',
  });
  const ways = [
    ['MonitorSmartphone', 'Scan the mosque screen', 'A tablet or TV by the entrance shows a QR code that changes every 30 seconds. Point your phone camera at it.', 'Best if you have a phone', 'c-screen.jpg'],
    ['Printer', 'Scan the printed poster', 'No screen at your mosque? Scan the poster at the entrance. Your phone shares its location once, to confirm you are there.', 'Where there is no screen', 'poster.jpg'],
    ['ClipboardCheck', 'Be ticked on the list', 'No phone? A volunteer ticks your name on the attendance list, or scans the card you carry.', 'Best for children and elders', null],
  ];
  for (const [i, [ic, title, body, tag, image]] of ways.entries()) {
    const x = 0.6 + i * 4.125;
    k.card(s, x, 1.65, 3.85, 5.1, { name: title });
    k.card(s, x + 0.2, 1.85, 3.45, 2.1, { fill: C.background2, flat: true, r: 0.12, name: `${title} picture` });
    if (image) k.picIn(s, image, { x: x + 0.3, y: 1.9, w: 3.25, h: 2.0 }, title);
    else {
      k.pic(s, 'card2.png', { x: x + 0.35, y: 1.92, h: 1.75, alt: 'A printed member card' });
      k.pic(s, 'card1.png', { x: x + 1.65, y: 2.05, h: 1.8, alt: 'Another printed member card' });
    }
    await k.dot(s, ic, x + 0.3, 4.18, 0.52, 'green');
    k.txt(s, title, { x: x + 0.98, y: 4.27, w: 2.75, h: 0.4, fontSize: 17, bold: true });
    k.txt(s, body, { x: x + 0.3, y: 4.95, w: 3.3, h: 1.2, fontSize: 14, color: C.accent6 });
    k.txt(s, tag, { x: x + 0.3, y: 6.25, w: 3.3, h: 0.3, fontSize: 13, bold: true, color: C.accent1 });
  }

  s = k.content({
    kicker: P2,
    title: 'What you see at the door',
    notes: 'The mosque screen stands by the entrance. One: the code you scan. It changes every 30 seconds, so a photo of it sent to someone at home does not work. Two: how many are at Fajr today, against the mosque’s goal. Three: the latest names as people arrive. Four: the sponsors the mosque thanks.',
  });
  const tab = k.pic(s, 'c-screen.jpg', { x: 0.45, y: 1.6, w: 7.75, alt: 'The mosque screen: a large QR code beside the number of people at Fajr today' });
  ['screen.qr', 'screen.count', 'screen.names', 'screen.thanks'].forEach((b, i) => k.mark(s, tab, 'c-screen.jpg', 'tablet', b, i + 1));
  const screenParts = [
    ['The code you scan', 'New every 30 seconds, so a photo sent home will not work.'],
    ['Today’s count, live', 'Against your mosque’s daily goal.'],
    ['Names as people arrive', 'Yours appears a moment after you check in.'],
    ['Sponsors thanked', 'The people who gave the mosque’s prizes.'],
  ];
  screenParts.forEach(([t, b], i) => k.step(s, i + 1, t, b, 8.6, 1.75 + i * 1.1, 4.1, { d: 0.4, titleSize: 16, bodyH: 0.5 }));
  k.txt(s, 'Point your phone camera at the code, or open the Check in tab in the app.', { x: 8.6, y: 6.15, w: 4.1, h: 0.55, fontSize: 13, italic: true, color: C.accent1 });

  s = k.content({
    kicker: P2,
    title: 'Scan, choose, done',
    notes: 'At Fajr, point your phone camera at the code, or open the Check in tab. If you have children on your account you see everyone and tick who is there. One tap checks them in and shows each streak.',
  });
  const flow = [
    ['c-scan.jpg', 'Scan the code', 'The Check in tab, scanning the mosque code'],
    ['c-family.jpg', 'Tick who is here', 'Who is here: a father and his son, both ticked'],
    ['c-done.jpg', 'Checked in', 'Fajr checked in, with each person’s streak'],
  ];
  for (const [i, [file, cap, alt]] of flow.entries()) {
    const cx = 2.45 + i * 4.22;
    k.pic(s, file, { x: cx - k.wOf(file, 4.75) / 2, y: 1.42, h: 4.75, alt });
    k.num(s, i + 1, cx - 1.2, 6.27, 0.42);
    k.txt(s, cap, { x: cx - 0.66, y: 6.31, w: 2.2, h: 0.36, fontSize: 16, bold: true });
    if (i < 2) await k.arrow(s, cx + 1.88, 3.55);
  }

  s = k.content({
    kicker: P2,
    title: 'New here? Sign up at the door',
    notes: 'You do not need an account before you come. Scan the code with your phone’s own camera. The page knows which mosque you are at. Create an account in seconds and your first Fajr is checked in straight away. The code you scanned is held for ten minutes, so signing up does not make it expire.',
  });
  const firstSteps = [
    ['Scan with your phone’s own camera', 'The link opens the app at that mosque. Nothing to install.'],
    ['Create an account in seconds', 'A name, an age group, an email and a password.'],
    ['The code waits for you', 'It is held for 10 minutes, so signing up never makes it expire.'],
    ['Checked in straight away', 'Your first Fajr counts, and your first milestone shows.'],
  ];
  firstSteps.forEach(([t, b], i) => k.step(s, i + 1, t, b, 0.6, 1.8 + i * 1.2, 5.4));
  k.pic(s, 'c-signup.jpg', { x: 6.3, y: 1.5, h: 5.3, alt: 'Signing up at the mosque: You are at Masjid an-Noor. Create an account or sign in.' });
  await k.arrow(s, 9.18, 3.95);
  k.pic(s, 'c-first.jpg', { x: 9.75, y: 1.5, h: 5.3, alt: 'Fajr checked in, with the milestone First Fajr at the mosque' });

  s = k.content({
    kicker: P2,
    title: 'Checking in from the printed poster',
    notes: 'Some mosques hang a printed poster instead of a screen. Its code never changes, so the app checks that your phone is at the mosque: within 200 metres, or the distance your mosque sets. Your location is checked once and only the distance is kept. If it says you are too far, move closer or use the mosque screen.',
  });
  k.pic(s, 'poster.jpg', { x: 0.5, y: 1.5, h: 5.3, alt: 'The printed check-in poster with its QR code' });
  k.pic(s, 'c-poster-phone.jpg', { x: 5.2, y: 1.5, h: 5.3, alt: 'Checking in from the poster: we check your location once' });
  const posterRows = [
    ['ScanLine', 'Scan it like the screen', 'With your phone camera, after you arrive for Fajr.'],
    ['MapPin', 'Allow your location once', 'It confirms you are at the mosque: within 200 metres.'],
    ['EyeOff', 'Your location is not kept', 'It is checked once; only the distance is saved.'],
    ['MonitorSmartphone', 'Too far? Use the screen', 'Move closer, or scan the mosque screen instead.'],
  ];
  for (const [i, [ic, t, b]] of posterRows.entries()) await k.row(s, ic, t, b, 8.45, 1.8 + i * 1.2, 4.25);

  s = k.content({
    kicker: P2,
    title: 'When check-in is open',
    notes: 'Check-in opens shortly before the adhan, 30 minutes by default, and closes at sunrise. The times come from your mosque’s location and prayer-time method, or from its own timetable. Outside these times the code is refused, and the app tells you when it opens next.',
  });
  k.card(s, 0.6, 1.6, 12.1, 2.55, { name: 'Timeline' });
  k.txt(s, 'Example: Masjid an-Noor, Birmingham, 28 November', { x: 0.95, y: 1.78, w: 6, h: 0.3, fontSize: 12, color: C.accent6 });
  const x0 = 1.2, perMin = 10.9 / 180;
  const at = (h, m) => x0 + ((h - 5) * 60 + m) * perMin;
  s.addShape(k.pres.shapes.LINE, { x: 1.0, y: 3.05, w: 11.3, h: 0, line: { color: 'C9D3CE', width: 2 } });
  s.addShape(k.pres.shapes.ROUNDED_RECTANGLE, { x: at(5, 17), y: 2.9, w: at(7, 51) - at(5, 17), h: 0.3, rectRadius: 0.15, fill: { color: C.accent3, transparency: 45 }, objectName: 'Check-in open' });
  k.txt(s, 'Check-in open', { x: at(6, 30) - 1, y: 2.92, w: 2.6, h: 0.26, fontSize: 12, bold: true, color: C.accent4, align: 'center' });
  const marks = [
    [at(5, 17), '5:17', 'Opens, 30 min before the adhan', C.accent1, 1.9],
    [at(5, 47), '5:47', 'Adhan', C.accent2, 1.1],
    [at(6, 7), '6:07', 'Iqamah', C.accent1, 1.1],
    [at(7, 51), '7:51', 'Sunrise: check-in closes', C.accent5, 1.9],
  ];
  for (const [x, time, label, color, lw] of marks) {
    s.addShape(k.pres.shapes.OVAL, { x: x - 0.14, y: 2.91, w: 0.28, h: 0.28, fill: { color }, line: { color: 'FFFFFF', width: 2 }, objectName: label });
    k.txt(s, time, { x: x - 0.6, y: 2.3, w: 1.2, h: 0.45, fontSize: 20, bold: true, align: 'center' });
    k.txt(s, label, { x: x - lw / 2, y: 3.32, w: lw, h: 0.6, fontSize: 13, color: C.accent6, align: 'center' });
  }
  k.card(s, 0.6, 4.45, 7.15, 2.3, { name: 'Where the times come from' });
  await k.dot(s, 'Timer', 0.9, 4.75, 0.56, 'green');
  k.txt(s, 'Where the times come from', { x: 1.7, y: 4.85, w: 5.8, h: 0.4, fontSize: 17, bold: true });
  k.txt(s, 'Your mosque’s location and its prayer-time method, or the times from its own timetable. Today’s Fajr, iqamah and sunrise are always on your Today screen.', { x: 0.9, y: 5.45, w: 6.6, h: 1.15, fontSize: 14, color: C.accent6 });
  k.card(s, 8.05, 4.45, 4.65, 2.3, { name: 'Outside these times' });
  k.picIn(s, 'closed-user.jpg', { x: 8.25, y: 4.75, w: 4.25, h: 1.7 }, 'Outside Fajr: check-in is closed right now, and when it opens next');

  s = k.content({
    kicker: P2,
    title: 'If something goes wrong',
    notes: 'The six messages you are most likely to see, and what to do. In every case a volunteer can also tick you on the attendance list, so you never lose a Fajr you attended.',
  });
  await k.qa(s, [
    ['CameraOff', '“The camera is blocked”', 'Allow camera access, or scan with your phone’s own camera app. Or show your card to a volunteer.', 'goldSoft'],
    ['TimerOff', '“That code has expired”', 'Scan the screen again: the code changes every 30 seconds.', 'goldSoft'],
    ['Clock', '“Check-in is closed right now”', 'It opens shortly before the adhan and closes at sunrise. The message tells you the next time.', 'goldSoft'],
    ['MapPinOff', '“You seem to be far from the mosque”', 'The poster needs you at the mosque. Move closer, or scan the mosque screen instead.', 'goldSoft'],
    ['WifiOff', 'No signal in the prayer hall', 'Ask a volunteer to tick you on the list. It works without a signal.', 'goldSoft'],
    ['CircleCheck', '“Already checked in today”', 'That is fine: one check-in per Fajr. Your streak is safe.', 'soft'],
  ]);

  // ================= part 3: your family =================
  k.section('Your family');
  s = k.content({
    kicker: P3,
    title: 'Parents check in the whole family',
    notes: 'Add your children in Me. A child needs no phone and no account: only a name and an age group are stored. When you scan, you tick who is with you and everyone is checked in. Each child has their own streak, a star chart in the kids’ view, and a card to show at the door.',
  });
  k.tag(s, ['Parents']);
  k.pic(s, 'c-kids.jpg', { x: 0.55, y: 1.5, h: 5.3, alt: 'A child’s star chart: 18 days in a row' });
  k.pic(s, 'c-kidcard.jpg', { x: 3.55, y: 1.5, h: 5.3, alt: 'A child’s QR card on the parent’s phone' });
  const famRows = [
    ['UserPlus', 'Add your children in Me', 'Just a name and an age group. No phone, no email, no account.'],
    ['ScanLine', 'One scan for everyone', 'You scan and tick who is with you. Everyone is checked in.'],
    ['Sparkles', 'Their own stars and badges', 'The kids’ view shows each child a streak and a star chart.'],
    ['IdCard', 'A card of their own', 'A child can show their card to a volunteer at the door.'],
  ];
  for (const [i, [ic, t, b]] of famRows.entries()) await k.row(s, ic, t, b, 7.05, 1.8 + i * 1.2, 5.65);

  s = k.content({
    kicker: P3,
    title: 'No phone? You still count',
    notes: 'Children who come without a parent, and elders without a phone, are still counted. Anyone with an account can show their own card from the Check in tab and a volunteer scans it. The mosque can print a card for each child on its list. Or a volunteer simply ticks the name. If a tick was missed, a volunteer can put it right for today and the two days before.',
  });
  const noPhone = [
    ['IdCard', 'Show your card', 'Check in → Show my card instead. A volunteer scans it.'],
    ['Printer', 'Carry a printed card', 'The mosque can print a card for each child on its list.'],
    ['ClipboardCheck', 'Be ticked on the list', 'A volunteer finds your name and ticks it at the door.'],
    ['CalendarCheck', 'Missed a tick?', 'A volunteer can put it right for today and the two days before.'],
  ];
  for (const [i, [ic, t, b]] of noPhone.entries()) await k.row(s, ic, t, b, 0.6, 1.8 + i * 1.2, 5.6);
  k.pic(s, 'u-card.jpg', { x: 6.45, y: 1.5, h: 5.3, alt: 'My card: a QR code for each person on the account, for a volunteer to scan' });
  k.pic(s, 'card2.png', { x: 9.6, y: 1.7, h: 2.4, alt: 'A printed member card' });
  k.pic(s, 'card1.png', { x: 10.3, y: 3.55, h: 2.45, alt: 'Another printed member card' });
  k.txt(s, 'Printed member cards', { x: 9.6, y: 6.2, w: 3.1, h: 0.3, fontSize: 13, italic: true, color: C.accent1, align: 'center' });

  // ================= part 4: keep it going =================
  k.section('Keep it going');
  s = k.content({
    kicker: P4,
    title: 'What check-in gives you',
    notes: 'Every check-in adds to your streak and to your place on your mosque’s podium. Milestones such as a week, forty days or a hundred dawns show on the mosque page for others to say Masha’Allah. Fajr at any registered mosque counts, so you keep your place when you travel, and every check-in counts for your mosque on the world leaderboard.',
  });
  const afterRows = [
    ['Flame', 'Your streak grows', 'One more dawn in a row. Excused days do not break it.'],
    ['Sparkles', 'Milestones to celebrate', 'A week, forty days, a hundred: others can say Masha’Allah.'],
    ['Trophy', 'Your mosque’s podium', '1st, 2nd and 3rd by week, month or all time, and by age group.'],
    ['MapPin', 'Travelling? It still counts', 'Fajr at any registered mosque keeps your place at home.'],
    ['Globe', 'Your mosque climbs too', 'Every check-in counts for it on the world leaderboard.'],
  ];
  for (const [i, [ic, t, b]] of afterRows.entries()) await k.row(s, ic, t, b, 0.6, 1.68 + i * 1.03, 6.0, { bodyH: 0.48 });
  k.pic(s, 'c-today.jpg', { x: 6.85, y: 1.5, h: 5.3, alt: 'The Today screen: 22 days in a row, checked in today' });
  k.pic(s, 'c-podium.jpg', { x: 9.85, y: 1.5, h: 5.3, alt: 'The mosque podium: 1st, 2nd and 3rd for the last 30 days' });

  s = k.content({
    kicker: P4,
    title: 'Better with friends',
    notes: 'Fajr is easier in company. Tap I’m awake when you get up, from three hours before Fajr, and your buddies and squad see it. Pair up with a buddy by sharing your code or link; you each see whether the other made it, and can nudge. A squad is up to ten friends at your mosque. Say Masha’Allah when someone reaches a milestone. Families are ranked together, with a family of the month. And someone who joins with your link starts at your mosque as your buddy.',
  });
  const friends = [
    ['Sun', 'I’m awake', 'Tap it when you get up. Your buddies and squad see it.'],
    ['HeartHandshake', 'Fajr buddies', 'See who made it today, and nudge who has not.'],
    ['UsersRound', 'Squads', 'Up to 10 friends, ranked by days per member.'],
    ['Sparkles', 'Masha’Allah', 'Say it when someone reaches a milestone.'],
    ['House', 'Family table', 'Your family ranked together, with a family of the month.'],
    ['UserPlus', 'Bring a friend', 'Your link starts them at your mosque, as your buddy.'],
  ];
  for (const [i, [ic, t, b]] of friends.entries()) {
    const x = 0.6 + (i % 2) * 3.4, y = 1.6 + Math.floor(i / 2) * 1.75;
    k.card(s, x, y, 3.2, 1.55, { name: t });
    await k.dot(s, ic, x + 0.25, y + 0.25, 0.5, i === 0 ? 'gold' : 'green');
    k.txt(s, t, { x: x + 0.9, y: y + 0.33, w: 2.2, h: 0.34, fontSize: 17, bold: true });
    k.txt(s, b, { x: x + 0.25, y: y + 0.85, w: 2.8, h: 0.6, fontSize: 14, color: C.accent6 });
  }
  k.pic(s, 'u-awake.jpg', { x: 7.4, y: 1.6, h: 5.05, alt: 'Today before Fajr: Are you up? Also awake: Luqman, Omar' });
  k.pic(s, 'u-buddies.jpg', { x: 10.15, y: 1.6, h: 5.05, alt: 'Fajr buddies: your code, your invitation link and today’s buddies' });

  s = k.content({
    kicker: P4,
    title: 'See your own progress',
    notes: 'Everything here is for you alone. Set a weekly goal for when every day is not possible; it shows on Today. After two weeks, My patterns shows the weekday you miss most and whether you are arriving earlier; only you see it. Your year in review shows your dawns month by month. There are ten badges, from First Dawn to Hundred Dawns. And you can share your streak as a card to invite others.',
  });
  const progress = [
    ['Target', 'My weekly goal', 'For when every day is not possible. Set it in Me; it shows on Today.'],
    ['ChartColumn', 'My patterns', 'Your hardest weekday, and whether you arrive earlier. Only you see it.'],
    ['CalendarRange', 'My year in review', 'Your dawns at the mosque, month by month.'],
    ['Award', 'Badges', 'Ten to earn, from First Dawn to Hundred Dawns.'],
    ['Share2', 'Share my streak', 'A card for your status that invites others to Fajr.'],
  ];
  for (const [i, [ic, t, b]] of progress.entries()) await k.row(s, ic, t, b, 0.6, 1.68 + i * 1.03, 6.0, { bodyH: 0.48 });
  k.pic(s, 'u-patterns.jpg', { x: 6.85, y: 1.5, h: 5.3, alt: 'My patterns: Friday is your hardest day, and badges' });
  k.pic(s, 'u-review.jpg', { x: 9.85, y: 1.5, h: 5.3, alt: 'My 2026: 41 dawns at the mosque, month by month' });

  s = k.content({
    kicker: P4,
    title: 'Ill or travelling? Ask to be excused',
    notes: 'If you are ill, or travelling where there is no registered mosque, ask from Me with the dates and a reason. Your mosque’s staff approve it in one tap. Excused days do not break your streak, and they do not count as days attended either. Only your mosque’s staff see the reason.',
  });
  const exSteps = [
    ['Ask from Me', 'Choose the dates, up to two weeks ahead, and the reason: illness, travel or something else.'],
    ['Your mosque answers', 'Staff see the request on their dashboard and approve it in one tap.'],
    ['Your streak carries on', 'Approved days are excused, so coming back keeps the streak alive.'],
  ];
  s.addShape(k.pres.shapes.LINE, { x: 0.6 + 0.27, y: 2.2, w: 0, h: 2.7, line: { color: 'D2DBD6', width: 2, dashType: 'dash' } });
  exSteps.forEach(([t, b], i) => k.step(s, i + 1, t, b, 0.6, 1.8 + i * 1.38, 8.4, { d: 0.54, titleSize: 19, bodyH: 0.75 }));
  k.card(s, 0.6, 5.85, 8.6, 0.9, { fill: C.accent2, t: 82, flat: true, name: 'Note on excused days' });
  k.txt(s, 'Excused days don’t break a streak, and don’t count as days attended. Only your mosque’s staff see the reason you give.', { x: 0.9, y: 6.0, w: 8.05, h: 0.62, fontSize: 14 });
  k.pic(s, 'c-excuse.jpg', { x: 9.85, y: 1.5, h: 5.3, alt: 'Ask to be excused: dates, reason and a note' });

  // ================= part 5: good to know =================
  k.section('Good to know');
  s = k.content({
    kicker: P5,
    title: 'Fair play is built in',
    notes: 'The leaderboard only means something if the check-ins are real. The rotating code, the poster’s location check, the Fajr window and one check-in per day keep it honest. Staff can correct mistakes and are told about unusual activity. The rule for everyone is simple: check in only when you are at the mosque for Fajr, and only for yourself and your own family.',
  });
  const fair = [
    ['RefreshCw', 'Code changes every 30 s', 'A photo sent home is useless.'],
    ['MapPin', 'The poster checks location', 'It only works while your phone is at the mosque.'],
    ['Clock', 'Open only around Fajr', 'From shortly before the adhan until sunrise.'],
    ['Check', 'Once per person per Fajr', 'A second scan just says you are already in.'],
    ['Undo2', 'Staff can put things right', 'A wrong check-in is removed from the list.'],
    ['TriangleAlert', 'Unusual activity flagged', 'Staff are told when many accounts use one phone.'],
  ];
  for (const [i, [ic, t, b]] of fair.entries()) {
    const x = 0.6 + (i % 3) * 4.125, y = 1.6 + Math.floor(i / 3) * 2.2;
    k.card(s, x, y, 3.85, 2.0, { name: t });
    await k.dot(s, ic, x + 0.3, y + 0.26, 0.56, 'green');
    k.txt(s, t, { x: x + 0.3, y: y + 0.95, w: 3.3, h: 0.36, fontSize: 17, bold: true });
    k.txt(s, b, { x: x + 0.3, y: y + 1.33, w: 3.3, h: 0.55, fontSize: 14, color: C.accent6 });
  }
  await k.band(s, 'Handshake', 'The rule for everyone: check in only when you are at the mosque for Fajr, and only for yourself and your own family.', 6.02, { gold: true, h: 0.7 });

  s = k.content({
    kicker: P5,
    title: 'Your privacy',
    notes: 'What is stored: your email, your name and group, your home mosque, and the time and mosque of each check-in. For children only a display name and a group. Location is asked once, only when you scan a printed poster, and only the distance is kept. Members of your mosque see your name, days and streak; the public page shows a first name and an initial. You can hide your name everywhere, and you can delete your account and everything with it. There are no ads, no selling of data and no tracking.',
  });
  await k.qa(s, [
    ['Database', 'What is stored', 'Your email, name, group and home mosque, and each check-in you make.'],
    ['Baby', 'Children', 'Only a display name and a group. No account, no email, no password.'],
    ['MapPin', 'Location', 'Asked once, only at the printed poster. Only the distance is kept.'],
    ['Eye', 'Who sees you', 'Members see your name, days and streak. The public page shows a first name and an initial.'],
    ['EyeOff', 'Hide my name', 'Switch it on in Me. You and your family appear as “Anonymous striver”.'],
    ['Trash2', 'Delete everything', 'Delete your account in Me: your family and every check-in go with it.'],
  ], { w: 8.95, h: 1.45, pitch: 1.58 });
  await k.band(s, 'ShieldCheck', 'No ads. No selling or sharing of your data. No tracking across other apps or sites.', 6.33, { w: 8.95, h: 0.45 });
  const privPic = k.pic(s, 'u-privacy.jpg', { x: 9.85, y: 1.5, h: 5.3, alt: 'Me: weekly goal, language, dark mode and Hide my name on leaderboards' });
  k.mark(s, privPic, 'u-privacy.jpg', 'phone', 'privacy.hide', '!', 'outLeft');

  s = k.content({
    kicker: P5,
    title: 'Questions people ask',
    notes: 'The questions worshippers ask most often. It is free. Nothing to install. Fifteen languages. Fajr at any registered mosque counts when you travel. You can change your mosque. A volunteer can add a check-in you forgot. Nudges appear in the app. And if the leaderboard does not help your intention, hide your name.',
  });
  await k.qa(s, [
    ['Wallet', 'Does it cost anything?', 'No. It is free for you and for your mosque, with no ads.'],
    ['Smartphone', 'Do I need to install an app?', 'No. It runs in your phone’s browser, and you can add it to your home screen.'],
    ['Languages', 'Which languages?', 'Fifteen, including Arabic, Urdu, Bengali, Turkish, Malay, French and Swahili.'],
    ['Plane', 'Travelling: does Fajr elsewhere count?', 'Yes, at any registered mosque. You stay on your home mosque’s leaderboard.'],
    ['Landmark', 'Can I change my mosque?', 'Yes. Me → Find or change my mosque.'],
    ['CalendarCheck', 'I forgot to check in. What now?', 'Ask a volunteer. They can tick you for today or the two days before.'],
    ['BellRing', 'Will I get reminders?', 'Buddies can nudge you in the app. Phone notifications come with the store apps.'],
    ['Heart', 'Is a leaderboard good for my intention?', 'It is encouragement, not the goal. If it does not help, hide your name in Me.'],
  ], { h: 1.16, pitch: 1.3 });

  s = k.content({
    kicker: 'KEEP THIS PAGE',
    title: 'Check-in on one page',
    notes: 'A one-page summary to print for the noticeboard or share in the mosque group. Four steps: open rijalalfajr.app and choose your mosque, come to Fajr, scan the code at the entrance, and keep your streak. Underneath: what to do with no phone, with children, and when ill or travelling.',
  });
  const onePage = [
    ['Join once', 'Open rijalalfajr.app, create a free account and choose your mosque.'],
    ['Come to Fajr', 'Check-in opens shortly before the adhan and closes at sunrise.'],
    ['Scan the code at the entrance', 'With your phone camera. Tick your children, then tap Check in.'],
    ['Keep your streak', 'One check-in per Fajr, and Fajr at any registered mosque counts.'],
  ];
  s.addShape(k.pres.shapes.LINE, { x: 0.6 + 0.25, y: 2.0, w: 0, h: 2.9, line: { color: 'D2DBD6', width: 2, dashType: 'dash' } });
  onePage.forEach(([t, b], i) => k.step(s, i + 1, t, b, 0.6, 1.62 + i * 0.93, 7.9, { d: 0.5, titleSize: 19, bodyH: 0.34 }));
  const also = [
    ['ClipboardCheck', 'No phone?', 'A volunteer ticks your name, or scans your card.'],
    ['Baby', 'Children', 'Add them in Me. No phone or account needed.'],
    ['CalendarOff', 'Ill or travelling?', 'Ask from Me to be excused.'],
  ];
  for (const [i, [ic, t, b]] of also.entries()) {
    const x = 0.6 + i * 2.72;
    k.card(s, x, 5.42, 2.55, 1.34, { name: t });
    await k.dot(s, ic, x + 0.2, 5.6, 0.44, 'green');
    k.txt(s, t, { x: x + 0.76, y: 5.64, w: 1.7, h: 0.34, fontSize: 15, bold: true });
    k.txt(s, b, { x: x + 0.2, y: 6.12, w: 2.2, h: 0.5, fontSize: 12.5, color: C.accent6 });
  }
  k.qrCard(s, 9.2, 1.75);

  // ================= close =================
  k.section('Close');
  s = k.titleSlide({
    kicker: 'RIJAL AL-FAJR',
    title: 'Tomorrow’s Fajr is a good day to start',
    sub: 'Free, with no ads, in 15 languages. Find your mosque and be there at dawn.',
    notes: 'Scan the code on the screen with a phone camera to open rijalalfajr.app now, find your mosque, and check in at Fajr tomorrow.',
  });
  k.qrCard(s, 9.1, 1.3);

  await k.save(__dirname + '/out/Rijal al-Fajr - Guide for worshippers - How check-in works.pptx');
})().catch((e) => { console.error(e); process.exit(1); });
