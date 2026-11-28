# Info4 – zostavenie aplikácie: pôvodná mobilná aplikácia, Info2 a Info3 s prepínaním režimu.
# Použitie (z koreňa repozitára):  python3 zdroje/build.py
# Potrebuje len Python 3 (bez ďalších balíkov).
#
# Zapíše:
#   app/index.html            obal Info4: výber režimu pri prvom spustení, prepínanie, kontrola novej verzie
#   app/version.json          číslo verzie a čas zostavenia Info4
#   app/info2/index.html      Info2 v jednom súbore (zdroje/info2 + spoločné zdroje/desktop, zdroje/vendor)
#   app/info3/index.html      Info3 v jednom súbore (zdroje/info3 + spoločné zdroje/desktop, zdroje/vendor)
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

# režimy Info4 (kľúč, názov, popis) – rovnaký zoznam vo všetkých troch aplikáciách; obal (zdroje/shell/index.html) má rovnaké kľúče
MODES = [['povodna', 'Pôvodná', 'Pôvodná mobilná aplikácia, verzia 55'],
         ['info2-jednoduchy', 'Info2 · jednoduchý', 'Dáta desktopu, rýchle úkony v teréne'],
         ['info2-uplny', 'Info2 · úplný', 'Dáta desktopu, všetko ako v počítači'],
         ['info3', 'Info3', 'Prevádzka v telefóne, tvorba v počítači']]
# spoločné pre všetky aplikácie vnútri Info4: zoznam režimov, prepnutie (obal Info4 načíta inú aplikáciu),
# oznámenie zmeny v rámci tej istej aplikácie (Info2 jednoduchý / úplný) a spoločný vzhľad
BOOT = ('window.WZ_I4 = true;\n'
        'window.WZ_MODES = ' + json.dumps(MODES, ensure_ascii=False) + ';\n'
        'window.WZ_NOTE = function (v) {\n'
        "  try { localStorage.setItem('wz_info4_app', v); } catch (e) { }\n"
        "  if (window.parent && window.parent !== window) { try { window.parent.postMessage({ wzApp: v, here: true }, '*'); } catch (e) { } }\n"
        '};\n'
        'window.WZ_SWITCH = function (v) {\n'
        "  try { localStorage.setItem('wz_info4_app', v); } catch (e) { }\n"
        "  if (window.parent && window.parent !== window) { try { window.parent.postMessage({ wzApp: v }, '*'); return; } catch (e) { } }\n"
        "  location.href = '../#' + v;\n"
        '};')

# ---------- spoločná logika a dáta desktopu (Info2 a Info3) ----------
names = sorted(f for f in os.listdir(os.path.join(Z, 'desktop')) if re.match(r'blk\d+\.js$', f))
blocks = [rd('desktop', f) for f in names]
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
VUE = rd('vendor', 'vue.global.prod.js')
DESK = ''.join(scr(b) for b in blocks) + scr(geo)

def vue_app(name, files):
    css = rd(name, 'aplikacia', 'm.css') + '\n/* ===== náhľady displeja z desktopu ===== */\n' + rd('desktop', 'nahlady.css')
    app = ''.join(rd(name, 'aplikacia', f) + '\n' for f in files) + rd('spolocne', 'i4.js') + '\n'
    title = 'Info2' if name == 'info2' else 'Info3'
    boot = BOOT + "\nwindow.WZ_APP = '%s'; window.WZ_VER = '%s (Info4)'; window.WZ_BUILD = '%s'; window.WZ_THEME_KEY = 'wz_m_theme';" % (title, VER, BUILD)
    html = ('<!DOCTYPE html>\n<html lang="sk">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            '<meta name="color-scheme" content="light dark">\n<meta name="theme-color" content="#000000">\n'
            '<meta name="wz-build" content="' + BUILD + '">\n'
            '<link rel="icon" href="../ikony/ikona.svg" type="image/svg+xml">\n'
            '<title>' + title + ' · Info4</title>\n'
            '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
            '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700;800&display=swap">\n'
            '<style>\n' + css + '\n</style>\n</head>\n<body>\n<div id="app"></div>\n'
            + scr(boot) + scr(VUE) + DESK + scr(app + '\nM.boot();') + '</body>\n</html>\n')
    wr('app/' + name + '/index.html', html)
    return len(html)

n2 = vue_app('info2', ['m_core.js', 'm_mode.js', 'm_home.js', 'm_content.js', 'm_msg.js', 'm_ai.js', 'm_more.js'])
n3 = vue_app('info3', ['m_core.js', 'm_mode.js', 'm_ops.js', 'm_home.js', 'm_content.js', 'm_msg.js', 'm_ai.js', 'm_more.js'])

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
print('Info4', VER, '· zostavenie', BUILD, '· info2', n2, '· info3', n3, 'znakov · pôvodná v' + PV, len(pout), 'znakov · blokov desktopu', len(blocks))
