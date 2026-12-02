"""Render every memory photo to one review sheet: python3 tests/review_photos.py out/30-3y/05-photos-denfance.html out.png [t]"""
import sys, base64, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
page, out = sys.argv[1], sys.argv[2]; t = float(sys.argv[3]) if len(sys.argv) > 3 else 0.4
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
    pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + __import__('os').path.abspath(page)); pg.wait_for_function('window.__ready', timeout=20000)
    ids = pg.evaluate('Object.keys(SC)'); S = 3; W = Image.new('RGB', (6 * (96 * S + 8), 6 * (72 * S + 22)), (40, 34, 30)); d = ImageDraw.Draw(W)
    for i, k in enumerate(ids):
        try: url = pg.evaluate(f'__scene("{k}",{t})')
        except Exception as e: errs.append(k + ': ' + str(e)[:200]); continue
        im = Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).resize((96 * S, 72 * S), Image.NEAREST)
        x, y = (i % 6) * (96 * S + 8), (i // 6) * (72 * S + 22); W.paste(im, (x + 4, y + 4)); d.text((x + 6, y + 72 * S + 6), k, fill=(255, 240, 200))
    W.save(out); print(len(ids), 'scenes', errs[:8]); b.close()
