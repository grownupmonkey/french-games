#!/usr/bin/env python3
"""Clean the Le salon des métiers crops in assets.json (idempotent): keep only the main piece of
the school board and the two globes (the rectangle crops had caught a neighbouring poster and a pole).
Usage: python3 tools/fix_metiers.py assets-private/assets.json"""
import sys, json, base64, io
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
p = sys.argv[1]; d = json.loads(open(p).read()); m = d['m']
for k in ('c_board_green', 'c_globe', 'c_globe2'):
    im = Image.open(io.BytesIO(base64.b64decode(m[k]))).convert('RGBA'); a = np.array(im)
    lab, n = ndi.label(a[:, :, 3] > 0, structure=np.ones((3, 3)))
    if n < 2: continue
    keep = 1 + int(np.argmax(ndi.sum(a[:, :, 3] > 0, lab, range(1, n + 1))))
    a[lab != keep] = 0; im = Image.fromarray(a); im = im.crop(im.getbbox())
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); m[k] = base64.b64encode(b.getvalue()).decode(); print('cleaned', k, im.size)
open(p, 'w').write(json.dumps(d, separators=(',', ':')))
