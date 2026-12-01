"""Re-cuts / repaints the Ma semaine sprites that were clipped (fridge, stove, hood, sofa) or missing a real top (desk, rug)
and writes them into the ASSETS block of 30-3y/01-ma-semaine.html. Needs the Modern Interiors Theme_Sorter folder (private).
usage: python3 tools/recut_semaine.py <Theme_Sorter dir> ../../30-3y/01-ma-semaine.html"""
import sys, json, io, base64, pathlib
from PIL import Image
T, page = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
K = Image.open(T / '12_Kitchen_16x16.png').convert('RGBA'); L = Image.open(T / '2_LivingRoom_16x16.png').convert('RGBA')
b64 = lambda im: (lambda b: (im.save(b, 'PNG'), base64.b64encode(b.getvalue()).decode())[1])(io.BytesIO())
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
OUT = hx('#2a1c10')
def paint(w, h, fn):
    px = {}
    def put(x, y, c): 
        if 0 <= x < w and 0 <= y < h: px[(x, y)] = hx(c)
    def fill(x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): put(x, y, c)
    fn(put, fill)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for (x, y), c in px.items(): im.putpixel((x, y), c)
    o = im.copy()
    for (x, y) in list(px):
        pass
    for y in range(h):
        for x in range(w):
            if (x, y) not in px and any((x + dx, y + dy) in px for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): o.putpixel((x, y), OUT)
    return o
def desk(put, fill):                       # 30x20 wooden desk seen from the front, top surface with papers
    fill(1, 1, 28, 9, '#d9a566'); fill(1, 1, 28, 1, '#ecc489'); fill(1, 9, 28, 9, '#b98450')
    fill(4, 3, 11, 8, '#f6f1e4'); fill(5, 4, 10, 4, '#99aabb'); fill(5, 6, 10, 6, '#99aabb')
    fill(13, 3, 20, 7, '#fffaf0'); fill(14, 4, 19, 4, '#cc99bb'); fill(14, 6, 18, 6, '#cc99bb')
    fill(23, 3, 26, 6, '#c9564d'); fill(23, 3, 26, 3, '#e8786d')
    fill(1, 10, 28, 16, '#b98450'); fill(1, 10, 28, 10, '#d0976a'); fill(1, 16, 28, 16, '#8a5a2a')
    fill(3, 12, 13, 15, '#a8743a'); fill(15, 12, 26, 15, '#a8743a'); fill(7, 13, 9, 13, '#e8c070'); fill(19, 13, 21, 13, '#e8c070')
    fill(2, 17, 4, 19, '#7a4a22'); fill(25, 17, 27, 19, '#7a4a22')
def rug(put, fill):                         # 64x40 red rug with gold stripe
    fill(1, 2, 62, 37, '#a8332f'); fill(4, 5, 59, 34, '#e8c070'); fill(6, 7, 57, 32, '#c0463c')
    for y in range(8, 32):
        for x in range(7, 57):
            if (x + y) % 8 == 0 or (x - y) % 8 == 0: put(x, y, '#d1604f')
    fill(24, 15, 39, 24, '#a8332f'); fill(26, 17, 37, 22, '#e8c070'); fill(28, 19, 35, 20, '#c0463c')
    fill(1, 2, 62, 2, '#c8443c')
def hood():                                 # chimney extended so it reaches the wall top
    h = K.crop((176, 481, 192, 496)); top = h.crop((0, 3, 16, 4)); im = Image.new('RGBA', (16, 18), (0, 0, 0, 0))
    for i in range(3): im.paste(top, (0, i))
    im.paste(h, (0, 3)); return im
def counter():                              # the pack's counter has no top edge: add a countertop slab with an outline
    c = K.crop((162, 118, 191, 132)); im = Image.new('RGBA', (29, 17), (0, 0, 0, 0)); im.paste(c, (0, 3))
    d = hx('#3a3a50')
    for x in range(29): im.putpixel((x, 0), d)
    for x in range(1, 28): im.putpixel((x, 1), hx('#f2d9a6')); im.putpixel((x, 2), hx('#d9a566'))
    for y in range(1, 3): im.putpixel((0, y), d); im.putpixel((28, y), d)
    return im
new = {('k', 'fridge'): K.crop((144, 375, 160, 410)), ('k', 'stove'): K.crop((128, 178, 144, 202)), ('k', 'hood'): hood(),
       ('k', 'counter'): counter(), ('p', 'sofa_grey'): L.crop((15, 452, 64, 478)), ('p', 'desk_green'): paint(30, 20, desk), ('p', 'rug_red'): paint(64, 40, rug)}
s = page.read_text(); j = s.index('{', s.index('ASSETS=')); A, n = json.JSONDecoder().raw_decode(s[j:])
for (g, k), im in new.items(): A[g][k] = b64(im)
page.write_text(s[:j] + json.dumps(A, separators=(',', ':')) + s[j + n:])
print({k[1] + '': v.size for k, v in new.items()})
