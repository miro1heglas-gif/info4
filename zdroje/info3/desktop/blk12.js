
/* Vytvorenie a úprava snímky: stepper (Štart, Displej, Editor, Playlisty, Zhrnutie) rovnakého vzhľadu ako pri vzore; v kroku Editor rozloženie ako vo Photoshope
 * (ľavá lišta ikon s plávajúcimi oknami Sekcie a Galéria, plátno s kótami a zoomom, široký pravý panel, úprava rozloženia priamo na plátne). */
(function () {
  const VIEWS = (window.VIEWS = window.VIEWS || {});
  const G = window.PWG;
  const STEPS = ['Štart', 'Displej', 'Editor', 'Playlisty', 'Zhrnutie'];
  const HWL = ['Späť', 'Ďalej', 'Hlasom', 'SK / EN', 'Domov'];
  const HWA = [['pat', 'Podľa rozloženia'], ['slide', 'Otvoriť snímku'], ['sound', 'Prehrať zvuk z galérie'], ['none', 'Bez akcie']];
  const CTRL = (touch, hw) => (touch ? (hw ? 'full_hw' : 'full') : hw ? 'hw' : 'none');
  const CTRL_LAB = { none: 'Nedotykový', hw: 'Nedotykový s HW tlačidlami', full: 'Dotykový', full_hw: 'Dotykový s HW tlačidlami' };
  const uOf = (size, orient) => (orient === 'h' && D.ORIG.includes(size) ? 0.5625 : (D.SIZES[size] || D.SIZES['31″']).u);
  const sel = (o) => o.map((x) => (Array.isArray(x) ? x : [x, x]));
  /* nastavenia podľa typu sekcie: polia a možnosti podľa živého Infodesigner2 (EPaperSectionEditor.vue, sectionExtraProps.js), dizajn B.
   * t: text | area | sel | num | check | list | metrics | cards | seg | color | nums | note; h = nadpis skupiny; d = predvolená hodnota; show = podmienka zobrazenia */
  const PL = 'Napríklad Žilina, Hlavná stanica';
  /* 14L1: ikona pravítka (vlastnosti sekcie rozloženia v editore snímky); patrí do icons.js, presunie ju 14L2 */
  /* 14L1: zoznam rozložení (hľadanie, filter, náhľady) – v dialógu Nová snímka, v paneli novej snímky v playliste a v okne Vybrať rozloženie */
  const PATGAL = (q) => `<div class="row g8 wrap sn-pf"><div class="search-in grow-s"><ic n="search" :s="16"></ic><input class="inp${q ? ' sm' : ''}" type="search" id="sn-pq${q}" v-model="m.pq" placeholder="Hľadať rozloženie" aria-label="Hľadať rozloženie"></div><div class="chips" role="group" aria-label="Typ rozloženia"><button type="button" class="chip${q ? ' sm' : ''}" v-for="k in [['all','Všetky'],['static','Nedotykové'],['touch','Dotykové']]" :key="k[0]" :class="{on:m.pk===k[0]}" :aria-pressed="String(m.pk===k[0])" @click="m.pk=k[0]">{{ k[1] }}</button></div></div>
          <p class="note info sz-note q6-lnote" id="s1-lnote" role="note" v-if="q6Sec"><ic n="lock" :s="16"></ic><span>Plocha partnera je sekcia {{ q6P.a.zones.join(', ') }} rozloženia „{{ q6P.a.pattern.name }}“. Rozloženia bez tejto sekcie sú zamknuté.</span></p><!-- 14S1 -->
          <template v-if="q6Shapes.length"><p class="note info sz-note q6-lnote" role="note"><ic n="lock" :s="16"></ic><span>{{ q6P.K.k==='corner'?'Plocha partnera je v rohu.':'Plocha partnera nesiaha cez celú šírku ani výšku.' }} Rozloženia, ktoré do nej zasahujú, sú zamknuté – vyberte tvar, ktorý ju obchádza.</span></p>
          <div class="pw-gal sn-gal q6-shapes" role="group" aria-label="Tvary, ktoré obchádzajú plochu partnera"><button v-for="x in q6Shapes" :key="x.v" type="button" class="pw-pre q6-shp" :data-v="x.v" @click="q6.fit(q6.sel,x.v)"><pw-thumb :zones="x.zones" :w="9" :h="16"></pw-thumb><b>{{ x.name }}</b><small class="muted">obchádza plochu partnera</small></button></div></template>
          <div class="pw-gal sn-gal" role="radiogroup" aria-label="Rozloženia"><button v-for="x in patList" :key="x.p.id" type="button" role="radio" :aria-checked="String(m.patId===x.p.id)" :aria-disabled="x.lk?'true':null" :title="x.lk?x.lk+(q6Sec?' – použite rozloženie so sekciou partnera.':' – vyberte tvar, ktorý ju obchádza.'):null" class="pw-pre" :class="{on:m.patId===x.p.id,'q6-lk':!!x.lk}" :data-pat="x.p.id" @click="x.lk||patClick(x.p)"><span class="pw-chk" v-if="m.patId===x.p.id" aria-hidden="true"><ic n="check" :s="16"></ic></span><pw-thumb :zones="x.p.zones" :w="9" :h="16"></pw-thumb><b>{{ x.p.name }}</b><small class="muted">{{ A.secTxt(x.p.zones) }}<template v-if="x.n"> · {{ x.n }}×</template></small><em class="sn-fit" v-if="x.f">sedí na zariadenie</em><em class="q6-lke" v-if="x.lk"><ic n="lock" :s="12"></ic>{{ x.lk }}</em></button></div><!-- 14S1: text zámku (title) pri sekcii rozloženia -->
          <empty v-if="!patList.length" icon="search" title="Žiadne rozloženie nevyhovuje" text="Zmeňte hľadaný výraz alebo filter."></empty>`;
  /* 14N3: nastavenia podľa skutočného systému (Viewer FirstContent.vue + InfoDesigner2 EPaperSectionEditor.vue, podklad briefs/research_viewer_sections.md);
   * každé pole má viditeľný efekt na plátne (preview.js), polia bez efektu vo Vieweri sú v náhľade nasimulované alebo skryté (CHANGES 14N3).
   * t: what = Čo zobraziť (Cestovné poriadky), tdes = dizajn Cestovné poriadky a linky (karty v skupinách), cards = karty so živou ukážkou (geo = vlastná geometria ukážky na karte: časť výšky displeja) */
  const D12 = (p) => +p.design !== 3 && +p.design !== 4, D3 = (p) => +p.design === 3, D34 = (p) => +p.design >= 3, MHD = (p) => p.kind !== 'PAL';
  const STOP = { h: 'Zastávka/nástupište', p: 'stop', l: 'Zastávka/nástupište', t: 'text', list: 'sn-places', ph: 'Podľa zariadenia', hint: 'V prevádzke sa odchody berú z nástupíšť zariadenia na mieste.' };
  const HEAD = [{ h: 'Nadpis', p: 'hideInfoH', l: 'Skryť informačný nadpis', t: 'check', hint: 'Tmavý pás s dňom, dátumom a zastávkou sa nezobrazí.' }, { p: 'timeHead', l: 'Zobraziť čas v nadpise', t: 'check', show: (p) => !p.hideInfoH }];
  const WHAT = { p: '_what', l: 'Čo zobraziť', t: 'what' }, TDES = { h: 'Dizajn', p: '_tdes', l: 'Dizajn', t: 'tdes' };
  /* ikony dlaždíc Info menu a záložiek pätičky: sada Vieweru (EPaperSectionEditor.vue:1525–1534), kľúč = cesta ako vo Vieweri */
  const TICONS = [['infoMenu/svg/bus', 'Doprava'], ['infoMenu/svg/divadlo', 'Divadlo'], ['infoMenu/svg/kino', 'Kino'], ['infoMenu/svg/oznam', 'Oznam'], ['infoMenu/svg/plavaren', 'Plaváreň'], ['vd/svg/hviezda', 'Hviezda'], ['vd/svg/info', 'Informácie'], ['vd/svg/kalendar', 'Kalendár'], ['vd/svg/skate', 'Skejtpark'], ['svg/location', 'Poloha'], ['infoMenu/svg/fluent--weather-hail-day-48-filled', 'Počasie']];
  const FICONS = [['vd/svg/bus', 'Autobus'], ['svg/lines-bus', 'Linky autobusov'], ['svg/lines', 'Linky'], ['svg/spoje-online', 'Spoje online'], ['svg/directions', 'Plán cesty'], ['svg/location', 'Poloha'], ['vd/svg/mrak', 'Počasie'], ['vd/svg/info', 'Informácie'], ['vd/svg/kalendar', 'Kalendár'], ['vd/svg/hviezda', 'Hviezda'], ['vd/svg/globe-person', 'Turista'], ['infoMenu/svg/oznam', 'Oznam'], ['infoMenu/svg/divadlo', 'Divadlo'], ['infoMenu/svg/kino', 'Kino'], ['infoMenu/svg/plavaren', 'Plaváreň'], ['vd/svg/bike', 'Bicykel'], ['vd/svg/running', 'Šport'], ['vd/svg/skate', 'Skejtpark'], ['vd/svg/bike-skate', 'Bicykel a skejt']];
  const FIELDS = {
    header: [{ p: 'title', l: 'Nadpis', t: 'text', max: 60, ph: 'Podľa zariadenia (názov zastávky)' }, { p: 'day', l: 'Zobraziť názov dňa namiesto času', t: 'check', hint: 'Vľavo sa ukáže napríklad „PONDELOK“ nad dátumom namiesto hodín.' }],
    footer: [{ p: 'items', l: 'Položky pätičky', t: 'list', max: 5, ftab: true, par: 'icons', hint: 'Najviac 5 položiek, zobrazia sa v pätičke. Pri dotykovom playliste je záložka s ikonou; „Aktívna“ označí, ktorá záložka platí na tejto snímke (cieľom záložky je prvá snímka, kde je aktívna).' }],
    image: [{ h: 'Zobrazenie', p: 'fitC', l: 'Zobraziť celý obrázok bez orezania', t: 'check', hint: 'Obrázok sa zmestí celý do sekcie, okraje ostanú biele.' }, { p: 'pos', l: 'Poloha obrázka v sekcii', t: 'pos', d: 'center top', show: (p) => p.fit === 'contain' }, { h: 'Kvalita', p: 'compress', l: 'Zmenšiť obrázok pre displej', t: 'check', d: true, hint: 'Veľké obrázky sa pri nahratí zmenšia na rozlíšenie displeja a znížia veľkosť súboru obrázka bez straty kvality.' }],
    video: [{ h: 'Zobrazenie', p: 'fitC', l: 'Zobraziť celé video bez orezania', t: 'check', hint: 'Video sa zmestí celé do sekcie, okraje ostanú čierne.' }, { p: 'pos', l: 'Poloha videa v sekcii', t: 'pos', d: 'center center', show: (p) => p.fit === 'contain' }, { h: 'Zvuk', p: 'mute', spk: 1, l: 'Uložiť video bez zvuku', t: 'check', hint: 'Zvuková stopa sa pri uložení videa odstráni. Na displeji sa video prehráva vždy bez zvuku.' }, { p: 'n1', t: 'note', l: 'Video sa pri nahratí nekomprimuje. Veľké súbory pred nahratím zmenšite v programe na kompresiu videa.' }],
    departures: [WHAT,
      { h: 'Odchody alebo príchody', p: 'dir', l: 'Odchody alebo príchody', t: 'seg', d: 'dep', o: [['dep', 'Odchody'], ['arr', 'Príchody']], hint: 'Pri príchodoch sa ukáže čas príchodu a odkiaľ spoj prichádza.' }, /* 14S2 (rozh. 115) */
      { h: 'Dizajn', p: 'design', l: 'Dizajn tabule', t: 'cards', num: 1, d: 1, wide: [3, 4], o: [[1, 'Tabuľka liniek', 'Linka, smer, ďalšie časy'], [2, 'Zvislé linky', 'Linky vedľa seba, časy pod sebou'], [3, 'Stanica cez deň', 'Nástupište, odchod, smer, biele pozadie'], [4, 'Stanica cez noc', 'Čiernobiela tabuľa, čierne pozadie']] },
      { p: 'colTime', l: 'Farba času v hlavičke', t: 'color', d: '#62bbf5', show: D3 }, { p: 'colHead', l: 'Farba hlavičky tabuľky', t: 'color', d: '#3e94cb', show: D3 }, { p: 'colDep', l: 'Farba čísla nástupišťa', t: 'color', d: '#16557e', show: D3 },
      { p: '_cols', t: 'cols', show: D12 }, { p: '_look', t: 'look', show: D12 }, /* 14S2 (rozh. 116, 117): zbalené bloky Stĺpce a Vzhľad a farby dizajnu; dizajn 3 má farby vyššie (ostávajú), dizajn 4 je čiernobiely */
      STOP,
      { h: 'Zobrazenie odchodov', p: 'sortLN', l: 'Zoradiť linky podľa čísla linky', t: 'check', show: D12 }, { p: 'hideInfoH', l: 'Skryť informačný nadpis', t: 'check' }, { p: 'timeHead', l: 'Zobraziť čas v nadpise', t: 'check', show: (p) => D12(p) && !p.hideInfoH },
      { h: 'Rozsah', p: 'from', l: (p) => (D34(p) ? 'Od odchodu č.' : 'Od linky č.'), t: 'ord', ph: 'automaticky' }, { p: 'to', l: (p) => (D34(p) ? 'Do odchodu č.' : 'Do linky č.'), t: 'ord', ph: 'automaticky' }, { p: 'n3', t: 'note', l: 'Prázdne pole znamená automaticky. Pri tabuľke a mriežke sa vyberajú linky (zoradené podľa čísla), pri staničných tabuliach odchody v poradí.' },
      { h: 'Posúvanie trasy', p: 'marquee', l: 'Posúvať celú trasu v stĺpci Smer', t: 'check', show: D34, hint: 'Text sa posúva, len keď sa nezmestí do stĺpca.' }, { p: 'marqueeNon', l: 'Posúvať nepretržite', t: 'check', d: true, show: (p) => D34(p) && p.marquee }, { p: 'marqueeSec', l: 'Pauza na konečnej v sekundách', t: 'num', min: 1, max: 120, d: 4, show: (p) => D34(p) && p.marquee && p.marqueeNon === false },
      { h: 'IDS odchody', p: 'litePl', l: 'Zobraziť IDS odchody len na konkrétne nástupištia', t: 'nums', show: D12, hint: 'Čísla nástupíšť od 0 do 10, oddeľte Enterom alebo čiarkou. IDS odchody majú biele číslo linky.' }],
    timetable: [WHAT, TDES, STOP,
      { h: 'Mriežka', p: 'today', l: 'Zobraziť len dnešné odchody', t: 'check', show: MHD, hint: 'Krátky cestovný poriadok: pri každej linke len dnešné dni, mriežka v 3 stĺpcoch.' },
      { p: 'colCount', l: 'Počet stĺpcov', t: 'num', min: 2, max: 3, d: 2, show: (p) => MHD(p) && !p.today, hint: 'Pri 2 stĺpcoch sa zobrazí najviac 8 liniek.' }, { p: 'enlarge', l: 'Zväčšiť po kliknutí', t: 'check', show: MHD, hint: 'Na dotykovom displeji sa po dotyku ukáže celý cestovný poriadok linky.' },
      { h: 'Rozsah liniek', p: 'from', l: 'Od linky č.', t: 'ord', ph: 'automaticky' }, { p: 'to', l: 'Do linky č.', t: 'ord', ph: 'automaticky' }, { p: 'n3', t: 'note', l: 'Linky sú zoradené podľa čísla. Napr. 1–4 zobrazí prvé štyri linky. Prázdne pole znamená automaticky.' }].concat(HEAD),
    line: [WHAT, TDES, { h: 'Linka a zastávka/nástupište', p: 'line', l: 'Číslo linky', t: 'text', max: 8, ph: (p) => (+p.detail === 2 ? 'Predvolené podľa zastávky' : 'Všetky linky zastávky'), hint: 'Prázdne: linka s najbližším odchodom (pri mriežke všetky linky).' }, Object.assign({}, STOP, { h: '' }),
      { p: 'colCount', l: 'Počet cestovných poriadkov vedľa seba', t: 'num', min: 1, max: 4, d: 2, show: (p) => +p.detail === 5, hint: 'Linky sa usporiadajú do stĺpcov, mriežka zaplní celú výšku sekcie.' },
      { p: 'enlarge', l: 'Zväčšiť po kliknutí', t: 'check', show: (p) => +p.detail !== 2, hint: 'Na dotykovom displeji sa po dotyku ukáže celý cestovný poriadok alebo priebeh.' }].concat(HEAD),
    link: [{ h: 'Adresa', p: 'url', l: 'Adresa stránky', t: 'text', url: 1, ph: 'https://google.com' }, { p: 'n1', t: 'note', l: 'Povolené sú len adresy HTTPS z cudzej domény. Na displeji sa stránka zobrazí bez lišty prehliadača a prispôsobí sa veľkosti sekcie.' }],
    map: [{ h: 'Zobrazenie mapy', p: 'mode', l: 'Zobrazenie mapy', t: 'cards', d: 'classic', o: [['classic', 'Klasická', 'Okolie zastávky'], ['line', 'Linkový mód', 'Trasa linky, zastávky a vozidlá']] }, STOP, { p: 'devNot', l: 'Zariadenie nie je na nástupišti', t: 'check', hint: 'Na mape sa ukáže aj poloha zariadenia a mapa sa vycentruje podľa neho.' }],
    weather: [{ h: 'Miesto', p: 'place', l: 'Popis lokality', t: 'text', list: 'sn-towns', ph: 'Napríklad Žilina', hint: 'Zobrazí sa pri ikone polohy. Predpoveď sa berie pre polohu zariadenia.' },
      { h: 'Režim predpovede', p: 'full', l: 'Režim predpovede', t: 'cards', bool: 1, d: false, geo: (v) => (v ? 1 : 0.5), o: [[false, 'Len aktuálny deň', 'Dnešné počasie'], [true, 'S rozšírenou predpoveďou', 'aj ďalšie dni']] },
      { h: 'Doplnkový údaj', p: 'gold', l: 'Doplnkový údaj', t: 'cards', bool: 1, d: false, wid: 1, o: [[false, 'Max/Min teplota', 'Najvyššia a najnižšia dnes'], [true, 'Zlatá a modrá hodinka', 'Čas zlatej a modrej hodinky']] }, { p: 'n2', t: 'note', l: 'Zrážky (mm) a vietor (km/h) sa zobrazujú vždy.' }],
    infomenu: [{ h: 'Ponuka', p: 'tabs', l: 'Dlaždice ponuky', t: 'list', max: 6, tile: true, par: 'links', hint: 'Najviac 6 dlaždíc (mriežka 2 × 3). Každá dlaždica má názov, ikonu a cieľové snímky, používatelia sa jej dotýkajú na dotykovom displeji.' }, { p: 'n1', t: 'note', l: 'Na displeji je za dlaždicami fotka mesta podľa organizácie.' }],
    vroute: [{ p: 'n1', t: 'note', l: 'Trasa sa preberá z palubného počítača vozidla. Kým vozidlo neposiela dáta, displej ukáže čas a dopravcu.' }],
    calendar: [{ p: 'n1', t: 'note', l: 'Dátum, meniny a sviatky sa dopĺňajú automaticky. Typ je nový, prehrávač ho pripravuje.' }],
    water: [{ h: 'Vodné dielo', p: 'works', l: 'Vodné dielo', t: 'sel', num: 1, d: 1, o: [[1, 'VD Čunovo'], [2, 'VD Žilina'], [3, 'VD Gabčíkovo']] }, { h: 'Farebná téma', p: 'design', l: 'Farebná téma', t: 'cards', num: 1, d: 1, o: [[1, 'Tmavá', 'Tmavomodré pozadie'], [2, 'Svetlomodrá', 'Modré pozadie'], [3, 'Biela', 'Biele pozadie']] }, { p: 'n1', t: 'note', l: 'Panel je určený na celú výšku displeja, v nízkej sekcii sa spodok oreže.' }],
    time: [{ p: 'fmt', l: 'Zobrazenie', t: 'sel', o: [['both', 'Čas a dátum'], ['clock', 'Len čas'], ['date', 'Len dátum']] }, { p: 'n1', t: 'note', l: 'Typ je nový, prehrávač ho pripravuje. Vzhľad zodpovedá času v hlavičke.' }],
    /* 14S4 (rozh. 121): Text pre LCD a e-papier – jednoduché nastavenia; farby = dvojice pozadie + text z farieb B (A.HCOL, kontrast ≥ 4,5 : 1); písmo sa prispôsobí sekcii (PV.txtLay) */
    text: [{ h: 'Text', p: 'title', l: 'Nadpis (nepovinný)', t: 'text', max: 80 }, { p: 'text', l: 'Text', t: 'area', max: 1000 },
      { h: 'Písmo', p: 'size', l: 'Veľkosť', t: 'seg', d: '', o: [['', 'Podľa sekcie'], ['s', 'Malé'], ['m', 'Stredné'], ['l', 'Veľké'], ['h', 'Nadpis']], hint: 'Podľa sekcie: čo najväčšie písmo, pri ktorom sa celý text zmestí. Pri dlhom texte sa písmo zmenší.' }, { p: 'bold', l: 'Tučné písmo', t: 'check' },
      { h: 'Farba textu a pozadia', p: 'col', l: 'Farba textu a pozadia', t: 'seg', sw: 1, d: 'white', o: ['white', 'dark', 'teal', 'red'].map((k) => [k, A.HCOL.find((c) => c[0] === k)[1]]) },
      { h: 'Zarovnanie', p: 'al', l: 'Vodorovne', t: 'seg', d: 'l', o: [['l', 'Vľavo'], ['c', 'Na stred'], ['r', 'Vpravo']] }, { p: 'va', l: 'Zvislo', t: 'seg', d: 't', o: [['t', 'Hore'], ['m', 'Na stred'], ['b', 'Dole']] }]
  };
  /* 14N3 (A): Cestovné poriadky a linky – karty v skupinách; hodnota = dátový typ + druh (timetable kind, line detail) */
  const TDES_O = [['Cestovný poriadok zastávky', [['mhd', 'Cestovný poriadok MHD, rozloženie v mriežke', 'Všetky linky zastávky, dni vedľa seba'], ['pad', 'Cestovný poriadok PAD, rozloženie v tabuľke', 'Prímestské autobusy podľa cieľa'], ['l1', 'Plný CP, všetky režimy', 'Pracovné dni, soboty, nedele a sviatky'], ['l3', 'Aktuálny režim CP', 'Len režim dnešného dňa, napr. pracovné dni']]], ['Priebeh linky', [['l2', 'Priebeh linky', 'Najbližší odchod a zastávky linky s časmi'], ['l5', 'Priebehy liniek v mriežke', 'Všetky linky zastávky, cez celú výšku']]]];
  const WHAT_O = [['departures', 'Odchody/príchody vozidiel', 'Najbližšie odchody alebo príchody na zastávke'], ['cp', 'Cestovné poriadky a linky', 'Poriadky zastávky a priebehy liniek']];
  const CPC = [['green', 'Zelená', '#006666'], ['red', 'Červená', '#82090E'], ['blue', 'Modrá', '#1240AB'], ['orange', 'Oranžová', '#BD5500']]; /* 14S2 (rozh. 117): Viewer cpColor, FirstContent.vue setupColorScheme */
  const KEEPP = ['interactive', 'iLinks', 'touch', 'sec', 'opposite', 'beforeDep']; /* 14O2: opposite a beforeDep nie sú v UI (rozh. 69, 71), uložená hodnota ostáva */ /* pri zmene dátového typu sa prenesú spoločné props (polia oboch typov) a tieto (aj skryté uložené) */
  A.SNF = FIELDS;
  /* 14Q4 (rozh. 82, č. 302–322): nastavenia sekcie na LED tabuli – vlastná sada polí (LCD typografia a pozadie sa na LED nezobrazujú). lnum = číslo, prázdne = automaticky;
     lpic = piktogramy vkladané do textu; lcol = farba textu (len RGB tabuľa, rgb: 1). Každé pole má viditeľný efekt v náhľade (preview.js ledLay). */
  const LFS = { h: 'Písmo', p: 'fs', l: 'Výška písma v bodoch', t: 'lnum', min: 5, max: 120, ph: 'automaticky', hint: 'Prázdne: písmo sa prispôsobí sekcii. Najmenšie čitateľné písmo má 7 bodov.' };
  const LCOLF = { p: 'col', l: 'Farba textu', t: 'lcol', rgb: 1 };
  const LROW = [['dest', 'Cieľová zastávka'], ['via', 'Nácestné zastávky'], ['next', 'Nasledujúca zastávka'], ['text', 'Vlastný text']];
  const LEDF = {
    ledtext: [{ h: 'Text', p: 'text', l: 'Text – každý riadok je jeden riadok tabule', t: 'area', max: 400 }, { p: '_pic', l: 'Piktogramy', t: 'lpic' }, LFS,
      { p: 'al', l: 'Zarovnanie textu', t: 'sel', d: 'c', o: [['l', 'Vľavo'], ['c', 'Na stred'], ['r', 'Vpravo']] }, LCOLF,
      { h: 'Bežiaci text', p: 'roll', l: 'Dlhé texty posúvať (bežiaci text)', t: 'check', hint: 'Riadok dlhší ako sekcia sa posúva sprava doľava. Pri zapnutom obmedzení pohybu v systéme text v náhľade stojí.' },
      { p: 'speed', l: 'Rýchlosť posúvania', t: 'sel', num: 1, d: 2, o: [[1, 'Pomaly'], [2, 'Stredne'], [3, 'Rýchlo']], show: (p) => !!p.roll }],
    departures: [STOP, { p: 'ledLines', l: 'Len linky', t: 'text', max: 40, ph: 'Všetky linky zastávky', hint: 'Čísla liniek oddeľte čiarkou.' },
      { h: 'Riadky', p: 'ledRows', l: 'Počet riadkov odchodov', t: 'lnum', min: 1, max: 8, ph: 'podľa výšky tabule', hint: 'Prázdne: toľko riadkov, koľko sa zmestí na výšku sekcie.' }, { p: 'ledHead', l: 'Hlavička s názvom zastávky a časom', t: 'check' },
      { p: 'ledTime', l: 'Čas odchodu', t: 'sel', d: 'rel', o: [['rel', 'Za X min'], ['abs', 'Presný čas'], ['combo', 'Kombinovaný (do 10 min „za X min“)']] }, LFS, LCOLF],
    time: [{ p: 'fmt', l: 'Zobrazenie', t: 'sel', d: 'both', o: [['both', 'Čas a dátum'], ['clock', 'Len čas'], ['date', 'Len dátum']] }, { p: 'ledSec', l: 'Zobraziť sekundy', t: 'check', show: (p) => p.fmt !== 'date' }, LCOLF,
      { p: 'n1', t: 'note', l: 'Čas a dátum sú zo zariadenia (synchronizované so serverom).' }],
    ledroute: [{ h: 'Linka', p: 'line', l: 'Číslo linky', t: 'text', max: 6, ph: 'Podľa spoja vozidla' }, { p: 'num', l: 'Číslo linky na tabuli', t: 'sel', d: 'box', o: [['box', 'Inverzné pole'], ['plain', 'Bez poľa'], ['off', 'Skryté']] },
      { p: 'numPos', l: 'Poloha čísla', t: 'sel', d: 'l', o: [['l', 'Vľavo'], ['r', 'Vpravo']], show: (p) => p.num !== 'off' },
      { h: 'Riadky', p: 'rowA', l: 'Horný riadok', t: 'sel', d: 'dest', o: LROW }, { p: 'textA', l: 'Text horného riadka', t: 'text', max: 60, show: (p) => p.rowA === 'text' },
      { p: 'rowB', l: 'Dolný riadok', t: 'sel', d: 'via', o: LROW.concat([['none', 'Bez dolného riadka']]) }, { p: 'textB', l: 'Text dolného riadka', t: 'text', max: 80, show: (p) => p.rowB === 'text' },
      { p: 'cez', l: 'Pred nácestnými písať „cez“', t: 'check', d: true, show: (p) => p.rowA === 'via' || (p.rowB || 'via') === 'via' }, LCOLF,
      { p: 'n1', t: 'note', l: 'Linka, cieľ a zastávky sa berú zo spoja vozidla; v náhľade je vzorová linka. Dlhý dolný riadok sa na tabuli posúva.' }],
    image: [], video: []
  };
  const UPL = { image: { ext: ['png', 'jpg', 'jpeg', 'pdf'], acc: 'image/png,image/jpeg,application/pdf', fmt: 'PNG, JPG, PDF', mb: 20, t: 'img', drag: 'Pretiahnite sem obrázok' }, video: { ext: ['mp4', 'webm', 'mov', 'mkv', 'avi', 'mpeg', 'mpg', 'wmv', 'asf'], acc: 'video/mp4,video/webm,video/quicktime,video/x-matroska,video/avi,video/mpeg,video/x-msvideo,video/x-ms-wmv,video/x-ms-asf,.mkv', fmt: 'MP4, WebM, MOV, MKV, AVI, MPEG, WMV', mb: 200, t: 'vid', drag: 'Pretiahnite sem video' } };
  const POS = [['left top', 'Vľavo hore'], ['center top', 'Hore'], ['right top', 'Vpravo hore'], ['left center', 'Vľavo'], ['center center', 'Na stred'], ['right center', 'Vpravo'], ['left bottom', 'Vľavo dole'], ['center bottom', 'Dole'], ['right bottom', 'Vpravo dole']];
  const SPECIAL = { header: { id: 'header', name: 'Hlavička', ic: 'hdr', desc: 'Nadpis a čas v hlavičke snímky' }, footer: { id: 'footer', name: 'Pätička', ic: 'ftr', desc: 'Položky v pätičke snímky' } };
  const TLAB = (t) => (SPECIAL[t] || D.TYPE[t] || { name: t }).name;

  /* modálne okno (vlastné, nie prehliadačový confirm) */
  window.COMPS.SnDlg = {
    props: { title: String, wide: Boolean }, emits: ['close'],
    mounted() { this._k = (e) => { if (e.key === 'Escape') { e.stopPropagation(); this.$emit('close'); } }; window.addEventListener('keydown', this._k, true); this.$nextTick(() => { this._t = A.trap(this.$refs.box, null, A.lastOut); this._f = setTimeout(() => { const f = this.$refs.box && this.$refs.box.querySelector('[data-autofocus]'); f && (f.focus(), f.tagName === 'INPUT' && /^(text|search)$/.test(f.type) && f.select()); }, 12); }); }, /* 14h2c (L15): predvyplnený názov sa pri otvorení dialógu označí celý */
    beforeUnmount() { A.ghost(this.$refs.box); }, unmounted() { window.removeEventListener('keydown', this._k, true); clearTimeout(this._f); this._t && this._t(); },
    template: '<teleport to=".frame"><div class="confirm-ov" @click.self="$emit(\'close\')"><div class="confirm-box snd" :class="{wide}" ref="box" role="dialog" aria-modal="true" :aria-label="title"><h2>{{ title }}</h2><button class="mclose" type="button" aria-label="Zavrieť" @click="$emit(\'close\')"><ic n="x" :s="18"></ic></button><slot></slot></div></div></teleport>'
  };
  /* jednotný dialóg pri odchode z editora (playlist, snímka, vzor, vložený editor): Zostať v editore (predvolené) / Zahodiť zmeny / Uložiť (disabled s vetou prečo) */
  window.COMPS.LeaveDlg = {
    props: { title: { type: String, default: 'Máte neuložené zmeny' }, canSave: { type: Boolean, default: true }, why: String, busy: Boolean }, emits: ['stay', 'discard', 'save'],
    mounted() { this._k = (e) => { if (e.key === 'Escape') { e.stopPropagation(); this.$emit('stay'); } }; window.addEventListener('keydown', this._k, true); this.$nextTick(() => { this._t = A.trap(this.$refs.box, null, A.lastOut); this._f = setTimeout(() => { const f = this.$refs.box && this.$refs.box.querySelector('[data-autofocus]'); f && (f.focus(), f.tagName === 'INPUT' && /^(text|search)$/.test(f.type) && f.select()); }, 12); }); }, /* 14h2c (L15): predvyplnený názov sa pri otvorení dialógu označí celý */
    beforeUnmount() { A.ghost(this.$refs.box); }, unmounted() { window.removeEventListener('keydown', this._k, true); clearTimeout(this._f); this._t && this._t(); },
    template: '<teleport to=".frame"><div class="confirm-ov" @click.self="$emit(\'stay\')"><div class="confirm-box snd risk" ref="box" role="alertdialog" aria-modal="true" :aria-label="title"><h2><ic n="alert" :s="22" class="dlg-ri"></ic>{{ title }}</h2><button class="mclose" type="button" aria-label="Zavrieť" @click="$emit(\'stay\')"><ic n="x" :s="18"></ic></button><div class="sm lv-t"><slot></slot></div><p class="why lv-why" id="lv-why" v-if="!canSave&&why" role="status">{{ why }}</p><div class="dlg-b"><button type="button" class="btn btn-white" id="lv-stay" data-autofocus @click="$emit(\'stay\')">Zostať v editore</button><button type="button" class="btn btn-red" id="lv-discard" @click="$emit(\'discard\')">Zahodiť zmeny</button><button type="button" class="btn btn-green" id="lv-save" :disabled="!canSave||busy" :aria-describedby="!canSave&&why?\'lv-why\':null" @click="$emit(\'save\')"><ic n="save" :s="18"></ic>Uložiť</button></div></div></div></teleport>'
  };
  /* plávajúce okno: ťahá sa za hlavičku (aj šípkami), ostáva vo viditeľnej ploche, Esc ho zatvorí */
  /* 14i2: výber cieľových snímok odkazu (dlaždica Info menu, interaktívna sekcia): vybrané v poradí + hľadanie; snímky z tohto playlistu sú hore */
  window.COMPS.LinkPick = {
    props: { modelValue: Array, exclude: Number, inPl: Array, label: String }, emits: ['update:modelValue'],
    data() { return { q: '' }; },
    computed: {
      sel() { return this.modelValue || []; },
      cand() { S.v; const nq = A.nrm(this.q); const ip = this.inPl || []; return S.slides.filter((s) => !s.del && A.slOk(s) && s.id !== this.exclude && !this.sel.includes(s.id) && (!nq || A.nrm(s.name).includes(nq))).sort((a, b) => (ip.includes(b.id) - ip.includes(a.id)) || (!!b.touch - !!a.touch)); }
    },
    methods: {
      nm(id) { const s = S.slides[id - 1]; return s && !s.del ? s.name : 'Zmazaná snímka'; },
      add(id) { this.$emit('update:modelValue', this.sel.concat(id)); },
      del(i) { const a = this.sel.slice(); a.splice(i, 1); this.$emit('update:modelValue', a); },
      mv(i, d) { const a = this.sel.slice(); const x = a.splice(i, 1)[0]; a.splice(i + d, 0, x); this.$emit('update:modelValue', a); }
    },
    template: `<div class="tl-pk" role="group" :aria-label="label">
      <ol class="tl-sel" v-if="sel.length"><li v-for="(id,i) in sel" :key="id"><span class="tl-no" aria-hidden="true">{{ i+1 }}</span><span class="grow ell" :title="nm(id)">{{ nm(id) }}</span><button type="button" class="icon-btn sq sm" :disabled="i===0" :aria-label="'Posunúť „'+nm(id)+'“ vyššie'" @click="mv(i,-1)"><ic n="chu" :s="16"></ic></button><button type="button" class="icon-btn sq sm" :disabled="i===sel.length-1" :aria-label="'Posunúť „'+nm(id)+'“ nižšie'" @click="mv(i,1)"><ic n="chd" :s="16"></ic></button><button type="button" class="icon-btn sq sm" :aria-label="'Odobrať cieľ „'+nm(id)+'“'" @click="del(i)"><ic n="x" :s="16"></ic></button></li></ol>
      <p class="sm muted tl-none" v-else>Bez cieľa, dotyk na displeji nič neurobí.</p>
      <div class="search-in"><ic n="search" :s="16"></ic><input class="inp sm" type="search" v-model="q" placeholder="Hľadať snímku" :aria-label="label+': hľadať snímku'"></div>
      <ul class="tl-res" :aria-label="'Snímky na pridanie'" v-if="cand.length"><li v-for="s in cand.slice(0,6)" :key="s.id"><button type="button" class="tl-add" :title="'Pridať cieľ „'+s.name+'“'" @click="add(s.id)"><ic n="plus" :s="16"></ic><span class="grow ell">{{ s.name }}</span><small class="muted" v-if="(inPl||[]).includes(s.id)">v playliste</small><small class="muted" v-else-if="s.touch">dotyková</small></button></li></ul><p class="sm muted" v-else>Nič sa nenašlo.</p>
      <p class="sm muted" v-if="cand.length>6">Zobrazených 6 z {{ cand.length }}, upresnite hľadanie.</p></div>`
  };
  const WID = { sek: 'snt-sek', gal: 'snt-gal', disp: 'snt-disp', hw: 'snt-hw', lay: 'snt-vz' }, WW = { sek: 268, gal: 300, disp: 300, hw: 320, lay: 320 };
  /* 14L1 (rozh. 46): pri okne užšom ako 1500 px (app ≈ 1200 px) sa plávajúce okná otvárajú vpravo nad pravým panelom, nezakryjú plátno; inak pri ľavej lište */
  A.winX = (x, w) => { if (innerWidth >= 1500) return Math.round(x); const p = [...document.querySelectorAll('.pw-ed > .pw-panel')].find((e) => e.offsetWidth); const ed = [...document.querySelectorAll('.pw-ed')].find((e) => e.offsetWidth); const l = p ? Math.min(p.getBoundingClientRect().left + 8, p.getBoundingClientRect().right - w - 4) : ed ? ed.getBoundingClientRect().right - w - 8 : innerWidth - w - 16; /* 14M: bez pravého panela (prehľad playlistu) pri pravom okraji editora, nie cez pravú lištu aplikácie */ return Math.round(Math.max(8, Math.min(l, innerWidth - w - 8))); };
  /* ==== 14R1 (rozh. 104) ==== klik mimo plávajúceho okna/popovera ho zatvorí ako krížik. Nie je „mimo“: iné plávajúce okno, dialóg a prekrytie (potvrdenie, paleta, Prehrať),
   * popover dlaždice, oznamy a nástroje ľavej lišty (otvárajú/prepínajú okná – okná vedľa seba ostanú); hostiteľ pridá vlastné (keep: tlačidlo, ktoré okno otvára, sekcie plátna). */
  const OUTK = '.sn-win, .sn-imp, .confirm-ov, .pal, .sim-ov, .overlay, .drawer, .toasts, .pwtb';
  const isOut = (e, root, keep, base = OUTK) => { const t = e.target; return !!root && e.button === 0 && !!t && !!t.closest && !root.contains(t) && !t.closest(base) && !(keep && t.closest(keep)); };
  /* fokus po zatvorení klikom mimo: ak klik na neaktívne miesto nechal fokus na body, vráti sa na posledný prvok mimo okien (A.lastOut), inak na fb (vzor dialógov) */
  const outFocus = (fb) => { const go = () => { removeEventListener('pointerup', go, true); removeEventListener('pointercancel', go, true); setTimeout(() => { const a = document.activeElement; if (a && a !== document.body && a.isConnected) return; const e = [A.lastOut, fb].find((x) => x && x.isConnected && x.getClientRects().length); e && e.focus({ preventScroll: true }); }, 0); };
    addEventListener('pointerup', go, true); addEventListener('pointercancel', go, true); };
  window.COMPS.SnWin = {
    props: { title: String, icon: String, k: String, x: Number, y: Number, w: { type: Number, default: 280 }, z: Number, nudge: Number, keep: String }, emits: ['close', 'move', 'front'], data() { return { nudging: false }; },
    mounted() { this.clamp(); this._r = () => this.clamp(); window.addEventListener('resize', this._r); if (this.nudge) this.play(); this._o = (e) => { if (isOut(e, this.$refs.root, this.keep)) { outFocus(null); this.$emit('close'); } }; document.addEventListener('pointerdown', this._o, true); },
    watch: { nudge(v) { if (v) this.play(); } },
    unmounted() { window.removeEventListener('resize', this._r); document.removeEventListener('pointerdown', this._o, true); clearTimeout(this._nt); },
    methods: {
      box() { const r = this.$refs.root.getBoundingClientRect(); return [r.width, r.height]; },
      /* 14L1 (rozh. 46): pri automatickom otvorení okno raz naznačí, že sa dá posúvať (transform tam a späť, CSS .sn-nudge; pri reduced-motion bez pohybu) */
      play() { const r = this.$refs.root; if (!r) return; clearTimeout(this._nt); this.nudging = true; r.classList.remove('sn-nudge'); void r.offsetWidth; r.classList.add('sn-nudge'); this._nt = setTimeout(() => { this.nudging = false; r.classList.remove('sn-nudge'); }, 2100); /* 14M (C): aj pri reduced-motion (bez pohybu) ostane zvýraznená hlavička ~2 s */ },
      /* 14j2 (C 4): plávajúce okno nikdy nezakrýva pätu editora (Zavrieť, Uložiť): spodok okna je najviac 8 px nad pätou, obsah okna sa pri nedostatku miesta posúva vo vnútri */
      lim() { const f = [...document.querySelectorAll('.wz-foot')].find((e) => e.offsetWidth); return Math.min(innerHeight, f ? f.getBoundingClientRect().top : innerHeight) - 8; },
      put(x, y, user) { const r = this.$refs.root; const bw = r.getBoundingClientRect().width; const lim = this.lim(); y = Math.round(Math.max(0, Math.min(y, lim - 160))); r.style.maxHeight = ''; let bh = r.getBoundingClientRect().height; if (y + bh > lim) { r.style.maxHeight = Math.max(160, lim - y) + 'px'; bh = r.getBoundingClientRect().height; } /* výšku obmedzí len okno, ktoré by siahalo na pätu (CSS strop 66 vh ostáva) */ this.$emit('move', { x: Math.round(Math.max(0, Math.min(x, innerWidth - bw))), y: Math.round(Math.max(0, Math.min(y, lim - bh))), user: !!user }); },
      clamp() { if (this.$refs.root) this.put(this.x, this.y); },
      drag(ev) {
        if (ev.button || ev.target.closest('button')) return; ev.preventDefault(); this.$emit('front'); const sx = ev.clientX, sy = ev.clientY, x0 = this.x, y0 = this.y;
        const mv = (e) => this.put(x0 + e.clientX - sx, y0 + e.clientY - sy, true);
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      },
      key(e) { const d = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key]; if (d) { e.preventDefault(); this.put(this.x + d[0], this.y + d[1], true); } }
    },
    template: '<section ref="root" class="sn-win" :data-w="k" role="dialog" :aria-label="title" :style="{ left: x + \'px\', top: y + \'px\', width: w + \'px\', zIndex: 4 + z }" @pointerdown="$emit(\'front\')" @keydown.esc.stop="$emit(\'close\')"><header class="sn-wh" :class="{nudge:nudging}" tabindex="0" title="Potiahnutím presuniete okno" :aria-label="title + \' – okno, presuňte ťahaním alebo šípkami\'" @pointerdown="drag" @keydown="key"><ic n="grip" :s="18" class="sn-grip"></ic><ic :n="icon" :s="18"></ic><b class="grow ell">{{ title }}</b><span class="sn-nudge-l" v-if="nudging" aria-hidden="true">Okno môžete posunúť</span><button class="icon-btn sq sm" type="button" :aria-label="\'Zavrieť okno \' + title" @click="$emit(\'close\')"><ic n="x" :s="16"></ic></button></header><div class="sn-wb"><slot></slot></div></section>'
  };

  /* náhľad displeja so zvýraznenými sekciami (prázdne farebne s čitateľným popisom) */
  window.COMPS.SnPrev = {
    props: { m: Object, dims: Array, view: Object, lab: Function, blank: Function, plain: Boolean },
    methods: {
      cls(z) { return z.role === 'hl' ? 'hl' : z.role === 'pat' ? 'pat' : 'c' + (((+String(z.id).replace(/\D/g, '') || 1) - 1) % 5); },
      st(z) { const q = G.inner(z); return { left: q.x + '%', top: q.y + '%', width: q.w + '%', height: q.h + '%' }; }
    },
    template: '<div class="sn-prev" :style="{aspectRatio:dims[0]+\' / \'+dims[1],\'--r\':dims[0]/dims[1]}"><disp :slide="view" :size="m.size"></disp><template v-if="!plain"><div v-for="z in m.zs" :key="z.id" class="sn-z ro" :class="[cls(z),blank(z)?\'empty\':\'fill\']" :style="st(z)" :title="lab(z)"><span class="sn-zt" v-if="blank(z)">{{ lab(z) }}</span></div></template></div>'
  };

  A.snStart = (arg, emb) => {
    const ex = arg && arg !== 'new' ? S.slides[+arg - 1] : null;
    const pre = !ex && !emb && S.ctx.newSlidePat && S.patterns[S.ctx.newSlidePat - 1] ? S.patterns[S.ctx.newSlidePat - 1] : null; if (!ex && !emb) S.ctx.newSlidePat = 0;
    const pa = !ex && !emb && A.isPartner() ? (A.partInfo().areas[0] || null) : null; /* 14Q7: partner tvorí snímku pre displej svojej plochy */
    const last = emb ? { size: emb.size, sizes: emb.sizes, orient: emb.orient } : pa && pa.size ? { size: pa.size, orient: (D.SIZES[pa.size] || {}).w > (D.SIZES[pa.size] || {}).h ? 'h' : 'v' } : S.ctx.snLast || { size: '31″', orient: 'v' };
    /* 14g3 (A04): nová snímka v samostatnom editore má predvolený vzor 1×1 (najpoužívanejší), „Vytvoriť snímku“ funguje hneď */
    const pat = ex ? S.patterns[ex.patternId - 1] : pre || (!emb && S.patterns[0] && !S.patterns[0].del ? S.patterns[0] : null);
    const touch = ex ? !!(ex.touch || /full/.test(ex.ctrl || '')) : emb ? !!emb.touch : !!(pat && pat.touch);
    const dhw = A.devCaps(emb || ex || {}).hwN; /* 14P2: predvolený počet HW tlačidiel podľa zariadenia (viditeľnosť riadi hwOn, uložené hw snímky sa nemení, kým používateľ tlačidlo neupraví) */
    const hw = ex ? /hw/.test(ex.ctrl || '') || !!ex.hw : false;
    /* 14P2 (rozh. 75): v playliste sa snímka kreslí v orientácii playlistu (náhľady v editore playlistu), editor snímky ju preberie */
    const ori0 = emb && ex && D.ORIG.includes(ex.size) && !emb.span ? emb.orient || 'v' : ex ? ex.orient || 'v' : (pre && pre.orient) || last.orient;
    const m = {
      rid: String(arg || 'new'), id: ex ? ex.id : 0, isNew: !ex, step: ex ? 2 : 0, max: ex ? 4 : 0,
      name: ex ? ex.name : 'Nová snímka', patId: pat ? pat.id : 0, size: ex ? ex.size : (pre && pre.size) || last.size, sizes: A.szs(ex || pre || last).slice(), orient: ori0, span: (emb && emb.span) || (ex && ex.span) || null, spanBad: '', /* 14O1: spojené plátno (v playliste plátno playlistu) */
      touch, hw, hwN: ex && ex.hwBtns ? ex.hwBtns.length : dhw || 5, hwB: ex && ex.hwBtns ? A.clone(ex.hwBtns) : HWL.map((l) => ({ l, a: l === 'Hlasom' ? 'pat' : 'none', s: 0, snd: '' })),
      sec: ex ? A.clone(ex.sections || {}) : {}, hots: ex && ex.hots ? A.clone(ex.hots) : [], apex: A.apexOf(ex), apexT: !!(ex && ex.apex), /* 14Q4: APEX povely snímky */ hot: '', draw: false, redraw: '', /* 14Q1: voľné dotykové plochy */ zs: [], sel: '', pickType: false, ex,
      path: 'pat', dispOpen: false, dispSet: !!emb, base: { size: ex ? ex.size : (pre && pre.size) || last.size, sizes: A.szs(ex || pre || last).slice(), orient: ori0, touch, hw, hwN: ex && ex.hwBtns ? ex.hwBtns.length : dhw || 5 }, dev: (ex && ex.dev) || '', devDisp: (ex && ex.devDisp) || 0, /* 14P2: vlastné zariadenie snímky; v playliste platí zariadenie playlistu cez A.devCaps(S.pl) – snímka ho nepreberá */ skipDisp: false, dirty: false, touched: false, busy: false, err: false, errTo: undefined, auto: false, done: null, vz: false, vzm: null, ctrlSet: !!emb, repl: false, dz: false, upErr: '', hist: [], fut: [], hk: '', ht: 0, hwPend: false, hwSel: -1, nmPrev: ex ? ex.name : 'Nová snímka', nmErr: false,
      pq: '', pk: 'all', gq: '', gt: 'all', wq: '', wall: false, pick: [], newOn: false, newName: '', pend: [],
      win: { sek: { open: false, x: null, y: null, z: 1 }, gal: { open: false, x: null, y: null, z: 2, nudge: 0 }, disp: { open: false, x: null, y: null, z: 3 }, hw: { open: false, x: null, y: null, z: 4 }, lay: { open: false, x: null, y: null, z: 5 } },
      lay: !!(emb && emb.fresh), rz: '', tpend: ''
    };
    Object.values(m.sec).forEach((x) => { D.migSec(x); if (x && x.extra) x.extra.forEach(D.migSec); }); /* 14N3: uložené props podľa Vieweru (detail 4 → 1 …) */
    S.sn = m; A.snZones();
    if (!ex) { m.zs.forEach((z) => { m.sec[z.id] = null; }); A.snAuto(); }
  };
  /* stav vloženého editora pre hostiteľa (editor playlistu): počet prázdnych sekcií, krok, zmeny */
  /* počet sekcií: pätička je automatická, počíta sa zvlášť ("2 sekcie + pätička") a nepočíta sa do „Ešte ostáva nastaviť“ */
  A.secTxt = (zones) => { const b = zones.filter((z) => z.role !== 'pat').length; return A.n(b, 'sekcia') + (zones.some((z) => z.role === 'pat') ? ' + pätička' : ''); };
  A.snAuto = () => { const m = S.sn; if (m) m.zs.forEach((z) => { if (z.role === 'pat' && !m.sec[z.id]) m.sec[z.id] = D.mkSection('footer', { items: ['Domov', 'Plán cesty', 'Mapa', 'SK / EN'], icons: ['home', 'route', 'map', 'globe'] }); }); };
  A.snInfo = () => { const m = S.sn; if (!m) return null; const P = (S.pl && S.pl.mode === 'snimka' ? A.plPart(S.pl) : null) || A.slPart(m.id) /* 14S1, 14S4 (rozh. 123): zamknutá sekcia partnera podľa snímky – aj v editore z iného playlistu */, res = P ? A.partChk(m.zs, m.sec, P).res : ''; /* 14Q6: vyhradená sekcia plochy partnera sa nepočíta */ const e = m.zs.filter((z) => { const x = m.sec[z.id]; return z.role !== 'pat' && z.id !== res && (!x || ((x.type === 'image' || x.type === 'video') && !!x.props.noimg && !x.props.mid)); }).length; return { step: m.step, isNew: m.isNew, dirty: !!m.dirty, patId: m.patId, empties: e, name: m.name, id: m.id }; };
  A.snZones = () => { const m = S.sn; const p = S.patterns[m.patId - 1]; m.zs = p ? G.clone(p.zones) : []; m.zs.forEach((z) => { if (m.sec[z.id] === undefined) m.sec[z.id] = null; }); };

  /* ==== 14O2 (rozh. 69) ==== typy/dizajny len na šírku, Galéria podľa typu sekcie, ikony a klikateľné dlaždice Info menu.
   * Len na šírku: Vozidlová trasa (palubný LCD, náhľady InfoDesigner2 424 × 242 a 850 × 242) a odchody Stanica cez deň/noc (StationTS, náhľady 1116 × 624 a 1597 × 897);
   * Viewer orientáciu v kóde nestráži, zdroj = pomer náhľadov InfoDesigner2 a určenie zariadenia (research_viewer_sections.md, kap. 1 a 7). */
  let ICS0 = null; const ICS = () => ICS0 || (ICS0 = Object.fromEntries(TICONS.map((o) => [o[0], PV.icoSvg(o[0])])));
  const WIDE_T = { vroute: 'Vozidlová trasa je len pre snímku na šírku (palubný displej vozidla).' };
  const IMP = `<teleport to="body"><div class="sn-imp" v-if="imp" ref="imp" role="dialog" :aria-label="'Dlaždica '+imp.name" :style="{left:imp.x+'px',top:imp.y+'px'}">
    <div class="sn-imh"><b class="ell">Dlaždica „{{ imp.name }}“</b><button type="button" class="icon-btn sq sm" aria-label="Zavrieť" @click="imClose(true)"><ic n="x" :s="16"></ic></button></div>
    <template v-if="impT.length"><p class="sm muted">{{ impT.length===1?'Dotyk na dlaždicu otvorí snímku:':'Dotyk na dlaždicu otvorí snímky:' }}</p>
      <ul class="sn-iml"><li v-for="t in impT" :key="t.id" :data-imt="t.id"><span class="sn-imth" aria-hidden="true"><disp v-if="t.s" :slide="t.s" :size="t.s.size"></disp></span><div class="grow"><b :title="t.name">{{ t.name }}</b><small class="muted" v-if="t.why">{{ t.why }}</small><button type="button" class="btn btn-sm btn-white sn-imgo" v-if="t.go" :aria-label="'Prejsť na snímku '+t.name" @click="imGo(t.id)"><ic n="arr" :s="16"></ic>Prejsť na snímku</button></div></li></ul></template>
    <template v-else><p class="sn-im0">Dlaždica zatiaľ nikam nevedie.</p><button type="button" class="btn btn-sm btn-white sn-imset" @click="imSet"><ic n="link" :s="16"></ic>Nastaviť odkaz</button></template>
    <p class="err" role="alert" v-if="imp.err"><ic n="alert" :s="14"></ic>{{ imp.err }}</p>
  </div></teleport>`;
  const O2X = {
    data() { return { imp: null }; },
    computed: {
      port() { const d = this.m ? this.fullDims : [1, 1]; return d[1] > d[0]; }, /* snímka na výšku podľa rozmerov (29″ a 65″ sú pevne na šírku) */
      lsoCur() { const c = this.cur; if (!this.port || !this.wideOnly(c)) return ''; return (c.type === 'vroute' ? 'Vozidlová trasa' : 'Dizajn „' + (+c.props.design === 3 ? 'Stanica cez deň' : 'Stanica cez noc') + '“') + ' je len pre snímku na šírku. Na snímke na výšku sa na displeji nezobrazí správne – zmeňte ' + (c.type === 'vroute' ? 'obsah sekcie' : 'dizajn') + ' alebo orientáciu snímky. Nastavenia ostávajú uložené.'; },
      curMt() { const m = this.m; if (!m || !m.sel) return ''; const c = m.sec[m.sel]; return c && c.type === 'video' ? 'vid' : c && c.type === 'image' ? 'img' : 'all'; },
      ics() { return ICS(); },
      impT() { S.v; const p = this.imp; if (!p) return []; const pl = this.embed && this.embed.plSlides; return p.links.map((id) => { const s = S.slides[id - 1]; const ok = !!s && !s.del; const inPl = !pl || pl.includes(id); return { id, s: ok ? s : null, name: ok ? s.name : 'Zmazaná snímka', go: ok && inPl && id !== this.m.id, why: !ok ? 'Snímka už neexistuje' : id === this.m.id ? 'Táto snímka' : !inPl ? 'Snímka nie je v tomto playliste' : '' }; }); }
    },
    watch: { curMt() { this.galFor(); } },
    mounted() { this.galFor(); this._imc = (e) => this.imHit(e); document.addEventListener('click', this._imc); },
    unmounted() { document.removeEventListener('click', this._imc); this.imClose(false); },
    methods: {
      wideOnly(s) { return !!s && (!!WIDE_T[s.type] || (s.type === 'departures' && +s.props.design >= 3)); },
      lsoZ(z) { return this.port && this.wideOnly(this.m.sec[z.id]); },
      /* 14P2 (rozh. 78): jedna funkcia zámku typu obsahu – dôvod podľa zariadenia (A.devCaps) alebo orientácie (14O2, 'port') */
      tyWhy(t) { const k = this.caps, id = t.id;
        if (k.ep && id === 'video') return 'E-papier nezobrazuje video – vyberte obrázok.';
        if (!k.lcd && (id === 'header' || id === 'footer')) return 'Hlavička a pätička sú len pre LCD displej.';
        /* 14Q4: povolené typy určuje displej (A.devCaps().only) – LED zastávková / vozidlová, displeje označníka */
        if (k.only && !k.only.includes(id === 'transit' ? 'departures' : id)) return id === 'ledroute' ? 'Linka a smer je len pre LED tabuľu vo vozidle.' : (k.led ? 'LED tabuľa zobrazí len: ' : 'Tento displej zobrazí len: ') + A.ledTypesTxt(k) + '.';
        if (!k.touch && id === 'infomenu') return 'Info menu je dotykový obsah – len pre dotykový displej.';
        if (k.veh === false && id === 'vroute') return 'Vozidlová trasa je len pre zariadenie vo vozidle.';
        return this.port && WIDE_T[id] ? 'port' : ''; },
      tyLock(t) { return !!this.tyWhy(t); },
      tyLab(t) { const w = this.tyWhy(t); return w === 'port' ? 'Len pre snímku na šírku' : /^E-papier/.test(w) ? 'Nie pre e-papier' : /^LED/.test(w) ? 'Nie pre LED tabuľu' : /^Tento/.test(w) ? 'Nie pre tento displej' : /dotyk/.test(w) ? 'Len dotykový displej' : /vozidl/.test(w) ? 'Len vo vozidle' : 'Len LCD displej'; },
      olk(f, v) { return !!(f.wide && this.port && f.wide.includes(v)); },
      wideTxt(f) { return f.o.filter((o) => f.wide.includes(o[0])).map((o) => o[1]).join(' a ') + ' ' + (f.wide.length > 1 ? 'sú' : 'je') + ' len pre snímku na šírku.'; },
      tic(i) { return (this.pv('ticons') || [])[i] || 'infoMenu/svg/oznam'; },
      /* Galéria: filter podľa typu vybranej sekcie (Obrázky / Videá / Všetko); ručná voľba platí, kým sa typ nezmení */
      galFor() { const m = this.m, t = this.curMt; if (m && t && m.gtFor !== t) { m.gt = t; m.gtFor = t; } },
      /* klik na dlaždicu Info menu na plátne (sekcia sa vyberie ako doteraz): bublina s cieľovými snímkami */
      imHit(e) {
        const m = this.m; const el = this.$el; if (!m || m.step !== 2 || m.vz || !el || !el.contains || !el.contains(e.target)) return; const z = e.target.closest && e.target.closest('.sn-z'); if (!z || !e.clientX) return;
        const zid = z.getAttribute('data-z'); const t = [...el.querySelectorAll('.sn-cv .disp .dz[data-z="' + zid + '"] .im-t[data-tile]')].find((x) => { const r = x.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
        if (!t) { this.imClose(false); return; }
        const r = t.getBoundingClientRect(); const W = 300; const x = r.right + 8 + W <= innerWidth - 8 ? r.right + 8 : Math.max(8, r.left - 8 - W);
        this.imClose(false); this.imp = { zid, tile: +t.getAttribute('data-tile'), name: (t.textContent || '').trim(), links: (t.getAttribute('data-lk') || '').split(',').filter(Boolean).map(Number), x: Math.round(x), y: Math.round(Math.max(8, r.top)), ret: z };
        this._imk = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); ev.preventDefault(); this.imClose(true); } }; window.addEventListener('keydown', this._imk, true);
        this._imd = (ev) => { if (isOut(ev, this.$refs.imp, null, '.sn-win')) { outFocus(z); this.imClose(false); } }; document.addEventListener('pointerdown', this._imd, true); /* 14R1 (rozh. 104): klik do plávajúceho okna nie je „mimo“ (lišta, oznamy a ostatné áno – môžu zmeniť obsah dlaždice), fokus sa nestratí do body */
        this.$nextTick(() => { const b = this.$refs.imp; if (!b) return; const h = b.offsetHeight; if (this.imp.y + h > innerHeight - 8) this.imp.y = Math.max(8, innerHeight - 8 - h); const f = b.querySelector('.sn-imgo, .sn-imset, .icon-btn'); f && f.focus(); });
      },
      imClose(ret) { if (this._imk) window.removeEventListener('keydown', this._imk, true); if (this._imd) document.removeEventListener('pointerdown', this._imd, true); this._imk = this._imd = null; const p = this.imp; this.imp = null; if (ret && p && p.ret && p.ret.isConnected) p.ret.focus(); },
      /* Prejsť na snímku: v playliste prepne vložený editor (úpravy ostanú v relácii playlistu), v samostatnom editore otvorí cieľovú snímku (stráž neuložených zmien) */
      imGo(id) {
        if (!this.embed) { this.imClose(false); A.go('snimka-' + id); return; }
        let h = this.$parent; while (h && !h.openTarget) h = h.$parent; if (!h || !h.m) return; if (h.curBlock) { this.imp.err = 'Snímku nemožno prepnúť: ' + h.curBlock; return; } /* editor playlistu blokuje prepnutie pri chybe trvania/platnosti */
        const i = h.m.items.findIndex((x) => x.slide === id); this.imClose(false); if (i >= 0) h.openTarget(i);
      },
      imSet() { const p = this.imp; this.imClose(false); if (!p) return; if (this.m.sel !== p.zid) this.selectZ(p.zid); this.$nextTick(() => { this.lkOpen = p.tile; this.$nextTick(() => { const b = document.getElementById('sn-lk-' + p.tile); if (b) { b.scrollIntoView({ block: 'center' }); const q = b.querySelector('input'); q && q.focus(); } }); }); }
    }
  };
  const ACTS = (pre, t, none) => `<div class="q1-acts" role="radiogroup" aria-labelledby="${pre}-act-h">${none ? `<label class="check"><input type="radio" name="${pre}-act" id="${pre}-act-none" value="" :checked="!${t}" @change="tSet('${pre}','act','')"><i class="rad"></i><span><b>Bez akcie</b></span></label>` : ''}
      <label class="check" v-for="o in A.TACT" :key="o[0]" :class="{off:actLock(o[0])}"><input type="radio" name="${pre}-act" :id="'${pre}-act-'+o[0]" :value="o[0]" :checked="!!${t}&&${t}.act===o[0]" :disabled="actLock(o[0])" :aria-describedby="actLock(o[0])?'${pre}-spk':null" @change="tSet('${pre}','act',o[0])"><i class="rad"></i><span><b>{{ o[1] }}</b></span></label></div>
    <p class="hint sn-lock" id="${pre}-spk" v-if="!caps.spk"><ic n="lock" :s="14"></ic>Prečítať hlasom a Prehrať zvuk potrebujú reproduktor{{ caps.name?' – zariadenie „'+caps.name+'“ ho nemá':'' }}.</p>
    <template v-if="${t}">
      <div class="field" v-if="${t}.act==='sub'"><label for="${pre}-tgt">Ktorú snímku zobraziť</label><select class="inp sel sm" id="${pre}-tgt" :value="${t}.target||''" @change="tSet('${pre}','target',+$event.target.value||0)"><option value="">Vyberte snímku</option><optgroup v-if="tgt.subs.length" label="Podsnímky tejto snímky"><option v-for="s in tgt.subs" :key="s.id" :value="s.id">↳ {{ s.no }} {{ s.name }}</option></optgroup><optgroup v-if="tgt.mains.length" :label="embed?'Snímky playlistu':'Dotykové snímky'"><option v-for="s in tgt.mains" :key="s.id" :value="s.id">{{ s.no?s.no+'. ':'' }}{{ s.name }}</option></optgroup><option v-if="tgtGone(${t})" :value="${t}.target">{{ tgtGone(${t}) }}</option></select>
        <div class="row g8 wrap q1-tga"><button type="button" class="btn btn-sm btn-white" id="${pre}-newsub" :disabled="!embed" :aria-describedby="embed?null:'${pre}-nosub'" @click="newSub('${pre}')"><ic n="plus" :s="16"></ic>Pridať novú podsnímku</button><button type="button" class="btn btn-sm btn-white" id="${pre}-edsub" v-if="embed&&tgtIdx(${t})>=0" @click="subGo(tgtIdx(${t}))">{{ tgtIsSub(${t})?'Upraviť obsah podsnímky':'Prejsť na snímku' }}<ic n="arr" :s="16"></ic></button></div>
        <p class="hint" v-if="!embed" id="${pre}-nosub">Podsnímky sa pridávajú v editore playlistu – patria snímke v konkrétnom playliste.</p></div>
      <div class="field" v-if="${t}.act==='web'"><label for="${pre}-url">Adresa webu</label><input class="inp sm" :class="{'is-err':!!A.webErr(${t}.url)}" id="${pre}-url" type="url" inputmode="url" placeholder="https://" maxlength="200" :value="${t}.url||''" :aria-invalid="A.webErr(${t}.url)?'true':null" :aria-describedby="A.webErr(${t}.url)?'${pre}-urle':null" @input="tSet('${pre}','url',$event.target.value)"><p class="err" id="${pre}-urle" role="alert" v-if="A.webErr(${t}.url)"><ic n="alert" :s="14"></ic>{{ A.webErr(${t}.url) }}</p></div>
      <div class="field" v-if="${t}.act==='say'"><label for="${pre}-say">Text, ktorý displej prečíta</label><textarea class="inp sm q1-ta" id="${pre}-say" rows="3" maxlength="300" :value="${t}.say||''" @input="tSet('${pre}','say',$event.target.value)"></textarea></div>
      <div class="field" v-if="${t}.act==='snd'"><label for="${pre}-snd">Zvuk</label><select class="inp sel sm" id="${pre}-snd" :value="${t}.snd?(${t}.sndSrc||'gal')+':'+${t}.snd:''" @change="sndSet('${pre}',$event.target.value)"><option value="">Vyberte zvuk</option><option v-for="z in snds" :key="z.src+z.id" :value="z.src+':'+z.id">{{ z.name }}</option><option v-if="sndKept(${t})" :value="(${t}.sndSrc||'gal')+':'+${t}.snd">{{ sndKept(${t}) }}</option></select><p class="hint">{{ sndHint }}</p></div>
      <p class="note warn" id="${pre}-miss" role="status" v-if="A.tMiss(${t})"><ic n="alert" :s="16"></ic><span>${pre === 'q1h' ? 'Dotyková plocha' : 'Dotyk sekcie'} {{ A.tMiss(${t}) }}.</span></p>
    </template>`;
  const HOTLAYER = `<template v-if="touchOn"><div v-for="h in m.hots" :key="h.id" class="q1-hot" :class="{sel:m.hot===h.id}" :style="A.hotStyle(h)" :data-hot="h.id" role="button" tabindex="0" :aria-pressed="String(m.hot===h.id)" :aria-label="'Dotyková plocha '+h.name+', '+hotActTxt(h)+'. Šípky posúvajú, Alt a šípky menia veľkosť, Delete odstráni.'" :title="h.name+' → '+hotActTxt(h)" @pointerdown.stop="hotDown($event,h)" @click.stop @focus="hotSel(h.id)" @keydown="hotKey($event,h)"><span class="q1-hn">{{ h.name }}</span><i class="q1-hr" v-if="m.hot===h.id" aria-hidden="true" @pointerdown.stop.prevent="hotDown($event,h,true)"></i></div>
            <div class="q1-draw" id="q1-draw" v-if="m.draw" @pointerdown.stop.prevent="drawDown"><span class="q1-dh" v-if="!drawR">Ťahaním nakreslite dotykovú plochu · Esc zruší</span><span class="q1-dr" v-if="drawR" :style="A.hotStyle(drawR)"></span></div></template>`;
  /* zoznam plôch a podsnímok je pod panelom sekcie / plochy (pri prehľade sekcií hneď pod ich zoznamom) – výber typu obsahu sekcie tak ostáva bez posúvania */
  const TOUCHBLK = `<section class="pw-blk q1-tb" id="q1-tb" v-if="touchOn&&!m.lay&&!m.vz&&!tyPick" aria-labelledby="q1-tb-h"><h2 class="pw-bh" id="q1-tb-h">Dotykové plochy na snímke<span class="pw-bs">{{ m.hots.length }}</span></h2>
          <ul class="q1-hl" v-if="m.hots.length" aria-labelledby="q1-tb-h"><li v-for="h in m.hots" :key="h.id"><button type="button" class="q1-li" :class="{sel:m.hot===h.id}" :data-hl="h.id" :aria-current="m.hot===h.id?'true':null" @click="hotSel(h.id,true)"><ic n="bolt" :s="16"></ic><span class="ell">{{ h.name }}</span><small class="ell" :class="{'o-t':!!A.tMiss(h)}">{{ hotActTxt(h) }}</small></button></li></ul>
          <p class="sm muted" v-else id="q1-tb-0">Plocha je miesto na snímke, ktorého sa návštevník dotkne: otvorí podsnímku alebo web, prečíta text či prehrá zvuk.</p>
          <div class="row g8 wrap q1-tba"><button type="button" class="btn btn-sm btn-white" id="q1-draw-p" :aria-pressed="String(m.draw)" @click="m.draw?drawCancel():drawStart()"><ic :n="m.draw?'x':'edit'" :s="16"></ic>{{ m.draw?'Zrušiť kreslenie':'Nakresliť dotykovú plochu' }}</button><button type="button" class="btn btn-sm btn-white" id="q1-add" title="Pridá plochu do stredu snímky (bez kreslenia myšou)" @click="hotAdd"><ic n="plus" :s="16"></ic>Pridať plochu</button></div>
          <template v-if="embed&&embed.subs&&embed.subs.length"><h3 class="pw-gh" id="q1-subs-h">Podsnímky<span class="pw-bs">{{ embed.subs.length }}</span></h3><ul class="q1-hl q1-sl" aria-labelledby="q1-subs-h"><li v-for="s in embed.subs" :key="s.i"><button type="button" class="q1-li" :data-si="s.i" :title="'Upraviť podsnímku '+s.name" @click="subGo(s.i)"><b class="q1-sn">↳ {{ s.no }}</b><span class="ell">{{ s.name }}</span><small class="ell">{{ s.txt }}</small></button></li></ul></template>
        </section>
        <p class="hint sn-lock q1-lock" id="q1-lock" v-else-if="!touchOn&&m.hots.length&&!m.lay&&!m.vz"><ic n="lock" :s="14"></ic><span>Snímka má {{ plo(m.hots.length) }}. {{ touchWhy }} Plochy ostávajú uložené.</span></p>`;
  const HOTP = `<template v-else-if="curHot">
          <section class="pw-blk q1-hp" id="q1-hp" aria-labelledby="q1-hp-h"><div class="pw-bhr"><h2 class="pw-bh" id="q1-hp-h">{{ curHot.name||'Dotyková plocha' }}<span class="pw-bs">{{ hotPx[0] }} × {{ hotPx[1] }} px</span></h2><button type="button" class="btn btn-sm btn-white" id="q1-hp-x" title="Späť na sekcie snímky (Esc)" @click="m.hot=''"><ic n="chl" :s="16"></ic>Sekcie</button></div>
            <div class="field"><label for="q1-name">Názov plochy</label><input class="inp sm" id="q1-name" maxlength="40" :value="curHot.name" @input="tSet('q1h','name',$event.target.value)"><p class="hint">Pre vašu orientáciu. Použije sa aj ako názov novej podsnímky.</p></div>
            <div class="pw-grp"><h3 class="pw-gh" id="q1h-act-h">Čo sa stane po dotyku</h3>${ACTS('q1h', 'curHot', false)}</div>
            <div class="pw-grp"><h3 class="pw-gh" id="q1-look-h">Vzhľad na obrazovke</h3>
              <div class="seg2 q1-look" role="radiogroup" aria-labelledby="q1-look-h"><button v-for="o in LOOKS" :key="o[0]" type="button" role="radio" :id="'q1-look-'+o[0]" :class="{on:(curHot.look||'text')===o[0]}" :aria-checked="String((curHot.look||'text')===o[0])" @click="tSet('q1h','look',o[0])">{{ o[1] }}</button></div>
              <div class="field" v-if="curHot.look!=='img'"><label for="q1-text">Text tlačidla</label><input class="inp sm" id="q1-text" maxlength="40" :value="curHot.text" :placeholder="curHot.look==='icon'?'Bez textu':curHot.name" @input="tSet('q1h','text',$event.target.value)"></div>
              <div class="field" v-if="curHot.look==='icon'"><span class="sm muted" id="q1-ico-l">Ikona</span><div class="sn-icg" role="radiogroup" aria-labelledby="q1-ico-l"><button v-for="k in A.HICO" :key="k" type="button" role="radio" class="sn-icb" :class="{on:curHot.icon===k}" :aria-checked="String(curHot.icon===k)" :aria-label="icoName(k)" :title="icoName(k)" :data-ic="k" @click="tSet('q1h','icon',k)"><span aria-hidden="true" v-html="hico[k]"></span></button></div></div>
              <div class="field" v-if="curHot.look==='img'"><label for="q1-img">Obrázok z Galérie</label><select class="inp sel sm" id="q1-img" :value="curHot.img||''" @change="tSet('q1h','img',$event.target.value)"><option value="">Vyberte obrázok</option><option v-for="x in imgs" :key="x.id" :value="x.id">{{ x.name }}</option></select><button type="button" class="btn btn-sm btn-white q1-gal" id="q1-img-gal" @click="win('gal',true)"><ic n="image" :s="16"></ic>Otvoriť Galériu</button><p class="hint">Obrázok vložíte aj kliknutím naň v Galérii.</p></div>
              <div class="field" v-if="curHot.look!=='img'"><span class="sm muted" id="q1-col-l">Farba tlačidla</span><div class="q1-cols" role="radiogroup" aria-labelledby="q1-col-l"><button v-for="c in A.HCOL" :key="c[0]" type="button" role="radio" class="q1-col" :class="{on:(curHot.color||'teal')===c[0]}" :aria-checked="String((curHot.color||'teal')===c[0])" :aria-label="c[1]" :title="c[1]" :data-c="c[0]" :style="{background:c[2],color:c[3]}" @click="tSet('q1h','color',c[0])">Aa</button></div></div></div>
            <div class="pw-grp"><h3 class="pw-gh" id="q1-geo-h">Poloha a veľkosť</h3>
              <div class="q1-geo" role="group" aria-labelledby="q1-geo-h"><label v-for="g in GEO" :key="g[0]" class="q1-gf"><span class="pw-pm">{{ g[1] }}</span><input class="inp sm" type="number" min="0" max="100" :id="'q1-g-'+g[0]" :value="curHot[g[0]]" :aria-label="g[1]+' v percentách'" @change="hotNum(g[0],$event.target.value)"><span class="pw-pm" aria-hidden="true">%</span></label></div>
              <p class="note warn" id="q1-small" role="status" v-if="hotSmall"><ic n="alert" :s="16"></ic><span>Plocha má {{ hotPx[0] }} × {{ hotPx[1] }} px. Pre prst má mať aspoň 44 × 44 px.</span></p>
              <p class="hint" id="q1-keys">Šípky na klávesnici posúvajú vybranú plochu o 1 % (so Shift o 5 %), Alt a šípky menia jej veľkosť, Delete ju odstráni.</p>
              <div class="row g8 wrap"><button type="button" class="btn btn-sm btn-white" id="q1-redraw" @click="drawStart(curHot.id)"><ic n="edit" :s="16"></ic>Nakresliť znova</button><button type="button" class="btn btn-sm btn-white" id="q1-del" @click="hotDel(curHot.id)"><ic n="trash" :s="16"></ic>Odstrániť</button></div></div>
          </section></template>`;
  const SECT = `<div class="pw-grp q1-st" id="q1-st" v-if="cur&&touchOn&&!m.pickType&&!tPend&&cur.type!=='header'&&cur.type!=='footer'"><h3 class="pw-gh" id="q1s-act-h">Čo sa stane po dotyku sekcie</h3>${ACTS('q1s', 'secT', true)}</div>`;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)); const HMIN = 2; /* najmenšia plocha v % plátna */
  let HIC0 = null;
  /* ==== 14Q1 (rozh. 81, 92, 93): voľné dotykové plochy (kreslenie, posun, veľkosť, klávesnica), akcia po dotyku plochy a sekcie, podsnímky ==== */
  const Q1X = {
    data() { return { drawR: null, LOOKS: [['text', 'Text'], ['icon', 'Ikona'], ['img', 'Obrázok']], GEO: [['x', 'Zľava'], ['y', 'Zhora'], ['w', 'Šírka'], ['h', 'Výška']] }; },
    computed: {
      /* jediná podmienka pre dotyk (aj budúce oprávnenie): v playliste jeho typ a zariadenie, v samostatnom editore dotyková snímka */
      touchOn() { const m = this.m; return !!m && A.can('touch') && (this.embed && S.pl ? this.caps.touch : !!m.touch && this.caps.touch); },
      touchWhy() { const k = this.caps; return k.known && !k.touch ? 'Zariadenie „' + k.name + '“ nemá dotykový displej.' : this.embed ? 'Dotykové plochy sú len v dotykovom playliste. Typ playlistu zmeníte v prehľade snímok ikonou Typ a displej.' : 'Dotykové plochy sú len na dotykovej snímke. Ovládanie zmeníte ikonou Zmena displeja.'; },
      tyPick() { const m = this.m; return !!this.sel1 && !this.curHot && (!this.cur || m.pickType) && !this.tPend; }, /* panel ukazuje výber typu obsahu sekcie – zoznam plôch sa vtedy neukáže, výber ostáva bez posúvania (test E04) */
      /* text tlačidla pod plátnom podľa šírky plochy plátna (riadok sa nezalamuje, plátno sa kvôli nemu nezmenšuje) */
      drawLab() { const w = this.cvW, d = this.m.draw; return w >= 440 ? (d ? 'Zrušiť kreslenie' : 'Nakresliť dotykovú plochu') : w >= 340 ? (d ? 'Zrušiť kreslenie' : 'Nakresliť plochu') : d ? 'Zrušiť' : 'Plocha'; },
      curHot() { const m = this.m; return m && m.hot && this.touchOn ? m.hots.find((h) => h.id === m.hot) || null : null; },
      hotPx() { const h = this.curHot; return h ? [Math.round(h.w * this.dims[0] / 100), Math.round(h.h * this.dims[1] / 100)] : [0, 0]; },
      hotSmall() { return !!this.curHot && (this.hotPx[0] < 44 || this.hotPx[1] < 44); },
      secT() { return A.secTouch(this.cur); },
      hico() { return HIC0 || (HIC0 = Object.fromEntries(A.HICO.map((k) => [k, PV.icoSvg(k)]))); },
      imgs() { S.v; return S.media.items.filter((x) => x.t === 'img'); },
      snds() { S.v; return A.isPartner() ? [] : A.sndOpts(); },
      secLock() { const c = this.cur; return !!(c && c.type && !A.secOk(c.type)); }, /* 14Q7: sekciu typu, ktorý rola neupravuje, len vidno */ /* 14Q7: partner nemá Zvuky */
      sndHint() { return (S.snd.sounds || []).length ? 'Zvuky z knižnice zvukov.' : 'Zvukové súbory z Galérie.'; },
      /* ciele dotyku: podsnímky tejto snímky a snímky playlistu (v samostatnom editore dotykové snímky z knižnice) */
      tgt() { const e = this.embed, m = this.m; const seen = new Set([m.id]); const uq = (a) => a.filter((x) => !seen.has(x.id) && seen.add(x.id)); if (e && e.tl) return { subs: uq(e.tl.filter((x) => x.sub && x.blk)), mains: uq(e.tl.filter((x) => !(x.sub && x.blk))) }; S.v; return { subs: [], mains: S.slides.filter((x) => !x.del && x.touch && x.id !== m.id).slice(0, 80).map((x) => ({ id: x.id, name: x.name, no: '' })) }; }
    },
    methods: {
      host() { let h = this.$parent; while (h && !h.openTarget) h = h.$parent; return h && h.m ? h : null; },
      plo(n) { return n + (n === 1 ? ' dotykovú plochu' : n < 5 ? ' dotykové plochy' : ' dotykových plôch'); },
      icoName(k) { const o = TICONS.concat(FICONS).find((x) => x[0] === k); return o ? o[1] : 'Ikona'; },
      slName(id) { const x = S.slides[id - 1]; return x && !x.del ? x.name : 'zmazaná snímka'; },
      hotActTxt(h) { const w = A.tMiss(h); return (A.TACTL[h.act] || 'Bez akcie') + (w ? ' – ' + w : h.act === 'sub' ? ' › ' + this.slName(h.target) : ''); },
      zTouch(z) { return this.touchOn && !!A.secTouch(this.m.sec[z.id]); },
      /* uložený zvuk, ktorý už nie je v ponuke (zvuk z Galérie po naplnení knižnice zvukov, odstránený zvuk), ostáva vo výbere viditeľný */
      sndKept(t) { if (!t || !t.snd || this.snds.some((z) => z.src === (t.sndSrc || 'gal') && z.id === t.snd)) return ''; return A.sndName(t) + (t.sndSrc === 'lib' ? '' : ' (z Galérie)'); },
      actLock(a) { return A.speak(a) && !this.caps.spk; },
      tgtIdx(t) { const e = this.embed; const x = e && e.tl && t && t.target ? e.tl.find((q) => q.id === t.target) : null; return x ? x.i : -1; },
      tgtIsSub(t) { const e = this.embed; const x = e && e.tl && t ? e.tl.find((q) => q.id === t.target) : null; return !!(x && x.sub); },
      tgtGone(t) { if (!t || !t.target) return ''; const g = this.tgt; if (g.subs.concat(g.mains).some((x) => x.id === t.target)) return ''; const x = S.slides[t.target - 1]; return x && !x.del ? x.name + (this.embed ? ' (nie je v playliste)' : '') : 'Zmazaná snímka'; },
      /* jeden zapisovač akcie: pre = 'q1h' vybraná plocha, 'q1s' dotyk vybranej sekcie */
      tPatch(pre, patch, key, quiet) {
        const m = this.m; if (patch.act && this.actLock(patch.act)) return;
        if (pre === 'q1h') { const h = this.curHot; if (!h) return; if (!quiet) this.hpush('hot' + h.id + key); Object.assign(h, patch); m.dirty = true; return; }
        const c = this.cur; if (!c) return; if (!quiet) this.hpush('p' + m.sel + 'touch' + key);
        if (patch.act === '') { if (c.props.interactive) c.props.touch = { mode: 'none' }; else delete c.props.touch; } /* Bez akcie musí prekryť staré „interaktívna“ */
        else c.props.touch = Object.assign({ act: 'sub', target: 0 }, A.secTouch(c) || {}, patch, { mode: 'whole' });
        m.dirty = true;
      },
      tSet(pre, k, v) { this.tPatch(pre, { [k]: v }, k); },
      sndSet(pre, v) { const i = v.indexOf(':'); const src = i > 0 ? v.slice(0, i) : '', id = i > 0 ? v.slice(i + 1) : ''; const z = this.snds.find((x) => x.src === src && String(x.id) === id); const t = pre === 'q1h' ? this.curHot : this.secT; if (!z && id && t && String(t.snd) === id) return; /* ponechaný uložený zvuk */ this.tPatch(pre, { snd: z ? z.id : '', sndSrc: z ? src : '' }, 'snd'); },
      newSub(pre) {
        const h = this.host(), m = this.m; if (!h || !h.addSub) return; const name = pre === 'q1h' ? (this.curHot.name || 'Dotyková plocha') : this.label(this.sel1) + ' – po dotyku';
        this.hpush(); const r = h.addSub(name); if (!r) { m.hist.pop(); return; } m.hist[m.hist.length - 1].ov = { sub: r }; this.tPatch(pre, { act: 'sub', target: r.id }, 'target', true); /* odozva bez oznamu (zásada B): pás snímok novú podsnímku krátko zvýrazní, zoznam Podsnímky a výber cieľa ju ukážu */
      },
      subGo(i) { const h = this.host(); if (!h || i < 0) return; if (h.curBlock) return; /* neplatné trvanie alebo platnosť blokuje prepnutie – dôvod je v páse snímok */ h.openTarget(i); },
      /* ---------- plochy na plátne ---------- */
      hotNew(r) { const m = this.m; let n = m.hots.length + 1; while (m.hots.some((h) => h.name === 'Dotyková plocha ' + n)) n++; return Object.assign({ id: 'h' + A.uid(), name: 'Dotyková plocha ' + n, look: 'text', text: '', icon: A.HICO[0], img: '', color: 'teal', act: 'sub', target: 0, url: '', say: '', snd: '', sndSrc: '' }, r); },
      hotSel(id, focus) { const m = this.m; m.hot = id; m.sel = ''; m.pickType = false; if (focus) this.$nextTick(() => { const e = this.$el.querySelector && this.$el.querySelector('.q1-hot[data-hot="' + id + '"]'); e && e.focus({ preventScroll: true }); }); },
      hotAdd() { const m = this.m; if (!this.touchOn) return; this.hpush(); const h = this.hotNew({ x: 35, y: 42, w: 30, h: 16 }); m.hots.push(h); m.draw = false; m.dirty = true; this.hotSel(h.id, true); },
      drawStart(id) { const m = this.m; if (!this.touchOn || m.vz) return; m.redraw = id || ''; m.draw = true; m.sel = ''; m.pickType = false; if (!id) m.hot = ''; this.drawR = null; },
      drawCancel() { const m = this.m; m.draw = false; m.redraw = ''; this.drawR = null; this.$nextTick(() => { const b = document.getElementById('q1-draw-p'); b && b.focus({ preventScroll: true }); }); },
      drawDown(ev) {
        if (ev.button) return; const d = this.$refs.disp.getBoundingClientRect(); const pc = (e) => [cl((e.clientX - d.left) / d.width * 100, 0, 100), cl((e.clientY - d.top) / d.height * 100, 0, 100)]; const a = pc(ev);
        const rect = (e) => { const b = pc(e); const x = Math.round(Math.min(a[0], b[0])), y = Math.round(Math.min(a[1], b[1])); return { x, y, w: Math.round(Math.max(a[0], b[0])) - x, h: Math.round(Math.max(a[1], b[1])) - y }; };
        const mv = (e) => { this.drawR = rect(e); };
        const up = (e) => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); const r = rect(e); this.drawR = null; const m = this.m; if (!m || !m.draw || e.type === 'pointercancel' || r.w < HMIN || r.h < HMIN) return; /* príliš krátky ťah: kreslenie pokračuje */
          this.hpush(); let h = m.redraw ? m.hots.find((x) => x.id === m.redraw) : null; if (h) Object.assign(h, r); else { h = this.hotNew(r); m.hots.push(h); } m.draw = false; m.redraw = ''; m.dirty = true; this.hotSel(h.id, true); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      },
      hotDown(ev, h, rz) {
        if (ev.button) return; this.hotSel(h.id); const d = this.$refs.disp.getBoundingClientRect(); const x0 = ev.clientX, y0 = ev.clientY, o = { x: h.x, y: h.y, w: h.w, h: h.h }; let on = false;
        const mv = (e) => { if (!on) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 3) return; on = true; this.hpush(); } const dx = (e.clientX - x0) / d.width * 100, dy = (e.clientY - y0) / d.height * 100;
          if (rz) { h.w = cl(Math.round(o.w + dx), HMIN, 100 - o.x); h.h = cl(Math.round(o.h + dy), HMIN, 100 - o.y); } else { h.x = cl(Math.round(o.x + dx), 0, 100 - o.w); h.y = cl(Math.round(o.y + dy), 0, 100 - o.h); } this.m.dirty = true; };
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      },
      hotKey(e, h) {
        const k = e.key; const ar = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k]; if (e.ctrlKey || e.metaKey) return; const eat = () => { e.preventDefault(); e.stopPropagation(); };
        if (ar) { eat(); const s = e.shiftKey ? 5 : 1; this.hpush('hot' + h.id + (e.altKey ? 'rz' : 'mv')); if (e.altKey) { h.w = cl(h.w + ar[0] * s, HMIN, 100 - h.x); h.h = cl(h.h + ar[1] * s, HMIN, 100 - h.y); } else { h.x = cl(h.x + ar[0] * s, 0, 100 - h.w); h.y = cl(h.y + ar[1] * s, 0, 100 - h.h); } this.m.dirty = true; return; }
        if (k === 'Delete' || k === 'Backspace') { eat(); this.hotDel(h.id); return; }
        if (k === 'Enter' || k === ' ') { eat(); this.hotSel(h.id); this.$nextTick(() => { const f = document.getElementById('q1-name'); f && f.focus(); }); return; }
        if (k === 'Escape') { eat(); this.m.hot = ''; }
      },
      hotNum(k, raw) { const h = this.curHot; if (!h) return; let v = Math.round(+raw); if (!Number.isFinite(v)) v = h[k]; v = k === 'x' ? cl(v, 0, 100 - h.w) : k === 'y' ? cl(v, 0, 100 - h.h) : k === 'w' ? cl(v, HMIN, 100 - h.x) : cl(v, HMIN, 100 - h.y); this.hpush('hot' + h.id + k); h[k] = v; this.m.dirty = true; this.$forceUpdate(); },
      hotDel(id) {
        const m = this.m; const i = m.hots.findIndex((h) => h.id === id); if (i < 0) return; const cp = A.clone(m.hots[i]); this.hpush(); m.hots.splice(i, 1); if (m.hot === id) m.hot = ''; m.dirty = true;
        A.toast('Dotyková plocha „' + cp.name.slice(0, 40) + '“ je odstránená.', { undo: () => { if (S.sn !== m || m.hots.some((h) => h.id === id)) return; this.hpush(); m.hots.splice(Math.min(i, m.hots.length), 0, cp); m.dirty = true; } });
        this.$nextTick(() => { const b = document.getElementById('q1-add'); b && b.focus({ preventScroll: true }); });
      }
    }
  };
  VIEWS['v-snimka'] = {
    mixins: [window.PWCV],
    props: ['arg', 'embed'], emits: ['cancel'],
    data() { return { s2o: { cols: false, look: false }, q6H: 0, lkOpen: -1, FICONS, nmErr: false, editName: false, nmDraft: '', plDlg: false, STEPS, FROM: [['pat', 'Z hotového rozloženia', 'Vyberiete z hotových rozložení.', 'layout'], ['dev', 'Podľa veľkosti displeja', 'Vyberiete zariadenie, displej prevezme jeho veľkosť a orientáciu.', 'monitor'], ['blank', 'Prázdny', 'Jedna celoplošná sekcia, displej a rozloženie upravíte ďalej.', 'plus']], apexMsg: '', TYPES: D.MENU, FIELDS, LPIC: PV.LPIC, LEDCOL: D.LEDCOL, TICONS, TDES_O, WHAT_O, HWA, POS, UPL, gdrag: null, wz: 10, cfm: false, hintG: false, hwFl: false, vzi: null, layLeft: 10, layHold: false }; },
    created() { if (this.embed) { const cur = S.sn; this._prevSn = cur && cur.emb ? cur.prev : cur; A.snStart(this.embed.id ? String(this.embed.id) : 'new', this.embed); S.sn.emb = true; S.sn.prev = this._prevSn; if (this.embed.sel && S.sn.zs.some((z) => z.id === this.embed.sel)) { S.sn.sel = this.embed.sel; S.sn.auto = false; } /* 14i1: klik na sekciu v náhľade playlistu vyberie sekciu */ this._mySn = S.sn; return; } if (!S.sn || S.sn.rid !== String(this.arg || 'new')) A.snStart(this.arg); this._mySn = S.sn; this._gt = A.setGuard(() => !!(S.sn && S.sn.dirty && !S.sn.done), () => { S.sn = null; }, { info: () => this.leaveInfo(), save: (to) => this.save(to) }); },
    mounted() { this._k = (e) => this.key(e); window.addEventListener('keydown', this._k); this.$nextTick(() => { this.initWins(); if (this.m && this.m.step === 2) { this.startHint(); this.autoSel(); if (this.m.zs.some((z) => this.isMediaSec(this.m.sec[z.id]))) this.galShow(); /* 14M (D): snímka s obrázkom/videom otvorí Galériu (playlist aj samostatný editor) */ if (!this.embed) A.edFocus(); if (this.m.lay) this.layStart(); } }); },
    updated() { const e = this.$refs.q6t, h = e ? e.offsetHeight : 0; if (h !== this.q6H) this.q6H = h; }, /* 14Q6: pruh a banner nad plátnom zaberajú výšku plátna (Prispôsobiť oknu) */
    unmounted() { window.removeEventListener('keydown', this._k); clearTimeout(this._ht); clearTimeout(this._hf); this.layStop(); if (this.embed) { if (S.sn === this._mySn) S.sn = this._prevSn || null; return; } A.clearGuard(this._gt); if (S.sn === this._mySn) { if (!S.sn.dirty) S.sn = null; S.edRet = null; } },
    watch: { 'm.orient'(o) { if (this.embed && S.pl && S.pl.orient !== o && A.devCaps(S.pl).ori.free) S.pl.orient = o; }, /* 14P2: v playliste orientácia patrí playlistu (rozh. 45: uloží sa s ním) */
      pwOri(o) { if (o && this.m && this.m.orient !== o) this.m.orient = o; }, /* krok späť v úprave rozloženia vráti aj orientáciu */
      'm.dirty'(v) { if (v && this.m) this.m.auto = false; /* zásah používateľa do obsahu: výber už nie je len automatický */ }, 'm.step'(v) { A.stepTop(); this.$nextTick(() => { this.watchCv(); if (v === 2) { this.initWins(); this.startHint(); this.autoSel(); if (!this.embed) A.edFocus(); if (this.m.hwPend) { this.m.hwPend = false; this.flashHw(); } } }); }, 'm.sel'() { this.lkOpen = -1; this.$nextTick(() => this.panelTop()); }, 'm.err'(v) { if (v) this.$nextTick(() => this.tuckWins()); } },
    computed: {
      m() { return S.sn; },
      dims() { const d = A.dimX(this.m); return this.q6P ? A.partDims(this.q6P, d.w, d.h) : [d.w, d.h]; }, /* 14Q6: pri páse/stĺpci partnera je plátno moja časť displeja */
      fullDims() { const d = A.dimX(this.m); return [d.w, d.h]; },
      /* ---- 14Q6 (č. 344, 345, 349, 351): plocha partnera v editore snímky otvorenom z playlistu – len na čítanie; samostatný editor ju nemá (snímka nevie, kde pobeží) ---- */
      q6() { return this.embed && this.embed.q6 ? this.embed.q6 : null; },
      q6L() { S.v; return this.q6 ? null : A.slPart(this.m.id); }, /* 14S1 (rozh. 114), 14S4 (rozh. 123): zámok podľa snímky – samostatný editor aj editor z playlistu bez plochy partnera (playlist so snímkou a platným zdieľaním sekcie) */
      q6P() { return this.q6 ? this.q6.P : this.q6L; },
      q6Sec() { const P = this.q6P; return !!(P && P.a.by === 'sekcia'); }, /* 14S1 */
      q6chk() { const P = this.q6P; return P ? A.partChk(this.m.zs, this.m.sec, P) : null; },
      q6res() { const c = this.q6chk; return c ? c.res : ''; },
      cvZs() { const r = this.q6res; return r ? this.m.zs.filter((z) => z.id !== r) : this.m.zs; },
      sorted() { return G.order(this.cvZs); },
      q6Hots() { return this.q6P && this.touchOn ? A.partHots(this.m.hots, this.q6P) : []; },
      q6Ext() { const P = this.q6P; if (!P || !P.K.my) return null; const K = P.K, r = P.a.rect; return { side: K.side, px: Math.round(K.k === 'band' ? this.dims[1] * this.zoom * r.h / K.my.h : this.dims[0] * this.zoom * r.w / K.my.w) }; },
      q6Box() { const P = this.q6P; if (!P) return {}; const r = P.a.rect, e = this.q6Ext; if (!e) return { left: r.x + '%', top: r.y + '%', width: r.w + '%', height: r.h + '%' }; const px = e.px + 'px';
        return e.side === 'bottom' ? { left: 0, top: '100%', width: '100%', height: px } : e.side === 'top' ? { left: 0, bottom: '100%', width: '100%', height: px } : e.side === 'right' ? { top: 0, left: '100%', height: '100%', width: px } : { top: 0, right: '100%', height: '100%', width: px }; },
      q6Bez() { const e = this.q6Ext; return e ? { ['padding' + e.side[0].toUpperCase() + e.side.slice(1)]: 'calc(3px + ' + e.px + 'px)' } : null; },
      q6Mini() { S.tick; const P = this.q6P; if (!P) return ''; const [W, H] = this.fullDims, r = P.a.rect; return PV.mini(this.q6 ? this.q6.def : A.partDef(null, P.a), /* 14S1 */ { rs: r.w * W / Math.max(1, r.h * H), fh: r.h / 100, fw: r.w / 100, u: W > H ? H / W : 1, now: Date.now() }); },
      q6Shapes() { const P = this.q6P; if (!P || P.K.my || !this.embed || this.q6Sec) return []; /* 14S1: pri sekcii rozloženia len rozloženia so sekciou, tvary okolo plochy nie */ const [W, H] = this.fullDims; return [1, 2, 3].map((v) => { const f = A.partFit(this.m.zs, this.m.sec, P.a.rect, v, [W, H]); return { v, name: A.PART_V[v], zones: f.zones }; }); },
      view() { const m = this.m, P = this.q6P; return { part: P ? { a: P.a, K: P.K, def: this.q6 ? this.q6.def : A.partDef(null, P.a), res: this.q6res, only: true } /* 14S1 */ : null, patternId: m.patId, size: m.size, orient: m.orient, span: m.span, sections: m.sec, touch: m.touch, hots: this.touchOn ? m.hots : [] }; },
      pat() { return S.patterns[this.m.patId - 1] || null; },
      /* 14L1: úprava rozloženia priamo v mriežke editora snímky (v-vzor bare: nástroje, horný riadok, plátno so skutočným obsahom), panel ostáva panel snímky */
      vzNote() { const n = this.vzUse.length; return this.embed ? 'Použije upravené rozloženie v snímke, uloží sa spolu s playlistom' : 'Použije upravené rozloženie v snímke' + (n ? '; rozloženie používa ešte ' + A.n(n, 'snimka') + ', pri uložení si vyberiete' : ''); },
      vzEmbed() { const m = this.m, P = this.q6P; return { dims: P && P.K.my ? this.dims : null, q6: P && !P.K.my ? { r: P.a.rect, res: this.q6res, partner: P.a.partner, html: this.q6Mini } : null, caps: this.caps, pat: m.patId, size: m.size, sizes: m.sizes, orient: m.orient, span: m.span, host: !!this.embed, bare: true, real: { sec: m.sec, zs: m.zs }, sel: m.vzSel || '' }; },
      vzSh() { const z = this.m.vzm; return z && this.pat ? A.patShares(this.pat.id, z.zones) : []; }, /* 14S4 (rozh. 122): upravené rozloženie používa zdieľanie */
      vzShLk() { return this.vzSh.some((x) => !x.ok || x.moved); }, /* zdieľaná plocha by sa zmenila alebo zanikla – Upraviť existujúce nejde (zmenu zdieľanej plochy rieši editor rozloženia) */
      sel1() { const m = this.m; return m.sel ? m.zs.find((z) => z.id === m.sel) || null : null; },
      cur() { const m = this.m; return m.sel ? m.sec[m.sel] || null : null; },
      ctrl() { return CTRL(this.m.touch, this.m.hw); },
      filled() { return this.m.zs.filter((z) => !this.blank(z)).length; },
      tbOn() { return S.tbl !== false; }, /* 14M (A): popisy ikon sú predvolene zapnuté pri každej šírke, vypnutie sa pamätá */
      K() { return A.EDK.sn.tools; },
      empties() { const m = this.m; return m.zs.filter((z) => z.role !== 'pat' && z.id !== this.q6res && this.blank(z)).length; }, /* 14S1: zamknutá sekcia partnera sa nepočíta */
      name() { return this.m.name.trim(); },
      errName() { return this.m.touched && !this.name ? 'Zadajte názov snímky.' : ''; },
      why() { const m = this.m; if (m.step === 0) return !this.name ? 'Zadajte názov snímky.' : m.path === 'dev' && !m.dev ? 'Vyberte zariadenie.' : m.path === 'dev' && m.spanBad ? m.spanBad : m.path === 'pat' && !m.patId ? 'Vyberte rozloženie snímky.' : ''; return ''; },
      /* 14f2 (A F02): Štart a Displej sú jeden dialóg „Nová snímka“, potom editor s pätou Uložiť / Uložiť a pridať do playlistu…; Playlisty sú dialóg, Zhrnutie zaniklo (súhrn je v päte) */
      stOn() { return !this.embed && !!this.m && !this.m.isNew; }, /* 14g3 (B F07): otvorenie existujúcej snímky má stav načítania a chyby ako zoznamy */
      dlgNew() { const m = this.m; return !this.embed && !!m && m.isNew && m.step === 0; },
      saveBlock() { const m = this.m; return m.isNew && this.empties > 0; },
      saveOff() { return !!this.m.busy || this.saveBlock; },
      needSec() { return ['.sn-z.empty', '.sn-ls button']; },
      saveWhy() { const m = this.m; return m.isNew && this.empties ? 'sn-hint' : null; },
      saveTitle() { const m = this.m; return m.isNew && this.empties ? 'Uložiť bude dostupné, keď nastavíte všetky sekcie.' : null; },
      devOn() { const m = this.m; return m.path === 'dev' && !!m.dev; },
      devName() { const d = this.devOn ? PWDEV.byId(this.m.dev) : null; return d ? d.name : ''; },
      canNext() { const m = this.m; return m.path === 'pat' ? !!m.patId : m.path === 'dev' ? !!m.dev && !m.spanBad : m.path === 'blank'; },
      patList() { S.v; const m = this.m; const nq = A.nrm(m.pq); const use = {}; S.slides.forEach((s) => { if (!s.del) use[s.patternId] = (use[s.patternId] || 0) + 1; }); const dr = this.devOn ? this.dims[0] / this.dims[1] : 0; const fit = (p) => { if (!dr) return 0; const q = A.dimOf(p.size || '31″', p.orient || 'v'); return Math.abs(Math.log(q.w / q.h / dr)) < 0.12 ? 1 : 0; }; const ledP = this.caps.led; /* 14Q4: LED tabuľa – len rozloženia s jednou alebo dvoma sekciami bez hlavičky a pätičky */ return S.patterns.filter((p) => !p.del && (!ledP || (p.zones.length <= 2 && !p.zones.some((z) => z.role))) && (m.pk === 'all' || (m.pk === 'touch') === !!p.touch) && (!nq || A.nrm(p.name).includes(nq))).map((p) => Object.assign({ n: use[p.id] || 0, f: fit(p), lk: this.q6Lk(p) }, { p })).sort((a, b) => b.f - a.f || b.n - a.n || a.p.id - b.p.id); },
      kindOf() { return this.m.touch ? 'Dotykový' : 'Nedotykový'; },
      sizes() { return Object.keys(D.SIZES); },
      szLine() { const sp = A.spanOf(this.m); return sp ? sp.label + ' (' + this.m.size + ')' : this.m.sizes.join(' · '); },
      spanHint() { return A.spanHint(this.m); }, /* 14O1: nápoveda pri plátne */
      fit() { const f = A.cvFit(this.q6 || this.q6L ? { /* 14S1: aj riadok zámku samostatného editora */ m: this.m, cvW: this.cvW, cvH: this.cvH - this.q6H, dims: this.q6P && this.q6P.K.my ? this.fullDims : this.dims } : this); /* 14Q6: pás/stĺpec partnera sa zmestí na plátno spolu s mojou časťou */ return this.embed && this.embed.subOf && !A.spanOf(this.m) ? Math.max(0.05, Math.min(f, (this.cvH - 72 - 44 - 24 - 38 - 54) / this.dims[1])) : f; }, /* 14Q1: pod plátnom podsnímky je riadok „‹ Späť na snímku N“ */
      szV() { const m = this.m; return m.sizes.length > 1 ? ' (' + m.size + ')' : ''; },
      szWarn() { const m = this.m; const n = A.szIssues(m.zs, m.size, m.orient); return m.sizes.length > 1 && n ? m.size + ': ' + (n === 1 ? '1 sekcia' : n < 5 ? n + ' sekcie' : n + ' sekcií') + ' pod 160 px' : ''; },
      caps() { return this.embed && S.pl ? A.devCaps(S.pl, true) : A.devCaps(this.m); }, /* 14P2: schopnosti zariadenia/displeja snímky (v playliste zariadenie a typ playlistu) */
      canOrient() { return this.caps.ori.free; },
      tyDev() { return [...new Set(this.types.map((t) => this.tyWhy(t)).filter((w) => w && w !== 'port'))]; },
      devWarn() { const c = this.cur; if (!c || !this.sel1) return ''; const w = this.tyWhy({ id: D.TRANSIT.includes(c.type) && !(this.caps.only && c.type !== 'departures') ? 'transit' : c.type }); return w && w !== 'port' ? w + ' Obsah sekcie sa na tomto zariadení nezobrazí správne, nastavenia ostávajú uložené.' : ''; },
      hwOk() { return this.caps.hwN !== 0; },
      hwOn() { const n = this.caps.hwN; return n === null ? !!this.m.hw : n > 0; }, /* HW tlačidlá: bez zariadenia ako doteraz (podľa snímky), so zariadením len pri hwN > 0 */
      ori() { return this.fullDims[0] > this.fullDims[1] ? 'h' : 'v'; },
      oriNote() { return this.embed ? 'Platí pre celý playlist – všetky snímky sa zobrazia v tejto orientácii.' : ''; },
      pwOri() { return this.m && this.m.vz && S.pw && S.pw.emb ? S.pw.orient : ''; },
      vzUse() { S.v; const m = this.m; return S.slides.filter((s) => !s.del && s.patternId === m.patId && s.id !== m.id); },
      media() { S.v; const m = this.m; const nq = A.nrm(m.gq); const ep = this.caps.ep, gt = ep ? 'img' : m.gt; return S.media.items.filter((x) => x.t !== 'aud' && (!A.isPartner() || x.by === S.me.name || x.owner === S.me.name) && (gt === 'all' || x.t === gt) && (!nq || A.nrm(x.name + ' ' + (x.f || '')).includes(nq))); }, /* 14P2: e-papier = len obrázky */
      order() { return this.sorted; }, /* 14Q6: bez vyhradenej sekcie plochy partnera */
      fields() { const c = this.cur; return c ? (this.caps.led ? LEDF[c.type] : FIELDS[c.type]) || [] : []; },
      /* 14Q4: LED – raster sekcie v bodoch a upozornenia, čo sa do rastra nezmestí (tie isté pravidlá ako náhľad) */
      apexRows() { S.v; const m = this.m; return A.apexRows({ name: this.name, sections: m.sec, apex: m.apex }, this.caps); }, apexSnd() { S.v; return (S.snd && S.snd.sounds) || []; },
      /* 14S4 (rozh. 121): text, ktorý sa pri zvolenej veľkosti nezmestí – písmo sa zmenšilo, alebo sa oreže (rovnaký výpočet ako plátno, mierka sekcie z mg) */
      txWarn() { const c = this.cur, g = c && c.type === 'text' && !this.caps.led ? this.mg : null; if (!g) return null; const L = PV.txtLay(c.props, g.rs * g.fh * 100, g.fh * 100);
        return L.clip ? ['warn', 'Text sa do sekcie nezmestí ani pri najmenšom písme – na displeji sa zobrazí orezaný. Skráťte text alebo zväčšite sekciu.'] : L.shrunk ? ['info', 'Text je pri zvolenej veľkosti dlhší ako sekcia – písmo sa zmenšilo, aby sa zmestil celý.'] : null; },
      led() { return this.caps.ledCfg; }, ledDots() { return this.led && this.sel1 ? A.ledDots(this.sel1, this.led) : null; }, ledWarn() { const c = this.cur; return this.led && c && this.sel1 ? A.ledWarn({ type: c.type, props: c.props }, this.sel1, this.led) : []; },
      placeOpts() { const c = this.cur; const q = (c && c.props && (c.props.stop || '')) || ''; return A.find(S.places, q, 12).map((p) => p.name); },
      townOpts() { return D.TOWNS.map((t) => t.name); },
      isMedia() { const c = this.cur; return !!c && (c.type === 'image' || c.type === 'video'); },
      curMedia() { S.v; const c = this.cur; return c && c.props && c.props.mid ? S.media.items.find((x) => x.id === c.props.mid) || null : null; },
      tyRaw() { const z = this.sel1; const sp = z && z.role === 'hl' ? [SPECIAL.header] : z && z.role === 'pat' ? [SPECIAL.footer] : []; return sp.concat(D.MENU, this.caps.led ? D.TYPES.filter((t) => t.led) : []); }, /* 14Q4: Text a Linka a smer len pri LED tabuli */
      tyAll() { return this.tyRaw.filter((t) => A.secOk(t.id)); }, /* 14Q7: typy podľa roly */
      /* 14R1 (rozh. 103): typ, ktorý displej/snímka nevie, sa neponúka; nastavený typ, ktorý prestal platiť, ostane so zámkom (upozornenie devWarn/lsoCur) */
      types() { return this.tyAll.filter((t) => !this.tyWhy(t) || this.isOnT(t)); },
      /* prázdna ponuka (napr. Editor na LED s časom – displej zobrazí len typy, ktoré rola neupravuje): veta prečo */
      tyNone() { const r = [...new Set(this.tyAll.map((t) => this.tyWhy(t)).filter(Boolean).map((w) => (w === 'port' ? WIDE_T.vroute : w)))]; if (this.tyRaw.some((t) => !this.tyWhy(t) && !A.secOk(t.id))) r.push('Typy, ktoré tento displej zobrazí, upravuje moderátor alebo administrátor.'); return r.join(' ') || 'Do tejto sekcie sa nedá nastaviť obsah.'; },
      /* 14N3 (A): sekcia čaká na voľbu Čo zobraziť (Cestovné poriadky v prázdnej sekcii) – len stav UI, sekcia ostáva prázdna */
      tPend() { const m = this.m; return !!m.tpend && m.tpend === m.sel; },
      isTr() { const c = this.cur; return !!c && D.TRANSIT.includes(c.type); },
      whatVal() { const c = this.cur; return !this.isTr ? '' : c.type === 'departures' ? 'departures' : 'cp'; },
      tdesVal() { const c = this.cur; if (!c) return ''; return c.type === 'timetable' ? (c.props.kind === 'PAL' ? 'pad' : 'mhd') : c.type === 'line' ? 'l' + (+c.props.detail || 1) : ''; },
      /* geometria vybranej sekcie pre živé mini-ukážky na kartách (rovnaký renderer, mierka sekcie) */
      /* 14S2 (rozh. 116, 117): bloky Stĺpce a Vzhľad a farby dizajnu (Tabuľka liniek, Zvislé linky) */
      s2D2() { return +this.pv('design', 1) === 2; },
      s2Off() { return this.pv('colOff') || []; },
      s2Cols() { const a = this.pv('dir') === 'arr', w = a ? 'príchody' : 'odchody'; return this.s2D2 ? [['vdir', (a ? 'Odkiaľ' : 'Smer') + ' nad číslom linky'], ['vnext', 'Ďalšie ' + w + ' pod časom']] : [['line', 'Linka'], ['dir', a ? 'Odkiaľ' : 'Smer'], ['next', 'Ďalšie ' + w + ' („potom …“)'], ['time', a ? 'Príchod' : 'Odchod']]; },
      s2Cp() { const o = PV.cpOf({}), c = CPC.find((x) => x[0] === o); return [['', 'Podľa organizácie (' + c[1].toLowerCase() + ')', c[2]]].concat(CPC); },
      mg() { const z = this.sel1; if (!z) return null; const q = G.inner(z); const [W, H] = this.dims; const sp = !this.q6P && A.spanOf(this.m), v = sp && PV.vdisp(sp, q); /* 14S2 (rozh. 118): na spojenom plátne karty v mierke displeja sekcie ako plátno */
        return v ? { rs: (q.w * W) / Math.max(1, q.h * H), fw: q.w * W / 100 / v.W, fh: q.h * H / 100 / v.H, u: Math.min(v.W, v.H) / v.W, single: this.m.zs.length <= 1 || v.full, touch: !!this.m.touch } : { rs: (q.w * W) / Math.max(1, q.h * H), fw: q.w / 100, fh: q.h / 100, u: uOf(this.m.size, this.m.orient), single: this.m.zs.length <= 1, touch: !!this.m.touch }; },
      inPl() { S.v; const m = this.m; if (m.isNew) return m.pend.map((id) => S.playlists[id - 1]).filter(Boolean); return A.slideUse(m.id).filter((p) => !p.del); },
      plCand() { S.v; const m = this.m; const nq = A.nrm(m.wq); const mem = new Set(this.inPl.map((p) => p.id)); return S.playlists.filter((p) => !p.del && A.plOk(p) && (mem.has(p.id) || !A.plAll(p)) && (mem.has(p.id) || m.wall || A.szs(p).some((x) => m.sizes.includes(x))) && (!nq || A.nrm(p.name).includes(nq))).sort((a, b) => (mem.has(b.id) ? 1 : 0) - (mem.has(a.id) ? 1 : 0)).slice(0, 60); },
      plHidden() { S.v; const m = this.m; if (m.wall) return 0; return S.playlists.filter((p) => !p.del && !A.szs(p).some((x) => m.sizes.includes(x))).length; },
      plChosen() { return this.m.newOn || this.inPl.length > 0; }, plWhy() { return this.plChosen ? '' : 'Vyberte aspoň jeden playlist alebo vytvorte nový.'; }, /* 14h2c (L04): Uložiť a pridať do playlistu je aktívne až po výbere playlistu */
      newPlErr() { const m = this.m; return m.touched && m.newOn && !m.newName.trim() ? 'Zadajte názov nového playlistu.' : ''; },
      hwBar() { const m = this.m; return m.hwB.slice(0, m.hwN); },
      zoomZ() { return this.zoom; },
      statTxt() { const m = this.m, e = this.empties; return [A.secTxt(m.zs), m.isNew && e ? 'Ešte ostáva nastaviť ' + A.n(e, 'sekcia') : e ? e + (e === 1 ? ' prázdna' : e < 5 ? ' prázdne' : ' prázdnych') : 'všetky vyplnené', m.size, this.dimTxt, this.ratio].join(' · '); },
      sumPl() { return this.inPl.length + (this.m.newOn ? 1 : 0); }
    },
    methods: {
      /* ---------- pomocné ---------- */
      tl: TLAB, ctrlLab: (c) => CTRL_LAB[c],
      colorOf(z) { return z.role === 'hl' ? 'hl' : z.role === 'pat' ? 'pat' : 'c' + (((+String(z.id).replace(/\D/g, '') || 1) - 1) % 5); },
      zStyle(z) { const q = G.inner(z); return { left: q.x + '%', top: q.y + '%', width: q.w + '%', height: q.h + '%' }; },
      zFits(z) { const q = G.inner(z); const w = q.w / 100 * this.dims[0] * this.zoom, h = q.h / 100 * this.dims[1] * this.zoom; return (w >= 64 && h >= 64) || (w >= 150 && h >= 26) ? 2 : w >= 30 && h >= 20 ? 1 : 0; },
      blank(z) { const s = this.m.sec[z.id]; return !s || ((s.type === 'image' || s.type === 'video') && !!s.props.noimg && !s.props.mid); },
      typeOf(z) { const s = this.m.sec[z.id]; return s ? TLAB(s.type) : ''; },
      dirty() { this.m.dirty = true; },
      patOf(id) { return S.patterns[id - 1]; },
      descOf(t) { return (SPECIAL[t] || D.TYPE[t] || {}).desc; },
      wo(k) { const w = this.m.win[k]; return w.open && w.x !== null; },
      ic(t) { return (SPECIAL[t] || D.TYPE[t] || { ic: 'layers' }).ic; },
      pv(k, d) { const c = this.cur; if (!c || !c.props) return d; if (k === 'fitC') return c.props.fit === 'contain'; const v = c.props[k]; return v === undefined ? d : v; },
      swOf(k) { const c = A.HCOL.find((x) => x[0] === k); return c ? { background: c[2], color: c[3] } : null; }, /* 14S4: vzorka farieb textu a pozadia */
      setP(k, v, num) { const c = this.cur; if (!c) return; this.hpush('p' + this.m.sel + k); if (num) v = +v; if (k === 'fitC') { c.props.fit = v ? 'contain' : 'cover'; if (v && !c.props.pos) c.props.pos = c.type === 'video' ? 'center center' : 'center top'; } else c.props[k] = v; this.m.dirty = true; },
      setCard(f, v) { if (this.olk(f, v)) return; this.setP(f.p, v); },
      numsSet(f, ev, force) { const c = this.cur; const raw = ev.target.value; const parts = raw.split(/[,;\s]+/).filter(Boolean); if (!force && !/[,;\s]$/.test(raw) && parts.length < 2) return; const a = (c.props[f.p] || []).slice(); parts.forEach((x) => { const n = +x; if (Number.isInteger(n) && n >= 0 && n <= 10 && !a.includes(n)) a.push(n); }); this.hpush('p' + this.m.sel + f.p); c.props[f.p] = a; ev.target.value = ''; this.m.dirty = true; },
      numsDel(f, n) { const c = this.cur; this.hpush('p' + this.m.sel + f.p); c.props[f.p] = (c.props[f.p] || []).filter((x) => x !== n); this.m.dirty = true; },
      setOrd(f, ev) { const c = this.cur; if (!c) return; this.hpush('p' + this.m.sel + f.p); const raw = ev.target.value; if (raw === '') delete c.props[f.p]; else c.props[f.p] = Math.floor(+raw); this.m.dirty = true; },
      ordErr(f) { const c = this.cur; if (!c || f.t !== 'ord') return ''; const v = c.props[f.p]; if (v === undefined) return ''; if (!Number.isInteger(v) || v < 1) return 'Zadajte celé číslo od 1.'; const a = c.props.from, b = c.props.to; if (f.p === 'to' && Number.isInteger(a) && a >= 1 && v < a) return 'Hodnota „Do“ nemôže byť menšia ako „Od“.'; return ''; },
      vis(f) { return (!f.show || f.show(this.cur.props)) && (!f.spk || this.caps.spk) && (!f.rgb || !!(this.led && this.led.rgb)); }, /* 14P2: zvuk len so zariadením s reproduktorom */
      lab(f) { return typeof f.l === 'function' ? f.l(this.cur.props) : f.l; },
      ledHex(k) { return (D.LEDCOL.find((x) => x[0] === k) || D.LEDCOL[0])[2]; }, lpicSvg(k) { return PV.lpic(k); },
      isOnT(t) { const c = this.cur; return !!c && (t.of ? t.of.includes(c.type) : c.type === t.id); },
      /* 14Q4: APEX povely snímky – zmena ide rovnakou cestou ako ostatné úpravy (krok späť, dirty, uloženie so snímkou) */
      apexSet(k, v, hk) { const m = this.m; this.hpush(hk ? 'apex' + hk : undefined); m.apex[k] = v; m.apexT = true; m.dirty = true; this.apexMsg = ''; },
      apexVol(ev) { let v = parseInt(ev.target.value, 10); if (isNaN(v)) v = 80; v = Math.max(30, Math.min(100, v)); ev.target.value = v; this.apexSet('vol', v); },
      apexNight(k, v) { const m = this.m; this.hpush(); m.apex.night = Object.assign({}, m.apex.night, { [k]: v }); m.apexT = true; m.dirty = true; },
      apexPlay(r) { this.apexMsg = A.apexPlay(r, { apex: this.m.apex }); },
      /* všetky snímky playlistu dostanú nastavenie APEX tejto snímky; Späť vráti pôvodné */
      apexAll() { const m = this.m, pl = S.pl; if (!pl) return; const ids = [...new Set(pl.items.map((x) => x.slide).filter((id) => id && id !== m.id && S.slides[id - 1]))]; const old = new Map(); const ap = A.clone(m.apex);
        ids.forEach((id) => { const sl = S.slides[id - 1]; A.cowSl(sl); old.set(id, sl.apex ? A.clone(sl.apex) : null); sl.apex = A.clone(ap); }); m.apexT = true; m.dirty = true; pl.slEd = true; pl.dirty = true; S.v++;
        A.toast('Nastavenie APEX je použité na ' + A.n(ids.length + 1, 'snímka') + ' playlistu.', { undo: () => { old.forEach((b, id) => { const sl = S.slides[id - 1]; if (b) sl.apex = b; else delete sl.apex; }); S.v++; } }); },
      lnumSet(f, ev) { const t = String(ev.target.value).trim(); let v = parseInt(t, 10); if (t === '' || isNaN(v)) { ev.target.value = ''; this.setP(f.p, undefined); return; } v = Math.max(f.min, Math.min(f.max, v)); ev.target.value = v; this.setP(f.p, v); },
      lpicAdd(k) { const c = this.cur; if (!c) return; this.setP('text', String(c.props.text || '') + '{' + k + '}'); },
      /* 14R1 (rozh. 106, pokyn používateľa): Režim predpovede sa dá vybrať vždy, aj na dotykovom displeji a v jedinej sekcii (14N3 ho tam zamykal podľa Viewera WeatherElement.js:40) */
      cv(f) { return this.pv(f.p, f.d); },
      s2Lock(k) { const off = this.s2Off; if (this.s2D2) return false; if (k === 'next') return off.includes('dir'); return !off.includes(k) && ['line', 'dir', 'time'].filter((x) => !off.includes(x)).length === 1; },
      s2Tog(k) { if (this.s2Lock(k)) return; const off = this.s2Off; this.setP('colOff', off.includes(k) ? off.filter((x) => x !== k) : off.concat(k)); },
      s2Ch(b) { return b === 'cols' ? this.s2Cols.some((o) => this.s2Off.includes(o[0])) || !!this.pv('lnCol') : !!this.pv('cpColor') || (!this.s2D2 && (!!this.pv('noTh') || !!this.pv('noZeb'))); },
      mini(sec, wid, fh) { if (fh) { const sp = A.spanOf(this.m); const [W, H] = sp ? [sp.sw, sp.sh] : this.fullDims; return PV.mini(sec, { rs: W / (H * fh), fw: 1, fh, u: uOf(this.m.size, this.m.orient), single: false, touch: false }); } /* 14R1 (rozh. 106): karta s vlastnou geometriou – časť výšky displeja na celú šírku (Počasie: kompaktný = pol, plný = celý displej ako obrázky ID2) */
        return this.mg ? PV.mini(sec, wid ? Object.assign({}, this.mg, { wid: 1 }) : this.mg) : ''; },
      cardSec(f, v) { const c = this.cur; return { type: c.type, props: Object.assign({}, c.props, { [f.p]: v }) }; },
      whatSec(v) { const c = this.cur; const st = (c && c.props.stop) || ''; if (v === 'departures') return c && c.type === 'departures' ? c : { type: 'departures', props: { stop: st, design: 1 } }; return this.isTr && c.type !== 'departures' ? c : { type: 'timetable', props: { stop: st, kind: 'MHD' } }; },
      tdesSec(v) { const c = this.cur; const b = Object.assign({}, c ? c.props : {}); return v === 'mhd' || v === 'pad' ? { type: 'timetable', props: Object.assign(b, { kind: v === 'pad' ? 'PAL' : 'MHD' }) } : { type: 'line', props: Object.assign(b, { detail: +v.slice(1) }) }; },
      /* zmena dátového typu v rámci Cestovných poriadkov: spoločné props sa prenesú, ostatné dostanú predvolené hodnoty */
      conv(type, patch) { const m = this.m, id = m.sel, old = m.sec[id]; if (!old) return; this.hpush(); const keys = new Set(FIELDS[type].map((f) => f.p).concat(KEEPP)); const ps = D.defProps(type); Object.keys(old.props).forEach((k) => { if (keys.has(k)) ps[k] = A.clone(old.props[k]); }); Object.assign(ps, patch || {}); FIELDS[type].forEach((f) => { if (f.t === 'num' && ps[f.p] !== undefined) ps[f.p] = Math.max(f.min, Math.min(f.max, +ps[f.p])); }); /* 14O2: colCount 1–4 (mriežka priebehov) vs 2–3 (MHD) */ const n = { type, props: ps }; if (old.extra) n.extra = old.extra; m.sec[id] = n; m.dirty = true; },
      whatSet(v) { const m = this.m; const t = v === 'departures' ? 'departures' : 'timetable'; m.tpend = ''; if (!this.isTr) { this.setType(t); return; } if (v === this.whatVal) return; this.conv(t, t === 'timetable' ? { kind: 'MHD' } : {}); },
      tdesSet(v) { const c = this.cur; if (!c || v === this.tdesVal) return; if (v === 'mhd' || v === 'pad') { const k = v === 'pad' ? 'PAL' : 'MHD'; if (c.type === 'timetable') this.setP('kind', k); else this.conv('timetable', { kind: k }); return; } const n = +v.slice(1); if (c.type === 'line') this.setP('detail', n); else this.conv('line', { detail: n }); },
      hdr(i) { const fs = this.fields; return fs[i].h && this.vis(fs[i]); },
      setNum(f, ev) { let v = parseInt(ev.target.value, 10); if (isNaN(v)) v = f.d || f.min; v = Math.max(f.min, Math.min(f.max, v)); ev.target.value = v; this.setP(f.p, v); },
      listSet(f, i, v) { const c = this.cur; this.hpush('p' + this.m.sel + f.p + i); const a = (c.props[f.p] || []).slice(); a[i] = v; c.props[f.p] = a; this.m.dirty = true; },
      listAdd(f) { const c = this.cur; this.hpush(); const a = (c.props[f.p] || []).slice(); if (a.length >= f.max) return; a.push(''); c.props[f.p] = a; this.m.dirty = true; this.$nextTick(() => { const i = document.querySelectorAll('.sn-li input'); i.length && i[i.length - 1].focus(); }); },
      listDel(f, i) { const c = this.cur; this.hpush(); const a = (c.props[f.p] || []).slice(); a.splice(i, 1); c.props[f.p] = a; [f.par, f.tile && 'ticons', f.ftab && 'acts'].forEach((k) => { if (k && c.props[k]) { const b = c.props[k].slice(); b.splice(i, 1); c.props[k] = b; } }); if (f.ftab && Number.isInteger(c.props.active)) c.props.active = c.props.active === i ? undefined : c.props.active > i ? c.props.active - 1 : c.props.active; if (this.lkOpen >= 0) this.lkOpen = -1; this.m.dirty = true; },
      /* 14i2: súbežné pole k zoznamu položiek (ikony pätičky, odkazy dlaždíc) */
      parSet(k, i, v) { const c = this.cur; this.hpush('p' + this.m.sel + k + i); const a = (c.props[k] || []).slice(); while (a.length <= i) a.push(k === 'links' ? [] : ''); a[i] = v; c.props[k] = a; this.m.dirty = true; },
      metric(k, on) { const c = this.cur; this.hpush(); const a = (c.props.metrics || []).filter((x) => x !== k); if (on) a.push(k); c.props.metrics = a; this.m.dirty = true; },
      urlErr(f) { const v = (this.pv(f.p) || '').trim(); return !f.url || !v ? '' : A.webErr(v); },
      /* ---------- krok Štart ---------- */
      pickPat(p) { const m = this.m; m.patId = p.id; m.sec = {}; if (!m.ctrlSet) m.touch = !!p.touch; if (m.isNew && !m.dispSet) { A.szSet(m, A.szs(p)); m.orient = p.orient || m.orient; } A.snZones(); if (m.isNew) A.snAuto(); m.sel = ''; m.dirty = true; },
      /* ---------- stepper ---------- */
      valid0() { return !!this.m.patId; },
      canGo(n) { const m = this.m; if (n >= 3 && m.isNew && this.empties) return n <= m.step; if (n <= m.step) return true; if (!m.isNew) return true; if (!this.canNext) return false; return n <= m.max + 1 || (n === 2 && this.devOn); },
      go(n) { const m = this.m; if (n === m.step) return; if (!this.canGo(n)) { m.touched = true; return; } if (m.step === 0) this.ensurePat(); m.touched = false; if (n === 1) m.skipDisp = false; else if (m.step === 0 && n === 2 && this.devOn) m.skipDisp = true; m.step = n; m.max = Math.max(m.max, n); },
      next() { const m = this.m; m.touched = true; if (m.step === 0 && !this.canNext) return; if (m.step === 0) this.ensurePat(); m.touched = false; if (m.step === 0 && this.devOn) { m.skipDisp = true; m.step = 2; } else m.step++; m.max = Math.max(m.max, m.step); },
      /* Začať z: hotový vzor / podľa zariadenia / prázdny (celoplošná sekcia, vzor sa doplní pri Ďalej) */
      setPath(p) { const m = this.m; if (m.path === p) return; if (p !== 'dev' && m.dev) { Object.assign(m, m.base, { dispSet: false, ctrlSet: false, hwPend: false }); m.dev = ''; m.devDisp = 0; } m.path = p; },
      ensurePat() { if (!this.m.patId) this.pickPat(S.patterns[0]); },
      pickDev(e) { const m = this.m; m.dev = e.id; m.devDisp = e.disp || 0; m.span = e.span ? { dev: e.id, d: e.span.slice() } : null; m.spanBad = e.bad || ''; m.dirty = true; const c = PWDEV.cfg(PWDEV.byId(e.id), m.devDisp); m.sizes = c.sizes; m.size = c.size; m.orient = c.orient; m.touch = c.touch; m.hw = c.hw; if (c.hw) { m.hwN = Math.max(1, Math.min(5, c.hwN || 5)); m.hwPend = true; } m.dispSet = true; m.ctrlSet = true; },
      back() { const m = this.m; if (m.step === 2 && m.isNew) { m.step = 0; m.touched = false; } else if (m.step > 0 && !this.embed) { m.step--; m.touched = false; } },
      /* dialóg Nová snímka: Vytvoriť snímku → editor (vzor sa doplní, ak nebol zvolený) */
      create() { const m = this.m; m.touched = true; if (this.why) { this.$nextTick(A.focusErr); return; } this.ensurePat(); m.touched = false; m.skipDisp = this.devOn; m.step = 2; m.max = 2; },
      openPl() { this.m.touched = false; this.plDlg = true; },
      savePl() { const m = this.m; m.touched = true; if (m.newOn && !m.newName.trim()) { this.$nextTick(A.focusErr); return; } this.plDlg = false; this.save(); },
      done() { const m = this.m; if (m.isNew && this.empties) return; this.next(); },
      cancel() { const back = S.edRet, f = this.dlgNew; /* zrušenie dialógu Nová snímka (nič ešte nevzniklo) sa nepýta na neuložené zmeny */ if (back) { A.go(back, f); return; } S.ctx.lib = { seg: 'snimky' }; A.go('obsah', f); A.focusOpener('#lib-new'); },
      /* ---------- krok Displej ---------- */
      setTouch(b) { const m = this.m; this.hpush('disp'); m.touch = b; m.ctrlSet = true; m.dirty = true; },
      setHw(b) { const m = this.m; this.hpush('disp'); m.hw = b; m.ctrlSet = true; m.dirty = true; if (!b) this.win('hw', false); else if (m.step === 2) this.flashHw(); else m.hwPend = true; },
      flashHw() { this.hwFl = true; clearTimeout(this._hf); this._hf = setTimeout(() => { this.hwFl = false; }, 3200); },
      startHint() { this.hintG = !this.m.win.gal.open; clearTimeout(this._ht); this._ht = setTimeout(() => { this.hintG = false; }, 10000); },
      panelTop() { const e = document.querySelector('.sn-panel .pw-pb'); if (e) e.scrollTop = 0; },
      setSize(s) { const m = this.m; if (m.sizes.length === 1 && m.sizes[0] === s) return; this.hpush('disp'); A.szToggle(m, s); m.dispSet = true; m.dirty = true; },
      setOrient(o) { const m = this.m; if (!this.canOrient || this.ori === o) return; this.hpush('disp'); m.orient = o; m.dispSet = true; m.dirty = true; if (m.vz && this.vzi) this.vzi.oriSet(o); }, /* 14P2: jeden zapisovač orientácie (panel, okno Zmena displeja; v úprave rozloženia aj jej história) */
      /* ---------- plátno, sekcie ---------- */
      q6Lk(p) { const P = this.q6P; return P && !P.K.my && !A.partChk(p.zones, {}, P).ok ? (this.q6Sec ? 'Bez sekcie partnera' : 'Zasahuje do plochy partnera') : ''; }, /* 14S1: text pri sekcii rozloženia */
      selectZ(id, auto) { const m = this.m; if (id && id === this.q6res) return; m.hot = ''; m.draw = false; m.sel = id; m.pickType = false; m.tpend = ''; m.auto = false; if (!auto) { if (m.lay) this.layUse(true); this.autoGal(id); } },
      /* 14k2 (F5) + 14L1 (rozh. 46): pri výbere obrázkovej/video sekcie a pri zmene obsahu na obrázok/video sa Galéria ukáže sama (aj v samostatnom editore) s ukážkou ťahania; 14M (D): otvorí sa vždy (aj po zavretí), ukážka len pri prvom automatickom otvorení v relácii editora */
      /* 14k2 (B-07): chybová lišta v päte nesmie byť zakrytá plávajúcim oknom (Galéria…): okná sa posunú nad ňu */
      tuckWins() { const m = this.m; const f = document.querySelector('.wz-foot-err') || document.querySelector('.wz-foot'); if (!m || !f) return; const top = f.getBoundingClientRect().top; document.querySelectorAll('.sn-win:not(.sn-docked)').forEach((e) => { const w = m.win[e.getAttribute('data-w')]; const r = e.getBoundingClientRect(); if (w && w.y !== null && r.bottom > top - 8) w.y = Math.max(8, Math.round(w.y - (r.bottom - top + 8))); }); },
      /* 14M (D): Galéria sa ukáže vždy, keď nie je otvorená (výber obrázkovej/video sekcie, zmena obsahu, prechod na snímku s obrázkom); ukážka ťahania len pri prvom automatickom otvorení v relácii editora; fokus neberie */
      isMediaSec(c) { return !!c && (c.type === 'image' || c.type === 'video'); },
      autoGal(id) { const m = this.m; if (m && this.isMediaSec(m.sec[id])) this.galShow(); },
      galShow() { const m = this.m; if (!m || m.step !== 2 || m.vz || m.win.gal.open) return; this.win('gal', true); const host = this.embed && S.pl ? S.pl : m; if (!host.galNudged) { host.galNudged = true; m.win.gal.nudge++; m.win.gal.auto = true; } },
      /* 14e (A F06): pravý panel nie je nikdy prázdny; pri vstupe do editora sa vyberie prvá prázdna sekcia (pri jedinej ona), inak prvá v poradí */
      autoSel() { const m = this.m; if (!m || m.sel || m.step !== 2 || !m.zs.length) return; const o = this.order; this.selectZ((o.find((q) => q.role !== 'pat' && this.blank(q)) || o[0]).id, true); m.auto = true; /* výber bez zásahu používateľa: Esc vo vloženom editore ho neberie ako rozpracovaný */ },
      deselect(e) { if (e && e.target.closest('.sn-z, .pw-disp, .sn-cvbar, .sn-hwbar')) return; this.m.sel = ''; this.m.hot = ''; }, /* 14L1: Upraviť rozloženie pod snímkou výber sekcie nezruší */
      nextSec() { const m = this.m; const o = this.order; if (!o.length) return; const i = o.findIndex((z) => z.id === m.sel); this.selectZ(o[(i + 1) % o.length].id); },
      zKey(e, z) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.selectZ(z.id); } },
      setType(t) {
        const m = this.m, id = m.sel; if (!id || this.secLock || !A.secOk(t === 'transit' ? 'departures' : t)) return; const old = m.sec[id]; /* 14Q7: typ podľa roly */ if (t === 'transit' && this.caps.led) t = 'departures'; /* 14Q4: LED má z cestovných poriadkov len odchody */ if (t === 'transit') { m.pickType = false; m.tpend = old && D.TRANSIT.includes(old.type) ? '' : id; return; } m.tpend = ''; if (old && old.type === t) { m.pickType = false; return; }
        this.hpush(); m.sec[id] = D.mkSection(t); if (t === 'image' || t === 'video') m.sec[id].props.noimg = true; m.pickType = false; m.dirty = true; m.repl = false; m.upErr = ''; this.$nextTick(() => this.panelTop()); if (t === 'image' || t === 'video') this.autoGal(id);
      },
      clearSec() {
        const m = this.m, id = m.sel; m.tpend = ''; if (!id || !m.sec[id] || this.secLock) return; this.hpush(); m.sec[id] = null; m.pickType = false; m.dirty = true;
      },
      /* ---------- plávajúce okná ---------- */
      initWins() { const m = this.m; if (!m || m.step !== 2) return; for (const k of ['sek', 'gal', 'disp', 'hw', 'lay']) { const w = m.win[k]; if (w.open && w.x === null) this.place(k); } },
      place(k) {
        const m = this.m, w = m.win[k]; const b = document.getElementById(WID[k]); let r = b ? b.getBoundingClientRect() : { right: 60, top: 140 };
        const n = ['sek', 'gal', 'disp', 'hw', 'lay'].filter((q) => q !== k && m.win[q].open && m.win[q].x !== null).length;
        const cv = document.querySelector('.pw-cv'); let top = cv ? cv.getBoundingClientRect().top + 6 : 8; w.x = A.winX(r.right + 14, WW[k]) + n * 12;
        /* 14M: pod 1500 px stojí okno nad pravým panelom – nezakryje blok Nastavenia snímky v playliste: pod ním, ak je tam miesto, inak nad plátnom */
        if (this.embed && innerWidth < 1500 && cv) { const dk = document.querySelector('.wz.embd #pl-dock'); const ps = !dk && document.querySelector('.pl-set'); let free = !dk; /* panel Snímky (Zo zoznamu) nahradil pravý panel: okno nad plátnom */
          if (ps) { const pb = ps.getBoundingClientRect().bottom, f = document.querySelector('.wz-foot'); const ft = f ? f.getBoundingClientRect().top : innerHeight; if (ft - pb - 16 >= 280) top = Math.max(top, pb + 8); else free = false; }
          if (!free) { w.x = Math.round(cv.getBoundingClientRect().left + 8 + n * 12); r = { top: 0 }; } }
        w.y = Math.round(Math.max(top, r.top - 8) + n * 12);
      },
      win(k, open) { const m = this.m; const w = m.win[k]; const ae = document.activeElement; const inWin = !!(ae && ae.closest && ae.closest('.sn-win[data-w="' + k + '"]')); /* audit 22 B8-01: fokus do okna pri otvorení z lišty, späť na ikonu pri zatvorení (aj Esc z okna) */ w.open = open === undefined ? !w.open : open; if (k === 'gal') w.auto = false; /* ukážka ťahania len pri automatickom otvorení */ if (k === 'gal' && w.open) this.hintG = false; if (w.open) { if (w.x === null || !w.moved) this.place(k); this.front(k); if (open === undefined) this.$nextTick(() => { const r = document.querySelector('.sn-win[data-w="' + k + '"]'); const f = r && r.querySelector('.sn-wh'); f && f.focus({ preventScroll: true }); /* hlavička okna: ďalší Tab je obsah okna, jednoznakové skratky lišty ostávajú funkčné */ }); } else if (open === undefined || inWin) this.$nextTick(() => { const b = document.getElementById(WID[k]); b && b.focus(); }); },
      front(k) { const w = this.m.win; const ks = Object.keys(w).filter((q) => q !== k).sort((x, y) => w[x].z - w[y].z); ks.forEach((q, i) => { w[q].z = i + 1; }); w[k].z = ks.length + 1; },
      move(k, p) { const w = this.m.win[k]; w.x = p.x; w.y = p.y; if (p.user) w.moved = true; },
      /* 14M: po rozbalení/zbalení bloku Nastavenia snímky v playliste sa otvorené okná, ktoré používateľ neposunul, umiestnia znova */
      rePlace() { const m = this.m; if (!m || m.step !== 2) return; for (const k of ['sek', 'gal', 'disp', 'hw', 'lay']) { const w = m.win[k]; if (w && w.open && !w.moved) this.place(k); } },
      /* ---------- galéria ---------- */
      zoneAt(x, y) { const e = document.elementFromPoint(x, y); const z = e && e.closest ? e.closest('.sn-z') : null; return z ? z.getAttribute('data-z') : ''; },
      assign(zid, it) {
        const m = this.m; if (!m.zs.some((z) => z.id === zid)) return; const want = it.t === 'vid' ? 'video' : 'image'; const old = m.sec[zid];
        this.hpush(); if (!old || old.type !== want) m.sec[zid] = D.mkSection(want);
        m.sec[zid].props.mid = it.id; delete m.sec[zid].props.noimg; m.repl = false; m.upErr = ''; m.sel = zid; m.pickType = false; m.dirty = true;
      },
      galClick(it) { if (this._noclick) return; const m = this.m; if (this.curHot) { if (this.curHot.look === 'img' && it.t === 'img') this.tSet('q1h', 'img', it.id); return; } if (!m.sel) return; this.assign(m.sel, it); },
      galDown(ev, it) {
        if (ev.button) return; const x0 = ev.clientX, y0 = ev.clientY; let drag = false;
        const mv = (e) => { if (!drag && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return; drag = true; this.gdrag = { it, x: e.clientX, y: e.clientY, z: this.zoneAt(e.clientX, e.clientY) }; };
        const up = (e) => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); const z = drag ? this.zoneAt(e.clientX, e.clientY) : ''; this.gdrag = null; if (drag) { this._noclick = true; setTimeout(() => { this._noclick = false; }, 0); if (z) this.assign(z, it); } };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      },
      mediaName(id) { const x = S.media.items.find((q) => q.id === id); return x ? x.name : ''; },
      dropMedia() { const c = this.cur; if (c) { this.hpush(); delete c.props.mid; c.props.noimg = true; this.m.dirty = true; this.m.repl = false; } },
      /* nahrávanie súboru (dropzone): formát a veľkosť podľa živej appky (obrázok PNG, JPG, PDF do 20 MB; video do 200 MB) */
      onFile(ev) { const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (f) this.handleFile(f); },
      onDrop(ev) { const m = this.m; m.dz = false; const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0]; if (f) this.handleFile(f); },
      handleFile(f) { if (!A.can('media')) return;
        const m = this.m, c = this.cur; if (!c || !UPL[c.type]) return; const u = UPL[c.type]; const ext = (f.name.split('.').pop() || '').toLowerCase();
        if (!u.ext.includes(ext)) { m.upErr = 'Súbor „' + f.name + '“ nemá podporovaný formát. Podporované: ' + u.fmt + '.'; return; }
        if (f.size > u.mb * 1048576) { m.upErr = 'Súbor „' + f.name + '“ má ' + A.fmtMB(f.size / 1048576) + ', maximum je ' + u.mb + ' MB.'; return; }
        m.upErr = ''; const id = 'u' + A.uid(); const img = u.t === 'img'; let thumb = ''; try { if (img && ext !== 'pdf') thumb = URL.createObjectURL(f); } catch (e) { /* bez náhľadu */ }
        const it = { id, by: A.meName(), name: f.name, t: u.t, f: '', sc: 'Plagat', dur: img ? null : '0:15', props: [['Typ', (img ? 'Obrázok ' : 'Video ') + ext.toUpperCase()], ['Veľkosť', A.fmtMB(f.size / 1048576)], ['Nahral', A.meShort() + ', ' + A.fmtD(Date.now())]], mb: f.size / 1048576, uses: [], isNew: true, thumb };
        S.media.items.unshift(it); S.v++; this.assign(m.sel, it);
      },
      /* ---------- HW tlačidlá ---------- */
      hwSet(i, k, v) { this.hpush('hw' + i + k); this.m.hwB[i][k] = v; this.m.hw = true; this.m.dirty = true; }, /* 14P2: úprava tlačidla na zariadení s HW tlačidlami ich uloží so snímkou */
      hwFit() { const m = this.m, n = this.caps.hwN; if (!n) return; this.hpush('hwn'); while (m.hwB.length < n) m.hwB.push({ l: HWL[m.hwB.length] || 'Tlačidlo', a: 'none', s: 0, snd: '' }); m.hwN = n; m.hw = true; m.dirty = true; },
      openHw(i) { const m = this.m; m.hwSel = i; this.win('hw', true); this.$nextTick(() => { const e = document.querySelector('.sn-win[data-w=hw] .sn-hb.sel input'); e && e.focus(); }); },
      soundList() { return S.media.items.filter((x) => x.t === 'aud'); },
      slideList() { return S.slides.filter((s) => !s.del && A.slOk(s) && s.id !== this.m.id).slice(0, 40); },
      /* ---------- 14L1: rozloženie snímky – výber (okno Vybrať rozloženie, panel novej snímky), úprava priamo na plátne (Upraviť rozloženie / Zrušiť / Uložiť rozloženie) ---------- */
      openVz(zid) { const m = this.m; if (!m.patId || m.vz) return; if (m.lay) this.layUse(true); m.vzSel = zid || (m.auto ? '' : m.sel) || ''; /* automatický výber sa do úpravy rozloženia neprenáša */ m.rz = zid || ''; m.vz = true; },
      vzCancel() { const m = this.m; m.vz = false; m.vzm = null; m.rz = ''; this.vzi = null; this.$nextTick(() => { const b = document.getElementById('sn-lay-ed'); b && b.focus(); }); },
      vzGo() { const v = this.vzi || this.$refs.vzr; if (v) v.emSave(); },
      /* pravítko pri sekcii: mimo úpravy rozloženia ju zapne (so sekciou vybranou), v úprave rozbalí/zbalí vlastnosti sekcie */
      rulGo(zid) { const m = this.m; if (!m.vz) { this.openVz(zid); return; } m.rz = m.rz === zid ? '' : zid; },
      vzType(z) { const s = this.vzi && this.vzi.realSec && this.vzi.realSec[z.id]; return s ? TLAB(s.type) : ''; },
      vzIc(z) { const s = this.vzi && this.vzi.realSec && this.vzi.realSec[z.id]; return s ? this.ic(s.type) : 'box'; },
      /* zmena rozloženia hotovej snímky: obsah sekcií sa prenesie podľa poradia (ako pri uložení upraveného rozloženia) */
      usePat(p) { const m = this.m; if (!p || p.id === m.patId || this.q6Lk(p)) return; this.hpush(); const oldZ = m.zs; m.sec = this.remap(m.sec, oldZ, p.zones); m.patId = p.id; A.snZones(); A.snAuto(); m.sel = ''; m.dirty = true; this.autoSel(); },
      patClick(p) { if (this.m.step === 2) { this.usePat(p); if (this.m.lay) this.layLeft = 10; } else this.pickPat(p); },
      /* nová snímka v playliste: zoznam rozložení v paneli sa bez voľby skryje o 10 s; pri ukázaní myšou alebo fokuse v paneli sa odpočet pozastaví (WCAG 2.2.1) */
      layStart() { this.layStop(); this.layLeft = 10; this._lp = null; this._li = setInterval(() => { const m = this.m; if (!m || !m.lay) { this.layStop(); return; } if (this.layHold) return; if (--this.layLeft <= 0) this.layUse(true); }, 1000); },
      layStop() { clearInterval(this._li); this._li = 0; },
      layUse(auto) { const m = this.m; if (!m) return; m.lay = false; this.layHold = false; this.layStop(); if (!auto) this.$nextTick(() => { const e = document.querySelector('.sn-panel .pwl-b, .sn-panel .sn-ty, .sn-panel button'); e && e.focus(); }); },
      layEdit() { this.layUse(true); this.openVz(); },
      /* odpočet sa pozastaví, až keď sa kurzor nad panelom naozaj pohne (≥ 4 px); kurzor stojaci na mieste po kliku na Novú snímku ho nezastaví */
      layMove(e) { if (!this.m || !this.m.lay || this.layHold) return; const p = this._lp; if (!p) { this._lp = { x: e.clientX, y: e.clientY }; return; } if (Math.abs(e.clientX - p.x) + Math.abs(e.clientY - p.y) >= 4) this.layHold = true; },
      layOut(e) { if (!e.currentTarget.contains(e.relatedTarget)) this.layHold = false; },
      /* playlist (rozh. 45): zmeny snímky sa zapíšu do pamäte pri odchode zo snímky, bez dialógu a bez uloženia na server; rozpracovaná úprava rozloženia sa použije */
      commitSl() { const m = this.m; if (!m || !m.ex) return false; if (m.vz && this.vzi) this.vzi.emSave(); if (!m.dirty) return false; this.persist(); m.done = null; return true; },
      remap(sec, oldZ, newZ) { const o = G.order(oldZ), n = G.order(newZ); const out = {}; n.forEach((z, i) => { out[z.id] = (o[i] && sec && sec[o[i].id]) || null; }); return out; },
      vzSave(zones, mv) { /* 14P2: mv = sekcie presunuté výmenou (obsah ide s nimi) */
        const m = this.m, pt = this.pat; const same = JSON.stringify(zones) === JSON.stringify(pt.zones);
        if (same) { this.vzCancel(); return; }
        if (this.embed) { const draft = !!(A.cow && pt.id > A.cow.n.pt); m.vzm = { zones, mv, name: pt.name + ' (úprava)', drop: [], dropO: 0, err: '' }; this.vzApply(draft ? 'over' : 'new'); return; } /* 14L1: koncept rozloženia patrí len tejto snímke (src = pôvodné) */
        const kept = (sec, oldZ) => { const r = G.remapById(sec, oldZ, zones, mv); return G.order(oldZ).filter((z) => sec && sec[z.id] && r[z.id] !== sec[z.id]).map((z) => sec[z.id]); }; /* 14M: obsah sa stratí len pri zaniknutej alebo presunutej sekcii */ const drop = kept(m.sec, m.zs);
        const dropO = this.vzUse.map((s) => ({ s, d: kept(s.sections || {}, pt.zones).length })).filter((x) => x.d);
        m.vzm = { zones, mv, name: pt.name + ' (úprava)', drop: drop.map((s) => TLAB(s.type)), dropO: dropO.length, err: '' };
      },
      vzApply(mode, how) {
        const m = this.m, pt = this.pat, z = m.vzm; if (!z) return;
        const hdr = z.zones.some((q) => q.role === 'hl'), ftr = z.zones.some((q) => q.role === 'pat');
        const oldSec = A.clone(m.sec), oldZ = A.clone(m.zs), oldPat = m.patId;
        if (mode === 'new') {
          if (z.name.trim()) this.hpush();
          const nm = z.name.trim(); if (!nm) { z.err = 'Zadajte názov nového rozloženia.'; this.$nextTick(() => { const i = document.getElementById('vz-nm'); i && i.focus(); }); return; }
          const np = { id: S.patterns.length + 1, name: nm, size: m.sizes[0], sizes: m.sizes.slice(), orient: m.orient, kind: pt.kind, touch: pt.touch, template: false, del: false, zones: z.zones, hdr, ftr }; if (this.embed) { np.src = pt.src || pt.id; if (z.mv && z.mv.length) np.mv = z.mv.slice(); } /* 14P2: presunuté sekcie pre prenos obsahu ďalších snímok pri uložení playlistu (applyCfl) */
          S.patterns.push(np); m.hist[m.hist.length - 1].ov = { np }; m.sec = G.remapById(m.sec, oldZ, z.zones, z.mv); m.patId = np.id; A.snZones(); m.sel = ''; S.v++; m.dirty = true;
        } else {
          A.cowPt(pt); this.vzUse.forEach((x) => A.cowSl(x)); const bak = A.clone({ zones: pt.zones, hdr: pt.hdr, ftr: pt.ftr }); const others = this.vzUse.map((s) => ({ s, sec: A.clone(s.sections || {}) }));
          const aft = others.map((x) => ({ s: x.s, sec: G.remapById(x.sec, pt.zones, z.zones, z.mv) }));
          this.hpush('', { pt, before: { pt: A.clone(bak), others: others.map((x) => ({ s: x.s, sec: x.sec })) }, after: { pt: { zones: A.clone(z.zones), hdr, ftr }, others: aft } });
          others.forEach((x, i) => { x.s.sections = aft[i].sec; });
          m.sec = G.remapById(m.sec, oldZ, z.zones, z.mv); Object.assign(pt, { zones: z.zones, hdr, ftr }); if (this.embed && pt.src && z.mv && z.mv.length) pt.mv = [...new Set((pt.mv || []).concat(z.mv))]; A.snZones(); m.sel = ''; S.v++; m.dirty = true;
        }
        m.vzm = null; this.vzCancel();
      },
      /* ---------- playlisty ---------- */
      plMiest(p) { return A.plAssigns(p.id).length; },
      isMember(p) { const m = this.m; return m.isNew ? m.pend.includes(p.id) : A.plItems(p).some((x) => x.slide === m.id); },
      togglePl(p) { if (!A.can('plScreens') || A.plAll(p)) return; /* 14Q5: playlist pre všetky displeje sa skladá v editore playlistu (displej) */ if (this.isMember(p)) { this.rmPl(p); return; } const m = this.m; if (m.isNew) { m.pend = m.pend.concat(p.id); m.dirty = true; return; } p.slides.push({ slide: m.id, sec: 15 }); S.v++; },
      rmPl(p) {
        const m = this.m; if (m.isNew) { m.pend = m.pend.filter((x) => x !== p.id); return; }
        const j = p.slides.findIndex((x) => x.slide === m.id); if (j < 0) return; p.slides.splice(j, 1); S.v++;
      },
      /* ---------- krok späť / vpred: obsah a typ sekcií, displej, HW tlačidlá, vzor ---------- */
      snap() { const m = this.m; return JSON.stringify({ sec: m.sec, hots: m.hots, apex: m.apex, apexT: m.apexT, patId: m.patId, size: m.size, sizes: m.sizes, orient: m.orient, touch: m.touch, hw: m.hw, hwN: m.hwN, hwB: m.hwB }); },
      hpush(key, ov) { const m = this.m; const now = Date.now(); if (key && key === m.hk && now - m.ht < 1500 && !ov) { m.ht = now; return; } m.hist.push({ st: this.snap(), ov: ov || null }); if (m.hist.length > 100) m.hist.shift(); m.fut = []; m.hk = key || ''; m.ht = now; },
      restore(js) { const m = this.m; const o = JSON.parse(js); Object.assign(m, { sec: o.sec, hots: o.hots || [], apex: o.apex || A.apexDef(), apexT: !!o.apexT, patId: o.patId, size: o.size, sizes: o.sizes, orient: o.orient, touch: o.touch, hw: o.hw, hwN: o.hwN, hwB: o.hwB }); A.snZones(); if (m.sel && !m.zs.some((z) => z.id === m.sel)) m.sel = ''; if (m.hot && !m.hots.some((h) => h.id === m.hot)) m.hot = ''; if (!m.hw) m.win.hw.open = false; m.dirty = true; m.hk = ''; },
      applyOv(ov, w) { const x = ov[w]; Object.assign(ov.pt, A.clone(x.pt)); x.others.forEach((o) => { o.s.sections = A.clone(o.sec); }); S.v++; },
      undo() { const m = this.m; if (!m.hist.length) return; const e = m.hist.pop(); m.fut.push({ st: this.snap(), ov: e.ov }); if (e.ov) { if (e.ov.np) { e.ov.np.del = true; S.v++; } else if (e.ov.sub) { const h = this.host(); h && h.subToggle(e.ov.sub, false); } else this.applyOv(e.ov, 'before'); } this.restore(e.st); },
      redo() { const m = this.m; if (!m.fut.length) return; const e = m.fut.pop(); m.hist.push({ st: this.snap(), ov: e.ov }); if (e.ov) { if (e.ov.np) { e.ov.np.del = false; S.v++; } else if (e.ov.sub) { const h = this.host(); h && h.subToggle(e.ov.sub, true); } else this.applyOv(e.ov, 'after'); } this.restore(e.st); },
      /* ---------- názov v hornej lište ---------- */
      startName() { const m = this.m; this.nmDraft = m.name; this.editName = true; this.$nextTick(() => { const i = this.$refs.nmi; if (i) { i.focus(); i.select(); } }); },
      nmCancel(f) { this.editName = false; this.nmErr = false; if (f) this.$nextTick(() => { const b = document.getElementById('sn-nm'); b && b.focus(); }); /* 14h2ab (B4): po Enter/Esc fokus späť na názov */ },
      nmCommit(f) { if (!this.editName) return; const m = this.m; const v = this.nmDraft.trim(); if (!v) { this.nmErr = true; return; } /* 14h2c (B12): prázdny názov = chyba pri poli, nie tichý návrat */ this.editName = false; this.nmErr = false; if (f) this.$nextTick(() => { const b = document.getElementById('sn-nm'); b && b.focus(); }); /* 14h2ab (B4): po Enter/Esc fokus späť na názov */ if (v !== m.name) { m.name = v; m.nmPrev = v; m.dirty = true; } },
      nmInput(ev) { const m = this.m; m.name = ev.target.value; m.dirty = true; m.nmErr = !m.name.trim(); if (!m.nmErr) m.nmPrev = m.name; },
      nmBlur() { const m = this.m; if (!m.name.trim()) { m.name = m.nmPrev; m.nmErr = false; } },
      /* ---------- klávesy ---------- */
      key(e) {
        const m = this.m; if (!m || m.done || m.vz || m.vzm || S.palette || S.ai || S.leave || m.step !== 2 || document.querySelector('.confirm-ov')) return; const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
        const mod = e.ctrlKey || e.metaKey; const k = e.key.toLowerCase();
        if (mod && k === '0') { e.preventDefault(); this.fitNow(); return; }
        if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? this.redo() : this.undo(); return; }
        if (mod && k === 'y') { e.preventDefault(); this.redo(); return; }
        if (mod || e.altKey) return;
        if (!A.inEd(t) && e.key !== 'Escape') return; /* 14g3 (B F01, WCAG 2.1.4): jednoznakové skratky len pri fokuse v editore (Esc je mimo pravidla) */
        /* skratky ľavej lišty podľa fyzickej klávesy (nezávislé od jazyka klávesnice) */
        const c = e.code, SC = { KeyS: 'sek', KeyG: 'gal', KeyD: 'disp' };
        if (SC[c]) { e.preventDefault(); this.win(SC[c]); return; }
        if (c === 'KeyE') { e.preventDefault(); this.win('lay'); return; }
        if (c === 'KeyH') { e.preventDefault(); if (this.hwOn) this.win('hw'); return; }
        if (c === 'KeyK') { e.preventDefault(); if (this.touchOn) (m.draw ? this.drawCancel() : this.drawStart()); return; }
        if (c === 'KeyT') { e.preventDefault(); if (this.sel1) m.pickType = true; return; }
        if (c === 'Delete' || c === 'Backspace') { e.preventDefault(); if (this.cur && !m.auto) this.clearSec(); /* 14e: sekcia vybraná len automaticky pri vstupe (m.auto) sa klávesom nemaže, najprv ju musí používateľ sám vybrať */ return; }
        if (k === '+' || k === '=') { e.preventDefault(); this.zoomTo(1); } else if (k === '-') { e.preventDefault(); this.zoomTo(-1); }
        else if (k === 'escape') { if (m.draw) { this.drawCancel(); return; } if (m.hot) { m.hot = ''; return; } if (m.lay) { this.layUse(); return; } m.sel = ''; m.pickType = false; }
      },
      /* ---------- uloženie ---------- */
      /* zápis snímky do S.slides (spoločné pre samostatný editor a vložený editor v playliste) */
      persist(copy) {
        const m = this.m; const ex = copy ? null : m.ex;
        const secs = {}; m.zs.forEach((z) => { secs[z.id] = m.sec[z.id] ? A.clone(m.sec[z.id]) : null; });
        const ctrl = this.ctrl;
        const data = { name: copy ? this.name + ' (kópia)' : this.name, patternId: m.patId, size: A.szPrim(ex && ex.size, m.sizes), sizes: m.sizes.slice(), orient: m.orient, span: A.spanOf(m) ? A.clone(m.span) : undefined, dev: m.dev || undefined, devDisp: m.dev ? m.devDisp : undefined, ctrl, touch: m.touch, hw: m.hw ? true : null, hwBtns: m.hw ? A.clone(m.hwB.slice(0, m.hwN)) : null, sections: secs, hots: m.hots.length ? A.clone(m.hots) : undefined, apex: m.apexT ? A.clone(m.apex) : undefined, updated: Date.now(), author: A.meName() };
        S.ctx.snLast = { size: A.szPrim(m.size, m.sizes), sizes: m.sizes.slice(), orient: m.orient };
        let sl, msg;
        if (ex) { A.cowSl(ex); sl = ex; const bak = A.clone(sl); Object.assign(sl, data); msg = { t: 'Snímka „' + sl.name.slice(0, 40) + '“ je ' + 'uložená.', u: () => { Object.keys(sl).forEach((k) => { delete sl[k]; }); Object.assign(sl, bak); S.v++; } }; }
        else { sl = Object.assign({ id: S.slides.length + 1, tags: [], template: false, idleBack: true, addTo: [] }, data); S.slides.push(sl); sl = S.slides[S.slides.length - 1]; const s2 = sl; msg = { t: 'Snímka „' + sl.name.slice(0, 40) + '“ je ' + 'vytvorená.', u: () => { s2.del = true; S.v++; } }; }
        const made = []; if (m.isNew) m.pend.forEach((i) => { const p = S.playlists[i - 1]; if (p && !p.slides.some((x) => x.slide === sl.id)) { const it = { slide: sl.id, sec: 15 }; p.slides.push(it); made.push([p, it]); } });
        let np = null; if (m.newOn && m.newName.trim()) { np = { id: S.playlists.length + 1, name: m.newName.trim(), size: m.sizes[0], sizes: m.sizes.slice(), def: false, loop: true, slides: [{ slide: sl.id, sec: 15 }], created: Date.now(), author: A.meName() }; S.playlists.push(np); }
        S.v++; m.dirty = false; m.done = { id: sl.id };
        return { sl, msg, made, np };
      },
      async save(to) {
        const m = this.m; if (m.busy) return; /* 14g3 (B F03): tlačidlo ostáva v fokuse (aria-disabled), druhý klik sa ignoruje */ m.touched = true; if (!this.valid0()) { m.step = 0; this.$nextTick(A.focusErr); return; }
        if (!this.name) { this.plDlg = false; this.startName(); return; } /* prázdny názov: zostane editor, otvorí sa úprava názvu v hlavičke */
        if (m.newOn && !m.newName.trim()) { this.plDlg = true; this.$nextTick(() => { const i = document.getElementById('sn-npn'); i && i.focus(); }); return; }
        m.err = false; m.busy = true; await new Promise((r) => setTimeout(r, 450)); m.busy = false;
        if (!A.save()) { m.err = true; m.errTo = to; this.$nextTick(A.focusSave); return; } /* 14e (B F05): simulované zlyhanie (S.failNext), údaje ostávajú v editore */
        const { sl, msg, made, np } = this.persist();
        const undo = msg.u; A.toast(msg.t + (np ? ' Vznikol playlist „' + np.name.slice(0, 40) + '“.' : ''), A.isPartner() ? { undo: () => { S.ctx.lib = { seg: 'snimky', send: sl.id }; A.go('obsah-snimky'); }, label: 'Poslať na schválenie' } : { undo: () => { undo(); made.forEach(([p, it]) => { const j = p.slides.indexOf(it); if (j >= 0) p.slides.splice(j, 1); }); if (np) np.del = true; S.v++; } }); /* 14Q7: partner pošle snímku na schválenie do svojej plochy */
        const back = S.edRet; S.edRet = null;
        if (to) A.go(to, true);
        else if (back === 'nasadit' && S.wiz) { S.wiz.newSlide = sl.id; S.wiz.mode = 'new'; A.go('nasadit', true); }
        else if (back) A.go(back, true); else { S.justSaved = { kind: 'sn', id: sl.id }; S.ctx.lib = { seg: 'snimky' }; A.go('obsah', true); }
        S.sn = null;
      },
      leaveInfo() {
        const m = this.m; const nm = this.name || 'Nová snímka'; const ok = this.valid0() && !!this.name;
        return { text: (m.isNew ? 'Snímka „' + nm + '“ ešte nie je uložená.' : 'Úpravy snímky „' + nm + '“ nie sú uložené.') + ' Uložiť ju uloží, Zahodiť zmeny ich zruší.', note: '', ok, why: !this.valid0() ? 'Najprv vyberte rozloženie snímky.' : !this.name ? 'Zadajte názov snímky.' : '' };
      }
    },
    template: `
<div class="wz pwz snz" :class="{embd:embed}" v-if="m">
  <error-state v-if="stOn&&S.listErr" title="Snímku sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Vaše údaje sa nezmenili.</error-state>
  <loading-state v-else-if="stOn&&S.listBusy" :n="4" kind="row"></loading-state>
  <template v-else-if="!m.done">
  <section class="wz-body" :class="{pwfull:m.step===2}">
    <p class="wz-err" id="wz-err" tabindex="-1" role="alert" v-if="m.touched&&why"><ic n="alert" :s="16"></ic>{{ why }}</p>
    <!-- 3 EDITOR -->
    <div v-if="m.step===2" class="pw-ed sn-ed" :class="[{tbl:tbOn,'sn-vz':m.vz},m.vz&&S.pw?'tool-'+S.pw.tool:'']">
      <template v-if="!m.vz">
      <div class="pw-tools" role="toolbar" aria-orientation="vertical" aria-label="Nástroje snímky">
        <div class="pw-tg" role="group" aria-label="Všeobecné akcie"><pw-tool id="snt-sek" v-bind="K.sek" :on="m.win.sek.open" @go="win('sek')"></pw-tool><pw-tool id="snt-gal" v-bind="K.gal" :on="m.win.gal.open" :pulse="hintG" :lab="hintG?'Galéria':''" @go="win('gal')"></pw-tool><pw-tool id="snt-vz" v-if="A.can('pattern')" v-bind="K.vz" :on="m.win.lay.open" @go="win('lay')"></pw-tool><pw-tool id="snt-disp" v-bind="K.disp" :on="m.win.disp.open" @go="win('disp')"></pw-tool><pw-tool v-if="hwOn" id="snt-hw" cls="hw" v-bind="K.hw" :on="m.win.hw.open" :pulse="hwFl" @go="win('hw')"></pw-tool><pw-tool id="snt-hot" v-bind="K.hot" :on="m.draw" :off="!touchOn" :why="touchWhy" @go="m.draw?drawCancel():drawStart()"></pw-tool></div>
        <div class="pw-tg pw-tsel" role="group" aria-label="Nástroje pre vybranú sekciu"><pw-tool up id="snt-type" v-bind="K.type" :off="!sel1||secLock" :why="secLock?'Sekciu tohto typu upravuje moderátor alebo administrátor.':'Najprv vyberte sekciu'" @go="m.pickType=true"></pw-tool><pw-tool up id="snt-clr" v-bind="K.clr" :off="!cur||secLock" :why="secLock?'Sekciu tohto typu upravuje moderátor alebo administrátor.':sel1?'Sekcia je prázdna':'Najprv vyberte sekciu'" @go="clearSec"></pw-tool></div>
        <div class="pw-tg pw-thist" role="group" aria-label="Späť a vpred"><pw-tool up id="snt-undo" v-bind="K.undo" :off="!m.hist.length" why="Nie je čo vrátiť." @go="undo"></pw-tool><pw-tool up id="snt-redo" v-bind="K.redo" :off="!m.fut.length" why="Nie je čo zopakovať." @go="redo"></pw-tool></div>
      </div>
      <div class="pw-top"><button type="button" class="btn btn-sm btn-white" id="sn-back" v-if="m.isNew" :disabled="m.busy" title="Späť na výber začiatku snímky" @click="back"><ic n="chl" :s="16"></ic>Späť</button><div class="pw-nm"><template v-if="!editName"><button type="button" class="pw-nmb" id="sn-nm" @click="startName" :aria-label="(m.name||'Bez názvu')+', premenovať'" title="Kliknutím premenujete snímku"><b class="ell">{{ m.name||'Bez názvu' }}</b><ic n="edit" :s="16"></ic></button></template><input v-else ref="nmi" id="sn-nmi" class="inp sm pw-nmi" :value="nmDraft" aria-label="Názov snímky" :class="{'is-err':nmErr}" :aria-invalid="nmErr?'true':null" maxlength="80" @input="nmDraft=$event.target.value;nmErr=false" @blur="nmCommit()" @keydown.enter.prevent="nmCommit(true)" @keydown.esc.stop="nmCancel(true)"><span class="err nm-err" v-if="nmErr" role="alert"><ic n="alert" :s="14"></ic>Zadajte názov snímky.</span></div>
        <size-view :sizes="m.sizes" v-model="m.size" :warn="szWarn"></size-view><div class="pw-zm" role="group" aria-label="Priblíženie"><button class="icon-btn sq sm" aria-label="Oddialiť" title="Oddialiť (−)" @click="zoomTo(-1)"><ic n="minus" :s="18"></ic></button><b class="pw-zv" aria-live="polite">{{ zoomPct }} %</b><button class="icon-btn sq sm" aria-label="Priblížiť" title="Priblížiť (+)" @click="zoomTo(1)"><ic n="plus" :s="18"></ic></button><button class="btn btn-sm btn-white" :class="{on:fitOn}" @click="fitNow" title="Prispôsobiť oknu (Ctrl+0)" aria-label="Prispôsobiť oknu"><ic n="fit" :s="16"></ic><span class="pw-fl">Prispôsobiť</span></button></div><span class="pw-brk" aria-hidden="true"></span><ed-tbl :on="tbOn"></ed-tbl><ed-help kind="sn" :emb="!!embed"></ed-help></div>
      <div class="pw-blank" aria-hidden="true"></div>
      <div class="pw-cv sn-cv" ref="cv" @pointerdown="deselect">
        <div class="q6-top" ref="q6t" v-if="q6L" @pointerdown.stop><p class="note info sz-note s1-lock" id="s1-lock" role="note"><ic n="lock" :s="16"></ic><span><template v-if="q6res">Sekcia {{ q6L.a.zones.join(', ') }} je zamknutá. {{ A.partLockT(q6L.a) }}. Snímka je v playliste „{{ q6L.pl.name }}“. Mení ju len partner.</template><template v-else>Snímka je v playliste „{{ q6L.pl.name }}“, ktorý zdieľa sekciu {{ q6L.a.zones.join(', ') }} rozloženia „{{ q6L.a.pattern.name }}“ s partnerom {{ q6L.a.partner }}. Snímka túto sekciu nemá – vyberte rozloženie so sekciou partnera.</template><template v-if="A.can('share')"><!-- 14S4 (rozh. 123): playlist, kvôli ktorému je sekcia zamknutá --> <a class="linkbtn" id="s1-lock-share" :href="A.href('nastavenia-zdielanie')">Zdieľanie ›</a></template></span></p></div><!-- 14S1 (rozh. 114): zámok sekcie partnera v samostatnom editore -->
        <div class="q6-top" ref="q6t" v-if="q6" @pointerdown.stop><button type="button" class="q6-bar" id="q6-bar" :title="q6.bar" :aria-expanded="String(!!q6.pane)" aria-controls="q6-pane" @click="q6.pane?q6.close():q6.open()"><ic n="users" :s="18"></ic><span class="q6-bt">{{ q6.bar }}</span><ic :n="q6.pane?'x':'chr'" :s="16"></ic></button>
          <div class="q6-ban" id="q6-ban" role="status" v-if="q6.ban"><ic n="alert" :s="18"></ic><span class="q6-btx"><b>{{ q6.ban }}</b> {{ q6.why }}</span><span class="q6-bb"><button type="button" class="btn btn-sm btn-white" id="q6-fit-cur" v-if="q6.cur" @click="q6.fit(q6.sel)">{{ q6.sec?'Použiť rozloženie so sekciou partnera':'Prispôsobiť túto' }}</button><button type="button" class="btn btn-sm btn-white" id="q6-fit" @click="q6.fit()">{{ q6.sec?'Použiť pre všetky':'Prispôsobiť všetky' }}</button></span><!-- 14S1: texty pri sekcii rozloženia --></div>
          <p class="note warn sz-note" id="q6-hotm" role="status" v-if="q6Hots.length"><ic n="alert" :s="16"></ic><span>{{ q6Hots.length===1?'Dotyková plocha „'+q6Hots[0].name+'“ zasahuje':'Dotykové plochy '+q6Hots.map((h)=>'„'+h.name+'“').join(', ')+' zasahujú' }} do plochy partnera – na displeji ich plocha partnera prekryje. Posuňte ich mimo plochy.</span></p></div>
        <div class="pw-stage"><div class="pw-wrap">
          <div class="pw-rt" :style="q6Ext&&q6Ext.side==='left'?{width:dispPx.width,marginLeft:'calc(3px + '+q6Ext.px+'px)'}:{width:dispPx.width}" aria-hidden="true"><div v-for="(g,i) in rulerX" :key="'x'+i" class="pw-rs" :class="{sel:g.sel}" :style="{left:g.a+'%',width:(g.b-g.a)+'%'}" :title="g.t"><template v-if="g.px>=44"><b>{{ g.pct }} %</b><small>{{ g.pxv }} px</small></template><b v-else-if="g.px>=34">{{ g.pct }} %</b></div></div>
          <div class="pw-rl" :style="q6Ext&&q6Ext.side==='top'?{height:dispPx.height,marginTop:'calc(3px + '+q6Ext.px+'px)'}:{height:dispPx.height}" aria-hidden="true"><div v-for="(g,i) in rulerY" :key="'y'+i" class="pw-rs" :class="{sel:g.sel}" :style="{top:g.a+'%',height:(g.b-g.a)+'%'}" :title="g.t"><template v-if="g.px>=30"><b>{{ g.pct }} %</b><small>{{ g.pxv }} px</small></template><b v-else-if="g.px>=15">{{ g.pct }} %</b></div></div>
          <div class="pw-bezel" :style="q6Bez"><div class="pw-disp sn-disp" ref="disp" :style="dispPx"><disp :slide="view" :size="m.size"></disp>
            <div v-for="z in cvZs" :key="z.id" class="sn-z" :class="[colorOf(z),{sel:m.sel===z.id,empty:blank(z),drop:gdrag&&gdrag.z===z.id,'r1-zm':isMediaSec(m.sec[z.id])}]" :style="zStyle(z)" :data-z="z.id" role="button" tabindex="0" :aria-pressed="String(m.sel===z.id)" :aria-label="label(z)+', '+(typeOf(z)||'prázdna sekcia')+', '+pxTxt(z)" :title="label(z)+' · '+(typeOf(z)||'prázdna')+' · '+pxTxt(z)" @click="selectZ(z.id)" @keydown="zKey($event,z)">
              <span class="sn-zt" v-if="blank(z)&&zFits(z)===2&&m.sel!==z.id">{{ m.sec[z.id]?'Vyberte súbor':'Kliknite sem pre nastavenie obsahu' }}</span><span class="sn-zt n" v-else-if="blank(z)&&zFits(z)===1">{{ shortLabel(z) }}</span>
              <span class="pw-tab" v-if="m.sel===z.id&&zFits(z)>=1">{{ label(z) }}</span>
              <span class="sn-lsz" v-if="lsoZ(z)" aria-hidden="true"><span><ic n="lock" :s="14"></ic>Len pre snímku na šírku</span></span>
              <span class="q1-zt" v-if="zTouch(z)" title="Sekcia reaguje na dotyk"><ic n="bolt" :s="12"></ic>dotyk</span>
            </div>${HOTLAYER}<button type="button" class="q6-cvpa" :class="'k-'+q6P.K.k" v-if="q6P" id="q6-cvpa" :style="q6Box" :aria-label="'Plocha partnera '+q6P.a.partner+', zamknutá – nedá sa vybrať, presunúť ani zmeniť. '+(q6Sec?A.partLockT(q6P.a)+'. ':'')+(q6?'Otvoriť panel plochy partnera.':'')" :title="'Plocha partnera · '+q6P.a.partner+' – zamknutá, nedá sa vybrať, presunúť ani zmeniť'+(q6Sec?'. '+A.partLockT(q6P.a):'')" @pointerdown.stop @click.stop="q6&&q6.open()"><!-- 14S1: text zámku sekcie, samostatný editor panel nemá --><span class="q6-in" aria-hidden="true" v-html="q6Mini"></span><span class="q6-tag"><ic n="lock" :s="12"></ic>Plocha partnera · {{ q6P.a.partner }}</span></button></div></div>
          <div v-if="hwOn" class="sn-hwbar" :class="{flash:hwFl}" role="group" aria-label="HW tlačidlá displeja"><button v-for="(b,i) in hwBar" :key="i" type="button" :class="{sel:m.win.hw.open&&m.hwSel===i}" :title="'Nastaviť HW tlačidlo '+(i+1)" :aria-label="'HW tlačidlo '+(i+1)+': '+b.l+', otvoriť nastavenie'" @click="openHw(i)"><b>{{ i+1 }}</b>{{ b.l }}</button></div>
          <div class="sn-cvbar" :class="{'q1-2':touchOn}" role="group" aria-label="Rozloženie snímky"><button type="button" class="btn btn-sm btn-white" id="sn-lay-ed" v-if="A.can('pattern')" :disabled="!m.patId" :title="'Rozloženie „'+(pat?pat.name:'')+'“: sekcie, rozmery a okraje'" @click="openVz()"><ic n="edit" :s="16"></ic>Upraviť rozloženie</button><button type="button" class="btn btn-sm btn-white" id="q1-draw-b" v-if="touchOn" :aria-pressed="String(m.draw)" :aria-label="m.draw?'Zrušiť kreslenie':'Nakresliť dotykovú plochu'" :title="m.draw?'Zrušiť kreslenie (Esc)':'Nakresliť dotykovú plochu (K): potiahnite myšou na snímke'" @click="m.draw?drawCancel():drawStart()"><ic :n="m.draw?'x':'bolt'" :s="16"></ic>{{ drawLab }}</button></div>
          <p class="sn-spanh q1-subrow" id="q1-subrow" v-if="embed&&embed.subOf"><button type="button" class="linkbtn" id="q1-sub-back" @click="subGo(embed.subOf.i)">‹ Späť na snímku {{ embed.subOf.no }}</button> <span>· {{ embed.subOf.by }}</span></p>
          <p class="sn-spanh" id="sn-spanh" v-if="spanHint"><ic n="grid" :s="14"></ic>{{ spanHint }}</p>
        </div></div>
      </div>
      </template>
      <v-vzor v-else ref="vzr" :embed="vzEmbed" @save="vzSave" @cancel="vzCancel" @ready="vzi=$event"><template #below><div class="sn-cvbar" role="group" aria-label="Úprava rozloženia"><button type="button" class="btn btn-sm btn-white" id="sn-lay-cancel" title="Vráti rozloženie, aké bolo pred úpravou" @click="vzCancel"><ic n="x" :s="16"></ic>Zrušiť</button><button type="button" class="btn btn-sm btn-green" id="sn-lay-save" :title="vzNote" @click="vzGo"><ic n="save" :s="16"></ic>Uložiť rozloženie</button></div></template></v-vzor>
      <template v-if="embed&&embed.dock"><slot name="panel"></slot></template>
      <aside v-else class="pw-panel sn-panel" :aria-label="q6&&q6.pane?'Panel plochy partnera':'Panel sekcie'" @pointermove="layMove" @mouseleave="layHold=false;_lp=null" @focusin="layHold=!!m.lay" @focusout="layOut"><div class="pw-pb"><template v-if="q6&&q6.pane"><slot name="part"></slot></template><template v-else>
        <slot name="plset" v-if="!m.lay&&!m.vz"></slot>
        <ori-ctl v-if="!m.lay" :v="ori" :lock="canOrient?'':caps.ori.why" :note="oriNote" @set="setOrient"></ori-ctl>
        <section class="pw-blk sn-lay" v-if="m.lay" aria-labelledby="sn-h-lay"><h2 class="pw-bh" id="sn-h-lay">Rozloženie novej snímky<span class="pw-bs">{{ pat?pat.name:'' }}</span></h2>
          <p class="sn-layq"><button type="button" class="btn btn-sm btn-green" id="sn-lay-use" @click="layUse()"><ic n="check" :s="16"></ic>Použiť aktuálne</button><span>alebo ho</span><button type="button" class="linkbtn" id="sn-lay-edit" @click="layEdit">upraviť</button></p>
          <p class="sm muted sn-layt" id="sn-lay-t" role="timer"><span class="sn-layb" aria-hidden="true"><i :class="{hold:layHold}" :style="{transform:'scaleX('+(layLeft/10)+')'}"></i></span>{{ layHold?'Zoznam ostane otvorený, kým ste v paneli.':'Zoznam sa skryje o '+layLeft+' s, potom sa ukážu sekcie snímky.' }}</p>
          ${PATGAL('-l')}</section>
        <template v-else-if="m.vz&&vzi">
          <section class="pw-blk sn-ov" v-if="!vzi.sel1" aria-labelledby="sn-h-ov"><h2 class="pw-bh" id="sn-h-ov">Sekcie snímky<span class="pw-bs">{{ A.secTxt(vzi.m.zs) }}</span></h2>
            <p class="sm muted" id="sn-ov-info">Kliknite na sekciu na plátne. Rozmery a okraje sekcie sú pod ikonou pravítka.</p>
            <ul class="pw-ls sn-ls sn-rls" :aria-label="'Zoznam sekcií, '+vzi.m.zs.length"><li v-for="z in vzi.sorted" :key="z.id" :data-lz="z.id" :class="[colorOf(z),{sel:vzi.isSel(z)}]"><div class="sn-rrow"><button type="button" class="pwl-b" @click="vzi.select(z.id,false)"><i class="pwl-d"></i><span class="ell">{{ vzi.label(z) }}</span><small :class="{'o-t':!vzType(z)}">{{ vzType(z)||'prázdna' }}</small></button><button type="button" class="icon-btn sq sm sn-rul" :id="'sn-rul-'+z.id" :class="{on:m.vz&&m.rz===z.id}" :aria-expanded="String(!!(m.vz&&m.rz===z.id))" :aria-controls="m.vz&&m.rz===z.id?'sn-rul-b':null" :aria-label="'Rozmery a okraje sekcie '+vzi.label(z)" :title="m.vz?'Rozmery, okraje a zarovnanie sekcie':'Upraviť rozloženie: rozmery a okraje sekcie'" @click="rulGo(z.id)"><ic n="ruler" :s="16"></ic></button></div><div class="sn-rulb" id="sn-rul-b" v-if="m.rz===z.id"><pw-props :vz="vzi" :z="z"></pw-props></div></li></ul></section>
          <section class="pw-blk" v-else aria-labelledby="sn-h-typ"><div class="pw-bhr"><h2 class="pw-bh" id="sn-h-typ">{{ vzi.label(vzi.sel1) }}<span class="pw-bs">{{ vzi.pxTxt(vzi.sel1) }}</span></h2></div>
            <div class="sn-cur"><span class="sn-cti"><ic :n="vzIc(vzi.sel1)" :s="22"></ic></span><div class="grow"><b>{{ vzType(vzi.sel1)||'Prázdna sekcia' }}</b><small class="muted" id="sn-chtype-why">Obsah zmeníte po uložení alebo zrušení úpravy rozloženia.</small></div><button type="button" class="btn btn-sm btn-white" id="sn-chtype" aria-disabled="true" aria-describedby="sn-chtype-why">Zmeniť obsah</button><button type="button" class="icon-btn sq sm sn-rul" :id="'sn-rul-'+vzi.sel1.id" :class="{on:m.vz&&m.rz===vzi.sel1.id}" :aria-expanded="String(!!(m.vz&&m.rz===vzi.sel1.id))" :aria-controls="m.vz&&m.rz===vzi.sel1.id?'sn-rul-b':null" :aria-label="'Rozmery a okraje sekcie '+vzi.label(vzi.sel1)" :title="m.vz?'Rozmery, okraje a zarovnanie sekcie':'Upraviť rozloženie: rozmery a okraje sekcie'" @click="rulGo(vzi.sel1.id)"><ic n="ruler" :s="16"></ic></button></div>
            <div class="sn-rulb" id="sn-rul-b" v-if="m.rz===vzi.sel1.id"><pw-props :vz="vzi" :z="vzi.sel1"></pw-props></div></section>
        </template>
        ${HOTP}
        <template v-else-if="!sel1"><section class="pw-blk sn-ov" aria-labelledby="sn-h-ov"><h2 class="pw-bh" id="sn-h-ov">Sekcie snímky<span class="pw-bs">{{ A.secTxt(m.zs) }}</span></h2>
          <p class="sm muted" id="sn-ov-info">Kliknite na sekciu pre nastavenie obsahu.</p>
          <ul class="pw-ls sn-ls sn-rls" :aria-label="'Zoznam sekcií, '+m.zs.length"><li v-for="z in order" :key="z.id" :data-lz="z.id" :class="[colorOf(z),{sel:m.sel===z.id}]"><div class="sn-rrow"><button type="button" class="pwl-b" @click="selectZ(z.id)"><i class="pwl-d"></i><span class="ell">{{ label(z) }}</span><small :class="{'o-t':!m.sec[z.id]}">{{ typeOf(z)||'prázdna' }}</small></button><button type="button" class="icon-btn sq sm sn-rul" :id="'sn-rul-'+z.id" :class="{on:m.vz&&m.rz===z.id}" :aria-expanded="String(!!(m.vz&&m.rz===z.id))" :aria-controls="m.vz&&m.rz===z.id?'sn-rul-b':null" :aria-label="'Rozmery a okraje sekcie '+label(z)" :title="m.vz?'Rozmery, okraje a zarovnanie sekcie':'Upraviť rozloženie: rozmery a okraje sekcie'" @click="rulGo(z.id)"><ic n="ruler" :s="16"></ic></button></div></li></ul>
          <div class="pw-grp"><h3 class="pw-gh">Displej snímky</h3><div class="sn-cur"><span class="sn-cti"><ic n="monitor" :s="22"></ic></span><div class="grow"><b>{{ szLine }} · {{ dimTxt }}{{ szV }}</b><small class="muted">{{ ori==='v'?'na výšku':'na šírku' }} · {{ kindOf.toLowerCase() }}<template v-if="hwOn"> · HW tlačidlá</template></small></div><button type="button" class="btn btn-sm btn-white" id="sn-ov-disp" @click="win('disp',true)">Zmeniť</button></div><p class="note warn" id="sn-hw-x" v-if="m.hw&&!hwOk"><ic n="alert" :s="16"></ic><span>Snímka má nastavené HW tlačidlá, ale zariadenie „{{ caps.name }}“ ich nemá. Nastavenie ostáva uložené.</span></p></div></section>
          <section class="pw-blk q4-apex" id="q4-apex" v-if="caps.apex&&!m.lay&&!m.vz&&!A.isPartner()" aria-labelledby="q4-apex-h"><h2 class="pw-bh" id="q4-apex-h">APEX – povely pre nevidiacich<span class="pw-bs">{{ m.apex.on ? 'reaguje' : 'vypnuté' }}</span></h2>
            <div class="seg2 q4-seg" role="radiogroup" aria-labelledby="q4-apex-h"><button type="button" role="radio" id="q4-apex-on" :class="{on:m.apex.on}" :aria-checked="String(m.apex.on)" @click="apexSet('on',true)">Reagovať na povely</button><button type="button" role="radio" id="q4-apex-off" :class="{on:!m.apex.on}" :aria-checked="String(!m.apex.on)" @click="apexSet('on',false)">Vypnuté</button></div>
            <template v-if="m.apex.on">
            <ul class="q4-cmds" aria-label="Povely z vysielačky"><li v-for="r in apexRows" :key="r.n" :class="{off:!r.say}" :data-cmd="r.n"><span class="q4-cn" aria-hidden="true">{{ r.n }}</span><div class="grow"><b>Povel {{ r.n }} – {{ r.l }}</b><small class="q4-norm" v-if="r.lock"><ic n="lock" :s="12"></ic>podľa normy</small><small class="q4-cd">{{ r.d }}</small></div><button type="button" class="icon-btn sq sm q4-play" :aria-label="'Prehrať povel '+r.n+(r.say?'':' – bez reakcie')" :title="r.say?'Prehrať povel '+r.n:'Povel '+r.n+' – zariadenie nereaguje'" @click="apexPlay(r)"><ic n="play" :s="16"></ic></button></li></ul>
            <p class="sm q4-msg" id="q4-apex-msg" role="status">{{ apexMsg }}</p>
            <div class="field"><label for="q4-apex-t2">Povel 2 – doplňujúca informácia</label><textarea class="inp" rows="2" id="q4-apex-t2" maxlength="300" :value="m.apex.t2" placeholder="Prázdne = zariadenie na povel 2 nereaguje" @input="apexSet('t2',$event.target.value,'t2')"></textarea><p class="hint">Jediný text, ktorý sa dá upraviť. Ostatné povely sú dané normou.</p></div>
            <div class="field"><label for="q4-apex-b">Orientačný zvuk (maják) pri povele 1</label><select class="inp sel sm" id="q4-apex-b" :value="m.apex.beacon" @change="apexSet('beacon',$event.target.value)"><option v-for="o in A.APEXB" :key="o[0]" :value="o[0]">{{ o[1] }}</option><option v-for="z in apexSnd" :key="z.id" :value="'s:'+z.id">{{ z.name }} (knižnica zvukov)</option></select></div>
            <h3 class="pw-gh">Hlasitosť a nočný režim</h3>
            <p class="hint" id="q4-apex-vs">Podľa Nastavenia › Zvuk: {{ A.apexVolTxt() }}. <a class="linkbtn" href="#nastavenia-zvuk">Nastavenia › Zvuk ›</a></p>
            <label class="check"><input type="checkbox" id="q4-apex-own" :checked="m.apex.own" @change="apexSet('own',$event.target.checked)"><i></i><span>Prepísať na tejto snímke<small class="muted">Iná hlasitosť a nočný režim len pre povely tejto snímky.</small></span></label>
            <template v-if="m.apex.own"><div class="field"><label for="q4-apex-vol">Hlasitosť hlásenia v % (30–100)</label><input class="inp sm" type="number" id="q4-apex-vol" min="30" max="100" step="5" :value="m.apex.vol" @change="apexVol($event)"></div>
              <label class="check"><input type="checkbox" id="q4-apex-n" :checked="m.apex.night.on" @change="apexNight('on',$event.target.checked)"><i></i><span>Nočný režim: stíšiť na {{ m.apex.night.pct }} %</span></label>
              <div class="row g8 q4-nt" v-if="m.apex.night.on"><div class="field"><label for="q4-apex-n0">Od</label><input class="inp sm" type="time" id="q4-apex-n0" :value="m.apex.night.from" @change="apexNight('from',$event.target.value)"></div><div class="field"><label for="q4-apex-n1">Do</label><input class="inp sm" type="time" id="q4-apex-n1" :value="m.apex.night.to" @change="apexNight('to',$event.target.value)"></div></div></template>
            <p class="note info sn-note q4-rel" id="q4-apex-rel"><ic n="info" :s="16"></ic><span>Infohlásenia miesta (Zvuky) určujú, čo zariadenie na mieste hovorí vždy – maják a názov zastávky. Povely tu platia, kým je na displeji táto snímka: text povelu 2 zaznie namiesto doplňujúcej informácie miesta a povel 6 prečíta tabuľu tejto snímky. <a class="linkbtn" id="q4-apex-info" href="#zvuky-info">Infohlásenia miesta ›</a></span></p>
            <button type="button" class="btn btn-sm btn-white" id="q4-apex-all" v-if="embed" @click="apexAll"><ic n="layers" :s="16"></ic>Použiť nastavenie APEX na všetky snímky</button>
            </template></section></template>
        <template v-else>
          <section class="pw-blk" aria-labelledby="sn-h-typ"><div class="pw-bhr"><h2 class="pw-bh" id="sn-h-typ">{{ label(sel1) }}<span class="pw-bs">{{ pxTxt(sel1) }}</span></h2><button type="button" class="btn btn-sm btn-white" id="sn-next" v-if="m.zs.length>1" @click="nextSec"><span>Na ďalšiu sekciu</span><ic n="arr" :s="16"></ic></button><template v-if="!cur"><button type="button" class="icon-btn sq sm sn-rul" :id="'sn-rul-'+sel1.id" :class="{on:m.vz&&m.rz===sel1.id}" :aria-expanded="String(!!(m.vz&&m.rz===sel1.id))" :aria-controls="m.vz&&m.rz===sel1.id?'sn-rul-b':null" :aria-label="'Rozmery a okraje sekcie '+label(sel1)" :title="m.vz?'Rozmery, okraje a zarovnanie sekcie':'Upraviť rozloženie: rozmery a okraje sekcie'" @click="rulGo(sel1.id)"><ic n="ruler" :s="16"></ic></button></template></div>
            <template v-if="(!cur||m.pickType)&&!tPend"><p class="sm muted" v-if="!cur">Sekcia je prázdna.{{ types.length ? ' Vyberte, čo sa v nej má zobraziť.' : '' }}</p><p class="sm muted" v-else>Zmenou obsahu sa nastavenia sekcie nahradia predvolenými. Zmenu možno vrátiť. <button type="button" class="linkbtn sm" @click="m.pickType=false">Ponechať súčasný obsah</button></p>
              <div class="sn-types" role="radiogroup" aria-label="Typ obsahu"><button v-for="t in types" :key="t.id" type="button" role="radio" :aria-checked="String(isOnT(t))" class="sn-ty" :class="{on:isOnT(t),wlk:tyLock(t)}" :aria-disabled="tyLock(t)?'true':null" :aria-describedby="tyLock(t)?(tyWhy(t)==='port'?'sn-tyw':'sn-tyd'):null" :data-t="t.id" @click="tyLock(t)||setType(t.id)"><ic :n="t.ic" :s="22"></ic><b>{{ t.name }}</b><small>{{ t.desc }}</small><span class="sn-lso" v-if="tyLock(t)" aria-hidden="true"><span><ic n="lock" :s="14"></ic>{{ tyLab(t) }}</span></span></button></div>
              <p class="hint sn-lock" id="sn-tyd" v-if="tyDev.length"><ic n="lock" :s="14"></ic>{{ tyDev.join(' ') }}</p>
              <p class="hint sn-lock" id="sn-tyw" v-if="port&&types.some((t)=>tyWhy(t)==='port')"><ic n="lock" :s="14"></ic>Vozidlová trasa je len pre snímku na šírku (palubný displej vozidla).</p>
              <p class="sm muted r1-ty0" id="r1-ty0" v-if="!types.length">{{ tyNone }}</p></template>
            <div class="sn-cur" v-else-if="tPend"><span class="sn-cti"><ic n="bus" :s="22"></ic></span><div class="grow"><b>Cestovné poriadky</b><small class="muted">Vyberte, čo zobraziť</small></div><button type="button" class="btn btn-sm btn-white" id="sn-chtype" @click="m.tpend='';m.pickType=true">Zmeniť obsah</button></div>
            <div class="sn-cur" v-else><span class="sn-cti"><ic :n="ic(cur.type)" :s="22"></ic></span><div class="grow"><b>{{ tl(cur.type) }}</b><small class="muted">{{ descOf(cur.type) }}</small></div><button type="button" class="btn btn-sm btn-white" id="sn-chtype" v-if="!secLock" @click="m.pickType=true">Zmeniť obsah</button><button type="button" class="icon-btn sq sm sn-rul" :id="'sn-rul-'+sel1.id" :class="{on:m.vz&&m.rz===sel1.id}" :aria-expanded="String(!!(m.vz&&m.rz===sel1.id))" :aria-controls="m.vz&&m.rz===sel1.id?'sn-rul-b':null" :aria-label="'Rozmery a okraje sekcie '+label(sel1)" :title="m.vz?'Rozmery, okraje a zarovnanie sekcie':'Upraviť rozloženie: rozmery a okraje sekcie'" @click="rulGo(sel1.id)"><ic n="ruler" :s="16"></ic></button></div>
            <p class="hint sn-lock" id="q7-seclock" v-if="secLock&&!m.pickType&&!tPend"><ic n="lock" :s="14"></ic>Sekciu typu „{{ tl(cur.type) }}“ upravuje moderátor alebo administrátor. Ostane bez zmeny.</p>
          </section>
          <section class="pw-blk" v-if="tPend" aria-labelledby="sn-h-what"><h2 class="pw-bh" id="sn-h-what">Čo zobraziť<span class="pw-bs">Cestovné poriadky</span></h2><p class="sm muted">Vyberte, čo sa má v sekcii zobraziť. Voľbu môžete neskôr zmeniť.</p>
            <div class="sn-cards sn-what" role="radiogroup" aria-labelledby="sn-h-what"><button v-for="o in WHAT_O" :key="o[0]" type="button" role="radio" class="sn-card" aria-checked="false" :data-v="o[0]" @click="whatSet(o[0])"><span class="sn-mv" aria-hidden="true" v-html="mini(whatSec(o[0]))"></span><b>{{ o[1] }}</b><small>{{ o[2] }}</small></button></div></section>
          <section class="pw-blk" v-if="cur&&!m.pickType&&!tPend&&!secLock" aria-labelledby="sn-h-set"><h2 class="pw-bh" id="sn-h-set">Nastavenia<span class="pw-bs">{{ tl(cur.type) }}</span></h2>
            <p class="note warn sn-lsow" id="sn-lsow" v-if="lsoCur"><ic n="alert" :s="16"></ic><span>{{ lsoCur }}</span></p>
            <p class="note warn" id="sn-devw" v-if="devWarn"><ic n="alert" :s="16"></ic><span>{{ devWarn }}</span></p>
            <p class="note" :class="txWarn[0]" id="s4-txw" role="status" v-if="txWarn"><ic :n="txWarn[0]==='warn'?'alert':'info'" :s="16"></ic><span>{{ txWarn[1] }}</span></p><!-- 14S4 (rozh. 121): dlhý text sa zmenší alebo oreže -->
            <div class="pw-grp q4-led" id="q4-led" v-if="led"><h3 class="pw-gh">Nastavenie LED tabule</h3>
              <dl class="q4-dl"><div><dt>Raster</dt><dd id="q4-led-res">{{ led.c }} × {{ led.r }} bodov<template v-if="ledDots"> · sekcia {{ ledDots.lc }} × {{ ledDots.lr }}</template></dd></div><div><dt>Typ tabule</dt><dd id="q4-led-typ">{{ led.rgb ? 'Farebná (RGB)' : 'Jednofarebná' }}</dd></div><div v-if="!led.rgb"><dt>Farba diód</dt><dd id="q4-led-col"><i class="q4-sw" :style="{background:ledHex(led.col)}" aria-hidden="true"></i>{{ A.ledColName(led.col) }}</dd></div></dl>
              <p class="hint" id="q4-led-why">{{ led.rgb ? 'Typ tabule určuje zariadenie. Farbu textu zvolíte nižšie pri každej sekcii.' : 'Typ tabule a farbu diód určuje zariadenie – všetko svieti jednou farbou, preto sa farba textu nevyberá.' }}</p>
              <ul class="q4-warn" id="q4-led-warn" role="status" aria-label="Upozornenia LED tabule"><li class="note warn" v-for="(w,i) in ledWarn" :key="i"><ic n="alert" :s="16"></ic><span>{{ w }}</span></li></ul></div>
            <div class="pw-grp sn-media" v-if="isMedia"><h3 class="pw-gh">{{ cur.type==='video'?'Video':'Obrázok' }}</h3>
              <div class="sn-mcur" v-if="curMedia&&!m.repl"><media-thumb :m="curMedia"></media-thumb><div class="grow"><b class="ell" :title="curMedia.name">{{ curMedia.name }}</b><small class="muted">{{ curMedia.isNew?'nahraté teraz':'z galérie' }}</small></div><button type="button" class="btn btn-sm btn-white" id="sn-chg" @click="m.repl=true">Zmeniť</button><button type="button" class="icon-btn sq sm" aria-label="Odstrániť súbor zo sekcie" title="Odstrániť súbor" @click="dropMedia"><ic n="trash" :s="16"></ic></button></div>
              <div class="sn-drop" id="sn-drop" v-else :class="{over:m.dz}" @dragenter.prevent="m.dz=true" @dragover.prevent="m.dz=true" @dragleave="m.dz=false" @drop.prevent="onDrop">
                <span class="sn-dic"><ic n="upload" :s="30"></ic></span><b>{{ m.dz?'Pustite súbor sem':UPL[cur.type].drag+' alebo ho vyberte' }}</b>
                <div class="row g8 wrap sn-dbt"><template v-if="A.can('media')"><label class="btn btn-green" for="sn-file" id="sn-pick"><ic n="upload" :s="18"></ic>Vybrať z počítača</label><input type="file" id="sn-file" class="sr-file" :accept="UPL[cur.type].acc" @change="onFile"></template><button type="button" class="btn btn-white" id="sn-opengal" @click="win('gal',true)"><ic n="image" :s="18"></ic>Otvoriť galériu</button></div>
                <p class="sn-fmt" id="sn-fmt"><ic n="info" :s="16"></ic>Podporované formáty: {{ UPL[cur.type].fmt }} · max. {{ UPL[cur.type].mb }} MB</p>
                <button type="button" class="linkbtn sm" v-if="curMedia&&m.repl" @click="m.repl=false">Ponechať súčasný súbor</button>
                <p class="err" id="sn-uperr" role="alert" v-if="m.upErr"><ic n="alert" :s="14"></ic>{{ m.upErr }}</p></div></div>
            <template v-for="(f,fi) in fields" :key="f.p">
              <h3 class="pw-gh sn-gt2" v-if="hdr(fi)">{{ f.h }}</h3>
              <div class="pw-grp" v-if="vis(f)">
              <label class="check" v-if="f.t==='check'"><input type="checkbox" :checked="!!pv(f.p,f.d)" @change="setP(f.p,$event.target.checked)"><i></i><span>{{ f.l }}<small class="muted" v-if="f.hint">{{ f.hint }}</small></span></label>
              <p class="note info sn-note" v-else-if="f.t==='note'"><ic n="info" :s="16"></ic><span>{{ f.l }}</span></p>
              <div class="field" v-else-if="f.t==='text'||f.t==='dec'" :class="{bad:urlErr(f)}"><label :for="'sf-'+f.p">{{ f.l }}</label><input class="inp sm" :id="'sf-'+f.p" :value="pv(f.p)" :list="f.list" :placeholder="typeof f.ph==='function'?f.ph(cur.props):f.ph" :inputmode="f.t==='dec'?'decimal':null" :maxlength="f.max||200" :aria-invalid="urlErr(f)?'true':null" @input="setP(f.p,$event.target.value)"><p class="hint" v-if="f.hint&&!urlErr(f)">{{ f.hint }}</p><p class="err" v-if="urlErr(f)" role="alert"><ic n="alert" :s="14"></ic>{{ urlErr(f) }}</p></div>
              <div class="field" v-else-if="f.t==='area'"><label :for="'sf-'+f.p">{{ f.l }}</label><textarea class="inp" rows="4" :id="'sf-'+f.p" :value="pv(f.p)" :maxlength="f.max" @input="setP(f.p,$event.target.value)"></textarea></div>
              <div class="field" v-else-if="f.t==='lnum'"><label :for="'sf-'+f.p">{{ f.l }}</label><input class="inp sm" type="number" :id="'sf-'+f.p" :min="f.min" :max="f.max" step="1" :value="pv(f.p)" :placeholder="f.ph" @change="lnumSet(f,$event)"><p class="hint" v-if="f.hint">{{ f.hint }}</p></div>
              <div class="field" v-else-if="f.t==='lpic'"><span class="lbl" id="sfl-lpic">{{ f.l }}</span><div class="q4-pics" role="group" aria-labelledby="sfl-lpic"><button v-for="(v,k) in LPIC" :key="k" type="button" class="q4-pic" :data-pic="k" :title="v[0]+' – vloží {'+k+'} na koniec textu'" :aria-label="'Vložiť piktogram '+v[0]" @click="lpicAdd(k)" v-html="lpicSvg(k)"></button></div><p class="hint">Piktogram sa vloží na koniec textu ako značka, napríklad {bus}.</p></div>
              <div class="field" v-else-if="f.t==='lcol'"><span class="lbl" id="sfl-lcol">{{ f.l }}</span><div class="q4-cols" role="radiogroup" aria-labelledby="sfl-lcol"><button v-for="o in LEDCOL" :key="o[0]" type="button" role="radio" class="q4-col" :class="{on:(pv('col')||led.col)===o[0]}" :aria-checked="String((pv('col')||led.col)===o[0])" :data-col="o[0]" @click="setP('col',o[0])"><i class="q4-sw" :style="{background:o[2]}" aria-hidden="true"></i>{{ o[1] }}</button></div></div>
              <div class="field" v-else-if="f.t==='sel'"><label :for="'sf-'+f.p">{{ f.l }}</label><select class="inp sel sm" :id="'sf-'+f.p" :value="pv(f.p,f.d)" @change="setP(f.p,$event.target.value,f.num)"><option v-for="o in f.o" :key="o[0]" :value="o[0]">{{ o[1] }}</option></select></div>
              <div class="field" v-else-if="f.t==='num'"><label :for="'sf-'+f.p">{{ f.l }}</label><input class="inp sm" type="number" :id="'sf-'+f.p" :min="f.min" :max="f.max" :value="pv(f.p,f.d)" @change="setNum(f,$event)"></div>
              <div class="field" v-else-if="f.t==='ord'" :class="{bad:ordErr(f)}"><label :for="'sf-'+f.p">{{ lab(f) }}</label><input class="inp sm" type="number" min="1" step="1" :id="'sf-'+f.p" :value="pv(f.p)" :placeholder="f.ph" :aria-invalid="ordErr(f)?'true':null" @input="setOrd(f,$event)"><p class="err" v-if="ordErr(f)" role="alert"><ic n="alert" :s="14"></ic>{{ ordErr(f) }}</p></div>
              <div class="field" v-else-if="f.t==='color'"><label :for="'sf-'+f.p">{{ f.l }}</label><input class="sn-col" type="color" :id="'sf-'+f.p" :value="pv(f.p,f.d)" @input="setP(f.p,$event.target.value)"></div>
              <div class="field" v-else-if="f.t==='cards'"><label :id="'sfl-'+f.p" :class="{sr:f.h}">{{ f.l }}</label><div class="sn-cards" role="radiogroup" :aria-labelledby="'sfl-'+f.p"><button v-for="o in f.o" :key="String(o[0])" type="button" role="radio" class="sn-card" :class="{on:cv(f)===o[0],wlk:olk(f,o[0])}" :aria-checked="String(cv(f)===o[0])" :aria-disabled="olk(f,o[0])?'true':null" :aria-describedby="olk(f,o[0])?'sfw-'+f.p:null" :data-v="String(o[0])" @click="setCard(f,o[0])"><span class="sn-mv" :class="{'r1-tall':!!f.geo}" aria-hidden="true" v-html="mini(cardSec(f,o[0]),f.wid,f.geo&&f.geo(o[0]))"></span><b>{{ o[1] }}</b><small>{{ o[2] }}</small><span class="sn-lso" v-if="olk(f,o[0])" aria-hidden="true"><span><ic n="lock" :s="14"></ic>Len pre snímku na šírku</span></span></button></div><p class="hint sn-lock" :id="'sfw-'+f.p" v-if="f.wide&&port"><ic n="lock" :s="14"></ic>{{ wideTxt(f) }}</p></div>
              <div class="field" v-else-if="f.t==='what'"><label :id="'sfl-'+f.p">{{ f.l }}</label><div class="sn-cards sn-what" role="radiogroup" :aria-labelledby="'sfl-'+f.p"><button v-for="o in WHAT_O" :key="o[0]" type="button" role="radio" class="sn-card" :class="{on:whatVal===o[0]}" :aria-checked="String(whatVal===o[0])" :data-v="o[0]" @click="whatSet(o[0])"><span class="sn-mv" aria-hidden="true" v-html="mini(whatSec(o[0]))"></span><b>{{ o[1] }}</b><small>{{ o[2] }}</small></button></div></div>
              <div class="field" v-else-if="f.t==='tdes'" role="radiogroup" aria-labelledby="sfl-tdes"><span class="sr" id="sfl-tdes">Dizajn cestovného poriadku</span><template v-for="g in TDES_O" :key="g[0]"><p class="sn-cg" aria-hidden="true">{{ g[0] }}</p><div class="sn-cards" role="group" :aria-label="g[0]"><button v-for="o in g[1]" :key="o[0]" type="button" role="radio" class="sn-card" :class="{on:tdesVal===o[0]}" :aria-checked="String(tdesVal===o[0])" :data-v="o[0]" @click="tdesSet(o[0])"><span class="sn-mv" aria-hidden="true" v-html="mini(tdesSec(o[0]))"></span><b>{{ o[1] }}</b><small>{{ o[2] }}</small></button></div></template></div>
              <div class="field" v-else-if="f.t==='seg'"><span :class="f.h===f.l?'sr':'lbl s4-lbl'" :id="'sfl-'+f.p">{{ f.l }}</span><div class="chips s2-seg" role="radiogroup" :aria-labelledby="'sfl-'+f.p" :id="'s2-'+f.p"><button v-for="o in f.o" :key="o[0]" type="button" role="radio" class="chip" :class="{on:cv(f)===o[0]}" :aria-checked="String(cv(f)===o[0])" :data-v="o[0]" @click="setP(f.p,o[0])"><i class="tx-sw" v-if="f.sw" aria-hidden="true" :style="swOf(o[0])">Aa</i>{{ o[1] }}</button></div><!-- 14S4: popis viditeľný, ak nie je nadpisom skupiny; sw = vzorka farieb --><p class="hint" v-if="f.hint">{{ f.hint }}</p></div>
              <details class="ae-fields s2-blk" id="s2-cols" v-else-if="f.t==='cols'" :open="s2o.cols" @toggle="s2o.cols=$event.target.open"><summary class="ae-sum"><span class="ae-ft">{{ s2D2?'Údaje pri linkách':'Stĺpce tabuľky' }}</span><span class="ae-hint">{{ s2o.cols?'Skryť':s2Ch('cols')?'Upravené':'Upraviť' }}</span><ic n="chd" :s="20" class="ae-chev"></ic></summary>
                <div class="s2-in"><div class="field"><span class="lbl" id="s2-colsl">Zobraziť</span><div class="s2-chk" role="group" aria-labelledby="s2-colsl"><label class="check" v-for="o in s2Cols" :key="o[0]"><input type="checkbox" :data-col="o[0]" :checked="!s2Off.includes(o[0])" :disabled="s2Lock(o[0])" aria-describedby="s2-colh" @change="s2Tog(o[0])"><i></i><span>{{ o[1] }}</span></label></div><p class="hint" id="s2-colh">{{ s2D2?'Číslo linky a najbližší čas sa zobrazujú vždy.':'Aspoň jeden stĺpec ostane zobrazený. Ďalšie časy sú v stĺpci '+(pv('dir')==='arr'?'Odkiaľ.':'Smer.') }}</p></div>
                  <div class="field"><span class="lbl" id="s2-lnl">Farba čísla linky</span><div class="chips" role="radiogroup" aria-labelledby="s2-lnl"><button type="button" role="radio" class="chip" id="s2-ln-def" :class="{on:!pv('lnCol')}" :aria-checked="String(!pv('lnCol'))" @click="setP('lnCol','')">Predvolená – podľa linky</button><button type="button" role="radio" class="chip" id="s2-ln-one" :class="{on:!!pv('lnCol')}" :aria-checked="String(!!pv('lnCol'))" @click="pv('lnCol')||setP('lnCol','#006666')">Jednotná farba</button></div>
                    <div class="row g8 s2-lnc" v-if="pv('lnCol')"><input class="sn-col" type="color" id="s2-lnc" :value="pv('lnCol')" @input="setP('lnCol',$event.target.value)"><label for="s2-lnc">Farba všetkých čísel liniek</label></div></div></div></details>
              <details class="ae-fields s2-blk" id="s2-look" v-else-if="f.t==='look'" :open="s2o.look" @toggle="s2o.look=$event.target.open"><summary class="ae-sum"><span class="ae-ft">Vzhľad a farby dizajnu</span><span class="ae-hint">{{ s2o.look?'Skryť':s2Ch('look')?'Upravené':'Upraviť' }}</span><ic n="chd" :s="20" class="ae-chev"></ic></summary>
                <div class="s2-in"><div class="field"><span class="lbl s2-cpl"><span id="s2-cpl">Farby cestovných poriadkov</span><help-tip term="cpfarba"></help-tip></span><div class="s2-cps" role="radiogroup" aria-labelledby="s2-cpl"><button v-for="o in s2Cp" :key="o[0]" type="button" role="radio" class="chip s2-cp" :class="{on:(pv('cpColor')||'')===o[0]}" :aria-checked="String((pv('cpColor')||'')===o[0])" :data-cp="o[0]||'org'" @click="setP('cpColor',o[0])"><svg class="s2-sw" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="7" :fill="o[2]"></circle></svg>{{ o[1] }}</button></div></div>
                  <template v-if="!s2D2"><label class="check"><input type="checkbox" id="s2-th" :checked="!pv('noTh')" @change="setP('noTh',!$event.target.checked)"><i></i><span>Hlavička stĺpcov ({{ pv('dir')==='arr'?'Linka, Odkiaľ, Príchod':'Linka, Smer, Odchod' }})</span></label><label class="check"><input type="checkbox" id="s2-zeb" :checked="!pv('noZeb')" @change="setP('noZeb',!$event.target.checked)"><i></i><span>Striedať farbu riadkov</span></label></template></div></details>
              <div class="field" v-else-if="f.t==='pos'"><label :id="'sfl-'+f.p">{{ f.l }}</label><div class="sn-pos" role="radiogroup" :aria-labelledby="'sfl-'+f.p"><button v-for="o in POS" :key="o[0]" type="button" role="radio" :aria-checked="String(pv(f.p,f.d)===o[0])" :class="{on:pv(f.p,f.d)===o[0]}" :aria-label="o[1]" :title="o[1]" @click="setCard(f,o[0])"><i></i></button></div></div>
              <div class="field" v-else-if="f.t==='nums'"><label :for="'sf-'+f.p">{{ f.l }}</label><div class="sn-nums"><span class="sn-tag" v-for="n in (pv(f.p)||[])" :key="n">{{ n }}<button type="button" :aria-label="'Odstrániť nástupište '+n" @click="numsDel(f,n)"><ic n="x" :s="14"></ic></button></span><input class="inp sm" :id="'sf-'+f.p" inputmode="numeric" placeholder="0 až 10" @input="numsSet(f,$event,false)" @keydown.enter.prevent="numsSet(f,$event,true)" @blur="numsSet(f,$event,true)"></div><p class="hint" v-if="f.hint">{{ f.hint }}</p></div>
              <div class="field" v-else-if="f.t==='list'"><label>{{ f.l }}</label><div class="sn-lw" v-for="(v,i) in (pv(f.p)||[])" :key="i"><label class="sn-lnl" v-if="f.tile" :for="'sn-tn-'+i">Názov</label><div class="sn-li"><input class="inp sm" :id="f.tile?'sn-tn-'+i:null" :value="v" maxlength="40" :aria-label="(f.tile?'Názov dlaždice ':f.l+' ')+(i+1)" @input="listSet(f,i,$event.target.value)"><button type="button" class="icon-btn sq sm" :aria-label="'Odstrániť položku '+(i+1)" @click="listDel(f,i)"><ic n="trash" :s="16"></ic></button></div>
                <div class="sn-lx" v-if="f.ftab"><span class="sm muted">Ikona</span><select class="inp sel sm" :aria-label="'Ikona záložky '+(i+1)" :value="(pv('icons')||[])[i]||''" @change="parSet('icons',i,$event.target.value)"><option value="">Bez ikony</option><option v-for="o in FICONS" :key="o[0]" :value="o[0]">{{ o[1] }}</option></select><button type="button" class="chip sm sn-act" :class="{on:pv('active')===i}" :aria-pressed="String(pv('active')===i)" :aria-label="'Záložka '+(i+1)+(pv('active')===i?' je aktívna na tejto snímke':': použiť ako aktívnu na tejto snímke')" @click="setP('active',pv('active')===i?undefined:i)">Aktívna</button></div>
                <div class="sn-lx q1-fa" v-if="f.ftab&&touchOn"><label class="sm muted" :for="'q1-fa-'+i">Po dotyku</label><select class="inp sel sm" :id="'q1-fa-'+i" :value="(pv('acts')||[])[i]||''" :aria-describedby="caps.spk?null:'q1-fa-spk'" @change="parSet('acts',i,$event.target.value)"><option v-for="o in A.FACT" :key="o[0]" :value="o[0]" :disabled="actLock(o[0])">{{ o[1] }}</option></select></div>
                <div class="sn-lx sn-tix" v-if="f.tile"><span class="sm muted" aria-hidden="true">Ikona</span><div class="sn-icg" role="radiogroup" :aria-label="'Ikona dlaždice '+(i+1)"><button v-for="o in TICONS" :key="o[0]" type="button" role="radio" class="sn-icb" :class="{on:tic(i)===o[0]}" :aria-checked="String(tic(i)===o[0])" :aria-label="o[1]" :title="o[1]" :data-ic="o[0]" @click="parSet('ticons',i,o[0])"><span aria-hidden="true" v-html="ics[o[0]]"></span></button></div></div><div class="sn-lx" v-if="f.tile"><button type="button" class="btn btn-sm btn-white sn-lkb" :aria-expanded="String(lkOpen===i)" :aria-controls="'sn-lk-'+i" @click="lkOpen=lkOpen===i?-1:i"><ic n="link" :s="16"></ic>Odkazy<span class="tl-cnt">{{ ((pv('links')||[])[i]||[]).length }}</span></button></div>
                <link-pick v-if="f.tile&&lkOpen===i" :id="'sn-lk-'+i" :model-value="(pv('links')||[])[i]||[]" :exclude="m.id" :in-pl="embed&&embed.plSlides" :label="'Cieľové snímky dlaždice '+(i+1)" @update:model-value="parSet('links',i,$event)"></link-pick></div><button type="button" class="btn btn-sm btn-white" :disabled="(pv(f.p)||[]).length>=f.max" @click="listAdd(f)"><ic n="plus" :s="16"></ic>Pridať položku</button><p class="hint" v-if="f.hint">{{ f.hint }}</p><p class="hint sn-lock" id="q1-fa-spk" v-if="f.ftab&&touchOn&&!caps.spk"><ic n="lock" :s="14"></ic>Prečítať snímku hlasom a Prehrať zvuk snímky potrebujú reproduktor{{ caps.name?' – zariadenie „'+caps.name+'“ ho nemá':'' }}.</p></div>
              <div class="field" v-else-if="f.t==='links'"><label :id="'sfl-'+f.p">{{ f.l }}</label><link-pick :model-value="pv(f.p)||[]" :exclude="m.id" :in-pl="embed&&embed.plSlides" :label="f.l" @update:model-value="setP(f.p,$event)"></link-pick></div>
              </div>
            </template>
            <!-- 14Q1 (rozh. 81): „klikateľná sekcia“ – dotyk celej sekcie nadväzuje na uložené props.touch a interactive/iLinks (A.secTouch) -->
            ${SECT}
            <datalist id="sn-places"><option v-for="n in placeOpts" :key="n" :value="n"></option></datalist><datalist id="sn-towns"><option v-for="n in townOpts" :key="n" :value="n"></option></datalist>
          </section>
        </template>
        ${TOUCHBLK}
      </template></div></aside>
    </div>
  </section>
  <footer class="wz-foot" v-if="!embed&&m.step===2"><error-state v-if="m.err" inline class="wz-foot-err" @retry="save(m.errTo)">Snímku sa nepodarilo uložiť, spojenie so serverom vypadlo. Vaše zmeny ostali v editore.</error-state><button class="btn btn-white wz-cancel" id="sn-close" @click="cancel">Zavrieť</button>    <div class="wz-sum pw-stat" id="sn-stat" :title="statTxt"><span id="ss-n"><ic n="layout" :s="16"></ic>{{ A.secTxt(m.zs) }}</span><i aria-hidden="true">·</i><span id="ss-e" :class="{'o-t':empties}"><ic :n="empties?'alert':'check'" :s="16"></ic><template v-if="m.isNew&&empties"><b id="sn-hint">Ešte ostáva nastaviť {{ empties }} {{ empties===1?'sekciu':empties<5?'sekcie':'sekcií' }}</b></template><template v-else>{{ empties?(empties+(empties===1?' prázdna':empties<5?' prázdne':' prázdnych')):'všetky vyplnené' }}</template></span><i aria-hidden="true">·</i><span id="ss-i"><ic n="monitor" :s="16"></ic>{{ szLine }}</span><i aria-hidden="true">·</i><span id="ss-p">{{ dimTxt }}{{ szV }}</span><i aria-hidden="true">·</i><span id="ss-r">{{ ratio }}</span></div>
    <span class="why" id="sn-why" v-if="why" role="status">{{ why }}</span>
    <button class="btn btn-white btn-lg" id="sn-savepl" v-if="A.can('plScreens')" :aria-disabled="(saveBlock||m.busy)?'true':null" :aria-busy="m.busy?'true':null" :aria-describedby="saveWhy" :title="saveTitle" @click="A.act($event,!saveBlock,statTxt,openPl,needSec)"><ic n="layers" :s="18"></ic>Uložiť a pridať do playlistu…</button><button class="btn btn-green btn-lg" id="sn-save" :aria-disabled="(saveBlock||m.busy)?'true':null" :aria-busy="m.busy?'true':null" :aria-describedby="saveWhy" :title="saveTitle" @click="A.act($event,!saveBlock,statTxt,save,needSec)"><span class="spin" v-if="m.busy"></span><ic v-else n="save" :s="20"></ic>{{ m.busy?'Ukladám…':'Uložiť' }}</button></footer>
  <sn-dlg v-if="dlgNew" title="Nová snímka" wide @close="cancel">
    <form class="npl-body snd-new" @submit.prevent="create" novalidate>
      <p class="wz-err" id="wz-err" tabindex="-1" role="alert" v-if="m.touched&&why"><ic n="alert" :s="16"></ic>{{ why }}</p>
      <field label="Názov snímky" id="sn-name0" req :err="errName"><input id="sn-name0" class="inp req" :class="{'is-err':errName}" v-model="m.name" maxlength="80" aria-label="Názov snímky" data-autofocus @input="dirty"></field>
      <section class="npl-sec fsec" aria-labelledby="sn-h-from"><h3 class="npl-h" id="sn-h-from">Ako začať</h3>
        <div class="sn-from npl-opts" role="radiogroup" aria-label="Ako začať"><label class="check" v-for="o in FROM" :key="o[0]"><input type="radio" name="sn-from" :id="'sn-from-'+o[0]" :value="o[0]" :checked="m.path===o[0]" @change="setPath(o[0])"><i class="rad"></i><span><b>{{ o[1] }}</b><small class="muted">{{ o[2] }}</small></span></label></div>
        <dev-pick v-if="m.path==='dev'" :dev="m.dev" :disp="m.devDisp" :span="m.span&&m.span.d" @pick="pickDev"></dev-pick>
        <section class="pw-qs" v-if="m.path==='pat'||devOn" aria-labelledby="sn-ph"><h3 class="h3" id="sn-ph"><ic n="layout" :s="20"></ic>{{ devOn ? 'Rozloženie snímky (nepovinné)' : 'Vyberte rozloženie' }}</h3><p class="muted sm">Určuje, na koľko sekcií sa plocha displeja delí. Najpoužívanejšie sú hore, v editore ho môžete neskôr upraviť.</p>
          ${PATGAL('')}</section>
        <p class="muted sn-blank" v-if="m.path==='blank'">Prázdna snímka má jednu celoplošnú sekciu. Rozloženie a sekcie upravíte priamo v editore.</p>
      </section>
      <section class="npl-sec fsec" aria-labelledby="sn-h-disp" v-if="m.path!=='dev'"><h3 class="npl-h" id="sn-h-disp">Displej</h3>
        <div class="sn-dsum"><p class="sm npl-sum" id="sn-sum"><ic n="monitor" :s="14"></ic><span><b>{{ szLine }}</b> {{ kindOf.toLowerCase() }}, {{ ori==='v'?'na výšku':'na šírku' }}<template v-if="m.hw">, HW tlačidlá</template> <span class="muted">· {{ dimTxt }}{{ szV }}</span></span></p><button type="button" class="linkbtn sm" id="sn-disp-chg" aria-controls="sn-disp-box" :aria-expanded="String(m.dispOpen)" @click="m.dispOpen=!m.dispOpen">{{ m.dispOpen?'Zbaliť':'Zmeniť' }}</button></div>
        <div id="sn-disp-box" v-if="m.dispOpen"><div class="npl-row"><span class="npl-l" id="sn-l-typ">Ovládanie</span><div class="chips" role="group" aria-labelledby="sn-l-typ"><button type="button" class="chip" id="sn-typ-n" :class="{on:!m.touch}" :aria-pressed="String(!m.touch)" @click="setTouch(false)">Nedotykový</button><button type="button" class="chip" id="sn-typ-t" :class="{on:m.touch}" :aria-pressed="String(m.touch)" @click="setTouch(true)">Dotykový</button></div><span class="sm muted npl-n">{{ m.touch?'Používatelia sa dotýkajú plochy, napríklad v Info menu.':'Snímka sa len zobrazuje.' }}</span></div>
        <label class="check pk mt" v-if="caps.hwN===null"><input type="checkbox" :checked="m.hw" @change="setHw($event.target.checked)" id="sn-hw"><i></i><span><b>Displej má HW tlačidlá</b><small class="muted">Fyzické tlačidlá pod displejom. Ich akcie nastavíte v editore.</small></span></label>
        <div class="npl-row"><span class="npl-l" id="sn-l-size">Veľkosť displeja</span><size-chips :sizes="m.sizes" :options="sizes" lbl="sn-l-size" @toggle="setSize"></size-chips></div>
        <div class="npl-row"><span class="npl-l" id="sn-l-ori">Orientácia</span><div class="chips" role="group" aria-labelledby="sn-l-ori"><button type="button" class="chip" id="sn-ori-v" :class="{on:ori==='v'}" :aria-pressed="String(ori==='v')" :disabled="!canOrient" @click="setOrient('v')">Na výšku</button><button type="button" class="chip" id="sn-ori-h" :class="{on:ori==='h'}" :aria-pressed="String(ori==='h')" :disabled="!canOrient" @click="setOrient('h')">Na šírku</button></div><span class="sm muted npl-n" v-if="!canOrient">{{ caps.ori.why }}</span></div></div>
      </section>
      <section class="npl-sec fsec" v-else-if="devOn"><p class="sm muted npl-sum" id="sn-sum"><ic n="monitor" :s="14"></ic>Displej podľa zariadenia {{ devName }}: {{ szLine }} · {{ dimTxt }}{{ szV }} · {{ ori==='v'?'na výšku':'na šírku' }} · {{ kindOf.toLowerCase() }}</p></section>
      <div class="dlg-b npl-b"><span class="why" id="sn-why" v-if="m.touched&&why" role="status">{{ why }}</span><button type="button" class="btn btn-white" id="sn-cancel0" @click="cancel">Zrušiť</button><button type="submit" class="btn btn-green" id="sn-go" :aria-describedby="m.touched&&why?'sn-why':null"><ic n="arr" :s="18"></ic>Pokračovať do editora</button></div>
    </form>
  </sn-dlg>
  <sn-dlg v-if="plDlg&&!embed" title="Pridať do playlistu" wide @close="plDlg=false">
    <div class="sn-pl">
      <p class="muted sm">Snímka sa uloží a zaradí do vybraných playlistov. Nový playlist vznikne spolu s uložením snímky.</p>
      <div class="sn-pl2">
        <section class="pw-zero sn-pn" aria-labelledby="sn-pl-h3"><h3 class="h3" id="sn-pl-h3"><ic n="star" :s="20"></ic>Nový playlist</h3>
          <label class="check"><input type="checkbox" id="sn-newpl" v-model="m.newOn" @change="dirty"><i></i><span><b>Vytvoriť nový playlist s touto snímkou</b></span></label>
          <p class="sm muted sn-npnote">Môže vzniknúť len jeden. Vytvorí sa po uložení snímky.</p>
          <field v-if="m.newOn" label="Názov nového playlistu" id="sn-npn" req :err="newPlErr"><input id="sn-npn" class="inp req" :class="{'is-err':newPlErr}" v-model="m.newName" maxlength="80" placeholder="Napríklad Vianočné trhy" aria-label="Názov nového playlistu"></field></section>
        <section class="pw-qs sn-pi" aria-labelledby="sn-pl-h1"><h3 class="h3" id="sn-pl-h1"><ic n="layers" :s="20"></ic>V playlistoch<span class="pw-bc">{{ inPl.length }}</span></h3>
          <ul class="alist2 sn-in" v-if="inPl.length"><li v-for="p in inPl" :key="p.id"><div class="grow"><b class="ell" :title="p.name">{{ p.name }}</b><small class="muted">{{ A.szTxt(p) }} · {{ A.n(p.slides.length,'snimka') }} · {{ A.n(plMiest(p),'miesto') }}<template v-if="m.isNew"> · zaradí sa pri uložení</template></small></div><button type="button" class="btn btn-sm btn-white" :aria-label="'Odstrániť snímku z playlistu '+p.name" @click="rmPl(p)"><ic n="trash" :s="16"></ic>Odstrániť</button></li></ul>
          <p class="muted sm" v-else>{{ m.isNew?'Snímka zatiaľ nie je v žiadnom playliste.':'Snímka nie je v žiadnom playliste.' }} Zaškrtnite niektorý z existujúcich playlistov nižšie alebo vytvorte nový.</p></section>
        <section class="pw-qs sn-pa" aria-labelledby="sn-pl-h2"><h3 class="h3" id="sn-pl-h2"><ic n="plus" :s="20"></ic>Pridať do existujúcich playlistov</h3>
          <div class="row g8 wrap sn-pf"><div class="search-in grow-s"><ic n="search" :s="16"></ic><input class="inp" type="search" id="sn-wq" data-autofocus v-model="m.wq" placeholder="Hľadať playlist" aria-label="Hľadať playlist"></div></div>
          <label class="check sm" v-if="plHidden||m.wall"><input type="checkbox" v-model="m.wall"><i></i><span>Ukázať aj playlisty iných veľkostí displeja<small class="muted"> ({{ plHidden }} skrytých)</small></span></label>
          <ul class="sn-cand" v-if="plCand.length" aria-label="Playlisty, do ktorých sa snímka zaradí zaškrtnutím"><li v-for="p in plCand" :key="p.id"><label class="check"><input type="checkbox" :checked="isMember(p)" @change="togglePl(p)" :data-pl="p.id"><i></i><span class="ell" :title="p.name"><b>{{ p.name }}</b><small class="muted"> {{ A.szTxt(p) }} · {{ A.n(p.slides.length,'snimka') }}</small></span></label></li></ul>
          <p class="muted sm" v-else>Nič nevyhovuje. Zmeňte hľadaný výraz.</p></section>
      </div></div>
      <div class="dlg-b"><span class="why grow" id="sn-pl-why" v-if="plWhy" role="status">{{ plWhy }}</span><button type="button" class="btn btn-white" id="sn-pl-cancel" @click="plDlg=false">Zrušiť</button><button type="button" class="btn btn-green" id="sn-pl-ok" :aria-disabled="(saveBlock||m.busy||!plChosen)?'true':null" :aria-busy="m.busy?'true':null" :aria-describedby="plWhy?'sn-pl-why':saveWhy" @click="A.act($event,!saveBlock&&plChosen,plWhy||statTxt,savePl,plWhy?null:needSec)"><ic n="save" :s="18"></ic>Uložiť a pridať do playlistu</button></div>
  </sn-dlg>
  <sn-dlg v-if="m.vzm" title="Ako uložiť upravené rozloženie?" wide @close="m.vzm=null">
    <p class="sm">Upravili ste rozloženie <b>„{{ pat.name }}“</b>. Vyberte, čo sa má stať.</p>
    <div class="sn-ch"><div class="sn-ch1"><b>Uložiť ako nové rozloženie</b><p class="sm muted">Vznikne nové rozloženie a použije ho len táto snímka. Ostatné snímky ostanú bez zmeny.</p><field label="Názov nového rozloženia" id="vz-nm" :err="m.vzm.err"><input id="vz-nm" class="inp sm" v-model="m.vzm.name" maxlength="80" aria-label="Názov nového rozloženia" @input="m.vzm.err=''"></field></div><button class="btn btn-green" id="vz-new" @click="vzApply('new')"><ic n="plus" :s="18"></ic>Uložiť ako nové rozloženie</button></div>
    <div class="sn-ch"><div class="sn-ch1"><b>Upraviť existujúce rozloženie „{{ pat.name }}“</b><p class="sm muted" v-if="!vzUse.length">Rozloženie „{{ pat.name }}“ používa len táto snímka, zmena sa prejaví len v nej.</p><p class="sm muted" v-else><b>Zmení sa v {{ vzUse.length + 1 }} snímkach</b> (táto a {{ vzUse.length }} {{ vzUse.length===1?'ďalšia':'ďalších' }}), ktoré toto rozloženie používajú: {{ vzUse.slice(0,3).map((s)=>s.name.slice(0,34)).join(', ') }}<template v-if="vzUse.length>3"> a ďalších</template>. Obsah ich sekcií sa preusporiada podľa poradia.</p></div><button class="btn btn-white" id="vz-over" :aria-disabled="vzShLk?'true':null" :aria-describedby="vzShLk?'s4-vzsh':null" @click="vzShLk||vzApply('over')"><ic n="save" :s="18"></ic>{{ vzUse.length?'Upraviť pre všetky snímky':'Upraviť existujúce rozloženie' }}</button></div>
    <p class="note warn" id="s4-vzsh" v-if="vzSh.length"><ic n="alert" :s="18"></ic><span>Rozloženie „{{ pat.name }}“ používa {{ A.patShareSum(vzSh) }}. {{ vzShLk ? 'Zdieľaná sekcia '+vzSh.filter((x)=>!x.ok||x.moved).map((x)=>x.z).join(', ')+' by sa zmenila alebo zanikla – úpravu uložte ako nové rozloženie, alebo zdieľané rozloženie upravte v Obsah › Rozloženia.' : 'Zdieľaná sekcia ostane bez zmeny.' }}</span></p><!-- 14S4 (rozh. 122) -->
    <p class="note warn" v-if="m.vzm.drop.length||m.vzm.dropO" id="vz-drop"><ic n="alert" :s="18"></ic><span>Sekcií ubudlo. <template v-if="m.vzm.drop.length">Z tejto snímky sa odstráni obsah sekcií: {{ m.vzm.drop.join(', ') }}. </template><template v-if="m.vzm.dropO">V {{ A.n(m.vzm.dropO,'snimka') }} ďalších sa odstráni obsah sekcií navyše (len pri úprave existujúceho rozloženia).</template></span></p>
    <div class="dlg-b"><button class="btn btn-white" id="vz-back" data-autofocus @click="m.vzm=null">Zrušiť, späť k úprave rozloženia</button></div>
  </sn-dlg>
  <teleport to="body"><div class="sn-wins" v-if="m.step===2&&!m.vz&&!m.vzm">
    <sn-win v-if="wo('sek')" k="sek" title="Sekcie" icon="list" keep=".sn-z" :x="m.win.sek.x" :y="m.win.sek.y" :z="m.win.sek.z" :w="268" @close="win('sek',false)" @front="front('sek')" @move="move('sek',$event)">
      <ul class="pw-ls sn-ls" :aria-label="'Zoznam sekcií, '+m.zs.length"><li v-for="z in order" :key="z.id" :data-lz="z.id" :class="[colorOf(z),{sel:m.sel===z.id}]"><button type="button" class="pwl-b" :aria-pressed="String(m.sel===z.id)" @click="selectZ(z.id)"><i class="pwl-d"></i><span class="ell">{{ label(z) }}</span><small :class="{'o-t':!m.sec[z.id]}">{{ typeOf(z)||'prázdna' }}</small></button></li></ul></sn-win>
    <sn-win v-if="wo('gal')" k="gal" title="Galéria" icon="image" keep="#sn-opengal, #q1-img-gal, .sn-z.r1-zm" :x="m.win.gal.x" :y="m.win.gal.y" :z="m.win.gal.z" :w="300" :nudge="m.win.gal.auto?m.win.gal.nudge:0" @close="win('gal',false)" @front="front('gal')" @move="move('gal',$event)">
      <div class="sn-gh"><div class="search-in"><ic n="search" :s="16"></ic><input class="inp sm" type="search" id="sn-gq" v-model="m.gq" placeholder="Hľadať súbor" aria-label="Hľadať v galérii"></div><div class="seg2" role="group" aria-label="Druh súboru" v-if="!caps.ep"><button type="button" v-for="k in [['all','Všetko'],['img','Obrázky'],['vid','Videá']]" :key="k[0]" :class="{on:m.gt===k[0]}" :aria-pressed="String(m.gt===k[0])" @click="m.gt=k[0]">{{ k[1] }}</button></div><p class="sm muted" id="sn-gal-ep" v-else><ic n="image" :s="14"></ic> Len obrázky – e-papier nezobrazuje video.</p></div>
      <p class="sm muted sn-gt">{{ m.sel?'Kliknutím vložíte súbor do sekcie „'+label(sel1)+'“ alebo ho potiahnite na inú sekciu.':'Vyberte sekciu a kliknite na súbor, alebo súbor potiahnite na sekciu.' }}</p>
      <div class="sn-gg" v-if="media.length"><button v-for="it in media" :key="it.id" type="button" class="sn-gi" :data-m="it.id" :title="it.name" :aria-label="(it.t==='vid'?'Video ':'Obrázok ')+it.name+', vložiť do sekcie'" @pointerdown="galDown($event,it)" @click="galClick(it)"><media-thumb :m="it"></media-thumb><span class="ell">{{ it.name }}</span></button></div>
      <p class="sm muted" v-else>Nič sa nenašlo.</p></sn-win>
    <sn-win v-if="wo('disp')" k="disp" title="Zmena displeja" icon="monitor" keep="#sn-ov-disp" :x="m.win.disp.x" :y="m.win.disp.y" :z="m.win.disp.z" :w="300" @close="win('disp',false)" @front="front('disp')" @move="move('disp',$event)">
      <div class="sn-dcw"><h3 class="pw-gh">Ovládanie</h3><div class="seg2" role="group" aria-label="Dotyk"><button type="button" :class="{on:!m.touch}" :aria-pressed="String(!m.touch)" @click="setTouch(false)">Nedotykový</button><button type="button" :class="{on:m.touch}" :aria-pressed="String(m.touch)" @click="setTouch(true)">Dotykový</button></div>
        <label class="check" v-if="caps.hwN===null"><input type="checkbox" :checked="m.hw" @change="setHw($event.target.checked)"><i></i><span>HW tlačidlá</span></label><p class="sm" id="sn-hwdev" v-else>{{ caps.hwN ? 'HW tlačidlá: ' + caps.hwN + ' (podľa zariadenia)' : 'Zariadenie nemá HW tlačidlá.' }}</p>
        <h3 class="pw-gh">Veľkosť displeja</h3><size-chips :sizes="m.sizes" :options="sizes" aria="Veľkosť displeja" cls="sm" @toggle="setSize"></size-chips>
        <h3 class="pw-gh">Orientácia</h3><div class="seg2" role="group" aria-label="Orientácia"><button type="button" :class="{on:ori==='v'}" :aria-pressed="String(ori==='v')" :disabled="!canOrient" @click="setOrient('v')">Na výšku</button><button type="button" :class="{on:ori==='h'}" :aria-pressed="String(ori==='h')" :disabled="!canOrient" @click="setOrient('h')">Na šírku</button></div>
        <p class="sm muted">{{ dimTxt }}{{ szV }} · {{ ratio }}<template v-if="!canOrient"> · pevná orientácia</template></p><p class="hint sn-lock" v-if="!canOrient"><ic n="lock" :s="14"></ic>{{ caps.ori.why }}</p></div></sn-win>
    <sn-win v-if="hwOn&&wo('hw')" k="hw" title="HW tlačidlá" icon="zap" keep=".sn-hwbar" :x="m.win.hw.x" :y="m.win.hw.y" :z="m.win.hw.z" :w="320" @close="win('hw',false)" @front="front('hw')" @move="move('hw',$event)">
      <div class="sn-dcw"><div class="field" v-if="caps.hwN===null"><label for="sn-hwn">Počet tlačidiel</label><select class="inp sel sm" id="sn-hwn" v-model.number="m.hwN" @change="dirty"><option v-for="n in 5" :key="n" :value="n">{{ n }}</option></select></div><p class="sm" id="sn-hwn-dev" v-else>Počet tlačidiel podľa zariadenia „{{ caps.name }}“: {{ caps.hwN }}<template v-if="m.hwN!==caps.hwN"> (snímka má nastavených {{ m.hwN }}) <button type="button" class="linkbtn" id="sn-hwn-fix" @click="hwFit">Použiť {{ caps.hwN }}</button></template></p>
        <div class="sn-hb" :class="{sel:m.hwSel===i}" v-for="(b,i) in hwBar" :key="i"><span class="sn-hbn">{{ i+1 }}</span><div class="grow"><input class="inp sm" :value="b.l" maxlength="14" :aria-label="'Popis tlačidla '+(i+1)" @input="hwSet(i,'l',$event.target.value)"><select class="inp sel sm" :aria-label="'Akcia tlačidla '+(i+1)" :value="b.a" @change="hwSet(i,'a',$event.target.value)"><option v-for="a in HWA" :key="a[0]" :value="a[0]" :disabled="a[0]==='sound'&&!caps.spk">{{ a[1] }}{{ a[0]==='sound'&&!caps.spk?' (zariadenie nemá reproduktor)':'' }}</option></select>
          <select v-if="b.a==='slide'" class="inp sel sm" :aria-label="'Snímka tlačidla '+(i+1)" :value="b.s" @change="hwSet(i,'s',+$event.target.value)"><option :value="0">Vyberte snímku</option><option v-for="s in slideList()" :key="s.id" :value="s.id">{{ s.name.slice(0,40) }}</option></select>
          <select v-if="b.a==='sound'" class="inp sel sm" :aria-label="'Zvuk tlačidla '+(i+1)" :value="b.snd" @change="hwSet(i,'snd',$event.target.value)"><option value="">Vyberte zvuk</option><option v-for="s in soundList()" :key="s.id" :value="s.id">{{ s.name }}</option></select></div></div>
        <p class="sm muted">Predvolené akcie sú nastavené v rozložení. Popis sa zobrazí v pätičke nad tlačidlom.</p></div></sn-win>
    <sn-win v-if="wo('lay')" k="lay" title="Vybrať rozloženie" icon="layout" :x="m.win.lay.x" :y="m.win.lay.y" :z="m.win.lay.z" :w="320" @close="win('lay',false)" @front="front('lay')" @move="move('lay',$event)">
      <p class="sm muted sn-gt">Kliknutím zmeníte rozloženie snímky, obsah sekcií sa prenesie podľa poradia. Zmenu vrátite krokom späť (Ctrl+Z).</p>
      ${PATGAL('-w')}</sn-win>
    <div class="sn-ghost" v-if="gdrag" :style="{left:gdrag.x+'px',top:gdrag.y+'px'}" aria-hidden="true"><media-thumb :m="gdrag.it"></media-thumb></div>
  </div></teleport>
  ${IMP}
  </template>
</div>`
  };
  VIEWS['v-snimka'].computed.SPECIAL = () => SPECIAL;
  VIEWS['v-snimka'].mixins.push(O2X); VIEWS['v-snimka'].mixins.push(Q1X); /* 14O2: nové správanie sekcií v samostatnom mixine (menej konfliktov so súbežnou 14O1) */
})();

