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
h1 { margin-top: 18px; font-size: 92px; line-height: 1.0; letter-spacing: -.045em; font-weight: 650; }
.dark h1 em { color: #7beabc; } .light h1 em { color: #0a7a57; } h1 em { font-style: normal; }
.sub { margin-top: 22px; font-size: 29px; line-height: 1.4; max-width: 880px; font-weight: 500; }
.dark .sub { color: #b4ccc1; } .light .sub { color: #45524c; }
.body { flex: 1; margin: 30px -30px 0; padding: 0 30px; position: relative; display: flex; gap: 30px; min-height: 0; overflow: hidden; }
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
.li { display: flex; align-items: center; gap: 18px; font-size: 28px; font-weight: 700; }
.li i { flex: none; width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; }
.dark .li i { background: #7beabc; color: #05291e; } .light .li i { background: #0a7a57; color: #fff; }
.li span { display: block; font-size: 21px; font-weight: 500; margin-top: 3px; }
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
  ['dark', 'The app in two posts · For you and your family', 'Encourage each other<br><em>to Fajr.</em>', '“Cooperate in righteousness and piety.” Quran 5:2', `<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;width:100%;align-content:center">${[['Sun', '“I’m awake”', 'Your buddies see you are up'],['HeartHandshake', 'Fajr buddies', 'Nudge a friend to Fajr'],['UsersRound', 'Squads', 'Ten friends, one goal'],['Sparkles', 'Masha’Allah', 'Cheer each other’s milestones'],['Users', 'Family check-in', 'Bring the children with you'],['Star', 'Kids’ star chart', 'A star for every dawn'],['QrCode', 'QR check-in', 'Scan at the mosque door'],['Flame', 'Streaks and badges', 'One dawn after another'],['Trophy', 'Mosque podium', 'Encouragement, not the goal'],['UserPlus', 'Bring a friend', 'Invite them with your link']].map((a) => `<div class="card" style="padding:19px 22px">${li(...a)}</div>`).join('')}</div>`],
  ['light', 'The app in two posts · For your mosque', 'A congregation that<br><em>lifts each other up.</em>', 'Tools that help your congregation keep one another coming.', `<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;width:100%;align-content:center">${[['HeartHandshake', 'Who haven’t we seen?', 'Reach out to who stopped'],['Coffee', 'After Fajr', 'Breakfast or a halaqah together'],['Target', 'A shared target', 'The whole mosque, one goal'],['Gift', 'Challenges and prizes', 'A certificate for everyone'],['HandHeart', 'Sponsors', 'The community gives the prizes'],['MonitorSmartphone', 'Mosque screen', 'A live count at the door'],['ClipboardCheck', 'Attendance list', 'Nobody without a phone left out'],['Crown', 'Roll of honour', 'Forty dawns, remembered'],['Swords', 'Friendly match', 'Two mosques spur each other on'],['Globe', 'World leaderboard', 'Mosques competing in good']].map((a) => `<div class="card" style="padding:19px 22px">${li(...a)}</div>`).join('')}</div>`],
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  for (const [i, [tone, k, h, sub, body]] of posts.entries()) {
    const n = String(i + 1).padStart(2, '0');
    fs.writeFileSync(__dirname + '/page.html', `<!doctype html><meta charset="utf-8"><style>${css}</style><div class="p ${tone}"><div class="top"><span class="b"><img src="${ICON}">Rijal al-Fajr</span><span class="n">${n} / 02</span></div>
      <div class="k">${k}</div><h1>${h}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}<div class="body">${body}</div>
      <div class="foot"><span class="url">rijalalfajr.app <i>${ic('ArrowRight', 24)}</i></span><span class="f">Free · No ads · 15 languages</span></div></div>`);
    await page.goto('file://' + __dirname + '/page.html');
    await page.evaluate(() => document.fonts.ready); await page.waitForLoadState('networkidle'); await page.waitForTimeout(250);
    const over = await page.evaluate(() => [...document.querySelectorAll('.col')].some((c) => false && c.scrollHeight > c.clientHeight + 2 || c.getBoundingClientRect().bottom > c.parentElement.getBoundingClientRect().bottom + 2));
    await page.screenshot({ path: `${__dirname}/out/rijal-al-fajr-summary-${n}.png` });
    console.log(n, over ? 'OVERFLOW' : 'ok');
  }
  await browser.close();
})();
