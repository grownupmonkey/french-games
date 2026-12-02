"""Play Photos d'enfance end to end (title → avatar → 4 boxes → album → today → reflection → bilan) and paint all 36 scenes.
Usage: python3 tests/play_photos.py out/30-3y/05-photos-denfance.html [f]"""
import sys, os
from playwright.sync_api import sync_playwright
page = 'file://' + os.path.abspath(sys.argv[1]); g = sys.argv[2] if len(sys.argv) > 2 else 'm'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 1440, 'height': 810}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'ERR_INVALID_URL' not in m.text else 0)
    pg.goto(page); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_function('window.__ready', timeout=20000); pg.wait_for_timeout(400)
    pg.click('#tAv'); pg.fill('#nm', 'Camille'); pg.click(f'.tog button[data-g={g}]'); pg.click('#crOk'); pg.wait_for_timeout(900)
    pg.click('#inGo'); pg.wait_for_timeout(300)
    for i, box in enumerate(['maison', 'ecole', 'jeux', 'vacances']):
        pg.click(f'.boxhs[data-b={box}]'); pg.wait_for_timeout(200)
        pg.click(f'.habit >> nth={i % 3}'); pg.wait_for_timeout(200)
        pg.click(f'.pback[data-m="{(i + 1) % 3}"]'); pg.wait_for_timeout(300)
        assert pg.is_disabled('#dvOk'), 'album button should wait for the photo'
        pg.wait_for_timeout(2800); pg.click('#dvOk'); pg.wait_for_timeout(300)
    assert pg.evaluate('Object.keys(__G().picks).length') == 4
    pg.click('#toAlbum'); pg.wait_for_timeout(1400); pg.click('.alcap >> nth=0'); pg.click('#rrOk'); pg.click('#alGo'); pg.wait_for_timeout(1500)
    today = pg.inner_text('#todp'); assert 'Aujourd’hui, je suis' in today, today
    if g == 'f': assert 'petite' in today and '{' not in today, today
    pg.click('#tdGo'); pg.wait_for_timeout(1300); pg.click('.chip >> nth=1'); pg.fill('#rText', 'Quand j’étais petite, je jouais au soccer.'); pg.click('#rDone'); pg.wait_for_timeout(1300)
    bil = pg.inner_text('.bilan'); assert 'Bilan' in bil and 'mots' in bil, bil
    ids = pg.evaluate('Object.keys(SC)'); bad = []
    for k in ids:
        for t in (0, .7, 1.9):
            try: pg.evaluate(f'__scene("{k}",{t})')
            except Exception as e: bad.append(k)
    texts = pg.evaluate("Object.values(HABITS).flatMap(h=>h.mem.map(m=>ag(m[2]))).filter(s=>/[{}|]/.test(s)).length")
    print('scenes', len(ids), 'bad', bad, 'unresolved texts', texts, 'errors', errs[:5])
    print('PASS' if not bad and not errs and texts == 0 and len(ids) == 36 else 'FAIL'); b.close()
