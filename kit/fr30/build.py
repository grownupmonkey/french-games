#!/usr/bin/env python3
"""Stitch the French 30-3Y sources into single-file pages in out/30-3y/.

Needs assets-private/assets.json (made by tools/cut_assets.py from the LimeZu pack; never committed).
Usage: python3 build.py [path/to/assets.json] [marche|style]
"""
import json, pathlib, subprocess, sys
HERE = pathlib.Path(__file__).parent
S = HERE / 'src'
OUT = HERE / 'out' / '30-3y'
OUT.mkdir(parents=True, exist_ok=True)
r = lambda n: (S / n).read_text()

assets_path = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / 'assets-private' / 'assets.json'
if not assets_path.exists():
    sys.exit('Missing %s.\nRun: python3 tools/cut_assets.py --grocery "<pack>/1_Interiors/16x16/Theme_Sorter/16_Grocery_store_16x16.png" --ma-page ../../30-3y/01-ma-semaine.html' % assets_path)
assets = json.loads(assets_path.read_text())
font = assets.pop('font')

def page(tpl, **parts):
    h = r(tpl)
    for k, v in parts.items():
        h = h.replace(k, v)
    return h

target = (sys.argv[2] if len(sys.argv) > 2 else 'marche')
TARGETS = {
    'marche': dict(title='Le marché — La colocation', out='02-le-marche.html', css=['marche.css'], data='marche-data.js',
                   art=['marche-art.js'], engine=['marche-core.js', 'place.js', 'marche-store.js', 'marche-cook.js', 'marche-end.js'], groups=['g', 'p', 'k', 't', 'l']),
    'style': dict(title='Mon style — La colocation', out='03-mon-style.html', css=['marche.css', 'style.css'], data='style-data.js',
                  art=['marche-art.js', 'style-art.js'], engine=['marche-core.js', 'place.js', 'style-shop.js', 'style-end.js'], groups=['g', 'c', 'l']),
    'metiers': dict(title='Le salon des métiers — La colocation', out='04-le-salon-des-metiers.html', css=['marche.css', 'metiers.css'], data='metiers-data.js',
                    art=['marche-art.js', 'style-art.js'], engine=['marche-core.js', 'place.js', 'metiers-hall.js', 'metiers-end.js'], groups=['g', 'c', 'l', 'm']),
    'photos': dict(title="Photos d'enfance — La colocation", out='05-photos-denfance.html', css=['marche.css', 'metiers.css', 'photos.css'], data='photos-data.js',
                   art=['marche-art.js', 'style-art.js', 'photos-art.js'], engine=['marche-core.js', 'place.js', 'photos-main.js'], groups=['l', 'p', 'k', 't', 'q', 'r']),
    'coloc': dict(title='La nouvelle coloc — La colocation', out='06-la-nouvelle-coloc.html', css=['marche.css', 'metiers.css', 'photos.css', 'coloc.css'], data='coloc-data.js',
                  art=['marche-art.js', 'style-art.js', 'photos-art.js', 'coloc-art.js'], engine=['marche-core.js', 'place.js', 'coloc-main.js'], groups=['l', 'p', 'k', 't', 'q', 'r', 'm', 'g']),
}
T = TARGETS[target]
assets = {k: v for k, v in assets.items() if k in T['groups']}
if 'c' in T['groups'] and 'c' not in assets:
    sys.exit('assets.json has no clothing group; run tools/cut_assets.py --merge --clothes <21_Clothing_Store.png>')
html = page('game.html', **{
    '/*TITLE*/': T['title'],
    '/*FONT*/': font,
    '/*CSS*/': ''.join(r(n) for n in T['css']),
    '/*ASSETS*/': json.dumps(assets, separators=(',', ':')),
    '/*JETONS*/': r('../../jetons.js'),
    '/*DATA*/': r(T['data']),
    '/*ART*/': ''.join(r(n) for n in T['art']),
    '/*ENGINE*/': ''.join(r(n) for n in T['engine'])})
(OUT / T['out']).write_text(html)
for f in sorted(OUT.iterdir()):
    print(f.name, f.stat().st_size // 1024, 'KB')

# syntax check of the script block
js = html[html.rindex('<script>') + 8:html.rindex('</script>')]
p = subprocess.run(['node', '--check', '-'], input=js, text=True, capture_output=True)
print('SYNTAX_OK' if p.returncode == 0 else p.stderr)
