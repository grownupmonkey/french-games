#!/usr/bin/env python3
"""Repair the Le marché grocery crops in assets.json (idempotent):
- the bakery counter is a two-piece build in the sheet (the front panel is a separate sprite): fill the hole with the panel's own wood and drop the stray arc
- four fruit piles were cropped with the lip of the neighbouring crate on their first row: drop it
Usage: python3 tools/fix_marche.py assets-private/assets.json"""
import sys, json, base64, io
from PIL import Image
p = sys.argv[1]; d = json.loads(open(p).read()); g = d['g']
dec = lambda k: Image.open(io.BytesIO(base64.b64decode(g[k]))).convert('RGBA')
def enc(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return base64.b64encode(b.getvalue()).decode()
im = dec('bakery_counter'); px = im.load(); W, H = im.size
if px[30, 28][3] == 0:                         # hole still there
    for y in range(24, H):
        for x in range(20, W - 4): px[x, y] = px[14, y]
    g['bakery_counter'] = enc(im)
for k in [k for k in g if k.startswith('pile_')]:
    im = dec(k); px = im.load(); n = 0
    for y in range(2):                          # the lip is one or two rows of the same grey
        for x in range(im.width):
            if px[x, y][:3] == (167, 151, 150) and px[x, y][3]: px[x, y] = (0, 0, 0, 0); n += 1
    if n:
        g[k] = enc(im.crop(im.getbbox())); print('cleaned', k, n)
im = dec('pile_grape'); px = im.load()           # a stray crate edge runs down the left column
if px[0, 0][3]:
    for y in range(im.height): px[0, y] = (0, 0, 0, 0)
    g['pile_grape'] = enc(im.crop(im.getbbox()))
im = dec('pile_pink'); px = im.load()
if px[0, 0][3] and not px[1, 0][3]:
    for y in range(2): px[0, y] = (0, 0, 0, 0)
    g['pile_pink'] = enc(im.crop(im.getbbox()))
open(p, 'w').write(json.dumps(d, separators=(',', ':')))
