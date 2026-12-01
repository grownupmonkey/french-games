#!/usr/bin/env python3
"""Cut the sprites Le marché needs and write assets-private/assets.json (gitignored).

Usage:
  python3 tools/cut_assets.py --grocery "<.../Theme_Sorter/16_Grocery_store_16x16.png>" \
        --ma-page ../../30-3y/01-ma-semaine.html [--preview preview.png]

The Modern Interiors pack (LimeZu, limezu.itch.io) must never be committed. The shared
character layers, kitchen props and the Jersey 15 font come out of the already-built page
of Ma semaine, so only the grocery sheet is read from the pack.
Groups in the JSON: g (grocery crops), p/k/t/l (copied from Ma semaine), font (woff2, base64).
"""
import argparse, base64, io, json, pathlib, re
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ap = argparse.ArgumentParser()
ap.add_argument('--grocery')
ap.add_argument('--ma-page')
ap.add_argument('--clothes', help='21_Clothing_Store.png: adds group c (Mon style); with --merge only this group is (re)written')
ap.add_argument('--merge', action='store_true')
ap.add_argument('--out', default=str(pathlib.Path(__file__).parent.parent / 'assets-private' / 'assets.json'))
ap.add_argument('--preview')
a = ap.parse_args()

def b64(im):
    buf = io.BytesIO(); im.save(buf, 'PNG', optimize=True)
    return base64.b64encode(buf.getvalue()).decode()

def trim(im):
    bb = im.getbbox()
    return im.crop(bb) if bb else im

RACKS = ('rack_color', 'rack_red', 'rack_dark')

def cut_clothes(path):
    sh = Image.open(path).convert('RGBA')
    al = np.array(sh)[:, :, 3] > 0
    lb, _ = ndi.label(ndi.binary_dilation(al, structure=np.ones((3, 3))))
    cs = []
    for i, sl in enumerate(ndi.find_objects(lb), 1):
        if ((lb[sl] == i) & al[sl]).sum() >= 60:
            cs.append((sl[0].start, sl[1].start, sl[0].stop, sl[1].stop))
    cs.sort(key=lambda c: (c[0] // 24, c[1]))
    def cc(i):
        y0, x0, y1, x1 = cs[i]; return (x0, y0, x1, y1)
    C = {'rack_color': cc(39), 'rack_red': cc(45), 'rack_blue': cc(30), 'rack_dark': cc(73), 'rack_white': cc(74),
         'coat_a': cc(101), 'coat_b': cc(102), 'coat_c': cc(108), 'coat_d': cc(112),
         'mann_a': cc(8), 'mann_b': cc(9), 'mann_c': cc(10), 'mann_d': cc(12), 'stand_a': cc(113), 'stand_b': cc(114), 'stand_c': cc(116),
         'table': cc(62), 'shelf_fold': cc(99), 'fold_a': (cc(104)[0], cc(104)[1], cc(104)[2], cc(104)[1] + 21), 'fold_b': cc(106), 'fold_c': cc(107),
         'shoe_a': cc(18), 'shoe_b': cc(19), 'shoe_c': cc(23), 'cubicle': cc(47), 'shelf_hats': (cc(54)[0], cc(54)[1], cc(54)[0] + 66, cc(54)[3]), 'bust_a': cc(85), 'bust_b': cc(87), 'bust_c': cc(88),
         'mirror_gold': (49, 296, 79, 317), 'mirror_silver': (81, 296, 111, 317), 'mirror_oval': (144, 422, 160, 454), 'mirror_oval2': (146, 472, 158, 492)}
    out = {k: trim(sh.crop(v)) for k, v in C.items() if k not in RACKS}
    # the pack draws the rails as separate pieces, so three racks hang their clothes from nothing: put a rail on them
    rod = sh.crop((148, 252, 172, 256))                      # the rail of rack_blue: 24x4
    def with_rail(box, width, offx, clear=()):
        spr = sh.crop(box); sp = spr.load()
        for (x0, x1, y0, y1) in clear:
            for y in range(y0, y1):
                for x in range(x0, x1): sp[x, y] = (0, 0, 0, 0)
        im = Image.new('RGBA', (width, 3 + spr.height), (0, 0, 0, 0))
        im.alpha_composite(rod.crop((0, 0, 4, 4)), (0, 0)); im.alpha_composite(rod.crop((20, 0, 24, 4)), (width - 4, 0))
        for i in range(width - 8): im.alpha_composite(rod.crop((4 + i % 16, 0, 5 + i % 16, 4)), (4 + i, 0))
        im.alpha_composite(spr, (offx, 3)); return trim(im)
    out['rack_color'] = with_rail(C['rack_color'], 24, 2)
    out['rack_red'] = with_rail(C['rack_red'], 24, 2)
    out['rack_dark'] = with_rail(C['rack_dark'], 28, 0, clear=[(0, 4, 0, 4), (24, 28, 0, 4)])
    return {k: b64(out[k]) for k in C}

if a.merge and a.clothes:
    outp = pathlib.Path(a.out); d = json.loads(outp.read_text()); d['c'] = cut_clothes(a.clothes)
    outp.write_text(json.dumps(d, separators=(',', ':'))); print('merged group c:', len(d['c']), 'crops'); raise SystemExit
sheet = Image.open(a.grocery).convert('RGBA')
alpha = np.array(sheet)[:, :, 3] > 0
lab, _ = ndi.label(ndi.binary_dilation(alpha, structure=np.ones((3, 3))))
comps = []
for i, sl in enumerate(ndi.find_objects(lab), 1):
    m = (lab[sl] == i) & alpha[sl]
    if m.sum() >= 12:
        comps.append((sl[0].start, sl[1].start, sl[0].stop, sl[1].stop))
comps.sort(key=lambda c: (c[0] // 24, c[1]))      # same order as the contact sheets used to pick indices

def comp(i):
    y0, x0, y1, x1 = comps[i]
    return (x0, y0, x1, y1)

# name: component index (int) or (x0, y0, x1, y1) rectangle; every crop is trimmed to its alpha box
CROPS = {
    'shelf_lav': 32, 'shelf_cream': 34, 'shelf_lav_n': 33, 'shelf_cream_n': 35,
    'fridge_cream': 73, 'fridge_lav': 74,
    'cart_blue': 13, 'cart_red': 14, 'cart_green': 15, 'carts': 6,
    'bakery_counter': 135, 'bakery_counter2': 143, 'pastry_counter': 211, 'bench': 223,
    'register': 190, 'checkout': 216, 'counter_white': 202,
    'plant1': 240, 'plant2': 246, 'plant3': 250, 'flowers': 233, 'plants_row': 239,
    'crate_teal': (32, 971, 48, 996), 'crate_brown1': (16, 971, 32, 996), 'crate_brown2': (48, 971, 64, 997),
    'crate_green2': (64, 977, 96, 1006),
    'pile_lime': (64, 960, 80, 976), 'pile_lemon': (80, 959, 95, 977), 'pile_orange': (96, 959, 112, 990),
    'pile_red': (112, 959, 129, 977), 'pile_cherry': (128, 959, 144, 977), 'pile_pink': (127, 978, 144, 992),
    'pile_grape': (127, 992, 144, 1010), 'pile_yellow': (96, 992, 112, 1010), 'pile_greens': (128, 1022, 144, 1040),
    'pile_pumpkin': (96, 1022, 112, 1040),
    'bread_a': (112, 434, 127, 448), 'bread_b': (128, 434, 143, 448), 'bread_c': (144, 434, 160, 448),
    'bread_d': (112, 449, 127, 463), 'bread_e': (128, 449, 143, 464), 'bread_f': (144, 449, 160, 464),
    'bread_g': (80, 465, 96, 479), 'bread_h': (96, 465, 112, 479),
}

out = {'g': {}}
for name, spec in CROPS.items():
    box = comp(spec) if isinstance(spec, int) else spec
    out['g'][name] = b64(trim(sheet.crop(box)))

page = pathlib.Path(a.ma_page).read_text()
j = page.index('{', page.index('ASSETS='))
assets, _ = json.JSONDecoder().raw_decode(page[j:])
for k in 'pktl':
    out[k] = assets[k]
m = re.search(r"@font-face\{font-family:Pix;font-weight:400;src:url\(data:font/woff2;base64,([A-Za-z0-9+/=]+)\)", page)
out['font'] = m.group(1)

if a.clothes: out['c'] = cut_clothes(a.clothes)
pathlib.Path(a.out).parent.mkdir(parents=True, exist_ok=True)
pathlib.Path(a.out).write_text(json.dumps(out, separators=(',', ':')))
print('wrote', a.out, len(json.dumps(out)) // 1024, 'KB;', len(out['g']), 'grocery crops')

if a.preview:                                       # contact sheet to check every crop by eye
    from PIL import ImageDraw
    names = list(out['g']); cols = 8; cw, ch = 120, 100
    sh = Image.new('RGBA', (cols * cw, ((len(names) + cols - 1) // cols) * ch), (70, 60, 80, 255)); d = ImageDraw.Draw(sh)
    for n, name in enumerate(names):
        im = Image.open(io.BytesIO(base64.b64decode(out['g'][name]))).convert('RGBA')
        sc = max(1, min(4, 70 // max(im.size)))
        im = im.resize((im.width * sc, im.height * sc), Image.NEAREST)
        x, y = (n % cols) * cw, (n // cols) * ch
        sh.alpha_composite(im, (x + 4, y + 16)); d.text((x + 3, y + 2), '%s %dx%d' % (name, *Image.open(io.BytesIO(base64.b64decode(out['g'][name]))).size), fill=(255, 255, 120, 255))
    sh.save(a.preview)
