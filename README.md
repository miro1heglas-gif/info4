# Info4 – mobilná aplikácia Info Designer (pôvodná a Info3)

Klikateľný prototyp mobilnej aplikácie modulu **Info Designer** platformy Wertyz (EMLines). Info4 obsahuje dve verzie mobilnej aplikácie a prepína medzi nimi:

- **Pôvodná** – pôvodná mobilná aplikácia, verzia 55 (stav k 26. 11. 2026), bez zmeny okrem prepínača verzie v nastaveniach.
- **Info3** – kompromis medzi pôvodnou aplikáciou a desktopom: dáta, roly a oprávnenia desktopovej verzie **Info Designer B v53**, prepnutie playlistu na čas, stav doručenia, záznam aktivít; telefón na prevádzku, tvorba obsahu v počítači.

Info4 slúži na porovnanie: rovnaké úlohy sa dajú vyskúšať v oboch verziách. Je to webová aplikácia pre telefón, otvára sa v prehliadači a dá sa pridať na plochu s vlastnou ikonou.

- **Verzia:** číslo je v `zdroje/verzia.txt` (teraz 1), čas zostavenia dopĺňa `build.py`. Vidno ich na úvodnej stránke, vo výbere verzie a v Info3 vo Viac úplne dole. Pôvodná aplikácia ukazuje svoju verziu 55.
- **Jazyk rozhrania:** Info3 slovenčina; pôvodná aplikácia slovenčina, čeština, poľština, angličtina, nemčina.
- **Veľkosť:** navrhnuté pre telefón 390 × 844 px; na širšej obrazovke sa aplikácia zobrazí v strede.

## Prepínanie verzií

- **Prvé spustenie:** aplikácia sa opýta „Ktorú verziu chcete používať?“ (Pôvodná / Info3).
- **Potom:** v oboch verziách **Viac › Nastavenia › Verzia aplikácie** (Pôvodná / Info3). V Info3 aj cez hľadanie „Prepnúť na pôvodnú aplikáciu“.
- Voľba sa pamätá v prehliadači a aplikácia nabudúce otvorí rovnakú verziu.
- **Priama adresa:** `app/#povodna` alebo `app/#info3` otvorí danú verziu.
- **Údaje sa medzi verziami nezdieľajú** – každá má svoje ukážkové údaje a účty. Zdieľa sa len vzhľad (svetlý, tmavý, podľa telefónu).

| | Pôvodná | Info3 |
|---|---|---|
| Spodná lišta | Domov, Playlisty, Miesta, AI asistent, Viac | Domov, Playlisty, Miesta, Viac; AI v hlavičke každej obrazovky |
| Údaje | vlastné ukážkové (DP Riečany), mapa vymysleného mesta | z desktopu Info Designer B, mapa Slovenska |
| Účty | Admin, Director, Worker, Partner | Administrátor, Moderátor, Editor, Dispečer, Pozorovateľ, Partner |
| Snímky | úprava sekcií ťuknutím, sekcie partnera | úprava snímky z playlistu, fotka, LED text |
| Prevádzka | rýchla správa, prepnutie playlistu, stav doručenia, záznam aktivít | to isté nad dátami a rolami desktopu |
| Tvorba a nastavenia systému | v desktope | v desktope („Toto sa robí v počítači“) |

Ide o prototyp na odsúhlasenie návrhu, nie o produkčnú aplikáciu. Údaje sa držia len v pamäti prehliadača, po obnovení stránky sa vrátia na začiatok (zapamätá sa voľba verzie a vzhľad). Odoslanie na zariadenia a stav doručenia sú simulované.

## Spustenie

**Na GitHub Pages (nový repozitár):**
1. Na GitHube vytvorte nový repozitár (Create repository), napríklad `Info4`; odporúčame súkromný.
2. Nahrajte doň obsah tohto priečinka: na stránke prázdneho repozitára „uploading an existing file“ a pretiahnite všetky súbory a priečinky (aj skrytý súbor `.nojekyll`); GitHub prijme naraz najviac 100 súborov, Info4 ich má viac, preto nahrajte najprv priečinok `zdroje` a potom zvyšok. Alebo príkazmi:
   ```
   git init -b main
   git add .
   git commit -m "Info4"
   git remote add origin https://github.com/<účet>/Info4.git
   git push -u origin main
   ```
3. V repozitári otvorte Settings › Pages, v časti „Build and deployment“ nastavte Source na „Deploy from a branch“, vetvu `main` a priečinok `/ (root)`.
4. Po minúte bude aplikácia na adrese `https://<účet>.github.io/Info4/`.

Úvodná stránka `index.html` ukáže aplikáciu v rámčeku telefónu s popisom; odkazy Pôvodná a Info3 pod telefónom prepnú verziu v rámčeku. V telefóne sa úvodná stránka sama prepne do aplikácie (`app/`). Ak chcete úvodnú stránku vidieť aj v telefóne, pridajte k adrese `#nahlad`.

**Lokálne:**

```
python3 -m http.server 8000
```

Potom otvorte http://localhost:8000/. Pôvodná aplikácia načítava ďalšie súbory, preto Info4 treba otvárať cez webový server, nie dvojklikom.

Aplikácia pri behu potrebuje internet len na písmo Source Sans 3 z Google Fonts. Bez neho sa použije systémové písmo.

## Obsah repozitára

```
index.html                 úvodná stránka: telefón s aplikáciou, dve verzie, prepínanie, účty, návod na plochu
.nojekyll                  GitHub Pages súbory nespracúva (zverejní ich tak, ako sú)
app/                       samotná aplikácia
  index.html               obal Info4: výber verzie, prepínanie, kontrola novej verzie (generuje zdroje/build.py)
  manifest.json            údaje pre pridanie na plochu telefónu (názov Info4, ikony, farby)
  version.json             číslo verzie a čas zostavenia – podľa neho telefón spozná novú verziu
  ikony/                   ikona Info4: favicon, iPhone, Android (aj maskable)
  info3/index.html         Info3 v jednom súbore (generuje zdroje/build.py)
  povodna/                 pôvodná mobilná aplikácia v55 (Main.dc.html generuje zdroje/build.py, ostatné sa kopíruje)
zdroje/
  verzia.txt               číslo verzie Info4
  build.py                 poskladá app/index.html, app/version.json, app/info3/, app/povodna/ a verziu na úvodnej stránke
  shell/index.html         predloha obalu Info4 (výber verzie, prepínanie, kontrola novej verzie)
  info3/                   Info3
    aplikacia/             mobilné rozhranie Info3 (m.css, m_*.js); prepínač verzie je v m_more.js (Nastavenia)
    desktop/               logika a dáta desktopu Info Designer B v53 (bez zmeny) a štýly náhľadov
    vendor/                Vue 3.4.21 a jeho licencia (MIT)
    extrahuj_desktop.py    prevezme logiku z novej verzie desktopu Info Designer B
  povodna/                 pôvodná mobilná aplikácia v55
    verzia.txt             pôvodná verzia a čas zostavenia (55 20261126-2306) – nemeniť, kým sa nemení pôvodná aplikácia
    aplikacia/             časti Main.dc.html: css.html, tplA.html, tplB.html, js1.js, jsR1.js, jsR2.js
                           (prepínač verzie: tplB.html Nastavenia, jsR2.js appOpts)
    preklady/              slovník (m_dict.txt), engine.js a build_i18n.py, z ktorých vzniká subory/i18n.js
    subory/                súbory pôvodnej aplikácie, ktoré sa kopírujú bez zmeny: support.js, i18n.js,
                           Slide.dc.html, ver.js, version.json, manifest.json, ikony/
  ikona/
    ikona.svg              ikona so zaoblenými rohmi (favicon, Android, úvodná stránka)
    ikona-plna.svg         ikona na celú plochu – iPhone (180 px) a Android maskable
```

## Úpravy a zostavenie

1. Upravte súbory v `zdroje/info3/aplikacia/`, `zdroje/povodna/aplikacia/` alebo `zdroje/shell/`.
2. Z koreňa repozitára spustite (Python 3, bez ďalších balíkov):

```
python3 zdroje/build.py
```

**Preklady pôvodnej aplikácie:** po zmene textov doplňte riadok do `zdroje/povodna/preklady/m_dict.txt` (slovensky ||| česky ||| poľsky ||| anglicky ||| nemecky) a spustite:

```
python3 zdroje/povodna/preklady/build_i18n.py zdroje/povodna/subory/i18n.js zdroje/povodna/preklady/m_dict.txt
python3 zdroje/build.py
```

**Nová verzia desktopu (pre Info3):**

```
python3 zdroje/info3/extrahuj_desktop.py cesta/InfoDesigner_B_vXX.html
python3 zdroje/build.py
```

**Ikona:** znak „i⁴“ nadväzuje na „i²“ a „i³“ z Info2 a Info3; spodný tyrkysový pás je akcent Wertyz. PNG v `app/ikony/` sa vytvoria napríklad nástrojom rsvg-convert:

```
rsvg-convert -w 512 -h 512 zdroje/ikona/ikona.svg -o app/ikony/ikona-512.png
rsvg-convert -w 192 -h 192 zdroje/ikona/ikona.svg -o app/ikony/ikona-192.png
rsvg-convert -w 32 -h 32 zdroje/ikona/ikona.svg -o app/ikony/ikona-32.png
rsvg-convert -w 180 -h 180 zdroje/ikona/ikona-plna.svg -o app/ikony/apple-touch-icon.png
rsvg-convert -w 512 -h 512 zdroje/ikona/ikona-plna.svg -o app/ikony/ikona-maskable-512.png
rsvg-convert -w 192 -h 192 zdroje/ikona/ikona-plna.svg -o app/ikony/ikona-maskable-192.png
```

## Nová verzia v telefóne

Prehliadač v telefóne má stránku uloženú v pamäti a pri návrate do karty ju zo servera znova nesťahuje. Obal Info4 si preto novú verziu stráži sám: pri otvorení a pri každom návrate do karty stiahne `app/version.json` a porovná ho s časom zostavenia. Ak je na serveri novšia verzia, stiahne nanovo obal aj obe verzie a načíta ich; ak sa to ani na druhý pokus nepodarí, ukáže oznam s tlačidlom Načítať.

Pri vydaní novej verzie zvýšte číslo v `zdroje/verzia.txt`, spustite `python3 zdroje/build.py` a nahrajte všetky zmenené súbory vrátane `app/version.json`.

## Ikona na ploche telefónu

- **Android** (Chrome, Edge, Samsung Internet): otvorte aplikáciu, v ponuke prehliadača (⋮ alebo ☰) zvoľte „Pridať na plochu“ alebo „Inštalovať aplikáciu“.
- **iPhone** (Safari): otvorte aplikáciu, ťuknite na Zdieľať › „Pridať na plochu“.

Po spustení z plochy sa aplikácia otvorí bez panela prehliadača a s názvom Info4.

## Licencie

Kód Vue (MIT) je v `zdroje/info3/vendor/` s licenciou. Logika a dáta desktopu (`zdroje/info3/desktop/`) a pôvodná mobilná aplikácia (`zdroje/povodna/`, vrátane runtime `support.js` z claude.ai) pochádzajú z prototypov Info Designer (Wertyz, EMLines). Odporúčame **súkromný repozitár**.
