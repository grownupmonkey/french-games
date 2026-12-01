from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page(viewport={'width':1440,'height':810});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/french-games/kit/fr30/out/30-3y/04-le-salon-des-metiers.html#hall');pg.wait_for_timeout(2500)
    for k in ['hopital','ecole','gym','glacier']:
        pg.evaluate(f"__go.booth('{k}')") if False else None
        pg.evaluate("window.__G.done&&0")
        pg.keyboard.press('Escape')
        # enter booth directly via click on the sign area
        pg.evaluate(f"(()=>{{}})()")
        pg.evaluate("mode==='hall'&&0")
        pg.evaluate(f"enterBooth('{k}')");pg.wait_for_timeout(1700)
        pg.evaluate("1");
        for i in range(3):
            pg.wait_for_selector('.ans:not([disabled])',timeout=8000);pg.evaluate("__solve()");pg.wait_for_timeout(1500)
        pg.wait_for_selector('#stGo',timeout=8000);pg.click('#stGo');pg.wait_for_timeout(1400)
    pg.wait_for_selector('.pickc',timeout=8000);pg.screenshot(path='/home/claude/work/mt/pf_finale.png')
    pg.click('.pickc[data-id=gym]');pg.wait_for_selector('#rsGo',timeout=8000);pg.wait_for_timeout(600);pg.screenshot(path='/home/claude/work/mt/pf_result.png')
    pg.click('#rsGo');pg.wait_for_selector('#rDone',timeout=8000);pg.screenshot(path='/home/claude/work/mt/pf_reflect.png')
    pg.click('#rDone');pg.wait_for_selector('.bilan',timeout=8000);pg.wait_for_timeout(500);pg.screenshot(path='/home/claude/work/mt/pf_bilan.png')
    print('score',pg.inner_text('.bscore'),errs[:2] or 'no errors')
    b.close()
