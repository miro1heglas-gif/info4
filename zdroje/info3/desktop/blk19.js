
/* Nastavenia: AI, Zdroje dát, Cloudové úložisko, Zdieľanie a oprávnenia, Zariadenia (obsah podľa originálnych NastavenieAI/Tretia/Cloud/Zdielanie/Zariadenia). */
(function () {
  const VIEWS = (window.VIEWS = window.VIEWS || {});
  const IP4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
  const pad2 = (n) => String(n).padStart(2, '0');
  /* ---- údaje ---- */
  const CATS = [['rt', 'bus', 'Dopravné dáta', 'Cestovné poriadky, trasy liniek, odchody, meškania a online poloha vozidiel.', ['GTFS statický', 'GTFS-RT', 'SIRI', 'NeTEx', 'Vlastné API']], ['wx', 'sun', 'Počasie', 'Aktuálne počasie a predpoveď pre snímky s počasím.', ['SHMÚ', 'OpenWeatherMap', 'Meteostanica (vlastná)', 'Vlastné API']], ['osm', 'map', 'Mapové podklady', 'Mapové dlaždice pre snímky s mapou a mapu miest.', ['OpenStreetMap', 'WMS / WMTS', 'Google Maps', 'Mapbox']], ['water', 'drop', 'Vodné merania', 'Hladiny, výkon turbín a prietok z dispečingu vodných diel.', ['OPC UA', 'REST API', 'MQTT', 'CSV / FTP']], ['cal', 'calendar', 'Kalendár', 'Udalosti pre snímky s kalendárom.', ['Calendar 2.0 (Wertyz)', 'Google kalendár', 'Microsoft Outlook', 'iCal (.ics)']], ['dis', 'alert', 'Dispečerský informačný systém', 'Automatické rýchle správy pri mimoriadnych udalostiach.', ['DIS (Wertyz)', 'REST API', 'MQTT']]];
  const DEFSRC = { rt: [['GTFS – DP Riečany', 'GTFS statický', 'https://data.dpriecany.sk/gtfs.zip', 1], ['Polohy a meškania – DP Riečany', 'GTFS-RT', 'https://rt.dpriecany.sk/vehicle-positions', 1], ['Prímestské linky – SAD', 'GTFS statický', 'https://data.sad.sk/gtfs.zip', 1]], wx: [['SHMÚ – Riečany', 'SHMÚ', 'api.shmu.sk · stanica 11934', 1], ['OpenWeatherMap (záloha)', 'OpenWeatherMap', 'API kľúč ••••3f9a', 1]], osm: [['OpenStreetMap', 'OpenStreetMap', 'tile.openstreetmap.org', 1], ['Mapa mesta Riečany', 'WMS / WMTS', 'https://gis.riecany.sk/wms', 0]], water: [['Dispečing VD Žilina', 'OPC UA', 'opc.tcp://vd-zilina:4840', 1], ['Dispečing VD Hričov', 'REST API', 'https://vd-hricov.svp.sk/api', 1]], cal: [['Calendar 2.0 (Wertyz)', 'Calendar 2.0 (Wertyz)', 'organizácia DP Riečany', 1], ['Podujatia – Mesto Riečany', 'iCal (.ics)', 'https://riecany.sk/podujatia.ics', 1]], dis: [['DIS – dispečing DPR', 'DIS (Wertyz)', 'dis.dpriecany.sk', 0]] };
  S.src = {}; CATS.forEach(([k]) => { S.src[k] = DEFSRC[k].map(([n, pv, u, on], i) => ({ id: k + i, name: n, prov: pv, url: u, on: !!on })); });
  /* typ poskytovateľa (oblasť v Poskytovateľoch dát) → povolené typy dát zdroja na mieste */
  const DTYPES = { rt: ['Cestovné poriadky', 'Cestovné poriadky LITE'], wx: ['Počasie'], osm: ['Mapové dlaždice'], water: ['Vodné merania'], cal: ['Udalosti kalendára'], dis: ['Dispečerské správy'] };
  const provOf = (id) => { for (const c of CATS) { const x = S.src[c[0]].find((y) => y.id === id); if (x) return { x, k: c[0], l: c[2] }; } return null; };
  /* ukážkové zdroje na miestach dostanú poskytovateľa zhodného s typom dát (odchody = Dopravné dáta) */
  S.dataSources.forEach((d, i) => { if (!d.prov) { d.prov = S.src.rt[i % 3].id; d.sub = i % 4 === 3 ? 'Cestovné poriadky LITE' : 'Cestovné poriadky'; } });
  const DTYP = D.CAT19.map((c) => [c.id, c.name, c.resL === '—' ? 'audio' : c.res.replace('x', ':'), c.res === 'none' ? '1920 × 1080' : c.res.replace('x', ' × '), c]);
  S.devs = [['d1', 'Námestie SNP', 'wz31n', '192.168.10.11', 1], ['d5', 'Železničná stanica', 'wz31n', '192.168.10.15', 1], ['d6', 'Nemocnica', 'wz43t', '192.168.10.16', 1], ['d2', 'Autobusová stanica – nástupište 3', 'wz38bar', '192.168.20.3', 1], ['d7', 'Autobusová stanica – nástupište 5', 'wz38bar', '192.168.20.5', 0], ['d4', 'Infobod Radnica', 'wz19t', '192.168.30.4', 1], ['d9', 'Infobod Kúpele', 'full32', '192.168.30.9', 1], ['d3', 'Vozidlo 1024', 'bus29', '10.20.0.24', 1], ['d8', 'Vozidlo 1031', 'bus22', '10.20.0.31', 0], ['d10', 'Vozidlo 1040', 'tram18', '10.20.0.40', 1], ['d11', 'Zastávka Park – e-papier', 'ep13', '192.168.40.2', 1], ['d12', 'Hlasový bod Staničné námestie', 'spk1hw', '192.168.40.8', 1], ['d13', 'LED odchody Mostná', 'led192', '192.168.50.1', 1], ['d14', 'Nástenka Radnica 2 × 2', 'wall22', '192.168.60.1', 1], ['d15', 'Stĺp Hlavná', 'stlp', '192.168.60.2', 1], ['d16', 'Označník Mierové nám.', 'obojstr', '192.168.60.3', 1], ['d17', 'Nástenka Hlavná 4 × 4', 'wall44', '192.168.60.4', 1], ['d18', 'Označník Stanica – dvojitý', 'obojstr', '192.168.60.5', 0]].map(([id, name, typ, ip, on]) => ({ id, name, typ, ip, on: !!on, isNew: false }));

  /* schematický náhľad rozloženia obrazoviek zariadenia (nie reálny obsah): počet obrazoviek, orientácia, pomer strán */
  const layoutOf = (c) => {
    const W = 64, H = 44; const fit = (n, m, ar, gap) => { const cw = (W - 4 - gap * (m - 1)) / m, ch = (H - 4 - gap * (n - 1)) / n; let w = cw, h = w / ar; if (h > ch) { h = ch; w = h * ar; } const tw = w * m + gap * (m - 1), th = h * n + gap * (n - 1); const out = []; for (let r = 0; r < n; r++) for (let k = 0; k < m; k++) out.push([(W - tw) / 2 + k * (w + gap), (H - th) / 2 + r * (h + gap), w, h]); return out; };
    if (c.id === 'stlp') return { r: [[W / 2 - 8, 2, 16, 25], [W / 2 - 6, 29, 12, 13]], t: 'dve obrazovky pod sebou (LCD a e-papier)' };
    if (c.id === 'obojstr') return { r: fit(1, 2, 9 / 16, 4), t: 'dve obrazovky na výšku vedľa seba (strana A a B)' };
    if (c.id === 'wall22') return { r: fit(2, 2, 16 / 9, 2), t: 'štyri obrazovky 2 × 2' };
    if (c.id === 'wall44') return { r: fit(4, 4, 16 / 9, 1.5), t: 'šestnásť segmentov 4 × 4' };
    if (c.id === 'oznled') return { r: [[W / 2 - 9, 2, 18, 6], [W / 2 - 9, 9, 18, 14], [W / 2 - 9, 24, 18, 18]], t: 'tri obrazovky pod sebou (LED čas, LED odchody a e-papier)' }; /* 14Q4 (č. 97) */
    if (c.res === 'none') return { r: [], t: 'bez obrazovky (len zvuk)' };
    const [w, h] = c.res.split('x').map(Number); return { r: fit(1, 1, w / h, 0), t: (w >= h ? 'jedna obrazovka na šírku' : 'jedna obrazovka na výšku') + (w / h > 2.5 ? ' (pásová)' : '') };
  };
  window.COMPS.ScrLayout = { props: { c: Object, sel: { type: Array, default: null } }, computed: { L() { return layoutOf(this.c); }, T() { return this.L.t + (this.sel ? ', vybrané displeje ' + this.sel.map((i) => i + 1).join(', ') + ' z ' + this.L.r.length : ''); } }, template: '<span class="scrl" :class="{hl:sel}" role="img" :aria-label="T" :title="T"><svg viewBox="0 0 64 44" width="64" height="44"><template v-if="L.r.length"><g v-for="(q,i) in L.r" :key="i"><rect :x="q[0]" :y="q[1]" :width="q[2]" :height="q[3]" rx="1.2" :fill="sel&&!sel.includes(i)?\'#9AA5A5\':\'#231F20\'"></rect><rect :x="q[0]+1.4" :y="q[1]+1.4" :width="Math.max(q[2]-2.8,1)" :height="Math.max(q[3]-2.8,1)" rx=".6" :fill="sel?(sel.includes(i)?\'#14D0D0\':\'#DDE3E3\'):\'#5F9C9C\'"></rect></g></template><g v-else fill="#4E4E4E"><path d="M24 17h6l7-6v22l-7-6h-6z"></path><path d="M41 16c3 3 3 9 0 12" stroke="#4E4E4E" stroke-width="2" fill="none"></path></g></svg></span>' };
  const typOf = (k) => DTYP.find((x) => x[0] === k) || DTYP[0];
  /* 14O1 (rozh. 67): medzera medzi displejmi typu zariadenia (len typy, ktorých displeje sa dajú spojiť do plátna – nástenky); prázdne = bez medzery */
  const gapCopy = (k) => { const g = typOf(k)[4].gap || {}; return { h: g.h != null ? String(g.h).replace('.', ',') : '', v: g.v != null ? String(g.v).replace('.', ',') : '', u: g.u || 'mm' }; };
  const gapTxt = (c) => (c.gap && (c.gap.h || c.gap.v) ? String(c.gap.h || 0).replace('.', ',') + ' / ' + String(c.gap.v || 0).replace('.', ',') + ' ' + (c.gap.u || 'mm') + ' (vodorovne / zvisle)' : 'nezadaná');
  const dtypL = (n) => n + (n === 1 ? ' zariadenie' : n < 5 ? ' zariadenia' : ' zariadení');
  /* 14R2 (rozh. 105): vyhradené snímky sú skutočné položky playlistov (A.rsAll v core.js, ukážkové v data.js) – zdieľanie g.blank.ids odkazuje na ich trvalé id */
  /* 14Q7: S.me, A.can a A.canShare sú v core.js (blok účtov) */
  S.share = {
    g: [
      { id: 'g1', kind: 'org', name: 'Mesto Riečany', contact: 'oznamy@riecany.sk', people: [], devs: ['d1', 'd5', 'd6'], disp: {}, types: [], blank: { mode: 'all', ids: [] }, scope: 'part', area: { x: 67, y: 0, w: 33, h: 100, name: 'Mestské oznamy' }, areas: { 'd6:0': { x: 0, y: 50, w: 50, h: 50, name: 'Mestské oznamy', by: 'sekcia', pat: 7, zones: ['z3'] } }, pid: 'p1', lim: { n: 5, d0: 5, d1: 15, types: ['img', 'vid', 'text'], snd: false }, freq: { mode: 'always', every: 30, len: 10, at: 'start', n: 1 }, perms: { up: true, plan: true }, wins: [{ rep: 'wd', d1: '01.10.2026', d2: '31.12.2026', t1: '06:00', t2: '22:00', days: [] }], appr: true, paused: false },
      { id: 'g2', kind: 'person', name: 'Ján Novák, Eva Kováčová', contact: 'jan.novak@sad.sk', people: [{ name: 'Ján Novák', contact: 'jan.novak@sad.sk' }, { name: 'Eva Kováčová', contact: 'eva.kovacova@sad.sk' }], devs: ['d2'], disp: {}, types: [], pid: 'p2', blank: { mode: 'all', ids: [] }, scope: 'all', area: { x: 0, y: 0, w: 100, h: 100, name: 'Celá plocha' }, perms: { up: true, plan: true, qm: true }, wins: [{ rep: 'once', d1: '15.11.2026', d2: '15.11.2026', t1: '08:00', t2: '12:00', days: [] }], appr: true, paused: false },
      { id: 'g3', kind: 'org', name: 'Kultúrne centrum Riečany', contact: 'program@kcriecany.sk', people: [], devs: ['d4'], disp: {}, types: [], blank: { mode: 'all', ids: [] }, scope: 'part', area: { x: 0, y: 72, w: 100, h: 28, name: 'Pozvánky' }, pid: 'p3', lim: { n: 5, d0: 5, d1: 10, types: ['img', 'text'], snd: false }, freq: { mode: 'win', every: 60, len: 15, at: 'start', n: 1 }, perms: { up: true }, wins: [{ rep: 'week', d1: '01.11.2026', d2: '31.03.2027', t1: '16:00', t2: '22:00', days: [5] }, { rep: 'we', d1: '01.11.2026', d2: '31.03.2027', t1: '10:00', t2: '22:00', days: [] }], appr: true, paused: false },
      { id: 'g4', kind: 'person', name: 'Jana Hrušková, Peter Lukáč, Mária Bieliková', contact: 'jana.hruskova@riecany.sk', people: [{ name: 'Jana Hrušková', contact: 'jana.hruskova@riecany.sk' }, { name: 'Peter Lukáč', contact: 'peter.lukac@riecany.sk' }, { name: 'Mária Bieliková', contact: '' }], devs: ['d1', 'd18', 'd17'], disp: { d18: [0], d17: [0, 1, 4, 5] }, types: [], pid: 'p4', scope: 'blank', area: { x: 0, y: 0, w: 100, h: 100, name: 'Celá plocha' }, blank: { mode: 'sel', ids: ['b1', 'b2', 'b5'] }, areas: { b5: { x: 0, y: 60, w: 100, h: 40, name: 'Dolný pás', by: 'sekcia', pat: 3, zones: ['z2'] } }, perms: { up: true }, wins: [{ rep: 'daily', d1: '01.11.2026', d2: '31.12.2026', t1: '07:00', t2: '19:00', days: [] }], appr: true, paused: false }
    ],
    q: [{ id: 'q1', g: 'g1', title: 'Uzávierka Hlavnej ulice 3. – 5. 11.', type: 'obrázok 640 × 1080', at: 'dnes 09:12', h: 3, bg: '#C8322B', txt: 'UZÁVIERKA · Hlavná ulica · 3. – 5. 11.' }, { id: 'q2', g: 'g3', title: 'Vianočné trhy – koncert', type: 'video 0:15', at: 'včera 17:40', h: 20, bg: '#5A4A7C', txt: 'Vianočné trhy · 12. 12. o 17:00' }, { id: 'q3', g: 'g1', title: 'Harmonogram zberu odpadu – november', type: 'obrázok 640 × 1080', at: 'pondelok 14:05', h: 50, bg: '#2F7A3C', txt: 'Zber odpadu · november 2026' }],
    done: [{ title: 'Lampiónový sprievod', from: 'Kultúrne centrum Riečany', res: 'ok', at: '27.10.2026 14:20', note: '' }, { title: 'Výluka MHD 1. 11.', from: 'Ján Novák', res: 'ok', at: '26.10.2026 08:03', note: '' }, { title: 'Reklama – pizzeria', from: 'Mesto Riečany', res: 'no', note: 'Komerčný obsah nie je povolený', at: '24.10.2026 11:47' }],
    notif: { app: true, mail: true, mailTo: 'admin@dpriecany.sk', after: 24 },
    /* 14Q3 (č. 261): adresár uložených partnerov; zdieľanie naň odkazuje cez g.pid (pri osobách = prvá osoba) */
    partners: [{ id: 'p1', kind: 'org', name: 'Mesto Riečany', contact: 'oznamy@riecany.sk' }, { id: 'p2', kind: 'person', name: 'Ján Novák', contact: 'jan.novak@sad.sk' }, { id: 'p3', kind: 'org', name: 'Kultúrne centrum Riečany', contact: 'program@kcriecany.sk' }, { id: 'p4', kind: 'person', name: 'Jana Hrušková', contact: 'jana.hruskova@riecany.sk' }, { id: 'p5', kind: 'org', name: 'Turistické informačné centrum', contact: 'info@tic-riecany.sk' }, { id: 'p6', kind: 'person', name: 'Eva Kráľová', contact: 'eva.kralova@riecany.sk' }]
  };
  const REP = { once: 'jednorazovo', daily: 'každý deň', wd: 'Po–Pi', we: 'So–Ne', week: '', month: 'každý mesiac' };
  const DN = ['Ne', 'Po', 'Ut', 'St', 'Št', 'Pi', 'So'], DORD = [1, 2, 3, 4, 5, 6, 0];
  const parseD = (t) => { const m = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*$/.exec(t || ''); if (!m || +m[3] < 2000 || +m[3] > 2099) return null; const d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getMonth() === +m[2] - 1 ? d.getTime() : null; };
  const timeOk = (t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t || '');
  const wsum = (w) => (w.rep === 'once' ? w.d1 + ' · ' + w.t1 + '–' + w.t2 : w.d1 + ' – ' + w.d2 + ' · ' + w.t1 + '–' + w.t2 + ' · ' + (w.rep === 'week' ? DORD.filter((d) => (w.days || []).includes(d)).map((d) => DN[d]).join(', ') || 'vyberte dni' : REP[w.rep]));
  const winEnded = (w) => (parseD(w.rep === 'once' ? w.d1 : w.d2) || 0) + 864e5 <= Date.now();
  const stOf = (g) => (g.paused ? ['ended', 'pozastavené'] : g.wins.length && g.wins.every(winEnded) ? ['down', 'skončené'] : g.wins.length && g.wins.every((w) => (parseD(w.d1) || 0) > Date.now()) ? ['planned', 'naplánované'] : ['active', 'beží']);
  const tgtDevs = (g) => S.devs.filter((d) => g.devs.includes(d.id) || g.types.includes(d.typ));
  const PRE = [['Ľavá polovica', 0, 0, 50, 100], ['Pravá polovica', 50, 0, 50, 100], ['Pravá tretina', 67, 0, 33, 100], ['Horný pás', 0, 0, 100, 25], ['Spodný pás', 0, 75, 100, 25], ['Pravý horný roh', 50, 0, 50, 50]];
  const PERM = [['up', 'Nahrávať obsah do plochy', 'Obrázky, videá a texty. Zobrazia sa až po schválení, ak je schvaľovanie zapnuté.'], ['plan', 'Plánovať vlastný playlist', 'Poradie a dĺžku zobrazenia svojho obsahu v rámci povoleného času.'], ['qm', 'Posielať rýchle správy', 'Krátky text cez celú obrazovku, napríklad pri mimoriadnej situácii.']];

  /* ---- zdroje na miestach (pôvodná tabuľka zdrojov dát z živej appky) ---- */
  window.COMPS.DsPlaces = {
    data() { const sf = S.ctx.srcFocus; return { f: sf ? 'down' : 'all', hl: sf ? sf.id : 0, pt: '', q: '', page: 1, drawer: null, errs: {}, delc: false, retry: {}, fail: {}, saveErr: false, saving: false }; },
    computed: {
      sf() { return S.ctx.srcFocus; },
      ds() { S.v; const nq = A.nrm(this.q); return S.dataSources.filter((d) => !d.del && (this.f === 'all' || d.status === this.f) && (!this.pt || D.PBY[d.place].type === this.pt) && (!nq || A.nrm(d.name + ' ' + D.PBY[d.place].name + ' ' + d.org + ' ' + this.provName(d)).includes(nq))); },
      cnt() { const c = { all: 0, ok: 0, slow: 0, down: 0 }; S.dataSources.filter((d) => !d.del).forEach((d) => { c.all++; c[d.status]++; }); return c; },
      pg() { return this.ds.slice((this.page - 1) * 12, this.page * 12); },
      provGroups() { S.v; return CATS.map((c) => ({ k: c[0], l: c[2], items: S.src[c[0]] })).filter((c) => c.items.length); },
      subOpts() { const p = this.drawer && provOf(this.drawer.prov); return p ? DTYPES[p.k] : []; },
      provCat() { const p = this.drawer && provOf(this.drawer.prov); return p ? p.l : ''; },
      placeOpts() { return A.find(S.places, (this.drawer && this.drawer.place) || '', 8).map((p) => p.name); }
    },
    watch: { f() { this.page = 1; }, pt() { this.page = 1; }, q() { this.page = 1; }, sf(v) { if (v) { this.f = 'down'; this.q = ''; this.pt = ''; this.hl = v.id; S.ctx.srcFocus = null; this.$nextTick(this.reveal); } } },
    mounted() { if (this.hl) { S.ctx.srcFocus = null; this.$nextTick(() => setTimeout(this.reveal, 60)); } },
    methods: {
      pl(id) { return D.PBY[id]; },
      reveal() { const e = document.querySelector('.dst tr.ds-hl'); if (e) e.scrollIntoView({ block: 'center' }); },
      provName(d) { const p = provOf(d.prov); return p ? p.x.name : 'Poskytovateľ zmazaný'; },
      provCatL(d) { const p = provOf(d.prov); return p ? p.l : 'vyberte nového'; },
      onProv() { const al = this.subOpts; if (!al.includes(this.drawer.sub)) this.drawer.sub = al[0] || ''; },
      openAdd() { this.errs = {}; this.delc = false; this.drawer = { id: 0, name: '', org: '', place: '', prov: '', sub: '', ext: '', ip: '' }; },
      openEdit(d) { this.errs = {}; this.delc = false; this.drawer = Object.assign({}, d, { place: D.PBY[d.place].name, prov: provOf(d.prov) ? d.prov : '' }); },
      validate() { const d = this.drawer, e = {}; if (!d.prov) e.prov = 'Vyberte poskytovateľa dát.'; else if (!this.subOpts.includes(d.sub)) e.sub = 'Vyberte typ dát.'; if (!d.name.trim()) e.name = 'Zadajte názov zdroja.'; if (!d.org) e.org = 'Vyberte organizáciu.'; const p = S.places.find((x) => x.name === d.place); if (!d.place.trim()) e.place = 'Vyberte miesto.'; else if (!p) e.place = 'Vyberte miesto zo zoznamu, ktorý sa zobrazí pri písaní.'; if (!d.ext.trim()) e.ext = 'Zadajte externé ID.'; if (!d.ip.trim()) e.ip = 'Zadajte IP adresu.'; else if (!IP4.test(d.ip.trim())) e.ip = 'Zadajte platnú IP adresu, napríklad 10.100.73.118.'; this.errs = e; return !Object.keys(e).length; },
      async save() {
        if (!this.validate()) { this.$nextTick(() => { const el = document.querySelector('.drawer .is-err'); el && el.focus(); }); return; }
        this.saving = true; await new Promise((r) => setTimeout(r, 450)); this.saving = false; if (!A.save()) { this.saveErr = true; return; } this.saveErr = false;
        const d = this.drawer, p = S.places.find((x) => x.name === d.place);
        if (d.id) { const o = S.dataSources.find((x) => x.id === d.id); Object.assign(o, { name: d.name.trim(), org: d.org, place: p.id, prov: d.prov, sub: d.sub, ext: d.ext.trim(), ip: d.ip.trim() }); A.toast('Zdroj dát je uložený.'); } else { S.dataSources.unshift({ id: A.uid(), name: d.name.trim(), org: d.org, place: p.id, prov: d.prov, sub: d.sub, ext: d.ext.trim(), ip: d.ip.trim(), status: 'ok', checked: Date.now(), lat: 80 }); A.toast('Zdroj dát je pridaný.'); }
        S.v++; this.drawer = null;
      },
      remove() { if (!A.save()) return A.fail('Zdroj dát', () => this.remove()); const d = S.dataSources.find((x) => x.id === this.drawer.id); d.del = true; S.v++; this.drawer = null; A.toast('Zdroj dát sa zmazal.', { undo: () => { d.del = false; S.v++; } }); },
      tryAgain(d) { this.retry[d.id] = true; this.fail[d.id] = false; setTimeout(() => { this.retry[d.id] = false; d._t = (d._t || 0) + 1; if (d._t >= 2 || d.id % 2 === 0) { d.status = 'ok'; d.lat = 85; d.checked = Date.now(); S.v++; A.toast('Zdroj dát „' + d.name + '“ je opäť dostupný.'); } else this.fail[d.id] = true; }, 1000); },
      health(d) { return d.status === 'down' ? 'bez odozvy' : d.lat + ' ms'; }
    },
    template: `
<div>
  <div class="toolbar dsbar"><div class="search-in"><ic n="search" :s="16"></ic><input class="inp" type="search" v-model="q" placeholder="Hľadať zdroj" aria-label="Hľadať zdroj, poskytovateľa alebo miesto" title="Hľadať zdroj, poskytovateľa alebo miesto"></div><label class="fsel"><span>Typ miesta</span><select class="inp sel sm" v-model="pt" aria-label="Typ miesta"><option value="">Všetky typy</option><option v-for="t in [['stop','Zastávky'],['vehicle','Vozidlá'],['info','Info body'],['parking','Parkovanie'],['charger','Nabíjanie']]" :key="t[0]" :value="t[0]">{{ t[1] }}</option></select></label><label class="fsel"><span>Stav spojenia</span><select class="inp sel sm" v-model="f" aria-label="Stav spojenia"><option value="all">{{ S.listBusy ? 'Všetky' : 'Všetky (' + cnt.all + ')' }}</option><option value="ok">{{ S.listBusy ? 'V poriadku' : 'V poriadku (' + cnt.ok + ')' }}</option><option value="slow">{{ S.listBusy ? 'Pomalé' : 'Pomalé (' + cnt.slow + ')' }}</option><option value="down">{{ S.listBusy ? 'Nedostupné' : 'Nedostupné (' + cnt.down + ')' }}</option></select></label><span class="grow"></span><span class="rescnt" v-if="!S.listErr&&!S.listBusy">Počet výsledkov: <b>{{ A.num(ds.length) }}</b></span><button class="btn btn-green" @click="openAdd"><ic n="plus" :s="18"></ic>Pridať zdroj dát</button></div>
  <p class="muted">Zdroj na mieste prináša živé odchody z externého systému na konkrétne miesto. Zdravie spojenia sa overuje každú minútu.</p>
<error-state v-if="S.listErr" title="Zdroje dát sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Zdroje sa nezmenili.</error-state>
  <loading-state v-else-if="S.listBusy" :n="5" kind="row"></loading-state>
  <empty-state v-else-if="!ds.length&&(q.trim()||pt||f!=='all')" icon="db" title="Žiadny zdroj dát" :q="q.trim()" text="Pre tento filter nič nie je." @reset="q='';pt='';f='all'"></empty-state>
  <empty-state v-else-if="!ds.length" icon="db" title="Žiadny zdroj dát" text="Zdroj dát prináša živé údaje z externého systému." action="Pridať zdroj dát" @action="openAdd"></empty-state>
  <div class="table-wrap" v-else><table class="wt dst"><colgroup><col><col class="c-prov"><col class="c-place"><col class="c-stat"><col class="c-act"></colgroup><thead><tr><th>Zdroj a typ dát</th><th>Poskytovateľ</th><th>Miesto a organizácia</th><th>Stav a spojenie</th><th><span class="sr">Akcie</span></th></tr></thead><tbody>
    <tr v-for="d in pg" :key="d.id" :class="['ds-'+d.status,{'ds-hl':hl===d.id}]"><td class="ell-td"><b class="ell2" :title="d.name">{{ d.name }}</b><small class="muted ell">{{ d.sub }}</small></td><td class="ell-td"><span class="ell2" :title="provName(d)">{{ provName(d) }}</span><small class="muted ell">{{ provCatL(d) }}</small></td><td class="ell-td"><span class="ell2" :title="pl(d.place).name">{{ pl(d.place).name }}</span><small class="muted ell">{{ d.org }}</small></td><td><st :k="d.status"></st><small class="muted tab conn">{{ health(d) }} · {{ A.rel(d.checked) }}</small><p class="err" v-if="fail[d.id]" role="alert"><ic n="alert" :s="14"></ic>Stále neodpovedá.</p><p class="err" v-if="fail[d.id]"><button type="button" class="linkbtn" @click="openEdit(d)">Skontrolujte adresu → Upraviť</button></p></td><td class="ds-act"><div class="ra"><button class="btn btn-sm btn-white" v-if="d.status==='down'" :disabled="retry[d.id]" :aria-label="(retry[d.id]?'Skúšam…':'Skúsiť znova')+': '+d.name" :title="(retry[d.id]?'Skúšam…':'Skúsiť znova')+': '+d.name" @click="tryAgain(d)"><span class="spin dark" v-if="retry[d.id]"></span><ic v-else n="refresh" :s="16"></ic><span class="hide-n">{{ retry[d.id]?'Skúšam…':'Skúsiť znova' }}</span></button> <button class="btn btn-sm btn-ghost ra-i" @click="openEdit(d)" :aria-label="'Upraviť zdroj '+d.name" title="Upraviť zdroj"><ic n="edit" :s="18"></ic></button></div></td></tr></tbody></table></div>
  <pager v-if="!S.listErr&&!S.listBusy" :total="ds.length" v-model:page="page" :per="12"></pager>
  <drawer v-if="drawer" :title="drawer.id?'Upraviť zdroj dát':'Pridať zdroj dát'" sub="Živé odchody z externého systému" @close="drawer=null">
    <form @submit.prevent="save" novalidate class="form">
      <banner v-if="saveErr" kind="err" @retry="save">Uloženie sa nepodarilo. Údaje ostali vo formulári.</banner>
      <field label="Poskytovateľ" id="d-pv" req :err="errs.prov" hint="Poskytovatelia dát sú v zozname zoskupení podľa typu"><select id="d-pv" class="inp sel req" :class="{'is-err':errs.prov}" v-model="drawer.prov" @change="onProv" data-autofocus><option value="">Vyberte poskytovateľa</option><optgroup v-for="c in provGroups" :key="c.k" :label="c.l"><option v-for="x in c.items" :key="x.id" :value="x.id">{{ x.name }}</option></optgroup></select></field>
      <field label="Typ dát" id="d-s" req :err="errs.sub" :hint="drawer.prov?'Na výber sú len typy dát poskytovateľa typu „'+provCat+'“.':'Najprv vyberte poskytovateľa, typ dát sa podľa neho doplní.'"><select id="d-s" class="inp sel req" :class="{'is-err':errs.sub}" v-model="drawer.sub" :disabled="!drawer.prov"><option v-if="!drawer.prov" value="">Najprv vyberte poskytovateľa</option><option v-for="t in subOpts" :key="t" :value="t">{{ t }}</option></select></field>
      <field label="Názov" id="d-n" req :err="errs.name"><input id="d-n" class="inp req" :class="{'is-err':errs.name}" v-model="drawer.name" maxlength="120"></field>
      <field label="Organizácia" id="d-o" req :err="errs.org"><select id="d-o" class="inp sel req" :class="{'is-err':errs.org}" v-model="drawer.org"><option value="">Vyberte organizáciu</option><option v-for="o in D.ORGS" :key="o">{{ o }}</option></select></field>
      <field label="Miesto" id="d-p" req :err="errs.place" hint="Začnite písať názov miesta"><input id="d-p" class="inp req" :class="{'is-err':errs.place}" v-model="drawer.place" list="dl-ds-place" autocomplete="off"><datalist id="dl-ds-place"><option v-for="o in placeOpts" :key="o" :value="o"></option></datalist></field>
      <field label="Externé ID" id="d-e" req :err="errs.ext" hint="Identifikátor nástupišťa v cudzom systéme"><input id="d-e" class="inp req" :class="{'is-err':errs.ext}" v-model="drawer.ext"></field>
      <field label="IP adresa servera" id="d-i" req :err="errs.ip" hint="Technický údaj, napríklad 10.100.73.118"><input id="d-i" class="inp req" :class="{'is-err':errs.ip}" v-model="drawer.ip" inputmode="decimal" spellcheck="false" autocomplete="off"></field>
      <div class="row g8 wrap"><button class="btn btn-green btn-lg" type="submit" :disabled="saving"><span class="spin" v-if="saving"></span>{{ saving?'Ukladám…':drawer.id?'Uložiť':'Pridať zdroj' }}</button><button class="btn btn-white btn-lg" type="button" @click="drawer=null">Zrušiť</button><div class="grow"></div><button class="btn btn-red" type="button" v-if="drawer.id" @click="delc=true"><ic n="trash" :s="16"></ic>Zmazať</button></div>
      <confirm-dlg v-if="delc" :title="'Zmazať zdroj „' + drawer.name + '“?'" ok="Zmazať zdroj" @ok="remove" @cancel="delc=false"><p class="sm">Odchody na mieste <b>{{ drawer.place }}</b> sa prestanú aktualizovať. Zdroj môžete znova pridať.</p></confirm-dlg>
    </form>
  </drawer>
</div>`
  };

  /* ---- Zdieľanie: stránka na celú šírku so stepperom (Komu, Kde, Čo môže robiť, Kedy, Zhrnutie) ---- */
  const SCOPES = [['all', 'Celý displej', 'Partner ovláda celú obrazovku.', 'monitor'], ['part', 'Len časť plochy', 'Oblasť obrazovky, ktorú určíte vy.', 'layout'], ['blank', D.RS.NP + ' v playlistoch', 'Nahráva len do ' + D.RS.gp + ', ktoré ste v playlistoch pripravili.', 'plus']];
  const nDisp = (d) => Math.max(1, layoutOf(typOf(d.typ)[4]).r.length);
  const dispSel = (g, d) => (g.disp[d.id] || Array.from({ length: nDisp(d) }, (x, i) => i));
  const mailOk = (m) => !m.trim() || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.trim());
  const defWin = () => ({ rep: 'daily', d1: A.fmtD(Date.now()), d2: A.fmtD(Date.now() + 30 * 864e5), t1: '08:00', t2: '18:00', days: [] });
  const PERM_OF = (sc) => PERM.filter((p) => sc === 'all' ? true : sc === 'part' ? p[0] !== 'ctl' && p[0] !== 'qm' : p[0] === 'up');
  const aOf = (g, d, i) => (g.areas && g.areas[d.id + ':' + i]) || g.area;
  const aSig = (a) => a.name + '|' + a.x + '|' + a.y + '|' + a.w + '|' + a.h + '|' + (a.by === 'sekcia' ? a.pat + ':' + (a.zones || []).join() : '');
  const areaGroups = (g, d) => { const m = new Map(); dispSel(g, d).forEach((i) => { const a = aOf(g, d, i); const k = aSig(a); if (!m.has(k)) m.set(k, { a, idx: [] }); m.get(k).idx.push(i + 1); }); return [...m.values()]; };
  const aDim = (a) => (a.by === 'sekcia' && !(a.zones || []).length ? 'sekcia zatiaľ nevybraná' : pcs(a.w) + ' × ' + pcs(a.h) + ' %'); /* 14S1: nová plocha zo sekcie nemá rozmer, kým nie je vybraná sekcia */
  const areaLines = (g, d) => areaGroups(g, d).map((x) => (nDisp(d) > 1 ? (x.idx.length === nDisp(d) ? 'Všetky displeje' : 'Displeje ' + x.idx.join(', ')) + ': ' : 'Plocha: ') + '„' + x.a.name + '“ (' + aDim(x.a) + ')' + aBy(x.a));
  const areaText = (g) => { const all = tgtDevs(g).flatMap((d) => areaGroups(g, d)); const u = new Set(all.map((x) => aSig(x.a))); const f = all[0]; return !f ? 'Časť plochy' : u.size === 1 ? 'Časť plochy „' + f.a.name + '“ (' + aDim(f.a) + ')' + aBy(f.a) : 'Časť plochy, na displejoch rôzna (' + u.size + ' rôzne plochy)'; };
  const scopeText = (g) => g.scope === 'all' ? 'Celý displej' : g.scope === 'part' ? areaText(g) : g.blank.mode === 'all' ? 'Všetky ' + D.RS.np + ' v playlistoch' : 'Vybrané ' + D.RS.np + ' v playlistoch (' + rsOfG(g).length + ')'; /* 14R2: len vyhradené snímky, ktoré v playlistoch ešte sú */
  /* 14R2: ktoré vyhradené snímky ktorého playlistu zdieľanie pokrýva („Poprad – centrum: 2, 5 (časť snímky)“) */
  const rsOfG = (g) => (g.scope !== 'blank' ? [] : g.blank.mode === 'all' ? A.rsAll() : g.blank.ids.map(A.rsFind).filter(Boolean));
  const rsText = (g) => { const m = new Map(); rsOfG(g).forEach((b) => { if (!m.has(b.pl)) m.set(b.pl, []); m.get(b.pl).push(b.no + ((g.areas || {})[b.id] && g.areas[b.id].by === 'sekcia' ? ' (časť snímky)' : '')); }); return [...m].map(([pl, a]) => pl + ': ' + a.join(', ')).join(' · '); };
  const permText = (g) => PERM_OF(g.scope).filter((p) => g.perms[p[0]]).map((p) => p[1]).join(', ') || 'nič';
  const dispText = (g) => { const p = tgtDevs(g).filter((d) => nDisp(d) > 1 && g.disp[d.id]); return p.length ? p.map((d) => d.name + ': displeje ' + g.disp[d.id].map((i) => i + 1).join(', ') + ' z ' + nDisp(d)).join(' · ') : ''; };
  const initials = (n) => (n || '?').split(/[\s,]+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
  /* ==== 14Q3 (rozh. 90, 91): plocha partnera ako sekcia rozloženia, limity obsahu, frekvencia, Ukážka dňa, adresár partnerov ====
     Model: plocha { x, y, w, h, name } je vždy obdĺžnik v % celého displeja (číta ho editor aj prehrávanie); by: 'sekcia' pridá pat (id rozloženia) a zones (id sekcií).
     Chýbajúce by = 'volna'. Limity g.lim a frekvencia g.freq platia len pri rozsahu Len časť plochy. */
  const pcs = (v) => String(v).replace('.', ',');
  const LIM0 = () => ({ n: 5, d0: 5, d1: 15, types: ['img', 'vid', 'text'], snd: false });
  const FQ0 = () => ({ mode: 'always', every: 30, len: 10, at: 'start', n: 1 });
  const LTYPES = [['img', 'Obrázok'], ['vid', 'Video'], ['text', 'Text']];
  const FQM = [['always', 'Celý povolený čas', 'V povolenom čase patrí plocha partnerovi, jeho obsah hrá dookola.'], ['win', 'Opakované okno', 'Napríklad každých 30 minút na 10 minút. Medzi oknami hrá váš predvolený obsah.'], ['loop', 'Celý playlist partnera raz za čas', 'V pravidelných intervaloch sa prehrá celý playlist partnera, potom sa vráti váš obsah.'], ['alt', 'Jedna snímka raz za čas', 'Váš obsah nakrátko vystrieda jedna snímka partnera.']];
  const limOf = (g) => Object.assign(LIM0(), g.lim), fqOf = (g) => Object.assign(FQ0(), g.freq);
  const limText = (g) => { const l = limOf(g); return 'najviac ' + l.n + (l.n === 1 ? ' snímka' : l.n < 5 ? ' snímky' : ' snímok') + ' · ' + l.d0 + '–' + l.d1 + ' s · ' + LTYPES.filter((t) => l.types.includes(t[0])).map((t) => t[1].toLowerCase()).join(', ') + ' · ' + (l.snd ? 'so zvukom' : 'bez zvuku'); };
  const fqErr = (g) => { const f = fqOf(g); if (g.scope !== 'part' || f.mode === 'always') return ''; if (!(f.every >= 5 && f.every <= 1440)) return 'Interval zadajte od 5 do 1440 minút.'; if (f.mode === 'win' && !(f.len >= 1 && f.len <= f.every)) return 'Okno môže trvať najviac toľko ako interval (' + f.every + ' min).'; return ''; };
  const fqText = (g) => { const f = fqOf(g); return f.mode === 'always' ? 'celý povolený čas' : f.mode === 'win' ? 'okno ' + f.len + ' min každých ' + f.every + ' min' + (f.at === 'end' ? ' (na konci intervalu)' : '') : f.mode === 'loop' ? 'celý playlist partnera ' + f.n + '× každých ' + f.every + ' min' : 'jedna snímka každých ' + f.every + ' min'; };
  /* jeden vstup partnera v minútach a podiel povoleného času (0–1), ktorý má obsah partnera */
  const fqLen = (g) => { const f = fqOf(g), l = limOf(g); return f.mode === 'win' ? f.len : (f.mode === 'alt' ? l.d1 : l.n * l.d1 * f.n) / 60; };
  const fqShare = (g) => (g.scope !== 'part' || fqOf(g).mode === 'always' || fqErr(g) ? 1 : Math.min(1, fqLen(g) / fqOf(g).every));
  const DNL = ['Nedeľa', 'Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota'];
  const mins = (t) => +t.slice(0, 2) * 60 + +t.slice(3), hm = (m) => Math.floor(m / 60) + ':' + pad2(Math.round(m % 60));
  const durL = (m) => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? h + ' h' + (r ? ' ' + r + ' min' : '') : r + ' min'; };
  /* shortcut: jednorazový a mesačný čas sa v Ukážke dňa radí k dňu v týždni svojho prvého dátumu; presný kalendár až s reálnym plánovačom */
  const winOn = (w, wd) => (w.rep === 'daily' ? true : w.rep === 'wd' ? wd >= 1 && wd <= 5 : w.rep === 'we' ? wd === 0 || wd === 6 : w.rep === 'week' ? (w.days || []).includes(wd) : parseD(w.d1) != null && new Date(parseD(w.d1)).getDay() === wd);
  const dayRanges = (g, wd) => { const o = []; g.wins.filter((w) => timeOk(w.t1) && timeOk(w.t2) && w.t2 > w.t1 && winOn(w, wd)).map((w) => [mins(w.t1), mins(w.t2)]).sort((a, b) => a[0] - b[0]).forEach((r) => { const l = o[o.length - 1]; if (l && r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else o.push(r); }); return o; };
  /* úseky dňa, v ktorých hrá obsah partnera (minúty od polnoci) */
  const daySegs = (g, wd) => { const f = fqOf(g), o = []; dayRanges(g, wd).forEach((r) => { if (fqShare(g) === 1) return o.push(r); const d = Math.min(f.every, fqLen(g)); for (let t = r[0]; t < r[1]; t += f.every) { const a = t + (f.mode === 'win' && f.at === 'end' ? f.every - f.len : 0); if (a < r[1]) o.push([a, Math.min(r[1], a + d)]); } }); return o; };
  const daySum = (g, wd) => { const R = dayRanges(g, wd); if (!R.length) return DNL[wd] + ' · partner plochu nemá, celý deň hrá váš predvolený obsah'; const p = daySegs(g, wd).reduce((a, r) => a + r[1] - r[0], 0); return DNL[wd] + ' · povolený čas ' + R.map((r) => hm(r[0]) + '–' + hm(r[1])).join(', ') + ' · obsah partnera spolu ' + (p < 1 ? 'menej ako minútu' : durL(p)); };
  /* sekcie rozloženia: hlavička (hl) a pätička (pat) do plochy partnera nepatria (pravidlo č. 345), zdieľať sa dajú len sekcie tela */
  const bodyZ = (p) => p.zones.filter((z) => !z.role);
  const patOf = (a) => (a && a.by === 'sekcia' && S.patterns.find((p) => p.id === a.pat && !p.del)) || null;
  const dispCfg = (d, i) => PWDEV.cfg(typOf(d.typ)[4], i);
  /* vhodné rozloženie = rovnaký pomer strán ako displej (to isté pravidlo ako ponuka rozložení v editore snímky) a aspoň 2 sekcie tela */
  const ratioFit = (p, w, h) => { const q = A.dimOf(p.size || '31″', p.orient || 'v'); return Math.abs(Math.log(q.w / q.h / (w / h))) < 0.12; };
  const patFit = (p, d, i) => ratioFit(p, ...PWDEV.dims(typOf(d.typ)[4], i));
  const patsFor = (d, i) => A.shPats(PWDEV.dims(typOf(d.typ)[4], i));
  /* 14R2: rozloženia na zdieľanie sekcie pre plátno [w, h] (displej zariadenia aj vyhradená snímka playlistu): ≥ 2 sekcie tela, pomer strán ako plátno.
     14S1 (rozh. 113): len vhodné (orientácia a rozlíšenie displeja, pri viacerých displejoch každý zvlášť) – bez náhradného „všetky“ */
  A.shPats = ([w, h]) => { const list = S.patterns.filter((p) => !p.del && bodyZ(p).length >= 2 && ratioFit(p, w, h)); return { list, fit: !!list.length }; };
  /* 14S1 (rozh. 112): jeden súhrn plochy pre sekciu rozloženia aj vlastnú plochu – zariadenie · rozlíšenie · plocha partnera v px · % displeja (· sekcia) */
  const aSum = (name, [w, h], a, more) => [name, w + ' × ' + h + ' px', 'plocha partnera ' + Math.round(a.w * w / 100) + ' × ' + Math.round(a.h * h / 100) + ' px', pcs(Math.round(a.w * a.h / 100)) + ' % displeja'].concat(more || []).filter(Boolean).join(' · ');
  A.shTag = (who) => 'Plocha partnera' + (who ? ' · ' + who : '');
  /* zdieľané sekcie → obdĺžnik v % displeja; null = netvoria jeden obdĺžnik (tolerancia na zaokrúhlenie, napr. 33,3 + 33,4 + 33,3) */
  const zonesRect = (p, ids) => { const zs = bodyZ(p).filter((z) => ids.includes(z.id)); if (!zs.length) return null; const x = Math.min(...zs.map((z) => z.x)), y = Math.min(...zs.map((z) => z.y)), x1 = Math.max(...zs.map((z) => z.x + z.w)), y1 = Math.max(...zs.map((z) => z.y + z.h)); const ar = zs.map((z) => z.w * z.h); return Math.abs((x1 - x) * (y1 - y) - ar.reduce((a, b) => a + b, 0)) < Math.min(60, Math.min(...ar) / 2) ? { x: +x.toFixed(1), y: +y.toFixed(1), w: +(x1 - x).toFixed(1), h: +(y1 - y).toFixed(1) } : null; };
  const zLet = (p, ids) => bodyZ(p).map((z, i) => [z.id, String.fromCharCode(65 + i)]).filter((x) => (ids || []).includes(x[0])).map((x) => x[1]);
  const secWhy = (p, ids) => (!ids.length ? '' : ids.length >= bodyZ(p).length ? 'Aspoň jedna sekcia musí ostať vaša. Ak má partner dostať celú obrazovku, zvoľte rozsah Celý displej.' : !zonesRect(p, ids) ? 'Zdieľané sekcie musia spolu tvoriť jeden obdĺžnik, aby mal partner jednu súvislú plochu.' : '');
  const aBy = (a) => { const p = patOf(a); return p ? ' · sekci' + ((a.zones || []).length === 1 ? 'a ' : 'e ') + (zLet(p, a.zones).join(', ') || '–') + ' rozloženia „' + p.name + '“' : ''; };
  /* ukážkové zariadenia stoja na miestach, ktoré majú priradený playlist svojej veľkosti (väzba zariadenie → miesto pre A.partAreas a čítanie správ hlasom) */
  { const used = new Set(); S.devs.forEach((d) => { const sz = typOf(d.typ)[4].size, own = PWDEV.multi(d.typ) ? d.typ : ''; /* viacdisplejové zariadenie len na mieste s rovnakým zariadením, ostatné na miestach s jedným displejom */ const free = (f) => S.assignments.find((x) => !used.has(x.place) && (D.PBY[x.place].dev || '') === own && f(x)); const a = free((x) => A.asState(x) === 'active' && A.szs(S.playlists[x.pl - 1]).includes(sz)) || free((x) => A.asState(x) === 'active') || free(() => true); if (a) { d.place = a.place; used.add(a.place); } }); }
  /* Pomocník pre editor playlistu a prehrávanie: aktívne čiastočné zdieľania (rozsah Len časť plochy, nepozastavené, s neskončeným časom).
     x = playlist (objekt so slides – berú sa miesta jeho neexpirovaných priradení) alebo miesto (objekt z S.places); size = veľkosť displeja ('31″'…), bez nej všetky.
     Vracia [{ id, partner, kind, name, rect: {x,y,w,h} v % displeja, by: 'sekcia'|'volna', pattern: {id,name}|null, zones: ['A','C'], zoneIds, limits: {n,d0,d1,types,snd,text}, freq: {mode,every,len,at,n,text,share}, appr, places: {shared,total,ids} }] –
     jedna položka na partnera a rôznu plochu. */
  const untilOf = (g) => { const L = g.wins.filter((w) => !winEnded(w)).map((w) => (w.rep === 'once' ? w.d1 : w.d2)).filter((d) => parseD(d) != null); return L.length ? L.reduce((a, b) => (parseD(b) > parseD(a) ? b : a)) : ''; };
  A.partAreas = (x, size, di) => { /* 14Q5: di = displej playlistu (plocha patrí konkrétnemu displeju – strany obojstranného označníka majú rovnakú veľkosť) */
    const pids = !x ? [] : Array.isArray(x.slides) ? [...new Set(A.plAssigns(x.id).filter((a) => A.asState(a) !== 'expired').map((a) => a.place))] : [x.id]; const out = [];
    S.share.g.forEach((g) => { if (g.scope !== 'part' || g.paused || !g.wins.length || g.wins.every(winEnded)) return; const m = new Map();
      tgtDevs(g).forEach((d) => { if (!pids.includes(d.place)) return; dispSel(g, d).forEach((i) => { if (size && dispCfg(d, i).size !== size) return; if (di !== undefined && x.dev && d.typ === x.dev && i !== di) return; const a = aOf(g, d, i), k = aSig(a); if (!m.has(k)) m.set(k, { a, pl: new Set(), size: dispCfg(d, i).size }); m.get(k).pl.add(d.place); }); });
      m.forEach(({ a, pl, size: dsz }) => { const p = patOf(a); out.push({ size: dsz, id: g.id, partner: g.name, kind: g.kind, name: a.name, rect: { x: a.x, y: a.y, w: a.w, h: a.h }, by: p ? 'sekcia' : 'volna', pattern: p ? { id: p.id, name: p.name } : null, zones: p ? zLet(p, a.zones) : [], zoneIds: p ? a.zones.slice() : [], limits: Object.assign(limOf(g), { text: limText(g) }), freq: Object.assign(fqOf(g), { text: fqText(g), share: fqShare(g) }), appr: !!g.appr, places: { shared: pl.size, total: pids.length, ids: [...pl] }, def: g.def || null, until: untilOf(g) }); }); }); /* 14S1: def = čo hrá, keď partner nič nemá (A.partDef), until = koniec platnosti (zámok sekcie) */
    return out;
  };
  /* ---- 14S4 (rozh. 122): rozloženie, ktoré používa zdieľanie sekcie (časť plochy aj vyhradené snímky) ----
     A.patShares(id, zones) = [{ g, key, a, z: písmená sekcií, where, ok: sekcia ostane (tie isté sekcie tela tvoria obdĺžnik a niečo ostane vám), rect: nový obdĺžnik, moved: plocha sa zmení }];
     zones = sekcie rozloženia po úprave (bez nich stav dnes). A.patSharesFix(L) pri „Uložiť aj tak“ posunie zdieľané plochy s rozložením (inak by snímky playlistu sekciu partnera stratili), vráti Späť. */
  A.patShares = (id, zones) => { const p0 = S.patterns.find((q) => q.id === id), out = []; if (!p0) return out; const np = zones ? { zones } : p0;
    S.share.g.forEach((g) => { if (g.scope !== 'part' && g.scope !== 'blank') return; Object.keys(g.areas || {}).forEach((key) => { const a = g.areas[key], ids = (a && a.zones) || []; if (!a || a.by !== 'sekcia' || a.pat !== id || !ids.length) return;
      const r = ids.every((z) => bodyZ(np).some((q) => q.id === z)) && !secWhy(np, ids) ? zonesRect(np, ids) : null; const d = g.scope === 'part' && S.devs.find((x) => x.id === key.split(':')[0]), b = g.scope === 'blank' && A.rsFind(key);
      out.push({ g, key, a, z: zLet(p0, ids).join(', '), where: d ? 'zariadenie ' + d.name : b ? D.RS.n + ' ' + b.no + ' v playliste „' + b.pl + '“' : '', ok: !!r, rect: r, moved: !!r && ['x', 'y', 'w', 'h'].some((k) => Math.abs(r[k] - (+a[k] || 0)) > 0.05) }); }); });
    return out; };
  A.patSharesFix = (L) => { const bak = []; L.forEach((x) => { if (x.moved) { bak.push([x.a, { x: x.a.x, y: x.a.y, w: x.a.w, h: x.a.h }]); Object.assign(x.a, x.rect); } }); return () => bak.forEach(([a, r]) => Object.assign(a, r)); };
  /* počet zdieľaní a partneri: „2 zdieľania (Mesto Riečany, Jana Hrušková…)“ */
  A.patShareSum = (L) => { const gs = [...new Set(L.map((x) => x.g))]; return gs.length + (gs.length === 1 ? ' zdieľanie' : gs.length < 5 ? ' zdieľania' : ' zdieľaní') + ' (' + gs.map((g) => g.name).join(', ') + ')'; };

  /* ---- 14R2 (rozh. 105, 110): vyhradené snímky v zdieľaní a miesta zdieľania ----
     A.rsShr(bid) = návrh zdieľania vyhradenej snímky pre editor playlistu, odvodený zo S.share.g: { to: 'g:<id>', what: 'all'|'part', area, areas: { [bid]: plocha } } alebo null.
     A.rsShareApply([{ bid, shr, pl }]) zapíše zmeny do existujúcich skupín (scope 'blank', blank.ids, areas[bid] s by 'sekcia', pat, zones) – nová skupina len pre partnera bez nej; vracia { t, undo } alebo null. */
  const rsG = (bid) => S.share.g.find((g) => g.scope === 'blank' && g.blank.mode === 'sel' && g.blank.ids.includes(bid)) || S.share.g.find((g) => g.scope === 'blank' && g.blank.mode === 'all') || null;
  A.rsShr = (bid) => { const g = bid && rsG(bid); if (!g) return null; const a = (g.areas || {})[bid]; const part = !!(a && a.by === 'sekcia'); return { to: 'g:' + g.id, what: part ? 'part' : 'all', area: { x: 0, y: 0, w: 100, h: 100, name: D.RS.N }, areas: part ? { [bid]: JSON.parse(JSON.stringify(a)) } : {} }; };
  const shrKey = (bid, x) => (x ? JSON.stringify([x.to, x.what, x.what === 'part' ? x.areas[bid] || null : null]) : '');
  let gN = 0;
  A.rsShareApply = (list) => {
    const before = JSON.stringify(S.share.g), who = [];
    list.forEach(({ bid, shr, pl }) => {
      if (shrKey(bid, A.rsShr(bid)) === shrKey(bid, shr)) return;
      S.share.g.forEach((g) => { if (g.scope !== 'blank') return; const i = g.blank.mode === 'sel' ? g.blank.ids.indexOf(bid) : -1; if (i >= 0) g.blank.ids.splice(i, 1); if (g.areas) delete g.areas[bid]; });
      const b = A.rsFind(bid), nm = (b ? b.name : D.RS.N) + ' playlistu „' + (pl || (b ? b.pl : '')) + '“';
      if (!shr) { who.push('zrušené: ' + nm); return; }
      let g = shr.to.startsWith('g:') ? S.share.g.find((x) => x.id === shr.to.slice(2)) : null;
      if (!g) { const p = S.share.partners.find((x) => 'p:' + x.id === shr.to); if (!p) return; g = S.share.g.find((x) => x.scope === 'blank' && x.pid === p.id);
        if (!g) { g = { id: 'g' + Date.now() + '-' + ++gN, kind: p.kind, name: p.name, contact: p.contact || '', people: p.kind === 'person' ? [{ name: p.name, contact: p.contact || '' }] : [], pid: p.id, devs: [], disp: {}, areas: {}, types: [], scope: 'blank', area: { x: 0, y: 0, w: 100, h: 100, name: 'Celá plocha' }, blank: { mode: 'sel', ids: [] }, perms: { up: true }, lim: LIM0(), wins: [defWin()], appr: true, paused: false }; S.share.g.push(g); } }
      if (g.blank.mode === 'sel' && !g.blank.ids.includes(bid)) g.blank.ids.push(bid);
      if (shr.what === 'part' && shr.areas[bid]) { if (!g.areas) g.areas = {}; g.areas[bid] = JSON.parse(JSON.stringify(shr.areas[bid])); }
      who.push(g.name + ' – ' + nm + (shr.what === 'part' ? ' (časť snímky)' : ''));
    });
    if (!who.length) return null; S.v++;
    return { t: 'Zdieľanie uložené: ' + who.join('; ') + '.', undo: () => { S.share.g.splice(0, S.share.g.length, ...JSON.parse(before)); S.v++; } };
  };
  /* stručne pre panel vyhradenej snímky: limity, čas a schvaľovanie skupiny (bez skupiny predvolené hodnoty nového zdieľania) */
  A.shBrief = (g) => ({ lim: limText(g || {}), win: g ? (g.wins.length ? wsum(g.wins[0]) + (g.wins.length > 1 ? ' + ' + (g.wins.length - 1) + ' ďalšie' : '') : 'bez času') : wsum(defWin()), appr: g ? !!g.appr : true });
  /* miesta, kde playlist s vyhradenou snímkou beží alebo pobeží (neexpirované priradenia) */
  const plPlaces = (plId) => [...new Set(A.plAssigns(plId).filter((a) => A.asState(a) !== 'expired').map((a) => a.place))];
  /* miesta zdieľania (rozh. 110): vyhradené snímky = miesta ich playlistov, inak miesta zariadení zdieľania; len miesta, ktoré účet vidí */
  A.shPlaces = (g) => { const ids = g.scope === 'blank' ? rsOfG(g).flatMap((b) => plPlaces(b.plId)) : tgtDevs(g).map((d) => d.place).filter(Boolean); return [...new Set(ids)].map((id) => D.PBY[id]).filter((p) => p && A.placeOk(p)); };
  /* „Vyskúšať“: playlist, v ktorom zdieľanie uvidíte – playlist vyhradenej snímky alebo playlist s plochou partnera na mieste zdieľania */
  A.shTry = (g) => { if (g.scope === 'blank') { const b = rsOfG(g)[0]; return b ? S.playlists[b.plId - 1] : null; } if (g.scope !== 'part') return null; const L = S.playlists.filter((p) => !p.del && A.plOk(p) && A.partAreas(p).some((a) => a.id === g.id)); return L.find((p) => p.dev && A.plPart(Object.assign({ ex: p }, p))) || L[0] || null; }; /* prednosť má playlist, v ktorého editore sa plocha partnera ukáže (A.plPart: playlist so zariadením) */
  /* účet partnera: vyhradené snímky jeho zdieľaní ako plochy (tvar ako A.partAreas, k = kľúč pre zoznamy) – Poslať na schválenie ich ponúkne rovnako */
  A.rsPartAreas = (gs) => { const out = []; S.share.g.forEach((g) => { if (g.scope !== 'blank' || !gs.includes(g.id) || g.paused || !g.wins.length || g.wins.every(winEnded)) return;
    rsOfG(g).forEach((b) => { const pl = S.playlists[b.plId - 1], ids = plPlaces(b.plId), a = (g.areas || {})[b.id], p = patOf(a);
      out.push({ k: g.id + '|' + b.id, id: g.id, rs: b.id, size: pl.size, partner: g.name, kind: g.kind, name: b.name + ' · ' + b.pl + (p ? ' · sekcia ' + zLet(p, a.zones).join(', ') : ''), rect: p ? { x: a.x, y: a.y, w: a.w, h: a.h } : { x: 0, y: 0, w: 100, h: 100 }, by: p ? 'sekcia' : 'cela', pattern: p ? { id: p.id, name: p.name } : null, zones: p ? zLet(p, a.zones) : [], zoneIds: p ? a.zones.slice() : [],
        limits: Object.assign(limOf(g), { text: limText(g) }), freq: { mode: 'rs', text: 'v poradí playlistu „' + b.pl + '“', share: 1 }, appr: !!g.appr, places: { shared: ids.length, total: ids.length, ids }, n: ids.length, where: ids.slice(0, 3).map((id) => D.PBY[id].name).join(', ') + (ids.length > 3 ? ' a ďalších ' + (ids.length - 3) : '') }); }); });
    return out; };
  /* obsah partnera na schválenie mimo limitov zdieľania: zoznam dôvodov (prázdny = v poriadku) */
  const qLim = A.qLim = (q) => { const g = S.share.g.find((x) => x.id === q.g); if (!g || g.scope === 'all') return []; /* 14R2: limity platia aj pre vyhradené snímky */ const l = limOf(g), o = []; const k = /video/.test(q.type) ? 'vid' : /text/.test(q.type) ? 'text' : 'img'; const ks = q.kinds && q.kinds.length ? q.kinds : [k]; /* 14S4 (rozh. 121): snímka partnera – druhy jej sekcií (Text = limit „text“) */ const t = /(\d+):(\d+)/.exec(q.type); const dur = t ? +t[1] * 60 + +t[2] : q.dur || 0;
    ks.filter((x) => !l.types.includes(x)).forEach((x) => o.push('typ obsahu „' + LTYPES.find((y) => y[0] === x)[1].toLowerCase() + '“ nie je povolený (povolené: ' + LTYPES.filter((y) => l.types.includes(y[0])).map((y) => y[1].toLowerCase()).join(', ') + ')')); if (dur > l.d1) o.push('trvá ' + dur + ' s, najdlhšia povolená snímka má ' + l.d1 + ' s'); if (dur && dur < l.d0) o.push('trvá ' + dur + ' s, najkratšia povolená snímka má ' + l.d0 + ' s'); if (q.snd && !l.snd) o.push('má zvuk, zdieľanie je bez zvuku'); return o; };

  /* 14Q3 (č. 261): Komu – nový partner alebo výber z adresára uložených partnerov */
  window.COMPS.ShPartner = { props: { g: Object, m: Object },
    computed: { opts() { return S.share.partners.slice().sort((a, b) => a.name.localeCompare(b.name, 'sk')); }, n() { const id = this.g.pid; return S.share.g.filter((x) => x.pid === id && x.id !== this.g.id).length + 1; } },
    methods: {
      mode(k) { this.m.pm = k; if (k === 'new') this.g.pid = ''; else this.$nextTick(() => { const e = document.getElementById('sh-pp'); e && e.focus(); }); },
      pick(id) { const g = this.g, p = S.share.partners.find((x) => x.id === id); g.pid = p ? id : ''; if (!p) return; g.kind = p.kind; if (p.kind === 'org') { g.orgName = p.name; g.contact = p.contact; } else g.people.splice(0, 1, { name: p.name, contact: p.contact }); }
    },
    template: `<div class="sh-pm"><div class="chips" role="radiogroup" aria-label="Partner"><button v-for="k in [['new','Nový partner'],['saved','Vybrať z uložených']]" :key="k[0]" type="button" class="chip" role="radio" :aria-checked="String(m.pm===k[0])" :class="{on:m.pm===k[0]}" @click="mode(k[0])">{{ k[1] }}</button></div>
      <template v-if="m.pm==='saved'"><field label="Uložený partner" id="sh-pp" hint="Výber vyplní druh, meno a e-mail."><select id="sh-pp" class="inp sel" :value="g.pid||''" @change="pick($event.target.value)"><option value="">Vyberte partnera</option><option v-for="p in opts" :key="p.id" :value="p.id">{{ p.name }} · {{ p.kind==='org'?'organizácia':'osoba' }}</option></select></field>
      <p class="note ok sh-pm-h" v-if="g.pid" role="status"><ic n="info" :s="18"></ic><span>Údaje partnera môžete upraviť v poliach nižšie. Zmena sa po uložení prejaví vo všetkých jeho zdieľaniach (<b>{{ n }}</b>).</span></p></template>
      <p class="fs-d sh-pm-h" v-else>Nový partner sa po uložení pridá medzi uložených, nabudúce ho len vyberiete.</p></div>`
  };
  /* 14Q3 (č. 271, 262): plocha partnera = sekcie rozloženia. Klik na sekciu A/B/C… prepína zdieľanie; neplatný klik sa nevykoná a vysvetlí prečo. */
  /* 14R2: ak = kľúč plochy vyhradenej snímky (jej id) a dm = plátno playlistu [w, h] – ten istý výber rozloženia a sekcie v editore playlistu (bez zariadení a displejov); pre = pred zápisom (krok späť) */
  /* 14S1 (rozh. 113): výber rozloženia = mriežka kariet vhodných rozložení (obmedzená výška, posúva sa), jedna voľba, šípky/Home/End; who = meno partnera na štítku plochy */
  window.COMPS.ShSec = { props: { g: Object, devs: Array, dev: Object, di: Number, ak: String, dm: Array, who: String }, emits: ['dev', 'di', 'pre'],
    data() { return { err: '' }; },
    computed: {
      key() { return this.ak || this.dev.id + ':' + this.di; }, area() { return this.g.areas[this.key] || this.g.area; },
      P() { S.v; return this.ak ? A.shPats(this.dims) : patsFor(this.dev, this.di); },
      pat() { return patOf(this.area) || (this.area.by === 'sekcia' ? this.P.list[0] || null : null); }, /* 14S1 (rozh. 112): nová plocha = prvé vhodné rozloženie */
      cards() { const L = this.P.list.slice(), p = patOf(this.area); if (p && !L.includes(p)) L.unshift(p); return L.map((q) => ({ p: q, bad: !this.P.list.includes(q), n: bodyZ(q).length })); }, /* uložené rozloženie, ktoré už nesedí, ostáva viditeľné s upozornením (rozh. 103 a) */
      noFit() { const [w, h] = this.dims; return 'Na ' + (this.ak ? 'plátno playlistu' : 'tento displej') + ' (' + w + ' × ' + h + ' px, ' + (w > h ? 'na šírku' : 'na výšku') + ') nesedí žiadne rozloženie s aspoň 2 sekciami. ' + (this.ak ? 'Zdieľajte celú snímku alebo pridajte vhodné rozloženie.' : 'Zvoľte Vlastnú plochu alebo pridajte vhodné rozloženie.'); },
      tag() { return A.shTag(this.who); },
      zs() { return this.pat ? this.pat.zones.map((z) => ({ z, l: z.role ? '' : zLet(this.pat, [z.id])[0], on: (this.area.zones || []).includes(z.id) })) : []; },
      dims() { return this.dm || PWDEV.dims(typOf(this.dev.typ)[4], this.di); },
      box() { const [w, h] = this.dims, mw = this.ak ? 280 : 420; let H = this.ak ? 260 : 300, W = H * w / h; if (W > mw) { W = mw; H = W * h / w; } /* 14R2: v paneli playlistu užšie */ return { width: Math.round(W) + 'px', height: Math.round(H) + 'px' }; },
      disps() { return this.ak ? [] : dispSel(this.g, this.dev); },
      others() { const p = this.pat, o = []; if (p && !this.ak) this.devs.forEach((d) => dispSel(this.g, d).forEach((i) => { if (d.id + ':' + i !== this.key && patFit(p, d, i)) o.push(d.id + ':' + i); })); return o; },
      sum() { const a = this.area, p = this.pat; if (!p || !(a.zones || []).length || !patOf(a)) return 'Zatiaľ nie je zdieľaná žiadna sekcia. Kliknite v náhľade na sekciu, ktorú dostane partner.'; return aSum(this.ak ? '' : this.dev.name, this.dims, a, [(!this.ak && nDisp(this.dev) > 1 ? 'displej ' + (this.di + 1) : ''), 'sekci' + (a.zones.length === 1 ? 'a ' : 'e ') + zLet(p, a.zones).join(', ')]); }
    },
    watch: { key() { this.err = ''; this.$nextTick(this.scr); } },
    mounted() { this.scr(); },
    methods: {
      scr() { const g = this.$el && this.$el.querySelector && this.$el.querySelector('.s1-pg'), b = g && g.querySelector('.s1-pc.on'); if (!b) return; const d = b.getBoundingClientRect().top - g.getBoundingClientRect().top; if (d < 0 || d + b.offsetHeight > g.clientHeight) g.scrollTop += d - 4; }, /* 14S1: zvolená karta je viditeľná v posúvanej mriežke */
      write(p) { this.$emit('pre'); this.g.areas[this.key] = Object.assign({}, this.area, { by: 'sekcia', pat: this.pat ? this.pat.id : 0 }, p); },
      setPat(id) { if (patOf(this.area) && this.area.pat === +id) return; this.err = ''; this.write({ pat: +id, zones: [] }); },
      /* šípky vyberú susednú kartu (radio), Home/End prvú/poslednú; fokus ide za výberom */
      gk(e) { const K = e.key, L = this.cards; if (!L.length || !['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(K)) return; e.preventDefault(); const i = Math.max(0, L.findIndex((x) => this.pat && x.p.id === this.pat.id)); const j = K === 'Home' ? 0 : K === 'End' ? L.length - 1 : Math.max(0, Math.min(L.length - 1, i + (K === 'ArrowRight' || K === 'ArrowDown' ? 1 : -1))); this.setPat(L[j].p.id); this.$nextTick(() => { const b = this.$el.querySelector('.s1-pc[data-pat="' + L[j].p.id + '"]'); if (b) { b.focus(); b.scrollIntoView({ block: 'nearest' }); } }); },
      tog(z) { const cur = this.area.zones || []; const ids = cur.includes(z.id) ? cur.filter((x) => x !== z.id) : cur.concat([z.id]); const why = secWhy(this.pat, ids); if (why) { this.err = why; return; } this.err = ''; this.write(Object.assign({ zones: ids }, zonesRect(this.pat, ids) || {})); },
      copyAll() { const n = this.others.length; this.others.forEach((k) => { this.g.areas[k] = JSON.parse(JSON.stringify(this.area)); }); A.toast('Plocha je použitá aj na ' + n + (n === 1 ? ' ďalšom displeji.' : ' ďalších displejoch.')); },
      pos(z) { return { left: z.x + '%', top: z.y + '%', width: z.w + '%', height: z.h + '%' }; }, nDisp
    },
    template: `<div class="shsec">
      <div class="chips" v-if="!ak&&devs.length>1" role="group" aria-label="Zariadenie"><button v-for="d in devs" :key="d.id" type="button" class="chip sm" :class="{on:dev.id===d.id}" :aria-pressed="String(dev.id===d.id)" @click="$emit('dev',d)">{{ d.name }}</button></div>
      <div class="chips" v-if="!ak&&nDisp(dev)>1" role="group" aria-label="Displej zariadenia"><button v-for="i in disps" :key="i" type="button" class="chip sm" :class="{on:di===i}" :aria-pressed="String(di===i)" @click="$emit('di',i)">Displej {{ i+1 }}</button></div>
      <div class="s1-sec"><div class="s1-pk"><p class="s1-pk-h" :id="key+'-pkh'"><b>1. Rozloženie</b><small class="muted" v-if="P.fit">Len rozloženia s aspoň 2 sekciami, ktoré sedia na {{ ak?'plátno playlistu':'tento displej' }} ({{ P.list.length }})</small></p>
        <div class="s1-pg" id="s1-pg" v-if="cards.length" role="radiogroup" :aria-labelledby="key+'-pkh'" @keydown="gk"><button v-for="(x,i) in cards" :key="x.p.id" type="button" role="radio" class="s1-pc" :class="{on:!!pat&&pat.id===x.p.id,bad:x.bad}" :aria-checked="String(!!pat&&pat.id===x.p.id)" :tabindex="(pat?pat.id===x.p.id:i===0)?0:-1" :data-pat="x.p.id" :title="x.p.name+(x.bad?' – nesedí na tento displej':'')" @click="setPat(x.p.id)"><pw-thumb :zones="x.p.zones" :w="dims[0]" :h="dims[1]"></pw-thumb><b>{{ x.p.name }}</b><small class="muted">{{ x.n }} {{ x.n<5?'sekcie':'sekcií' }}</small><em class="s1-bad" v-if="x.bad"><ic n="alert" :s="12"></ic>nesedí na displej</em></button></div>
        <p class="note warn sz-note s1-nofit" id="s1-nofit" v-else role="status"><ic n="alert" :s="16"></ic><span>{{ noFit }}<template v-if="A.can('pattern')"> <a class="linkbtn" id="s1-pats" :href="A.href('obsah')" @click="A.nav($event,()=>{S.ctx.lib={seg:'vzory'};A.go('obsah')})">Rozloženia ›</a></template></span></p></div>
      <div class="s1-pv" v-if="pat"><p class="s1-pk-h"><b>2. Sekcia pre partnera</b></p><div class="shsec-scr" :style="box" role="group" :aria-label="'Sekcie rozloženia '+pat.name"><template v-for="x in zs" :key="x.z.id"><span v-if="x.z.role" class="shz fix" :style="pos(x.z)">{{ x.z.role==='hl'?'Hlavička':'Pätička' }}</span><button v-else type="button" class="shz" :class="{on:x.on,'s1-pa':x.on}" :style="pos(x.z)" :data-z="x.l" :aria-pressed="String(x.on)" :aria-label="'Sekcia '+x.l+', '+(x.on?'zdieľaná s partnerom':'váš obsah')" @click="tog(x.z)"><em class="s1-tag" v-if="x.on" aria-hidden="true">{{ tag }}</em><b>{{ x.l }}</b><small><ic v-if="x.on" n="users" :s="12"></ic>{{ x.on?'Partner':'Váš obsah' }}</small></button></template></div>
        <ul class="s1-leg" aria-hidden="true"><li><i class="s1-pa"></i>zdieľané s partnerom</li><li><i class="s1-my"></i>váš obsah</li></ul></div></div>
      <p class="err shsec-err" v-if="err" role="alert"><ic n="alert" :s="14"></ic>{{ err }}</p>
      <p class="sm muted shsec-sum" role="status">{{ sum }}</p>
      <field label="Názov plochy" id="sec-n"><input id="sec-n" class="inp" :value="area.name" maxlength="40" @input="write({name:$event.target.value})"></field>
      <p v-if="others.length"><button type="button" class="btn btn-sm btn-white shsec-all" :disabled="!(area.zones||[]).length" @click="copyAll">Použiť aj na ostatné displeje ({{ others.length }})</button></p>
      <p class="sm hintbox"><ic n="info" :s="14"></ic><span>Kliknutím na sekciu ju prenecháte partnerovi, ďalším kliknutím si ju vezmete späť. Hlavička hore a pätička dole sú vždy vaše. Rozloženia upravíte v časti <a class="linkbtn" :href="A.href('obsah')" @click="A.nav($event,()=>{S.ctx.lib={seg:'vzory'};A.go('obsah')})">Obsah › Rozloženia</a></span></p></div>`
  };
  /* 14Q3 (č. 263): limity obsahu partnera */
  window.COMPS.ShLim = { props: { g: Object },
    computed: { L() { return this.g.lim; }, NUMS: () => [['n', 'Najviac snímok', 1, 20, 1, ''], ['d0', 'Najkratšia snímka', 5, 60, 5, ' s'], ['d1', 'Najdlhšia snímka', 5, 120, 5, ' s']], LTYPES: () => LTYPES },
    methods: {
      /* najdlhšia ≥ najkratšia: zvýšenie najkratšej posunie najdlhšiu, najdlhšia sa nedá znížiť pod najkratšiu */
      lo(n) { return n[0] === 'd1' ? Math.max(n[2], this.L.d0) : n[2]; },
      step(n, s) { const L = this.L; const v = Math.max(this.lo(n), Math.min(n[3], L[n[0]] + s * n[4])); L[n[0]] = v; if (n[0] === 'd0' && L.d1 < v) L.d1 = v; },
      togT(k) { const t = this.L.types, i = t.indexOf(k); if (i < 0) t.push(k); else if (t.length > 1) t.splice(i, 1); }
    },
    template: `<div class="q3b shlim"><h3 class="q3-t">Limity obsahu partnera</h3><p class="fs-d">Čo najviac smie partner do plochy nahrať. Obsah mimo limitov uvidíte označený v časti Na schválenie.</p>
      <div class="lim-g"><div class="lim-n" v-for="n in NUMS" :key="n[0]" role="group" :aria-label="n[1]"><span class="lim-l">{{ n[1] }}</span><div class="q3stp"><button type="button" class="icon-btn sq sm" :aria-label="n[1]+' – menej'" :title="n[1]+' – menej'" :disabled="L[n[0]]<=lo(n)" @click="step(n,-1)"><ic n="minus" :s="16"></ic></button><output :id="'lim-'+n[0]" aria-live="polite">{{ L[n[0]] }}{{ n[5] }}</output><button type="button" class="icon-btn sq sm" :aria-label="n[1]+' – viac'" :title="n[1]+' – viac'" :disabled="L[n[0]]>=n[3]" @click="step(n,1)"><ic n="plus" :s="16"></ic></button></div></div></div>
      <div class="chips lim-t" role="group" aria-label="Typy obsahu"><span class="lim-l">Typy obsahu</span><button v-for="t in LTYPES" :key="t[0]" type="button" class="chip sm" :class="{on:L.types.includes(t[0])}" :aria-pressed="String(L.types.includes(t[0]))" :aria-disabled="L.types.length===1&&L.types[0]===t[0]?'true':null" :title="L.types.length===1&&L.types[0]===t[0]?'Aspoň jeden typ obsahu musí ostať povolený':null" @click="togT(t[0])">{{ t[1] }}</button></div>
      <p class="sm muted lim-last" v-if="L.types.length===1" role="status">Aspoň jeden typ obsahu musí ostať povolený.</p>
      <label class="switch lim-s"><input type="checkbox" v-model="L.snd" role="switch" aria-label="Zvuk v obsahu partnera"><i></i><span><b>{{ L.snd?'Zvuk povolený':'Bez zvuku' }}</b><small>{{ L.snd?'Videá partnera hrajú so zvukom.':'Videá partnera sa prehrajú bez zvuku.' }}</small></span></label></div>`
  };
  /* 14Q3 (č. 264): ako často sa obsah partnera v ploche zobrazuje */
  window.COMPS.ShFreq = { props: { g: Object },
    computed: { F() { return this.g.freq; }, FQM: () => FQM, PRE: () => [[60, 15, 'každú hodinu na 15 min'], [30, 10, 'každých 30 min na 10 min'], [15, 5, 'každých 15 min na 5 min'], [120, 30, 'každé 2 hodiny na 30 min']],
      err() { return fqErr(this.g); }, stat() { return 'Obsah partnera: ' + fqText(this.g) + (this.F.mode === 'always' ? '.' : ', najviac ' + pcs(Math.round(fqShare(this.g) * 1000) / 10) + ' % povoleného času. Vo zvyšku hrá v ploche váš predvolený obsah.'); } },
    template: `<div class="q3b shfq"><h3 class="q3-t">Ako často sa obsah partnera zobrazuje</h3>
      <div class="when-cards" role="radiogroup" aria-label="Ako často"><button v-for="o in FQM" :key="o[0]" type="button" class="wcard" role="radio" :aria-checked="String(F.mode===o[0])" :class="{on:F.mode===o[0]}" :data-fq="o[0]" @click="F.mode=o[0]"><b>{{ o[1] }}</b><span>{{ o[2] }}</span></button></div>
      <div class="fq-ctl" v-if="F.mode!=='always'"><field label="Každých (minút)" id="fq-e" :err="/Interval/.test(err)?err:''"><input id="fq-e" class="inp sm" type="number" min="5" max="1440" step="5" inputmode="numeric" v-model.number="F.every"></field>
        <field v-if="F.mode==='win'" label="Na (minút)" id="fq-l" :err="/Okno/.test(err)?err:''"><input id="fq-l" class="inp sm" type="number" min="1" max="1440" step="1" inputmode="numeric" v-model.number="F.len"></field>
        <field v-if="F.mode==='win'" label="Začiatok okna" id="fq-a"><select id="fq-a" class="inp sel sm" v-model="F.at"><option value="start">Na začiatku intervalu</option><option value="end">Na konci intervalu</option></select></field>
        <field v-if="F.mode==='loop'" label="Koľkokrát za sebou" id="fq-n"><select id="fq-n" class="inp sel sm" v-model.number="F.n"><option :value="1">1×</option><option :value="2">2×</option><option :value="3">3×</option></select></field></div>
      <div class="chips" v-if="F.mode==='win'" role="group" aria-label="Rýchle voľby okna"><button v-for="p in PRE" :key="p[2]" type="button" class="chip sm" :class="{on:F.every===p[0]&&F.len===p[1]}" :aria-pressed="String(F.every===p[0]&&F.len===p[1])" @click="F.every=p[0];F.len=p[1]">{{ p[2] }}</button></div>
      <p class="sm muted fq-stat" role="status" v-if="!err">{{ stat }}</p></div>`
  };
  /* 14Q3 (č. 265): Ukážka dňa – časová os 0–24 h podľa časov zdieľania a režimu frekvencie; stav nie je len farbou (vzor výplne, legenda, textový súhrn) */
  window.COMPS.ShDay = { props: { g: Object }, data() { return { wd: 1 }; },
    computed: { DORD: () => DORD, DN: () => DN, DNL: () => DNL, ranges() { return dayRanges(this.g, this.wd); }, segs() { return daySegs(this.g, this.wd); }, sum() { return daySum(this.g, this.wd); }, part() { return fqShare(this.g) < 1; }, odd() { return this.g.wins.some((w) => w.rep === 'once' || w.rep === 'month'); } },
    methods: { pos(r) { return { left: r[0] / 14.4 + '%', width: Math.max((r[1] - r[0]) / 14.4, .15) + '%' }; } },
    template: `<div class="q3b shday"><h3 class="q3-t">Ukážka dňa</h3>
      <div class="chips" role="radiogroup" aria-label="Deň ukážky"><button v-for="d in DORD" :key="d" type="button" class="chip sm" role="radio" :aria-checked="String(wd===d)" :aria-label="DNL[d]" :class="{on:wd===d}" @click="wd=d">{{ DN[d] }}</button></div>
      <div class="q3tl" role="img" :aria-label="sum"><div class="q3tl-bar"><i v-for="(r,i) in ranges" :key="'r'+i" class="q3tl-ok" :style="pos(r)" :title="'Povolený čas'"></i><i v-for="(r,i) in segs" :key="'s'+i" class="q3tl-p" :style="pos(r)"></i></div><div class="q3tl-ticks" aria-hidden="true"><span v-for="h in [0,3,6,9,12,15,18,21,24]" :key="h" :style="{left:h/24*100+'%'}">{{ h }}:00</span></div></div>
      <ul class="q3tl-leg"><li><i class="q3tl-p"></i>obsah partnera</li><li v-if="part"><i class="q3tl-ok"></i>váš predvolený obsah (povolený čas)</li><li><i class="q3tl-off"></i>mimo povoleného času</li></ul>
      <p class="q3tl-sum" role="status"><b>{{ sum }}</b></p>
      <p class="sm muted" v-if="odd">Jednorazový a mesačný čas je v ukážke zaradený do dňa v týždni, na ktorý pripadá jeho prvý dátum.</p></div>`
  };
  const paMini = (g) => { const m = new Map(); tgtDevs(g).forEach((d) => dispSel(g, d).forEach((i) => { const a = aOf(g, d, i), [w, h] = PWDEV.dims(typOf(d.typ)[4], i), k = aSig(a) + '|' + w + 'x' + h; if (!m.has(k) && (a.by !== 'sekcia' || (a.zones || []).length)) m.set(k, { a, r: w + ' / ' + h }); })); return [...m.values()].slice(0, 3); };
  const NEWA = () => ({ x: 67, y: 0, w: 33, h: 100, name: 'Plocha partnera', by: 'sekcia', pat: 0, zones: [] });
  A.shStart = (id) => {
    const ex = id && id !== 'new' ? S.share.g.find((g) => g.id === id) : null;
    const g = ex ? JSON.parse(JSON.stringify(ex)) : { id: 'g' + Date.now(), kind: 'org', name: '', contact: '', people: [], pid: '', devs: [], disp: {}, areas: {}, types: [], scope: 'part', area: NEWA(), /* 14S1 (rozh. 112): nová plocha = sekcia rozloženia */ blank: { mode: 'all', ids: [] }, perms: { up: true }, wins: [defWin()], appr: true, paused: false };
    if (!g.areas) g.areas = {}; if (g.scope === 'blank') g.perms = { up: true }; g.lim = limOf(g); g.lim.types = g.lim.types.slice(); g.freq = fqOf(g); /* 14Q3: predvolené limity a frekvencia sú v koncepte ešte pred snímkou base (čisté otvorenie nie je zmena) */
    g.orgName = g.kind === 'org' ? g.name : ''; if (!g.people.length) g.people = [{ name: ex && g.kind === 'person' ? g.name : '', contact: ex && g.kind === 'person' ? g.contact : '' }];
    S.shw = { id: id || 'new', isNew: !ex, pm: ex && g.pid ? 'saved' : 'new', g, touched: false, done: null, busy: false, ex, base: JSON.stringify(g) };
  };
  /* náhľad obsahu partnera: obrázok / video v mierke displeja (ukážkový obsah), s typom a trvaním */
  window.COMPS.QPrev = { props: { q: Object, big: Boolean },
    computed: { vid() { return /video/.test(this.q.type); }, dur() { return (/(\d+:\d+)/.exec(this.q.type) || [])[1] || ''; }, ratio() { const m = /(\d+) × (\d+)/.exec(this.q.type); return m ? m[1] + ' / ' + m[2] : '9 / 16'; } },
    template: '<figure class="qp" :class="{big}" role="img" :aria-label="(vid?\'Video \':\'Obrázok \')+q.title+\', \'+q.type"><div class="qp-d" :style="{aspectRatio:vid?\'9 / 16\':ratio}"><div class="qp-in" :style="{background:q.bg}"><span class="qp-top">Info Designer</span><b>{{ q.txt }}</b><span class="qp-bot"></span></div><span class="qp-play" v-if="vid"><ic n="play" :s="big?44:26"></ic></span><span class="qp-dur" v-if="vid">{{ dur }}</span></div><figcaption><ic :n="vid?\'play\':\'image\'" :s="13"></ic>{{ q.type }}</figcaption></figure>' };
  /* 14O1 (rozh. 67): join = displeje spojeného plátna (jeden blok s rámom cez ne), bad = výber sa nedá spojiť (vybrané displeje v tóne varovania) */
  window.COMPS.ShDisp = { props: { c: Object, sel: Array, join: { type: Array, default: null }, bad: Boolean }, emits: ['tog'], computed: { L() { return layoutOf(this.c); },
      jb() { const j = this.join, r = this.L.r; if (!j || j.length < 2 || !r.length) return null; const q = j.map((i) => r[i]).filter(Boolean); if (!q.length) return null; const x = Math.min(...q.map((a) => a[0])), y = Math.min(...q.map((a) => a[1])); return { x: x - 0.9, y: y - 0.9, w: Math.max(...q.map((a) => a[0] + a[2])) - x + 1.8, h: Math.max(...q.map((a) => a[1] + a[3])) - y + 1.8 }; } },
    /* náhľad displejov je len vizuálny (klik myšou funguje), prístupné ovládanie sú očíslované tlačidlá s terčom ≥ 32 px */
    template: '<div class="shd-w" :class="{\'shd-bad\':bad,\'shd-join\':!!jb}"><svg class="shd" viewBox="0 0 64 44" width="150" height="103" aria-hidden="true"><rect v-for="(q,i) in L.r" :key="i" :x="q[0]" :y="q[1]" :width="q[2]" :height="q[3]" class="shd-r" :class="{on:sel.includes(i)}" @click="$emit(\'tog\',i)"/><rect v-if="jb" class="shd-jb" :x="jb.x" :y="jb.y" :width="jb.w" :height="jb.h" rx="1" pointer-events="none"/><text v-for="(q,i) in L.r" :key="\'t\'+i" :x="q[0]+q[2]/2" :y="q[1]+q[3]/2+2.2" class="shd-t" :class="{on:sel.includes(i)}" text-anchor="middle" :font-size="L.r.length>8?4:7" pointer-events="none">{{ i+1 }}</text></svg><div class="shd-n" role="group" aria-label="Displeje zariadenia"><button v-for="(q,i) in L.r" :key="i" type="button" class="chip" :class="{on:sel.includes(i)}" :aria-pressed="String(sel.includes(i))" :aria-label="\'Displej \'+(i+1)" @click="$emit(\'tog\',i)">{{ i+1 }}</button></div></div>' };

  VIEWS['v-shwiz'] = {
    props: ['arg'],
    data() { return { q: '', pv: '', draw: false, axo: false, pvI: 0, HND: ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'] }; },
    created() { if (!S.shw || S.shw.id !== (this.arg || 'new')) A.shStart(this.arg || 'new'); },
    computed: {
      m() { return S.shw; }, g() { return S.shw && S.shw.g; },
      tds() { return tgtDevs(this.g); },
      curArea() { return this.areaOf(this.pvI); },
      curBy() { return this.curArea.by === 'sekcia' ? 'sekcia' : 'volna'; },
      vSum() { return aSum(this.pvDev.name, PWDEV.dims(typOf(this.pvDev.typ)[4], this.pvI), this.curArea); }, /* 14S1: rovnaký súhrn ako sekcia rozloženia */
      gDef() { return this.g.def ? (this.g.def.type ? this.g.def : null) : this.curBy === 'sekcia' ? null : D.mkSection('weather'); }, /* 14S1 (rozh. 114): predvolené zobrazenie zdieľania (A.partDef) */
      pvL() { const c = typOf(this.pvDev.typ)[4]; const r = layoutOf(c).r; if (!r.length) return null; const x0 = Math.min(...r.map((q) => q[0])), y0 = Math.min(...r.map((q) => q[1])), x1 = Math.max(...r.map((q) => q[0] + q[2])), y1 = Math.max(...r.map((q) => q[1] + q[3])); const bw = x1 - x0, bh = y1 - y0; const w = Math.round(Math.min(420, 220 * bw / bh)); return { w, h: Math.round(w * bh / bw), r: r.map((q) => ({ l: (q[0] - x0) / bw * 100, t: (q[1] - y0) / bh * 100, w: q[2] / bw * 100, h: q[3] / bh * 100 })) }; },
      pvDev() { const t = this.tds; return t.find((d) => d.id === this.pv) || t[0] || S.devs[0]; },
      devList() { const q = this.q.trim().toLowerCase(); return S.devs.filter((d) => !q || (d.name + ' ' + typOf(d.typ)[1] + ' ' + d.ip).toLowerCase().includes(q)); },
      rsList() { S.v; return A.rsAll(); },
      places() { S.v; return A.shPlaces(this.g); },
      blankGroups() { const o = []; this.rsList.forEach((b) => { let x = o.find((y) => y.pl === b.pl); if (!x) o.push(x = { pl: b.pl, items: [] }); x.items.push(b); }); return o; },
      perms() { return PERM_OF(this.g.scope); },
      who() { const g = this.g; if (g.kind === 'org') return g.orgName.trim(); const n = g.people.map((p) => p.name.trim()).filter(Boolean); return n.length > 2 ? n.slice(0, 2).join(', ') + ' +' + (n.length - 2) : n.join(', '); },
      errs() {
        const g = this.g; const e = [[], [], [], [], []];
        if (g.kind === 'org') { if (!g.orgName.trim()) e[0].push('Zadajte názov organizácie.'); if (!mailOk(g.contact)) e[0].push('E-mail zadajte v tvare meno@domena.sk.'); }
        else { if (g.people.some((p) => !p.name.trim())) e[0].push('Každá osoba musí mať meno a priezvisko.'); if (g.people.some((p) => !mailOk(p.contact))) e[0].push('E-mail zadajte v tvare meno@domena.sk.'); }
        if (!g.devs.length && g.scope !== 'blank') e[1].push('Vyberte aspoň jedno zariadenie.'); /* 14R2: pri vyhradených snímkach určujú miesta playlisty (zariadenia sú voliteľné) */
        if (g.scope === 'blank' && g.blank.mode === 'sel' && !g.blank.ids.length) e[2].push('Vyberte aspoň jednu ' + D.RS.a + '.');
        if (!this.perms.some((p) => g.perms[p[0]])) e[2].push('Povoľte aspoň jednu činnosť.');
        /* 14Q3 (č. 262): plocha zo sekcií rozloženia bez vybranej sekcie sa nedá uložiť */
        if (g.scope === 'part') { const bad = [], nf = []; this.tds.forEach((d) => dispSel(g, d).forEach((i) => { const a = aOf(g, d, i); if (a.by === 'sekcia' && (!patOf(a) || !(a.zones || []).length)) (patsFor(d, i).list.length || patOf(a) ? bad : nf).push(d.name + (nDisp(d) > 1 ? ', displej ' + (i + 1) : '')); }));
          if (nf.length) e[2].push('Na displej ' + nf[0] + (nf.length > 1 ? ' a ďalšie ' + (nf.length - 1) : '') + ' nesedí žiadne rozloženie – zvoľte Vlastnú plochu.'); /* 14S1 (rozh. 112) */
          if (bad.length) e[2].push('Vyberte sekciu rozloženia pre partnera (' + bad[0] + (bad.length > 1 ? ' a ďalšie ' + (bad.length - 1) : '') + ').'); if (fqErr(g)) e[3].push(fqErr(g)); }
        g.wins.forEach((w, i) => this.winErr(w).forEach((x) => e[3].push((g.wins.length > 1 ? i + 1 + '. čas: ' : '') + x)));
        if (!g.wins.length) e[3].push('Pridajte aspoň jeden čas, inak sa zdieľanie nikdy nezobrazí.');
        return e;
      },
      pvId() { return this.g ? this.pvDev.id : ''; },
      ok() { return !this.errs.some((x) => x.length); },
      why() { return this.errs.flat()[0] || ''; }
    },
    watch: { pvId() { if (this.g) this.pvI = dispSel(this.g, this.pvDev)[0] || 0; } },
    methods: {
      setKind(k) { this.g.kind = k; },
      setDef(t) { this.g.def = t ? D.mkSection(t) : { type: '' }; }, /* 14S1: '' = Prázdna plocha */
      addPerson() { this.g.people.push({ name: '', contact: '' }); this.$nextTick(() => { const e = document.querySelectorAll('.sh-pn input.pn'); e.length && e[e.length - 1].focus(); }); },
      delPerson(i) { this.g.people.splice(i, 1); },
      has(id) { return this.g.devs.includes(id); },
      togDev(d) { const g = this.g; const i = g.devs.indexOf(d.id); if (i < 0) g.devs.push(d.id); else { g.devs.splice(i, 1); delete g.disp[d.id]; } },
      dispSel(d) { return dispSel(this.g, d); },
      togDisp(d, i) { const g = this.g; const cur = dispSel(g, d).slice(); const k = cur.indexOf(i); if (k >= 0) { if (cur.length === 1) return; cur.splice(k, 1); } else cur.push(i); cur.sort((a, b) => a - b); if (cur.length === nDisp(d)) delete g.disp[d.id]; else g.disp[d.id] = cur; },
      allDisp(d) { delete this.g.disp[d.id]; },
      nDisp, dispL(n) { return n + (n === 1 ? ' displej' : n < 5 ? ' displeje' : ' displejov'); },
      setScope(k) { const g = this.g; g.scope = k; if (k === 'part' && g.area.w === 100 && g.area.h === 100) g.area = Object.assign(NEWA(), { name: g.area.name === 'Celá plocha' ? 'Plocha partnera' : g.area.name }); /* 14S1: nová plocha = sekcia rozloženia */ if (k !== 'all') { delete g.perms.ctl; delete g.perms.qm; } if (k === 'blank') { Object.keys(g.perms).forEach((x) => { if (x !== 'up') delete g.perms[x]; }); g.perms.up = true; } if (!PERM_OF(k).some((p) => g.perms[p[0]])) g.perms.up = true; },
      tblank(id) { const a = this.g.blank.ids; const i = a.indexOf(id); i < 0 ? a.push(id) : a.splice(i, 1); },
      areaOf(i) { const g = this.g; return g.areas[this.pvDev.id + ':' + i] || g.area; },
      blocked(i) { return !dispSel(this.g, this.pvDev).includes(i); },
      pickDev(d) { this.pv = d.id; this.pvI = dispSel(this.g, d)[0] || 0; },
      /* minimum plochy: 5 % a zároveň aspoň 20 px v náhľade (na malom displeji by 5 % bolo neviditeľné) */
      minP() { const L = this.pvL, i = this.pvI; let w, h; if (L) { const q = L.r[i] || L.r[0]; w = L.w * q.w / 100; h = L.h * q.h / 100; } else { const b = this.scrBox(); w = parseFloat(b.width); h = parseFloat(b.height); } return [Math.min(40, Math.max(5, Math.ceil(2000 / Math.max(1, w)))), Math.min(40, Math.max(5, Math.ceil(2000 / Math.max(1, h))))]; },
      setA(p) { const g = this.g; const [mw, mh] = this.minP(); const n = Object.assign({}, this.curArea, p); n.w = Math.max(mw, Math.min(100, Math.round(n.w))); n.h = Math.max(mh, Math.min(100, Math.round(n.h))); n.x = Math.max(0, Math.min(100 - n.w, Math.round(n.x))); n.y = Math.max(0, Math.min(100 - n.h, Math.round(n.y))); if (p.name === undefined) n.name = 'Vlastná plocha'; g.areas[this.pvDev.id + ':' + this.pvI] = n; },
      preset(p) { this.setA({ x: p[1], y: p[2], w: p[3], h: p[4], name: p[0] }); },
      /* 14Q3 (rozh. 90): spôsob určenia plochy pre práve upravovaný displej; obdĺžnik v % ostáva pri oboch */
      setBy(k) { const a = this.curArea, key = this.pvDev.id + ':' + this.pvI; if (k === 'sekcia') this.g.areas[key] = Object.assign({}, a, { by: 'sekcia', pat: a.pat || (patsFor(this.pvDev, this.pvI).list[0] || {}).id || 0, zones: a.zones || [] }); else this.g.areas[key] = { x: Math.round(a.x), y: Math.round(a.y), w: Math.round(a.w), h: Math.round(a.h), name: a.name, by: 'volna' }; },
      dragStart(e, mode, di) { const g = this.g; if (g.scope !== 'part') return; if (e.button) return; if (di !== undefined) { if (this.blocked(di)) return; if (this.pvI !== di) { /* prvý stisk na inom displeji ho len vyberie, plochy sa nemenia */ this.pvI = di; e.preventDefault(); e.stopPropagation(); return; } } const el = (e.currentTarget && e.currentTarget.closest && (e.currentTarget.closest('.scr-d') || e.currentTarget.closest('.scr'))) || this.$refs.scr; if (!el) return; e.preventDefault(); e.stopPropagation(); const R = el.getBoundingClientRect(); const a0 = Object.assign({}, this.curArea); const sx = e.clientX, sy = e.clientY; const px = (sx - R.left) / R.width * 100, py = (sy - R.top) / R.height * 100; const m0 = this.draw && mode === 'move' ? 'draw' : mode; const [MW, MH] = this.minP(); const cl = (v) => Math.max(0, Math.min(100, v)); let moved = false;
        /* hrana: pohyblivá strana sa ťahá, protiľahlá je pevná; pri prechode cez ňu sa plocha prevráti (normalizácia); šírka nikdy pod minimom */
        const edge = (f, m, MIN) => { let lo = Math.min(f, m), hi = Math.max(f, m); if (hi - lo < MIN) { if (m >= f) { hi = Math.min(100, f + MIN); lo = hi - MIN; } else { lo = Math.max(0, f - MIN); hi = lo + MIN; } } return [lo, hi - lo]; };
        const mv = (ev) => { const dx = (ev.clientX - sx) / R.width * 100, dy = (ev.clientY - sy) / R.height * 100;
          if (m0 === 'draw') { if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 4) return; moved = true; const qx = cl(px + dx), qy = cl(py + dy); const [x, w] = edge(px, qx, MW), [y, h] = edge(py, qy, MH); this.setA({ x, y, w, h }); return; }
          if (m0 === 'move') { this.setA({ x: a0.x + dx, y: a0.y + dy }); return; }
          const k = m0.slice(3), p = {}; const l = a0.x, r = a0.x + a0.w, t = a0.y, b = a0.y + a0.h;
          if (k.includes('w') || k.includes('e')) { const [x, w] = edge(k.includes('w') ? r : l, cl((k.includes('w') ? l : r) + dx), MW); p.x = x; p.w = w; }
          if (k.includes('n') || k.includes('s')) { const [y, h] = edge(k.includes('n') ? b : t, cl((k.includes('n') ? t : b) + dy), MH); p.y = y; p.h = h; }
          this.setA(p); };
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); this.draw = false; }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); },
      stylePos(a) { return { left: a.x + '%', top: a.y + '%', width: a.w + '%', height: a.h + '%' }; },
      scrBox() { const t = typOf(this.pvDev.typ)[3].split(' × ').map(Number); const r = t[0] / t[1]; let w = 380, h = w / r; if (h > 430) { h = 430; w = h * r; } return { width: Math.round(w) + 'px', height: Math.round(h) + 'px' }; },
      addWin() { this.g.wins.push(defWin()); },
      winErr(w) { const e = []; if (!parseD(w.d1)) e.push(A.dateWhy(w.d1, 'DD.MM.RRRR')); else if (w.rep !== 'once' && !parseD(w.d2)) e.push(A.dateWhy(w.d2, 'DD.MM.RRRR').replace('Zadajte dátum v', 'Zadajte dátum konca v')); else if (w.rep !== 'once' && parseD(w.d2) < parseD(w.d1)) e.push('Koniec musí byť po začiatku.'); if (!timeOk(w.t1) || !timeOk(w.t2)) e.push('Čas zadajte v tvare HH:mm.'); else if (w.t2 <= w.t1) e.push('Čas „do“ musí byť neskôr ako „od“.'); if (w.rep === 'week' && !(w.days || []).length) e.push('Vyberte aspoň jeden deň v týždni.'); return e; },
      /* chyby okna Kedy po poliach (dátum od, dátum do, čas od, čas do, dni); winErr z nich skladá zoznam pre výsledok a dôvod pri tlačidle */
      winFe(w) { const f = { d1: '', d2: '', t1: '', t2: '', days: '' }; if (!parseD(w.d1)) f.d1 = A.dateWhy(w.d1, 'DD.MM.RRRR'); else if (w.rep !== 'once' && !parseD(w.d2)) f.d2 = A.dateWhy(w.d2, 'DD.MM.RRRR').replace('Zadajte dátum v', 'Zadajte dátum konca v'); else if (w.rep !== 'once' && parseD(w.d2) < parseD(w.d1)) f.d2 = 'Koniec musí byť po začiatku.'; if (!timeOk(w.t1)) f.t1 = 'Čas zadajte v tvare HH:mm.'; if (!timeOk(w.t2)) f.t2 = 'Čas zadajte v tvare HH:mm.'; else if (timeOk(w.t1) && w.t2 <= w.t1) f.t2 = 'Čas „do“ musí byť neskôr ako „od“.'; if (w.rep === 'week' && !(w.days || []).length) f.days = 'Vyberte aspoň jeden deň v týždni.'; return f; },
      togDay(w, d) { const i = w.days.indexOf(d); i < 0 ? w.days.push(d) : w.days.splice(i, 1); },
      setRep(w, r) { w.rep = r; if (r === 'week' && !w.days.length) w.days = [1]; },
      /* 14f2 (B F4): neaktívne Vytvoriť zdieľanie ohlási dôvod a presunie fokus na prvé chybné pole */
      tryGo(e) { if (!this.ok) this.m.touched = true; A.act(e, this.ok, this.why, () => this.save(), ['.field.bad input', '#sh-n', '.wz-body input']); },
      async save() {
        if (!this.ok || this.m.busy) return; const m = this.m, g = JSON.parse(JSON.stringify(this.g)); m.err = false; m.busy = true; await new Promise((r) => setTimeout(r, 400)); m.busy = false;
        if (!A.save()) { m.err = true; return; } /* 14f2 (B F12): simulované zlyhanie, zdieľanie ostáva vo formulári */
        g.people = g.people.map((p) => ({ name: p.name.trim(), contact: p.contact.trim() })).filter((p) => g.kind === 'person' && p.name);
        g.name = g.kind === 'org' ? g.orgName.trim() : g.people.map((p) => p.name).join(', '); if (g.kind === 'person') g.contact = (g.people.find((p) => p.contact) || {}).contact || ''; else g.contact = g.contact.trim();
        delete g.orgName; g.types = []; Object.keys(g.areas || {}).forEach((k) => { if (k.includes(':') && !g.devs.includes(k.split(':')[0])) delete g.areas[k]; }); /* 14R2: plocha vyhradenej snímky (kľúč = jej id) ostáva */ Object.keys(g.disp).forEach((k) => { if (!g.devs.includes(k)) delete g.disp[k]; });
        /* 14Q3 (č. 261): nový partner sa pridá medzi uložených (rovnaké meno a druh sa nezdvojí); úprava uloženého sa prejaví vo všetkých jeho zdieľaniach, Vrátiť vráti aj tie */
        const pb = JSON.stringify(S.share.partners), ob = []; const p0 = g.people[0] || {}; const pd = g.kind === 'org' ? { kind: 'org', name: g.name, contact: g.contact } : { kind: 'person', name: p0.name || '', contact: p0.contact || '' };
        let pr = S.share.partners.find((p) => p.id === g.pid) || S.share.partners.find((p) => !g.pid && p.kind === pd.kind && A.nrm(p.name) === A.nrm(pd.name));
        if (pr) { g.pid = pr.id; Object.assign(pr, pd); S.share.g.forEach((o) => { if (o.pid !== pr.id || o === m.ex) return; ob.push([o, JSON.stringify(o)]); o.kind = pd.kind; if (pd.kind === 'org') { o.name = pd.name; o.contact = pd.contact; o.people = []; } else { o.people = [{ name: pd.name, contact: pd.contact }].concat((o.people || []).slice(1)); o.name = o.people.map((p) => p.name).join(', '); o.contact = (o.people.find((p) => p.contact) || {}).contact || ''; } }); }
        else { g.pid = 'p' + Date.now(); S.share.partners.push(Object.assign({ id: g.pid }, pd)); }
        const pUndo = () => { S.share.partners.splice(0, S.share.partners.length, ...JSON.parse(pb)); ob.forEach(([o, j]) => { Object.keys(o).forEach((k) => delete o[k]); Object.assign(o, JSON.parse(j)); }); S.v++; };
        const old = m.ex; if (old) { const bak = JSON.parse(JSON.stringify(old)); Object.keys(old).forEach((k) => delete old[k]); Object.assign(old, g); m.done = { g: old, isNew: false }; A.toast('Zdieľanie „' + g.name + '“ je uložené.', { undo: () => { Object.keys(old).forEach((k) => delete old[k]); Object.assign(old, bak); pUndo(); } }); }
        else { S.share.g.push(g); m.done = { g, isNew: true }; A.toast('Zdieľanie „' + g.name + '“ je vytvorené.', { undo: () => { const i = S.share.g.indexOf(g); if (i >= 0) S.share.g.splice(i, 1); pUndo(); } }); }
        S.v++;
      },
      back() { S.ctx.perm = 'zdielania'; S.shw = null; A.go('nastavenia-zdielanie'); },
      again() { A.shStart('new'); A.go('zdielanie-new', true); },
      typOf, dtypL, wsum, tgtDevs, mailOk, scopeText, permText, dispText, initials, areaLines, limText, fqText, aBy, rsText, SCOPES() { return SCOPES; }, PRE() { return PRE; }
    },
    template: `
<div class="wz wz1 shw" v-if="m&&g">
  <template v-if="!m.done">
  <section class="wz-body">
    <div class="msg-cols"><div class="msg-form" @focusout="m&&(m.touched=true)">
    <!-- 1 KOMU -->
    <section class="fsec" aria-labelledby="sh-h-komu"><div class="fs-h"><h2 class="fs-t" id="sh-h-komu">Komu</h2><p class="fs-d">Pre koho je zdieľanie určené?</p></div>
      <sh-partner :g="g" :m="m"></sh-partner>
      <div class="when-cards" role="radiogroup" aria-label="Druh príjemcu"><button v-for="k in [['org','Organizácia','Obec, firma alebo inštitúcia mimo vašej organizácie. Zdieľanie platí pre všetkých jej aktuálnych členov.'],['person','Osoba alebo viac osôb','Jednotlivci mimo vašej organizácie, ktorí dostanú rovnaký prístup.']]" :key="k[0]" class="wcard" role="radio" :aria-checked="g.kind===k[0]" :class="{on:g.kind===k[0]}" @click="setKind(k[0])"><b>{{ k[1] }}</b><span>{{ k[2] }}</span></button></div>
      <div class="grid2 mt" v-if="g.kind==='org'"><field label="Názov organizácie" id="sh-n" req :err="m.touched&&!g.orgName.trim()?'Zadajte názov organizácie.':''"><input id="sh-n" class="inp req" v-model="g.orgName" data-autofocus></field><field label="Kontakt (e-mail)" id="sh-c" opt :err="!mailOk(g.contact)?'E-mail zadajte v tvare meno@domena.sk.':''"><input id="sh-c" class="inp" v-model="g.contact" type="email" inputmode="email" autocomplete="off" spellcheck="false"></field></div>
      <div v-else class="mt"><h3 class="h3">Osoby <span class="muted sm">({{ g.people.length }})</span></h3>
        <div class="sh-pn" v-for="(p,i) in g.people" :key="i"><b class="wn">{{ i+1 }}</b><field :label="'Meno a priezvisko'" :id="'sh-pn'+i" req :err="m.touched&&!p.name.trim()?'Zadajte meno.':''"><input :id="'sh-pn'+i" class="inp req pn" v-model="p.name"></field><field label="E-mail" :id="'sh-pc'+i" opt :err="!mailOk(p.contact)?'E-mail zadajte v tvare meno@domena.sk.':''"><input :id="'sh-pc'+i" class="inp" v-model="p.contact" type="email" inputmode="email" autocomplete="off" spellcheck="false"></field><button class="icon-btn sq" v-if="g.people.length>1" :aria-label="'Odstrániť osobu '+(i+1)" @click="delPerson(i)"><ic n="x" :s="16"></ic></button></div>
        <button class="btn btn-white" @click="addPerson"><ic n="plus" :s="16"></ic>Pridať ďalšiu osobu</button></div>
    </section>
    <!-- 2 KDE -->
    <section class="fsec" aria-labelledby="sh-h-kde"><div class="fs-h"><h2 class="fs-t" id="sh-h-kde">Kde</h2><p class="fs-d">Na ktorých zariadeniach? Ak má zariadenie viac displejov, môžete zvoliť len niektoré.</p></div><p class="note info sh-rsk" id="sh-rsk" v-if="g.scope==='blank'" role="note"><ic n="info" :s="16"></ic><span>Pri {{ D.RS.lp }} určujú miesta playlisty, v ktorých sú – zariadenia vyberať nemusíte.</span></p>
      <div class="toolbar mt"><div class="search-in"><ic n="search" :s="16"></ic><input class="inp" type="search" v-model="q" placeholder="Hľadať zariadenie" aria-label="Hľadať zariadenie" title="Hľadať zariadenie, IP alebo typ"></div><span class="muted sm grow" v-if="!S.listErr">Vybrané: <b>{{ g.devs.length }}</b> z {{ S.devs.length }}</span></div>
      <sel-all v-if="!S.listErr&&!S.listBusy" :n="devList.length" :k="devList.filter((d)=>has(d.id)).length" :f="!!q.trim()" what="zariadenia" @all="devList.forEach((d)=>{ if(!has(d.id)) togDev(d); })" @none="devList.forEach((d)=>{ if(has(d.id)) togDev(d); })"></sel-all>
      <p class="err sh-err" v-if="m.touched&&errs[1].length" role="alert"><ic n="alert" :s="14"></ic>{{ errs[1][0] }}</p>
      <error-state v-if="S.listErr" title="Zariadenia sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Zoznam zariadení sa nezmenil.</error-state>
      <loading-state v-else-if="S.listBusy" :n="4" kind="row"></loading-state>
      <empty-state v-else-if="!devList.length" icon="vehicle" title="Žiadne zariadenie nezodpovedá hľadaniu" text="Skúste iný výraz."></empty-state>
      <div class="dpk" v-if="!S.listErr&&!S.listBusy"><div class="dcard" v-for="d in devList" :key="d.id" :class="{on:has(d.id)}">
        <label class="check dc-h"><input type="checkbox" :checked="has(d.id)" @change="togDev(d)"><i></i><scr-layout :c="typOf(d.typ)[4]" :sel="has(d.id)&&g.disp[d.id]?dispSel(d):null"></scr-layout><span class="dc-t"><b class="ell" :title="d.name">{{ d.name }}</b><small class="muted ell">{{ typOf(d.typ)[1] }}</small><small class="muted">{{ d.on?'online':'offline' }}<template v-if="nDisp(d)>1"> · {{ dispL(nDisp(d)) }}</template></small></span></label>
        <div class="dc-d" v-if="has(d.id)&&nDisp(d)>1"><sh-disp :c="typOf(d.typ)[4]" :sel="dispSel(d)" @tog="togDisp(d,$event)"></sh-disp><div class="dc-dt"><b>Vybrané displeje: {{ dispSel(d).length }} z {{ nDisp(d) }}</b><span class="muted sm">Kliknutím na displej ho pridáte alebo odoberiete.</span><button class="btn btn-sm btn-white" :disabled="dispSel(d).length===nDisp(d)" @click="allDisp(d)">Všetky displeje</button></div></div>
      </div></div>
    </section>
    <!-- 3 ČO SMIE -->
    <section class="fsec" aria-labelledby="sh-h-co"><div class="fs-h"><h2 class="fs-t" id="sh-h-co">Čo smie</h2><p class="fs-d">Aké práva príjemca dostane?</p></div><p class="ht-row"><help-tip term="plocha" lbl></help-tip><help-tip term="prazdne" lbl></help-tip></p>
      <div class="when-cards three" role="radiogroup" aria-label="Rozsah"><button v-for="s in SCOPES()" :key="s[0]" class="wcard" role="radio" :aria-checked="g.scope===s[0]" :class="{on:g.scope===s[0]}" @click="setScope(s[0])"><ic :n="s[3]" :s="22"></ic><b>{{ s[1] }}</b><span>{{ s[2] }}</span></button></div>
      <h3 class="fs-t mt">Povolené činnosti</h3>
      <label class="check pk" v-for="p in perms" :key="p[0]" :class="{locked:g.scope==='blank'}"><input type="checkbox" v-model="g.perms[p[0]]" :disabled="g.scope==='blank'"><i></i><span><b>{{ p[1] }}</b><small class="muted">{{ g.scope==='blank'?'Pri '+D.RS.lp+' partner môže robiť len toto, preto je voľba vždy zapnutá. ':'' }}{{ p[2] }}</small></span></label>
      <sh-lim v-if="g.scope!=='all'" :g="g"></sh-lim>
      <div v-if="g.scope==='part'&&tds.length" class="shby mt"><h3 class="q3-t">Ako určíte plochu partnera</h3>
        <div class="when-cards s1-by" role="radiogroup" aria-label="Spôsob určenia plochy"><button v-for="k in [['sekcia','Sekcia rozloženia','Odporúčané. Partner dostane sekciu rozloženia, ktorú majú všetky snímky playlistu – jeho obsah sa zobrazí v nej.'],['volna','Vlastná plocha','Obdĺžnik nakreslíte alebo zadáte v % displeja. Prekryje playlist – snímky sa mu musia prispôsobiť.']]" :key="k[0]" type="button" class="wcard" role="radio" :aria-checked="String(curBy===k[0])" :class="{on:curBy===k[0]}" :data-by="k[0]" @click="setBy(k[0])"><b>{{ k[1] }}</b><span>{{ k[2] }}</span></button></div>
        <p class="fs-d">Spôsob sa nastavuje pre každý displej zvlášť.</p>
        <sh-sec v-if="curBy==='sekcia'" :g="g" :devs="tds" :dev="pvDev" :di="pvI" :who="who" @dev="pickDev" @di="pvI=$event"></sh-sec></div>
      <div v-if="g.scope==='part'&&tds.length&&curBy==='volna'" class="areaed mt">
        <div class="ae-prev"><div class="chips" v-if="tds.length>1" role="group" aria-label="Náhľad na zariadení"><button v-for="d in tds" :key="d.id" class="chip sm" :class="{on:pvDev.id===d.id}" :aria-pressed="pvDev.id===d.id" @click="pickDev(d)">{{ d.name }}</button></div>
          <div class="scrm" v-if="pvL" :style="{width:pvL.w+'px',height:pvL.h+'px'}" :class="{drawing:draw}" role="group" :aria-label="'Náhľad plochy na zariadení '+pvDev.name"><div class="scr-d" v-for="(q,i) in pvL.r" :key="i" :class="{off:blocked(i),act:pvI===i&&!blocked(i)}" :style="{left:q.l+'%',top:q.t+'%',width:q.w+'%',height:q.h+'%'}" :role="pvL.r.length>1?'button':null" :tabindex="pvL.r.length>1&&!blocked(i)?0:null" :aria-disabled="blocked(i)?'true':null" :aria-label="pvL.r.length>1?'Displej '+(i+1)+(blocked(i)?' (nevybraný v kroku Kde, plocha sa nedá nastaviť)':pvI===i?' (upravuje sa)':' (vybrať na úpravu plochy)'):null" :title="blocked(i)?'Displej nie je vybraný v kroku Kde':null" @pointerdown="blocked(i)||dragStart($event,'draw',i)" @keydown.enter.prevent="blocked(i)||(pvI=i)" @keydown.space.prevent="blocked(i)||(pvI=i)"><div class="area s1-pa" v-if="!blocked(i)" :style="stylePos(areaOf(i))" @pointerdown="dragStart($event,'move',i)"><em class="s1-tag" v-if="pvL.r.length<3" aria-hidden="true">{{ A.shTag(who) }}</em><span v-if="pvL.r.length<5" :title="areaOf(i).name">{{ areaOf(i).name }}</span><template v-if="pvI===i"><i v-for="k in HND" :key="k" class="hd" :class="'h-'+k" data-hd="1" :data-h="k" aria-hidden="true" @pointerdown="dragStart($event,'rs:'+k,i)"></i></template></div><span class="scr-off" v-else>nevybraný</span><b class="scr-n" v-if="pvL.r.length>1">{{ i+1 }}</b></div></div>
          <div class="scr" v-else ref="scr" :style="scrBox()" :class="{drawing:draw}" @pointerdown="dragStart($event,'draw',0)" role="img" :aria-label="'Náhľad plochy '+curArea.name"><div class="area s1-pa" :style="stylePos(curArea)" @pointerdown="dragStart($event,'move',0)"><em class="s1-tag" aria-hidden="true">{{ A.shTag(who) }}</em><span :title="curArea.name">{{ curArea.name }}</span><i v-for="k in HND" :key="k" class="hd" :class="'h-'+k" data-hd="1" :data-h="k" aria-hidden="true" @pointerdown="dragStart($event,'rs:'+k,0)"></i></div></div>
          <ul class="s1-leg" aria-hidden="true"><li><i class="s1-pa"></i>zdieľané s partnerom</li><li><i class="s1-my"></i>váš obsah</li></ul>
          <p class="sm muted shsec-sum s1-vsum">{{ vSum }}<template v-if="pvL&&pvL.r.length>1"> · upravujete <b>displej {{ pvI+1 }}</b> z {{ pvL.r.length }}; nevybrané displeje sú zablokované</template></p></div>
        <div class="ae-set"><h3 class="fs-t">Predvoľba plochy<template v-if="pvL&&pvL.r.length>1"> pre displej {{ pvI+1 }}</template></h3><div class="chips" role="group" aria-label="Predvoľby plochy"><button v-for="p in PRE()" :key="p[0]" class="chip sm" :class="{on:curArea.name===p[0]}" :aria-pressed="curArea.name===p[0]" @click="preset(p)">{{ p[0] }}</button><button class="chip sm" :class="{on:draw}" :aria-pressed="draw" @click="draw=!draw">Nakresliť vlastnú</button></div>
          <details class="ae-fields" :open="axo" @toggle="axo=$event.target.open"><summary class="ae-sum" :aria-expanded="axo?'true':'false'"><span class="ae-ft">Presné rozmery plochy</span><span class="ae-hint">{{ axo?'Skryť polia':'Zadať číslami' }}</span><ic n="chd" :s="20" class="ae-chev"></ic></summary><p class="sm muted ae-note">Hodnoty sú v % displeja. Čísla môžete prepísať.</p><div class="grid4"><field v-for="d in [['x','Zľava (X)'],['y','Zhora (Y)'],['w','Šírka'],['h','Výška']]" :key="d[0]" :label="d[1]" :id="'ar-'+d[0]"><input :id="'ar-'+d[0]" class="inp sm" type="number" min="0" max="100" step="1" inputmode="numeric" :value="curArea[d[0]]" @change="setA({[d[0]]:+$event.target.value||0}); $event.target.value = curArea[d[0]]"></field></div>
          <field label="Názov plochy" id="ar-n"><input id="ar-n" class="inp" :value="curArea.name" @input="setA({name:$event.target.value})"></field></details>
          <p class="sm hintbox"><ic n="info" :s="14"></ic><span>Ako to funguje: vlastnú plochu nakreslíte klikom a ťahom v náhľade, nakreslenú plochu presuniete ťahaním a veľkosť zmeníte uchopením rohu alebo strany. Plocha sa nastavuje na jeden displej naraz: kliknite na displej a upravujete len jeho plochu, ostatné displeje majú vlastnú.</span></p></div></div>
      <p class="muted sm mt" v-if="g.scope==='part'&&!tds.length">Plochu na displeji nastavíte po výbere zariadenia v sekcii Kde.</p>
      <div class="s1-def mt" id="s1-def" v-if="g.scope==='part'&&tds.length&&A.canShare()"><h3 class="q3-t" id="sh-def-h">Keď partner nič nemá</h3><p class="sm muted" id="sh-def-d">Čo sa zobrazí v ploche partnera, kým v nej nemá schválený obsah. Platí pre všetky playlisty na týchto zariadeniach, v playliste to môžete zmeniť v paneli plochy partnera.</p>
        <part-def px="sh" :v="gDef" @set="setDef" @prop="(k,v)=>{g.def=Object.assign({},gDef,{props:Object.assign({},gDef.props,{[k]:v})})}"></part-def></div>
      <div v-if="g.scope==='blank'" class="mt blk">
        <p class="muted">{{ D.RS.NP }} pripraví administrátor alebo moderátor v editore playlistu. Kým ich partner nevyplní, hrá sa v nich predvolená snímka alebo sa preskočia. Partner môže nahrávať:</p>
        <div class="when-cards" role="radiogroup" :aria-label="'Ktoré '+D.RS.np"><button v-for="k in [['all','Všetky '+D.RS.np,'Aj tie, ktoré v playlistoch pribudnú neskôr.'],['sel','Vybrané '+D.RS.np,'Len tie, ktoré zaškrtnete nižšie.']]" :key="k[0]" class="wcard" role="radio" :aria-checked="g.blank.mode===k[0]" :class="{on:g.blank.mode===k[0]}" @click="g.blank.mode=k[0]"><b>{{ k[1] }}</b><span>{{ k[2] }}</span></button></div>
        <div v-if="g.blank.mode==='sel'" class="mt"><p class="sm muted">Vybrané: <b>{{ rsList.filter((b)=>g.blank.ids.includes(b.id)).length }}</b> z {{ rsList.length }} {{ D.RS.gp }}.</p>
          <div class="pk-g" v-for="x in blankGroups" :key="x.pl"><h3 class="fs-t">{{ x.pl }}</h3><sel-all :n="x.items.length" :k="x.items.filter((b)=>g.blank.ids.includes(b.id)).length" :what="D.RS.np+' playlistu '+x.pl" @all="x.items.forEach((b)=>{ if(!g.blank.ids.includes(b.id)) g.blank.ids.push(b.id); })" @none="g.blank.ids=g.blank.ids.filter((id)=>!x.items.some((b)=>b.id===id))"></sel-all>
            <label class="check pk" v-for="b in x.items" :key="b.id"><input type="checkbox" :checked="g.blank.ids.includes(b.id)" @change="tblank(b.id)"><i></i><span><b>{{ b.name }}</b><small class="muted">Playlist {{ b.pl }}<template v-if="b.dflt"> · predvolená snímka</template><template v-else> · inak sa preskočí</template><template v-if="(g.areas||{})[b.id]&&g.areas[b.id].by==='sekcia'"> · časť snímky{{ aBy(g.areas[b.id]) }}</template></small></span></label></div></div>
      </div>
      <p class="err sh-err" v-for="e in errs[2]" :key="e" role="alert"><ic n="alert" :s="14"></ic>{{ e }}</p>
    </section>
    <!-- 4 KEDY -->
    <section class="fsec" aria-labelledby="sh-h-kedy"><div class="fs-h"><h2 class="fs-t" id="sh-h-kedy">Kedy</h2><p class="fs-d">V ktorom čase zdieľanie platí? Môžete pridať viac časov, napríklad pracovné dni ráno a víkendy večer.</p></div>
      <div class="win2" v-for="(w,i) in g.wins" :key="i">
        <header class="win2-h"><b class="wn">{{ i+1 }}</b><span class="win2-s">{{ wsum(w) }}</span><button class="icon-btn sq" :aria-label="'Odstrániť čas '+(i+1)" title="Odstrániť čas" @click="g.wins.splice(i,1)"><ic n="trash" :s="16"></ic></button></header>
        <div class="win2-g">
          <div class="win2-f"><h3 class="fs-t">Opakovanie</h3><field label="Ako často" :id="'w-r'+i"><select :id="'w-r'+i" class="inp sel sm" :value="w.rep" @change="setRep(w,$event.target.value)"><option value="once">Jednorazovo</option><option value="daily">Každý deň</option><option value="wd">Pracovné dni (Po–Pi)</option><option value="we">Víkendy (So–Ne)</option><option value="week">Vybrané dni v týždni</option><option value="month">Každý mesiac (rovnaký deň)</option></select></field>
            <div class="chips" v-if="w.rep==='week'" role="group" aria-label="Dni v týždni"><button v-for="d in [1,2,3,4,5,6,0]" :key="d" class="chip sm" :class="{on:w.days.includes(d)}" :aria-pressed="w.days.includes(d)" @click="togDay(w,d)">{{ ['Ne','Po','Ut','St','Št','Pi','So'][d] }}</button></div></div>
          <div class="win2-f"><h3 class="fs-t">Obdobie</h3><div class="win2-r"><field :label="w.rep==='once'?'Dátum':'Platí od'" :id="'w-d'+i" :err="winFe(w).d1"><dt-pick :id="'w-d'+i" date-only sm v-model="w.d1"></dt-pick></field><field label="Opakovať do" v-if="w.rep!=='once'" :id="'w-e'+i" :err="winFe(w).d2"><dt-pick :id="'w-e'+i" date-only sm v-model="w.d2"></dt-pick></field></div></div>
          <div class="win2-f"><h3 class="fs-t">Denný čas</h3><div class="win2-r"><field label="Od" :id="'w-a'+i" :err="winFe(w).t1"><input :id="'w-a'+i" class="inp sm" v-model="w.t1" placeholder="HH:mm" inputmode="numeric" autocomplete="off"></field><field label="Do" :id="'w-b'+i" :err="winFe(w).t2"><input :id="'w-b'+i" class="inp sm" v-model="w.t2" placeholder="HH:mm" inputmode="numeric" autocomplete="off"></field></div></div>
        </div>
        <p class="err" v-if="winFe(w).days" role="alert"><ic n="alert" :s="14"></ic>{{ winFe(w).days }}</p></div>
      <button class="btn btn-sm btn-white" @click="addWin"><ic n="plus" :s="16"></ic>Pridať ďalší čas</button>
      <p class="err sh-err" v-if="!g.wins.length" role="alert"><ic n="alert" :s="14"></ic>{{ errs[3][0] }}</p>
      <sh-freq v-if="g.scope==='part'" :g="g"></sh-freq>
      <sh-day :g="g"></sh-day>
      <div class="win2 appr"><h3 class="fs-t">Schvaľovanie obsahu</h3>
      <label class="switch"><input type="checkbox" v-model="g.appr" role="switch"><i></i><span><b>{{ g.appr?'Obsah schvaľuje administrátor alebo moderátor':'Obsah sa zobrazí bez schválenia' }}</b><small>{{ g.appr?'Nový obsah sa zobrazí až po schválení.':'Odporúčame ponechať schvaľovanie zapnuté.' }}</small></span></label></div>
    </section>
    </div>
    <!-- ZHRNUTIE (živé, vpravo) -->
    <aside class="msg-prev shw-sum rev" aria-label="Zhrnutie zdieľania"><div class="rev-prev card pad"><h3 class="h3">Zhrnutie</h3>
      <dl class="dl shsum">
        <dt>Komu</dt><dd class="inl"><b>{{ who||'–' }}</b><span class="muted nw"> · {{ g.kind==='org'?'organizácia':g.people.length>1?g.people.length+' osoby':'osoba' }}</span></dd>
        <dt>Kde</dt><dd><b v-if="tds.length||g.scope!=='blank'">{{ dtypL(tds.length) }}</b><div class="sh-list"><span class="sh-chip" v-for="d in tds" :key="d.id"><scr-layout :c="typOf(d.typ)[4]" :sel="g.disp[d.id]||null"></scr-layout><span class="sh-ct"><b class="ell" :title="d.name">{{ d.name }}</b><small class="muted" v-if="nDisp(d)>1">{{ g.disp[d.id] ? 'Vybrané displeje: '+dispSel(d).map(i=>i+1).join(', ')+' z '+nDisp(d) : 'Všetky displeje ('+nDisp(d)+')' }}</small><small class="muted" v-for="l in (g.scope==='part'?areaLines(g,d):[])" :key="l" :title="l">{{ l }}</small></span></span></div><span class="sh-pls" id="shw-pls"><template v-if="places.length"><b>{{ A.n(places.length,'miesto') }}:</b> <template v-for="(p,k) in places.slice(0,5)" :key="p.id"><a class="linkbtn" :href="A.href('miesta-'+p.id)" @click="A.nav($event,()=>A.go('miesta-'+p.id))">{{ p.name }}</a><template v-if="k<Math.min(5,places.length)-1">, </template></template><template v-if="places.length>5"> a ďalších {{ places.length-5 }}</template></template><span class="muted" v-else>{{ g.scope==='blank'?'Miesta určia playlisty s vybranými '+D.RS.ip:'Zatiaľ na žiadnom mieste' }}</span></span></dd>
        <dt>Čo môže robiť</dt><dd><b>{{ scopeText(g) }}</b><span class="muted sh-rs" v-if="g.scope==='blank'&&rsText(g)">{{ rsText(g) }}</span><span class="muted">Povolené: {{ permText(g) }}</span><template v-if="g.scope!=='all'"><span class="muted sum-lim">Limity: {{ limText(g) }}</span><span class="muted sum-fq" v-if="g.scope==='part'">Ako často: {{ fqText(g) }}</span></template></dd>
        
        <dt>Kedy</dt><dd><span v-for="(w,i) in g.wins" :key="i"><b>{{ wsum(w) }}</b></span><span class="muted" v-if="!g.wins.length">bez času</span></dd>
        <dt>Schvaľovanie</dt><dd><b>{{ g.appr?'Obsah schvaľuje administrátor alebo moderátor':'Bez schvaľovania' }}</b></dd>
      </dl>
    </div></aside></div>
  </section>
  <footer class="wz-foot dep-foot">
    <button class="btn btn-white wz-cancel" :disabled="m.busy" title="Zavrieť (Esc)" @click="A.wizCancel('zdielanie')">Zavrieť</button>
    <div class="wz-sum"><span v-if="who" class="ell" :title="who"><ic n="users" :s="16"></ic>{{ who }}</span><span v-if="g.devs.length"><ic n="vehicle" :s="16"></ic>{{ dtypL(g.devs.length) }}</span></div>
    <error-state v-if="m.err" inline class="wz-foot-err" @retry="save">Zdieľanie sa nepodarilo uložiť, spojenie so serverom vypadlo. Údaje ostali vo formulári.</error-state>
    <span class="why" v-if="why" id="sh-why" role="status">{{ why }}</span>
    <button class="btn btn-green btn-lg btn-pub" :disabled="m.busy" :aria-disabled="!ok?'true':null" :aria-describedby="why?'sh-why':null" @click="tryGo($event)"><span class="spin" v-if="m.busy"></span><ic v-else n="check" :s="20"></ic>{{ m.busy?'Ukladám…':m.isNew?'Vytvoriť zdieľanie':'Uložiť zdieľanie' }}</button>
  </footer>
  </template>
  <section class="wz-done" v-else><span class="done-ic"><ic n="check" :s="40"></ic></span><h2>{{ m.done.isNew?'Zdieľanie je vytvorené':'Zdieľanie je uložené' }}</h2><p class="lead"><b>{{ m.done.g.name }}</b> {{ m.done.g.scope==='blank' ? 'môže vypĺňať ' + D.RS.np + ' (' + (m.done.g.blank.mode==='all' ? 'všetky' : m.done.g.blank.ids.length) + ')' : 'môže používať ' + dtypL(tgtDevs(m.done.g).length) }}<template v-if="places.length"> na {{ places.length===1 ? '1 mieste' : A.num(places.length) + ' miestach' }}</template>.</p><div class="row g8 wrap center"><button class="btn btn-green btn-lg" @click="back">Späť na zdieľania</button><button class="btn btn-white btn-lg" @click="again"><ic n="plus" :s="20"></ic>Vytvoriť ďalšie</button></div></section>
</div>`
  };

  VIEWS['v-settings'] = {
    props: ['arg'],
    data() { return { prevQ: null, sg: 'm' /* 14L (rozh. 40): Zdroje na miestach sú prvé a predvolené */, shDel: null, reason: {}, rej: null, sd: null, devs: { q: '', edit: null, adding: false, name: '', typ: 'wz31n', ip: '', err: '', del: null, det: null, all: false /* 14R: zoznam miest v detaile rozbalený – Miesta nevedia filtrovať podľa typu zariadenia */ }, mq: '', mpage: 1, now: Date.now(), cl: 0 }; },
    watch: { sf(v) { if (v) this.sg = 'm'; }, 'devs.edit.typ'(t) { const e = this.devs.edit; if (e) { e.gap = gapCopy(t); e.gErr = {}; } } },
    computed: {
      sf() { return S.ctx.srcFocus; },
      downN() { S.v; return S.dataSources.filter((d) => d.status === 'down' && !d.del).length; },
      dsumT() { const n = this.downN; return n + (n === 1 ? ' nedostupný zdroj' : n < 5 ? ' nedostupné zdroje' : ' nedostupných zdrojov'); },
      tab() { return ['ai', 'zdroje', 'cloud', 'zdielanie', 'zariadenia', 'zvuk' /* 14Q2: záložka Zvuk = komponent v-settings-zvuk */].includes(this.arg) ? this.arg : this.arg === 'opravnenia' ? 'zdielanie' : 'zdroje'; },
      intro() { return { ai: 'Funkcie umelej inteligencie pre celú organizáciu.', zdroje: 'Odkiaľ Info Designer berie dáta. V každej oblasti môže byť viac zdrojov. Použije sa prvý zapnutý (primárny), ostatné slúžia ako záloha pri výpadku. Poradie zmeníte šípkou ↑.', cloud: 'Obrázky, videá a zvuky sa ukladajú do Wertyz cloudu. Tu nastavíte veľkosť úložiska a automatické ukladanie.', zdielanie: 'Komu a kedy povolíte používať displeje organizácie, celý displej alebo len vyhradenú časť obrazovky. Obsah partnerov schvaľuje administrátor alebo moderátor. Tu nájdete aj prehľad rolí a členov.', zariadenia: 'Zariadenia organizácie, na ktorých sa zobrazuje obsah. Typ zariadenia určuje rozlíšenie a dostupné rozloženia v editore.', zvuk: 'Hlasitosť reproduktorov, nočný útlm a hlas, ktorým sa čítajú texty. Platí pre celú organizáciu.' }[this.tab]; },
      title() { return { ai: 'AI', zdroje: 'Zdroje dát', cloud: 'Cloudové úložisko', zdielanie: 'Zdieľanie a oprávnenia', zariadenia: 'Zariadenia', zvuk: 'Zvuk' }[this.tab]; },
      /* AI */
      aiRows() { return [['on', 'spark', 'AI asistent v Info Designeri', 'Pomocník v hlavičke obsahu. Odpovedá na otázky a navrhuje snímky, playlisty a správy. Nič nezverejní ani nepošle bez vášho schválenia.'], ['sug', 'edit', 'Návrhy textov rýchlych správ', 'AI navrhne stručný text správy podľa situácie (meškanie, odklon…).'], ['check', 'check', 'Kontrola pred zverejnením', 'AI upozorní na preklepy, nečitateľné farby a chýbajúce údaje.'], ['tone', 'msg', 'Jednotný tón textov', 'Zjednotí štýl textov v snímkach podľa pravidiel organizácie.']]; },
      /* zdroje */
      cats() { return CATS.map(([k, ic, l, h, provs]) => { const its = S.src[k]; const act = its.filter((x) => x.on).length; let n = 0; return { k, ic, l, h, provs, act, items: its.map((x, i) => ({ x, i, num: x.on ? ++n : 0 })) }; }); },
      /* cloud */
      cloud() { const used = A.mediaUsed(); const img = A.mediaOf('img').reduce((a, m) => a + m.mb, 0), vid = A.mediaOf('vid').reduce((a, m) => a + m.mb, 0), aud = A.mediaOf('aud').reduce((a, m) => a + m.mb, 0); const c = S.cfg.cloud; return { used, img, vid, aud, free: c.sz - used, pct: Math.min(100, Math.max(1, Math.round(used / c.sz * 100))), over: used / c.sz > 0.8 }; },
      iv() { const v = S.cfg.cloud.iv; return v < 60 ? v + ' sekúnd' : v / 60 === 1 ? '1 minútu' : v / 60 + (v / 60 < 5 ? ' minúty' : ' minút'); },
      ivClock() { const v = S.cfg.cloud.iv; return Math.floor(v / 60) + ':' + pad2(v % 60); },
      cd() { const s = Math.max(0, S.cfg.cloud.iv - (Math.floor(this.cl) % S.cfg.cloud.iv)); return Math.floor(s / 60) + ':' + pad2(s % 60); },
      /* zdieľanie */
      shG() { return S.share.g.find((g) => g.id === this.shDel) || null; },
      shQ() { return S.share.q; },
      devDet() { return this.devs.det ? S.devs.find((d) => d.id === this.devs.det) || null : null; },
      /* 14R2 (rozh. 107): miesta so zariadením tohto typu – najprv miesto tohto zariadenia, potom miesta ďalších zariadení rovnakého typu a miesta s týmto viacdisplejovým zariadením */
      devPl() { S.v; const d = this.devDet; if (!d) return []; const ids = [d.place, ...S.devs.filter((x) => x.typ === d.typ && x.place).map((x) => x.place), ...D.places.filter((p) => p.dev === d.typ).map((p) => p.id)].filter(Boolean); return [...new Set(ids)].map((id) => D.PBY[id]).filter((p) => p && A.placeOk(p)); },
      shInfo() { S.v; return Object.fromEntries(S.share.g.map((g) => [g.id, { pls: A.shPlaces(g), tr: A.shTry(g), pa: g.scope === 'part' ? paMini(g) : [] }])); }, /* 14S1: pa = náhľady rôznych plôch (rovnaký vzhľad pre sekciu aj vlastnú plochu) */ /* 14R2 (rozh. 110): miesta a Vyskúšať pri každom zdieľaní */
      ntSum() { const n = S.share.notif; return [n.app !== false ? 'vo Wertyze' : '', n.mail ? 'e-mailom (' + (n.mailTo || '–') + ')' : ''].filter(Boolean).join(' a ') || 'vypnuté'; },
      members() { const nq = A.nrm(this.mq); return S.members.filter((m) => !nq || A.nrm(m.name + ' ' + m.email).includes(nq)); },
      pagedMembers() { return this.members.slice((this.mpage - 1) * 12, this.mpage * 12); },
      ROLE() { return Object.fromEntries(D.ROLES.map((r) => [r.id, r])); }, SCOPE: () => ['Všetky miesta', 'Vidí všetko, upravuje len vlastné', 'Len vlastné miesta'],
      /* zariadenia */
      /* 14Q7: Nastavenia podľa účtu – canCfg = smie meniť (administrátor), inak len čítanie; zariadenia obmedzeného účtu = len na jeho miestach */
      canCfg() { return A.can('cfgEdit'); }, perm() { const p = S.ctx.perm; return A.can('perms') || p === 'zdielania' || p === 'schvalenie' ? p : 'zdielania'; } /* Moderátor: len Zdieľania a Na schválenie */, canAssign() { return A.can('placesAssign'); }, myCol() { return A.isPartner() ? -1 : D.ROLES.findIndex((r) => r.name === S.me.role); },
      devAll() { S.v; return A.scoped() ? S.devs.filter((d) => d.place && A.placeOk(d.place)) : S.devs; },
      devVis() { const q = this.devs.q.trim().toLowerCase(); return this.devAll.filter((d) => !q || (d.name + ' ' + d.ip + ' ' + typOf(d.typ)[1]).toLowerCase().includes(q)); },
      devOnline() { return this.devAll.filter((d) => d.on).length; },
      DTYP() { return DTYP; }, CATS() { return CATS; }, PERM() { return PERM; }, PRE() { return PRE; }
    },
    created() { this._t = setInterval(() => { this.cl += 1; }, 1000); },
    unmounted() { clearInterval(this._t); },
    methods: {
      goDown() { const d = S.dataSources.find((x) => x.status === 'down' && !x.del); S.ctx.srcFocus = d ? { id: d.id } : null; this.sg = 'm'; },
      go(t) { A.go('nastavenia-' + t); },
      typOf, dtypL, wsum, stOf, parseD, tgtDevs, dispText, scopeText, permText, initials, limText, fqText, qLim, rsText,
      qArea(q) { const g = this.qGroup(q); return g.scope ? scopeText(g) + ' · ' + (tgtDevs(g).slice(0, 2).map((d) => d.name).join(', ') || 'žiadne zariadenie') + (tgtDevs(g).length > 2 ? ' a ďalšie ' + (tgtDevs(g).length - 2) : '') : ''; }, qWhen(q) { const g = this.qGroup(q); return g.wins && g.wins.length ? g.wins.map(wsum).join('; ') : ''; },
      mb(mb) { return A.fmtMB(mb); },
      /* zdroje */
      srcUp(k, i) { if (!i) return; const a = S.src[k]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; },
      srcTog(k, i) { S.src[k][i].on = !S.src[k][i].on; },
      demoSave() { if (!A.save()) return A.fail('Rozpracovanú prácu', () => this.demoSave()); A.toast('Ukážka: v editore sa takto uloží rozpracovaná práca.', { kind: 'info' }); }, /* 14i-int (B F05): chybová cesta */
      srcDel(k, i) { if (!A.save()) return A.fail('Zdroj', () => this.srcDel(k, i)); const x = S.src[k].splice(i, 1)[0]; A.toast('Zdroj „' + x.name + '“ je zmazaný.', { undo: () => S.src[k].splice(i, 0, x) }); },
      srcOpen(c) { this.sd = { cat: c.k, catL: c.l, provs: c.provs, i: -1, prov: c.provs[0], name: '', url: '', err: '' }; },
      srcEdit(c, r) { this.sd = { cat: c.k, catL: c.l, provs: c.provs.includes(r.x.prov) ? c.provs : [r.x.prov, ...c.provs], i: r.i, prov: r.x.prov, name: r.x.name, url: r.x.url === '—' ? '' : r.x.url, err: '' }; },
      srcOk() { const a = this.sd; const u = a.url.trim(); if (u && !/^(https?:\/\/\S+|[\w.-]+\.[a-z]{2,}.*|opc\.tcp:\/\/\S+)$/i.test(u) && u.length < 4) { a.err = 'Zadajte adresu zdroja, napríklad https://data.mesto.sk/gtfs.zip.'; this.$nextTick(() => A.focusErr()); return; } if (!A.save()) return A.fail('Zdroj', () => this.srcOk()); const nm = a.name.trim() || a.prov; if (a.i < 0) { S.src[a.cat].push({ id: a.cat + Date.now(), name: nm, prov: a.prov, url: u || '—', on: true }); A.toast('Zdroj „' + nm + '“ je pripojený.'); } else { const x = S.src[a.cat][a.i]; const bak = { name: x.name, prov: x.prov, url: x.url }; Object.assign(x, { name: nm, prov: a.prov, url: u || '—' }); A.toast('Zdroj „' + nm + '“ je uložený.', { undo: () => Object.assign(x, bak) }); } this.sd = null; },
      sdDel() { if (!A.save()) return A.fail('Zdroj', () => this.sdDel()); const a = this.sd; this.srcDel(a.cat, a.i); this.sd = null; },
      /* cloud */
      setSz(v) { S.cfg.cloud.sz = v; A.toast('Veľkosť úložiska je ' + A.fmtMB(v) + '. Zmena sa prejaví v licencii od nasledujúceho mesiaca.'); },
      /* zdieľanie */
      shDelete() { if (!A.save()) return A.fail('Odstránenie prístupu', () => this.shDelete()); const g = this.shG, i = S.share.g.indexOf(g); S.share.g.splice(i, 1); this.shDel = null; A.toast('Prístup partnera „' + g.name + '“ je odstránený.', { undo: () => { S.share.g.splice(i, 0, g); } }); },
      /* 14Q7 (ID2 places.assign): rozsah miest člena – pri ukážkových účtoch určuje, čo účet po prepnutí vidí */
      setScope(m, v) { if (!A.save()) return A.fail('Rozsah miest', () => this.setScope(m, v)); const old = m.scope; m.scope = v; S.v++; A.toast('Rozsah miest člena ' + m.name + ': ' + this.SCOPE[v - 1].toLowerCase() + '.', { undo: () => { m.scope = old; S.v++; } }); },
      qGroup(q) { return S.share.g.find((g) => g.id === q.g) || { name: '?' }; },
      approve(q) { if (!A.save()) return A.fail('Schválenie', () => this.approve(q)); /* audit 22 B8-06 */ S.share.q.splice(S.share.q.indexOf(q), 1); S.share.done.unshift({ title: q.title, from: this.qGroup(q).name, res: 'ok', at: A.fmt(Date.now()), note: '' }); A.toast('Obsah „' + q.title + '“ je schválený a zobrazí sa podľa nastaveného času.'); },
      reject(q) { const r = (this.reason[q.id] || '').trim(); if (!r) { this.rej = q.id; this.reason[q.id] = ''; this.$nextTick(() => { const e = document.getElementById('rj'); e && e.focus(); }); return; } if (!A.save()) return A.fail('Zamietnutie', () => this.reject(q)); S.share.q.splice(S.share.q.indexOf(q), 1); S.share.done.unshift({ title: q.title, from: this.qGroup(q).name, res: 'no', at: A.fmt(Date.now()), note: r }); this.rej = null; A.toast('Obsah „' + q.title + '“ je zamietnutý.'); },
      /* zariadenia */
      /* 14Q5 (č. 95, 101): pri zariadení s viacerými displejmi počet a usporiadanie displejov, rozlíšenie každého a procesor na displej (obojstranný, nástenky) */
      specRows(k) { const c = typOf(k)[4], mu = PWDEV.multi(c.id), lay = { stlp: 'nad sebou', oznled: 'nad sebou', obojstr: 'obojstranne', wall22: '2 × 2', wall44: '4 × 4' }[c.id], own = /^(obojstr|wall)/.test(c.id);
        const res = mu && !own ? mu.map((o, i) => { if (!i) return c.resL; const l = A.ledOf({ size: o[1] }); return PWDEV.dims(c, i).map((v) => (l ? v / 10 : v)).join(' × ') + (l ? '\u00a0bodov' : '\u00a0px'); }).join(' / ') : c.resL; /* displej 0 = rozlíšenie typu, ďalšie podľa veľkosti displeja */
        return [['Displej', c.dispL + (mu ? ' · displeje: ' + mu.length + ' – ' + lay : '')], ['Rozlíšenie', res], ['Procesor', own ? mu.length + ' × ' + c.cpuL + ' (každý displej má vlastný)' : c.cpuL], ['Ovládanie', c.devL], ['Reproduktor', c.spk ? 'áno' : 'nie'], ['APEX', c.apex ? 'áno' : 'nie'], ['HW tlačidlá', c.hwN ? c.hwN + ' ks' : 'žiadne']]
        .concat(c.led ? [['Typ tabule', c.led.rgb ? 'Farebná (RGB)' : 'Jednofarebná'], ['Farba diód', c.led.rgb ? 'voliteľná pri texte (9 farieb)' : A.ledColName(c.led.col)], ['Obsah', (PWDEV.multi(c.id) || [0]).map((o, i) => (o ? o[0].split(' – ')[0] + ': ' : '') + (A.devCaps({ dev: c.id, devDisp: i }).only ? A.ledTypesTxt(A.devCaps({ dev: c.id, devDisp: i })) : 'ako e-papier (bez videa)')).join('; ')], ['Umiestnenie', c.veh ? 'vo vozidle' : 'na zastávke']] : []) /* 14Q4: parametre LED tabule */
        .concat(this.joinable(k) ? [['Medzera medzi displejmi', gapTxt(c)]] : []); },
      joinable: (k) => !!(window.PWDEV && PWDEV.join(k)),
      /* hodnota medzery: prázdne alebo číslo 0–100 mm / 0–400 px */
      gapBad(v, u) { const t = String(v || '').trim(); if (!t) return ''; const n = Number(t.replace(',', '.')); const mx = u === 'px' ? 400 : 100; return !isFinite(n) || n < 0 || n > mx ? 'Zadajte číslo od 0 do ' + mx + ' ' + u + ' alebo nechajte prázdne.' : ''; },
      devAdd() { const d = this.devs; const n = d.name.trim(); if (!n) { d.err = 'Zadajte názov zariadenia.'; this.$nextTick(() => A.focusErr()); return; } if (!IP4.test(d.ip.trim())) { d.err = 'Zadajte platnú IP adresu v tvare 192.168.1.20.'; this.$nextTick(() => A.focusErr()); return; } if (S.devs.some((x) => x.ip === d.ip.trim())) { d.err = 'Zariadenie s touto IP adresou už existuje.'; this.$nextTick(() => A.focusErr()); return; } if (!A.save()) return A.fail('Zariadenie', () => this.devAdd()); S.devs.unshift({ id: 'd' + Date.now(), name: n, typ: d.typ, ip: d.ip.trim(), on: false, isNew: true }); d.adding = false; d.name = ''; d.ip = ''; d.err = ''; A.toast('Zariadenie „' + n + '“ je pridané a čaká na pripojenie.'); },
      devEditOpen(d) { this.devs.edit = { id: d.id, orig: d.name, name: d.name, typ: d.typ, ip: d.ip, err: '', gap: gapCopy(d.typ), gErr: {} }; },
      devSave() { const e = this.devs.edit; const n = e.name.trim(); if (!n) { e.err = 'Zadajte názov zariadenia.'; this.$nextTick(() => A.focusErr()); return; } if (!IP4.test(e.ip.trim())) { e.err = 'Zadajte platnú IP adresu v tvare 192.168.1.20.'; this.$nextTick(() => A.focusErr()); return; } if (S.devs.some((x) => x.id !== e.id && x.ip === e.ip.trim())) { e.err = 'Zariadenie s touto IP adresou už existuje.'; this.$nextTick(() => A.focusErr()); return; } const jo = this.joinable(e.typ); if (jo) { e.gErr = { h: this.gapBad(e.gap.h, e.gap.u), v: this.gapBad(e.gap.v, e.gap.u) }; if (e.gErr.h || e.gErr.v) { this.$nextTick(() => A.focusErr()); return; } }
        if (!A.save()) return A.fail('Zariadenie', () => this.devSave()); const d = S.devs.find((x) => x.id === e.id); const bak = { name: d.name, typ: d.typ, ip: d.ip }; Object.assign(d, { name: n, typ: e.typ, ip: e.ip.trim() });
        const c = typOf(e.typ)[4], gb = c.gap; if (jo) { const num = (v) => (String(v || '').trim() ? Number(String(v).replace(',', '.')) : 0); const h = num(e.gap.h), v = num(e.gap.v); c.gap = h || v ? { h, v, u: e.gap.u } : null; }
        this.devs.edit = null; S.v++; A.toast('Zariadenie „' + n + '“ je uložené.', { undo: () => { Object.assign(d, bak); c.gap = gb; S.v++; } }); },
      devRemove() { if (!A.save()) return A.fail('Zariadenie', () => this.devRemove()); const id = this.devs.del; const i = S.devs.findIndex((d) => d.id === id); const x = S.devs.splice(i, 1)[0]; const was = S.share.g.filter((g) => g.devs.includes(id)).map((g) => [g, g.devs.indexOf(id)]); S.share.g.forEach((g) => { g.devs = g.devs.filter((v) => v !== id); }); this.devs.del = null; A.toast('Zariadenie „' + x.name + '“ je zmazané.', { undo: () => { S.devs.splice(i, 0, x); was.forEach(([g, k]) => { if (!g.devs.includes(id)) g.devs.splice(k, 0, id); }); } }); },
      devSt(d) { return d.isNew ? ['planned', '● čaká na pripojenie'] : d.on ? ['ok', 'online'] : ['ended', 'offline']; }
    },
    template: `
<div class="page wide set">
  <p class="muted set-intro">{{ intro }}</p>

  <v-settings-zvuk v-if="tab==='zvuk'"></v-settings-zvuk>
  <!-- AI -->
  <section v-if="tab==='ai'" class="mt narrow-set">
  <error-state v-if="S.listErr" title="Nastavenia AI sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Zobrazené údaje môžu byť zastarané.</error-state><loading-state v-else-if="S.listBusy" :n="3" kind="row"></loading-state><template v-else>
    <p class="q7-ro" v-if="!canCfg"><span class="ro-tag" id="ai-ro" role="status"><ic n="lock" :s="16"></ic>Len na čítanie – nastavenia AI mení administrátor</span></p>
    <div class="card aiset"><div class="srow" v-for="r in aiRows" :key="r[0]"><span class="sic aiic"><ic :n="r[1]" :s="20"></ic></span><div class="grow"><b>{{ r[2] }}</b><p class="muted sm">{{ r[3] }}</p></div><label class="switch"><input type="checkbox" v-model="S.cfg.ai[r[0]]" role="switch" :disabled="!canCfg" :aria-label="r[2]"><i></i><span><b>{{ S.cfg.ai[r[0]]?'Zapnuté':'Vypnuté' }}</b></span></label></div></div>
    <p class="note warn" v-if="!S.cfg.ai.on"><ic n="info" :s="18"></ic><span>Asistent je vypnutý, tlačidlo Asistent sa v hlavičke nezobrazuje.</span></p>
  </template>
  </section>

  <!-- ZDROJE DÁT -->
  <section v-if="tab==='zdroje'" class="mt">
    <p class="note err ds-sum" id="ds-sum" v-if="downN&&!S.listBusy&&!S.listErr" role="status"><ic n="alert" :s="18"></ic><span><b>{{ dsumT }}</b>: <button type="button" class="linkbtn" id="ds-sum-m" @click="goDown">Na miestach {{ downN }}</button></span></p>
    <seg v-model="sg" panel="tp-main" label="Druh zdrojov" :items="[['m','Zdroje na miestach'],['x','Poskytovatelia dát']]"></seg>
    <div class="tp" role="tabpanel" id="tp-main" tabindex="-1">
    <div v-if="sg==='x'" class="mt narrow-set one">
      <loading-state v-if="S.listBusy" :n="4" kind="row"></loading-state>
      <article class="card catc" v-for="c in (S.listBusy?[]:cats)" :key="c.k">
        <header class="cat-h"><span class="sic"><ic :n="c.ic" :s="20"></ic></span><div class="grow"><b>{{ c.l }}</b><p class="muted sm">{{ c.h }}</p></div><st :k="c.act?'active':'ended'" :text="c.act?c.act+(c.act===1?' aktívny zdroj':c.act<5?' aktívne zdroje':' aktívnych zdrojov'):'nepripojené'"></st><button class="btn btn-sm btn-white ra-i" @click="srcOpen(c)" :aria-label="'Pridať zdroj do oblasti '+c.l" :title="'Pridať zdroj do oblasti '+c.l"><ic n="plus" :s="18"></ic><span class="sr">Pridať zdroj</span></button></header>
        <ul class="srcl"><li v-for="r in c.items" :key="r.x.id" :class="{off:!r.x.on}"><span class="num">{{ r.x.on ? r.num : '–' }}</span><div class="grow"><span class="nrow"><b class="ell" :title="r.x.name">{{ r.x.name }}</b><span class="pbadge" v-if="r.x.on" :class="{pri:r.num===1}">{{ r.num===1?'PRIMÁRNY':'záloha' }}</span></span><span class="sm muted ell" :title="r.x.prov+' · '+r.x.url">{{ r.x.prov }} · {{ r.x.url }}</span></div><span class="sm" :class="r.x.on?'g-t':'muted'"><b>{{ r.x.on ? (r.x.prov==='GTFS-RT'?'● online · pred 12 s':'● online') : 'vypnutý' }}</b></span><button class="icon-btn sq sm" :disabled="r.i===0" :aria-label="'Posunúť '+r.x.name+' vyššie'" title="Posunúť vyššie" @click="srcUp(c.k,r.i)"><ic n="chu" :s="16"></ic></button><label class="switch"><input type="checkbox" :checked="r.x.on" @change="srcTog(c.k,r.i)" role="switch" :aria-label="(r.x.on?'Vypnúť ':'Zapnúť ')+r.x.name"><i></i><span class="sr">{{ r.x.on?'Zapnutý':'Vypnutý' }}</span></label><button class="icon-btn sq sm" :aria-label="'Upraviť zdroj '+r.x.name" title="Upraviť" @click="srcEdit(c,r)"><ic n="edit" :s="16"></ic></button><button class="icon-btn sq sm" :aria-label="'Zmazať '+r.x.name" title="Zmazať" @click="srcDel(c.k,r.i)"><ic n="x" :s="16"></ic></button></li></ul>
        <p class="muted sm pad0" v-if="!c.items.length">Žiadny zdroj, funkcie, ktoré tieto dáta potrebujú, sú v editore vypnuté.</p>
      </article>
    </div>
    <drawer v-if="sd" :title="sd.i<0?'Pridať zdroj dát':'Upraviť zdroj dát'" :sub="sd.catL" @close="sd=null">
      <form class="form" @submit.prevent="srcOk" novalidate><field label="Poskytovateľ" id="as-p"><select id="as-p" class="inp sel" v-model="sd.prov" data-autofocus><option v-for="p in sd.provs" :key="p">{{ p }}</option></select></field>
        <field label="Názov" id="as-n" opt><input id="as-n" class="inp" v-model="sd.name" placeholder="Napríklad GTFS – moje mesto" maxlength="120"></field>
        <field label="Adresa alebo kľúč" id="as-u" opt :err="sd.err"><input id="as-u" class="inp" v-model="sd.url" placeholder="https://"></field>
        <div class="row g8 wrap"><button class="btn btn-green btn-lg" type="submit">{{ sd.i<0?'Pridať zdroj':'Uložiť' }}</button><button class="btn btn-white btn-lg" type="button" @click="sd=null">Zrušiť</button><div class="grow"></div><button class="btn btn-red" type="button" v-if="sd.i>=0" @click="sdDel"><ic n="trash" :s="16"></ic>Zmazať zdroj</button></div></form></drawer>
    <ds-places v-if="sg==='m'" class="mt"></ds-places>
    </div>
  </section>

  <!-- CLOUD -->
  <section v-if="tab==='cloud'" class="mt narrow-set">
  <error-state v-if="S.listErr" title="Cloudové úložisko sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Zobrazené údaje môžu byť zastarané.</error-state><loading-state v-else-if="S.listBusy" :n="3" kind="row"></loading-state><template v-else>
    <article class="card pad"><header class="cat-h"><span class="sic w">W</span><div class="grow"><h2 class="h3" style="margin:0">Wertyz cloud</h2><p class="muted sm">Úložisko obrázkov, videí a zvukov organizácie DP Riečany.</p></div><st k="active" text="beží"></st></header>
      <h2 class="fs-t">Veľkosť úložiska</h2><p class="q7-ro" v-if="!canCfg"><span class="ro-tag" id="cloud-ro" role="status"><ic n="lock" :s="16"></ic>Len na čítanie – veľkosť úložiska a automatické ukladanie mení administrátor</span></p><div class="chips" v-if="canCfg"><button v-for="v in [100,200,500,1024,2048,5120,10240]" :key="v" class="chip lg" :class="{on:S.cfg.cloud.sz===v}" :aria-pressed="S.cfg.cloud.sz===v" @click="setSz(v)">{{ A.fmtMB(v) }}</button></div>
      <div class="usage"><div class="row g8"><span>Využité: <b>{{ mb(cloud.used) }}</b></span><span class="muted">z {{ mb(S.cfg.cloud.sz) }} · {{ mb(cloud.free) }} voľných</span></div><div class="qbar big" role="img" :aria-label="'Využitých '+cloud.pct+' %'"><i :class="{over:cloud.over}" :style="{width:cloud.pct+'%'}"></i></div><p class="sm muted">Obrázky {{ mb(cloud.img) }} · Videá {{ mb(cloud.vid) }} · Zvuky {{ mb(cloud.aud) }}. Zmena veľkosti sa prejaví v licencii od nasledujúceho mesiaca. <a class="linkbtn" :href="A.href('obsah')" @click="A.nav($event,()=>{S.ctx.lib={seg:'galeria'};A.go('obsah')})">Otvoriť galériu</a></p></div>
    </article>
    <article class="card pad"><div class="srow nb"><div class="grow"><h2 class="h3" style="margin:0">Automatické ukladanie</h2><p class="muted sm">Rozpracované snímky a playlisty sa v editore samy uložia do Wertyz cloudu. Odpočet do uloženia sa ukazuje na tlačidle Uložiť.</p></div><label class="switch"><input type="checkbox" v-model="S.cfg.cloud.auto" role="switch" :disabled="!canCfg" aria-label="Automatické ukladanie"><i></i><span><b>{{ S.cfg.cloud.auto?'Zapnuté':'Vypnuté' }}</b></span></label></div>
      <template v-if="S.cfg.cloud.auto"><h2 class="fs-t">Čas automatického ukladania</h2><p class="muted sm" v-if="!canCfg">Ukladá sa každých {{ iv }}.</p><div class="chips" v-if="canCfg"><button v-for="v in [[30,'30 s'],[60,'1 min'],[120,'2 min'],[300,'5 min'],[600,'10 min'],[900,'15 min']]" :key="v[0]" class="chip lg" :class="{on:S.cfg.cloud.iv===v[0]}" :aria-pressed="S.cfg.cloud.iv===v[0]" @click="S.cfg.cloud.iv=v[0]">{{ v[1] }}</button></div>
        <div class="demo-save"><span class="muted sm">Ukážka v editore:</span><button class="btn btn-green" @click="demoSave"><ic n="save" :s="16"></ic>Uložiť <span class="tab">{{ ivClock }}</span></button><span class="sm muted">Zmeny sa uložia automaticky {{ iv }} po poslednom uložení.</span></div></template></article>
  </template>
  </section>

  <!-- ZDIEĽANIE A OPRÁVNENIA -->
  <section v-if="tab==='zdielanie'" class="mt">
    <seg :model-value="perm" @update:model-value="(v) => S.ctx.perm = v" panel="tp-main" label="Zdieľanie a oprávnenia" :items="[...(A.can('perms')?[['matica','Kto môže čo'],['clenovia','Členovia']]:[]),['zdielania','Zdieľania',S.listErr?undefined:S.share.g.length],['schvalenie','Na schválenie',S.listErr?undefined:shQ.length]]"></seg>
    <div class="tp" role="tabpanel" id="tp-main" tabindex="-1">
    <section v-if="perm==='matica'" class="mt">
      <div class="row g8 wrap"><p class="muted grow">Prehľad, čo smie ktorá rola. Roly sa priraďujú používateľom v správe používateľov Wertyz, tu sa len zobrazujú. Zariadenia organizácie môžete zdieľať s partnerom alebo kolegom.</p><a class="btn btn-green btn-lg" :href="A.href('zdielanie-new')" @click="A.nav($event,()=>A.go('zdielanie-new'))"><ic n="plus" :s="18"></ic>Nové zdieľanie</a></div>
      <error-state v-if="S.listErr" title="Oprávnenia sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Oprávnenia sa nezmenili.</error-state>
      <loading-state v-else-if="S.listBusy" :n="6" kind="row"></loading-state>
      <div class="table-wrap" v-else><table class="wt matrix"><thead><tr><th>Schopnosť</th><th v-for="(r,i) in D.ROLES" :key="r.id" :class="{me:i===myCol}" :aria-current="i===myCol?'true':null">{{ r.name }}<span class="q7-me" v-if="i===myCol">váš účet</span></th></tr><tr class="sub"><th></th><th v-for="r in D.ROLES" :key="r.id">{{ r.desc }}</th></tr></thead>
        <tbody v-for="g in D.CAPS" :key="g[0]"><tr class="grp"><td :colspan="6">{{ g[0] }}</td></tr><tr v-for="c in g[1]" :key="c[0]" :data-cap="c[2]"><td>{{ c[0] }}</td><td v-for="(v,i) in c[1]" :key="i" class="ctr" :class="{me:i===myCol}"><span v-if="v" class="yes"><ic n="check" :s="18"></ic><span class="sr">môže</span></span><span v-else class="no"><ic n="minus" :s="18"></ic><span class="sr">nemôže</span></span></td></tr></tbody></table></div>
    <p class="note q7-pn" id="q7-pn"><ic n="info" :s="18"></ic><span><b>Partner nie je rola.</b> Je to človek alebo organizácia mimo vašej organizácie (externý účet). Ak je partnerom organizácia, zdieľanie platí pre každého jej aktuálneho člena. Partner vidí len miesta so svojou plochou, vkladá do nej obsah a posiela ho na schválenie. Čo smie, určuje jeho zdieľanie (záložka Zdieľania). Ktoré miesta vidí člen organizácie, určuje Rozsah miest v záložke Členovia.</span></p>
    </section>
    <section v-if="perm==='clenovia'" class="mt">
      <div class="toolbar"><div class="search-in"><ic n="search" :s="16"></ic><input class="inp" type="search" v-model="mq" placeholder="Hľadať člena alebo e-mail" aria-label="Hľadať člena"></div><span class="muted sm" v-if="!S.listErr">{{ A.num(members.length) }} členov</span></div>
      <error-state v-if="S.listErr" title="Členov sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Zoznam členov sa nezmenil.</error-state>
      <loading-state v-else-if="S.listBusy" :n="6" kind="row"></loading-state>
      <empty-state v-else-if="!members.length" icon="users" title="Žiadny člen" :q="mq.trim()" text="Skúste iný výraz." @reset="mq=''"></empty-state>
      <div class="table-wrap" v-else><table class="wt memt"><colgroup><col style="width:16%"><col style="width:20%"><col style="width:140px"><col style="width:16%"><col style="width:110px"><col style="width:130px"></colgroup><thead><tr><th>Meno</th><th>E-mail</th><th>Rola</th><th>Rozsah miest</th><th>Platnosť</th><th>Účet</th></tr></thead><tbody><tr v-for="m in pagedMembers" :key="m.id"><td class="ell-td"><b class="ell" :title="m.name">{{ m.name }}</b></td><td class="ell-td"><span class="ell" :title="m.email">{{ m.email }}</span></td><td><span class="rolechip">{{ ROLE[m.role].name }}</span></td><td class="sm"><template v-if="m.acc&&m.role!==3&&canAssign"><select class="inp sel sm q7-sc" :aria-label="'Rozsah miest – '+m.name" :value="m.scope" @change="setScope(m,+$event.target.value)"><option v-for="(t,i) in SCOPE" :key="i" :value="i+1">{{ t }}</option></select><small class="muted q7-acc">ukážkový účet · {{ A.n((m.places||[]).length,'miesto') }}</small></template><template v-else>{{ m.role===3?SCOPE[0]:SCOPE[m.scope-1] }}<small class="muted q7-acc" v-if="m.acc"> · ukážkový účet</small></template></td><td class="nw">{{ m.until?A.fmtD(m.until):'Bez limitu' }}</td><td><st :k="m.active?'active':'ended'" :text="m.active?'Aktívny':'Zablokovaný'"></st></td></tr></tbody></table></div>
      <pager v-if="!S.listErr" :total="members.length" v-model:page="mpage" :per="12"></pager>
    </section>
    <section v-if="perm==='zdielania'" class="mt shl">
      <div class="row g8 wrap"><div class="grow"><h2 class="h3" style="margin:0">Zdieľania displejov <help-tip term="plocha"></help-tip></h2><p class="muted sm">Kto smie používať displeje organizácie, na ktorých, čo smie robiť a kedy. Obsah partnerov schvaľuje administrátor alebo moderátor.</p></div><a class="btn btn-green btn-lg" :href="A.href('zdielanie-new')" @click="A.nav($event,()=>A.go('zdielanie-new'))"><ic n="plus" :s="18"></ic>Nové zdieľanie</a></div>
 <error-state v-if="S.listErr" title="Zdieľania sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Zdieľania sa nezmenili.</error-state>
      <loading-state v-else-if="S.listBusy" :n="3" kind="row"></loading-state>
      <empty-state v-else-if="!S.share.g.length" icon="users" title="Zatiaľ nikomu nie je nič zdieľané" text="Zdieľanie dá partnerovi alebo kolegovi prístup k vybraným displejom." action="Nové zdieľanie" @action="A.go('zdielanie-new')"></empty-state>
      <article v-for="g in (S.listErr||S.listBusy?[]:S.share.g)" :key="g.id" class="shrow" :class="{off:g.paused}" :aria-label="'Zdieľanie '+g.name">
        <div class="sh-who"><span class="gav" :class="g.kind">{{ initials(g.name) }}</span><div class="sh-wn"><b class="ell" :title="g.name">{{ g.name||'(bez mena)' }}</b><small class="muted">{{ g.kind==='org'?'Organizácia':g.people.length>1?g.people.length+' osoby':'Osoba' }}<template v-if="g.contact"> · {{ g.contact }}</template></small></div></div>
        <dl class="sh-d">
          <div><dt><ic n="vehicle" :s="14"></ic>Kde</dt><dd><span class="sh-prev" v-if="tgtDevs(g).length"><scr-layout v-for="d in tgtDevs(g).slice(0,4)" :key="d.id" :c="typOf(d.typ)[4]" :sel="g.disp[d.id]||null"></scr-layout></span><span v-if="tgtDevs(g).length||g.scope!=='blank'">{{ tgtDevs(g).length?dtypL(tgtDevs(g).length):'žiadne zariadenie' }}<template v-if="dispText(g)"> · len vybrané displeje</template></span><span class="sh-pls" :id="'sh-pls-'+g.id"><template v-if="shInfo[g.id].pls.length"><b>{{ A.n(shInfo[g.id].pls.length,'miesto') }}:</b> <template v-for="(p,k) in shInfo[g.id].pls.slice(0,5)" :key="p.id"><a class="linkbtn" :href="A.href('miesta-'+p.id)" :title="'Otvoriť miesto '+p.name" @click="A.nav($event,()=>A.go('miesta-'+p.id))">{{ p.name }}</a><template v-if="k<Math.min(5,shInfo[g.id].pls.length)-1">, </template></template><template v-if="shInfo[g.id].pls.length>5"> a ďalších {{ shInfo[g.id].pls.length-5 }}</template></template><span class="muted" v-else>{{ g.scope==='blank'?'Playlist s '+D.RS.i+' zatiaľ nie je zverejnený na žiadnom mieste':'Zatiaľ na žiadnom mieste' }}</span></span></dd></div>
          <div><dt><ic n="layout" :s="14"></ic>Čo môže robiť</dt><dd><span><b>{{ scopeText(g) }}</b><small class="muted">{{ permText(g) }}</small><span class="s1-minis" v-if="g.scope==='part'&&shInfo[g.id].pa.length" aria-hidden="true"><span class="s1-mini" v-for="(x,k) in shInfo[g.id].pa" :key="k" :style="{aspectRatio:x.r}"><i class="s1-pa" :style="{left:x.a.x+'%',top:x.a.y+'%',width:x.a.w+'%',height:x.a.h+'%'}"></i></span></span><small class="muted sh-q3" v-if="g.scope==='part'">{{ limText(g) }} · {{ fqText(g) }}</small><small class="muted sh-rs" v-if="g.scope==='blank'&&rsText(g)" :id="'sh-rs-'+g.id">{{ rsText(g) }}</small><small class="muted sh-q3" v-if="g.scope==='blank'">{{ limText(g) }}</small></span></dd></div>
          <div><dt><ic n="clock" :s="14"></ic>Kedy</dt><dd><span>{{ g.wins.length ? wsum(g.wins[0]) : 'bez času' }}<small class="muted" v-if="g.wins.length>1">+ {{ g.wins.length-1 }} ďalšie</small></span></dd></div>
        </dl>
        <div class="sh-act"><st :k="stOf(g)[0]" :text="stOf(g)[1]"></st><div class="row g6 ra"><a class="btn btn-sm btn-white" :href="A.href('zdielanie-'+g.id)" @click="A.nav($event,()=>A.go('zdielanie-'+g.id))" :aria-label="'Upraviť zdieľanie '+g.name"><ic n="edit" :s="16"></ic>Upraviť</a><a class="btn btn-sm btn-ghost sh-try" v-if="shInfo[g.id].tr" :id="'sh-try-'+g.id" :href="A.href('studio-'+shInfo[g.id].tr.id)" :title="'Otvorí playlist „'+shInfo[g.id].tr.name+'“, v ktorom zdieľanie uvidíte (tlačidlo Prehrať ho prehrá)'" :aria-label="'Vyskúšať zdieľanie '+g.name+' v playliste '+shInfo[g.id].tr.name" @click="A.nav($event,()=>A.go('studio-'+shInfo[g.id].tr.id))"><ic n="play" :s="16"></ic>Vyskúšať</a><c-menu :label="'Ďalšie akcie pre '+g.name"><button role="menuitem" @click="g.paused=!g.paused"><ic :n="g.paused?'play':'pause'" :s="16"></ic>{{ g.paused?'Obnoviť zdieľanie':'Pozastaviť zdieľanie' }}</button><button role="menuitem" class="bad" @click="shDel=g.id"><ic n="trash" :s="16"></ic>Odstrániť prístup</button></c-menu></div></div>
      </article>
      <h2 class="h3 mt">Upozornenia pre administrátora</h2>
      <div class="card pad"><p class="muted sm">Kde a kedy sa administrátor dozvie, že partner poslal obsah na schválenie. Teraz: {{ ntSum }}.</p>
        <label class="check pk"><input type="checkbox" v-model="S.share.notif.app"><i></i><span><b>Vo Wertyze</b><small class="muted">Zvonček v hornej lište s počtom neschválených</small></span></label><label class="check pk"><input type="checkbox" v-model="S.share.notif.mail"><i></i><span><b>E-mailom</b><small class="muted">Pošle e-mail pri každom novom obsahu na schválenie</small></span></label><div class="grid2"><field label="E-mail administrátora" id="nt-m"><input id="nt-m" class="inp" v-model="S.share.notif.mailTo" type="email" inputmode="email" autocomplete="off" spellcheck="false"></field><field label="Pripomenúť, ak obsah čaká dlhšie ako" id="nt-a"><select id="nt-a" class="inp sel" v-model.number="S.share.notif.after"><option :value="4">4 hodiny</option><option :value="24">24 hodín</option><option :value="48">48 hodín</option></select></field></div></div>
      <confirm-dlg v-if="shDel&&shG" :title="'Odstrániť prístup „' + shG.name + '“?'" ok="Odstrániť prístup" @ok="shDelete" @cancel="shDel=null"><p class="sm">Partner prestane môcť používať {{ dtypL(tgtDevs(shG).length) }}. Jeho obsah ostane v zozname vybavených. Zmazanie môžete hneď vrátiť.</p></confirm-dlg>
    </section>
    <section v-if="perm==='schvalenie'" class="mt narrow-set">
      <p class="muted">Obsah od partnerov sa zobrazí až po schválení. Administrátor ho môže len <b>schváliť</b> alebo <b>zamietnuť</b>, nemôže ho upravovať. Schvaľuje sa po snímkach: kým upravená snímka čaká, hrá sa jej posledná schválená verzia.</p>
      <error-state v-if="S.listErr" title="Obsah na schválenie sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Nič sa neschválilo ani nezamietlo.</error-state>
      <loading-state v-else-if="S.listBusy" :n="3" kind="row"></loading-state>
      <empty-state v-else-if="!shQ.length" icon="check" title="Nič nečaká na schválenie" text="Keď partner pošle nový obsah, objaví sa tu a v zvončeku."></empty-state>
      <article class="card pad qcard" v-for="q in (S.listErr||S.listBusy?[]:shQ)" :key="q.id"><button class="qp-btn" @click="prevQ=q" :aria-label="'Zobraziť náhľad: '+q.title"><q-prev :q="q"></q-prev><span class="qp-zoom"><ic n="eye" :s="14"></ic>Zobraziť náhľad</span></button><div class="grow"><b>{{ q.title }}</b><p class="sm">Od: <b>{{ qGroup(q).name }}</b> · {{ q.type }}</p><p class="sm q-area" v-if="qArea(q)">Plocha: {{ qArea(q) }}</p><p class="sm q-when" v-if="qWhen(q)">Zobrazí sa: {{ qWhen(q) }}</p><p class="sm muted">Poslané {{ q.at }} · <ic n="lock" :s="12"></ic> obsah nie je možné upravovať</p><p class="sm bad-t q-lim" v-if="qLim(q).length"><ic n="alert" :s="13"></ic>Mimo limitov zdieľania: {{ qLim(q).join('; ') }}.</p><p class="sm bad-t" v-if="q.h>=S.share.notif.after"><ic n="alert" :s="13"></ic>Čaká viac ako {{ S.share.notif.after }} h</p>
        <div class="row g8 wrap mt"><button class="btn btn-green" @click="approve(q)"><ic n="check" :s="16"></ic>Schváliť</button><button class="btn btn-red" @click="rej=q.id"><ic n="x" :s="16"></ic>Zamietnuť</button></div>
        <div v-if="rej===q.id" class="mt"><field label="Dôvod zamietnutia" id="rj" req :err="reason[q.id]!==undefined&&!reason[q.id].trim()?'Napíšte dôvod, partner ho uvidí.':''"><input id="rj" class="inp req" v-model="reason[q.id]" data-autofocus></field><div class="row g8"><button class="btn btn-red-full" @click="reject(q)">Zamietnuť obsah</button><button class="btn btn-white" @click="rej=null">Späť</button></div></div></div></article>
      <drawer v-if="prevQ" title="Náhľad obsahu partnera" :sub="prevQ.title" @close="prevQ=null"><div class="qp-large"><q-prev :q="prevQ" big></q-prev></div><dl class="dl"><dt>Od</dt><dd>{{ qGroup(prevQ).name }}</dd><dt>Typ</dt><dd>{{ prevQ.type }}</dd><dt>Poslané</dt><dd>{{ prevQ.at }}</dd></dl><p class="sm muted">Ukážka v mierke displeja. Obsah nie je možné upravovať, môžete ho len schváliť alebo zamietnuť.</p><template #foot><button class="btn btn-green" @click="approve(prevQ);prevQ=null"><ic n="check" :s="16"></ic>Schváliť</button><button class="btn btn-white" @click="rej=prevQ.id;prevQ=null">Zamietnuť…</button></template></drawer>
      <h2 class="h3 mt">Vybavené</h2>
      <ul class="alist"><li v-for="(d,i) in S.share.done" :key="i"><div class="grow"><b>{{ d.title }}</b><span class="sm muted">{{ d.from }} · {{ d.at }}<template v-if="d.note"> · {{ d.note }}</template></span></div><st :k="d.res==='ok'?'ok':'down'" :text="d.res==='ok'?'schválené':'zamietnuté'"></st></li></ul>
    </section>
    </div>
  </section>

  <!-- ZARIADENIA -->
  <section v-if="tab==='zariadenia'" class="mt">
    <div class="toolbar"><div class="search-in"><ic n="search" :s="16"></ic><input class="inp" type="search" v-model="devs.q" placeholder="Hľadať zariadenie" aria-label="Hľadať zariadenie" title="Hľadať zariadenie, IP alebo typ"></div><h2 class="h3 grow nw" style="margin:0">Zoznam zariadení <span class="muted sm" v-if="!S.listErr">{{ dtypL(devAll.length) }} · {{ devOnline }} online</span> <help-tip label="Typ zariadenia" text="Typ zariadenia určuje počet obrazoviek, rozlíšenie a dostupné rozloženia v editore. Zariadenie môže mať aj viac displejov."></help-tip></h2><span class="ro-tag" id="dev-ro" v-if="!canCfg" role="status"><ic n="lock" :s="16"></ic>Len na čítanie – zariadenia mení administrátor</span><button class="btn btn-green btn-lg" v-if="canCfg" @click="devs.adding=true;devs.err=''"><ic n="plus" :s="18"></ic>Pridať zariadenie</button></div>
    <form class="card pad mt addsrc" v-if="devs.adding" @submit.prevent="devAdd" novalidate><h2 class="h3">Nové zariadenie</h2><div class="grid3"><field label="Názov" id="dv-n" req :err="devs.err&&!devs.name.trim()?devs.err:''"><input id="dv-n" class="inp req" v-model="devs.name" data-autofocus></field><field label="Typ" id="dv-t"><select id="dv-t" class="inp sel" v-model="devs.typ"><option v-for="t in DTYP" :key="t[0]" :value="t[0]">{{ t[1] }} ({{ t[2] }})</option></select></field><field label="IP adresa" id="dv-i" req :err="devs.err&&devs.name.trim()?devs.err:''" hint="Napríklad 192.168.1.20"><input id="dv-i" class="inp req" v-model="devs.ip" inputmode="decimal" spellcheck="false" autocomplete="off"></field></div><div class="devspec" aria-live="polite"><div class="row g8"><scr-layout :c="typOf(devs.typ)[4]"></scr-layout><b>Parametre typu: {{ typOf(devs.typ)[4].name }}</b></div><dl><div v-for="r in specRows(devs.typ)" :key="r[0]"><dt>{{ r[0] }}</dt><dd>{{ r[1] }}</dd></div></dl><p class="sm muted" v-if="typOf(devs.typ)[4].extra"><ic n="info" :s="14"></ic> {{ typOf(devs.typ)[4].extra }}</p></div><div class="row g8"><button class="btn btn-green" type="submit">Pridať zariadenie</button><button class="btn btn-ghost" type="button" @click="devs.adding=false">Zrušiť</button></div></form>
    <error-state v-if="S.listErr" title="Zariadenia sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Zoznam zariadení sa nezmenil.</error-state>
    <loading-state v-else-if="S.listBusy" :n="5" kind="row"></loading-state>
    <empty-state v-else-if="!devVis.length&&devAll.length" icon="vehicle" title="Žiadne zariadenie nezodpovedá hľadaniu" :q="devs.q.trim()" @reset="devs.q=''"></empty-state>
    <empty-state v-else-if="!devVis.length" icon="vehicle" title="Zatiaľ nemáte žiadne zariadenie" text="Zariadenie je technika s vlastnou adresou (IP), napríklad displej alebo vozidlová jednotka." :action="canCfg?'Pridať zariadenie':null" @action="devs.adding=true;devs.err=''"></empty-state>
    <div class="table-wrap" v-else><table class="wt devt"><colgroup><col style="width:84px"><col style="width:21%"><col style="width:22%"><col style="width:16%"><col style="width:122px"><col style="width:96px"><col style="width:104px"></colgroup><thead><tr><th class="lay-th"><span class="sr">Náhľad rozloženia obrazoviek</span></th><th>Názov</th><th>Typ zariadenia</th><th>Displej</th><th>IP adresa</th><th>Stav</th><th><span class="sr">Akcie</span></th></tr></thead><tbody><tr v-for="d in devVis" :key="d.id" :class="{newr:d.isNew}"><td class="lay-td"><scr-layout :c="typOf(d.typ)[4]"></scr-layout></td><td class="ell-td"><button type="button" class="dev-nm" :id="'dev-nm-'+d.id" :title="'Detail zariadenia a miesta s ním'" :aria-label="'Detail zariadenia '+d.name+': miesta s týmto zariadením'" @click="devs.det=d.id"><b class="ell2">{{ d.name }}</b></button></td><td class="ell-td w3"><span class="ell" :title="typOf(d.typ)[1]">{{ typOf(d.typ)[1] }}</span><small class="muted ell">{{ typOf(d.typ)[4].devL }}</small></td><td class="dsp">{{ typOf(d.typ)[4].dispL.replace(' – pásový (stretched)',' pásový').replace('Bez displeja – len reproduktor','bez displeja') }}<template v-if="typOf(d.typ)[4].res!=='none'"> · {{ typOf(d.typ)[4].resL }}</template></td><td class="nw tab">{{ d.ip }}</td><td><st :k="devSt(d)[0]" :text="devSt(d)[1]"></st></td><td class="nw act-i"><div class="ra"><button v-if="canCfg" class="btn btn-sm btn-ghost ra-i" @click="devEditOpen(d)" :aria-label="'Upraviť zariadenie '+d.name" title="Upraviť zariadenie"><ic n="edit" :s="18"></ic></button><button v-if="canCfg" class="btn btn-sm btn-ghost ra-i ra-del" @click="devs.del=d.id" :aria-label="'Zmazať zariadenie '+d.name" title="Zmazať zariadenie"><ic n="trash" :s="18"></ic></button></div></td></tr></tbody></table></div>
    <!-- 14R2 (bod 8, rozh. 107): detail zariadenia – parametre typu a miesta s týmto zariadením (s prechodom na miesto); pre každého, kto vidí Zariadenia -->
    <drawer v-if="devDet" :title="devDet.name" :sub="typOf(devDet.typ)[1]" @close="devs.det=null;devs.all=false"><div class="form dev-det" id="dev-det">
      <div class="devspec"><div class="row g8"><scr-layout :c="typOf(devDet.typ)[4]"></scr-layout><b>Parametre typu: {{ typOf(devDet.typ)[4].name }}</b></div><dl><div v-for="r in specRows(devDet.typ)" :key="r[0]"><dt>{{ r[0] }}</dt><dd>{{ r[1] }}</dd></div></dl></div>
      <section class="dev-pls" aria-labelledby="dev-pls-h"><h3 class="h3" id="dev-pls-h">Miesta s týmto zariadením <span class="muted sm" id="dev-pls-n">({{ A.num(devPl.length) }})</span></h3><p class="sm muted">Miesta, kde stojí zariadenie typu „{{ typOf(devDet.typ)[1] }}“. Kliknutím otvoríte miesto.</p>
        <p class="sm muted" v-if="!devPl.length">Zariadenie zatiaľ nestojí na žiadnom mieste, ktoré vidíte.</p><ul class="dev-pl" v-else><li v-for="p in (devs.all?devPl:devPl.slice(0,10))" :key="p.id"><a class="linkbtn grow ell" :href="A.href('miesta-'+p.id)" :title="p.name" @click="A.nav($event,()=>A.go('miesta-'+p.id))">{{ p.name }}</a><small class="muted nw" v-if="p.id===devDet.place">toto zariadenie</small><st :k="A.info(p.id).state"></st></li></ul>
        <p v-if="devPl.length>10&&!devs.all"><button type="button" class="btn btn-sm btn-white" id="dev-pls-all" @click="devs.all=true">Zobraziť všetky ({{ A.num(devPl.length) }})</button></p></section>
      <div class="row g8 wrap" v-if="canCfg"><button class="btn btn-white" type="button" id="dev-det-edit" @click="devEditOpen(devDet);devs.det=null"><ic n="edit" :s="16"></ic>Upraviť zariadenie</button></div></div></drawer>
    <drawer v-if="devs.edit" title="Upraviť zariadenie" :sub="devs.edit.orig" @close="devs.edit=null">
      <form class="form" @submit.prevent="devSave" novalidate><field label="Názov" id="de-n" req :err="devs.edit.err&&!devs.edit.name.trim()?devs.edit.err:''"><input id="de-n" class="inp req" v-model="devs.edit.name" data-autofocus maxlength="80"></field>
        <field label="Typ zariadenia" id="de-t"><select id="de-t" class="inp sel" v-model="devs.edit.typ"><option v-for="t in DTYP" :key="t[0]" :value="t[0]">{{ t[1] }} ({{ t[2] }})</option></select></field>
        <field label="IP adresa" id="de-i" req :err="devs.edit.err&&devs.edit.name.trim()?devs.edit.err:''" hint="Napríklad 192.168.1.20"><input id="de-i" class="inp req" v-model="devs.edit.ip" inputmode="decimal" spellcheck="false" autocomplete="off"></field>
        <div class="devspec" aria-live="polite"><div class="row g8"><scr-layout :c="typOf(devs.edit.typ)[4]"></scr-layout><b>Parametre typu: {{ typOf(devs.edit.typ)[4].name }}</b></div><dl><div v-for="r in specRows(devs.edit.typ)" :key="r[0]"><dt>{{ r[0] }}</dt><dd>{{ r[1] }}</dd></div></dl></div>
        <fieldset class="dv-gap" id="de-gap" v-if="joinable(devs.edit.typ)&&devs.edit.gap"><legend>Medzera medzi displejmi <help-tip label="Medzera medzi displejmi" text="Šírka rámov a medzier medzi displejmi nástenky. Na spojenom plátne sa hranica kreslí ako čierny pás v tejto mierke a obsah pod ním nebude vidieť. Prázdne = bez medzery, hranica je prerušovaná čiara."></help-tip></legend>
          <div class="dv-gapr"><field label="Vodorovne" id="de-gh" :err="devs.edit.gErr.h"><input id="de-gh" class="inp" v-model="devs.edit.gap.h" inputmode="decimal" autocomplete="off" placeholder="napr. 8" aria-label="Medzera medzi displejmi – vodorovne"></field><field label="Zvisle" id="de-gv" :err="devs.edit.gErr.v"><input id="de-gv" class="inp" v-model="devs.edit.gap.v" inputmode="decimal" autocomplete="off" placeholder="napr. 8" aria-label="Medzera medzi displejmi – zvisle"></field><field label="Jednotka" id="de-gu"><select id="de-gu" class="inp sel" v-model="devs.edit.gap.u"><option value="mm">mm</option><option value="px">px</option></select></field></div>
          <p class="sm muted">Platí pre všetky zariadenia typu {{ typOf(devs.edit.typ)[4].name }}. Vodorovne = medzi displejmi vedľa seba, zvisle = medzi displejmi pod sebou.</p></fieldset>
        <div class="row g8 wrap"><button class="btn btn-green btn-lg" type="submit">Uložiť</button><button class="btn btn-white btn-lg" type="button" @click="devs.edit=null">Zrušiť</button></div></form></drawer>
    <confirm-dlg v-if="devs.del" :title="'Zmazať zariadenie „' + S.devs.find(d=>d.id===devs.del).name + '“?'" ok="Zmazať" @ok="devRemove" @cancel="devs.del=null"><p class="sm">Prestane sa mu posielať obsah. Zdieľania, ktoré ho obsahujú, o neho prídu. Zmazanie môžete hneď vrátiť.</p></confirm-dlg>
  </section>
</div>`
  };
})();

