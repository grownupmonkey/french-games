#!/usr/bin/env python3
"""Group r of assets.json: props for Photos d'enfance, taken from the pack's artist-cut singles
(1_Interiors/16x16/Theme_Sorter_Shadowless_Singles) and a few animated sheets, so nothing is sliced by hand.
Each pick is audited: touches its canvas edge (possible clip), more than one piece (possible stray), baked grey shadow (stripped).
Usage: python3 tools/cut_photos.py <singles dir> <animated spritesheets dir> assets-private/assets.json [review.png]"""
import sys, os, io, json, base64, glob
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
SING, ANIM, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
REVIEW = sys.argv[4] if len(sys.argv) > 4 else None
DIR = {'KI': '12_Kitchen', 'BE': '4_Bedroom', 'LR': '2_Living_Room', 'CL': '5_Classroom_and_Library', 'MS': '6_Music_and_Sport',
       'AR': '7_Art', 'FI': '9_Fishing', 'BP': '10_Birthday_Party', 'XM': '15_Christmas', 'BA': '14_Basement', 'MU': '22_Museum', 'CO': '26_Condominium'}
PICKS = {
  # kitchen
  'stove': 'KI148', 'fridge': 'KI191', 'counter': 'KI121', 'table': 'KI309', 'chair': 'KI282', 'bowl': 'KI381', 'plate_food': 'KI387',
  # bedroom
  'bed': 'BE217', 'bunk': 'BE125', 'rug': 'BE382', 'wardrobe': 'BE429', 'plush': 'BE301', 'train': 'BE460', 'poster': 'BE433', 'desk_kid': 'BE481',
  # library and classroom
  'shelf_a': 'CL43', 'shelf_b': 'CL45', 'shelf_c': 'CL47', 'readtable': 'CL25', 'sdesk': 'CL1', 'blackboard': 'CL36', 'globe': 'CL34', 'map': 'CL31', 'alphabet': 'CL32',
  # art
  'easel': 'AR34', 'easel_paint': 'AR38', 'paints': 'AR19', 'arttable': 'AR23', 'painting': 'AR44',
  # music and sport
  'piano': 'MS1', 'drums': 'MS37', 'mic': 'MS64', 'guitar': 'MS45', 'keyboard': 'MS67', 'bat': 'MS85', 'ball': 'MS84', 'trophy': 'MS138', 'medal': 'MS129',
  # games
  'tv': 'BA164', 'console': 'BA180', 'armchair': 'BA206', 'beanbag': 'BA199', 'arcade': 'BA218', 'basket': 'BA82',
  # party and Christmas
  'xtree': 'XM12', 'gift': 'XM24', 'cookies': 'XM120', 'fireplace': 'XM68', 'cake': 'BP9', 'balloon_r': 'BP21', 'balloon_b': 'BP23', 'garland': 'BP16',
  # museum and nature
  'dino': 'MU366', 'beetle': 'MU253', 'beetle2': 'MU255', 'frog_s': 'MU252', 'lily': 'MU247', 
  # fishing
  'rod': 'FI12', 'bucket': 'FI11', 'cooler': 'FI27', 'net': 'FI16',
  # living room
  'plant': 'LR13', 'lamp': 'LR87',
}
# dropped after visual review: KI123 sink and MU217 rock are join tiles, BE549 is a light overlay
ANIMS = {'cat': 'animated_cat.png', 'butterfly': 'animated_butterfly.png', 'frog': 'animated_frog_idle.png', 'pan': 'animated_kitchen_pan_with_omelette.png', 'candle': 'animated_candle.png'}
def enc(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return base64.b64encode(b.getvalue()).decode()
def find(code):
    d, n = DIR[code[:2]], code[2:]
    f = [p for p in glob.glob(f'{SING}/{d}*/*.png') if p.rsplit('_', 1)[1] == n + '.png']
    if len(f) != 1: sys.exit(f'{code}: {len(f)} files')
    return f[0]
r = {}; rep = []; shots = []
for k, code in PICKS.items():
    im = Image.open(find(code)).convert('RGBA'); a = np.array(im); al = a[:, :, 3] > 0
    notes = []
    if al[0].any() or al[-1].any() or al[:, 0].any() or al[:, -1].any(): notes.append('edge')
    g = (a[:, :, 0] == 167) & (a[:, :, 1] == 151) & (a[:, :, 2] == 150) & al
    if g.any(): a[g] = 0; notes.append(f'grey{int(g.sum())}')
    lab, n = ndi.label(a[:, :, 3] > 0, structure=np.ones((3, 3)))
    if n > 1: notes.append(f'parts{n}:' + ','.join(str(int(s)) for s in sorted(ndi.sum(a[:, :, 3] > 0, lab, range(1, n + 1)), reverse=True)[:4]))
    im = Image.fromarray(a); bb = im.getbbox(); t = im.crop(bb)
    r[k] = enc(t); rep.append((k, code, t.size, notes)); shots.append((k, im, bb))
# frame sizes checked (no frame crosses its cell): cat 12 x 48x16, butterfly 4 x 16x16, frog 6 x 16x16, pan 8 x 32x32, candle 3 x 16x32
FRAMES = {'cat': [48, 16], 'butterfly': [16, 16], 'frog': [16, 16], 'pan': [32, 32], 'candle': [16, 32]}
for k, f in ANIMS.items():
    a = np.array(Image.open(f'{ANIM}/{f}').convert('RGBA')); g = (a[:, :, 0] == 167) & (a[:, :, 1] == 151) & (a[:, :, 2] == 150) & (a[:, :, 3] > 0)
    a[g] = 0; im = Image.fromarray(a); fw = FRAMES[k][0]
    assert not any(((a[:, x - 1, 3] > 0) & (a[:, x, 3] > 0)).any() for x in range(fw, a.shape[1], fw)), k
    r['an_' + k] = enc(im); rep.append(('an_' + k, f, im.size, [f'grey{int(g.sum())}'] if g.any() else [])); shots.append(('an_' + k, im, im.getbbox()))
r['frames'] = json.dumps(FRAMES)
d = json.load(open(OUT)); d['r'] = r; json.dump(d, open(OUT, 'w'), separators=(',', ':'))
for x in rep: print('%-12s %-6s %-9s %s' % (x[0], x[1][:6], '%dx%d' % x[2], ' '.join(x[3])))
if REVIEW:
    S = 4; cols = 8; cw = 200; ch = 230; rows = (len(shots) + cols - 1) // cols
    W = Image.new('RGB', (cols * cw, rows * ch), (235, 235, 235)); dr = ImageDraw.Draw(W)
    for i, (k, im, bb) in enumerate(shots):
        x0, y0 = (i % cols) * cw, (i // cols) * ch
        src = im if not k.startswith('an_') else im.crop((0, 0, min(im.width, 48), im.height))
        sc = max(1, min(S, 180 // src.width, 190 // src.height))
        big = src.resize((src.width * sc, src.height * sc), Image.NEAREST)
        chk = Image.new('RGB', big.size, (200, 210, 200)); cd = ImageDraw.Draw(chk)
        for yy in range(0, big.height, 8):
            for xx in range(0, big.width, 8):
                if (xx // 8 + yy // 8) % 2: cd.rectangle([xx, yy, xx + 7, yy + 7], fill=(180, 192, 182))
        chk.paste(big, (0, 0), big); W.paste(chk, (x0 + 10, y0 + 8))
        if not k.startswith('an_'):
            dr.rectangle([x0 + 10 + bb[0] * sc - 1, y0 + 8 + bb[1] * sc - 1, x0 + 10 + bb[2] * sc, y0 + 8 + bb[3] * sc], outline=(220, 40, 40))
        dr.text((x0 + 10, y0 + ch - 22), k, fill=(0, 0, 0))
    W.save(REVIEW)
