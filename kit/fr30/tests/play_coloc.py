"""Play La nouvelle coloc: intro, hub actions, texting, interview (tiles + notebook), visit, decision email, week, verdict, bilan.
Usage: python3 tests/play_coloc.py out/30-3y/06-la-nouvelle-coloc.html [shots_dir]"""
import sys, os
from playwright.sync_api import sync_playwright
page = 'file://' + os.path.abspath(sys.argv[1]); shots = sys.argv[2] if len(sys.argv) > 2 else None
def shot(pg, n):
    if shots: os.makedirs(shots, exist_ok=True); pg.screenshot(path=f'{shots}/{n}.png')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 1440, 'height': 810}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'INVALID_URL' not in m.text else 0)
    pg.goto(page); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_function('window.__ready', timeout=20000)
    # checker unit checks
    chk = lambda s, m, **k: pg.evaluate('([s,m,k])=>__check(s,Object.assign({models:m},k))', [s, m, k])
    M = ['Elle joue du tuba tous les jours.', 'Zoé joue du tuba tous les jours.']
    assert chk('elle joue du tuba tous les jours', M)['ok']
    assert chk('Zoe joue du tuba tous les jours.', M).get('accent')
    r = chk('Je joue du tuba tous les jours.', M, third=True, pron='elle', name='Zoé'); assert '3e personne' in r['msg'], r
    r = chk('Elle jouer du tuba tous les jours.', M, verbs=['joue']); assert 'verbe' in r['msg'], r
    r = chk('Est-ce que tu peux venir samedi à 15 h', ['Est-ce que tu peux venir samedi à 15 h ?'], q=True); assert 'interrogation' in r['msg'], r
    assert chk('est-ce que tu peux venir samedi a 15h ?', ['Est-ce que tu peux venir samedi à 15 h ?'], q=True)['ok']
    # parser
    P = lambda *t: pg.evaluate('t=>__parse(t)', list(t))
    assert P('Est-ce que', 'tu fais', 'de la musique')['q']['id'] == 'musique'
    assert P('fais-tu', 'de la musique')['q']['id'] == 'musique'
    assert P('Où', 'Est-ce que', 'tu habites', 'maintenant')['q']['id'] == 'habite'
    assert P('Où', 'habites-tu', 'maintenant')['q']['id'] == 'habite'
    assert P('Que', 'fais-tu', 'comme travail')['q']['id'] == 'travail'
    assert P('Qu’est-ce que', 'tu fais', 'comme travail')['q']['id'] == 'travail'
    assert 'est-ce que' in P('Où', 'tu habites', 'maintenant')['err']
    assert P('Est-ce que', 'tu cuisines', 'des animaux').get('unk')
    # play
    pg.click('#tAv'); pg.fill('#nm', 'Sam'); pg.click('#crOk'); pg.wait_for_timeout(900)
    pg.click('#wch .chip >> nth=2'); pg.click('#inGo'); pg.wait_for_timeout(300); shot(pg, '01hub')
    t0 = pg.evaluate('__G().t')
    pg.click('.act[data-act=msg]'); pg.click('#ifOk'); assert pg.evaluate('__G().t') == t0 + 10
    pg.click('.act[data-act=posts]'); pg.wait_for_timeout(200); shot(pg, '02posts'); pg.click('#ifOk')
    pg.click('.act[data-act=text]'); pg.click('.slot[data-t=int] >> nth=0'); pg.wait_for_timeout(200)
    pg.fill('#tIn', 'Est-ce que tu peut venir'); pg.click('#tOk'); fb = pg.inner_text('#tFb'); assert 'peux' in fb, fb
    s = pg.evaluate("__G().meet ? 0 : 0"); model = pg.evaluate("document.querySelector('.tprompt b').textContent")
    day, hour = model.replace('venir à l’appart ', '').split(' à ')
    pg.fill('#tIn', f'Est-ce que tu peux venir {day} à {hour} ?'); pg.click('#tOk'); pg.click('#tOk'); pg.click('#ifOk'); pg.wait_for_timeout(200)
    if pg.query_selector('.act[data-act=wait]'): pg.click('.act[data-act=wait]')
    else: pg.click('#tbSleep'); pg.wait_for_timeout(200); pg.click('.act[data-act=wait]') if pg.query_selector('.act[data-act=wait]') else None
    pg.click('.act[data-act=meet]'); pg.wait_for_timeout(300)
    def tile(t): pg.click(f'.tile[data-t="{t}"]')
    tile('Où'); tile('tu habites'); tile('maintenant'); pg.click('#qAsk'); pg.wait_for_timeout(100); assert 'Pardon' in pg.inner_text('#ivLog')
    def answer_note():
        if pg.query_selector('#tbox'):
            pg.fill('#tIn', pg.evaluate('window.__lastNote')); pg.click('#tOk'); assert 'Bravo' in pg.inner_text('#tFb'); pg.click('#tOk'); pg.wait_for_timeout(150)
    tile('Est-ce que'); tile('tu as'); tile('des animaux'); pg.click('#qAsk'); pg.wait_for_timeout(200); shot(pg, '03note'); answer_note()
    tile('Que'); pg.check('#invT'); tile('fais-tu'); tile('comme travail'); pg.click('#qAsk'); pg.wait_for_timeout(200); answer_note()
    tile('À quelle heure'); tile('te couches-tu'); tile('le soir'); pg.click('#qAsk'); pg.wait_for_timeout(200); answer_note()
    shot(pg, '04iv'); pg.click('#ivEnd'); pg.click('#ifOk')
    assert len(pg.evaluate('__G().known.' + pg.evaluate('__G().apps[0]'))) >= 2
    pg.click('#tbNote'); shot(pg, '05note'); pg.click('#ifOk')
    nm = pg.evaluate('APP(__G().apps[0]).name'); pr = 'elle' if pg.evaluate('APP(__G().apps[0]).g') == 'f' else 'il'; P = pr.capitalize()
    pg.click('#tbDec'); pg.click('.dc >> nth=0'); pg.wait_for_timeout(200)
    pg.fill('#tIn', f'Je choisis {nm} parce que {pr} est calme.'); pg.click('#tOk'); assert 'qu’'+pr in pg.inner_text('#tFb'), pg.inner_text('#tFb')
    pg.fill('#tIn', f'Je choisis {nm} parce qu’{pr} aimer lire.'); pg.click('#tOk'); assert 'Conjugue' in pg.inner_text('#tFb')
    pg.fill('#tIn', f'Je choisis {nm} parce qu’{pr} est calme et gentil.'); pg.click('#tOk'); pg.click('#tOk'); pg.wait_for_timeout(200)
    pg.fill('#tIn', f'{P} est gentil.'); pg.click('#tOk'); assert 'conditionnel' in pg.inner_text('#tFb')
    pg.fill('#tIn', f'{P} serait un bon coloc.'); pg.click('#tOk'); pg.click('#tOk'); pg.wait_for_timeout(900)
    n = 0
    while pg.query_selector('#wkN') and n < 12:
        last = 'verdict' in pg.inner_text('#wkN'); shot(pg, f'06week{n}') if n < 2 else None; pg.click('#wkN'); pg.wait_for_timeout(250); n += 1
        if last: break
    pg.wait_for_timeout(700); shot(pg, '07verdict'); pg.click('#vdGo'); pg.wait_for_timeout(900); pg.click('#rDone'); pg.wait_for_timeout(900); shot(pg, '08bilan')
    assert 'Bilan' in pg.inner_text('.bilan')
    print('week scenes', n, 'errors', errs[:5]); print('PASS' if not errs else 'FAIL'); b.close()
