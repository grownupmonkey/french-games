#!/usr/bin/env python3
"""Automated playthrough of Mon style (Playwright + system Chrome).
Usage: python3 tests/play_style.py [out/30-3y/03-mon-style.html] [screenshot_dir] [event-id]
Plays: avatar -> intro -> boutique -> racks -> a wrong outfit (wrong garment + wrong size) -> event consequences -> retry -> right outfit -> reflection -> bilan."""
import sys, pathlib, json
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent.parent
page_path = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE / 'out' / '30-3y' / '03-mon-style.html'
shots = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else pathlib.Path('/tmp/style-shots')
only = sys.argv[3] if len(sys.argv) > 3 else None
shots.mkdir(parents=True, exist_ok=True)
errors = []
STAND = {'hauts': (70, 60), 'manteaux': (187, 60), 'bas': (288, 55), 'pieds': (404, 55)}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 1440, 'height': 810})
    pg.on('pageerror', lambda e: errors.append('PAGEERROR ' + str(e)))
    pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    snap = lambda n: pg.screenshot(path=str(shots / (n + '.png')))
    pg.goto('file://' + str(page_path)); pg.wait_for_timeout(700); snap('01-title')
    pg.click('#tAv'); pg.wait_for_timeout(300); snap('02-creator')
    pg.fill('#nm', 'Alex'); pg.click('#crOk'); pg.wait_for_timeout(300)
    if only:
        pg.evaluate(f"startIntro(EV['{only}'])"); pg.wait_for_timeout(300)
    snap('03-intro')
    pg.click('#inGo'); pg.wait_for_timeout(1700); snap('04-store-event')
    ev = pg.evaluate('G.ev'); size = pg.evaluate('G.size'); print('event:', ev['id'], 'size:', size)
    pg.click('#evX')
    sol = pg.evaluate('(()=>{const o=solveOutfit(G.ev);const r={};for(const s in o)r[s]=o[s].id;return r})()')
    garm = json.loads(pg.evaluate('JSON.stringify(GARM)'))
    def goto_station(st):
        x, y = STAND[st]; print("  ->", st, pg.evaluate("[mode,Math.round(me.x),Math.round(me.y)]")); pg.mouse.click(x * 3, y * 3)
        pg.wait_for_function("mode==='shelf'", timeout=20000); pg.wait_for_timeout(300)
    def take(gid, sz):
        i = pg.evaluate(f"SH.items.findIndex(it=>it.id==={json.dumps(gid)})"); assert i >= 0, ('not on this shelf', gid)
        pg.click(f'#ptags .ptag[data-i="{i}"]'); pg.wait_for_selector('#label')
        pg.click(f'#sizes .szb[data-s="{sz}"]'); pg.click('#lTake'); pg.wait_for_timeout(120)
    def leave(): pg.click('#shBack'); pg.wait_for_function("mode==='store'"); pg.wait_for_timeout(200)
    # an alternative garment for the first slot that breaks at least one rule
    wrong_slot = next(iter(sol))
    alt = pg.evaluate("""(slot)=>{const E=G.ev,o=solveOutfit(E);for(const g of G_LIST){if(g.slot!==slot||g.id===o[slot].id)continue;const t=Object.assign({},o);t[slot]=g;
      if(!E.rules.every(r=>{try{return r.ok(t)}catch(e){return false}}))return g.id;}return null}""", wrong_slot)
    print('wrong:', wrong_slot, '->', alt)
    wrong_size = [s for s in ('S', 'M', 'L') if s != size][0]
    order = list(sol.items())
    for k, (slot, gid) in enumerate(order):
        use = alt if (slot == wrong_slot and alt) else gid
        sz = wrong_size if k == 1 else size           # second item in the wrong size
        goto_station(garm[use]['st'])
        if k == 0: snap('05-shelf')
        take(use, sz)
        if k == 0: pass
        leave()
    pg.click('#bBag'); pg.wait_for_selector('#bagp'); snap('06-bag'); pg.click('#bgFit'); pg.wait_for_selector('#fitp'); snap('07-fit-wrong')
    pg.click('#fGo'); pg.wait_for_selector('#evNext', timeout=25000)
    snap('08-event-wrong'); pg.click('#evNext'); pg.wait_for_selector('#rescard'); pg.wait_for_timeout(300); snap('09-result-wrong')
    txt = pg.inner_text('#rescard'); assert '✗' in txt, 'a wrong outfit must show failures'
    pg.click('#rsBack'); pg.wait_for_function("mode==='store'"); pg.wait_for_selector('#evX'); pg.click('#evX'); pg.wait_for_timeout(300)
    # fix: right garment (if it was swapped) and right size for everything
    for slot, gid in order:
        cur = pg.evaluate(f"G.pick[{json.dumps(slot)}]||null")
        if cur and cur['id'] == gid and cur['size'] == size: continue
        goto_station(garm[gid]['st']); take(gid, size); leave()
    pg.click('#bFit'); pg.wait_for_selector('#fitp'); snap('10-fit-ok'); pg.click('#fGo'); pg.wait_for_selector('#evNext', timeout=25000)
    snap('11-event-ok'); pg.click('#evNext'); pg.wait_for_selector('#rescard'); pg.wait_for_timeout(300); snap('12-result-ok')
    assert '✗' not in pg.inner_text('#rescard'), 'the right outfit must pass every rule'
    pg.click('#rsGo'); pg.wait_for_selector('.reflect', timeout=5000); pg.wait_for_timeout(900); snap('13-reflect')
    pg.click('.chips[data-q=label] .chip >> nth=2'); pg.click('.chips[data-q=words] .chip >> nth=1'); pg.fill('#rText', 'I will read the tags and the size first.')
    pg.click('#rDone'); pg.wait_for_selector('.bilan', timeout=5000); pg.wait_for_timeout(900); snap('14-bilan')
    print('score', pg.evaluate('scoreNow()'), 'attempts', pg.evaluate('G.attempts'))
    b.close()
real = [e for e in errors if 'AudioContext' not in e]
print('ERRORS:', real if real else 'none')
sys.exit(1 if real else 0)
