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
.k { margin-top: 62px; font-size: 20px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; }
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
.num { position: absolute; top: -70px; font-size: 420px; font-weight: 800; letter-spacing: -.06em; line-height: 1; opacity: .07; z-index: 0; }
.body > :not(.num) { z-index: 1; }
.quote { font-size: 44px; line-height: 1.3; font-weight: 600; letter-spacing: -.02em; }
.src { margin-top: 18px; font-size: 20px; font-weight: 800; letter-spacing: .16em; color: #f0c066; text-transform: uppercase; }
`;
const li = (icon, t, d) => `<div class="li"><i>${ic(icon)}</i><div>${t}${d ? `<span>${d}</span>` : ''}</div></div>`;
const card = (small, b, p) => `<div class="card">${small ? `<small>${small}</small>` : ''}<b>${b}</b>${p ? `<p>${p}</p>` : ''}</div>`;
const stat = (big, p, gold) => `<div class="card"><div class="big${gold ? ' gold' : ''}">${big}</div><p>${p}</p></div>`;
const phone = (file, style) => `<div class="phone" style="${style}"><img src="${R}${file}"></div>`;

const posts = [
  ['dark', 'Top 10 features · No. 1 · QR check-in', 'Scan at the door.<br><em>Done in seconds.</em>', '', `<div class="num" style="right:-10px">1</div>${phone('c-scan.png', 'left:44px;top:26px;transform:rotate(-5deg)')}<div class="col" style="margin-left:480px;gap:22px;justify-content:center"><div class="card" style="padding:24px 26px">${li('QrCode', 'A new code every 30 seconds', 'A photo sent home will not work')}</div><div class="card" style="padding:24px 26px">${li('Camera', 'Just your phone camera', 'Nothing to install')}</div><div class="card" style="padding:24px 26px">${li('UserPlus', 'New? Sign up on the spot', 'Your first Fajr counts')}</div></div>`],
  ['light', 'Top 10 features · No. 2 · Streaks and badges', 'Every dawn<br><em>adds up.</em>', '', `<div class="num" style="left:-10px">2</div><div class="col" style="margin-right:470px;gap:22px;justify-content:center"><div class="card" style="padding:24px 26px">${li('Flame', 'Your streak, day by day', 'Excused days do not break it')}</div><div class="card" style="padding:24px 26px">${li('Award', 'Ten badges to earn', 'From First Dawn to Hundred Dawns')}</div><div class="card" style="padding:24px 26px">${li('Crown', 'The roll of honour', 'Forty dawns in a row, for good')}</div></div>${phone('u-me.png', 'right:44px;top:26px;transform:rotate(5deg)')}`],
  ['dark', 'Top 10 features · No. 3 · The mosque podium', 'Who is on<br><em>the podium?</em>', '', `<div class="num" style="right:-10px">3</div>${phone('c-podium.png', 'left:44px;top:26px;transform:rotate(-5deg)')}<div class="col" style="margin-left:480px;gap:22px;justify-content:center"><div class="card" style="padding:24px 26px">${li('Trophy', '1st, 2nd and 3rd', 'By week, month or all time')}</div><div class="card" style="padding:24px 26px">${li('Users', 'Kids, youth and adults', 'A podium for each group')}</div><div class="card" style="padding:24px 26px">${li('EyeOff', 'Rather stay private?', 'Hide your name with one switch')}</div></div>`],
  ['light', 'Top 10 features · No. 4 · Family check-in', 'One scan.<br><em>The whole family.</em>', '', `<div class="num" style="left:-10px">4</div><div class="col" style="margin-right:470px;gap:22px;justify-content:center"><div class="card" style="padding:24px 26px">${li('UserPlus', 'Add your children in Me', 'Only a name and an age group')}</div><div class="card" style="padding:24px 26px">${li('ScanLine', 'Tick who is with you', 'Everyone is checked in at once')}</div><div class="card" style="padding:24px 26px">${li('Star', 'A star chart for each child', 'And a card of their own')}</div></div>${phone('c-family.png', 'right:44px;top:26px;transform:rotate(5deg)')}`],
  ['dark', 'Top 10 features · No. 5 · Fajr buddies', 'Wake up.<br><em>Wake a friend.</em>', '', `<div class="num" style="right:-10px">5</div>${phone('u-buddies.png', 'left:44px;top:26px;transform:rotate(-5deg)')}<div class="col" style="margin-left:480px;gap:22px;justify-content:center"><div class="card" style="padding:24px 26px">${li('Sun', 'Tap “I’m awake”', 'Your buddies see you are up')}</div><div class="card" style="padding:24px 26px">${li('HeartHandshake', 'See who made it today', 'Share your code or your link')}</div><div class="card" style="padding:24px 26px">${li('BellRing', 'Nudge who has not', 'A friendly push, inside the app')}</div></div>`],
  ['light', 'Top 10 features · No. 6 · The attendance list', 'No phone?<br><em>Still counted.</em>', '', `<div class="num" style="left:-10px">6</div><div class="col" style="margin-right:470px;gap:22px;justify-content:center"><div class="card" style="padding:24px 26px">${li('ClipboardCheck', 'Tick a name at the door', 'For children and elders')}</div><div class="card" style="padding:24px 26px">${li('IdCard', 'Or scan a printed card', 'One after another')}</div><div class="card" style="padding:24px 26px">${li('WifiOff', 'Works with no signal', 'Ticks send themselves later')}</div></div>${phone('c-list.png', 'right:44px;top:26px;transform:rotate(5deg)')}`],
  ['dark', 'Top 10 features · No. 7 · Challenges and prizes', 'Run a challenge.<br><em>Give real prizes.</em>', '', `<div class="num" style="right:-10px">7</div>${phone('m-challenge.png', 'left:44px;top:26px;transform:rotate(-5deg)')}<div class="col" style="margin-left:480px;gap:22px;justify-content:center"><div class="card" style="padding:24px 26px">${li('CalendarRange', 'Choose the name and dates', 'Such as 40 Days of Fajr')}</div><div class="card" style="padding:24px 26px">${li('Gift', 'Set a prize for each place', 'Overall, or for each age group')}</div><div class="card" style="padding:24px 26px">${li('ScrollText', 'A certificate for everyone', 'Ready to print at the end')}</div></div>`],
  ['light', 'Top 10 features · No. 8 · Who haven’t we seen?', 'Notice who<br><em>stopped coming.</em>', '', `<div class="num" style="left:-10px">8</div><div class="col" style="margin-right:470px;gap:22px;justify-content:center"><div class="card" style="padding:24px 26px">${li('HeartHandshake', 'Regulars who missed three', 'A call or a visit may be all it takes')}</div><div class="card" style="padding:24px 26px">${li('Lock', 'Only mosque staff see it', 'Kept private')}</div><div class="card" style="padding:24px 26px">${li('CalendarOff', 'Ill or travelling?', 'Excuse the days in one tap')}</div></div>${phone('m-missing.png', 'right:44px;top:26px;transform:rotate(5deg)')}`],
  ['dark', 'Top 10 features · No. 9 · The world leaderboard', 'Your mosque,<br><em>on the world stage.</em>', '', `<div class="num" style="right:-10px">9</div>${phone('m-world.png', 'left:44px;top:26px;transform:rotate(-5deg)')}<div class="col" style="margin-left:480px;gap:22px;justify-content:center"><div class="card" style="padding:24px 26px">${li('Globe', 'Ranked by consistency', 'So a small mosque can win')}</div><div class="card" style="padding:24px 26px">${li('Swords', 'Friendly matches', 'One week against another mosque')}</div><div class="card" style="padding:24px 26px">${li('Award', 'Weekly mosque awards', 'Most consistent, most improved')}</div></div>`],
  ['light', 'Top 10 features · No. 10 · My patterns', 'Know your<br><em>hardest morning.</em>', '', `<div class="num" style="left:-10px">10</div><div class="col" style="margin-right:470px;gap:22px;justify-content:center"><div class="card" style="padding:24px 26px">${li('ChartColumn', 'Your hardest weekday', 'From your last twelve weeks')}</div><div class="card" style="padding:24px 26px">${li('Clock', 'Are you arriving earlier?', 'Compared with the month before')}</div><div class="card" style="padding:24px 26px">${li('Lock', 'Only you see this', 'Not your mosque, not your buddies')}</div></div>${phone('u-patterns.png', 'right:44px;top:26px;transform:rotate(5deg)')}`],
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
    await page.screenshot({ path: `${__dirname}/out2/feature-${n}.png` });
    console.log(n, over ? 'OVERFLOW' : 'ok');
  }
  await browser.close();
})();
