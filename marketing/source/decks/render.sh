#!/bin/bash
# render.sh <script.js> <prefix> : build, validate, convert to PDF and make contact sheets
set -e
cd "$(dirname "$0")"
SK=$(ls -d /root/.claude/skills/synced/*/pptx | head -1)
OUT=$(NODE_PATH=$PWD/node_modules node "$1" | tee /dev/stderr | grep '^wrote' | sed 's/^wrote //')
python3 $SK/scripts/office/validate.py "$OUT" | tail -1
rm -rf "rq/$2" && mkdir -p "rq/$2" && cp "$OUT" "rq/$2/d.pptx"
(cd "rq/$2" && python3 $SK/scripts/office/soffice.py --headless --convert-to pdf d.pptx >/dev/null 2>&1; pdftoppm -jpeg -r 72 d.pdf s 2>/dev/null)
python3 - "$2" <<'PY'
import sys, glob
from PIL import Image, ImageDraw
pre = sys.argv[1]
files = sorted(glob.glob(f'rq/{pre}/s-*.jpg'))
ims = [Image.open(f) for f in files]
w, h = ims[0].size
for part in range(0, len(ims), 6):
    chunk = ims[part:part+6]
    rows = (len(chunk) + 1) // 2
    g = Image.new('RGB', (2*w + 8, rows*h + (rows-1)*8), '#444')
    for i, im in enumerate(chunk):
        g.paste(im, ((i % 2)*(w+8), (i//2)*(h+8)))
        ImageDraw.Draw(g).text(((i % 2)*(w+8)+6, (i//2)*(h+8)+4), str(part+i+1), fill='red')
    g.save(f'rq/{pre}/sheet-{part//6+1}.jpg', quality=86)
print(len(ims), 'slides', w, h)
PY
