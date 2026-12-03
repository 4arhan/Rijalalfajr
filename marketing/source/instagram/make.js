// Ten Instagram posts (1080 x 1350) for Rijal al-Fajr, drawn as web pages and photographed.
const { chromium } = require('playwright');
const fs = require('fs');
const S = '/tmp/claude-0/-home-user-Rijalalfajr/c50d380a-64e4-5a52-bb93-51c701504d5b/scratchpad/';
const R = 'file://' + S + 'deck/raw/';
const FONT = 'file:///home/user/Rijalalfajr/node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2';
const ICON = 'file:///home/user/Rijalalfajr/public/icon.svg';
const lucide = require('/home/user/Rijalalfajr/node_modules/lucide');
const ic = (name, size = 30) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${lucide[name].map(([t, a]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('')}</svg>`;

const css = `
@font-face { font-family: Manrope; src: url(${FONT}); font-weight: 200 800; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 1080px; height: 1350px; font-family: Manrope, sans-serif; overflow: hidden; }
.p { position: relative; width: 1080px; height: 1350px; padding: 76px 72px 70px; overflow: hidden; display: flex; flex-direction: column; }
.dark { color: #eef8f2; background: radial-gradient(900px 700px at 96% -6%, rgba(245,190,92,.30), transparent 60%), radial-gradient(900px 800px at -10% 4%, rgba(64,214,160,.22), transparent 60%), linear-gradient(165deg, #15402f 0%, #0b2319 48%, #06130f 100%); }
.light { color: #0f1a15; background: radial-gradient(900px 700px at 100% -10%, rgba(123,234,188,.55), transparent 60%), radial-gradient(700px 600px at -10% 100%, rgba(240,192,102,.22), transparent 60%), #f2f5f2; }
.top { display: flex; align-items: center; justify-content: space-between; font-weight: 700; font-size: 25px; }
.top span.b { display: flex; align-items: center; gap: 14px; }
.top img { width: 46px; height: 46px; border-radius: 12px; }
.top .n { font-size: 20px; letter-spacing: .14em; opacity: .65; font-weight: 650; }
.k { margin-top: 62px; font-size: 21px; font-weight: 800; letter-spacing: .2em; text-transform: uppercase; }
.dark .k { color: #f0c066; } .light .k { color: #0a7a57; }
h1 { margin-top: 18px; font-size: 100px; line-height: 1.0; letter-spacing: -.045em; font-weight: 650; }
.dark h1 em { color: #7beabc; } .light h1 em { color: #0a7a57; } h1 em { font-style: normal; }
.sub { margin-top: 26px; font-size: 30px; line-height: 1.4; max-width: 880px; font-weight: 500; }
.dark .sub { color: #b4ccc1; } .light .sub { color: #45524c; }
.body { flex: 1; margin: 44px -30px 0; padding: 0 30px; position: relative; display: flex; gap: 30px; min-height: 0; overflow: hidden; }
.xt { gap: 12px !important; } .xt .card { padding: 16px 26px !important; } .xt .card small { margin-bottom: 6px; }
.tight { gap: 16px !important; } .tight .card { padding: 20px 28px; } .tight .card .big { font-size: 64px; } .tight .card p { font-size: 23px; margin-top: 6px; }
.col { display: flex; flex-direction: column; gap: 22px; flex: 1; min-width: 0; }
.card { border-radius: 30px; padding: 30px 32px; }
.dark .card { background: rgba(168,240,207,.08); border: 1.5px solid rgba(168,240,207,.18); }
.light .card { background: #fff; box-shadow: 0 2px 4px rgba(10,30,22,.05), 0 30px 50px -34px rgba(10,60,44,.5); }
.card .big { font-size: 78px; font-weight: 500; letter-spacing: -.04em; line-height: 1; }
.dark .card .big { color: #7beabc; } .light .card .big { color: #0a7a57; }
.card .big.gold { color: #e3a92f; }
.card b { display: block; font-size: 31px; font-weight: 750; letter-spacing: -.01em; }
.card p { margin-top: 10px; font-size: 25px; line-height: 1.38; font-weight: 500; }
.dark .card p { color: #b4ccc1; } .light .card p { color: #45524c; }
.card small { display: block; font-size: 17px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; margin-bottom: 12px; }
.dark .card small { color: #f0c066; } .light .card small { color: #0a7a57; }
.row { display: flex; gap: 20px; } .row .card { flex: 1; }
.li { display: flex; align-items: center; gap: 22px; font-size: 31px; font-weight: 700; }
.li i { flex: none; width: 60px; height: 60px; border-radius: 50%; display: grid; place-items: center; }
.dark .li i { background: #7beabc; color: #05291e; } .light .li i { background: #0a7a57; color: #fff; }
.li span { display: block; font-size: 23px; font-weight: 500; margin-top: 3px; }
.dark .li span { color: #b4ccc1; } .light .li span { color: #45524c; }
.phone { position: absolute; width: 400px; border-radius: 52px; padding: 11px; background: #0a1712; box-shadow: 0 50px 80px -30px rgba(0,0,0,.6), 0 0 0 1.5px rgba(168,240,207,.22); }
.phone img { display: block; width: 100%; border-radius: 42px; }
.tablet { position: absolute; border-radius: 30px; padding: 14px; background: #0a1712; box-shadow: 0 50px 80px -30px rgba(0,0,0,.55); }
.tablet img { display: block; width: 100%; border-radius: 18px; }
.paper { position: absolute; background: #fff; border-radius: 14px; box-shadow: 0 40px 60px -30px rgba(0,0,0,.5); overflow: hidden; }
.paper img { display: block; width: 100%; }
.chips { display: flex; flex-wrap: wrap; gap: 14px; }
.chips span { font-size: 24px; font-weight: 700; padding: 13px 24px; border-radius: 999px; }
.light .chips span { background: #fff; box-shadow: 0 2px 4px rgba(10,30,22,.08); } .dark .chips span { background: rgba(168,240,207,.12); border: 1.5px solid rgba(168,240,207,.2); }
.foot { display: flex; align-items: center; justify-content: space-between; margin-top: 34px; position: relative; z-index: 3; }
.url { display: inline-flex; align-items: center; gap: 16px; font-size: 28px; font-weight: 800; padding: 17px 20px 17px 32px; border-radius: 999px; }
.dark .url { background: #a8f0cf; color: #05291e; } .light .url { background: #0b2319; color: #fff; }
.url i { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; }
.dark .url i { background: #05291e; color: #a8f0cf; } .light .url i { background: #a8f0cf; color: #05291e; }
.foot .f { font-size: 22px; font-weight: 600; opacity: .7; }
.quote { font-size: 44px; line-height: 1.3; font-weight: 600; letter-spacing: -.02em; }
.src { margin-top: 18px; font-size: 20px; font-weight: 800; letter-spacing: .16em; color: #f0c066; text-transform: uppercase; }
`;
const li = (icon, t, d) => `<div class="li"><i>${ic(icon)}</i><div>${t}${d ? `<span>${d}</span>` : ''}</div></div>`;
const card = (small, b, p) => `<div class="card">${small ? `<small>${small}</small>` : ''}<b>${b}</b>${p ? `<p>${p}</p>` : ''}</div>`;
const stat = (big, p, gold) => `<div class="card"><div class="big${gold ? ' gold' : ''}">${big}</div><p>${p}</p></div>`;
const phone = (file, style) => `<div class="phone" style="${style}"><img src="${R}${file}"></div>`;

const posts = [
  ['dark', 'Why Fajr', 'Under the<br><em>protection of Allah.</em>', '',
    `<div class="col"><div class="card" style="padding:46px 48px;flex:1;display:flex;flex-direction:column;justify-content:center"><div class="quote" style="font-size:66px;line-height:1.18">“Whoever prays the dawn prayer is under the protection of Allah.”</div><div class="src">Sahih Muslim 657</div></div>
     <div class="row">${card('Before', 'I’m awake', 'One tap, and your buddies know you are up.')}${card('At the door', 'Scan the code', 'Your Fajr at the mosque is counted.')}${card('After', 'Keep going', 'One more dawn on your streak.')}</div></div>`],
  ['light', 'Check-in', 'Scan the code.<br><em>You’re counted.</em>', '',
    `${phone('c-scan.png', 'left:44px;top:26px;transform:rotate(-5deg)')}
     <div class="col tight" style="margin-left:480px">${stat('30 s', 'A new code on the mosque screen, so a photo sent home is useless')}${stat('3', 'ways to check in: the screen, a printed poster or the attendance list')}${stat('1', 'check-in per person per Fajr', true)}</div>`],
  ['dark', 'Streaks', 'One dawn<br><em>after another.</em>', '',
    `<div class="col tight" style="margin-right:470px">${stat('40', 'dawns in a row puts your name on your mosque’s roll of honour, for good', true)}${stat('10', 'badges to earn, from First Dawn to Hundred Dawns')}${card('', 'Ill or travelling?', 'Ask to be excused. Your streak carries on.')}</div>
     ${phone('c-today.png', 'right:44px;top:26px;transform:rotate(5deg)')}`],
  ['light', 'Families', 'Fajr for<br><em>little strivers.</em>', '',
    `<div class="col" style="margin-right:470px;gap:22px;justify-content:center">${[['Baby', 'No phone, no account', 'Only a name and an age group'], ['ScanLine', 'One scan for the family', 'A parent ticks who is there'], ['Star', 'A star for every dawn', 'Their own chart and badges'], ['IdCard', 'A card of their own', 'To show at the mosque door']].map((a) => `<div class="card" style="padding:22px 26px">${li(...a)}</div>`).join('')}</div>
     ${phone('c-kids.png', 'right:44px;top:26px;transform:rotate(5deg)')}`],
  ['dark', 'Friends', 'Easier<br><em>with friends.</em>', '',
    `${phone('u-awake.png', 'left:44px;top:26px;transform:rotate(-5deg)')}
     <div class="col tight xt" style="margin-left:480px">${card('Before Fajr', 'I’m awake', 'Tap when you get up. Your buddies and squad see it.')}${card('Buddies', 'See who made it', 'And nudge the one who has not.')}${card('Squads', 'Up to 10 friends', 'Ranked by days per member.')}${card('Milestones', 'Masha’Allah', 'Say it when someone reaches one.')}</div>`],
  ['light', 'For your mosque', 'See who comes<br><em>at dawn.</em>', '',
    `<div class="tablet" style="left:120px;right:120px;top:0"><img src="${R}c-screen.png"></div>
     <div class="row" style="position:absolute;left:30px;right:30px;bottom:6px">${card('', 'Live count', 'Against your daily goal.')}${card('', 'No phone?', 'Tick the list, or scan a card.')}${card('', 'Missing?', 'See which regulars stopped.')}</div>`],
  ['dark', 'Challenges', 'Forty days.<br><em>Real prizes.</em>', '',
    `<div class="col" style="margin-right:470px">${card('Your mosque decides', 'A prize for every place', '1st, 2nd and 3rd, overall or for kids, youth and adults.')}${card('Sponsors', 'A prize wish-list', 'Local shops and families offer what you need.')}${card('At the end', 'A certificate each', 'For everyone who took part.')}</div>
     ${phone('m-challenge.png', 'right:44px;top:26px;transform:rotate(5deg)')}`],
  ['light', 'The world', 'A small mosque<br><em>can top the world.</em>', '',
    `${phone('m-world.png', 'left:44px;top:26px;transform:rotate(-5deg)')}
     <div class="col" style="margin-left:480px">${card('Fair', 'Consistency, not size', 'Ranked by the share of your people who come each day.')}${card('Friendly match', 'One week, two mosques', 'Challenge another mosque and see who shows up.')}${card('Seasons', 'Cities and countries', 'The same numbers add up worldwide.')}</div>`],
  ['light', 'Ready to print', 'Print it.<br><em>Pin it up.</em>', 'Everything the app prints, for the door and the noticeboard.',
    `<div class="chips" style="position:absolute;left:30px;right:30px;top:0">${['QR poster', 'Member cards', 'Certificates', 'Weekly poster', 'Attendance spreadsheet'].map((c) => `<span>${c}</span>`).join('')}</div>
     <div class="paper" style="width:400px;left:60px;top:170px;transform:rotate(-5deg)"><img src="${R}poster-sheet.png"></div>
     <div class="paper" style="width:370px;right:70px;top:160px;transform:rotate(4deg)"><img src="file://${S}insta/cert.png"></div>
     <div class="paper" style="width:230px;right:330px;top:430px;transform:rotate(-3deg)"><img src="${R}card1.png"></div>`],
  ['dark', 'Start', 'Tomorrow’s Fajr is<br><em>a good day to start.</em>', '',
    `<div class="col" style="gap:20px;justify-content:center">${[['Check', 'Free'], ['Check', 'No ads'], ['Check', '15 languages'], ['Check', 'Nothing to install'], ['Check', 'For mosques and families']].map((a) => li(...a)).join('')}</div>
     <div style="width:440px;align-self:center;background:#fff;border-radius:40px;padding:34px 34px 26px;text-align:center;box-shadow:0 50px 80px -30px rgba(0,0,0,.6)"><img src="file://${S}deck/img/qr-site.png" style="width:100%;display:block"><div style="color:#45524c;font-size:22px;font-weight:600;margin-top:14px">Scan to open</div><div style="color:#0a7a57;font-size:36px;font-weight:800">rijalalfajr.app</div></div>`],
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  for (const [i, [tone, k, h, sub, body]] of posts.entries()) {
    const n = String(i + 1).padStart(2, '0');
    fs.writeFileSync(__dirname + '/page.html', `<!doctype html><meta charset="utf-8"><style>${css}</style><div class="p ${tone}"><div class="top"><span class="b"><img src="${ICON}">Rijal al-Fajr</span><span class="n">${n} / 10</span></div>
      <div class="k">${k}</div><h1>${h}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}<div class="body">${body}</div>
      <div class="foot"><span class="url">rijalalfajr.app <i>${ic('ArrowRight', 24)}</i></span><span class="f">Free · No ads · 15 languages</span></div></div>`);
    await page.goto('file://' + __dirname + '/page.html');
    await page.evaluate(() => document.fonts.ready); await page.waitForLoadState('networkidle'); await page.waitForTimeout(250);
    const over = await page.evaluate(() => [...document.querySelectorAll('.col')].some((c) => c.scrollHeight > c.clientHeight + 2 || c.getBoundingClientRect().bottom > c.parentElement.getBoundingClientRect().bottom + 2));
    await page.screenshot({ path: `${__dirname}/out/rijal-al-fajr-${n}.png` });
    console.log(n, over ? 'OVERFLOW' : 'ok');
  }
  await browser.close();
})();
