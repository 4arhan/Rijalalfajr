const { chromium } = require('playwright');
const fs = require('fs');
const S = '/tmp/claude-0/-home-user-Rijalalfajr/c50d380a-64e4-5a52-bb93-51c701504d5b/scratchpad/';
const FONT = 'file:///home/user/Rijalalfajr/node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2';
const svg = fs.readFileSync('/home/user/Rijalalfajr/public/icon.svg', 'utf8').replace(/<rect width="512"[^>]*\/>/, '');
const base = `@font-face{font-family:Manrope;src:url(${FONT});font-weight:200 800}*{box-sizing:border-box;margin:0;padding:0}body{font-family:Manrope,sans-serif;overflow:hidden}`;
const pages = {
  'instagram-profile': [1080, 1080, `<style>${base}body{width:1080px;height:1080px;background:radial-gradient(700px 600px at 80% 0%,rgba(245,190,92,.22),transparent 65%),linear-gradient(160deg,#17432f,#06130f);display:flex;flex-direction:column;align-items:center;justify-content:center}svg{width:640px;height:640px;display:block;margin-top:-70px}.t{margin-top:-70px;font-size:84px;font-weight:800;letter-spacing:-.03em;color:#eef8f2}.t em{font-style:normal;color:#7beabc}</style>${svg}<div class="t">rijalalfajr<em>.app</em></div>`],
  'facebook-cover': [1640, 624, `<style>${base}
    body{width:1640px;height:624px;color:#eef8f2;background:radial-gradient(700px 520px at 88% -10%,rgba(245,190,92,.34),transparent 62%),radial-gradient(800px 600px at -6% 0%,rgba(64,214,160,.24),transparent 60%),linear-gradient(165deg,#15402f 0%,#0b2319 50%,#06130f 100%)}
    .w{position:absolute;left:400px;right:400px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
    .b{display:flex;align-items:center;gap:14px;font-size:27px;font-weight:750}.b img{width:52px;height:52px;border-radius:14px}
    h1{margin-top:26px;font-size:68px;white-space:nowrap;line-height:1.02;letter-spacing:-.045em;font-weight:650}h1 em{font-style:normal;color:#7beabc}
    p{margin-top:20px;font-size:23px;color:#b4ccc1;font-weight:500;line-height:1.4}
    .u{margin-top:26px;font-size:25px;font-weight:800;background:#a8f0cf;color:#05291e;padding:13px 30px;border-radius:999px}
    .ph{position:absolute;width:300px;border-radius:40px;padding:9px;background:#0a1712;box-shadow:0 40px 70px -24px rgba(0,0,0,.65),0 0 0 1.5px rgba(168,240,207,.22)}.ph img{display:block;width:100%;border-radius:32px}
    </style>
    <div class="ph" style="left:70px;top:90px;transform:rotate(-6deg)"><img src="file://${S}deck/raw/c-scan.png"></div>
    <div class="ph" style="right:70px;top:90px;transform:rotate(6deg)"><img src="file://${S}deck/raw/c-today.png"></div>
    <div class="w"><div class="b"><img src="file:///home/user/Rijalalfajr/public/icon.svg">Rijal al-Fajr</div>
    <h1>Fajr at the mosque.<br><em>Every dawn. Together.</em></h1><p>Check in at your mosque, keep your streak,<br>and bring your family and friends.</p><span class="u">rijalalfajr.app</span></div>`],
};
(async () => {
  const b = await chromium.launch();
  for (const [name, [w, h, html]] of Object.entries(pages)) {
    fs.writeFileSync(__dirname + '/b.html', '<!doctype html><meta charset="utf-8">' + html);
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto('file://' + __dirname + '/b.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    await p.screenshot({ path: `${__dirname}/brand/${name}.png` }); await p.close();
  }
  await b.close();
})();
