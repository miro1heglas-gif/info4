# Info4 – zostavenie aplikácie: pôvodná mobilná aplikácia a Info3 s prepínaním.
# Použitie (z koreňa repozitára):  python3 zdroje/build.py
# Potrebuje len Python 3 (bez ďalších balíkov).
#
# Zapíše:
#   app/index.html            obal Info4: výber verzie pri prvom spustení, prepínanie, kontrola novej verzie
#   app/version.json          číslo verzie a čas zostavenia Info4
#   app/info3/index.html      Info3 v jednom súbore (zdroje/info3: rozhranie + logika a dáta desktopu + Vue)
#   app/povodna/…             pôvodná mobilná aplikácia v55 (zdroje/povodna: Main.dc.html sa poskladá, ostatné sa skopíruje)
#   index.html                verzia a čas zostavenia na úvodnej stránke
import os, re, json, shutil, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Z = os.path.join(ROOT, 'zdroje')
rd = lambda *p: open(os.path.join(Z, *p), encoding='utf-8').read()
def wr(p, s):
    p = os.path.join(ROOT, p); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8', newline='').write(s)

VER = rd('verzia.txt').split()[0]
try:
    from zoneinfo import ZoneInfo
    now = datetime.datetime.now(ZoneInfo('Europe/Bratislava'))
except Exception:
    now = datetime.datetime.now()
BUILD = os.environ.get('WZ_BUILD') or now.strftime('%Y%m%d-%H%M')
def scr(s):
    return '<script>\n' + s.replace('</script', '<\\/script') + '\n</script>\n'

# spoločné pre obe verzie vnútri Info4: prepnutie na druhú verziu (obal Info4 ju načíta) a spoločný vzhľad
BOOT = '''window.WZ_I4 = true;
window.WZ_SWITCH = function (v) {
  try { localStorage.setItem('wz_info4_app', v); } catch (e) { }
  if (window.parent && window.parent !== window) { try { window.parent.postMessage({ wzApp: v }, '*'); return; } catch (e) { } }
  location.href = '../#' + v;
};'''

# ---------- Info3 ----------
I3 = os.path.join(Z, 'info3')
names = sorted(f for f in os.listdir(os.path.join(I3, 'desktop')) if re.match(r'blk\d+\.js$', f))
blocks = [rd('info3', 'desktop', f) for f in names]
for k, b in enumerate(blocks):  # polia sekcií LED tabule (LEDF) sú v desktope len vnútri modulu – sprístupnia sa ako A.SNFL
    i = b.find('const LEDF = {')
    if i < 0:
        continue
    d = 0; j = b.index('{', i)
    for p in range(j, len(b)):
        if b[p] == '{': d += 1
        elif b[p] == '}':
            d -= 1
            if d == 0:
                end = b.index(';', p) + 1; break
    blocks[k] = b[:end] + ' A.SNFL = LEDF;' + b[end:]
    break
mapb = next(b for b in blocks if 'const BORDER = ' in b)
lit = lambda n: re.search(r'const ' + n + r' = (\[.*?\]);', mapb, re.S).group(1)
geo = 'window.MGEO = { B: %s, R: %s, RD: %s };' % (lit('BORDER'), lit('RIVERS'), lit('ROADS'))
css = rd('info3', 'aplikacia', 'm.css') + '\n/* ===== náhľady displeja z desktopu ===== */\n' + rd('info3', 'desktop', 'nahlady.css')
APP = ['m_core.js', 'm_mode.js', 'm_ops.js', 'm_home.js', 'm_content.js', 'm_msg.js', 'm_ai.js', 'm_more.js']
app = ''.join(rd('info3', 'aplikacia', f) + '\n' for f in APP)
boot3 = BOOT + "\nwindow.WZ_APP = 'Info3'; window.WZ_VER = '%s (Info4)'; window.WZ_BUILD = '%s'; window.WZ_THEME_KEY = 'wz_m_theme';" % (VER, BUILD)
html3 = ('<!DOCTYPE html>\n<html lang="sk">\n<head>\n<meta charset="utf-8">\n'
         '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
         '<meta name="color-scheme" content="light dark">\n<meta name="theme-color" content="#000000">\n'
         '<meta name="wz-build" content="' + BUILD + '">\n'
         '<link rel="icon" href="../ikony/ikona.svg" type="image/svg+xml">\n'
         '<title>Info3 · Info4</title>\n'
         '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700;800&display=swap">\n'
         '<style>\n' + css + '\n</style>\n</head>\n<body>\n<div id="app"></div>\n'
         + scr(boot3) + scr(rd('info3', 'vendor', 'vue.global.prod.js')) + ''.join(scr(b) for b in blocks) + scr(geo) + scr(app + '\nM.boot();')
         + '</body>\n</html>\n')
wr('app/info3/index.html', html3)

# ---------- pôvodná mobilná aplikácia (v55) ----------
# poskladá sa rovnako ako v pôvodnom repozitári (zdroje/aplikacia/build.py); verzia a čas zostavenia ostávajú pôvodné,
# aby vlastná kontrola novej verzie pôvodnej aplikácie (v i18n.js) nenačítavala stránku dookola
P = os.path.join(Z, 'povodna')
PV, PB = rd('povodna', 'verzia.txt').split()[:2]
tpl = rd('povodna', 'aplikacia', 'tplA.html') + rd('povodna', 'aplikacia', 'tplB.html')
tpl = tpl.replace('<span>Playlist čaká na schválenie, preto sa nedá upravovať. Ak chcete niečo zmeniť, vezmite ho späť.</span>', '<span>{{ lockT }}</span>')
pcss = rd('povodna', 'aplikacia', 'css.html')
pjs = ''.join(rd('povodna', 'aplikacia', f) for f in ['js1.js', 'jsR1.js', 'jsR2.js']).replace('__VER__', PV).replace('__BUILD__', PB)
phead = '''<!doctype html>
<html lang="sk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="wz-build" content="''' + PB + '''">
<link rel="icon" href="./ikony/ikona.svg" type="image/svg+xml">
<link rel="icon" href="./ikony/ikona-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="./ikony/apple-touch-icon.png">
<link rel="manifest" href="./manifest.json">
<meta name="theme-color" content="#F3F6F6" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0E1313" media="(prefers-color-scheme: dark)">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Info Designer">
<meta name="application-name" content="Info Designer">
<title>Info Designer – mobilná aplikácia</title>
''' + scr(BOOT) + '''<script src="./support.js"></script>
<script src="./i18n.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
''' + pcss + '''</helmet>
'''
pout = phead + tpl + '''</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844},"start":{"editor":"text","default":"home"}}'>
''' + pjs + '''</script>
</body>
</html>
'''
dst = os.path.join(ROOT, 'app', 'povodna')
if os.path.isdir(dst):
    shutil.rmtree(dst)
shutil.copytree(os.path.join(P, 'subory'), dst)
wr('app/povodna/Main.dc.html', pout)

# ---------- obal Info4 ----------
shell = rd('shell', 'index.html').replace('__VER__', VER).replace('__BUILD__', BUILD)
wr('app/index.html', shell)
wr('app/version.json', json.dumps({'v': VER, 'b': BUILD}) + '\n')

# úvodná stránka: verzia a čas zostavenia
ip = os.path.join(ROOT, 'index.html')
ix = open(ip, encoding='utf-8').read()
ix = re.sub(r'<meta name="wz-build" content="[^"]*">', '<meta name="wz-build" content="' + BUILD + '">', ix)
ix = re.sub(r'<span id="ver">[^<]*</span>', '<span id="ver">' + VER + ' · ' + BUILD[6:8].lstrip('0') + '. ' + BUILD[4:6].lstrip('0') + '. ' + BUILD[0:4] + ' ' + BUILD[9:11] + ':' + BUILD[11:13] + '</span>', ix)
open(ip, 'w', encoding='utf-8', newline='').write(ix)
print('Info4', VER, '· zostavenie', BUILD, '· info3', len(html3), 'znakov · pôvodná v' + PV, len(pout), 'znakov · blokov desktopu', len(blocks))
