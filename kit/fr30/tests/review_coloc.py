"""Review sheets for La nouvelle coloc: every room (each variant) and every post / week scene. python3 tests/review_coloc.py <page> <outdir>"""
import sys, os, io, base64, json
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
page, out = 'file://' + os.path.abspath(sys.argv[1]), sys.argv[2]; os.makedirs(out, exist_ok=True)
dec = lambda u: Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
    pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(page + '#none'); pg.wait_for_function('window.__ready', timeout=20000)
    jobs = pg.evaluate('''()=>POOL.map(a=>{let vs=[{}];for(const k in a.vary){const nv=[];for(const v of vs)for(const x of new Set(a.vary[k]))nv.push(Object.assign({},v,{[k]:x}));vs=nv;}
      return{id:a.id,vs,scenes:vs.map(V=>[...new Set([...a.posts(V).map(p=>p.scene),...Object.values(a.facts).filter(f=>f.wk&&(!f.if||f.if(V))).map(f=>f.wk.scene)])])};})''')
    rooms = []; scen = []
    for j in jobs:
        for V, sc in zip(j['vs'], j['scenes']):
            rooms.append((j['id'] + ' ' + json.dumps(V), dec(pg.evaluate('([a,V])=>__room(a,V)', [j['id'], V])), pg.evaluate('__zones()')))
            for s in sc: scen.append((j['id'] + ':' + s, dec(pg.evaluate('([s,a,V])=>__cscene(s,a,V)', [s, j['id'], V]))))
    S = 2; W = Image.new('RGB', (2 * (240 * S + 10), ((len(rooms) + 1) // 2) * (135 * S + 24)), (30, 26, 24)); d = ImageDraw.Draw(W)
    for i, (n, im, z) in enumerate(rooms):
        x, y = (i % 2) * (240 * S + 10), (i // 2) * (135 * S + 24); W.paste(im.resize((240 * S, 135 * S), Image.NEAREST), (x, y)); d.text((x + 4, y + 135 * S + 4), n, fill=(255, 230, 180))
        for k, r in z.items(): d.rectangle([x + r['x'] * S, y + r['y'] * S, x + (r['x'] + r['w']) * S, y + (r['y'] + r['h']) * S], outline=(80, 255, 120)); d.text((x + r['x'] * S + 2, y + r['y'] * S + 1), k, fill=(80, 255, 120))
    W.save(out + '/rooms.png')
    S = 3; C = 6; W = Image.new('RGB', (C * (96 * S + 8), ((len(scen) + C - 1) // C) * (72 * S + 20)), (30, 26, 24)); d = ImageDraw.Draw(W)
    for i, (n, im) in enumerate(scen):
        x, y = (i % C) * (96 * S + 8), (i // C) * (72 * S + 20); W.paste(im.resize((96 * S, 72 * S), Image.NEAREST), (x, y)); d.text((x + 4, y + 72 * S + 4), n, fill=(255, 230, 180))
    W.save(out + '/scenes.png'); print(len(rooms), 'rooms', len(scen), 'scenes', errs[:5]); b.close()
