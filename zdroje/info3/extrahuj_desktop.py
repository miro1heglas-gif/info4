# Info4 (časť Info3) – prevzatie novej verzie desktopu Info Designer B.
# Použitie (z koreňa repozitára):  python3 zdroje/info3/extrahuj_desktop.py cesta/InfoDesigner_B_vXX.html
#
# Desktop je jeden HTML súbor s vloženými <script> blokmi. Info3 v Info4 z neho berie všetky bloky okrem posledného
# (pevný rám Wertyz a spustenie desktopovej aplikácie) a ukladá ich bez zmeny do zdroje/info3/desktop/blkNN.js.
# Potom spustite python3 zdroje/build.py.
#
# Štýly náhľadov displeja (zdroje/info3/desktop/nahlady.css) sa týmto skriptom neobnovujú: vyberajú sa v prehliadači
# z vykreslených náhľadov. Ak nová verzia desktopu mení vzhľad typov sekcií, treba ich obnoviť zvlášť.
import os, re, sys

if len(sys.argv) < 2:
    sys.exit('Použitie: python3 zdroje/info3/extrahuj_desktop.py cesta/InfoDesigner_B_vXX.html')
src = open(sys.argv[1], encoding='utf-8').read()
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'desktop')
blocks = [m.group(1) for m in re.finditer(r'<script>(.*?)</script>', src, re.S)]
if len(blocks) < 5:
    sys.exit('V súbore sa nenašli vložené skripty desktopu.')
last = blocks[-1]
if 'createApp' not in last:
    print('Upozornenie: posledný blok nespúšťa desktopovú aplikáciu (createApp) – skontrolujte štruktúru súboru.')
keep = blocks[:-1]
for f in os.listdir(out):
    if re.match(r'blk\d+\.js$', f):
        os.remove(os.path.join(out, f))
for i, b in enumerate(keep):
    open(os.path.join(out, 'blk%02d.js' % i), 'w', encoding='utf-8', newline='').write(b)
need = ['window.D = ', 'window.ICONS', 'window.PV', 'A.can = ', 'const LEDF = {', 'const BORDER = ']
miss = [n for n in need if not any(n in b for b in keep)]
print('Uložené bloky:', len(keep), '(posledný blok s rámom desktopu vynechaný)')
if miss:
    print('Pozor, chýba:', ', '.join(miss), '– zostavenie môže zlyhať.')
