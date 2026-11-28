
/* Testovacie dáta (deterministické, seed). Žiadne volania na backend. */
window.D = (function () {
  let s = 20261110;
  const R = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = (a) => a[Math.floor(R() * a.length)];
  const NOW = Date.now(), H = 3600e3, DAY = 864e5;
  const norm = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  /* 14e: veľkosti zoradené vzostupne (všetky výbery displeja berú poradie kľúčov) */
  const SIZES = { '13″': { w: 1200, h: 1600, r: 3 / 4, u: 1 }, '21,5″': { w: 1080, h: 1920, r: 9 / 16, u: 1 }, '25″': { w: 1800, h: 3200, r: 9 / 16, u: 1 }, '29″': { w: 1920, h: 540, r: 32 / 9, u: 0.27 }, '31″': { w: 1080, h: 1920, r: 9 / 16, u: 1 }, '43″': { w: 1080, h: 1920, r: 9 / 16, u: 1 }, '55″': { w: 2160, h: 3840, r: 9 / 16, u: 1 }, '65″': { w: 1920, h: 1080, r: 16 / 9, u: 0.56 } };
  /* 14Q4 (rozh. 82): LED tabule – veľkosť = raster v bodoch (led.c × led.r). w/h sú body × 10, aby pravidlá v px (min. 160 px sekcie) platili rovnako;
     kľúče nie sú vymenovateľné – Object.keys(D.SIZES) (čipy veľkostí LCD) ich neponúka, D.SIZES[kľúč] a A.dimOf ich nájdu. */
  [[192, 64], [256, 128], [288, 48], [192, 32], [128, 64], [128, 160]].forEach(([c, r]) => Object.defineProperty(SIZES, 'LED ' + c + '×' + r, { enumerable: false, value: { w: c * 10, h: r * 10, r: c / r, u: Math.min(1, r / c), led: { c, r } } }));
  /* farby diód: [kľúč, názov, farba svietiacej diódy] – jednofarebná tabuľa má jednu (vlastnosť typu zariadenia), RGB tabuľa ich ponúka pri texte sekcie */
  const LEDCOL = [['amber', 'Jantárová', '#FFB62E'], ['yellow', 'Žltá', '#FFE34D'], ['orange', 'Oranžová', '#FF7A1A'], ['red', 'Červená', '#FF4A3D'], ['magenta', 'Purpurová', '#FF5CE0'], ['blue', 'Modrá', '#4D9BFF'], ['cyan', 'Azúrová', '#35E6E6'], ['green', 'Zelená', '#3DE06A'], ['white', 'Biela', '#EAF2FF']];
  /* 14N3 (rozh. 64): Odchody, Cestovné poriadky a Detail linky sú v ponuke jeden typ „Cestovné poriadky“ (MENU, grp transit), v dátach ostávajú tri typy; sub = druh v zátvorke */
  const TYPES = [
    { id: 'image', name: 'Obrázok', ic: 'image', dyn: false, desc: 'Fotka alebo grafika' },
    { id: 'video', name: 'Video', ic: 'video', dyn: false, desc: 'Krátke video v slučke' },
    { id: 'departures', name: 'Cestovné poriadky', sub: 'Odchody/príchody vozidiel', grp: 'transit', ic: 'bus', dyn: true, desc: 'Odchody, cestovné poriadky a priebehy liniek' },
    { id: 'timetable', name: 'Cestovné poriadky', sub: 'Cestovný poriadok zastávky', grp: 'transit', ic: 'bus', dyn: true, desc: 'Odchody, cestovné poriadky a priebehy liniek' },
    { id: 'link', name: 'Odkaz', ic: 'link', dyn: true, desc: 'Zobrazí webovú stránku' },
    { id: 'map', name: 'Mapa', ic: 'map', dyn: true, desc: 'Mapa okolia zastávky' },
    { id: 'weather', name: 'Počasie', ic: 'sun', dyn: true, desc: 'Teplota a predpoveď' },
    { id: 'line', name: 'Cestovné poriadky', sub: 'Detail linky', grp: 'transit', ic: 'bus', dyn: true, desc: 'Odchody, cestovné poriadky a priebehy liniek' },
    { id: 'infomenu', name: 'Info menu', ic: 'grid', dyn: true, desc: 'Dotykové dlaždice s ponukou' },
    { id: 'vroute', name: 'Vozidlová trasa', ic: 'vehicle', dyn: true, desc: 'Trasa vozidla z palubného počítača' },
    { id: 'calendar', name: 'Kalendár', ic: 'calendar', dyn: true, desc: 'Dnešný dátum, meniny a sviatky' },
    { id: 'water', name: 'Vodné dielo', ic: 'drop', dyn: true, desc: 'Hladiny, výkon a prietok vodného diela' },
    { id: 'time', name: 'Čas', ic: 'clock', dyn: true, desc: 'Hodiny a dátum' },
    /* 14S4 (rozh. 121): Text pre LCD a e-papier – skutočný text (nie obrázok), písmo sa prispôsobí sekcii; na LED ostáva LED Text (ledtext). Viewer: nový komponent Text (HTML) */
    { id: 'text', name: 'Text', ic: 'text', dyn: false, desc: 'Nadpis a text priamo na displeji' },
    /* 14Q4: typy len pre LED tabuľu (led: true) – v ponuke LCD (MENU, filter knižnice) nie sú */
    { id: 'ledtext', name: 'Text', ic: 'edit', dyn: false, led: true, desc: 'Statický alebo bežiaci text a piktogramy' },
    { id: 'ledroute', name: 'Linka a smer', ic: 'vehicle', dyn: true, led: true, veh: true, desc: 'Číslo linky a cieľ na tabuli vozidla' }
  ];
  const TRANSIT = ['departures', 'timetable', 'line'];
  /* 14S2 (rozh. 117): konfigurácia organizácie – v produkcii parameter Vieweru zo settings.txt organizácie (cpColor: green | red | blue | orange, README Vieweru);
     predvolená farebná schéma cestovných poriadkov pre sekcie s voľbou „Podľa organizácie“ */
  const ORGCFG = { cpColor: 'green' };
  /* ponuka typov (výber obsahu, filter knižnice): jedna položka transit namiesto troch dátových typov */
  const MENU = TYPES.filter((t) => !t.led && (t.grp !== 'transit' || t.id === 'departures')).map((t) => (t.grp ? { id: 'transit', name: t.name, ic: t.ic, dyn: true, desc: t.desc, of: TRANSIT } : t));
  const TYPE = Object.fromEntries(TYPES.map((t) => [t.id, t]));
  const SCENES = [['sc1', 'Zlatý západ nad mestom'], ['sc2', 'Tatry v rannom svetle'], ['sc3', 'Námestie večer'], ['sc4', 'Jesenný les'], ['sc5', 'Jazero a hmla'], ['sc6', 'Zimná krajina'], ['sc7', 'Vianočné trhy'], ['sc8', 'Letná lúka']].map(([id, name]) => ({ id, name }));
  const CLIPS = [['v1', 'Mestský ruch'], ['v2', 'Nové električky'], ['v3', 'Bezpečnosť v doprave'], ['v4', 'Výluka – animácia']].map(([id, name]) => ({ id, name }));

  /* ---- mestá ---- */
  const TOWNS = ('Bratislava|48.15|17.11|9;Trnava|48.38|17.59|6;Nitra|48.31|18.09|6;Trenčín|48.89|18.04|6;Žilina|49.22|18.74|10;Banská Bystrica|48.74|19.15|7;Prešov|49.00|21.24|7;Košice|48.72|21.26|9;Martin|49.07|18.92|7;Poprad|49.06|20.30|6;Zvolen|48.58|19.12|5;Považská Bystrica|49.12|18.45|4;Prievidza|48.77|18.62|5;Michalovce|48.76|21.92|4;Nové Zámky|47.99|18.16|4;Komárno|47.76|18.13|4;Levice|48.22|18.61|4;Humenné|48.94|21.91|3;Bardejov|49.29|21.27|3;Liptovský Mikuláš|49.08|19.61|4;Ružomberok|49.08|19.31|4;Lučenec|48.33|19.67|3;Piešťany|48.59|17.83|3;Topoľčany|48.56|18.17|3;Dubnica nad Váhom|48.96|18.17|2;Partizánske|48.63|18.38|3;Púchov|49.12|18.33|2;Čadca|49.44|18.79|3;Dolný Kubín|49.21|19.30|3;Rimavská Sobota|48.38|20.02|2;Spišská Nová Ves|48.95|20.56|3;Snina|48.99|22.15|2;Senica|48.68|17.37|2;Skalica|48.85|17.23|2;Malacky|48.44|17.02|2;Pezinok|48.29|17.27|2;Senec|48.22|17.40|2;Dunajská Streda|47.99|17.62|3;Galanta|48.19|17.73|2;Šaľa|48.15|17.88|2;Hlohovec|48.43|17.80|2;Myjava|48.76|17.57|2;Nové Mesto nad Váhom|48.76|17.83|2;Bánovce nad Bebravou|48.72|18.26|2;Handlová|48.73|18.76|2;Žiar nad Hronom|48.59|18.85|2;Brezno|48.80|19.64|2;Detva|48.56|19.42|2;Banská Štiavnica|48.46|18.90|2;Veľký Krtíš|48.23|19.34|1;Poltár|48.43|19.80|1;Revúca|48.68|20.12|1;Rožňava|48.66|20.53|2;Gelnica|48.86|20.94|1;Trebišov|48.63|21.72|2;Vranov nad Topľou|48.89|21.68|2;Svidník|49.31|21.57|1;Stará Ľubovňa|49.30|20.69|2;Kežmarok|49.14|20.43|2;Levoča|49.02|20.59|1;Tvrdošín|49.33|19.56|1;Námestovo|49.41|19.48|1;Kysucké Nové Mesto|49.30|18.79|2;Turzovka|49.40|18.62|1;Bytča|49.22|18.56|1;Rajec|49.09|18.64|1;Vrútky|49.11|18.92|2;Turčianske Teplice|48.86|18.86|1;Krupina|48.36|19.07|1;Šahy|48.07|18.95|1;Štúrovo|47.80|18.72|1;Vráble|48.24|18.30|1;Zlaté Moravce|48.38|18.40|1;Sereď|48.29|17.73|1;Stupava|48.28|17.03|1;Modra|48.33|17.31|1;Sabinov|49.10|21.10|1;Sobrance|48.74|22.18|1;Medzilaborce|49.27|21.90|1;Stropkov|49.20|21.65|1;Tornaľa|48.42|20.40|1;Fiľakovo|48.27|19.83|1;Banská Belá|48.43|18.93|1;Kremnica|48.71|18.91|1;Liptovský Hrádok|49.04|19.72|1;Vysoké Tatry|49.15|20.20|2').split(';').map((t, i) => { const a = t.split('|'); return { id: i, name: a[0], lat: +a[1], lon: +a[2], w: +a[3] }; });
  const TOWN = (n) => TOWNS.find((t) => t.name === n);
  /* 14P3 (rozh. 79): 8 samosprávnych krajov SR; mesto → kraj (bez polygónov), miesto dedí kraj svojho mesta (nižšie pri byTown) */
  const KRAJE = [['BA', 'Bratislavský'], ['TT', 'Trnavský'], ['TN', 'Trenčiansky'], ['NR', 'Nitriansky'], ['ZA', 'Žilinský'], ['BB', 'Banskobystrický'], ['PO', 'Prešovský'], ['KE', 'Košický']].map(([k, n]) => ({ k, n, name: n + ' kraj' }));
  Object.entries({ BA: 'Bratislava|Malacky|Pezinok|Senec|Stupava|Modra', TT: 'Trnava|Piešťany|Senica|Skalica|Dunajská Streda|Galanta|Hlohovec|Sereď', TN: 'Trenčín|Považská Bystrica|Prievidza|Dubnica nad Váhom|Partizánske|Púchov|Myjava|Nové Mesto nad Váhom|Bánovce nad Bebravou|Handlová', NR: 'Nitra|Nové Zámky|Komárno|Levice|Topoľčany|Šaľa|Šahy|Štúrovo|Vráble|Zlaté Moravce', ZA: 'Žilina|Martin|Liptovský Mikuláš|Ružomberok|Čadca|Dolný Kubín|Tvrdošín|Námestovo|Kysucké Nové Mesto|Turzovka|Bytča|Rajec|Vrútky|Turčianske Teplice|Liptovský Hrádok', BB: 'Banská Bystrica|Zvolen|Lučenec|Rimavská Sobota|Žiar nad Hronom|Brezno|Detva|Banská Štiavnica|Veľký Krtíš|Poltár|Revúca|Krupina|Tornaľa|Fiľakovo|Banská Belá|Kremnica', PO: 'Prešov|Poprad|Humenné|Bardejov|Snina|Vranov nad Topľou|Svidník|Stará Ľubovňa|Kežmarok|Levoča|Sabinov|Medzilaborce|Stropkov|Vysoké Tatry', KE: 'Košice|Michalovce|Spišská Nová Ves|Rožňava|Gelnica|Trebišov|Sobrance' }).forEach(([k, s]) => s.split('|').forEach((n) => { TOWN(n).kraj = k; }));
  const SUF = ['Autobusová stanica', 'Železničná stanica', 'Námestie', 'Sídl. Juh', 'Sídl. Východ', 'Sídl. Západ', 'Sídl. Podháj', 'Sídl. Centrum', 'Nemocnica', 'Poliklinika', 'Pošta', 'Obecný úrad', 'Mestský úrad', 'Kostol', 'Cintorín', 'Základná škola', 'Gymnázium', 'Univerzita', 'Obchodné centrum', 'Priemyselný park', 'Mlyn', 'Rázcestie', 'Pod lesom', 'Športová hala', 'Štadión', 'Požiarna zbrojnica', 'Zdravotné stredisko', 'Kultúrny dom', 'Park', 'Most', 'Kruhový objazd', 'Čerpacia stanica', 'Pri kríži', 'Na vŕšku', 'Dolina', 'Ul. Mlynská', 'Ul. Hviezdoslavova', 'Ul. Štefánikova', 'Ul. SNP', 'Ul. Hlavná', 'Ul. Školská', 'Ul. Cintorínska', 'Ul. Mierová', 'Ul. Nová', 'Technické služby', 'Aquapark', 'Kúpalisko', 'Hotel Slovan', 'Stará tržnica', 'Rázcestie Kopanice'];
  const BIG = new Set(['Bratislava', 'Košice', 'Žilina', 'Nitra', 'Trnava', 'Trenčín', 'Prešov', 'Banská Bystrica', 'Martin', 'Poprad']);

  const places = [];
  const used = new Set();
  const addPlace = (o) => { const p = Object.assign({ id: places.length + 1, snr: 100000 + places.length * 7 + ri(0, 6), side: 0, plat: 1 }, o); places.push(p); used.add(p.name); return p; };
  /* kurátorské miesta (ukážkový tok) */
  const cur = [['Žilina', 'Hlavná stanica'], ['Žilina', 'Autobusová stanica'], ['Martin', 'Sídl. Ľadoveň'], ['Martin', 'Nemocnica'], ['Poprad', 'Železničná stanica'], ['Partizánske', 'Námestie'], ['Partizánske', 'Pošta'], ['Partizánske', 'Mestský úrad'], ['Partizánske', 'Sídl. Šípok']];
  cur.forEach(([t, n]) => { const T = TOWN(t); addPlace({ type: 'stop', name: t + ', ' + n, lat: T.lat + (R() - .5) * .02, lon: T.lon + (R() - .5) * .03, town: t, plat: /stanica/i.test(n) ? ri(1, 4) : 1 }); });
  const wsum = TOWNS.reduce((a, t) => a + t.w, 0);
  const pickTown = () => { let r = R() * wsum; for (const t of TOWNS) { r -= t.w; if (r <= 0) return t; } return TOWNS[0]; };
  while (places.length < 3382) {
    const T = pickTown(); let suf = pick(SUF); if (BIG.has(T.name) && R() < .06) suf = 'Hlavná stanica';
    let nm = T.name + ', ' + suf, k = 2; while (used.has(nm)) { nm = T.name + ', ' + suf + ' ' + k++; if (k > 6) { suf = pick(SUF); k = 2; nm = T.name + ', ' + suf; } }
    addPlace({ type: 'stop', name: nm, lat: T.lat + (R() - .5) * .07, lon: T.lon + (R() - .5) * .1, town: T.name, plat: /stanica/i.test(suf) ? ri(1, 5) : 1 });
  }
  const VEN = ['Turistické informácie', 'Nemocnica', 'Radnica', 'Vlaková stanica', 'Univerzita', 'Múzeum', 'Obchodné centrum', 'Kúpele', 'Aquapark', 'Knižnica', 'Kultúrne centrum', 'Hrad'];
  ['Žilina', 'Martin', 'Poprad', 'Prešov', 'Košice', 'Banská Bystrica', 'Nitra', 'Trnava', 'Trenčín', 'Bratislava', 'Piešťany', 'Liptovský Mikuláš', 'Partizánske', 'Levoča', 'Bardejov'].forEach((t, i) => {
    const T = TOWN(t); for (let k = 0; k < 2; k++) addPlace({ type: 'info', name: 'Info bod – ' + VEN[(i * 2 + k) % VEN.length] + ' ' + t, lat: T.lat + (R() - .5) * .02, lon: T.lon + (R() - .5) * .03, town: t });
  });
  addPlace({ type: 'vehicle', name: 'Autobus EV-123AB (linka 5)', lat: 49.2, lon: 18.76, town: 'Žilina' });
  addPlace({ type: 'parking', name: 'Parkovisko P+R Žilina – Rondel', lat: 49.2, lon: 18.72, town: 'Žilina' });
  addPlace({ type: 'parking', name: 'Parkovisko Nemocnica Martin', lat: 49.05, lon: 18.93, town: 'Martin' });
  addPlace({ type: 'charger', name: 'Nabíjacia stanica Žilina – OC Mirage', lat: 49.24, lon: 18.74, town: 'Žilina' });
  addPlace({ type: 'charger', name: 'Nabíjačka Poprad – Aquacity', lat: 49.07, lon: 20.28, town: 'Poprad' });
  const byTown = {}; places.forEach((p) => (byTown[p.town] = byTown[p.town] || []).push(p));
  Object.entries(byTown).forEach(([t, a]) => { const k = TOWN(t).kraj; a.forEach((p) => { p.kraj = k; }); });
  const PBY = Object.fromEntries(places.map((p) => [p.id, p]));

  /* ---- vzory ---- */
  const BODY = [
    ['1 plocha', (y, h) => [[0, y, 100, h]]],
    ['2 riadky 50/50', (y, h) => [[0, y, 100, h / 2], [0, y + h / 2, 100, h / 2]]],
    ['2 riadky 60/40', (y, h) => [[0, y, 100, h * .6], [0, y + h * .6, 100, h * .4]]],
    ['2 riadky 70/30', (y, h) => [[0, y, 100, h * .7], [0, y + h * .7, 100, h * .3]]],
    ['3 riadky', (y, h) => [[0, y, 100, h * .4], [0, y + h * .4, 100, h * .3], [0, y + h * .7, 100, h * .3]]],
    ['2 stĺpce', (y, h) => [[0, y, 50, h], [50, y, 50, h]]],
    ['2 × 2', (y, h) => [[0, y, 50, h / 2], [50, y, 50, h / 2], [0, y + h / 2, 50, h / 2], [50, y + h / 2, 50, h / 2]]],
    ['1 + 2', (y, h) => [[0, y, 100, h / 2], [0, y + h / 2, 50, h / 2], [50, y + h / 2, 50, h / 2]]],
    ['2 + 1', (y, h) => [[0, y, 50, h / 2], [50, y, 50, h / 2], [0, y + h / 2, 100, h / 2]]],
    ['Bočný pás 30/70', (y, h) => [[0, y, 30, h], [30, y, 70, h]]],
    ['3 stĺpce', (y, h) => [[0, y, 33.3, h], [33.3, y, 33.4, h], [66.7, y, 33.3, h]]],
    ['Hlavná + 3 pruhy', (y, h) => [[0, y, 100, h * .55], [0, y + h * .55, 100, h * .15], [0, y + h * .7, 100, h * .15], [0, y + h * .85, 100, h * .15]]]
  ];
  const patterns = [];
  const mkPattern = (bi, hdr, ftr, name) => {
    const hh = hdr ? 9 : 0, fh = ftr ? 12 : 0; const zs = []; let n = 0;
    if (hdr) zs.push({ id: 'z' + ++n, x: 0, y: 0, w: 100, h: hh, role: 'hl' });
    BODY[bi][1](hh, 100 - hh - fh).forEach((r) => zs.push({ id: 'z' + ++n, x: r[0], y: r[1], w: r[2], h: r[3], role: '' }));
    if (ftr) zs.push({ id: 'z' + ++n, x: 0, y: 100 - fh, w: 100, h: fh, role: 'pat' });
    zs.forEach((z) => { z.x = +z.x.toFixed(1); z.y = +z.y.toFixed(1); z.w = +z.w.toFixed(1); z.h = +z.h.toFixed(1); });
    patterns.push({ id: patterns.length + 1, size: '31″', orient: 'v', name: name || (BODY[bi][0] + (hdr ? ' + hlavička' : '') + (ftr ? ' + pätička' : '')), zones: zs, touch: !!ftr, template: false, bi, hdr, ftr });
  };
  for (const [h, f] of [[0, 0], [1, 0], [1, 1], [0, 1]]) for (let b = 0; b < BODY.length && patterns.length < 61; b++) { if (patterns.length >= 61) break; if (h === 0 && f === 0 && b === 11) continue; mkPattern(b, h, f); }
  while (patterns.length < 61) mkPattern(patterns.length % BODY.length, 1, 0, 'Vlastné rozloženie ' + (patterns.length - 46));
  patterns[0].name = '1×1 – celá plocha'; patterns[0].template = true;

  /* ---- snímky ---- */
  const slides = [];
  const hdrTitle = (t) => t || 'Info';
  const PD = () => ({
    image: { img: pick(SCENES).id, fit: 'cover', upload: '', compress: true },
    video: { clip: pick(CLIPS).id, mute: true, name: '' },
    departures: { stop: '', design: 1 },
    timetable: { stop: '', kind: 'MHD' },
    link: { url: 'https://www.dpmz.sk/aktuality' },
    map: { mode: 'classic', plats: 0, stop: '' },
    weather: { place: 'Žilina', full: false, gold: false },
    line: { detail: 1, line: '' },
    infomenu: { tabs: ['Odchody', 'Mapa mesta', 'Počasie', 'Kontakty'], ticons: ['infoMenu/svg/bus', 'svg/location', 'infoMenu/svg/fluent--weather-hail-day-48-filled', 'vd/svg/info'] },
    vroute: { design: 1 },
    calendar: {},
    water: { works: 1, design: 1 },
    time: { fmt: 'both' },
    text: { text: 'Váš text', size: '', al: 'l', va: 't', col: 'white' }, /* 14S4: bez náhodných čísel – poradie R() sa nemení */
    ledtext: { text: 'Váš text' }, ledroute: { rowA: 'dest', rowB: 'via' }
  });
  const defProps = (type, o = {}) => Object.assign({}, PD()[type] || {}, o);
  const mkSection = (type, props) => ({ type, props: defProps(type, props || {}) });
  /* 14N3: migrácia uložených props sekcie na nastavenia podľa Vieweru (čistá funkcia, bez náhodných čísel; volá sa po vygenerovaní dát a pri otvorení snímky) */
  const FICO = { home: 'vd/svg/info', bus: 'vd/svg/bus', route: 'svg/directions', map: 'svg/location', sun: 'vd/svg/mrak', pin: 'svg/location', info: 'vd/svg/info', msg: 'infoMenu/svg/oznam', calendar: 'vd/svg/kalendar', star: 'vd/svg/hviezda', globe: 'vd/svg/globe-person', help: 'vd/svg/info' };
  const migSec = (x) => {
    if (!x || !x.props) return x; const p = x.props;
    if (x.type === 'line') { if (+p.detail === 4) p.detail = 1; if (p.detail === undefined) p.detail = 1; delete p.kind; } /* „Linka na mape“ Viewer nekreslí → Plný */
    else if (x.type === 'timetable') delete p.design;
    else if (x.type === 'departures') { delete p.rows; delete p.countdown; delete p.lite; }
    else if (x.type === 'weather') delete p.tpl;
    else if (x.type === 'water') { if (p.works === undefined) p.works = /gabčíkovo/i.test(p.station || '') ? 3 : /žilina/i.test(p.station || '') ? 2 : 1; delete p.station; delete p.metrics; }
    else if (x.type === 'calendar') { delete p.span; delete p.holidays; }
    else if (x.type === 'infomenu') { if (!p.ticons) p.ticons = (p.tabs || []).map(() => 'infoMenu/svg/oznam'); } /* interactive/iLinks ostávajú v dátach (rozh. používateľa 23. 11.: UI a náhľad ich ignorujú) */
    else if (x.type === 'footer' && p.icons) p.icons = p.icons.map((k) => FICO[k] || k);
    return x;
  };
  const bodyZones = (pat) => pat.zones.filter((z) => !z.role);
  const mkSlide = (name, pid, kinds, extra = {}) => {
    const pat = patterns[pid - 1]; const sec = {}; let k = 0;
    pat.zones.forEach((z) => {
      if (z.role === 'hl') sec[z.id] = { type: 'header', props: { title: extra.title || name.split(' – ')[0], day: true } };
      else if (z.role === 'pat') sec[z.id] = { type: 'footer', props: { items: ['Domov', 'Plán cesty', 'Mapa', 'SK / EN'] } };
      else { const kd = kinds[k++ % kinds.length]; sec[z.id] = kd ? (typeof kd === 'string' ? mkSection(kd) : mkSection(kd[0], kd[1])) : null; }
    });
    const sl = Object.assign({ id: slides.length + 1, name, patternId: pid, size: '31″', sections: sec, tags: [], touch: pat.touch, template: false, sizes: ['31″'], updated: NOW - ri(1, 200) * DAY / 4, author: pick(['Miroslav Heglas', 'Jana Kováčová', 'Peter Mráz']) }, extra);
    delete sl.title; slides.push(sl); return sl;
  };

  /* ---- playlisty ---- */
  const playlists = [];
  const addPL = (o) => { const p = Object.assign({ id: playlists.length + 1, name: '', size: '31″', def: false, slides: [], created: NOW - ri(5, 400) * DAY, author: pick(['Miroslav Heglas', 'Jana Kováčová', 'Peter Mráz']), loop: true }, o); playlists.push(p); return p; };
  const ps = (arr) => arr.map((x) => ({ slide: x.id, sec: 15 }));
  const assignments = [];
  const addAs = (pl, p, from, to, o = {}) => { assignments.push(Object.assign({ id: assignments.length + 1, place: p.id, pl: pl.id, side: 0, from, to, up: true }, o)); };

  /* Predvolený playlist */
  const sDef1 = mkSlide('Vitajte – predvolená snímka', 2, ['image', 'departures'], { title: 'Vitajte', size: '31″' });
  sDef1.sections.z2.props.img = 'sc3';
  const sDef2 = mkSlide('Predvolené počasie', 1, ['weather']);
  const plDef = addPL({ name: 'Predvolený playlist Wertyz', def: true, slides: ps([sDef1, sDef2]) });

  /* Aktívne playlisty podľa miest */
  const PURP = ['centrum', 'autobusová stanica', 'sídliská', 'nemocnica a okolie', 'prímestské zastávky', 'informačné tabule'];
  const activeTowns = ['Žilina', 'Martin', 'Poprad', 'Partizánske', 'Prešov', 'Košice', 'Banská Bystrica', 'Nitra', 'Trnava', 'Trenčín', 'Bratislava', 'Zvolen', 'Prievidza', 'Piešťany', 'Liptovský Mikuláš', 'Ružomberok', 'Považská Bystrica', 'Michalovce', 'Humenné', 'Bardejov', 'Levice', 'Nové Zámky', 'Čadca', 'Dolný Kubín', 'Lučenec', 'Spišská Nová Ves', 'Topoľčany', 'Skalica', 'Senica', 'Púchov', 'Komárno', 'Dunajská Streda', 'Rožňava'];
  const showcase = [];
  activeTowns.forEach((tn, i) => {
    const pur = i === 0 ? 'autobusová stanica' : i === 3 ? 'nástenky' : pick(PURP);
    const T = byTown[tn].filter((p) => p.type === 'stop');
    const nPl = i === 0 ? 8 : i === 3 ? 4 : ri(2, 9);
    const chosen = T.slice(0, nPl);
    const first = chosen[0] || T[0];
    const sl = [];
    sl.push(mkSlide('Odchody – ' + first.name.split(', ')[1] + ' ' + tn, i % 3 === 2 ? 3 : 2, [['departures', { stop: first.name }], i % 3 === 2 ? ['departures', { stop: first.name, opposite: true }] : null, ['weather', { place: tn }]].filter((x) => x !== null), { title: tn }));
    sl.push(mkSlide('Počasie ' + tn, 1, [['weather', { place: tn, full: true }]], { title: tn }));
    sl.push(mkSlide('Mapa okolia – ' + tn, 3, [['map', { stop: first.name }], ['image']], { title: 'Okolie zastávky' }));
    if (R() < .7) sl.push(mkSlide('Aktuality ' + tn, 2, [['image'], 'timetable'], { title: 'Aktuality' }));
    if (i < 6) sl.push(mkSlide('Vítame vás v meste ' + tn, 1, [['image', { img: SCENES[i % 8].id }]], { title: 'Vitajte' }));
    const pl = addPL({ name: tn + ' – ' + pur, slides: sl.map((x) => ({ slide: x.id, sec: pick([10, 15, 15, 20, 30]) })), created: NOW - ri(20, 300) * DAY });
    showcase.push({ pl, chosen });
    chosen.forEach((p, k) => addAs(pl, p, NOW - ri(2, 60) * DAY, R() < .4 ? 0 : NOW + ri(3, 90) * DAY, { up: !(i === 5 && k === 0) }));
  });
  /* Jedna zastávka: expiruje o 2 dni, jedna už expirovala (pozornosť) */
  assignments[3].to = NOW + 2 * DAY; assignments[4].to = NOW + 28 * H;
  /* ďalšie playlisty (neprirad., sezónne, expirované, naplánované) */
  const OTH = ['Screen group 1', 'Screen group 2', 'parte', 'testScreenGroupp', 'Festival Rock pod Kameňom', 'Vianočné trhy 2026', 'Zimná údržba komunikácií', 'Veľkonočný program', 'Dni mesta', 'Adventný kalendár', 'Dopravné obmedzenia – november', 'Výluka trate Žilina – Čadca', 'Informácie o cestovnom', 'Bezpečnosť v doprave', 'Parkovisko – informácie', 'Turistické informácie', 'Kultúrne leto', 'Športový víkend', 'Kvíz pre cestujúcich', 'Zdravotné odporúčania', 'Novinky z mestskej polície', 'Tipy na výlet', 'Zberný dvor – otváracie hodiny', 'Voľby 2027', 'Dočasné dopravné obmedzenie – rekonštrukcia mosta cez Váh a súvisiace odklony liniek 5, 12 a 23 (jeseň 2026)', 'Inštalácia – testovacie tabule'];
  const sizes = ['31″', '31″', '31″', '31″', '25″', '13″', '29″', '65″'];
  let oi = 0; while (playlists.length < 81) {
    const nm = OTH[oi] || (pick(['Test ', 'Archív ', 'Kópia – ', 'Návrh ']) + pick(['leto', 'zima', 'linka 12', 'stanica', 'sídlisko', 'centrum', 'park']) + ' ' + (++oi));
    oi++; const sz = pick(sizes); const sl = [];
    const k = R() < .08 ? 0 : ri(1, 4);
    for (let j = 0; j < k; j++) { const t = pick([['image'], ['weather'], ['departures'], ['map'], ['video'], ['infomenu'], ['link']]); sl.push(mkSlide((OTH[oi - 1] ? OTH[oi - 1].split(' – ')[0].slice(0, 28) : 'Snímka') + ' ' + (j + 1), pick([1, 1, 2, 3, 6, 8, 14]), t, { size: sz, sizes: [sz] })); }
    addPL({ name: nm, size: sz, slides: ps(sl) });
  }
  const pls = playlists.filter((p) => !p.def && p.slides.length);
  /* expirované a naplánované */
  const pickFree = () => places[ri(100, 3000)];
  for (let i = 0; i < 6; i++) { const pl = pls[30 + i * 2]; const p = pickFree(); addAs(pl, p, NOW - 120 * DAY, NOW - ri(2, 40) * DAY); }
  for (let i = 0; i < 5; i++) { const pl = pls[44 + i]; const p = pickFree(); addAs(pl, p, NOW + ri(2, 20) * DAY, NOW + ri(40, 100) * DAY); }
  for (let i = 0; i < 3; i++) { const pl = pls[52 + i]; addAs(pl, pickFree(), NOW - 1 * DAY, 0, { up: false }); }
  /* info body */
  const infoPl = addPL({ name: 'Turistický infokiosk', slides: ps([mkSlide('Turistické informácie', 2, ['image', 'infomenu'], { title: 'Vitajte' }), mkSlide('Počasie a mapa', 3, ['weather', 'map'], { title: 'Okolie' })]) });
  places.filter((p) => p.type === 'info').slice(0, 26).forEach((p) => addAs(infoPl, p, NOW - ri(10, 80) * DAY, 0));
  /* extra – pár aktívnych na vozidle, parkovisku */
  const veh = places.find((p) => p.type === 'vehicle'); const vpl = addPL({ name: 'Linka 5 – vozidlový displej', slides: ps([mkSlide('Vozidlová trasa linky 5', 1, [['vroute']], { title: 'Linka 5' })]) });
  addAs(vpl, veh, NOW - 20 * DAY, 0);
  /* vytvorenie playlistu pre ukážku: „Vianoce 2026“ je naplánovaný, nepriradený */
  const xm = playlists.find((p) => p.name === 'Vianočné trhy 2026');
  if (xm && !xm.slides.length) xm.slides = ps([mkSlide('Vianočné trhy', 1, [['image', { img: 'sc7' }]], { title: 'Vianočné trhy' })]);
  /* šablóny + dotykové */
  slides.forEach((sl, i) => { if (i % 29 === 7) { sl.template = true; sl.tags.push('šablóna'); } if (R() < .12) sl.tags.push(pick(['bežné', 'počasie', 'mapa', 'sezónne'])); R(); /* 14h1: pôvodný náhodný údaj o rozlíšeniach (res) nahradili sizes; R() ostáva kvôli poradiu náhodných čísel */ });
  /* doplň na 409 snímok všeobecnými (nepoužité) */
  const GEN = ['Odchody – ', 'Mapa – ', 'Počasie – ', 'Kalendár udalostí – ', 'Info menu – ', 'Vodné merania – ', 'Detail linky ', 'Cestovný poriadok – ', 'Reklama – ', 'Kultúrny program – '];
  while (slides.length < 409) {
    const T = pick(TOWNS); const k = pick([['departures'], ['weather'], ['map'], ['calendar'], ['infomenu'], ['water'], ['line'], ['timetable'], ['image'], ['video'], ['image', 'weather'], ['departures', 'weather'], ['link']]);
    const pid = pick([1, 1, 1, 2, 2, 3, 6, 8, 15, 16, 17, 20, 22]);
    const nm = pick(GEN) + (k[0] === 'line' ? pick(['5', '12', '23', '31']) : T.name);
    const sz = R() < .86 ? '31″' : pick(['25″', '13″', '65″', '29″']);
    const sl = mkSlide(nm, Math.min(pid, 61), k.map((x) => [x, x === 'weather' ? { place: T.name } : x === 'departures' ? { stop: T.name + ', Autobusová stanica' } : {}]), { size: sz, sizes: [sz], title: T.name });
    if (R() < .1) sl.tags.push(pick(['bežné', 'počasie', 'mapa']));
  }
  slides[40].name = 'Odchody a mapa okolia pri nemocnici s veľmi dlhým názvom, ktorý sa nezmestí do jedného riadku karty';
  /* konzistencia: veľkosť snímok playlistu */
  playlists.forEach((pl) => { pl.slides.forEach((x) => { const sl = slides[x.slide - 1]; if (sl) { sl.size = pl.size; sl.sizes = [pl.size]; } }); });

  /* 14i2: dotykový playlist (infokiosk): vstupná snímka s Info menu, pätička so 4 záložkami, interaktívna sekcia, podsnímka, snímka dostupná len odkazom a sirota.
   * Bez náhodných čísel, aby sa ostatné údaje nezmenili; úpravou existujúceho playlistu infoPl sa nemení počet playlistov ani nepoužitých snímok. */
  (() => {
    const s1 = slides[infoPl.slides[0].slide - 1], s2 = slides[infoPl.slides[1].slide - 1];
    const ftr = (active) => ({ type: 'footer', props: { items: ['Domov', 'Odchody', 'Mapa', 'Počasie'], icons: ['home', 'bus', 'map', 'sun'], active } });
    const fill = (sl, pid, title, body, active) => { const pat = patterns[pid - 1]; const sec = {}; let k = 0; pat.zones.forEach((z) => { sec[z.id] = z.role === 'hl' ? { type: 'header', props: { title, day: true } } : z.role === 'pat' ? ftr(active) : mkSection(body[k][0], body[k++][1]); }); Object.assign(sl, { patternId: pid, sections: sec, touch: true }); return sl; };
    const mk = (name, n) => { const sl = { id: slides.length + 1, name, patternId: 1, size: '31″', sections: {}, tags: [], touch: true, template: false, sizes: ['31″'], updated: NOW - n * H, author: 'Miroslav Heglas' }; slides.push(sl); return sl; };
    const dep = mk('Odchody z centra', 3), depV = mk('Odchody – vlaky (po dotyku)', 4), map = mk('Mapa mesta', 5), kon = mk('Kontakty a otváracie hodiny', 6), det = mk('Detail: Pamätihodnosti', 7), xm = mk('Vianočné trhy – oznam', 8);
    fill(dep, 24, 'Odchody', [['departures', { stop: 'Žilina, Autobusová stanica' }]], 1); fill(depV, 24, 'Odchody vlakov', [['departures', { stop: 'Žilina, Železničná stanica' }]]);
    fill(map, 24, 'Mapa mesta', [['map', { stop: 'Žilina, Autobusová stanica' }]], 2); fill(s2, 26, 'Počasie', [['weather', { place: 'Žilina', full: true }], ['map', {}]], 3);
    fill(kon, 25, 'Kontakty', [['image', { img: 'sc2' }], ['infomenu', { tabs: ['Informačné centrum', 'Nemocnica', 'Polícia'], ticons: ['vd/svg/info', 'infoMenu/svg/oznam', 'svg/location'], interactive: true, iLinks: [det.id] }]]); fill(det, 24, 'Pamätihodnosti', [['image', { img: 'sc4' }]]); fill(xm, 24, 'Vianočné trhy', [['image', { img: 'sc7' }]]);
    fill(s1, 25, 'Vitajte', [['image', { img: 'sc5' }], ['infomenu', { tabs: ['Odchody', 'Mapa mesta', 'Počasie', 'Kontakty'], links: [[dep.id], [map.id], [s2.id], [kon.id]] }]], 0);
    /* 14Q1 (rozh. 81, 92): ukážka voľných dotykových plôch (všetky 4 akcie) na snímke Odchody z centra – „Vlaky“ otvára jej podsnímku; dotyk celej sekcie na Mape mesta.
     * Sekcia Kontaktov s uloženým interactive/iLinks ostáva ako ukážka starých dát (číta sa ako dotyk sekcie → Detail: Pamätihodnosti). Len doplnené vlastnosti, žiadne nové záznamy. */
    const hot = (id, name, x, y, o) => Object.assign({ id, name, x, y, w: 40, h: 7, look: 'text', text: '', icon: 'vd/svg/info', img: '', color: 'teal', act: 'sub', target: 0, url: '', say: '', snd: '', sndSrc: '' }, o);
    dep.hots = [hot('h1', 'Vlaky', 6, 66, { text: 'Odchody vlakov', target: depV.id }), hot('h2', 'Cestovné lístky', 54, 66, { look: 'icon', icon: 'infoMenu/svg/bus', text: 'Lístky online', color: 'dark', act: 'web', url: 'https://www.dpmz.sk/listky' }),
      hot('h3', 'Prečítať odchody', 6, 75, { text: 'Prečítať hlasom', color: 'white', act: 'say', say: 'Najbližšie odchody z centra nájdete na tejto obrazovke. Odchody vlakov otvoríte tlačidlom Odchody vlakov.' }), hot('h4', 'Zvukový signál', 54, 75, { look: 'icon', icon: 'infoMenu/svg/oznam', text: 'Gong', color: 'red', act: 'snd', snd: 'gong', sndSrc: 'gal' })];
    Object.values(map.sections).forEach((x) => { if (x && x.type === 'map') x.props.touch = { mode: 'whole', act: 'web', url: 'https://www.zilina.sk/mapa-mesta' }; });
    Object.assign(infoPl, { touch: true, idle: 60, backBtn: true, slides: [{ slide: s1.id, sec: 20, adv: 'touch' }, { slide: dep.id, sec: 15 }, { slide: depV.id, sec: 15, sub: true }, { slide: map.id, sec: 15 }, { slide: s2.id, sec: 15 }, { slide: kon.id, sec: 15 }, { slide: det.id, sec: 15 }, { slide: xm.id, sec: 15 }] });
  })();

  /* ---- zdroje dát ---- */
  const dsPlaces = places.filter((p) => p.type === 'info').slice(0, 27).concat(places.slice(0, 2));
  const ORGS = ['DPMŽ Žilina', 'EnergoZA', 'SAD Prešov', 'Mesto Martin', 'Slovenská plavba'];
  const dataSources = dsPlaces.map((p, i) => ({ id: i + 1, name: 'Odchody – ' + p.name.replace('Info bod – ', ''), org: ORGS[i % ORGS.length], place: p.id, sub: 'Odchody/príchody vozidiel', ext: 'EXT-' + (4100 + i * 13), ip: '10.100.73.' + (110 + (i % 9)), status: i === 4 || i === 17 ? 'down' : i % 9 === 3 ? 'slow' : 'ok', checked: NOW - ri(1, 50) * 60e3, lat: [120, 80, 95, 210, 0][i % 5] + ri(0, 30) }));
  dataSources[4].lat = 0; dataSources[17].lat = 0;

  /* 14R2 (rozh. 105): pojem „Vyhradená snímka“ (bývalý voľný úsek) – jediný zdroj všetkých tvarov; zmena pojmu = zmena tejto mapy (A.GLOSS.prazdne, CAPS, editor, Zdieľanie, Pomoc) */
  const RS = { n: 'vyhradená snímka', g: 'vyhradenej snímky', d: 'vyhradenej snímke', a: 'vyhradenú snímku', i: 'vyhradenou snímkou', np: 'vyhradené snímky', gp: 'vyhradených snímok', lp: 'vyhradených snímkach', ip: 'vyhradenými snímkami', k: 'vyhradená' };
  RS.N = RS.n[0].toUpperCase() + RS.n.slice(1); RS.NP = RS.np[0].toUpperCase() + RS.np.slice(1); RS.K = RS.k[0].toUpperCase() + RS.k.slice(1);
  /* ---- roly, členovia, granty ---- */
  /* 14Q7 (rozh. 86, 96): matica je jediný zdroj oprávnení – A.can(kľúč) číta stĺpec roly prihláseného účtu. Riadok = [názov, [Pozorovateľ, Dispečer, Editor, Moderátor, Administrátor], kľúč].
     Zosúladené s InfoDesigner2 (inf_Permissions / inf_RolePermissions, MLNS-684): view = content.view, msg = announcement.send, slide = screen.create + screen.edit, secBasic / secAll = section.edit_basic / edit_all,
     msgTpl = template.manage, pattern = pattern.view + edit, del = content.delete, plCreate = playlist.create, plScreens = playlist.manage_screens, plEdit = playlist.edit, slotFill / slotCreate = playlist.blank_slot.fill / create,
     publish = assignment.manage, placesAssign = places.assign, src = data_source.view + edit, share = access_grant.manage (ID2 len Admin; Moderátor áno – výslovné rozhodnutie používateľa, rozh. 96), perms = roles.view. ID2 nerieši (platí schválená tabuľka): media, snd, sndTog, devView, cfgView, cfgEdit; touch = dotyk v editore snímky (14Q1 v-snimka touchOn volá A.can('touch')) – ako snímky, partner nie. */
  const ROLES = [{ id: 52, name: 'Pozorovateľ', desc: 'Len si prezerá obsah.' }, { id: 51, name: 'Dispečer', desc: 'Pozerá obsah a posiela správy.' }, { id: 40, name: 'Editor', desc: 'Upravuje snímky, vypĺňa ' + RS.np + ' v playlistoch.' }, { id: 53, name: 'Moderátor', desc: 'Skladá playlisty a priraďuje ich na miesta.' }, { id: 3, name: 'Administrátor', desc: 'Môže všetko vrátane zdrojov dát a oprávnení.' }];
  const CAPS = [
    ['Obsah', [['Prezerať obsah, miesta a správy', [1, 1, 1, 1, 1], 'view'], ['Vytvárať a upravovať snímky', [0, 0, 1, 1, 1], 'slide'], ['Upravovať základné sekcie (obrázok, video, odkaz, info menu)', [0, 0, 1, 1, 1], 'secBasic'], ['Upravovať všetky typy sekcií', [0, 0, 0, 1, 1], 'secAll'], ['Kresliť dotykové plochy a akcie na snímke', [0, 0, 1, 1, 1], 'touch'], ['Nahrávať a mazať súbory v Galérii', [0, 0, 1, 1, 1], 'media'], ['Spravovať hotové texty správ', [0, 0, 0, 1, 1], 'msgTpl'], ['Upravovať rozloženia', [0, 0, 1, 1, 1], 'pattern'], ['Mazať obsah', [0, 0, 0, 1, 1], 'del']]],
    ['Playlisty a miesta', [['Vytvárať a upravovať playlisty', [0, 0, 0, 1, 1], 'plCreate'], ['Skladať playlisty zo snímok', [0, 0, 0, 1, 1], 'plScreens'], ['Upravovať názov a časy playlistu', [0, 0, 1, 1, 1], 'plEdit'], ['Vypĺňať ' + RS.np + ' v playlistoch', [0, 0, 1, 1, 1], 'slotFill'], ['Vytvárať a zdieľať ' + RS.np, [0, 0, 0, 1, 1], 'slotCreate'], ['Zobrazovať obsah na miestach (priradenia)', [0, 0, 0, 1, 1], 'publish'], ['Prideľovať miesta používateľom', [0, 0, 0, 0, 1], 'placesAssign']]],
    ['Správy', [['Posielať správy na miesta', [0, 1, 1, 1, 1], 'msg']]],
    ['Zvuky', [['Zapínať a vypínať hlásenia', [0, 1, 1, 1, 1], 'sndTog'], ['Vytvárať a upravovať zvuky, hlásenia a nastavenia zvuku', [0, 0, 1, 1, 1], 'snd']]],
    ['Správa systému', [['Prezerať zariadenia', [0, 1, 1, 1, 1], 'devView'], ['Prezerať nastavenia (AI, cloud, zvuk)', [0, 0, 1, 1, 1], 'cfgView'], ['Meniť nastavenia AI, zariadenia a veľkosť cloudu', [0, 0, 0, 0, 1], 'cfgEdit'], ['Spravovať zdroje dát', [0, 0, 0, 0, 1], 'src'], ['Zdieľať miesta partnerom a schvaľovať ich obsah', [0, 0, 0, 1, 1], 'share'], ['Otvoriť stránku Zdieľanie a oprávnenia', [0, 0, 0, 0, 1], 'perms']]]
  ];
  /* Partner je externý účet, nie rola (rozh. 96): vkladá obsah do svojej plochy a posiela ho na schválenie */
  const PCAPS = ['partner', 'slide', 'secBasic', 'media'];
  const FN = ['Miroslav', 'Jana', 'Peter', 'Lucia', 'Martin', 'Zuzana', 'Ján', 'Eva', 'Michal', 'Katarína', 'Tomáš', 'Mária', 'Marek', 'Alena', 'Roman', 'Ivana', 'Juraj', 'Monika', 'Pavol', 'Silvia'];
  const LN = ['Heglas', 'Kováčová', 'Mráz', 'Novák', 'Horváth', 'Varga', 'Tóth', 'Kováč', 'Baláž', 'Šimko', 'Mikulec', 'Polák', 'Hudec', 'Ondrejka', 'Mazúr', 'Ďurica', 'Chovanec', 'Hrušovský', 'Kubík', 'Ščasný'];
  const members = []; for (let i = 0; i < 60; i++) { const f = FN[i % 20], l = LN[(i * 7 + 3) % 20]; members.push({ id: i + 1, name: f + ' ' + (i % 2 ? l : l.replace(/á$/, 'ová')), email: norm(f) + '.' + norm(l) + (i > 19 ? i : '') + '@' + pick(['dpmz.sk', 'martin.sk', 'wertyz.com', 'energoza.sk']), role: i === 0 ? 3 : pick([52, 52, 51, 40, 40, 53, 3]), scope: pick([1, 1, 1, 2, 3]), active: R() < .92, until: R() < .6 ? 0 : NOW + ri(30, 900) * DAY }); }
  members[0].name = 'Miroslav Heglas'; members[0].email = 'miroslav.heglas@wertyz.com';
  /* 14Q7: 6 ukážkových účtov (5 rolí + externý partner). Rozsah miest určuje člen (ID2: režim 1 všetky / 2 vidí všetko, spravuje vlastné / 3 len vlastné; administrátor vždy všetky) – m.scope a m.places. */
  { const zl = (byTown['Žilina'] || []).filter((p) => p.type === 'stop').slice(0, 14).map((p) => p.id); [[7, 1, null], [10, 3, zl], [5, 3, [1, 2, 3, 4, 23, 27]], [4, 3, [1, 2, 23]]].forEach(([id, sc, pl]) => { const m = members[id - 1]; m.scope = sc; m.places = pl; m.active = true; m.acc = true; }); members[0].acc = true; }
  const ACCOUNTS = [{ id: 'u1', mid: 1 }, { id: 'u7', mid: 7 }, { id: 'u10', mid: 10 }, { id: 'u5', mid: 5 }, { id: 'u4', mid: 4 }, { id: 'p1', pid: 'p1' }];
  const grants = [
    { id: 1, who: 12, what: 'Jedno miesto', target: 'Žilina, Hlavná stanica', from: NOW - 2 * DAY, to: NOW + 5 * DAY, note: 'Rekonštrukcia nástupíšť – externý dodávateľ', state: 'active' },
    { id: 2, who: 27, what: RS.NP + ' v playlistoch', target: 'Žilina – autobusová stanica', from: NOW - DAY, to: NOW + 29 * DAY, note: 'Zástup za dovolenku', state: 'active' },
    { id: 3, who: 8, what: 'Jedna snímka', target: 'Vianočné trhy', from: NOW - 5 * H, to: NOW + 2 * DAY, note: 'Partner – mesto Martin', state: 'active' }
  ].concat([['Jedno miesto', 'Poprad, Železničná stanica', 'ended', 'Ukončené správcom'], ['Jedna sekcia', 'Odchody – Martin', 'expired', 'Vypršalo'], ['Jedna snímka', 'Festival Rock pod Kameňom', 'expired', 'Vypršalo'], [RS.NP + ' v playlistoch', 'Partizánske – nástenky', 'ended', 'Ukončené správcom'], ['Jedno miesto', 'Info bod – Radnica Prešov', 'expired', 'Vypršalo']].map((a, i) => ({ id: 10 + i, who: 5 + i * 7, what: a[0], target: a[1], from: NOW - (60 + i * 11) * DAY, to: NOW - (30 + i * 11) * DAY, note: a[3] === 'Vypršalo' ? 'Dočasná spolupráca' : 'Ukončené pred termínom', state: a[2], why: a[3] })));

  /* ---- skupiny, správy ---- */
  const groups = [
    { id: 1, name: 'Žilina – autobusové zastávky', places: (byTown['Žilina'] || []).filter((p) => p.type === 'stop').slice(0, 14).map((p) => p.id) },
    { id: 2, name: 'Partizánske – nástenky', places: (byTown['Partizánske'] || []).slice(0, 4).map((p) => p.id) },
    { id: 3, name: 'Info body', places: places.filter((p) => p.type === 'info').map((p) => p.id) },
    { id: 4, name: 'Nemocnice', places: places.filter((p) => /Nemocnica/.test(p.name)).slice(0, 8).map((p) => p.id) }
  ];
  const MSG = [['Linka 5 mešká približne 10 minút. Ďakujeme za trpezlivosť.', 'warn', 'Žilina, Hlavná stanica a ďalších 7 miest'], ['Zastávka je dočasne presunutá o 50 m smerom k nemocnici.', 'warn', 'Martin, Nemocnica'], ['Od pondelka platí nový cestovný poriadok.', 'info', 'Všetky miesta s playlistom „Žilina – autobusová stanica“'], ['Pre technickú poruchu je premávka obmedzená. Sledujte pokyny personálu.', 'alert', 'Skupina Partizánske – nástenky'], ['Dnes platí bezplatná preprava pre držiteľov cestovného lístka z mestských osláv.', 'info', 'Info body (' + groups[2].places.length + ' miest)'], ['Zastávka je mimo prevádzky z dôvodu rekonštrukcie cesty.', 'alert', 'Poprad, Železničná stanica'], ['Autobusy na linke 23 jazdia po odklone cez Hviezdoslavovu ulicu.', 'warn', 'Skupina Žilina – autobusové zastávky']];
  const messages = []; for (let i = 0; i < 24; i++) { const m = MSG[i % MSG.length]; const from = NOW - (i < 3 ? (i - 1) * H : (i * 19 + 5) * H); const dur = pick([2, 6, 24, 72]) * H; messages.push({ id: i + 1, text: m[0], prio: m[1], to: m[2], from, until: from + dur, by: pick(['Jana Kováčová', 'Miroslav Heglas', 'Peter Mráz']), ended: false }); }
  messages[0].from = NOW - 40 * 60e3; messages[0].until = NOW + 80 * 60e3; messages[1].from = NOW - 3 * H; messages[1].until = NOW + 10 * H; messages[2].from = NOW + 20 * H; messages[2].until = NOW + 5 * DAY;
  const drafts = [
    { id: 'd1', kind: 'slide', title: 'Vianočné trhy – nová snímka', sub: 'Koncept snímky, upravené pred 2 hodinami', slide: 'new' },
    { id: 'd2', kind: 'wizard', title: 'Zverejnenie playlistu Martin – centrum', sub: 'Zverejniť obsah, krok 3 z 4 (Kedy)', pl: null },
    { id: 'd3', kind: 'playlist', title: 'Playlist – Dni mesta', sub: 'Rozpracovaný playlist, 3 snímky', pl: 0 }
  ];

  const DISPL = { lcd: 'LCD', oled: 'OLED', bar: 'LCD – pásový (stretched)', led: 'LED', epaper: 'E-papier', audio: 'Bez displeja – len reproduktor' };
  const CPUL = { rpi4: 'Raspberry Pi 4', rpi5: 'Raspberry Pi 5', symcom: 'SymCom', quectel: 'Quectel', android: 'Android box', nuc: 'Intel NUC' };
  const DEVL = { none: 'nedotykové', hw: 'nedotykové + HW tlačidlá', touch: 'dotykové', touch_hw: 'dotykové + HW tlačidlá' };
  const XD = { stlp: 'Dve displeje pod sebou: horný LCD 43″ (2160 × 3840) a dolný e-papier 13,3″ (1200 × 1600)', obojstr: 'Dva displeje: strana A a strana B (1080 × 1920)', wall22: 'Mriežka 2 × 2, 4 segmenty po 3840 × 2160', wall44: 'Mriežka 4 × 4, 16 segmentov po 1920 × 1080', oznled: 'Tri displeje pod sebou: horná LED 128 × 64 (čas a dátum), stredná LED 128 × 160 (odchody), dolný e-papier 31,5″ (2160 × 3840)' };
  const CAT19 = [
    ['wz19t', '19″ dotykový kiosk', 'lcd', 'rpi4', '1080x1920', 'touch', 0, 1, 0, 0, '21,5″', 'v'], ['full32', '32″ kiosk – dotyk, reproduktor, APEX, 4 HW tlačidlá', 'lcd', 'rpi5', '1080x1920', 'touch_hw', 4, 1, 1, 0, '31″', 'v'], ['wz215thw', '21,5″ dotyk + HW tlačidlá', 'lcd', 'rpi5', '1080x1920', 'touch_hw', 4, 1, 0, 0, '21,5″', 'v'],
    ['wz31n', '31″ nedotykový', 'lcd', 'symcom', '1080x1920', 'none', 0, 0, 0, 0, '31″', 'v'], ['wz31hw', '31″ nedotykový + HW tlačidlá (nevidiaci)', 'lcd', 'symcom', '1080x1920', 'hw', 3, 1, 1, 0, '31″', 'v'], ['wz43t', '43″ dotykový stojan', 'lcd', 'rpi5', '2160x3840', 'touch', 0, 1, 0, 0, '43″', 'v'],
    ['wz55n', '55″ nedotykový na šírku', 'lcd', 'nuc', '3840x2160', 'none', 0, 1, 0, 0, '55″', 'h'], ['wz38bar', '38″ pásový nad nástupišťom', 'bar', 'android', '1920x540', 'none', 0, 0, 0, 0, '29″', 'h'], ['ep13', '13,3″ e-papier (zastávka)', 'epaper', 'quectel', '1200x1600', 'none', 0, 0, 0, 0, '13″', 'v'],
    ['ep31hw', '31,5″ e-papier + HW tlačidlá', 'epaper', 'quectel', '2160x3840', 'hw', 2, 1, 1, 0, '31″', 'v'], ['spk1', 'Reproduktor na zastávke (len zvuk)', 'audio', 'quectel', 'none', 'none', 0, 1, 1, 0, '31″', 'v'], ['spk1hw', 'Hlasový bod s tlačidlom pre nevidiacich', 'audio', 'rpi4', 'none', 'hw', 1, 1, 1, 0, '31″', 'v'],
    ['led192', 'LED tabuľa 192 × 64 – zastávka (odchody)', 'led', 'quectel', '192x64', 'none', 0, 0, 0, 0, 'LED 192×64', 'h'], ['stlp', 'Stĺp: LCD 43″ + e-papier 13,3″ pod sebou', 'lcd', 'rpi5', '2160x3840', 'none', 0, 1, 0, 0, '43″', 'v'], ['obojstr', 'Obojstranný označník 31″ (2 displeje)', 'lcd', 'symcom', '1080x1920', 'none', 0, 1, 0, 0, '31″', 'v'],
    ['wall22', 'Nástenka 2 × 2 – 4 segmenty 55″', 'lcd', 'nuc', '3840x2160', 'none', 0, 1, 0, 0, '55″', 'h'], ['wall44', 'Nástenka 4 × 4 – 16 segmentov 46″', 'lcd', 'nuc', '1920x1080', 'none', 0, 0, 0, 0, '65″', 'h'], ['bus29', 'Vozidlo: pásový panel 29″ (autobus)', 'bar', 'android', '1920x540', 'none', 0, 1, 0, 1, '29″', 'h'],
    ['bus22', 'Vozidlo: LCD 22″ (autobus, trolejbus)', 'lcd', 'rpi5', '1920x1080', 'none', 0, 1, 0, 1, '65″', 'h'], ['tram18', 'Vozidlo: LCD 18,5″ dotykový (električka)', 'lcd', 'rpi5', '1920x1080', 'touch', 0, 1, 0, 1, '65″', 'h'],
    /* 14Q4 (č. 97, 330, 331): nové LED typy; veľkosť = raster v bodoch */
    ['led256', 'LED tabuľa 256 × 128 – zastávka (veľká, RGB)', 'led', 'quectel', '256x128', 'none', 0, 1, 1, 0, 'LED 256×128', 'h'], ['ledfront', 'Vozidlo: LED čelná tabuľa 288 × 48', 'led', 'quectel', '288x48', 'none', 0, 1, 1, 1, 'LED 288×48', 'h'],
    ['ledside', 'Vozidlo: LED bočná tabuľa 192 × 32', 'led', 'quectel', '192x32', 'none', 0, 0, 0, 1, 'LED 192×32', 'h'], ['oznled', 'Označník: LED čas a dátum + LED odchody + e-papier', 'led', 'quectel', '128x64', 'none', 0, 0, 0, 0, 'LED 128×64', 'h']
  ].map(([id, name, disp, cpu, res, dev, hwN, spk, apex, veh, size, orient]) => ({ id, name, disp, cpu, res, dev, hwN, spk: !!spk, apex: !!apex, veh: !!veh, size, orient, dispL: DISPL[disp], cpuL: CPUL[cpu], devL: DEVL[dev], resL: res === 'none' ? '—' : res.replace('x', ' × ') + (disp === 'led' ? ' bodov' : ' px'), extra: XD[id] || '', led: disp === 'led' ? { rgb: id === 'led256', col: 'amber' } : null }));
  /* 14Q4: typ tabule (jednofarebná / RGB) a farba diód sú vlastnosť typu zariadenia; každý LED raster patrí jednému typu, preto ich nesie aj veľkosť (náhľad pozná len snímku a veľkosť) */
  CAT19.forEach((c) => { if (c.led && SIZES[c.size].led.rgb === undefined) Object.assign(SIZES[c.size].led, c.led); }); Object.assign(SIZES['LED 128×160'].led, { rgb: false, col: 'amber' });
  /* 14i3: zariadenia s viacerými displejmi (bez náhodných čísel, ostatné dáta sa nemenia): ~21 stĺpov 43″ + 13″, ~10 obojstranných A/B, 2 video steny; ostatné miesta majú jeden displej */
  places.forEach((p) => { if (p.type === 'stop' && p.id > 9) { if (p.id % 166 === 20) p.dev = 'stlp'; else if (p.id % 333 === 55) p.dev = 'obojstr'; } });
  { const inf = places.filter((p) => p.type === 'info'); inf[2].dev = 'wall22'; inf[11].dev = 'wall44'; }
  { /* dva doteraz nepoužité 31″ playlisty sa menia na playlisty pre stĺp (43″), aby počty playlistov a snímok ostali rovnaké */
    const p43 = playlists[80], p43b = playlists[77]; [[p43, 'Stĺp – horný displej 43″'], [p43b, 'Stĺp – odchody a počasie 43″']].forEach(([pl, nm]) => { pl.name = nm; pl.size = '43″'; pl.sizes = ['43″']; pl.slides.forEach((x) => { const sl = slides[x.slide - 1]; sl.size = '43″'; sl.sizes = ['43″']; }); });
    const st = places.filter((p) => p.dev === 'stlp'), ob = places.filter((p) => p.dev === 'obojstr'); const free = (a) => a.filter((p) => !assignments.some((x) => x.place === p.id));
    const l13 = playlists.find((p) => p.size === '13″' && p.slides.length), l31 = playlists.filter((p) => !p.def && p.size === '31″' && p.slides.length);
    const [s1, s2] = free(st), [o1] = free(ob);
    addAs(p43, s1, NOW - 30 * DAY, 0, { disp: 0 }); /* stĺp: beží len horný displej, dolný je prázdny */
    addAs(p43b, s2, NOW - 20 * DAY, NOW + 3 * DAY, { disp: 0 }); addAs(l13, s2, NOW - 20 * DAY, 0, { disp: 1 }); /* horný expiruje o 3 dni, dolný beží */
    addAs(l31[0], o1, NOW - 15 * DAY, 0, { disp: 0 }); addAs(l31[1], o1, NOW - 15 * DAY, 0, { disp: 1 }); /* obojstranný: strana A a B s iným obsahom */ }
  { /* 14O1 (rozh. 67, 70): bez R() a bez nových playlistov či snímok (počty ostávajú). Spojené plátno: typ Nástenka 2 × 2 má medzeru 8 mm / 8 mm (čierne pásy),
       4 × 4 bez medzery (prerušované čiary); dva nepoužité 65″ playlisty (aj ich snímky) sú pre spojené plátno cez všetky displeje nástenky a bežia na nástenkách
       namiesto kiosku na výšku; ďalšie info miesto bez obsahu dostane nástenku 2 × 2 (na zverejnenie). Druhý dotykový playlist: Turistické informácie. */
    CAT19.find((c) => c.id === 'wall22').gap = { h: 8, v: 8, u: 'mm' };
    const inf = places.filter((p) => p.type === 'info'); const free = inf.find((p, i) => i > 11 && !p.dev && !assignments.some((x) => x.place === p.id)); if (free) free.dev = 'wall22';
    const joined = (nm, to, dev, n, size) => { const pl = playlists.find((p) => p.name === nm && !assignments.some((x) => x.pl === p.id)); if (!pl) return null; const d = Array.from({ length: n }, (_, i) => i);
      Object.assign(pl, { name: to, size, sizes: [size], orient: 'h', span: { dev, d } }); pl.slides.forEach((x) => { const sl = slides[x.slide - 1]; if (sl) Object.assign(sl, { size, sizes: [size], orient: 'h', span: { dev, d: d.slice() } }); }); return pl; };
    const onWall = (pl, place) => { const a = pl && assignments.find((x) => x.place === place.id); if (!a) return; Object.assign(a, { pl: pl.id, disp: 0 }); pl.span.d.slice(1).forEach((i) => addAs(pl, place, a.from, a.to, { disp: i, up: a.up })); };
    onWall(joined('Kópia – stanica 57', 'Nástenka – spojené plátno 2 × 2', 'wall22', 4, '55″'), inf[2]); onWall(joined('Test centrum 41', 'Videostena – spojené plátno 4 × 4', 'wall44', 16, '65″'), inf[11]);
    const tu = playlists.find((p) => p.name === 'Turistické informácie'); if (tu) { tu.touch = true; tu.slides.forEach((x) => { const sl = slides[x.slide - 1]; if (sl) sl.touch = true; }); } }
  { /* 14Q4 (rozh. 82–84, č. 329): ukážkové LED a vozidlové playlisty – bez R() a bez nových playlistov či snímok (počty ostávajú): tri nepoužité 29″ playlisty
       a ich snímky (žiadna nie je v inom playliste) menia zariadenie; jediné miesto-vozidlo dostane čelnú LED tabuľu. */
    const sec = (type, props) => ({ type, props });
    const led = (nm, to, dev, size, defs) => { const pl = playlists.find((p) => p.name === nm && !assignments.some((x) => x.pl === p.id)); if (!pl) return;
      Object.assign(pl, { name: to, dev, devDisp: 0, size, sizes: [size], orient: 'h' }); pl.slides = pl.slides.slice(0, defs.length);
      pl.slides.forEach((x, i) => { const sl = slides[x.slide - 1], d = defs[i]; x.sec = d[3] || 10; Object.assign(sl, { name: d[0], patternId: d[1], dev, size, sizes: [size], orient: 'h', touch: false, hots: [], sections: d[2] }); }); };
    led('Festival Rock pod Kameňom', 'LED zastávka – odchody a oznamy', 'led192', 'LED 192×64', [
      ['LED – najbližšie odchody', 1, { z1: sec('departures', { ledRows: 4, ledHead: true }) }, 20],
      ['LED – čas a oznam', 2, { z1: sec('time', { fmt: 'both' }), z2: sec('ledtext', { text: 'Vitajte v Žiline {bus}' }) }],
      ['LED – výluka linky 5', 1, { z1: sec('ledtext', { text: '{warn} Výluka linky 5: zastávka Bulvár je do 30. 11. zrušená, použite zastávku Hlavná stanica', roll: true }) }],
      ['LED – čas a dátum', 1, { z1: sec('time', { fmt: 'both' }) }]]);
    led('Vianočné trhy 2026', 'Vozidlo – čelná LED tabuľa', 'ledfront', 'LED 288×48', [['LED – linka a smer', 1, { z1: sec('ledroute', {}) }, 30]]);
    const bus = playlists.find((p) => p.name === 'Parkovisko – informácie' && !assignments.some((x) => x.pl === p.id)); if (bus) { bus.name = 'Vozidlo – pásový panel 29″'; bus.dev = 'bus29'; bus.devDisp = 0; }
    const veh = places.find((p) => p.type === 'vehicle'); if (veh) veh.dev = 'ledfront'; }
  { /* 14Q6 (rozh. 90, 91; č. 342–354): ukážkové playlisty pre plochu partnera v editore – bez R() a bez nových playlistov či snímok (počty ostávajú).
       Dva nepoužité 31″ playlisty (ich snímky nie sú v inom playliste) dostanú zariadenie ukážkových zdieľaní (Nastavenia › Zdieľanie): 43″ Nemocnica (roh – sekcia C
       rozloženia „2 × 2“) a 21,5″ Infobod Radnica (pás dole, okno 15/60 min). Na ich miestach nahradia playlist „Žilina – autobusová stanica“ (zariadenia ostávajú na rovnakých
       miestach); 43″ playlist má ešte jedno miesto bez zariadenia (plocha zdieľaná na 1 z 2 miest). */
    const sec = (type, props) => mkSection(type, props || {});
    const part = (nm, to, dev, size, defs, swap) => { const pl = playlists.find((p) => p.name === nm && !assignments.some((x) => x.pl === p.id)); if (!pl) return null;
      Object.assign(pl, { name: to, dev, devDisp: 0, size, sizes: [size], orient: 'v', touch: true }); pl.slides = pl.slides.slice(0, defs.length); /* obe zariadenia sú dotykové – typ playlistu určuje zariadenie (14P2) */
      pl.slides.forEach((x, i) => { const sl = slides[x.slide - 1], d = defs[i]; x.sec = d[3] || 15; Object.assign(sl, { name: d[0], patternId: d[1], dev, size, sizes: [size], orient: 'v', touch: true, ctrl: 'full', hots: [], sections: d[2] }); });
      const a = assignments.filter((x) => x.pl === 2)[swap]; if (a) a.pl = pl.id; return pl; };
    const nem = part('Test sídlisko 33', 'Nemocnica – vestibul 43″', 'wz43t', '43″', [
      ['Vitajte v nemocnici', 7, { z1: sec('image', { img: 'sc3' }), z2: sec('weather', { place: 'Žilina' }), z3: null, z4: sec('departures', { stop: 'Žilina, Nemocnica' }) }, 15], /* 14S1 (rozh. 114): každá snímka má sekciu partnera C rozloženia „2 × 2“ (prázdna, obsah dodá partner) */
      ['Odchody pred nemocnicou', 7, { z1: sec('departures', { stop: 'Žilina, Nemocnica' }), z2: sec('weather', { place: 'Žilina' }), z3: null, z4: sec('image', { img: 'sc8' }) }, 20],
      ['Návštevné hodiny', 7, { z1: sec('image', { img: 'sc5' }), z2: sec('time', { fmt: 'both' }), z3: null, z4: sec('calendar') }, 10]], 2);
    const free = places.find((p) => p.type === 'stop' && !p.dev && p.town === 'Žilina' && !assignments.some((x) => x.place === p.id)); if (nem && free) addAs(nem, free, NOW - 10 * DAY, 0);
    part('Návrh zima 43', 'Infobod Radnica – program', 'wz19t', '21,5″', [
      ['Program kultúrneho centra', 5, { z1: sec('image', { img: 'sc7' }), z2: sec('calendar'), z3: sec('weather', { place: 'Žilina' }) }, 15],
      ['Počasie a čas', 2, { z1: sec('weather', { place: 'Žilina', full: true }), z2: sec('time', { fmt: 'both' }) }, 10],
      ['Mapa okolia Radnice', 1, { z1: sec('map', { stop: 'Žilina, Univerzita' }) }, 10]], 4); /* 4 = šieste miesto pôvodného playlistu (tretie už prevzal 43″) */ }
  { /* 14Q5 (rozh. 89; č. 104, 107): ukážkové playlisty pre všetky displeje zariadenia – bez R() a bez nových playlistov či snímok (počty ostávajú); stĺpový je od 14R3 zverejnený na jednom mieste.
       Stĺp: nepoužitý 13″ playlist „Archív leto 59“ – snímky 3 a 4 ostávajú dolnému e-papieru 13″, snímky 1 a 2 sú pre horný LCD 43″ (zmenia veľkosť).
       Obojstranný označník: nepoužitý 31″ playlist „Kópia – park 47“, strana B zrkadlí stranu A (snímky sa nemenia). */
    const all = (nm, to, dev, size, d1) => { const pl = playlists.find((p) => p.name === nm && !assignments.some((x) => x.pl === p.id)); if (!pl) return null;
      Object.assign(pl, { name: to, dev, devDisp: 0, all: true, size, sizes: [size], orient: 'v' }); if (d1) { pl.dsl = { 1: pl.slides.slice(d1) }; pl.slides = pl.slides.slice(0, d1); } return pl; };
    const st = all('Archív leto 59', 'Stĺp – všetky displeje (LCD + e-papier)', 'stlp', '43″', 2); if (st) st.slides.forEach((x) => Object.assign(slides[x.slide - 1], { size: '43″', sizes: ['43″'], orient: 'v' }));
    const ob = all('Kópia – park 47', 'Obojstranný označník – strana A aj B', 'obojstr', '31″', 0); if (ob) ob.mirror = true;
    /* 14R3 (rozh. 111): stĺpový playlist beží na voľnom stĺpe Vráble, Gymnázium (id 1016) na oboch displejoch – režim „všetky displeje“ sa dá pozrieť v Miestach aj v Teraz sa zobrazuje */
    const vr = places.find((p) => p.id === 1016 && p.dev === 'stlp' && !assignments.some((x) => x.place === p.id)); if (st && vr) [0, 1].forEach((d) => addAs(st, vr, NOW - 6 * DAY, 0, { disp: d })); }
  /* 14R2 (rozh. 105): ukážkové vyhradené snímky (bid = trvalé id pre zdieľanie, dflt = predvolená snímka, bez nej sa na zariadení preskočí): Poprad – centrum po 1. a 3. snímke,
     Partizánske – nástenky po 1. snímke s predvolenou snímkou a na konci, Prešov – sídliská po 2. snímke. Zdieľanie g4 (v-settings.js) má b1, b2, b5; b5 len časť snímky. */
  { const put = (nm, at, bid, dflt) => { const pl = playlists.find((p) => p.name === nm && p.slides.length >= at); if (pl) pl.slides.splice(at, 0, Object.assign({ slide: null, sec: 15, bid }, dflt ? { dflt } : {})); };
    const pz = playlists.find((p) => p.name === 'Partizánske – nástenky'); const df = pz && slides.find((x) => x.size === pz.size && !x.touch && !pz.slides.some((y) => y.slide === x.id));
    put('Poprad – centrum', 3, 'b2'); put('Poprad – centrum', 1, 'b1'); put('Partizánske – nástenky', 5, 'b4'); put('Partizánske – nástenky', 1, 'b3', df && df.id); put('Prešov – sídliská', 2, 'b5'); }
  /* 14N3: uložené sekcie na nastavenia podľa Vieweru (detail 4 → 1, vodné dielo, ikony pätičky…) */
  slides.forEach((sl) => Object.values(sl.sections || {}).forEach((x) => { migSec(x); if (x && x.extra) x.extra.forEach(migSec); }));
  /* 14h1 (rozh. 27): vzor, snímka aj playlist majú sizes (≥ 1); size = sizes[0] = základná veľkosť. Prevod existujúcich dát: sizes = [size]. */
  [patterns, slides, playlists].forEach((a) => a.forEach((x) => { x.sizes = x.sizes && x.sizes.length ? x.sizes : [x.size]; delete x.res; }));
  return { CAT19, LEDCOL, NOW, H, DAY, norm, R, ri, pick, SIZES, TYPES, TYPE, MENU, TRANSIT, ORGCFG, migSec, SCENES, CLIPS, TOWNS, KRAJE, places, PBY, byTown, patterns, slides, playlists, assignments, dataSources, ROLES, CAPS, PCAPS, RS, ACCOUNTS, members, grants, groups, messages, drafts, BODY, BIGT: BIG, mkSection, defProps, ORGS, ORIG: ['21,5″', '31″', '43″', '55″'] };
})();

/* ==== 14Q2: ukážkové dáta modulu Zvuky (palubné hlásenia, infohlásenia, Nastavenia › Zvuk) ====
   D.SND.mk() vráti čerstvú kópiu { sounds, ann, extra, info, set } pre S.snd; platnosť je v dňoch od dneška, aby vždy existovali aktívne, naplánované aj skončené položky.
   Zvuky zo súboru odkazujú na existujúce zvukové súbory Galérie (S.media.items: gong, vyluka, znelka) – jeden spoločný zoznam súborov. */
D.SND = (() => {
  const STOPS = ['Hlavná stanica', 'Bulvár', 'Námestie SNP', 'Mostná', 'Nemocnica', 'Univerzita', 'Sídlisko Sever', 'Vlčince', 'Železničná stanica', 'Letisko', 'Priemyselný park', 'Hrádok'];
  /* linka: [číslo, cieľ, trasa] */
  const LINES = [['3', 'Železničná stanica', ['Hlavná stanica', 'Námestie SNP', 'Mostná', 'Železničná stanica']], ['5', 'Vlčince', ['Hlavná stanica', 'Bulvár', 'Námestie SNP', 'Mostná', 'Nemocnica', 'Univerzita', 'Sídlisko Sever', 'Vlčince']], ['14', 'Sídlisko Sever', ['Hlavná stanica', 'Nemocnica', 'Sídlisko Sever']], ['25', 'Letisko', ['Hlavná stanica', 'Mostná', 'Letisko']], ['31', 'Letisko', ['Hlavná stanica', 'Priemyselný park', 'Letisko']], ['N1', 'Hrádok', ['Hlavná stanica', 'Námestie SNP', 'Hrádok']]];
  const EVT = ['Príchod na zastávku', 'Odchod zo zastávky', 'Státie na zastávke', 'Nasledujúca zastávka po príchode', 'Prvá zastávka', 'Konečná zastávka', 'Zastávka na znamenie', 'Hraničná zastávka', 'Pásmo', 'Zmena pásma – príchod', 'Zmena pásma – odchod', 'Info pre nevidiaceho', 'Nástup nevidiaceho', 'Linka / spoj', 'Dátum a čas', 'Kontrola revízorom', 'Havária', 'Podľa výberu', 'Každá 2. zastávka', 'Každá 3. zastávka', 'Každá 4. zastávka', 'Každá 5. zastávka', 'Každá 10. zastávka'];
  const CH = [['out', 'Vonkajší', 'Vonkajší reproduktor', 'pre cestujúcich na zastávke'], ['in', 'Vnútorný', 'Vnútorný reproduktor', 'vo vozidle'], ['drv', 'Pre vodiča', 'Reproduktor pre vodiča', 'v kabíne']];
  /* typ zvuku: [kľúč, názov, prvé číslo] – návrh číslovania */
  const TYPES = [['other', 'Ostatné', 1], ['stop', 'Zastávkové', 11], ['line', 'Linkové', 101], ['btn', 'Tlačidlo STOP', 201]];
  const VGR = [['bus', 'Všetky autobusy'], ['trol', 'Všetky trolejbusy'], ['tram', 'Všetky električky'], ['juh', 'Garáž Juh'], ['sever', 'Vozovňa Sever'], ['new', 'Nové vozidlá s 29″ panelom']];
  const VEHS = [['214', 'Autobus SOR NS 12'], ['215', 'Autobus SOR NS 12'], ['187', 'Autobus Iveco Urbanway'], ['188', 'Autobus Iveco Urbanway'], ['301', 'Trolejbus Škoda 31Tr'], ['302', 'Trolejbus Škoda 31Tr'], ['401', 'Električka Vario LF'], ['402', 'Električka Vario LF'], ['520', 'Minibus Rošero']];
  /* zástupné časti hlásenia (dosadia sa podľa linky a zastávky) a infohlásenia (podľa miesta) */
  const PH = { '@line': 'Zvuk linky', '@stop': 'Zvuk zastávky', '@next': 'Zvuk nasledujúcej zastávky', '@dest': 'Zvuk cieľa' };
  const PHI = { '@beacon': 'Orientačný tón', '@place': 'Názov miesta', '@dir': 'Smer / nástupište', '@chime': 'Úvodný trilok', '@dep': 'Odchody z tabule', '@click': 'Koniec („cvak“)', '@time': 'Aktuálny čas' };
  /* udalosti pre nevidiacich sú dané normou: [povel APEX, kanály, poradie] */
  const LOCK = { 'Info pre nevidiaceho': [3, ['out'], ['s4', '@line', 's5', '@dest']], 'Nástup nevidiaceho': [4, ['drv'], ['s1', 's6']] };
  const mk = () => {
    const rel = (d) => (d == null ? 0 : D.NOW + d * D.DAY), tg = (o) => Object.assign({ all: true, groups: [], lines: [], vehs: [] }, o);
    const Z = (id, no, name, type, src, file, text, link, f, t) => ({ id, no, name, type, src, file: file || '', text: text || '', link: link || '', from: rel(f), to: rel(t), on: true });
    const sounds = [
      Z('s1', 1, 'Gong', 'other', 'gal', 'gong', '', '', -300), Z('s2', 2, 'Nasledujúca zastávka', 'other', 'tts', '', 'Nasledujúca zastávka', '', -300), Z('s3', 3, 'Konečná zastávka', 'other', 'tts', '', 'Konečná zastávka. Prosíme, vystúpte.', '', -300),
      Z('s4', 4, 'Linka', 'other', 'tts', '', 'Linka', '', -300), Z('s5', 5, 'Smer', 'other', 'tts', '', 'smer', '', -300), Z('s6', 6, 'Nástup nevidiaceho', 'other', 'tts', '', 'Pozor, nastupuje nevidiaci cestujúci.', '', -300),
      Z('s7', 7, 'Zastávka na znamenie', 'other', 'tts', '', 'Zastávka na znamenie.', '', -300), Z('s8', 8, 'Znelka – leto', 'other', 'gal', 'znelka', '', '', -160, -45), Z('s9', 9, 'Zmena cestovného poriadku', 'other', 'tts', '', 'Od pondelka platí nový cestovný poriadok.', '', 14, 35)
    ].concat(STOPS.map((n, i) => Z('z' + i, 11 + i, n, 'stop', 'tts', '', n, n, -285))).concat(LINES.map(([l], i) => Z('l' + i, 101 + i, 'Linka ' + l, 'line', 'tts', '', l, l, -285)))
      .concat([Z('b1', 201, 'Zastavíme na znamenie', 'btn', 'tts', '', 'Zastavíme na najbližšej zastávke.', '', -245)]);
    const E = (id, ev, ch, seq, f, t, o) => Object.assign({ id, ev, ch, seq, tg: tg(), on: true, from: rel(f), to: rel(t) }, o);
    const ann = [E('e1', 'Príchod na zastávku', ['in'], ['s1', '@stop'], -270), E('e2', 'Odchod zo zastávky', ['in'], ['s1', 's2', '@next'], -270), E('e3', 'Konečná zastávka', ['in', 'out'], ['s1', '@stop', 's3'], -270),
      E('e4', 'Info pre nevidiaceho', ['out'], ['s4', '@line', 's5', '@dest'], -270, null, { tg: tg({ all: false, groups: ['bus', 'trol'] }) }), E('e5', 'Nástup nevidiaceho', ['drv'], ['s1', 's6'], -270), E('e6', 'Zastávka na znamenie', ['in'], ['b1'], -270),
      E('e7', 'Zmena pásma – príchod', ['in'], ['s1', '@stop'], 10), E('e8', 'Kontrola revízorom', ['in'], ['s1'], -255, -43)];
    const X = (id, name, text, f, t, ch, o) => Object.assign({ id, name, src: 'tts', file: '', text, ch: ch || ['in'], tg: tg(), on: true, from: rel(f), to: rel(t) }, o);
    const extra = [
      { id: 'g1', name: 'Bežné oznamy', from: rel(-315), to: rel(780), items: [X('a1', 'Nástup prednými dverami od 19:00', 'Od devätnástej hodiny nastupujte, prosím, prednými dverami.', -42), X('a2', 'Samoobslužné otváranie dverí', 'Dvere si otvárajte tlačidlom pri dverách.', -42), X('a3', 'Upozornenie – klimatizácia', 'Vo vozidle je zapnutá klimatizácia. Prosíme, nenechávajte otvorené okná.', -165, -43), X('a4', 'Meškanie – hustá premávka', 'Ospravedlňujeme sa za meškanie spôsobené hustou premávkou.', -42, null, ['in', 'out']), X('a5', 'Postupujte, prosím, do vozidla', 'Postupujte, prosím, do vnútra vozidla.', -42)] },
      { id: 'g2', name: 'Podujatia', from: rel(-12), to: rel(48), items: [X('a6', 'Výpomocný spoj – futbal', 'Tento spoj je výpomocný spoj k futbalovému zápasu.', 5, 6, ['in', 'out'], { tg: tg({ all: false, lines: ['25', 'N1'] }) }), X('a7', 'Výluka linky 5 – Bulvár', '', -9, 20, ['in', 'out'], { src: 'gal', file: 'vyluka' })] }];
    const stops = places.filter((p) => p.type === 'stop').slice(0, 9).map((p) => p.id), infos = places.filter((p) => p.type === 'info').slice(0, 4).map((p) => p.id);
    /* infohlásenie: ctl = ovládanie (apex, hw); a2 / hs / hl = časti hlásenia APEX 2, HW krátko, HW dlho; hwShort / hwLong = a6 | a1 | a2 | own | off */
    const I = (id, name, kind, ctl, board, a2, hwShort, hwLong, pl, f, t, o) => Object.assign({ id, name, kind, ctl, board, a2, hs: [], hl: [], hwShort, hwLong, places: pl, on: true, from: rel(f), to: rel(t) }, o);
    const info = [I('p1', 'Zastávky MHD – označníky s tabuľou', 'stop', ['apex', 'hw'], true, [], 'a6', 'a1', stops.slice(0, 6), -255),
      I('p2', 'Stanica – info bod vo vestibule', 'info', ['apex'], true, ['t:Pokladne a informácie sú vpravo, vstup na nástupištia rovno.', 'x:a4'], 'a1', 'a2', infos.slice(0, 1), -72),
      I('p3', 'Nemocnica – ambulancie', 'info', ['hw'], false, [], 'own', 'own', infos.slice(1, 2), -210, null, { on: false, hs: ['@beacon', '@place', '@time'], hl: ['t:Autobusová zastávka je 50 metrov vľavo od vchodu.'] }),
      I('p4', 'Autobusová stanica – nové stanovištia', 'stop', ['apex', 'hw'], true, ['t:Stanovište A je vľavo, stanovište B vpravo.'], 'a6', 'a1', stops.slice(6, 8), 10)];
    const set = { ch: { out: { on: true, vol: 80 }, in: { on: true, vol: 60 }, drv: { on: true, vol: 50 } }, night: { on: true, from: '22:00', to: '06:00', pct: 50 }, lang: 'sk-SK', rate: 1, test: 'Nasledujúca zastávka: Hlavná stanica.' };
    return { sounds, ann, extra, info, set };
  };
  const places = D.places;
  return { STOPS, LINES, EVT, CH, TYPES, VGR, VEHS, PH, PHI, LOCK, mk };
})();

