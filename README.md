# Info4 – mobilná aplikácia Info Designer (všetky verzie)

Klikateľný prototyp mobilnej aplikácie modulu **Info Designer** platformy Wertyz (EMLines). Info4 obsahuje všetky doterajšie verzie mobilnej aplikácie a prepína medzi nimi v nastavení **Režim aplikácie**:

| Režim | Čo to je | Spodná lišta |
|---|---|---|
| **Pôvodná** | pôvodná mobilná aplikácia, verzia 55 (stav k 26. 11. 2026), bez zmeny okrem prepínača režimu; vlastné ukážkové údaje (DP Riečany) a účty Admin, Director, Worker, Partner; päť jazykov | Domov, Playlisty, Miesta, AI asistent, Viac |
| **Info2 · jednoduchý** | mobil nad dátami, rolami a oprávneniami desktopu **Info Designer B v53**; rýchle úkony v teréne | Domov, Playlisty, Miesta, Viac |
| **Info2 · úplný** | to isté, ale všetko ako v počítači: tvorba a mazanie playlistov, snímok, rozložení, skupiny, zvuky, nastavenia systému | Domov, Obsah, Miesta, Správy, Viac |
| **Info3** | kompromis medzi pôvodnou aplikáciou a Info2 nad desktopom: Domov ako v pôvodnej, prepnutie playlistu na čas, stav doručenia, záznam aktivít; tvorba obsahu v počítači | Domov, Playlisty, Miesta, Viac |

Info4 slúži na porovnanie: rovnaké úlohy sa dajú vyskúšať vo všetkých verziách. Je to webová aplikácia pre telefón, otvára sa v prehliadači a dá sa pridať na plochu s vlastnou ikonou.

- **Verzia:** číslo je v `zdroje/verzia.txt` (teraz 1), čas zostavenia dopĺňa `build.py`. Vidno ich na úvodnej stránke, vo výbere režimu a v Info2 a Info3 vo Viac úplne dole. Pôvodná aplikácia ukazuje svoju verziu 55.
- **Jazyk rozhrania:** Info2 a Info3 slovenčina; pôvodná aplikácia slovenčina, čeština, poľština, angličtina, nemčina.
- **Veľkosť:** navrhnuté pre telefón 390 × 844 px; na širšej obrazovke sa aplikácia zobrazí v strede.

## Prepínanie režimu

- **Prvé spustenie:** aplikácia sa opýta „Ktorý režim chcete používať?“ so všetkými štyrmi režimami.
- **Potom:** v každej verzii ako prvé nastavenie **Viac › Nastavenia › Režim aplikácie** (Pôvodná, Info2 · jednoduchý, Info2 · úplný, Info3). V Info2 a Info3 aj cez hľadanie („Prepnúť na …“). Medzi jednoduchým a úplným režimom Info2 sa prepína hneď, bez načítania; prepína sa aj tlačidlom „Prepnúť na úplný režim“ priamo v Info2.
- Režim sa pamätá v prehliadači a aplikácia nabudúce otvorí rovnaký.
- **Priama adresa:** `app/#povodna`, `app/#info2-jednoduchy`, `app/#info2-uplny`, `app/#info3`.
- **Údaje:** pôvodná aplikácia, Info2 a Info3 majú každá svoje ukážkové údaje a účty; Info2 jednoduchý a úplný zdieľajú tie isté. Spoločný je vzhľad (svetlý, tmavý, podľa telefónu).

Ide o prototyp na odsúhlasenie návrhu, nie o produkčnú aplikáciu. Údaje sa držia len v pamäti prehliadača, po obnovení stránky sa vrátia na začiatok (zapamätá sa režim a vzhľad). Odoslanie na zariadenia a stav doručenia sú simulované.

**Ukážkové účty** (Viac › Prepnúť účet):

| Režim | Účty |
|---|---|
| Pôvodná | Admin a Director zverejňujú a schvaľujú · Worker zverejňuje na pridelených miestach a píše rýchle správy · Partner upravuje svoj playlist a svoje sekcie, zmeny posiela na schválenie |
| Info2, Info3 | Miroslav Heglas (Administrátor) · Ján Varga (Moderátor) · Katarína Tóth (Editor, 14 miest) · Martin Polák (Dispečer, 6 miest) · Lucia Horváth (Pozorovateľ, 3 miesta) · Mesto Riečany (Partner) |

## Spustenie

**Na GitHub Pages (nový repozitár):**
1. Na GitHube vytvorte nový repozitár (Create repository), napríklad `Info4`; odporúčame súkromný.
2. Nahrajte doň obsah tohto priečinka. Na stránke prázdneho repozitára zvoľte „uploading an existing file“ a pretiahnite súbory a priečinky (aj skrytý súbor `.nojekyll`). GitHub prijme naraz najviac 100 súborov a Info4 ich má práve 100; ak nahratie odmietne, nahrajte najprv priečinok `zdroje` a potom zvyšok. Alebo príkazmi:
   ```
   git init -b main
   git add .
   git commit -m "Info4"
   git remote add origin https://github.com/<účet>/Info4.git
   git push -u origin main
   ```
3. V repozitári otvorte Settings › Pages, v časti „Build and deployment“ nastavte Source na „Deploy from a branch“, vetvu `main` a priečinok `/ (root)`.
4. Po minúte bude aplikácia na adrese `https://<účet>.github.io/Info4/`.

Úvodná stránka `index.html` ukáže aplikáciu v rámčeku telefónu s popisom; odkazy pod telefónom prepnú režim v rámčeku. V telefóne sa úvodná stránka sama prepne do aplikácie (`app/`). Ak chcete úvodnú stránku vidieť aj v telefóne, pridajte k adrese `#nahlad`.

**Lokálne:**

```
python3 -m http.server 8000
```

Potom otvorte http://localhost:8000/. Info4 načítava viac súborov, preto ho treba otvárať cez webový server, nie dvojklikom.

Aplikácia pri behu potrebuje internet len na písmo Source Sans 3 z Google Fonts. Bez neho sa použije systémové písmo.

## Obsah repozitára

```
index.html                 úvodná stránka: telefón s aplikáciou, režimy, prepínanie, účty, návod na plochu
.nojekyll                  GitHub Pages súbory nespracúva (zverejní ich tak, ako sú)
app/                       samotná aplikácia (generuje zdroje/build.py)
  index.html               obal Info4: výber režimu, prepínanie, kontrola novej verzie
  manifest.json            údaje pre pridanie na plochu telefónu (názov Info4, ikony, farby)
  version.json             číslo verzie a čas zostavenia – podľa neho telefón spozná novú verziu
  ikony/                   ikona Info4: favicon, iPhone, Android (aj maskable)
  info2/index.html         Info2 v jednom súbore
  info3/index.html         Info3 v jednom súbore
  povodna/                 pôvodná mobilná aplikácia v55 (Main.dc.html a jej súbory)
zdroje/
  verzia.txt               číslo verzie Info4
  build.py                 poskladá celý priečinok app/ a verziu na úvodnej stránke
  shell/index.html         predloha obalu Info4 (výber režimu, prepínanie, kontrola novej verzie)
  spolocne/i4.js           výber režimu v Info2 a Info3 (zoznam režimov je v build.py – MODES)
  info2/aplikacia/         mobilné rozhranie Info2 (m.css, m_*.js); režim Info4 v m_more.js (Nastavenia) a m_mode.js
  info3/aplikacia/         mobilné rozhranie Info3 (m.css, m_*.js); režim Info4 v m_more.js (Nastavenia)
  desktop/                 logika a dáta desktopu Info Designer B v53 (bez zmeny), spoločné pre Info2 a Info3
    blk00.js … blk20.js    vložené skripty desktopu okrem rámu Wertyz a spustenia
    nahlady.css            štýly náhľadov displeja z desktopu
  vendor/                  Vue 3.4.21 a jeho licencia (MIT)
  extrahuj_desktop.py      prevezme logiku z novej verzie desktopu Info Designer B do zdroje/desktop
  povodna/                 pôvodná mobilná aplikácia v55
    verzia.txt             pôvodná verzia a čas zostavenia (55 20261126-2306) – nemeniť, kým sa nemení pôvodná aplikácia
    aplikacia/             časti Main.dc.html: css.html, tplA.html, tplB.html, js1.js, jsR1.js, jsR2.js
                           (režim Info4: tplB.html Nastavenia, jsR2.js appOpts)
    preklady/              slovník (m_dict.txt), engine.js a build_i18n.py, z ktorých vzniká subory/i18n.js
    subory/                súbory pôvodnej aplikácie, ktoré sa kopírujú bez zmeny: support.js, i18n.js,
                           Slide.dc.html, ver.js, version.json, manifest.json, ikony/
  ikona/
    ikona.svg              ikona so zaoblenými rohmi (favicon, Android, úvodná stránka)
    ikona-plna.svg         ikona na celú plochu – iPhone (180 px) a Android maskable
```

## Úpravy a zostavenie

1. Upravte súbory v `zdroje/info2/aplikacia/`, `zdroje/info3/aplikacia/`, `zdroje/povodna/aplikacia/` alebo `zdroje/shell/`.
2. Z koreňa repozitára spustite (Python 3, bez ďalších balíkov):

```
python3 zdroje/build.py
```

**Preklady pôvodnej aplikácie:** po zmene textov doplňte riadok do `zdroje/povodna/preklady/m_dict.txt` (slovensky ||| česky ||| poľsky ||| anglicky ||| nemecky) a spustite:

```
python3 zdroje/povodna/preklady/build_i18n.py zdroje/povodna/subory/i18n.js zdroje/povodna/preklady/m_dict.txt
python3 zdroje/build.py
```

**Nová verzia desktopu (pre Info2 a Info3):**

```
python3 zdroje/extrahuj_desktop.py cesta/InfoDesigner_B_vXX.html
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

Prehliadač v telefóne má stránku uloženú v pamäti a pri návrate do karty ju zo servera znova nesťahuje. Obal Info4 si preto novú verziu stráži sám: pri otvorení a pri každom návrate do karty stiahne `app/version.json` a porovná ho s časom zostavenia. Ak je na serveri novšia verzia, stiahne nanovo obal aj všetky tri aplikácie a načíta ich; ak sa to ani na druhý pokus nepodarí, ukáže oznam s tlačidlom Načítať.

Pri vydaní novej verzie zvýšte číslo v `zdroje/verzia.txt`, spustite `python3 zdroje/build.py` a nahrajte všetky zmenené súbory vrátane `app/version.json`.

## Ikona na ploche telefónu

- **Android** (Chrome, Edge, Samsung Internet): otvorte aplikáciu, v ponuke prehliadača (⋮ alebo ☰) zvoľte „Pridať na plochu“ alebo „Inštalovať aplikáciu“.
- **iPhone** (Safari): otvorte aplikáciu, ťuknite na Zdieľať › „Pridať na plochu“.

Po spustení z plochy sa aplikácia otvorí bez panela prehliadača a s názvom Info4.

## Licencie

Kód Vue (MIT) je v `zdroje/vendor/` s licenciou. Logika a dáta desktopu (`zdroje/desktop/`) a pôvodná mobilná aplikácia (`zdroje/povodna/`, vrátane runtime `support.js` z claude.ai) pochádzajú z prototypov Info Designer (Wertyz, EMLines). Odporúčame **súkromný repozitár**.
