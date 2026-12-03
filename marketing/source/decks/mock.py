# Device frames around the screenshots. "light" ones are flattened onto the content slides' background.
import sys
from PIL import Image, ImageDraw, ImageFilter
RAW = 'raw/'; OUT = 'img/'
PAPER = (244, 247, 245)

def rounded(im, r):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width - 1, im.height - 1), radius=r, fill=255)
    im = im.convert('RGBA'); im.putalpha(m); return im

def shadowed(obj, pad, blur, dy, alpha, radius):
    W, H = obj.width + 2 * pad, obj.height + 2 * pad
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((pad, pad + dy, pad + obj.width, pad + obj.height + dy), radius=radius, fill=(6, 30, 22, alpha))
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(sh); canvas.alpha_composite(obj, (pad, pad))
    return canvas

def save(im, name, light):
    if light:
        bg = Image.new('RGB', im.size, PAPER); bg.paste(im, (0, 0), im)
        bg.save(OUT + name + '.jpg', quality=88, optimize=True)
    else:
        im.save(OUT + name + '.png', optimize=True)

def phone(name, light=True, crop=None):
    s = Image.open(RAW + name + '.png').convert('RGB')
    if crop: s = s.crop(crop)
    sw = 540; s = s.resize((sw, round(s.height * sw / s.width)), Image.LANCZOS)
    s = rounded(s, 40)
    b = 14
    body = Image.new('RGBA', (s.width + 2 * b, s.height + 2 * b), (0, 0, 0, 0))
    ImageDraw.Draw(body).rounded_rectangle((0, 0, body.width - 1, body.height - 1), radius=54, fill=(10, 23, 18, 255))
    body.alpha_composite(s, (b, b))
    save(shadowed(body, 40, 20, 14, 95, 54), name, light)

def tablet(name, light=True):
    s = Image.open(RAW + name + '.png').convert('RGB')
    sw = 1180; s = s.resize((sw, round(s.height * sw / s.width)), Image.LANCZOS)
    s = rounded(s, 22); b = 24
    body = Image.new('RGBA', (s.width + 2 * b, s.height + 2 * b), (0, 0, 0, 0))
    ImageDraw.Draw(body).rounded_rectangle((0, 0, body.width - 1, body.height - 1), radius=44, fill=(10, 23, 18, 255))
    body.alpha_composite(s, (b, b))
    save(shadowed(body, 50, 26, 18, 100, 44), name, light)

def browser(name, light=True):
    s = Image.open(RAW + name + '.png').convert('RGB')
    sw = 1200; s = s.resize((sw, round(s.height * sw / s.width)), Image.LANCZOS)
    bar = 44
    body = Image.new('RGBA', (sw, s.height + bar), (236, 240, 237, 255))
    d = ImageDraw.Draw(body)
    for i, c in enumerate([(240, 106, 94), (245, 190, 79), (98, 197, 84)]):
        d.ellipse((18 + i * 22, 15, 32 + i * 22, 29), fill=c)
    d.rounded_rectangle((420, 9, 780, 35), radius=13, fill=(255, 255, 255))
    try:
        from PIL import ImageFont
        f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
        d.text((600, 22), 'rijalalfajr.app', fill=(70, 82, 76), font=f, anchor='mm')
    except Exception:
        pass
    body.paste(s, (0, bar))
    body = rounded(body, 18)
    save(shadowed(body, 50, 26, 18, 100, 18), name, light)

def paper(name, out, angle=0, light=True, width=None):
    s = Image.open(RAW + name + '.png').convert('RGBA')
    if width: s = s.resize((width, round(s.height * width / s.width)), Image.LANCZOS)
    obj = shadowed(s, 40, 18, 12, 80, 24)
    if angle: obj = obj.rotate(angle, resample=Image.BICUBIC, expand=True)
    if light:
        bg = Image.new('RGB', obj.size, PAPER); bg.paste(obj, (0, 0), obj); bg.save(OUT + out + '.jpg', quality=90, optimize=True)
    else:
        obj.save(OUT + out + '.png', optimize=True)

for n in ['c-scan', 'c-signup', 'c-first', 'c-poster-phone', 'c-family', 'c-done', 'c-today', 'c-podium', 'c-kids', 'c-kidcard', 'c-list', 'c-excuse',
          'm-register', 'm-times', 'm-staff', 'm-orgjoin', 'm-manage', 'm-requests', 'm-tools', 'm-practice', 'm-import', 'm-challenge-edit', 'm-challenge',
          'm-wishes', 'm-missing', 'm-sponsors', 'm-life', 'm-feed', 'm-world', 'm-org', 'm-orgsheet', 'c-closed']:
    phone(n)
for n in ['c-done', 'c-scan', 'c-today', 'm-manage', 'm-org']:
    s = Image.open(RAW + n + '.png'); phone(n, light=False)
tablet('c-screen'); tablet('c-screen', light=False)
browser('m-landing')
paper('poster-sheet', 'poster', 0, True, 700)
paper('card1', 'card1', 5, True, 360)
paper('card2', 'card2', -4, True, 360)
# A closer look at the "closed" message, for the timing slide.
c = Image.open(RAW + 'c-closed.png').convert('RGB').crop((22, 110, 758, 420))
c.save(OUT + 'closed-crop.jpg', quality=90)
print('mockups ok')
