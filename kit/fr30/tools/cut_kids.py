#!/usr/bin/env python3
"""Add group q (kid avatar parts) to assets.json from the Character Generator kids sheets (16x16 folders).
q keys: body_1..4, eyes_1..6, outfit_1..7, hair_<style>_<colour> (6 x 5). Each is a 384x128 sheet, same layout as the adult parts in group l.
Also writes q.map: for each adult skin/eye/hair colour the nearest kid part (by average colour), used by composeKid().
Usage: python3 tools/cut_kids.py <Character_Generator dir> assets-private/assets.json"""
import sys, os, json, io, base64, glob
import numpy as np
from PIL import Image
cg, out = sys.argv[1], sys.argv[2]
d = json.load(open(out)); q = {}
def enc(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return base64.b64encode(b.getvalue()).decode()
def avg(im, box=None):
    a = np.array(im.convert('RGBA')).astype(float)
    if box: a = a[box[1]:box[3], box[0]:box[2]]
    m = a[:, :, 3] > 0
    return a[m][:, :3].mean(0) if m.any() else np.zeros(3)
def load(sub, pat): return {os.path.basename(f): Image.open(f).convert('RGBA') for f in glob.glob(f'{cg}/{sub}/16x16/{pat}')}
kb = load('Bodies_kids', 'Body_*_kid.png'); ke = load('Eyes_kids', 'Eyes_kids_*.png'); ko = load('Outfits_kids', 'Outfit_kid_*.png'); kh = load('Hairstyles_kids', 'Hairstyle_kid_*.png')
for f, im in kb.items(): q['body_' + f.split('_')[1]] = enc(im)
for f, im in ke.items(): q['eyes_' + f.split('_')[2].split('.')[0]] = enc(im)
for f, im in ko.items(): q['outfit_' + f.split('_')[2].split('.')[0]] = enc(im)
for f, im in kh.items(): s, c = f.split('_')[2], f.split('_')[3].split('.')[0]; q[f'hair_{s}_{c}'] = enc(im)
# nearest-colour maps from the adult parts in group l
L = {k: Image.open(io.BytesIO(base64.b64decode(v))).convert('RGBA') for k, v in d['l'].items()}
def near(c, cands): return min(cands, key=lambda kv: float(np.linalg.norm(kv[1] - c)))[0]
kbc = [(k.split('_')[1], avg(Image.open(io.BytesIO(base64.b64decode(q[k]))), (0, 0, 16, 32))) for k in q if k.startswith('body_')]
kec = [(k.split('_')[1], avg(Image.open(io.BytesIO(base64.b64decode(q[k]))))) for k in q if k.startswith('eyes_')]
# hair colour: compare per colour index over styles
kh_c = {}
for k in q:
    if k.startswith('hair_'): kh_c.setdefault(k.split('_')[2], []).append(avg(Image.open(io.BytesIO(base64.b64decode(q[k])))))
khc = [(c, np.mean(v, 0)) for c, v in kh_c.items()]
mp = {'body': {}, 'eyes': {}, 'hair': {}}
for k, im in L.items():
    p = k.split('_')
    if p[0] == 'body': mp['body'][str(int(p[1]))] = near(avg(im, (0, 0, 16, 32)), kbc)
    elif p[0] == 'eyes': mp['eyes'][str(int(p[1]))] = near(avg(im), kec)
    elif p[0] == 'hair': mp['hair'][str(int(p[2]))] = near(avg(im), khc)   # adult colour index -> kid colour index
q['map'] = json.dumps(mp)
d['q'] = q; json.dump(d, open(out, 'w'), separators=(',', ':')); print(len(q), 'kid parts', mp)
