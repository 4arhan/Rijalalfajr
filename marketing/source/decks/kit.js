// Shared pieces for the two Rijal al-Fajr decks: theme, layouts, icons and slide helpers.
const fs = require('fs');
const pptxgen = require('pptxgenjs');
const sharp = require('sharp');
const lucide = require('/home/user/Rijalalfajr/node_modules/lucide');

const SKILL = fs.readdirSync('/root/.claude/skills/synced').map((d) => `/root/.claude/skills/synced/${d}/pptx`).find((p) => fs.existsSync(p));
const { applyTheme } = require(SKILL + '/scripts/apply_theme.js');
const IMG = __dirname + '/img/';

const THEME = {
  name: 'Rijal al-Fajr',
  headFontFace: 'Calibri',
  bodyFontFace: 'Calibri',
  colors: {
    dk1: '0F1A15', lt1: 'FFFFFF', dk2: '0B2319', lt2: 'F4F7F5',
    accent1: '0A7A57', accent2: 'E3A92F', accent3: '7BEABC', accent4: '15402F', accent5: 'C2814F', accent6: '5B6A63',
    hlink: '0A7A57', folHlink: '15402F',
  },
};

// ---------- images ----------
const dims = {};
const px = {};
async function loadDims() {
  for (const f of fs.readdirSync(IMG)) {
    const m = await sharp(IMG + f).metadata();
    dims[f] = m.width / m.height;
    px[f] = { w: m.width, h: m.height };
  }
}
const BOXES = JSON.parse(fs.readFileSync(__dirname + '/boxes.json', 'utf8'));

const iconCache = {};
async function icon(name, hex) {
  const key = name + hex;
  if (iconCache[key]) return iconCache[key];
  const node = lucide[name];
  if (!node) throw new Error('No icon ' + name);
  const inner = node.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24" fill="none" stroke="#${hex}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return (iconCache[key] = 'image/png;base64,' + buf.toString('base64'));
}

// Rough width check: warns when a text is likely to need more lines than its box holds.
function fits(text, w, h, pt, label) {
  const perLine = Math.floor((w * 72) / (pt * 0.5));
  const lines = String(text).split('\n').reduce((n, part) => n + Math.max(1, Math.ceil(part.length / perLine)), 0);
  const need = (lines * pt * 1.2) / 72;
  if (need > h + 0.02) console.log(`  ! may overflow (${lines} lines, ${need.toFixed(2)}" > ${h}"): ${label ?? text.slice(0, 50)}`);
}

function makeDeck(footer) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.author = 'Rijal al-Fajr';
  pres.company = 'Rijal al-Fajr';
  const C = pres.SchemeColor;

  pres.defineSlideMaster({
    title: 'TITLE',
    background: { path: IMG + 'dawn.jpg' },
    objects: [
      { placeholder: { options: { name: 'kicker', type: 'body', x: 0.7, y: 1.45, w: 6.6, h: 0.4, fontSize: 14, bold: true, color: C.accent2, charSpacing: 3, margin: 0, align: 'left' }, text: '' } },
      { placeholder: { options: { name: 'title', type: 'title', x: 0.7, y: 1.95, w: 6.4, h: 2.2, fontSize: 50, bold: true, color: C.background1, valign: 'top', align: 'left', margin: 0 }, text: '' } },
      { placeholder: { options: { name: 'subtitle', type: 'body', x: 0.7, y: 4.25, w: 6.1, h: 1.2, fontSize: 20, color: C.accent3, valign: 'top', margin: 0, align: 'left' }, text: '' } },
      { text: { text: 'rijalalfajr.app', options: { x: 0.7, y: 6.85, w: 4, h: 0.35, fontSize: 14, bold: true, color: C.background1, margin: 0 } } },
    ],
  });
  pres.defineSlideMaster({
    title: 'DIVIDER',
    background: { path: IMG + 'night.jpg' },
    objects: [
      { placeholder: { options: { name: 'num', type: 'body', x: 0.7, y: 1.7, w: 3, h: 1.5, fontSize: 96, bold: true, color: C.accent2, margin: 0, valign: 'bottom', align: 'left' }, text: '' } },
      { placeholder: { options: { name: 'title', type: 'title', x: 0.7, y: 3.35, w: 9, h: 1.0, fontSize: 44, bold: true, color: C.background1, margin: 0, valign: 'top', align: 'left' }, text: '' } },
      { placeholder: { options: { name: 'body', type: 'body', x: 0.7, y: 4.45, w: 8.5, h: 1.0, fontSize: 20, color: C.accent3, margin: 0, valign: 'top', align: 'left' }, text: '' } },
      { text: { text: footer, options: { x: 0.7, y: 6.95, w: 8, h: 0.3, fontSize: 10, color: C.accent3, margin: 0 } } },
    ],
  });
  pres.defineSlideMaster({
    title: 'QUOTE',
    background: { path: IMG + 'night.jpg' },
    objects: [
      { text: { text: '“', options: { x: 0.85, y: 0.55, w: 1.5, h: 1.6, fontSize: 150, bold: true, color: C.accent2, margin: 0, valign: 'top', fontFace: 'Cambria' } } },
      { placeholder: { options: { name: 'quote', type: 'body', x: 1.2, y: 1.95, w: 10.6, h: 2.5, fontSize: 38, color: C.background1, margin: 0, valign: 'top', align: 'left', italic: true, fontFace: 'Cambria' }, text: '' } },
      { placeholder: { options: { name: 'source', type: 'body', x: 1.2, y: 4.55, w: 8, h: 0.45, fontSize: 18, bold: true, color: C.accent2, margin: 0, align: 'left' }, text: '' } },
      { placeholder: { options: { name: 'body', type: 'body', x: 1.2, y: 5.55, w: 9.5, h: 0.9, fontSize: 20, color: C.accent3, margin: 0, align: 'left', valign: 'top' }, text: '' } },
      { text: { text: footer, options: { x: 0.7, y: 6.95, w: 8, h: 0.3, fontSize: 10, color: C.accent3, margin: 0 } } },
    ],
  });
  pres.defineSlideMaster({
    title: 'CONTENT',
    background: { color: C.background2 },
    objects: [
      { placeholder: { options: { name: 'kicker', type: 'body', x: 0.6, y: 0.38, w: 9, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2, margin: 0, align: 'left' }, text: '' } },
      { placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.66, w: 12.1, h: 0.72, fontSize: 32, bold: true, color: C.text1, valign: 'top', align: 'left', margin: 0 }, text: '' } },
      { text: { text: footer, options: { x: 0.6, y: 7.03, w: 8, h: 0.28, fontSize: 10, color: C.accent6, margin: 0 } } },
    ],
    slideNumber: { x: 12.2, y: 7.03, w: 0.5, h: 0.28, fontSize: 10, color: C.accent6, align: 'right', margin: 0 },
  });

  let section = '';
  const k = {
    pres, C,
    section(title) { section = title; pres.addSection({ title }); },
    slide(master, notes) {
      const s = pres.addSlide({ masterName: master, sectionTitle: section });
      if (notes) s.addNotes(notes);
      return s;
    },
    titleSlide({ kicker, title, sub, notes }) {
      const s = k.slide('TITLE', notes);
      s.addText(kicker, { placeholder: 'kicker' });
      s.addText(title, { placeholder: 'title' });
      s.addText(sub, { placeholder: 'subtitle' });
      return s;
    },
    divider({ num, title, body, notes }) {
      const s = k.slide('DIVIDER', notes);
      s.addText(String(num), { placeholder: 'num' });
      s.addText(title, { placeholder: 'title' });
      s.addText(body, { placeholder: 'body' });
      return s;
    },
    quote({ quote, source, body, notes }) {
      const s = k.slide('QUOTE', notes);
      s.addText(quote, { placeholder: 'quote' });
      s.addText(source, { placeholder: 'source' });
      s.addText(body, { placeholder: 'body' });
      return s;
    },
    // A numbered marker on a part of a framed screenshot, found from where the browser drew it.
    mark(s, place, file, kind, boxName, n, anchor = 'outLeft') {
      const b = BOXES[boxName];
      if (!b) throw new Error('No box ' + boxName);
      let cx = b.x, cy = b.y + b.h / 2;
      if (anchor === 'outLeft') cx = b.x - 24;
      if (anchor === 'right') cx = b.x + b.w + 20;
      if (anchor === 'top') { cx = b.x + b.w / 2; cy = b.y - 2; }
      if (anchor === 'upper') cy = b.y + 30;
      if (anchor === 'aboveRight') { cx = b.x + b.w + 20; cy = b.y - 26; }
      if (anchor === 'above') { cx = b.x + b.w / 2; cy = b.y - 20; }
      if (anchor === 'inRight') { cx = b.x + b.w - 26; cy = b.y + 26; }
      const [pad, perCss] = kind === 'phone' ? [40 + 14, 540 / 390] : [50 + 24, 1];
      const scale = place.w / px[file].w;
      const d = kind === 'phone' ? 0.32 : 0.36;
      const x = place.x + (pad + cx * perCss) * scale - d / 2;
      const y = place.y + (pad + cy * perCss) * scale - d / 2;
      s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: C.accent2 }, line: { color: 'FFFFFF', width: 1.5 }, shadow: { type: 'outer', color: '000000', blur: 4, offset: 1, angle: 90, opacity: 0.35 }, objectName: `Callout ${n}` });
      s.addText(String(n), { isTextBox: true, x, y, w: d, h: d, margin: 0, align: 'center', valign: 'middle', bold: true, fontSize: kind === 'phone' ? 12 : 14, color: C.text2 });
    },
    // A white card with a QR code for the site, for the closing slides.
    qrCard(s, x, y) {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 3.4, h: 4.25, rectRadius: 0.25, fill: { color: C.background1 }, shadow: { type: 'outer', color: '000000', blur: 18, offset: 6, angle: 90, opacity: 0.35 }, objectName: 'QR card' });
      s.addImage({ path: IMG + 'qr-site.png', x: x + 0.35, y: y + 0.32, w: 2.7, h: 2.7, altText: 'QR code that opens rijalalfajr.app', objectName: 'QR code' });
      k.txt(s, 'Scan to open', { x, y: y + 3.15, w: 3.4, h: 0.32, fontSize: 14, color: C.accent6, align: 'center' });
      k.txt(s, 'rijalalfajr.app', { x, y: y + 3.47, w: 3.4, h: 0.45, fontSize: 22, bold: true, color: C.accent1, align: 'center' });
    },
    content({ kicker, title, notes }) {
      const s = k.slide('CONTENT', notes);
      if (kicker) s.addText(kicker, { placeholder: 'kicker' });
      s.addText(title, { placeholder: 'title' });
      fits(title, 12.1, 0.72, 32, 'title: ' + title);
      return s;
    },
    card(s, x, y, w, h, o = {}) {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x, y, w, h, rectRadius: o.r ?? 0.16,
        fill: { color: o.fill ?? C.background1, transparency: o.t ?? 0 },
        ...(o.flat ? {} : { shadow: { type: 'outer', color: '0A281E', blur: 10, offset: 2, angle: 90, opacity: 0.1 } }),
        objectName: o.name,
      });
    },
    txt(s, text, o) {
      if (typeof text === 'string' && o.w && o.h) fits(text, o.w, o.h, o.fontSize ?? 14);
      s.addText(text, { isTextBox: true, margin: 0, fontSize: 14, color: C.text1, valign: 'top', ...o });
    },
    async dot(s, name, x, y, d, variant = 'soft') {
      const look = {
        soft: [C.accent1, 86, '0A7A57'], green: [C.accent1, 0, 'FFFFFF'], gold: [C.accent2, 0, '2B1D02'],
        goldSoft: [C.accent2, 78, '8A6209'], onDark: [C.accent3, 82, 'A8F0CF'],
      }[variant];
      s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: look[0], transparency: look[1] }, objectName: `${name} icon` });
      const pad = d * 0.25;
      s.addImage({ data: await icon(name, look[2]), x: x + pad, y: y + pad, w: d - 2 * pad, h: d - 2 * pad, altText: `${name.replace(/([a-z])([A-Z0-9])/g, '$1 $2').toLowerCase()} icon`, objectName: `${name} icon image` });
    },
    num(s, n, x, y, d, variant = 'gold') {
      const fill = variant === 'gold' ? C.accent2 : C.accent1;
      s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, objectName: `Step ${n}` });
      s.addText(String(n), { isTextBox: true, x, y, w: d, h: d, margin: 0, align: 'center', valign: 'middle', bold: true, fontSize: Math.round(d * 34), color: variant === 'gold' ? C.text2 : C.background1 });
    },
    // An icon in a circle, a bold line and a line or two under it.
    async row(s, iconName, title, body, x, y, w, o = {}) {
      const d = o.d ?? 0.54;
      await k.dot(s, iconName, x, y, d, o.variant ?? 'soft');
      const tx = x + d + 0.24;
      k.txt(s, title, { x: tx, y: y - 0.01, w: w - d - 0.24, h: 0.32, fontSize: o.titleSize ?? 16, bold: true, color: o.dark ? C.background1 : C.text1 });
      if (body) k.txt(s, body, { x: tx, y: y + 0.33, w: w - d - 0.24, h: o.bodyH ?? 0.5, fontSize: 14, color: o.dark ? C.accent3 : C.accent6 });
    },
    // A numbered step with a bold line and a line or two under it.
    step(s, n, title, body, x, y, w, o = {}) {
      const d = o.d ?? 0.46;
      k.num(s, n, x, y, d, o.variant);
      const tx = x + d + 0.24;
      k.txt(s, title, { x: tx, y: y + 0.03, w: w - d - 0.24, h: 0.34, fontSize: o.titleSize ?? 17, bold: true });
      if (body) k.txt(s, body, { x: tx, y: y + 0.4, w: w - d - 0.24, h: o.bodyH ?? 0.5, fontSize: 14, color: C.accent6 });
    },
    wOf(file, h) { return h * dims[file]; },
    pic(s, file, { x, y, w, h, alt = '' }) {
      const a = dims[file];
      if (!a) throw new Error('No image ' + file);
      if (w && !h) h = w / a;
      if (h && !w) w = h * a;
      s.addImage({ path: IMG + file, x, y, w, h, altText: alt, objectName: alt || file });
      return { x, y, w, h };
    },
    // A picture centred inside a box, keeping its shape.
    picIn(s, file, box, alt) {
      const a = dims[file];
      let w = box.w, h = w / a;
      if (h > box.h) { h = box.h; w = h * a; }
      return k.pic(s, file, { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h, alt });
    },
    async arrow(s, x, y, d = 0.46) {
      await k.dot(s, 'ArrowRight', x, y, d, 'soft');
    },
    // Who a slide is for, as pills in the top right corner.
    tag(s, roles) {
      const look = { Admin: [C.accent1, C.background1], Volunteer: [C.accent2, C.text2], Organisation: [C.accent4, C.background1], Everyone: [C.accent1, C.background1], Parents: [C.accent2, C.text2] };
      let x = 12.7;
      for (const r of [...roles].reverse()) {
        const w = 0.34 + r.length * 0.1;
        x -= w;
        s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 0.38, w, h: 0.32, rectRadius: 0.16, fill: { color: look[r][0] }, objectName: `For ${r}` });
        s.addText(r.toUpperCase(), { isTextBox: true, x, y: 0.38, w, h: 0.32, margin: 0, align: 'center', valign: 'middle', fontSize: 10.5, bold: true, charSpacing: 1, color: look[r][1] });
        x -= 0.1;
      }
      s.addText('FOR', { isTextBox: true, x: x - 0.5, y: 0.38, w: 0.5, h: 0.32, margin: 0, align: 'right', valign: 'middle', fontSize: 10, bold: true, charSpacing: 1, color: C.accent6 });
    },
    // "Where to find it": a path through the app, as a soft pill.
    where(s, text, x, y, w) {
      k.card(s, x, y, w, 0.5, { fill: C.accent1, t: 86, flat: true, r: 0.25, name: 'Where to find it' });
      k.txt(s, text, { x, y, w, h: 0.5, fontSize: 14, bold: true, color: C.accent1, align: 'center', valign: 'middle' });
    },
    // A soft band across the slide with one line of text and an icon.
    async band(s, iconName, text, y, o = {}) {
      const h = o.h ?? 0.62, x = o.x ?? 0.6, w = o.w ?? 12.1;
      k.card(s, x, y, w, h, { fill: o.gold ? C.accent2 : C.accent1, t: o.gold ? 82 : 88, flat: true, r: 0.14, name: 'Note' });
      if (iconName) await k.dot(s, iconName, x + 0.2, y + (h - 0.4) / 2, 0.4, o.gold ? 'goldSoft' : 'soft');
      k.txt(s, text, { x: x + (iconName ? 0.78 : 0.3), y, w: w - (iconName ? 1.0 : 0.5), h, fontSize: o.fontSize ?? 14, color: o.gold ? C.text1 : C.accent4, valign: 'middle' });
    },
    // Cards in a grid, each with an icon on the left, a bold line and a line or two under it.
    async qa(s, items, o = {}) {
      const cols = o.cols ?? 2, x0 = o.x ?? 0.6, y0 = o.y ?? 1.6, W = o.w ?? 12.1, gap = o.gap ?? 0.3;
      const cw = (W - gap * (cols - 1)) / cols, ch = o.h ?? 1.52, pitch = o.pitch ?? ch + 0.2;
      for (const [i, [ic, q, a, variant]] of items.entries()) {
        const x = x0 + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * pitch;
        k.card(s, x, y, cw, ch, { name: q });
        await k.dot(s, ic, x + 0.28, y + (ch < 1.3 ? 0.22 : 0.3), 0.54, variant ?? o.variant ?? 'soft');
        k.txt(s, q, { x: x + 1.05, y: y + (ch < 1.3 ? 0.16 : 0.27), w: cw - 1.25, h: 0.36, fontSize: 16, bold: true });
        k.txt(s, a, { x: x + 1.05, y: y + (ch < 1.3 ? 0.52 : 0.66), w: cw - 1.25, h: ch < 1.3 ? 0.5 : 0.72, fontSize: 14, color: C.accent6 });
      }
    },
    // The morning as a grid: one column for each moment, one row for each person or screen.
    async lanes(s, times, lanes, hot = 2) {
      const colX = (i) => 2.42 + i * 2.07;
      times.forEach(([t, time], i) => {
        k.card(s, colX(i), 1.55, 2.0, 0.72, { fill: i === hot ? C.accent2 : C.accent1, t: i === hot ? 0 : 88, flat: true, r: 0.12, name: t });
        k.txt(s, t, { x: colX(i), y: time ? 1.62 : 1.76, w: 2.0, h: 0.3, fontSize: 14, bold: true, align: 'center', color: i === hot ? C.text2 : C.accent1 });
        if (time) k.txt(s, time, { x: colX(i), y: 1.93, w: 2.0, h: 0.28, fontSize: 13, align: 'center', color: i === hot ? C.text2 : C.accent6 });
      });
      for (const [li, [ic, lane, cells]] of lanes.entries()) {
        const y = 2.4 + li * 1.48;
        k.card(s, 0.6, y, 1.72, 1.38, { fill: C.accent4, flat: true, r: 0.12, name: lane });
        await k.dot(s, ic, 0.82, y + 0.2, 0.5, 'onDark');
        k.txt(s, lane, { x: 0.82, y: y + 0.8, w: 1.42, h: 0.5, fontSize: 15, bold: true, color: C.background1 });
        cells.forEach((cell, ci) => {
          k.card(s, colX(ci), y, 2.0, 1.38, { name: `${lane}: ${times[ci][0]}` });
          k.txt(s, cell, { x: colX(ci) + 0.16, y: y + 0.17, w: 1.7, h: 1.1, fontSize: 14 });
        });
      }
    },
    // Three phones side by side, each with a numbered caption and a line under it.
    async phones3(s, shots, o = {}) {
      const h = o.h ?? 4.3;
      for (const [i, [file, cap, body, alt]] of shots.entries()) {
        const cx = 2.45 + i * 4.22;
        k.pic(s, file, { x: cx - k.wOf(file, h) / 2, y: 1.42, h, alt });
        const ty = 1.42 + h + 0.12;
        k.num(s, i + 1, cx - 1.6, ty, 0.42);
        k.txt(s, cap, { x: cx - 1.06, y: ty + 0.04, w: 3.0, h: 0.36, fontSize: 16, bold: true });
        if (body) k.txt(s, body, { x: cx - 1.06, y: ty + 0.42, w: 3.0, h: 0.5, fontSize: 13, color: C.accent6 });
        if (i < 2) await k.arrow(s, cx + 1.88, 1.42 + h / 2 - 0.23);
      }
    },
    async save(file) {
      await pres.writeFile({ fileName: file });
      await applyTheme(file, THEME);
      console.log('wrote', file);
    },
  };
  return k;
}

module.exports = { makeDeck, loadDims, dims, THEME };
