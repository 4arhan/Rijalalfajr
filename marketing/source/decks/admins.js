// Pack 2: for mosque admins, volunteers and organisations. Register, set up and run it, end to end.
const { makeDeck, loadDims } = require('./kit');

(async () => {
  await loadDims();
  const k = makeDeck('Rijal al-Fajr · Guide for mosque admins and volunteers');
  const { C } = k;

  // ---------- 1. title ----------
  k.section('Introduction');
  let s = k.titleSlide({
    kicker: 'A GUIDE FOR MOSQUE ADMINS AND VOLUNTEERS',
    title: 'Run Fajr check-in at your mosque',
    sub: 'Register, set up and run it day to day. With a part for organisations.',
    notes: 'This guide is for the people who run check-in: mosque admins, committee members, imams, the volunteers at the door, and anyone who brings several mosques together. It goes end to end: creating an account, registering the mosque, setting up check-in, running it every day, and joining mosques together in an organisation. Worshippers have their own guide, How check-in works.',
  });
  k.pic(s, 'c-screen.png', { x: 6.75, y: 1.35, w: 6.2, alt: 'The mosque screen with its check-in code' });

  k.quote({
    quote: 'Give glad tidings to those who walk to the mosques in the darkness, of complete light on the Day of Resurrection.',
    source: 'Sunan Abi Dawud 561',
    body: 'Rijal al-Fajr gives a mosque simple tools to welcome them, count them and celebrate them.',
    notes: 'The people who come to Fajr in the dark are worth noticing. Everything in this guide is about welcoming them, counting them honestly and celebrating them.',
  });

  s = k.content({
    kicker: 'WHO THIS GUIDE IS FOR',
    title: 'Three roles, one guide',
    notes: 'Three kinds of people use this guide. The admin registers the mosque and looks after it: settings, challenges, sponsors and the team. Volunteers run the door each morning: the screen, the attendance list, cards and what is on after Fajr. An organisation owner brings several mosques together under one leaderboard. Each slide is marked in the top right corner with who it is for.',
  });
  const roles = [
    ['Admin', 'ShieldCheck', C.accent1, C.background1, 'Looks after the whole mosque.', ['Settings and Fajr times', 'Challenges, prizes and sponsors', 'Adds admins and volunteers', 'Everything a volunteer can do'], 'Read parts 1 and 2'],
    ['Volunteer', 'DoorOpen', C.accent2, C.text2, 'Runs the door each morning.', ['Opens the mosque screen', 'Ticks the list and scans cards', 'Posts what is on after Fajr', 'Answers requests to be excused'], 'Read part 2'],
    ['Organisation', 'Network', C.accent4, C.background1, 'Brings mosques together.', ['Starts the organisation', 'Shares the join code', 'One leaderboard for all', 'Challenges across its mosques'], 'Read part 3'],
  ];
  for (const [i, [name, ic, fill, ink, line, duties, read]] of roles.entries()) {
    const x = 0.6 + i * 4.125;
    k.card(s, x, 1.6, 3.85, 4.45, { name });
    s.addShape(k.pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.3, y: 1.9, w: 0.5 + name.length * 0.115, h: 0.38, rectRadius: 0.19, fill: { color: fill }, objectName: `${name} tag` });
    k.txt(s, name.toUpperCase(), { x: x + 0.3, y: 1.9, w: 0.5 + name.length * 0.115, h: 0.38, fontSize: 12, bold: true, charSpacing: 1, color: ink, align: 'center', valign: 'middle' });
    await k.dot(s, ic, x + 3.0, 1.84, 0.55, 'soft');
    k.txt(s, line, { x: x + 0.3, y: 2.55, w: 3.3, h: 0.4, fontSize: 17, bold: true });
    duties.forEach((d, j) => {
      const y = 3.2 + j * 0.5;
      s.addShape(k.pres.shapes.OVAL, { x: x + 0.34, y: y + 0.08, w: 0.14, h: 0.14, fill: { color: C.accent2 }, objectName: 'bullet' });
      k.txt(s, d, { x: x + 0.62, y, w: 3.0, h: 0.32, fontSize: 14 });
    });
    k.txt(s, read, { x: x + 0.3, y: 5.45, w: 3.3, h: 0.3, fontSize: 13, bold: true, color: C.accent1 });
  }
  await k.band(s, 'BookOpen', 'Worshippers have their own guide, “How check-in works”. Each slide here is marked, top right, with who it is for.', 6.22, { h: 0.55 });

  s = k.content({
    kicker: 'WHY',
    title: 'What it gives your mosque',
    notes: 'Four things. You see who comes, every Fajr. You celebrate them with podiums, milestones and prizes. You bring people back: buddies nudge each other and the imam sees who has stopped coming. And everyone can take part: families, children without phones, local sponsors and other mosques.',
  });
  const why = [
    ['Eye', 'See who comes', 'A live count at every Fajr, and a record of every dawn.'],
    ['Trophy', 'Celebrate them', 'Podiums, milestones, the roll of honour, and prizes you decide.'],
    ['HeartHandshake', 'Bring them back', 'Buddies nudge each other; the imam sees who has stopped coming.'],
    ['HandHeart', 'Involve everyone', 'Families, children without phones, local sponsors, other mosques.'],
  ];
  for (const [i, [ic, t, b]] of why.entries()) {
    const x = 0.6 + (i % 2) * 4.45, y = 1.6 + Math.floor(i / 2) * 2.62;
    k.card(s, x, y, 4.2, 2.4, { name: t });
    await k.dot(s, ic, x + 0.32, y + 0.32, 0.7, 'green');
    k.txt(s, t, { x: x + 1.2, y: y + 0.48, w: 2.85, h: 0.42, fontSize: 21, bold: true });
    k.txt(s, b, { x: x + 0.32, y: y + 1.25, w: 3.6, h: 0.95, fontSize: 15, color: C.accent6 });
  }
  k.pic(s, 'c-podium.jpg', { x: 9.85, y: 1.5, h: 5.3, alt: 'A mosque podium: 1st, 2nd and 3rd for the last 30 days' });

  // ---------- 2. the journey ----------
  s = k.content({
    kicker: 'THE JOURNEY',
    title: 'From sign-up to your first Fajr',
    notes: 'Eight steps take a mosque from nothing to its first Fajr with check-in. They are done once; after that the mosque runs it every day, adds challenges and prizes, and can join an organisation.',
  });
  k.tag(s, ['Admin']);
  const journey = [
    ['Create a free account', 'At rijalalfajr.app'],
    ['Register the mosque', 'Name, place and location'],
    ['Set Fajr times', 'Calculated or your timetable'],
    ['Try practice mode', 'Test it at any hour'],
    ['Put up check-in', 'A screen or a poster'],
    ['Add your team', 'Admins and volunteers'],
    ['Add the children', 'And print their cards'],
    ['Tell your congregation', 'Then run it every day'],
  ];
  journey.forEach(([t, b], i) => {
    const x = 0.6 + (i % 4) * 3.1, y = 1.65 + Math.floor(i / 4) * 2.0;
    k.card(s, x, y, 2.8, 1.75, { name: `Step ${i + 1}` });
    k.num(s, i + 1, x + 0.25, y + 0.25, 0.5, i === 7 ? 'green' : 'gold');
    k.txt(s, t, { x: x + 0.25, y: y + 0.88, w: 2.4, h: 0.36, fontSize: 17, bold: true });
    k.txt(s, b, { x: x + 0.25, y: y + 1.24, w: 2.4, h: 0.32, fontSize: 14, color: C.accent6 });
  });
  k.card(s, 0.6, 5.75, 12.1, 1.0, { fill: C.accent1, t: 88, flat: true, name: 'Then' });
  const then = [['Trophy', 'Challenges and prizes'], ['HandHeart', 'Sponsors'], ['Globe', 'The world leaderboard'], ['Network', 'Organisations']];
  k.txt(s, 'Then:', { x: 0.95, y: 6.08, w: 0.8, h: 0.35, fontSize: 16, bold: true, color: C.accent1 });
  const thenW = [2.25, 0.95, 2.25, 1.45];
  let tx = 1.8;
  for (const [i, [ic, t]] of then.entries()) {
    await k.dot(s, ic, tx, 5.99, 0.52, 'green');
    k.txt(s, t, { x: tx + 0.66, y: 6.09, w: thenW[i] + 0.2, h: 0.34, fontSize: 15, bold: true });
    tx += 0.66 + thenW[i] + 0.35;
  }

  // ---------- part 1 ----------
  k.section('Set up your mosque');
  k.divider({ num: 1, title: 'Set up your mosque', body: 'From a free account to a check-in screen at the door', notes: 'Part one covers the eight set-up steps, done once before the first Fajr.' });

  // ---------- step 1 ----------
  s = k.content({
    kicker: 'STEP 1',
    title: 'Create a free account',
    notes: 'Whoever will run the mosque goes to rijalalfajr.app and creates an account: a name, an age group, an email and a password. It is the same account they use to check in themselves. It works in any browser and can be added to the home screen.',
  });
  k.tag(s, ['Admin']);
  k.pic(s, 'm-landing.jpg', { x: 0.45, y: 1.55, w: 7.95, alt: 'The Rijal al-Fajr welcome page with the form to create an account' });
  const acct = [
    ['Globe', 'Go to rijalalfajr.app', 'On a phone or a computer.'],
    ['UserPlus', 'Create account', 'Your name, age group, email and a password.'],
    ['UserRound', 'One account for everything', 'Check in with it, and run your mosque with it.'],
    ['Smartphone', 'Add it to your home screen', 'It opens like an app. Store apps are coming soon.'],
  ];
  for (const [i, [ic, t, b]] of acct.entries()) await k.row(s, ic, t, b, 8.75, 1.8 + i * 1.2, 3.95);

  // ---------- step 2 ----------
  s = k.content({
    kicker: 'STEP 2',
    title: 'Register the mosque',
    notes: 'In Me, choose Register a mosque. Enter the name, city and country, then the location: the easiest way is to stand in the mosque and tap I am at the mosque now. The location sets the Fajr time and the poster’s distance check. The mosque works straight away for its own congregation, and the person who registers it becomes its admin.',
  });
  k.tag(s, ['Admin']);
  k.card(s, 0.6, 1.6, 3.6, 0.55, { fill: C.accent1, t: 86, flat: true, r: 0.27, name: 'Where to find it' });
  k.txt(s, 'Me  →  Register a mosque', { x: 0.6, y: 1.69, w: 3.6, h: 0.36, fontSize: 15, bold: true, color: C.accent1, align: 'center' });
  const reg = [
    ['Building2', 'Name, city and country', 'As your congregation knows it.'],
    ['MapPin', 'Its exact location', 'Tap “I am at the mosque now”, or type the coordinates. It sets the Fajr time.'],
    ['Clock', 'Its time zone', 'Filled in for you, such as Europe/London.'],
    ['BadgeCheck', 'It works straight away', 'You become its admin. It joins the world leaderboard once approved.'],
  ];
  for (const [i, [ic, t, b]] of reg.entries()) {
    const x = 0.6 + (i % 2) * 4.45, y = 2.45 + Math.floor(i / 2) * 2.2;
    k.card(s, x, y, 4.2, 1.95, { name: t });
    await k.dot(s, ic, x + 0.3, y + 0.3, 0.56, 'green');
    k.txt(s, t, { x: x + 1.05, y: y + 0.4, w: 3.0, h: 0.36, fontSize: 17, bold: true });
    k.txt(s, b, { x: x + 0.3, y: y + 1.0, w: 3.65, h: 0.75, fontSize: 14, color: C.accent6 });
  }
  k.pic(s, 'm-register.jpg', { x: 9.85, y: 1.5, h: 5.3, alt: 'Register a mosque: name, city, country and location' });

  // ---------- step 3 ----------
  s = k.content({
    kicker: 'STEP 3',
    title: 'Set Fajr times and check-in rules',
    notes: 'Open the mosque’s settings. Pick the prayer-time method your timetable follows, or type in your own Fajr and iqamah times. The defaults work for most mosques: check-in opens 30 minutes before the adhan and closes at sunrise, and the poster works within 200 metres.',
  });
  k.tag(s, ['Admin']);
  k.pic(s, 'm-times.jpg', { x: 0.55, y: 1.5, h: 5.3, alt: 'Mosque settings: prayer-time method and check-in times' });
  const hdr = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.accent4 } } });
  const rows = [
    [hdr('Setting'), hdr('What it does'), hdr('Default')],
    ['Prayer-time method', 'ISNA, Umm al-Qura, Diyanet and more', 'Muslim World League'],
    ['Your own Fajr and iqamah', 'Use your timetable instead', 'Calculated'],
    ['Opens before the adhan', 'How early check-in opens', '30 minutes'],
    ['Iqamah after the adhan', 'When the iqamah is called', '20 minutes'],
    ['Closes after sunrise', '0 means at sunrise', '0 minutes'],
    ['Poster distance', 'How near the poster a phone must be', '200 metres'],
    ['Daily goal', 'How many you hope to see', 'Off'],
    ['Group names', 'Rename Kids, Youth and Adults', 'Kids, Youth, Adults'],
    ['Public leaderboard', 'Podium visible without an account', 'On'],
  ];
  const body = rows.map((r, i) => (i === 0 ? r : r.map((c, j) => ({ text: c, options: { bold: j === 0, fill: { color: i % 2 ? C.background1 : C.background2 } } }))));
  s.addTable(body, {
    x: 3.85, y: 1.6, w: 8.85, colW: [2.75, 3.75, 2.35], rowH: 0.5, fontSize: 14, color: C.text1, valign: 'middle',
    margin: [0, 0.12, 0, 0.14], border: { type: 'solid', pt: 0.75, color: 'DCE3DF' },
  });

  // ---------- step 4 ----------
  s = k.content({
    kicker: 'STEP 4',
    title: 'Try it first in practice mode',
    notes: 'Before launch, switch on practice mode in settings. Check-in then works at any hour and from anywhere, so the committee can scan the screen, tick names and print the poster during the day. Turn it off before the first real Fajr; while it is on, the mosque stays off the world leaderboard.',
  });
  k.tag(s, ['Admin']);
  const practice = [
    ['Switch it on', 'Settings → Practice mode. Check-in now works at any hour, from anywhere.'],
    ['Try every part', 'Scan the screen with your phone, tick a name on the list, print a poster.'],
    ['Tidy up', 'Untick test check-ins on the attendance list (today and the two days before).'],
    ['Switch it off before launch', 'While it is on, the mosque stays off the world leaderboard.'],
  ];
  s.addShape(k.pres.shapes.LINE, { x: 0.6 + 0.27, y: 2.2, w: 0, h: 3.6, line: { color: 'D2DBD6', width: 2, dashType: 'dash' } });
  practice.forEach(([t, b], i) => k.step(s, i + 1, t, b, 0.6, 1.75 + i * 1.25, 8.6, { d: 0.54, titleSize: 19, bodyH: 0.5, variant: i === 3 ? 'green' : 'gold' }));
  k.pic(s, 'm-practice.jpg', { x: 9.85, y: 1.5, h: 5.3, alt: 'The dashboard with practice mode on' });

  // ---------- step 5 ----------
  s = k.content({
    kicker: 'STEP 5',
    title: 'Put up check-in at the door',
    notes: 'The mosque screen is the recommended way: any tablet, laptop or TV by the entrance, showing a code that changes every 30 seconds. Where there is no screen, print the poster; it checks that the phone is at the mosque. Many mosques use both.',
  });
  k.tag(s, ['Admin', 'Volunteer']);
  const doors = [
    ['MonitorSmartphone', 'The mosque screen', 'Recommended', 'c-screen.jpg', ['Any tablet, laptop or TV with a browser', 'A new code every 30 seconds', 'Shows today’s count and names as they arrive'], 'Manage → Open the mosque screen'],
    ['Printer', 'The printed poster', 'Backup', 'poster.jpg', ['Print once, hang it at the entrance', 'Checks the phone is at the mosque', 'Good where there is no screen'], 'Manage → Poster and member cards'],
  ];
  for (const [i, [ic, t, tag, image, points, where]] of doors.entries()) {
    const x = 0.6 + i * 6.2;
    k.card(s, x, 1.6, 5.9, 5.15, { name: t });
    k.card(s, x + 0.25, 1.85, 2.75, 4.65, { fill: C.background2, flat: true, r: 0.12, name: `${t} picture` });
    k.picIn(s, image, { x: x + 0.32, y: 1.95, w: 2.61, h: 4.45 }, t);
    await k.dot(s, ic, x + 3.25, 1.95, 0.52, 'green');
    k.txt(s, t, { x: x + 3.25, y: 2.6, w: 2.5, h: 0.4, fontSize: 19, bold: true });
    k.card(s, x + 3.25, 3.08, 1.45, 0.36, { fill: i === 0 ? C.accent1 : C.accent2, t: i === 0 ? 0 : 0, flat: true, r: 0.18, name: tag });
    k.txt(s, tag, { x: x + 3.25, y: 3.12, w: 1.45, h: 0.28, fontSize: 12, bold: true, align: 'center', color: i === 0 ? C.background1 : C.text2 });
    k.txt(s, points.map((p, j) => ({ text: p, options: { bullet: true, breakLine: j < points.length - 1 } })), { x: x + 3.25, y: 3.65, w: 2.45, h: 2.05, fontSize: 14, paraSpaceAfter: 6, color: C.text1 });
    k.txt(s, where, { x: x + 3.25, y: 5.9, w: 2.5, h: 0.5, fontSize: 12, italic: true, color: C.accent1 });
  }

  // ---------- step 6 ----------
  s = k.content({
    kicker: 'STEP 6',
    title: 'Add your team',
    notes: 'In settings, add helpers by the email they signed up with. Volunteers run the door: the screen, the attendance list, cards, events and classes. Admins can also change settings and times, run challenges and prizes, handle sponsors, the wish-list and matches, and add or remove staff.',
  });
  k.tag(s, ['Admin']);
  k.pic(s, 'm-staff.jpg', { x: 0.55, y: 1.5, h: 5.3, alt: 'Settings: admins and volunteers' });
  k.txt(s, 'Settings → Admins and volunteers. Add someone by the email they signed up with.', { x: 3.85, y: 1.6, w: 8.85, h: 0.35, fontSize: 15, color: C.accent6 });
  const yes = { text: '✓', options: { bold: true, color: C.accent1, align: 'center' } };
  const no = { text: '–', options: { color: C.accent6, align: 'center' } };
  const roleRows = [
    ['Open the mosque screen', yes, yes],
    ['Tick the attendance list and scan cards', yes, yes],
    ['Print the poster and member cards', yes, yes],
    ['Post what is on after Fajr, run classes', yes, yes],
    ['Approve requests to be excused', yes, yes],
    ['Change settings and Fajr times', yes, no],
    ['Challenges, prizes and shared targets', yes, no],
    ['Sponsors, the wish-list and matches', yes, no],
    ['Add or remove admins and volunteers', yes, no],
  ];
  const roleBody = [
    [hdr('Who can…'), { ...hdr('Admin'), options: { ...hdr('Admin').options, align: 'center' } }, { ...hdr('Volunteer'), options: { ...hdr('Volunteer').options, align: 'center' } }],
    ...roleRows.map((r, i) => r.map((c) => {
      const cell = typeof c === 'string' ? { text: c, options: {} } : { text: c.text, options: { ...c.options } };
      cell.options.fill = { color: i % 2 ? C.background2 : C.background1 };
      return cell;
    })),
  ];
  s.addTable(roleBody, {
    x: 3.85, y: 2.15, w: 8.85, colW: [5.65, 1.6, 1.6], rowH: 0.46, fontSize: 14, color: C.text1, valign: 'middle',
    margin: [0, 0.12, 0, 0.14], border: { type: 'solid', pt: 0.75, color: 'DCE3DF' },
  });

  // ---------- step 7 ----------
  s = k.content({
    kicker: 'STEP 7',
    title: 'Add the children and anyone without a phone',
    notes: 'Children and elders without a phone go on the attendance list, with only a name and an age group. Add them one at a time, or paste a whole register from a spreadsheet with name, group and class; names already on the list are skipped and classes are created. Then print a member card for each child.',
  });
  k.tag(s, ['Admin', 'Volunteer']);
  const kids = [
    ['UserPlus', 'One at a time', 'Attendance list → Add: a name and an age group. No account needed.'],
    ['FileUp', 'A whole register at once', 'Paste from a spreadsheet (name, group, class) or choose a CSV file. Names already there are skipped.'],
    ['IdCard', 'Print their cards', 'Poster and member cards → Member cards: one QR card for each child.'],
  ];
  for (const [i, [ic, t, b]] of kids.entries()) {
    const y = 1.6 + i * 1.75;
    k.card(s, 0.6, y, 5.85, 1.55, { name: t });
    await k.dot(s, ic, 0.9, y + 0.3, 0.56, 'green');
    k.txt(s, t, { x: 1.7, y: y + 0.28, w: 4.55, h: 0.36, fontSize: 18, bold: true });
    k.txt(s, b, { x: 1.7, y: y + 0.68, w: 4.55, h: 0.75, fontSize: 14, color: C.accent6 });
  }
  k.pic(s, 'm-import.jpg', { x: 6.75, y: 1.5, h: 5.3, alt: 'Add many names: six names from a spreadsheet, ready to add' });
  k.pic(s, 'card2.png', { x: 9.95, y: 1.85, h: 2.45, alt: 'A printed member card' });
  k.pic(s, 'card1.png', { x: 10.4, y: 3.75, h: 2.5, alt: 'Another printed member card' });

  // ---------- step 8 ----------
  s = k.content({
    kicker: 'STEP 8',
    title: 'Launch: tell your congregation',
    notes: 'Everything is ready; now people need to know. Announce it after Jumu‘ah and say where the screen stands. Send the message on the left to your WhatsApp group or newsletter, with your own date and mosque name. Share the link to your mosque’s page. Point to the code at the door: a newcomer scans it and signs up on the spot. And hand out the worshippers’ guide, How check-in works.',
  });
  k.tag(s, ['Admin']);
  k.card(s, 0.6, 1.6, 6.5, 5.15, { name: 'A message you can copy' });
  await k.dot(s, 'MessageCircle', 0.9, 1.88, 0.56, 'green');
  k.txt(s, 'A message you can copy', { x: 1.7, y: 1.86, w: 5.1, h: 0.36, fontSize: 18, bold: true });
  k.txt(s, 'For your WhatsApp group, newsletter or noticeboard', { x: 1.7, y: 2.22, w: 5.1, h: 0.3, fontSize: 13, color: C.accent6 });
  k.card(s, 0.9, 2.75, 5.9, 3.75, { fill: C.accent3, t: 70, flat: true, r: 0.14, name: 'Message' });
  const msg = [
    'As-salamu alaykum.',
    'From [date], [your mosque] is using Rijal al-Fajr to encourage Fajr in congregation.',
    '1. Open rijalalfajr.app and create a free account.',
    '2. Choose [your mosque] as your mosque.',
    '3. At Fajr, scan the code on the screen at the entrance.',
    'Children need no phone: add them under Me. It is free, with no ads, in 15 languages.',
  ];
  k.txt(s, msg.map((line, j) => ({ text: line, options: { breakLine: j < msg.length - 1 } })), { x: 1.15, y: 2.98, w: 5.4, h: 3.35, fontSize: 16, paraSpaceAfter: 10, color: C.text2 });
  const tell = [
    ['Megaphone', 'Announce it after Jumu‘ah', 'Say when it starts and where the screen stands.'],
    ['Share2', 'Share your mosque’s page', 'The link opens your podium, even without an account.'],
    ['QrCode', 'Point to the code at the door', 'A newcomer scans it and signs up on the spot.'],
    ['BookOpen', 'Hand out the worshippers’ guide', 'The companion to this one: “How check-in works”.'],
  ];
  for (const [i, [ic, t, b]] of tell.entries()) await k.row(s, ic, t, b, 7.5, 1.8 + i * 1.2, 5.2);
  k.txt(s, 'Your link: open your mosque’s page and tap Share.', { x: 7.5, y: 6.45, w: 5.2, h: 0.3, fontSize: 13, italic: true, color: C.accent1 });

  // ---------- part 2 ----------
  k.section('Run it every day');
  k.divider({ num: 2, title: 'Run it every day', body: 'The dashboard, your regulars, challenges, sponsors and the community', notes: 'Part two is the daily running of the mosque, and the features that keep people coming.' });

  // ---------- the morning ----------
  s = k.content({
    kicker: 'END TO END',
    title: 'A Fajr morning for your team',
    notes: 'The whole morning in one picture. Before Fajr a volunteer switches on the mosque screen. When check-in opens, people scan, and the volunteer ticks the children and scans their cards. Newcomers sign up on the spot. After the prayer the volunteer fixes any ticks and can post what is on after Fajr. The dashboard shows the count live, and requests to be excused wait there for an answer.',
  });
  k.tag(s, ['Admin', 'Volunteer']);
  await k.lanes(s, [['Before Fajr', ''], ['Check-in opens', '5:17'], ['Adhan and iqamah', '5:47 · 6:07'], ['After the prayer', ''], ['Sunrise', '7:51']], [
    ['DoorOpen', 'Volunteer', [
      'Switch on the mosque screen at the door.',
      'Tick the children and scan their cards.',
      'Help newcomers scan and sign up on the spot.',
      'Fix any ticks. Post what is on after Fajr.',
      'Ticks can still be fixed for two days.',
    ]],
    ['MonitorSmartphone', 'Mosque screen', [
      'Shows when check-in opens.',
      'Shows the code, new every 30 seconds.',
      'The count climbs as names arrive.',
      'Thanks the mosque’s sponsors.',
      'Closes, and shows tomorrow’s time.',
    ]],
    ['LayoutDashboard', 'Your dashboard', [
      'Shows the next Fajr time.',
      'Shows “Check-in open until 7:51”.',
      'Today’s count, live, against your goal.',
      'Requests to be excused wait for an answer.',
      'Today joins the 14-day chart.',
    ]],
  ]);

  // ---------- dashboard ----------
  s = k.content({
    kicker: 'EVERY MORNING',
    title: 'Your mosque dashboard',
    notes: 'Manage is the mosque’s home. One: how many are at Fajr today, against the goal. Two: members, the 14-day average and visitors from other mosques. Three: open the mosque screen for the door. Four: requests to be excused, approved in one tap. Five: the friendly match, if one is on. Scroll down for the attendance list, cards, sponsors, the wish-list, challenges and the spreadsheet export.',
  });
  k.tag(s, ['Admin', 'Volunteer']);
  const dashPic = k.pic(s, 'm-manage.jpg', { x: 0.55, y: 1.5, h: 5.3, alt: 'The dashboard: 24 at Fajr today, a request to approve and a friendly match' });
  [['manage.count', 'outLeft'], ['manage.stats', 'outLeft'], ['manage.screen', 'outLeft'], ['manage.approve', 'aboveRight'], ['manage.match', 'upper']].forEach(([b, a], i) => k.mark(s, dashPic, 'm-manage.jpg', 'phone', b, i + 1, a));
  const dashParts = [
    ['Today, live', 'Who is at Fajr this morning, against your goal.'],
    ['Members, average, visitors', 'The last 14 days, and guests from other mosques.'],
    ['Open the mosque screen', 'For the tablet or TV at the door.'],
    ['Approve in one tap', 'Requests to be excused wait here.'],
    ['Your friendly match', 'The score against the other mosque, day by day.'],
  ];
  dashParts.forEach(([t, b], i) => k.step(s, i + 1, t, b, 3.95, 1.62 + i * 1.03, 5.4, { d: 0.4, titleSize: 16, bodyH: 0.48 }));
  k.pic(s, 'm-tools.jpg', { x: 9.85, y: 1.5, h: 5.3, alt: 'Further down the dashboard: attendance list, who haven’t we seen, cards, sponsors, wish-list, challenges, export' });

  // ---------- attendance list ----------
  s = k.content({
    kicker: 'AT THE DOOR',
    title: 'The attendance list, for anyone without a phone',
    notes: 'Volunteers keep the attendance list on their own phone. One: switch to yesterday or the day before to fix a missed tick. Two: type a name to find it. Three: add a new name and mark it in one tap. Four: scan printed member cards one after another. Five: tap to tick, and tap again to undo. A member can also be excused for a day, for illness or travel. With no signal, ticks are saved on the phone and sent later; only adding a new name needs a signal.',
  });
  k.tag(s, ['Admin', 'Volunteer']);
  const list = k.pic(s, 'c-list.jpg', { x: 0.55, y: 1.5, h: 5.3, alt: 'The attendance list with names ticked' });
  [['list.days', 'left'], ['list.search', 'left'], ['list.add', 'top'], ['list.scan', 'outLeft'], ['list.tick', 'outLeft']].forEach(([b, a], i) => k.mark(s, list, 'c-list.jpg', 'phone', b, i + 1, a));
  const listParts = [
    ['Today or the two days before', 'Put a missed tick right afterwards.'],
    ['Type a name', 'The list finds it as you type.'],
    ['Add a new face', 'Add the name and mark them here at once.'],
    ['Scan member cards', 'One child’s card after another.'],
    ['Tap to tick', 'Tap again to undo a mistake.'],
  ];
  listParts.forEach(([t, b], i) => k.step(s, i + 1, t, b, 3.95, 1.58 + i * 0.78, 5.1, { d: 0.38, titleSize: 16, bodyH: 0.3 }));
  await k.row(s, 'CalendarOff', 'Excuse a day', 'Illness or travel: the day will not break their streak.', 3.95, 5.52, 5.1, { d: 0.38, bodyH: 0.3 });
  await k.row(s, 'WifiOff', 'Works with no signal', 'Ticks wait on the phone and send themselves.', 3.95, 6.2, 5.1, { d: 0.38, bodyH: 0.3 });
  k.pic(s, 'card2.png', { x: 9.35, y: 1.7, h: 2.4, alt: 'A printed member card' });
  k.pic(s, 'card1.png', { x: 10.2, y: 3.55, h: 2.45, alt: 'Another printed member card' });
  k.txt(s, 'Printed member cards', { x: 9.4, y: 6.2, w: 3.3, h: 0.3, fontSize: 13, italic: true, color: C.accent1, align: 'center' });

  // ---------- rhythm ----------
  s = k.content({
    kicker: 'YOUR RHYTHM',
    title: 'What to do, and how often',
    notes: 'A simple rhythm for the team. Every Fajr: the screen, the children, newcomers. Every week: check on regulars, answer requests, share the poster. Every month: an event, a shared target, a friendly match. Each season: a challenge with prizes, sponsors and certificates. Weekly awards and milestones happen on their own.',
  });
  k.tag(s, ['Admin', 'Volunteer']);
  const rhythm = [
    ['Sunrise', 'Every Fajr', 'Volunteers', ['Open the mosque screen', 'Tick the children', 'Welcome newcomers']],
    ['CalendarDays', 'Every week', 'Admins', ['Check “Who haven’t we seen?”', 'Answer requests to be excused', 'Share the weekly poster']],
    ['CalendarRange', 'Every month', 'Admins', ['Post what is on after Fajr', 'Set a shared target', 'Challenge another mosque']],
    ['Trophy', 'Each season', 'Committee', ['Run a challenge with prizes', 'Ask sponsors via the wish-list', 'Print the certificates']],
  ];
  for (const [i, [ic, t, who, items]] of rhythm.entries()) {
    const x = 0.6 + i * 3.1;
    k.card(s, x, 1.6, 2.8, 4.45, { name: t });
    await k.dot(s, ic, x + 0.3, 1.9, 0.6, 'green');
    k.txt(s, t, { x: x + 0.3, y: 2.65, w: 2.3, h: 0.42, fontSize: 20, bold: true });
    k.txt(s, who, { x: x + 0.3, y: 3.07, w: 2.3, h: 0.3, fontSize: 13, bold: true, color: C.accent1 });
    items.forEach((it, j) => {
      const y = 3.6 + j * 0.78;
      s.addShape(k.pres.shapes.OVAL, { x: x + 0.32, y: y + 0.07, w: 0.14, h: 0.14, fill: { color: C.accent2 }, objectName: 'bullet' });
      k.txt(s, it, { x: x + 0.6, y, w: 2.05, h: 0.62, fontSize: 14 });
    });
  }
  k.card(s, 0.6, 6.2, 12.1, 0.55, { fill: C.accent1, t: 88, flat: true, r: 0.12, name: 'Automatic' });
  k.txt(s, 'Happens by itself: streaks, milestones and Masha’Allahs, the roll of honour, and weekly awards every Monday.', { x: 0.9, y: 6.32, w: 11.6, h: 0.32, fontSize: 14, color: C.accent4 });

  // ---------- regulars ----------
  s = k.content({
    kicker: 'PASTORAL CARE',
    title: 'Look after your regulars',
    notes: 'Who haven’t we seen lists regulars who have missed three dawns or more, so someone can call or visit. Requests to be excused appear on the dashboard and are approved in one tap. Staff are also told when many accounts check in from one phone on the same morning. Only mosque staff see these.',
  });
  k.tag(s, ['Admin', 'Volunteer']);
  const care = [
    ['HeartHandshake', 'Who haven’t we seen?', 'Regulars who have missed three dawns or more. A call or a visit may be all it takes.'],
    ['CalendarOff', 'Requests to be excused', 'Approve or decline in one tap. Approved days don’t break a streak.'],
    ['TriangleAlert', 'Unusual activity', 'You are told when many accounts check in from one phone on the same morning.'],
    ['EyeOff', 'Kept private', 'Only mosque staff see these lists.'],
  ];
  for (const [i, [ic, t, b]] of care.entries()) await k.row(s, ic, t, b, 0.6, 1.8 + i * 1.2, 6.0, { bodyH: 0.75 });
  k.pic(s, 'm-missing.jpg', { x: 6.85, y: 1.5, h: 5.3, alt: 'Who haven’t we seen: one person to check on' });
  k.pic(s, 'm-requests.jpg', { x: 9.85, y: 1.5, h: 5.3, alt: 'A request to be excused, with Approve and Decline' });

  // ---------- challenges ----------
  s = k.content({
    kicker: 'CHALLENGES',
    title: 'Challenges and prizes',
    notes: 'An admin creates a challenge with a name and dates, chooses whether Fajr at other mosques counts, and sets prizes for first, second and third, overall or for each age group, and for reaching a number of days. When it ends the winners are announced and certificates can be printed. The prizes are given by the mosque, not by the app.',
  });
  k.tag(s, ['Admin']);
  k.pic(s, 'm-challenge-edit.jpg', { x: 0.55, y: 1.5, h: 5.3, alt: 'Editing a challenge: a prize for each place and group' });
  k.pic(s, 'm-challenge.jpg', { x: 3.55, y: 1.5, h: 5.3, alt: '40 Days of Fajr: the kids’ podium with a bicycle, a scooter and a football' });
  const chSteps = [
    ['Name and dates', 'For example “40 Days of Fajr”, from the 1st.'],
    ['Choose what counts', 'Fajr at other mosques can count, so travellers keep their place.'],
    ['Set the prizes', 'For 1st, 2nd and 3rd, overall or per age group, and for reaching a number of days.'],
    ['Celebrate the winners', 'When it ends, winners are announced and certificates are ready to print.'],
  ];
  chSteps.forEach(([t, b], i) => k.step(s, i + 1, t, b, 7.0, 1.75 + i * 1.18, 5.7, { bodyH: 0.72 }));
  k.txt(s, 'Manage → New challenge. Prizes are given by your mosque, not by the app.', { x: 7.0, y: 6.45, w: 5.7, h: 0.3, fontSize: 13, italic: true, color: C.accent1 });

  // ---------- sponsors ----------
  s = k.content({
    kicker: 'SPONSORS',
    title: 'Sponsors and the prize wish-list',
    notes: 'List what the mosque would like for its prizes, such as two bicycles. Local businesses and families offer to give an item from the mosque’s page. The admin contacts them, and once the gift is agreed, confirms it: the sponsor is then thanked on the mosque page, the challenge and the mosque screen. Sponsors can also offer prizes, breakfast or funds to one mosque or every mosque in a country. Nothing is paid in the app.',
  });
  k.tag(s, ['Admin']);
  const wish = [
    ['List what you need', 'Manage → Prize wish-list: “Bicycle × 2”.'],
    ['A sponsor offers it', 'From your mosque’s page, with their contact details.'],
    ['You get in touch', 'Only admins see their email and phone.'],
    ['You confirm the gift', 'Once it is agreed between you.'],
    ['They are thanked', 'On your page, the challenge and the mosque screen.'],
  ];
  wish.forEach(([t, b], i) => k.step(s, i + 1, t, b, 0.6, 1.62 + i * 1.0, 6.0, { d: 0.44, titleSize: 17, bodyH: 0.4 }));
  k.pic(s, 'm-wishes.jpg', { x: 6.85, y: 1.5, h: 5.3, alt: 'The prize wish-list with a confirmed offer from Noor Cycles' });
  k.pic(s, 'm-sponsors.jpg', { x: 9.85, y: 1.5, h: 5.3, alt: 'Sponsor offers for the mosque, with email and phone' });

  // ---------- community ----------
  s = k.content({
    kicker: 'KEEP THEM COMING',
    title: 'Tools that build the community',
    notes: 'Beyond the leaderboard: post what is on after Fajr and see how many are staying; set a shared target with a reward; challenge another mosque to a friendly match; weekly awards every Monday; the roll of honour for forty dawns in a row; and a list and leaderboard for each madrasa class.',
  });
  k.tag(s, ['Admin', 'Volunteer']);
  const tools = [
    ['Coffee', 'After Fajr', 'Post breakfast or a halaqah; see who is staying.'],
    ['Target', 'A shared target', 'A reward when the whole mosque reaches a number.'],
    ['Swords', 'Friendly match', 'One week against another mosque, scored fairly.'],
    ['Award', 'Weekly awards', 'Most consistent, most improved, best newcomer.'],
    ['Crown', 'Roll of honour', 'Forty dawns in a row: a name on the page for good.'],
    ['GraduationCap', 'Classes', 'A list and a leaderboard for each madrasa class.'],
  ];
  for (const [i, [ic, t, b]] of tools.entries()) {
    const x = 0.6 + (i % 2) * 3.4, y = 1.6 + Math.floor(i / 2) * 1.75;
    k.card(s, x, y, 3.2, 1.55, { name: t });
    await k.dot(s, ic, x + 0.25, y + 0.25, 0.5, 'green');
    k.txt(s, t, { x: x + 0.9, y: y + 0.33, w: 2.2, h: 0.34, fontSize: 17, bold: true });
    k.txt(s, b, { x: x + 0.25, y: y + 0.85, w: 2.8, h: 0.6, fontSize: 14, color: C.accent6 });
  }
  k.pic(s, 'm-life.jpg', { x: 7.4, y: 1.6, h: 5.05, alt: 'The Community tab: Fajr here today and a friendly match' });
  k.pic(s, 'm-feed.jpg', { x: 10.15, y: 1.6, h: 5.05, alt: 'Milestones with Masha’Allah buttons' });

  // ---------- share ----------
  s = k.content({
    kicker: 'SHOW IT OFF',
    title: 'Share your results',
    notes: 'Four ways to show what your mosque is doing. The weekly poster is this week’s podium as an image, ready for WhatsApp or social media. Your public page is a link anyone can open, and there is code that shows the live podium on your own website. When a challenge ends there is a certificate for everyone who took part, to print or save as PDF. And the committee can download a spreadsheet of the last 90 days.',
  });
  k.tag(s, ['Admin', 'Volunteer']);
  const share = [
    ['ImageDown', 'Weekly poster', 'This week’s podium as an image, ready to post.'],
    ['Share2', 'Your public page', 'A link anyone can open, and code that shows the live podium on your website.'],
    ['ScrollText', 'Certificates', 'One for everyone in a challenge. Print them, or save as PDF.'],
    ['Download', 'Export attendance', 'A spreadsheet of the last 90 days, for your committee.'],
  ];
  for (const [i, [ic, t, b]] of share.entries()) await k.row(s, ic, t, b, 0.6, 1.75 + i * 1.25, 4.6, { bodyH: 0.75 });
  k.pic(s, 'a-weekly.jpg', { x: 5.4, y: 1.6, h: 5.05, alt: 'The weekly poster: Fajr this week at Masjid an-Noor, the podium and 196 check-ins' });
  k.pic(s, 'a-certs.jpg', { x: 9.85, y: 1.5, h: 5.3, alt: 'Certificates for 40 Days of Fajr, ready to print' });

  // ---------- world ----------
  s = k.content({
    kicker: 'BEYOND YOUR MOSQUE',
    title: 'Approval and the world leaderboard',
    notes: 'A new mosque works at once for its own congregation. It joins the world leaderboard after the Rijal al-Fajr team approves it, which keeps fake mosques out. Mosques are ranked by total check-ins and by consistency, so a small mosque can win, and the numbers add up by city, by country and in worldwide seasons.',
  });
  k.tag(s, ['Admin']);
  const world = [
    ['BadgeCheck', 'Approved by the Rijal al-Fajr team', 'This keeps fake mosques off the world leaderboard. Your own leaderboard works from day one.'],
    ['Globe', 'Ranked two ways', 'By total check-ins, and by consistency: the share of your people who come each day. A small mosque can win.'],
    ['CalendarRange', 'Cities, countries and seasons', 'The same numbers add up by city and country, and in worldwide seasons such as a winter 40 days.'],
    ['Award', 'Weekly mosque awards', 'Most consistent, most improved and best newcomer, among mosques.'],
  ];
  for (const [i, [ic, t, b]] of world.entries()) await k.row(s, ic, t, b, 0.6, 1.8 + i * 1.2, 8.7, { bodyH: 0.75 });
  k.pic(s, 'm-world.jpg', { x: 9.85, y: 1.5, h: 5.3, alt: 'The world leaderboard with mosque awards for last week' });

  // ---------- troubleshooting ----------
  s = k.content({
    kicker: 'TROUBLESHOOTING',
    title: 'If something goes wrong',
    notes: 'The eight things admins and volunteers are most likely to meet, and the fix for each. Most are put right from the attendance list or the mosque settings.',
  });
  k.tag(s, ['Admin', 'Volunteer']);
  await k.qa(s, [
    ['Clock', 'The Fajr time looks wrong', 'In settings, pick the method your timetable follows, or type your own times.'],
    ['UserCheck', 'Someone forgot to check in', 'Tick them on the attendance list: today, yesterday or two days ago.'],
    ['Undo2', 'A check-in was a mistake', 'Tap the name again on the attendance list to remove it.'],
    ['Globe', 'Not on the world leaderboard', 'A new mosque waits for approval. Practice mode also keeps it off.'],
    ['MapPinOff', 'The poster says “too far”', 'Check the mosque’s location in settings, or raise the poster distance.'],
    ['TriangleAlert', 'Many accounts, one phone', 'The dashboard warns you. Look at that day’s list.'],
    ['WifiOff', 'No signal at the door', 'Ticks are saved on the phone and sent later. A new name needs a signal.'],
    ['UserX', 'A helper cannot open Manage', 'Add them in settings, by the email they signed up with.'],
  ], { h: 1.16, pitch: 1.3, variant: 'goldSoft' });

  // ---------- privacy ----------
  s = k.content({
    kicker: 'TRUST',
    title: 'Privacy and safeguarding',
    notes: 'What a committee should know before it starts. For children only a display name and a group are stored. The public page shows a first name and an initial, and can be switched off so that names are seen only by members. The list of people who have stopped coming, and the reasons people give when asking to be excused, are seen only by mosque staff. Only admins see a sponsor’s contact details. Anyone can hide their own name. Location is asked once, at the printed poster, and only the distance is kept.',
  });
  k.tag(s, ['Admin']);
  await k.qa(s, [
    ['Baby', 'Children', 'Only a display name and a group are stored. No account, email or phone.'],
    ['Eye', 'Your public page', 'It shows a first name and an initial. Switch it off to keep names to members.'],
    ['Lock', 'Seen only by staff', 'Who has stopped coming, and the reason someone gives when asking to be excused.'],
    ['Contact', 'Sponsor details', 'Only admins see a sponsor’s email and phone.'],
    ['EyeOff', 'Hidden names', 'Anyone can hide their name. They then show as “Anonymous striver”.'],
    ['MapPin', 'Location', 'Asked once, at the printed poster. Only the distance is kept.'],
  ], { w: 8.95, h: 1.45, pitch: 1.58 });
  await k.band(s, 'ShieldCheck', 'No ads. No selling or sharing of data. Deleting an account removes its check-ins for good.', 6.33, { w: 8.95, h: 0.45 });
  k.pic(s, 'a-settings.jpg', { x: 9.85, y: 1.5, h: 5.3, alt: 'Mosque settings: daily goal, practice mode and the public leaderboard switch' });

  // ---------- part 3 ----------
  k.section('Organisations');
  k.divider({ num: 3, title: 'Organisations', body: 'Councils, school networks and cities: many mosques, one leaderboard', notes: 'Part three is for anyone who brings several mosques together: a council of mosques, a network of madrasas or schools, or a city.' });

  s = k.content({
    kicker: 'END TO END',
    title: 'Run an organisation in five steps',
    notes: 'Start an organisation from Me and give it a name. Its page shows a six-letter join code. Send the code to the admin of each mosque; they enter it in their mosque’s settings. From then on the organisation has one leaderboard across all its mosques, and can run challenges with prizes for all of them.',
  });
  k.tag(s, ['Organisation']);
  const org = [
    ['Network', 'Start it', 'Me → Start an organisation, and give it a name.'],
    ['KeyRound', 'Get the join code', 'A 6-letter code shows on the organisation’s page.'],
    ['Share2', 'Share the code', 'Send it to the admin of each mosque.'],
    ['Building2', 'Mosques join', 'Each admin enters it in Settings → Organisation.'],
    ['Trophy', 'Run it together', 'One leaderboard, and challenges across all your mosques.'],
  ];
  for (const [i, [ic, t, b]] of org.entries()) {
    const x = 0.6 + i * 2.475;
    k.card(s, x, 1.65, 2.2, 3.35, { name: t });
    k.num(s, i + 1, x + 0.25, 1.9, 0.46);
    await k.dot(s, ic, x + 1.45, 1.88, 0.5, 'soft');
    k.txt(s, t, { x: x + 0.25, y: 2.6, w: 1.8, h: 0.66, fontSize: 17, bold: true });
    k.txt(s, b, { x: x + 0.25, y: 3.3, w: 1.75, h: 1.5, fontSize: 14, color: C.accent6 });
    if (i < 4) {
      s.addShape(k.pres.shapes.CHEVRON, { x: x + 2.255, y: 3.18, w: 0.17, h: 0.3, fill: { color: C.accent2 }, objectName: 'Next step' });
    }
  }
  k.card(s, 0.6, 5.3, 12.1, 1.45, { fill: C.accent1, t: 88, flat: true, name: 'What the organisation gets' });
  k.txt(s, 'What the organisation gets', { x: 0.95, y: 5.5, w: 5, h: 0.35, fontSize: 16, bold: true, color: C.accent1 });
  const gets = [['Trophy', 'One leaderboard for all its mosques'], ['Gift', 'Challenges with prizes for all'], ['Users', 'Top strivers across mosques'], ['HandHeart', 'Sponsor offers in its countries']];
  for (const [i, [ic, t]] of gets.entries()) {
    const x = 0.95 + i * 2.95;
    await k.dot(s, ic, x, 5.98, 0.46, 'green');
    k.txt(s, t, { x: x + 0.6, y: 5.95, w: 2.25, h: 0.55, fontSize: 14, bold: true });
  }

  s = k.content({
    kicker: 'ON THE PHONE',
    title: 'What it looks like',
    notes: 'On the left, starting an organisation from Me. In the middle, a mosque admin entering the join code in their settings. On the right, the organisation’s own page: its total, its mosques ranked, its challenges, and the join code that only its owner sees.',
  });
  k.tag(s, ['Organisation']);
  const orgShots = [
    ['m-orgsheet.jpg', 'Start it from Me', 'Start an organisation: a name, then Create'],
    ['m-orgjoin.jpg', 'A mosque enters the code', 'Mosque settings: the organisation join code'],
    ['m-org.jpg', 'The organisation’s page', 'UK Fajr League: check-ins, mosques and challenges'],
  ];
  for (const [i, [file, cap, alt]] of orgShots.entries()) {
    const cx = 2.45 + i * 4.22;
    k.pic(s, file, { x: cx - k.wOf(file, 4.75) / 2, y: 1.42, h: 4.75, alt });
    k.num(s, i + 1, cx - 1.55, 6.27, 0.42);
    k.txt(s, cap, { x: cx - 1.0, y: 6.31, w: 3.0, h: 0.36, fontSize: 16, bold: true });
    if (i < 2) await k.arrow(s, cx + 1.88, 3.55);
  }

  // ---------- checklist ----------
  k.section('Launch');
  s = k.content({
    kicker: 'QUESTIONS',
    title: 'What committees usually ask',
    notes: 'The questions committees ask most often before they start.',
  });
  k.tag(s, ['Admin']);
  const faq = [
    ['Wallet', 'Does it cost anything?', 'No. It is free for people and for mosques, with no ads.'],
    ['Baby', 'What is stored about children?', 'Only a display name and an age group. No phone, email or account.'],
    ['WifiOff', 'What if the hall has no signal?', 'Ticks on the attendance list are saved on the phone and sent later.'],
    ['Smartphone', 'Do people need to install an app?', 'No. It runs in any phone browser. Store apps are coming soon.'],
    ['Languages', 'Which languages?', 'Fifteen, including Arabic, Urdu, Bengali, Turkish, Malay and Swahili.'],
    ['Gift', 'Who gives the prizes?', 'Your mosque or organisation. The app shows them; no money passes through it.'],
  ];
  for (const [i, [ic, q, a]] of faq.entries()) {
    const x = 0.6 + (i % 2) * 6.2, y = 1.6 + Math.floor(i / 2) * 1.72;
    k.card(s, x, y, 5.9, 1.52, { name: q });
    await k.dot(s, ic, x + 0.3, y + 0.3, 0.56, 'soft');
    k.txt(s, q, { x: x + 1.1, y: y + 0.27, w: 4.6, h: 0.36, fontSize: 16, bold: true });
    k.txt(s, a, { x: x + 1.1, y: y + 0.66, w: 4.6, h: 0.72, fontSize: 14, color: C.accent6 });
  }

  s = k.content({
    kicker: 'READY?',
    title: 'Launch checklist',
    notes: 'A short checklist for the committee: six things before the first Fajr, and six for the first week.',
  });
  k.tag(s, ['Admin']);
  const lists = [
    ['Before your first Fajr', [
      'Register the mosque and check its location',
      'Set the prayer-time method or your timetable',
      'Try it in practice mode, then switch it off',
      'Put up the mosque screen or the poster',
      'Add your admins and volunteers',
      'Add the children and print their cards',
    ]],
    ['In the first week', [
      'Announce it after Jumu‘ah and share the link',
      'Have a volunteer at the door for the first days',
      'Start a challenge, even with a small prize',
      'Ask local businesses to sponsor from your page',
      'Check “Who haven’t we seen?” each week',
      'Post the weekly poster on your social media',
    ]],
  ];
  for (const [i, [head, items]] of lists.entries()) {
    const x = 0.6 + i * 6.2;
    k.card(s, x, 1.6, 5.9, 5.15, { name: head });
    k.txt(s, head, { x: x + 0.35, y: 1.88, w: 5.2, h: 0.42, fontSize: 20, bold: true, color: i === 0 ? C.accent1 : C.accent4 });
    for (const [j, item] of items.entries()) {
      const y = 2.62 + j * 0.7;
      await k.dot(s, 'Check', x + 0.35, y, 0.4, i === 0 ? 'green' : 'gold');
      k.txt(s, item, { x: x + 0.95, y: y + 0.04, w: 4.75, h: 0.36, fontSize: 16 });
    }
  }

  // ---------- quick reference ----------
  s = k.content({
    kicker: 'KEEP THIS PAGE',
    title: 'Where to find everything',
    notes: 'A one-page reference to print and keep by the door. Manage is the mosque’s home: open it from Me, where it says You are an admin or You are a volunteer, or from your mosque’s page. The first eight rows are open to volunteers and admins; the last six are for admins only.',
  });
  k.tag(s, ['Admin', 'Volunteer']);
  k.where(s, 'Open Manage from Me → “You are an admin”, or from your mosque’s page', 0.6, 1.5, 7.4);
  const tick = { text: '✓', options: { bold: true, color: C.accent1, align: 'center' } };
  const dash = { text: '–', options: { color: C.accent6, align: 'center' } };
  const centre = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.accent4 }, align: 'center' } });
  const ref = [
    ['Open the mosque screen', 'Manage → Open the mosque screen', tick, tick],
    ['Tick names, scan cards, excuse a day', 'Manage → Attendance list', tick, tick],
    ['Add a whole register at once', 'Attendance list → Add many names from a spreadsheet', tick, tick],
    ['Print the poster and member cards', 'Manage → Poster and member cards', tick, tick],
    ['See who has stopped coming', 'Manage → Who haven’t we seen?', tick, tick],
    ['Answer requests to be excused', 'Manage → Asking to be excused', tick, tick],
    ['Post what is on after Fajr, run classes', 'Manage → After Fajr · Classes', tick, tick],
    ['Share the podium, export attendance', 'Manage → Weekly poster · Share your leaderboard · Export attendance', tick, tick],
    ['Change Fajr times, the goal, practice mode', 'Manage → Mosque settings (the icon, top right)', tick, dash],
    ['Add admins and volunteers', 'Mosque settings → Admins and volunteers', tick, dash],
    ['Start a challenge with prizes', 'Manage → New challenge', tick, dash],
    ['Sponsors and the prize wish-list', 'Manage → Sponsors · Prize wish-list', tick, dash],
    ['Friendly match, shared target', 'Manage → Friendly match · Shared target', tick, dash],
    ['Join an organisation', 'Mosque settings → Organisation', tick, dash],
  ];
  const refBody = [
    [hdr('To do this'), hdr('Go to'), centre('Admin'), centre('Volunteer')],
    ...ref.map((r, i) => r.map((c, j) => {
      const cell = typeof c === 'string' ? { text: c, options: { bold: j === 0 } } : { text: c.text, options: { ...c.options } };
      cell.options.fill = { color: i % 2 ? C.background2 : C.background1 };
      if (j === 1) cell.options.color = C.accent1;
      return cell;
    })),
  ];
  s.addTable(refBody, {
    x: 0.6, y: 2.15, w: 12.1, colW: [4.2, 5.9, 1.0, 1.0], rowH: 0.305, fontSize: 12.5, color: C.text1, valign: 'middle',
    margin: [0, 0.1, 0, 0.12], border: { type: 'solid', pt: 0.75, color: 'DCE3DF' },
  });

  // ---------- close ----------
  s = k.titleSlide({
    kicker: 'RIJAL AL-FAJR',
    title: 'Bring your mosque to Fajr',
    sub: 'Register today at rijalalfajr.app. Free, with no ads, in 15 languages.',
    notes: 'Everything in this guide is free for mosques and organisations. Scan the code to open rijalalfajr.app and register your mosque. Give your congregation the companion guide, How check-in works.',
  });
  k.qrCard(s, 9.1, 1.3);

  await k.save(__dirname + '/out/Rijal al-Fajr - Guide for mosque admins - Set up and run.pptx');
})().catch((e) => { console.error(e); process.exit(1); });
