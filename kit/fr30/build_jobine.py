"""Builds 30-3y/07-le-job-dete.html (Le job d'été, Montréal), ported from the Spanish 30-3Y "Se busca".
Sources: src/jobine/*.js (game) + jobine-parts/ (shared layout CSS, sound engine, top band) + ../jetons.js + ../backbtn.js.
Run:  python3 build_jobine.py   (writes ../../30-3y/07-le-job-dete.html and checks the script's syntax)"""
import pathlib, subprocess
K = pathlib.Path(__file__).parent; S = K / 'src' / 'jobine'; P = K / 'jobine-parts'
r = lambda p: p.read_text(encoding='utf-8')
css = r(P / 'base.css') + '\n' + r(P / 'theme.css')
js = r(P / 'sfx.js') + ''.join(r(S / f) for f in ['g_head.js', 'g_lang.js', 'g_ui.js', 'data.js', 'art.js', 'g_main.js'])
page = f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Le job d’été — La colocation</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Manrope:wght@400;500;600;700;800&family=Unbounded:wght@500;600;700;800&display=swap">
<style>
{css}
</style>
</head>
<body>
{r(P / 'band.html')}
{r(S / 'body.html')}
<script>
{r(K.parent / 'jetons.js')}
</script>
<script>
(() => {{
'use strict';
{js}
}})();
</script>
<script>
{r(K.parent / 'backbtn.js')}
</script>
</body>
</html>
"""
out = K.parent.parent / '30-3y' / '07-le-job-dete.html'
out.write_text(page, encoding='utf-8'); print(out, len(page) // 1024, 'KB')
main = page.split('<script>')[2].split('</script>')[0]
p = subprocess.run(['node', '--check', '-'], input=main, text=True, capture_output=True)
print('SYNTAX_OK' if p.returncode == 0 else p.stderr)
