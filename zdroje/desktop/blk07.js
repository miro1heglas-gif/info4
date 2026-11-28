
/* Zverejniť obsah na miestach (14d, 14L2): jedna obrazovka Čo · Kedy | Kde (stránka #nasadit) a výber miest. */
(function () {
  const VIEWS = (window.VIEWS = window.VIEWS || {}); const C = window.COMPS;
  /* 14N2 (rozh. 59): terms = termíny { from, to }, rep = opakovanie (A.applyTerms); w.from / w.to ostávajú ako prvý termín (rýchly výber, testy). edPl = playlist, do ktorého editora vedie „Späť na úpravu playlistu“ */
  const fresh = () => { const w = { mode: 'pl', pl: null, comp: [], compName: '', newSlide: null, places: [], when: 'now', terms: [{ from: '', to: '' }], rep: { k: 'none', days: [], tFrom: null, tTo: null, until: null }, noEnd: true, done: null, err: false, busy: false, pre: false, touched: false, size: 'all', later: false, dsel: {}, coll: false, edPl: 0 };
    ['from', 'to'].forEach((k) => Object.defineProperty(w, k, { enumerable: true, configurable: true, get() { return this.terms[0][k]; }, set(v) { this.terms[0][k] = v; } })); return w; };
  window.ICONS.arrl = '<path d="M20 12H4M10 6l-6 6 6 6"/>';
  const prefill = (w, o) => {
    if (o.places) { w.places = [...new Set([...w.places, ...o.places])]; w.pre = o.places.length === 1 ? o.places[0] : false; }
    if (o.disp !== undefined && o.places && o.places.length === 1) { const p = D.PBY[o.places[0]]; if (p && A.disps(p)) w.dsel = Object.assign({}, w.dsel, { [p.dev]: o.disp }); } /* 14i3: predvolený displej z detailu miesta */
    if (o.pl) { w.mode = 'pl'; w.pl = o.pl; w.coll = true; }
    if (o.slide) { w.mode = 'comp'; w.comp = [{ slide: o.slide, sec: 15 }]; w.coll = true; } /* 14L2 (rozh. 41): s predvoleným obsahom je Čo zbalené na vybrané */
  };
  /* stránka #nasadit; rozpracovaný stav sa zachová, kým nepríde nový vstup (miesta, playlist, snímka) */
  A.wizStart = (o = {}) => {
    if (!A.can('publish')) { A.toast('Zverejniť obsah smie moderátor alebo administrátor.', { kind: 'err' }); return; } if (o.places) o = Object.assign({}, o, { places: o.places.filter((id) => A.placeAct(id)) }); /* 14Q7: poistka a rozsah miest účtu */
    const keep = S.wiz && !S.wiz.done; const fromEd = !!(S.r && S.r.name === 'studio' && o.pl);
    /* 14N2 (F, rozh. 62): návrat z editora toho istého playlistu (Späť na úpravu → Uložiť a zverejniť) zachová výber miest, displejov a termínov */
    if (keep && o.pl && !o.places && !o.slide && S.wiz.edPl === o.pl) Object.assign(S.wiz, { mode: 'pl', pl: o.pl, coll: true });
    else { if (!keep || o.places || o.pl || o.slide) S.wiz = fresh(); prefill(S.wiz, o); }
    if (fromEd) S.wiz.edPl = o.pl;
    A.go('nasadit');
  };
  /* vložené hneď za „Zariadenie“, okrajové pojmy ostávajú naspodku (a33 Z20) */
  A.GLOSS = Object.fromEntries(Object.entries(A.GLOSS).flatMap(([k, v]) => (k === 'zariadenie' ? [[k, v], ['viacdisplej', ['Zariadenie s viacerými displejmi', 'Niektoré zariadenia majú viac displejov, napríklad stĺp s horným 43″ a dolným 13″ displejom, obojstranný displej (strana A a B) alebo nástenka 2 × 2. Každý displej môže mať vlastný playlist (pri zverejnení volíte, na ktorý z nich), alebo jeden playlist pre všetky displeje zariadenia s vlastnými snímkami pre každý displej – ten sa zverejní naraz na celé zariadenie. Na nástenke môže byť aj spojené plátno – jeden obraz cez viac displejov, zverejní sa naraz na všetky svoje displeje.']]] : [[k, v]])));
  /* 14h2c (L02/L07): Zverejniť obsah z panela miesta a z hromadného výberu otvára tú istú obrazovku #nasadit s predvybranými miestami; bočný panel zanikol */

  /* 14N2: riadok hľadania s Filtrami; v kompaktnom výbere (Zverejniť) je nad prepínačom Zoznam | Mapa a hľadá aj na mape, inak v stĺpci zoznamu.
     14P3 (rozh. 77): spoločný filter miest (C.PlaceFbar vo v-places.js) – skupina je kritérium v okne Filtre, štítky s ×; „Ďalšie spôsoby výberu“ zanikli */
  const SF = (cond) => `<place-fbar class="fbar pp-sf" v-if="${cond}" v-model:type="type" v-model:st="st" v-model:gids="gids" :base="gbase" :n="list.length"><div class="search-in w100"><ic n="search" :s="16"></ic><input class="inp" type="search" v-model="q" placeholder="Hľadať miesto alebo obec" aria-label="Hľadať miesto"></div></place-fbar>`;
  C.PlacePicker = {
    props: { modelValue: Array, quick: { type: Boolean, default: true }, compact: Boolean, only: { type: Function, default: null } }, emits: ['update:modelValue'], /* 14Q5: only = ponúkajú sa len miesta, ktoré vyhovujú (playlist pre všetky displeje zariadenia) */
    data() { return { q: '', type: '', st: 'all', gids: [], expand: false, mobile: 'list', top: this.modelValue.slice() }; }, /* 14L2: top = výber v čase otvorenia / poslednej zmeny filtra; vybrané sú v zozname navrchu, klikanie ich nepresúva */
    watch: { q() { this.pin(); }, type() { this.pin(); }, st() { this.pin(); }, gids() { this.pin(); }, modelValue() { if (this._own) this._own = false; else this.pin(); /* výber zmenený zvonka (nový vstup do formulára) = nové poradie */ } },
    computed: {
      set() { return new Set(this.modelValue); },
      gbase() { S.v; let b = A.groupBase(this.gids); if (this.only) b = b.filter(this.only); return S.me.seeAll ? b.filter((p) => A.placeAct(p)) : b; }, /* 14Q7: režim „vidí všetko, spravuje vlastné“ – vyberať sa dajú len spravované miesta */
      list() { S.v; let a = this.gbase; if (this.type || this.st !== 'all') a = a.filter((p) => A.placeMatch(p, this.type, this.st)); if (this.q.trim()) a = A.find(a, this.q, 4000); if (this.top.length) { const t = new Set(this.top), h = a.filter((p) => t.has(p.id)); if (h.length) a = h.concat(a.filter((p) => !t.has(p.id))); } return a; },
      none() { S.v; return S.places.filter((p) => A.info(p.id).state === 'none' && (!this.only || this.only(p))); },
      chips() { return (this.expand ? this.modelValue : this.modelValue.slice(0, 3)).map((id) => D.PBY[id]); },
      narrow() { return this.compact || S.w < 1300; },
      /* 14N2 (rozh. 63): Označiť všetky = riadky podľa aktuálneho hľadania a filtra */
      filtered() { return !!(this.q.trim() || this.type || this.st !== 'all' || this.gids.length); },
      kVis() { const s = this.set; let k = 0; for (const p of this.list) if (s.has(p.id)) k++; return k; }
    },
    methods: {
      emit(ids) { this._own = true; this.$emit('update:modelValue', ids); },
      pin() { this.top = this.modelValue.slice(); },
      clr() { this.q = ''; this.type = ''; this.st = 'all'; this.gids = []; this.pin(); },
      toggle(p) { this.emit(this.set.has(p.id) ? this.modelValue.filter((x) => x !== p.id) : [...this.modelValue, p.id]); },
      add(ids) { const s = new Set(this.modelValue); ids.forEach((i) => s.add(i)); this.emit([...s]); },
      remove(id) { this.emit(this.modelValue.filter((x) => x !== id)); },
      unpick(ids) { const r = new Set(ids); this.emit(this.modelValue.filter((x) => !r.has(x))); },
    },
    template: `
<div class="pp" :class="{cp:compact}">
  <div class="pp-top">
  <div class="sel-strip" :class="{none:!modelValue.length}" aria-live="polite">
    <b>Vybrané: {{ A.num(modelValue.length) }}</b><button class="linkbtn clr-sel" v-if="modelValue.length" @click="emit([])">Zrušiť výber</button>
    <ul class="chips-sel" v-if="modelValue.length"><li v-for="p in chips" :key="p.id"><span class="ell" :title="p.name">{{ p.name }}</span><button aria-label="Odstrániť miesto" :title="'Odstrániť '+p.name" @click="remove(p.id)"><ic n="x" :s="14"></ic></button></li><li v-if="!expand && modelValue.length>3"><button class="linkbtn" @click="expand=true">a ďalších {{ modelValue.length-3 }}</button></li><li v-if="expand && modelValue.length>3"><button class="linkbtn" @click="expand=false">Zbaliť</button></li></ul>
    <span class="muted" v-else>Vyberte v zozname alebo na mape.</span>
  </div>
  <div class="quick" v-if="quick"><button class="btn btn-sm btn-white" @click="add(none.map(p=>p.id))"><ic n="ban" :s="16"></ic>Všetky bez priradenia<template v-if="!S.listErr"> ({{ A.num(none.length) }})</template></button><help-tip term="vyber"></help-tip></div>
  </div>
  ${SF('compact')}
  <div class="pp-lh" v-if="compact"><sel-all v-if="!S.listErr&&!S.listBusy" :n="list.length" :k="kVis" :f="filtered" :x="false" what="miesta" @all="add(list.map(p=>p.id))" @none="unpick(list.map(p=>p.id))"></sel-all><div class="chips mob-seg pp-view" role="radiogroup" aria-label="Zobrazenie"><button type="button" v-for="v in [['list','Zoznam'],['map','Mapa']]" :key="v[0]" class="chip" role="radio" :aria-checked="String(mobile===v[0])" :class="{on:mobile===v[0]}" @click="mobile=v[0]">{{ v[1] }}</button></div></div>
  <div class="pp-grid" :class="{two:!narrow}">
    <div class="pp-l" ref="pl" v-show="!narrow||mobile==='list'">
      ${SF('!compact')}
      <sel-all v-if="!compact&&!S.listErr&&!S.listBusy" :n="list.length" :k="kVis" :f="filtered" :x="filtered" what="miesta" @all="add(list.map(p=>p.id))" @none="unpick(list.map(p=>p.id))"></sel-all>
      <error-state v-if="S.listErr" title="Zoznam miest sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Váš výber ostal zachovaný.</error-state>
      <loading-state v-else-if="S.listBusy" :n="6" kind="row"></loading-state>
      <place-list v-else :places="list" :selected="set" :check="true" :q="q.trim()" :only-problems="st==='problem'&&!type&&!gids.length&&!q.trim()" @pick="toggle" @toggle="toggle" @reset="clr"></place-list>
    </div>
    <div class="pp-r" v-show="!narrow||mobile==='map'"><place-map :places="list" :selected="set" :box="true" @pick="toggle" @box="add"></place-map></div>
  </div>
  <seg v-if="narrow&&!compact" class="mob-seg" v-model="mobile" label="Zobrazenie" :items="[['list','Zoznam'],['map','Mapa']]"></seg>
</div>`
  };

  /* rýchle pridanie miesta podľa názvu alebo SNR (1 klik na výsledok), pre krátke toky; plný výber je v PlacePicker */
  C.PlaceAdd = {
    props: { exclude: { type: Array, default: () => [] } }, emits: ['add'],
    data() { return { q: '', hi: 0 }; },
    computed: { res() { S.v; return this.q.trim() ? A.find(S.places, this.q, 8).filter((p) => !this.exclude.includes(p.id)).slice(0, 6) : []; } },
    watch: { q() { this.hi = 0; } },
    methods: {
      pick(p) { if (!p) return; this.$emit('add', p.id); this.q = ''; this.$nextTick(() => this.$refs.i && this.$refs.i.focus()); },
      move(d) { if (this.res.length) this.hi = (this.hi + d + this.res.length) % this.res.length; }
    },
    template: `<div class="padd"><label class="sr" for="padd-q">Pridať miesto podľa názvu alebo SNR</label><div class="search-in"><ic n="search" :s="16"></ic><input id="padd-q" ref="i" class="inp" type="search" v-model="q" placeholder="Pridať miesto (názov alebo SNR)" autocomplete="off" role="combobox" :aria-controls="q.trim()?'padd-res':null" :aria-expanded="String(!!q.trim())" @keydown.enter.prevent="pick(res[hi])" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.esc="q=''"></div>
      <ul class="hf-res padd-res" id="padd-res" role="listbox" aria-label="Nájdené miesta" v-if="q.trim()"><li v-for="(p,i) in res" :key="p.id" role="option" :aria-selected="i===hi"><button type="button" :class="{on:i===hi}" @click="pick(p)"><b class="ell">{{ p.name }}</b><small class="muted">SNR {{ p.snr }}</small></button></li><li class="hf-none muted sm" v-if="!res.length">Žiadne miesto sa nenašlo.</li></ul></div>`
  };

  /* ==== 14Q4 (rozh. 84, č. 143): „Kedy sa playlist zobrazí vo vozidle“ – 6 záložiek, oblasť na mape ťahaním aj z polí, súhrn vetou, Hotovo / Zrušiť ====
     Pracuje na kópii; Hotovo ju odovzdá (emit done), Zrušiť a Esc nič nezmenia. Mapa je spoločná mapa miest (C.PlaceMap, len čítať): nad ňou leží vrstva kreslenia,
     súradnice sa prepočítajú cez jej sx/sy. Kruh: ťah zo stredu po okraj; obdĺžnik: z rohu do rohu. */
  const MLAT = 111320, rnd = (v, n) => +(+v).toFixed(n);
  C.VehCond = {
    props: { value: Object }, emits: ['done', 'close'],
    data() { const v = A.clone(this.value || A.vehEmpty()); return { v, tab: 'veh', map: null, draw: false, drag: null, shape: v.area ? v.area.kind : 'circle', q: '',
      TABS: [['veh', 'Vozidlo', 'vehs'], ['grp', 'Skupina vozidiel', 'groups'], ['line', 'Linka', 'lines'], ['trip', 'Spoj', 'trips'], ['stop', 'Zastávka', 'stops'], ['area', 'Oblasť na mape', 'area']] }; },
    computed: {
      items() { const S0 = D.SND; return { veh: S0.VEHS.map(([n, t]) => ({ id: n, name: n + ' · ' + t })), grp: S0.VGR.map(([k, t]) => ({ id: k, name: t })), line: S0.LINES.map(([n, d]) => ({ id: n, name: 'Linka ' + n + ' → ' + d })), trip: A.vehTrips(), stop: S0.STOPS.map((n) => ({ id: n, name: n })) }[this.tab] || []; },
      list() { const nq = A.nrm(this.q); return this.items.filter((x) => !nq || A.nrm(x.name).includes(nq)); },
      key() { return (this.TABS.find((t) => t[0] === this.tab) || [])[2]; },
      sum() { return A.vehTxt(this.v); },
      mapPlaces() { return S.places.filter((p) => p.type === 'vehicle' || p.type === 'stop').slice(0, 400); },
      /* oblasť (alebo práve ťahaná) v px mapy; závisí od posunu a priblíženia mapy */
      box() { const m = this.map, a = this.drag ? this.drag.a : this.v.area; if (!m || !a) return null; const g = this.geo(); const cx = m.sx(a.lon), cy = m.sy(a.lat);
        const w = a.kind === 'circle' ? 2 * a.r / MLAT * g.sy : a.w / (MLAT * Math.cos(a.lat * Math.PI / 180)) * g.sx, h = a.kind === 'circle' ? w : a.h / MLAT * g.sy; const W = Math.max(10, w), H = Math.max(10, h);
        return { left: (cx - W / 2) + 'px', top: (cy - H / 2) + 'px', width: W + 'px', height: H + 'px' }; }
    },
    mounted() { this._t = null; },
    methods: {
      n(t) { const k = t[2]; return k === 'area' ? (this.v.area ? 1 : 0) : this.v[k].length; },
      has(id) { return this.v[this.key].includes(id); },
      tog(id) { const a = this.v[this.key]; const i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.push(id); },
      go(t) { this.tab = t; this.q = ''; this.draw = false; if (t === 'area') this.$nextTick(() => { this.map = this.$refs.map || null; }); },
      keys(e) { const i = this.TABS.findIndex((t) => t[0] === this.tab); const j = e.key === 'ArrowRight' ? (i + 1) % 6 : e.key === 'ArrowLeft' ? (i + 5) % 6 : e.key === 'Home' ? 0 : e.key === 'End' ? 5 : -1; if (j < 0) return; e.preventDefault(); this.go(this.TABS[j][0]); this.$nextTick(() => { const b = document.getElementById('q4-vt-' + this.TABS[j][0]); b && b.focus(); }); },
      /* px na stupeň (šírka, dĺžka) podľa aktuálneho pohľadu mapy */
      geo() { const m = this.map; return { sx: m.sx(m.clon + 1) - m.sx(m.clon), sy: m.sy(m.clat) - m.sy(m.clat + 1) }; },
      at(e) { const m = this.map, r = m.$refs.box.getBoundingClientRect(), g = this.geo(); const x = e.clientX - r.left, y = e.clientY - r.top; return { x, y, lon: m.clon + (x - m.w / 2) / g.sx, lat: m.clat - (y - m.h / 2) / g.sy }; },
      down(e) { if (!this.map) return; const p = this.at(e); this.drag = { p, a: null }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bez zachytenia */ } },
      move(e) { const d = this.drag; if (!d) return; const q = this.at(e), p = d.p, g = this.geo(); const dx = Math.abs(q.x - p.x), dy = Math.abs(q.y - p.y); if (dx < 4 && dy < 4) { d.a = null; return; }
        d.a = this.shape === 'circle' ? { kind: 'circle', lat: p.lat, lon: p.lon, r: Math.hypot(dx, dy) / g.sy * MLAT } : { kind: 'rect', lat: (p.lat + q.lat) / 2, lon: (p.lon + q.lon) / 2, w: dx / g.sx * MLAT * Math.cos((p.lat + q.lat) / 2 * Math.PI / 180), h: dy / g.sy * MLAT }; },
      up() { const d = this.drag; this.drag = null; if (!d || !d.a) return; this.setArea(d.a); this.draw = false; this.$nextTick(() => { const b = document.getElementById('q4-va-lat'); b && b.focus(); }); },
      setArea(a) { this.v.area = a.kind === 'circle' ? { kind: 'circle', lat: rnd(a.lat, 5), lon: rnd(a.lon, 5), r: Math.max(20, Math.round(a.r)) } : { kind: 'rect', lat: rnd(a.lat, 5), lon: rnd(a.lon, 5), w: Math.max(20, Math.round(a.w)), h: Math.max(20, Math.round(a.h)) }; },
      setShape(k) { this.shape = k; const a = this.v.area; if (a && a.kind !== k) this.setArea(k === 'circle' ? { kind: k, lat: a.lat, lon: a.lon, r: Math.max(a.w, a.h) / 2 } : { kind: k, lat: a.lat, lon: a.lon, w: a.r * 2, h: a.r * 2 }); },
      /* klávesnicová alternatíva: stred a rozmer z polí; neúplná oblasť vznikne s predvoleným stredom (Žilina) a 500 m */
      fld(k, ev) { const t = String(ev.target.value).replace(',', '.').trim(); const n = parseFloat(t); if (t === '' || isNaN(n)) return; const a = Object.assign(this.shape === 'circle' ? { kind: 'circle', lat: 49.2231, lon: 18.7394, r: 500 } : { kind: 'rect', lat: 49.2231, lon: 18.7394, w: 1000, h: 1000 }, this.v.area && this.v.area.kind === this.shape ? this.v.area : {});
        a[k] = k === 'lat' ? Math.max(47.5, Math.min(49.7, n)) : k === 'lon' ? Math.max(16.8, Math.min(22.6, n)) : Math.max(20, Math.min(100000, n)); this.setArea(a); this.show(); },
      show() { const a = this.v.area, m = this.map; if (!a || !m) return; const span = (a.kind === 'circle' ? a.r * 2 : Math.max(a.w, a.h)) / MLAT; m.animateTo(Math.min(110, Math.max(1, 0.5 / Math.max(span, 0.002))), a.lon, a.lat, 0); },
      clearArea() { this.v.area = null; this.draw = false; },
      clearAll() { Object.assign(this.v, A.vehEmpty()); },
      done() { this.$emit('done', A.clone(this.v)); }
    },
    template: `<drawer title="Kedy sa playlist zobrazí vo vozidle" sub="Bez podmienok sa zobrazuje stále. Podmienky z viacerých záložiek platia súčasne." wide @close="$emit('close')">
      <div class="q4-vc" id="q4-vc">
        <div class="q4-vtabs" role="tablist" aria-label="Podmienky zobrazenia vo vozidle" data-rove="own" @keydown="keys"><button v-for="t in TABS" :key="t[0]" type="button" role="tab" class="chip" :id="'q4-vt-'+t[0]" :class="{on:tab===t[0]}" :aria-selected="String(tab===t[0])" :tabindex="tab===t[0]?0:-1" aria-controls="q4-vp" @click="go(t[0])">{{ t[1] }}<span class="q4-vn" v-if="n(t)">{{ t[2]==='area' ? '✓' : n(t) }}</span></button></div>
        <div class="q4-vp" id="q4-vp" role="tabpanel" :aria-labelledby="'q4-vt-'+tab">
          <template v-if="tab!=='area'">
            <fieldset class="q4-trig" v-if="tab==='stop'"><legend>Kedy spustiť pri zastávke</legend><div class="chips" role="radiogroup" aria-label="Kedy spustiť pri zastávke"><button v-for="t in A.VEHTRIG" :key="t[0]" type="button" role="radio" class="chip" :class="{on:v.trig===t[0]}" :aria-checked="String(v.trig===t[0])" :data-trig="t[0]" @click="v.trig=t[0]">{{ t[1] }}</button></div></fieldset>
            <div class="search-in q4-vq" v-if="items.length>8"><ic n="search" :s="16"></ic><input class="inp" type="search" v-model="q" placeholder="Hľadať" :aria-label="'Hľadať v záložke'"></div>
            <sel-all :n="items.length" :k="v[key].length" what="položky" @all="v[key]=items.map((x)=>x.id)" @none="v[key]=[]"></sel-all>
            <ul class="q4-vl"><li v-for="x in list" :key="x.id"><label class="check"><input type="checkbox" :checked="has(x.id)" :data-id="x.id" @change="tog(x.id)"><i></i><span>{{ x.name }}</span></label></li><li class="muted" v-if="!list.length">Nič sa nenašlo.</li></ul>
          </template>
          <template v-else>
            <div class="row g8 wrap q4-vab"><div class="chips" role="radiogroup" aria-label="Tvar oblasti"><button type="button" role="radio" class="chip" id="q4-va-circle" :class="{on:shape==='circle'}" :aria-checked="String(shape==='circle')" @click="setShape('circle')">Kruh</button><button type="button" role="radio" class="chip" id="q4-va-rect" :class="{on:shape==='rect'}" :aria-checked="String(shape==='rect')" @click="setShape('rect')">Obdĺžnik</button></div>
              <button type="button" class="btn btn-white" id="q4-va-draw" :aria-pressed="String(draw)" :class="{on:draw}" @click="draw=!draw"><ic n="edit" :s="16"></ic>{{ draw ? 'Ťahajte po mape…' : 'Nakresliť ťahaním' }}</button>
              <button type="button" class="btn btn-ghost" id="q4-va-clear" v-if="v.area" @click="clearArea"><ic n="trash" :s="16"></ic>Zmazať oblasť</button></div>
            <div class="q4-mapw" :class="{draw}"><place-map ref="map" :places="mapPlaces" :color="false"></place-map><div class="q4-area" v-if="box" :class="shape" :style="box" aria-hidden="true"></div><div class="q4-draw" id="q4-va-layer" v-if="draw" @pointerdown.prevent="down" @pointermove="move" @pointerup="up" @pointercancel="drag=null"></div></div>
            <p class="hint" id="q4-va-how">{{ shape==='circle' ? 'Kruh: ťahajte zo stredu po okraj.' : 'Obdĺžnik: ťahajte z rohu do rohu.' }} Bez myši zadajte stred a rozmer do polí nižšie.</p>
            <div class="q4-vaf" role="group" aria-label="Oblasť číslami"><div class="field"><label for="q4-va-lat">Stred – zemepisná šírka</label><input class="inp" id="q4-va-lat" inputmode="decimal" :value="v.area?v.area.lat:''" placeholder="49,2231" @change="fld('lat',$event)"></div><div class="field"><label for="q4-va-lon">Stred – zemepisná dĺžka</label><input class="inp" id="q4-va-lon" inputmode="decimal" :value="v.area?v.area.lon:''" placeholder="18,7394" @change="fld('lon',$event)"></div>
              <div class="field" v-if="shape==='circle'"><label for="q4-va-r">Polomer v metroch</label><input class="inp" id="q4-va-r" inputmode="numeric" :value="v.area&&v.area.kind==='circle'?v.area.r:''" placeholder="500" @change="fld('r',$event)"></div>
              <template v-else><div class="field"><label for="q4-va-w">Šírka v metroch</label><input class="inp" id="q4-va-w" inputmode="numeric" :value="v.area&&v.area.kind==='rect'?v.area.w:''" placeholder="1000" @change="fld('w',$event)"></div><div class="field"><label for="q4-va-h">Výška v metroch</label><input class="inp" id="q4-va-h" inputmode="numeric" :value="v.area&&v.area.kind==='rect'?v.area.h:''" placeholder="1000" @change="fld('h',$event)"></div></template></div>
            <p class="sm" id="q4-va-txt" role="status">{{ v.area ? 'Oblasť: ' + A.vehAreaTxt(v.area) + ', stred ' + String(v.area.lat).replace('.', ',') + '° s. š., ' + String(v.area.lon).replace('.', ',') + '° v. d.' : 'Oblasť zatiaľ nie je vyznačená.' }}</p>
          </template>
        </div>
        <p class="note info q4-vsum" id="q4-vc-sum" role="status"><ic n="info" :s="18"></ic><span>{{ sum }}</span></p>
      </div>
      <template #foot><button type="button" class="btn btn-ghost" id="q4-vc-reset" v-if="A.vehN(v)" @click="clearAll">Zrušiť všetky podmienky</button><span class="grow"></span><button type="button" class="btn btn-white" id="q4-vc-cancel" @click="$emit('close')">Zrušiť</button><button type="button" class="btn btn-green" id="q4-vc-done" @click="done">Hotovo</button></template>
    </drawer>`
  };

  /* jedna obrazovka Čo · Kde · Kedy */
  C.DeployForm = {
    data() { return { q: '', per: 30, rowPer: 25, preview: 0, sum: false, play: false, rv: 0, top: [], hl: '', vehDlg: false }; },
    created() { this.pin(); },
    computed: {
      w() { return S.wiz; },
      shareOn() { const w = this.w; return !!(w.afterShare && w.afterShare.length && w.done && !w.done.reverted); },
      sizes() { return A.usedSizes(); },
      /* 14f2 (B F2): zoznam playlistov je jedna zastávka Tab (roving): naposledy fokusovaný, inak vybraný, inak prvý */
      plStop() { const s = this.pls.slice(0, this.per); return s.some((p) => p.id === this.rv) ? this.rv : s.some((p) => p.id === this.w.pl) ? this.w.pl : s.length ? s[0].id : 0; },
      hasPl() { return S.playlists.some((p) => p.slides.length && !p.del && A.plOk(p)); },
      pls() { let a = S.playlists.filter((p) => p.slides.length && !p.del && A.plOk(p)); if (this.w.size !== 'all') a = a.filter((p) => A.szHas(p, this.w.size)); if (this.q.trim()) a = A.find(a, this.q, 500); return this.onTop(a); },
      sls() { let a = S.slides.filter((x) => !x.del && A.slOk(x)); if (this.w.size !== 'all') a = a.filter((s) => A.szHas(s, this.w.size)); if (this.q.trim()) a = A.find(a, this.q, 500); return this.onTop(a); },
      /* 14L2 (rozh. 41): Čo je zbalené na vybrané, kým používateľ nepridá ďalšie */
      coll() { const w = this.w; return w.coll && ((w.mode === 'pl' && !!this.plSel) || (w.mode === 'comp' && w.comp.length > 0)); },
      whatId() { return 'dep-what-list'; },
      plSel() { return this.w.pl ? S.playlists[this.w.pl - 1] : null; },
      /* veľkosť displeja miesta = veľkosť playlistu, ktorý tam práve beží (alebo predvoleného) */
      placeSizes() { S.v; const r = new Set(); const d = S.playlists.find((p) => p.def); this.w.places.slice(0, 500).forEach((id) => { if (A.disps(D.PBY[id])) return; /* 14i3: viac-displejové miesta kontroluje voľba displeja */ const pl = A.info(id).pl || d; if (pl) A.szs(pl).forEach((z) => r.add(z)); }); return r; },
      /* 14Q4 (rozh. 84): blok „Vo vozidle“ len pri vozidlovom cieli; podmienky = rozpracované (w.veh), inak naposledy zverejnené s týmto playlistom */
      vehOn() { return A.isVehTarget(this.w.mode === 'pl' ? this.plSel : null, this.w.places); },
      veh() { const w = this.w; if (w.veh) return w.veh; S.v; const a = w.mode === 'pl' && w.pl ? S.assignments.filter((x) => x.pl === w.pl && x.veh).pop() : null; return a ? a.veh : A.vehEmpty(); },
      content() {
        const w = this.w;
        if (w.mode === 'pl' && this.plSel) return { name: this.plSel.name, slides: this.plSel.slides.filter(A.itSl).map((x) => (x.slide ? x : Object.assign({}, x, { slide: x.dflt }))), size: this.plSel.size, sizes: A.szs(this.plSel), span: A.spanOf(this.plSel) ? this.plSel.span : null, isNew: false, all: A.plAll(this.plSel) ? this.plSel : null, touch: !!this.plSel.touch };
        if (w.mode === 'comp' && w.comp.length) return { name: w.compName || this.autoName, slides: w.comp, size: this.common(w.comp)[0], sizes: this.common(w.comp), span: this.spanAll(w.comp), isNew: true };
        if (w.mode === 'new' && w.newSlide) return { name: w.compName || this.autoName, slides: [{ slide: w.newSlide, sec: 15 }], size: A.szs(S.slides[w.newSlide - 1])[0], sizes: A.szs(S.slides[w.newSlide - 1]), span: this.spanAll([{ slide: w.newSlide }]), isNew: true };
        return null;
      },
      autoName() { const w = this.w; const s = w.mode === 'new' ? S.slides[w.newSlide - 1] : w.comp.length ? S.slides[w.comp[0].slide - 1] : null; return s ? 'Nový playlist – ' + s.name.slice(0, 30) : 'Nový playlist'; },
      /* 14N2 (rozh. 59): kontrola každého termínu (A.dateWhy), prekryvu termínov a opakovania; „Bez konca“ len pri jednom termíne */
      one() { return this.w.terms.length === 1; },
      tv() {
        const w = this.w; if (w.when === 'now') return [];
        const out = w.terms.map((x) => { const ne = this.one && w.noEnd, f = A.parse(x.from), t = ne ? 0 : A.parse(x.to); let fe = '', te = ''; if (!x.from.trim()) fe = 'Zadajte začiatok.'; else if (!f) fe = A.dateWhy(x.from, 'DD.MM.RRRR HH:mm, napríklad 24.12.2026 08:00'); if (!ne) { if (!x.to.trim()) te = this.one ? 'Zadajte koniec alebo zaškrtnite „Bez konca“.' : 'Zadajte koniec termínu.'; else if (!t) te = A.dateWhy(x.to, 'DD.MM.RRRR HH:mm'); else if (f && t <= f) te = 'Koniec musí byť po začiatku.'; } return { f, t, fe, te }; });
        out.forEach((a, i) => { if (a.fe || a.te || !a.f) return; const j = out.findIndex((b, k) => k < i && !b.fe && !b.te && b.f && a.f < (b.t || Infinity) && b.f < (a.t || Infinity)); if (j >= 0) a.fe = 'Termín ' + (i + 1) + ' sa prekrýva s termínom ' + (j + 1) + '. Posuňte začiatok alebo koniec.'; });
        return out;
      },
      repOn() { return this.w.when === 'plan' && this.w.rep.k !== 'none'; },
      repE() {
        const r = this.w.rep, e = {}; if (!this.repOn) return e; const tm = /^([01]?\d|2[0-3]):[0-5]\d$/;
        if (r.k === 'week' && !r.days.length) e.days = 'Vyberte aspoň jeden deň v týždni.';
        if (r.tFrom !== null) { if (!tm.test(r.tFrom || '')) e.tf = 'Zadajte čas v tvare HH:mm, napríklad 07:00.'; if (!tm.test(r.tTo || '')) e.tt = 'Zadajte čas v tvare HH:mm, napríklad 09:00.'; else if (!e.tf && r.tFrom.padStart(5, '0') === r.tTo.padStart(5, '0')) e.tt = 'Koniec musí byť iný ako začiatok.'; }
        if (r.until !== null) { const u = A.parse((r.until || '') + ' 23:59'), i = this.tv.reduce((m, x, k) => (x.f && (m < 0 || x.f > this.tv[m].f) ? k : m), -1); if (!u) e.until = A.dateWhy(r.until, 'DD.MM.RRRR'); else if (i >= 0 && u < this.tv[i].f) e.until = this.one ? 'Koniec opakovania musí byť po začiatku termínu.' : 'Koniec opakovania musí byť po začiatku termínu ' + (i + 1) + '.'; }
        return e;
      },
      /* kompatibilný súhrn prvého termínu; err = akákoľvek chyba termínov alebo opakovania */
      window() { const w = this.w; if (w.when === 'now') return { from: Date.now(), to: 0, err: '', fe: '', te: '' }; const a = this.tv[0]; const err = this.tv.map((x) => x.fe || x.te).find(Boolean) || Object.values(this.repE).find(Boolean) || ''; return { from: a.f, to: a.t, fe: a.fe, te: a.te, err }; },
      spans() { return this.w.when === 'now' ? [[this.window.from, 0]] : this.tv.filter((x) => x.f).map((x) => [x.f, x.t || 0]); },
      ok() { return !!this.content && this.w.places.length > 0 && !this.window.err && !this.allMiss.length && !this.allEmpty.length; },
      /* ---- 14Q5 (č. 108): playlist pre všetky displeje ide na celé zariadenie – len miesta so zhodným zariadením, bez výberu displeja; prázdny displej blokuje (oprava chyby č. 12) ---- */
      allDev() { const a = this.content && this.content.all; return a ? a.dev : ''; },
      allOnly() { const d = this.allDev; return d ? (p) => p.dev === d : null; },
      allMiss() { const d = this.allDev; return d ? this.w.places.filter((id) => (D.PBY[id] || {}).dev !== d) : []; },
      allN() { S.v; const d = this.allDev; return d ? S.places.filter((p) => p.dev === d && A.placeAct(p)).length : 0; },
      allEmpty() { const a = this.content && this.content.all; return a ? A.plEmpty(a) : []; },
      /* 14Q1 (dlh): dotyková plocha bez cieľa v zverejňovanom obsahu (neblokuje, ako v editore) */
      touchIss() { S.v; const c = this.content; if (!c || !A.slTouchIssues) return []; const pl = c.all || (this.w.mode === 'pl' && this.plSel); if (pl && !pl.touch) return []; const out = []; (pl ? A.plItems(pl) : c.slides).forEach((x) => { const sl = S.slides[x.slide - 1]; if (sl && !out.some((o) => o.id === sl.id)) A.slTouchIssues(sl).forEach((t) => out.push({ id: sl.id, t: '„' + sl.name + '“: ' + t })); }); return out; },
      /* 14f2 (B F4): kam sa presunie fokus po kliknutí na neaktívne Zverejniť: obsah, miesta, dátum (v sekcii Kedy) */
      need() { return !this.content ? ['.dep-scroll [data-rv][tabindex="0"]', '.dep-tool input[type=search]', '.dep-scroll button', '.dep-more'] : !this.w.places.length ? ['.pp input[type=search]', '.pl-sc .pl-main[tabindex="0"]'] : ['.dep-when .dtp-in', '.dep-when input']; },
      why() { const w = this.w; if (!this.content) return { pl: 'Vyberte playlist.', comp: 'Vyberte aspoň jednu snímku.', new: 'Vytvorte novú snímku.' }[w.mode]; /* text podľa toho, čo formulár (stránka alebo panel) naozaj ponúka */ if (!w.places.length) return 'Vyberte aspoň jedno miesto.'; if (this.window.err) return 'Opravte dátum a čas.'; if (this.allEmpty.length) return 'Displej „' + this.allEmpty[0].name + '“ nemá žiadnu snímku.'; if (this.allMiss.length) return A.n(this.allMiss.length, 'vybrané miesto') + (this.allMiss.length === 1 ? ' má' : ' majú') + ' iné zariadenie.'; return ''; },
      /* konflikty cez všetky termíny; s opakovaním sa doterajšie priradenie nenahrádza, len prekryje (kind over) */
      rows() { S.v; const w = this.w; const sp = this.spans, ov = this.repOn; return w.places.map((id) => { const t = this.targets(id); const seen = new Set(); return { p: D.PBY[id], t, c: t.flatMap((di) => sp.flatMap(([f, to]) => A.conflicts(id, f, to, di)).filter((c) => !seen.has(c.a) && seen.add(c.a)).map((c) => Object.assign({ d: di }, c, ov ? { kind: 'over' } : {}))) }; }); },
      /* 14i3: viac-displejové zariadenia vo výbere: pre každý typ zariadenia voľba displeja (predvolene podľa veľkosti playlistu) */
      /* 14O1 (rozh. 67): obsah pre spojené plátno ide na všetky svoje displeje naraz (jeden blok v náhľade, bez voľby); nástenka bez spojeného obsahu = výber ľubovoľných displejov */
      multi() { const g = {}; this.w.places.forEach((id) => { const p = D.PBY[id], ds = A.disps(p); if (ds) (g[p.dev] = g[p.dev] || { dev: p.dev, name: A.devName(p), disps: ds, n: 0 }).n++; }); return Object.values(g).map((m) => { if (m.dev === this.allDev) return Object.assign(m, { all: true, v: 'all', sp: null, sel: m.disps.map((d) => d.i), many: false, opts: [], bad: [] }); const sp = this.spanFor(m.dev), v = sp ? 'span' : this.choice(m), sz = this.content ? this.content.sizes : null, all = m.disps.map((d) => d.i), sel = sp ? sp.d : v === 'all' ? all : [].concat(v);
        const jn = !!(window.PWDEV && PWDEV.join(m.dev)); /* nástenka: očíslované prepínače displejov v náhľade (ľubovoľná podmnožina, aj z klávesnice) + Všetky */
        return Object.assign(m, { v, sp, sel, many: jn, opts: sp ? [] : (jn ? [] : m.disps.map((d) => ({ v: d.i, t: d.short }))).concat({ v: 'all', t: m.disps.length > 2 ? 'Všetky' : m.disps[0].short.startsWith('Strana') ? 'Obe' : 'Oba' }), bad: sz && !sp ? m.disps.filter((d) => sel.includes(d.i) && !sz.includes(d.size)) : [] }); }); },
      /* spojené plátno obsahu na miestach s iným zariadením (zobrazí sa zmenšené na jednom displeji) */
      spanMiss() { const c = this.content; if (!c || !c.span) return 0; return this.w.places.filter((id) => (D.PBY[id] || {}).dev !== c.span.dev).length; },
      conflictN() { return this.rows.filter((r) => r.c.length).length; },
      pagedRows() { return this.rows.slice(0, this.rowPer); },
      previewSlide() { return this.content ? A.plView(this.content, S.slides[this.content.slides[Math.min(this.preview, this.content.slides.length - 1)].slide - 1]) : null; },
      /* 14N2: súhrn termínov a opakovania, napr. „3 termíny od 01.12.2026 07:00 · každý pracovný deň 7:00–9:00 do 31. 12. 2026“ */
      whenText() { const w = this.w; if (w.when === 'now') return 'hneď'; const n = w.terms.length, f0 = Math.min(...this.spans.map((x) => x[0])), r = this.repOn ? A.repTxt(w.rep, this.tv[0].f) : '';
        const t = n === 1 ? (A.parse(w.from) ? 'od ' + w.from.trim() : 'od …') + (w.noEnd ? (r ? '' : ', bez konca') : A.parse(w.to) ? ' do ' + w.to.trim() : '') : n + (n < 5 ? ' termíny' : ' termínov') + (isFinite(f0) ? ' od ' + A.fmt(f0) : ''); return t + (r ? ' · ' + r : ''); },
      whenShort() { const w = this.w; if (w.when === 'now') return 'Hneď'; const n = w.terms.length; return (n > 1 ? n + (n < 5 ? ' termíny' : ' termínov') : A.parse(w.from) ? 'od ' + w.from.trim().slice(0, 10) : 'Naplánované') + (this.repOn ? ' · ' + { day: 'denne', work: 'Po–Pi', week: 'týždenne', month: 'mesačne' }[w.rep.k] : ''); },
      termsTxt() { return this.spans.map(([f, t]) => A.fmt(f) + ' – ' + (t ? A.fmt(t) : 'bez konca')); },
      /* 14N2 (A, rozh. 58): čo ďalej – jedna veta podľa prvého chýbajúceho kroku (rovnaké poradie ako need: obsah, miesta, dátum) */
      nexts() { const w = this.w; return [{ k: 'what', t: w.mode === 'new' ? 'Vytvorte novú snímku v časti Čo – potom vyberte miesta.' : w.mode === 'comp' ? 'Vyberte aspoň 1 snímku v časti Čo – potom vyberte miesta.' : 'Vyberte playlist v časti Čo – potom vyberte miesta.', b: 'Vybrať obsah' }, { k: 'where', t: 'Vyberte aspoň 1 miesto v časti Kde – potom môžete zverejniť.', b: 'Vybrať miesta' }, { k: 'when', t: 'Opravte dátum a čas v časti Kedy – potom môžete zverejniť.', b: 'Opraviť' }, { k: 'ok', t: 'Všetko je vybrané. Skontrolujte zhrnutie a zverejnite.', b: '' }]; },
      next() { return this.nexts[!this.content ? 0 : !this.w.places.length ? 1 : this.window.err ? 2 : 3]; },
      /* 14N2 (E, rozh. 62): prehrávanie zo Zhrnutia – zverejňovaný obsah ako playlist; podľa typu zariadenia vybraných miest všetky displeje v rozložení zariadenia
         (na vybraných displejoch zverejňovaný obsah, na ostatných to, čo tam beží dnes, inak Bez obsahu) */
      simPl() { const c = this.content; return c ? (this.w.mode === 'pl' && this.plSel) || { id: 0, name: c.name, size: c.size, span: c.span || undefined, slides: c.slides.map((x) => ({ slide: x.slide, sec: x.sec || 15 })) } : null; },
      simDevs() {
        const g = new Map(); const c = this.content; if (!c) return [];
        this.w.places.slice(0, 500).forEach((id) => { const p = D.PBY[id], ds = A.disps(p); const k = ds ? p.dev : 'one'; if (g.has(k)) return; const t = this.targets(id);
          const sp = ds ? this.spanFor(p.dev) : null; g.set(k, { k, name: ds ? A.devName(p) : 'Jeden displej', place: p.name, dev: ds ? p.dev : '', span: sp ? sp.d : null, disps: ds ? ds.map((d) => { const mine = t.includes(d.i); const al = mine && p.dev === this.allDev ? c.all : null; const pl = al ? A.plD(al, d.i) : mine ? null : A.plD(A.info(id, d.i).pl, d.i); /* aj bežiaci playlist pre všetky displeje = snímky toho displeja */ return { i: d.i, name: al ? A.dLabel(p.dev, d.i) : d.name, size: d.size, mine, pl, mir: !!(al && al.mirror && d.i === 1) }; }) : [{ i: 0, name: 'Displej ' + c.size, size: c.size, mine: true, pl: null }] }); });
        return [...g.values()];
      },
      edBack() { const w = this.w; return !!w.edPl && w.mode === 'pl' && w.pl === w.edPl; },
    },
    watch: { 'w.mode'() { this.q = ''; this.per = 30; this.pin(); }, q() { this.pin(); }, 'w.size'() { this.pin(); }, w() { this.pin(); } },
    methods: {
      /* 14i3: predvoľba displeja: playlist pokrýva práve jeden displej → ten, inak všetky */
      choice(m) { const v = this.w.dsel[m.dev]; if (v !== undefined) return v; const c = this.content; const hit = c ? m.disps.filter((d) => c.sizes.includes(d.size)) : []; return hit.length === 1 ? hit[0].i : 'all'; },
      targets(id) { const p = D.PBY[id], ds = A.disps(p); if (!ds) return [0]; if (p.dev === this.allDev) return ds.map((d) => d.i); /* 14Q5: všetky displeje zariadenia naraz */ const sp = this.spanFor(p.dev); if (sp) return sp.d.slice(); const v = this.choice({ dev: p.dev, disps: ds }); return v === 'all' ? ds.map((d) => d.i) : [].concat(v); },
      spanFor(dev) { const c = this.content; return c && c.span && c.span.dev === dev ? A.span(c.span) : null; },
      /* spoločné spojené plátno vybraných snímok (všetky pre to isté), inak null */
      spanAll(xs) { const s0 = S.slides[xs[0].slide - 1]; const k = (s) => (s && A.spanOf(s) ? s.span.dev + ':' + s.span.d.join(',') : ''); return s0 && k(s0) && xs.every((x) => k(S.slides[x.slide - 1]) === k(s0)) ? s0.span : null; },
      sizeBad(p) { return this.placeSizes.size > 0 && !A.szs(p).some((z) => this.placeSizes.has(z)); },
      /* 14h1: veľkosti miest, ktoré playlist nepokrýva (len čiastočné nepokrytie, úplne iná veľkosť je sizeBad) */
      sizeGap(p) { return [...this.placeSizes].filter((z) => !A.szHas(p, z)); },
      /* spoločné veľkosti snímok (nový playlist z viacerých snímok), inak veľkosti prvej */
      common(sl) { const f = A.szs(S.slides[sl[0].slide - 1]); const c = f.filter((z) => sl.every((x) => A.szHas(S.slides[x.slide - 1], z))); return c.length ? c : f; },
      /* poradie vybraných navrchu sa určí pri otvorení, zmene hľadania, veľkosti a spôsobu; počas klikania neskáče */
      pin() { const w = this.w; this.top = w ? (w.mode === 'pl' ? (w.pl ? [w.pl] : []) : w.mode === 'comp' ? w.comp.map((x) => x.slide) : []) : []; },
      onTop(a) { const t = this.top; if (!t.length) return a; const h = t.map((id) => a.find((x) => x.id === id)).filter(Boolean); return h.length ? h.concat(a.filter((x) => !t.includes(x.id))) : a; },
      more() { this.w.coll = false; this.pin(); this.$nextTick(() => { const b = document.querySelector('.dep-tool input[type=search]'); b && b.focus(); }); },
      pickPl(p) { this.w.pl = p.id; },
      inComp(id) { return this.w.comp.findIndex((x) => x.slide === id); },
      togSlide(s) { const i = this.inComp(s.id); if (i >= 0) this.w.comp.splice(i, 1); else this.w.comp.push({ slide: s.id, sec: 15 }); },
      mv(i, d) { const c = this.w.comp; const j = i + d; if (j < 0 || j >= c.length) return; [c[i], c[j]] = [c[j], c[i]]; },
      newSlide() { S.edRet = 'nasadit'; A.go('snimka-new'); },
      planOn() { const w = this.w; w.when = 'plan'; if (!w.from) { const d = new Date(Date.now() + 36e5); d.setMinutes(0); w.from = A.fmt(d.getTime()); } },
      /* 14N2: nový termín o týždeň (alebo hneď po predošlom, ak je dlhší) neskôr, s rovnakými časmi; s viac termínmi má každý koniec */
      addTerm() { const w = this.w; const l = this.tv[this.tv.length - 1] || {}; const f = l.f || Date.now() + 36e5, t = l.t || f + 36e5 * 2; const sh = Math.max(7, Math.ceil((t - f) / 864e5) + 1) * 864e5;
        if (this.one && w.noEnd) { w.noEnd = false; if (!A.parse(w.to)) w.to = A.fmt(t); } w.terms.push({ from: A.fmt(f + sh), to: A.fmt(t + sh) }); const i = w.terms.length - 1; this.$nextTick(() => { const e = document.getElementById('f-from-' + i); e && e.focus(); }); },
      delTerm(i) { const w = this.w; w.terms.splice(i, 1); this.$nextTick(() => { const e = document.getElementById(i && w.terms.length > 1 ? 'f-from-' + Math.min(i, w.terms.length - 1) : 'f-from'); e && e.focus(); }); },
      setRep(k) { const r = this.w.rep; r.k = k; if (k === 'week' && !r.days.length) { const f = this.tv[0] && this.tv[0].f; r.days = [new Date(f || Date.now()).getDay()]; } /* predvolený deň = deň začiatku */ },
      togDay(d) { const a = this.w.rep.days; const i = a.indexOf(d); if (i >= 0) a.splice(i, 1); else a.push(d); },
      togWin(on) { const r = this.w.rep; if (on) { r.tFrom = '07:00'; r.tTo = '09:00'; } else { r.tFrom = null; r.tTo = null; } },
      setUntil(on) { const r = this.w.rep; if (!on) { r.until = null; return; } const f = Math.max(Date.now(), ...this.tv.map((x) => x.f || 0)); const d = new Date(f); r.until = A.fmtD(new Date(d.getFullYear(), d.getMonth() + 1, 0).getTime()); /* predvolene koniec mesiaca posledného termínu */ },
      /* 14N2 (F): do editora playlistu bez straty výberu; návrat cez Uložiť a zverejniť alebo menu výber zachová */
      editPl() { const w = this.w; w.edPl = w.pl; A.go('studio-' + w.pl); },
      /* 14O1 (A, rozh. 66): tlačidlo v banneri čo ďalej cieľovú časť posunie do zorného poľa, presunie do nej fokus a na 1,5 s zvýrazní jej rám (pri obmedzenom pohybe bez pulzu) */
      goNext() { const k = this.next.k; A.focusNeed(this.need); this.hl = ''; clearTimeout(this._hlT); this.$nextTick(() => { this.hl = k; this._hlT = setTimeout(() => { this.hl = ''; }, 1500); }); },
      /* 14N2 (D): klik na displej v náhľade zariadenia pridá/odoberie displej (aspoň jeden ostáva); oba = 'all' */
      devC: (id) => window.PWDEV.byId(id),
      /* 14R3 (bod 9): čo dnes beží na každom displeji zariadenia (rovnaké riadky ako panel miesta, A.dispRows) */
      nowTxt(m) { S.v; const ids = this.w.places.filter((id) => (D.PBY[id] || {}).dev === m.dev); const one = (id) => (A.dispRows(D.PBY[id]) || []).map((r) => r.short + ': ' + (r.inf.pl ? r.inf.pl.name : 'bez priradenia')).join(' · ');
        const v = [...new Set(ids.slice(0, 200).map(one))]; return v.length === 1 ? 'teraz beží – ' + v[0] : 'na miestach beží rôzny obsah – podrobne v Zhrnutí a náhľade.'; },
      allRep(dev) { return this.rows.filter((r) => r.p.dev === dev && r.c.length).length; },
      /* 14Q4: podmienky vo vozidle – Hotovo ich zapíše do rozpracovaného zverejnenia, Zrušiť nič nezmení; fokus sa vráti na tlačidlo */
      vehDone(v) { this.w.veh = v; this.vehClose(); }, vehClose() { this.vehDlg = false; this.$nextTick(() => { const b = document.getElementById('q4-veh-open'); b && b.focus(); }); },
      togD(m, i) { if (m.sp || m.all) return; const cur = m.sel; const n = cur.includes(i) ? (cur.length > 1 ? cur.filter((x) => x !== i) : cur) : cur.concat(i).sort((a, b) => a - b); this.w.dsel[m.dev] = n.length >= m.disps.length ? 'all' : n.length === 1 ? n[0] : n; }, /* 14O1: viac displejov nástenky = pole */
      preset(k) { const d = new Date(); const w = this.w; w.when = 'plan'; w.noEnd = false; if (k === 'day') { w.from = A.fmt(Date.now()); w.to = A.fmt(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59).getTime()); } else if (k === 'week') { w.from = A.fmt(Date.now()); w.to = A.fmt(Date.now() + 7 * 864e5); } else if (k === '30') { w.from = A.fmt(Date.now()); w.to = A.fmt(Date.now() + 30 * 864e5); } else if (k === 'xmas') { const y = d.getMonth() > 11 ? d.getFullYear() + 1 : d.getFullYear(); w.from = '24.12.' + y + ' 00:00'; w.to = '26.12.' + y + ' 23:59'; } },
      askPub() { const n = this.w.places.length; if (n <= 100) { this.publish(); return; } S.cfm = { title: 'Zverejniť na ' + A.loc(n) + '?', text: 'Obsah „' + this.content.name + '“ sa zobrazí na ' + A.loc(n) + ' (' + this.whenText + ')' + (this.conflictN ? (this.repOn ? ' a na ' + A.loc(this.conflictN) + ' v čase opakovania prekryje doterajšie priradenie' : ' a na ' + A.loc(this.conflictN) + ' nahradí doterajšie priradenie') : '') + '. Zverejnenie môžete hneď po dokončení vrátiť jedným klikom.', ok: 'Zverejniť na ' + A.loc(n), cancel: 'Späť', run: () => this.publish() }; },
      async publish(later) {
        const w = this.w; w.err = false; w.busy = true; w.later = later === true; await new Promise((r) => setTimeout(r, 750));
        if (!A.save()) { w.busy = false; w.err = true; return; }
        const c = this.content; let plId = w.pl; let created = null;
        if (c.isNew) { const pl = { id: S.playlists.length + 1, name: (w.compName || this.autoName).trim() || 'Nový playlist', size: c.size, sizes: c.sizes.slice(), def: false, loop: true, slides: c.slides.map((x) => ({ slide: x.slide, sec: x.sec || 15 })), span: c.span ? A.clone(c.span) : undefined, created: Date.now(), author: A.meName() }; S.playlists.push(pl); plId = pl.id; created = pl; }
        const conf = w.later || this.repOn ? 0 : this.conflictN; /* 14k1 (A N2): počet nahradených priradení sa zachytí pred A.apply, inak by ukazoval nové priradenia */
        const undo = A.applyTerms(w.places, plId, this.spans, this.repOn ? A.clone(w.rep) : null, (id) => this.targets(id), w.later); /* 14N2: všetky termíny, opakovanie */
        if (this.vehOn) { const vv = A.clone(this.veh); (undo.added || []).forEach((x) => { x.veh = A.clone(vv); }); } /* 14Q4: podmienky vo vozidle sa uložia so zverejnením (na priradenia) */
        w.busy = false; w.done = { pl: plId, veh: this.vehOn ? A.vehTxt(this.veh) : '', n: w.places.length, undo, created, conf, when: this.whenText, name: S.playlists[plId - 1].name, later: w.later };
        A.toast(w.later ? 'Uložené na neskôr (' + A.n(w.places.length, 'miesto') + '), zatiaľ sa nezobrazuje.' : 'Zverejnené (' + A.n(w.places.length, 'miesto') + ').');
      },
      revert() { const w = this.w; if (!w.done || w.done.reverted) return; A.undoApply(w.done.undo); if (w.done.created) { const i = S.playlists.indexOf(w.done.created); if (i === S.playlists.length - 1) S.playlists.pop(); } w.done.reverted = true; A.toast('Zverejnenie sa vrátilo späť.'); },
      again() { S.wiz = null; A.wizStart(); },
      close() { A.wizCancel('nasadit'); },
      seeNow() { S.ctx.teraz = 'all'; A.go('teraz'); },
      goShare() { A.shBlanks(this.w.afterShare); A.go('zdielanie-new'); }, /* 14M (F): voľné úseky označené v editore playlistu na zdieľanie */
      seeWaiting() { S.ctx.places = { st: 'notup' }; A.go('miesta'); }
    },
    template: `
<div class="wz wz1 dep" v-if="w">
  <template v-if="!w.done">
  <section class="wz-body" :class="{wb:!!conflictN}">
    <banner v-if="w.err" kind="err" @retry="publish">Zverejnenie sa nepodarilo, spojenie so serverom vypadlo. Nič sa nezmenilo, vaše nastavenia ostali zachované.</banner>
    <div class="dep-cols">
      <div class="dep-lc">
      <section class="dep-c dep-what fsec" :class="{'dep-hl':hl==='what'}" aria-labelledby="dep-h-what">
        <div class="fs-h"><h2 class="fs-t" id="dep-h-what">Čo <help-tip term="nasadit"></help-tip></h2><p class="fs-d">Vyberte, čo sa má zobraziť na displejoch.</p></div>
        <template v-if="coll">
          <ul class="pick-l dep-sel" id="dep-what-list" aria-label="Vybraný obsah" v-if="w.mode==='pl'"><li><div class="prow sel"><span class="tthumb" aria-hidden="true"><pl-thumb :pl="plSel"></pl-thumb></span><span class="pr-b"><b class="ell" :title="plSel.name">{{ plSel.name }}</b><span class="sm muted ell">{{ A.szTxt(plSel) }} · {{ A.n(A.plN(plSel),'snímka') }} · {{ A.dur(A.plSecs(plSel)) }}</span></span><span class="pr-st"><span class="size-bad" v-if="sizeBad(plSel)" :title="'Na vybraných miestach beží displej '+[...placeSizes].join(', ')"><ic n="alert" :s="14"></ic>Iná veľkosť</span><st :k="A.plState(plSel)"></st></span><span class="pr-ck"><ic n="check" :s="18"></ic></span></div></li></ul>
          <div class="strip dep-sel" id="dep-what-list" v-else><div class="strip-h"><b>Vybrané snímky a ich poradie ({{ w.comp.length }})</b><label class="strip-n"><span>Názov nového playlistu</span><input class="inp" v-model="w.compName" :placeholder="autoName" aria-label="Názov nového playlistu"></label></div>
            <ol class="strip-l"><li v-for="(x,i) in w.comp" :key="x.slide"><div class="st-th"><div class="dwrap"><disp :slide="S.slides[x.slide-1]" :size="S.slides[x.slide-1].size"></disp></div></div><span class="ell sm" :title="S.slides[x.slide-1].name">{{ S.slides[x.slide-1].name }}</span><div class="row g4"><button class="icon-btn sq sm" aria-label="Posunúť doľava" :disabled="i===0" @click="mv(i,-1)"><ic n="chl" :s="16"></ic></button><label class="secs"><input type="number" min="3" max="300" v-model.number="x.sec" :aria-label="'Trvanie snímky '+(i+1)+' v sekundách'"><span>s</span></label><button class="icon-btn sq sm" aria-label="Posunúť doprava" :disabled="i===w.comp.length-1" @click="mv(i,1)"><ic n="chr" :s="16"></ic></button><button class="icon-btn sq sm" aria-label="Odstrániť snímku" @click="w.comp.splice(i,1)"><ic n="x" :s="16"></ic></button></div></li></ol></div>
          <div class="dep-morerow"><button type="button" class="btn btn-white dep-more" aria-expanded="false" aria-controls="dep-what-list" @click="more"><ic :n="w.mode==='pl'?'layers':'plus'" :s="16"></ic>{{ w.mode==='pl'?'Vybrať iný playlist':'Pridať ďalšie' }}</button><button type="button" class="linkbtn dep-edpl" v-if="w.mode==='pl'&&!edBack" @click="editPl"><ic n="edit" :s="16"></ic>Upraviť playlist</button></div>
        </template>
        <template v-else>
        <seg class="seg-n" :model-value="w.mode" @update:modelValue="w.mode=$event" label="Spôsob výberu obsahu" :items="[['pl','Hotový playlist'],['comp','Poskladať zo snímok'],['new','Vytvoriť novú snímku']]"></seg>
        <div class="dep-tool" v-if="w.mode!=='new'"><div class="search-in"><ic n="search" :s="16"></ic><input class="inp" type="search" v-model="q" :placeholder="w.mode==='pl'?'Hľadať playlist':'Hľadať snímku'" aria-label="Hľadať obsah"></div><label class="dep-size"><span class="sr">Veľkosť displeja</span><select class="inp sel" v-model="w.size" aria-label="Veľkosť displeja"><option value="all">Všetky veľkosti</option><option v-for="s in sizes" :key="s" :value="s">{{ s }}</option></select></label></div>
        <div class="dep-scroll" v-if="w.mode==='pl'">
          <empty v-if="!pls.length&&!hasPl" icon="layers" title="Zatiaľ nemáte žiadny playlist" text="Playlist je poradie snímok, ktoré sa striedajú na displeji. Vytvorte prvý a zverejnite ho na miestach." action="Nový playlist" @action="A.go('studio-new')"></empty>
          <empty v-else-if="!pls.length" icon="layers" title="Žiadny playlist nevyhovuje" text="Zmeňte veľkosť displeja alebo hľadaný výraz."></empty>
          <ul class="pick-l" aria-label="Playlisty" @keydown="A.rovingKeys"><li v-for="p in pls.slice(0,per)" :key="p.id"><button class="prow" data-rv :tabindex="p.id===plStop?0:-1" @focus="rv=p.id" :class="{sel:w.pl===p.id}" :aria-pressed="w.pl===p.id" @click="pickPl(p)"><span class="tthumb" aria-hidden="true"><pl-thumb :pl="p"></pl-thumb></span><span class="pr-b"><b class="ell" :title="p.name">{{ p.name }}</b><span class="sm muted ell">{{ A.szTxt(p) }} · {{ A.n(A.plN(p),'snímka') }} · {{ A.dur(A.plSecs(p)) }}</span></span><span class="pr-st"><span class="size-bad" v-if="sizeBad(p)" :title="'Na vybraných miestach beží displej '+[...placeSizes].join(', ')"><ic n="alert" :s="14"></ic>Iná veľkosť</span><st :k="A.plState(p)"></st></span><span class="pr-ck" v-if="w.pl===p.id"><ic n="check" :s="18"></ic></span></button></li></ul>
          <div class="more" v-if="pls.length>per"><button class="btn btn-white" @click="per+=30">Zobraziť ďalšie ({{ A.num(pls.length-per) }})</button></div>
        </div>
        <div class="dep-morerow" v-if="w.mode==='pl'&&plSel&&!edBack"><button type="button" class="linkbtn dep-edpl" @click="editPl"><ic n="edit" :s="16"></ic>Upraviť playlist „{{ plSel.name.slice(0,40) }}“</button></div>
        <div class="dep-scroll" v-if="w.mode==='comp'">
          <sel-all v-if="sls.length" :n="sls.length" :k="sls.filter((x)=>inComp(x.id)>=0).length" :f="!!q.trim()||w.size!=='all'" what="snímky" @all="sls.forEach((x)=>{ if(inComp(x.id)<0) w.comp.push({slide:x.id,sec:15}); })" @none="w.comp=w.comp.filter((c)=>!sls.some((x)=>x.id===c.slide))"></sel-all>
          <div class="cgrid sm"><button v-for="s in sls.slice(0,per)" :key="s.id" class="ccard" :class="{sel:inComp(s.id)>=0}" :aria-pressed="inComp(s.id)>=0" @click="togSlide(s)"><span class="cc-th"><div class="dwrap" aria-hidden="true"><disp :slide="s" :size="s.size"></disp></div><span class="cc-ck" v-if="inComp(s.id)>=0">{{ inComp(s.id)+1 }}</span></span><span class="cc-b"><b class="ell2" :title="s.name">{{ s.name }}</b><span class="sm muted">{{ A.szTxt(s) }}</span></span></button></div>
          <div class="more" v-if="sls.length>per"><button class="btn btn-white" @click="per+=30">Zobraziť ďalšie ({{ A.num(sls.length-per) }})</button></div>
          <div class="strip" v-if="w.comp.length"><div class="strip-h"><b>Poradie snímok ({{ w.comp.length }})</b><label class="strip-n"><span>Názov nového playlistu</span><input class="inp" v-model="w.compName" :placeholder="autoName" aria-label="Názov nového playlistu"></label></div>
            <ol class="strip-l"><li v-for="(x,i) in w.comp" :key="x.slide"><div class="st-th"><div class="dwrap"><disp :slide="S.slides[x.slide-1]" :size="S.slides[x.slide-1].size"></disp></div></div><span class="ell sm" :title="S.slides[x.slide-1].name">{{ S.slides[x.slide-1].name }}</span><div class="row g4"><button class="icon-btn sq sm" aria-label="Posunúť doľava" :disabled="i===0" @click="mv(i,-1)"><ic n="chl" :s="16"></ic></button><label class="secs"><input type="number" min="3" max="300" v-model.number="x.sec" :aria-label="'Trvanie snímky '+(i+1)+' v sekundách'"><span>s</span></label><button class="icon-btn sq sm" aria-label="Posunúť doprava" :disabled="i===w.comp.length-1" @click="mv(i,1)"><ic n="chr" :s="16"></ic></button><button class="icon-btn sq sm" aria-label="Odstrániť snímku" @click="w.comp.splice(i,1)"><ic n="x" :s="16"></ic></button></div></li></ol></div>
        </div>
        <div v-if="w.mode==='new'" class="newbox dep-scroll">
          <div v-if="!w.newSlide" class="center-box"><span class="empty-ic big"><ic n="image" :s="30"></ic></span><h3 class="h3">Vytvorte snímku priamo tu</h3><p class="muted">Otvorí sa editor snímky. Po uložení sa vrátite sem.</p><button class="btn btn-green btn-lg" @click="newSlide"><ic n="plus" :s="20"></ic>Vytvoriť snímku</button></div>
          <div v-else class="row g16 wrap"><div class="nb-th"><div class="dwrap"><disp :slide="S.slides[w.newSlide-1]" :size="S.slides[w.newSlide-1].size"></disp></div></div><div class="col g8"><h3 class="h3">{{ S.slides[w.newSlide-1].name }}</h3><p class="muted">Snímka sa zobrazí v novom playliste.</p><label class="strip-n"><span>Názov nového playlistu</span><input class="inp" v-model="w.compName" :placeholder="autoName" aria-label="Názov nového playlistu"></label><div class="row g8"><button class="btn btn-white" @click="newSlide"><ic n="plus" :s="16"></ic>Vytvoriť inú snímku</button></div></div></div>
        </div>
        </template>
        <p class="note warn" v-if="w.mode==='pl'&&plSel&&sizeBad(plSel)" role="status"><ic n="alert" :s="18"></ic><span>Playlist je pre displej <b>{{ A.szTxt(plSel) }}</b>, na vybraných miestach beží <b>{{ A.szSort([...placeSizes]).join(', ') }}</b>. Obsah sa tam môže zobraziť zle.</span></p>
        <p class="note warn" id="dep-szgap" v-else-if="w.mode==='pl'&&plSel&&sizeGap(plSel).length" role="status"><ic n="alert" :s="18"></ic><span>Playlist nemá zobrazenie pre <b>{{ A.szSort(sizeGap(plSel)).join(', ') }}</b>, na niektorých vybraných miestach sa môže zobraziť zle. Pridajte túto veľkosť v editore playlistu.</span></p>
        <p class="note warn" id="q5-dempty" v-if="allEmpty.length" role="status"><ic n="alert" :s="18"></ic><span>{{ allEmpty.map((d)=>'Displej „'+d.name+'“ nemá žiadnu snímku.').join(' ') }} Doplňte ho v editore playlistu, inak by zostal prázdny.</span><button type="button" class="btn btn-sm btn-white" id="q5-dempty-go" @click="editPl">Upraviť playlist</button></p>
        <p class="note warn" id="q1-dep-hot" v-if="touchIss.length" role="status"><ic n="alert" :s="18"></ic><span>Dotyková plocha bez cieľa: {{ touchIss.slice(0,3).map((x)=>x.t).join(' · ') }}{{ touchIss.length>3?' …':'' }}. Dotyk na displeji by nič neurobil (zverejniť sa dá).</span></p>
        <p class="note warn" id="dep-spmiss" v-if="spanMiss" role="status"><ic n="alert" :s="18"></ic><span>Obsah je spojené plátno pre zariadenie <b>{{ A.devName({ dev: content.span.dev }) }}</b>. Na {{ A.loc(spanMiss) }} je iné zariadenie, obsah sa tam zobrazí zmenšený na jednom displeji.</span></p>
      </section>
      <section class="dep-c dep-when fsec" :class="{'dep-hl':hl==='when'}" aria-labelledby="dep-h-when">
        <div class="fs-h"><h2 class="fs-t" id="dep-h-when">Kedy</h2><p class="fs-d">Vyberte, od kedy sa obsah zobrazí.</p></div>
        <div class="when-opts two" role="radiogroup" aria-label="Čas zverejnenia">
          <button class="wopt" role="radio" :aria-checked="w.when==='now'" :class="{on:w.when==='now'}" @click="w.when='now'"><ic n="bolt" :s="22"></ic><span><b>Hneď</b><small>Obsah sa zobrazí po zverejnení, bez konca. Bežiaci obsah sa nahradí.</small></span></button>
          <button class="wopt" role="radio" :aria-checked="w.when==='plan'" :class="{on:w.when==='plan'}" @click="planOn"><ic n="calendar" :s="22"></ic><span><b>Naplánovať</b><small>Určíte začiatok a koniec. Dovtedy beží doterajší obsah.</small></span></button>
        </div>
        <div class="plan" v-if="w.when==='plan'">
          <div class="dep-terms" :class="{multi:!one}" role="group" aria-label="Termíny">
            <div class="dep-term" v-for="(x,i) in w.terms" :key="i" :data-i="i"><div class="dep-th" v-if="!one"><b class="wn">{{ i+1 }}</b><span>Termín {{ i+1 }}</span><button type="button" class="icon-btn sq" :aria-label="'Odstrániť termín '+(i+1)" title="Odstrániť termín" @click="delTerm(i)"><ic n="trash" :s="16"></ic></button></div>
            <div class="grid2">
              <field label="Začiatok" :id="i?'f-from-'+i:'f-from'" req :err="tv[i].fe" hint="Formát DD.MM.RRRR HH:mm"><dt-pick :id="i?'f-from-'+i:'f-from'" req v-model="x.from" placeholder="24.12.2026 08:00" :label="one?'Začiatok':'Začiatok termínu '+(i+1)"></dt-pick></field>
              <field label="Koniec" :id="i?'f-to-'+i:'f-to'" :req="!(one&&w.noEnd)" :err="tv[i].te" hint="Formát DD.MM.RRRR HH:mm"><dt-pick :id="i?'f-to-'+i:'f-to'" :req="!(one&&w.noEnd)" v-model="x.to" :disabled="one&&w.noEnd" def-time="23:59" placeholder="26.12.2026 23:59" :label="one?'Koniec':'Koniec termínu '+(i+1)"></dt-pick></field>
            </div></div>
          </div>
          <label class="check" v-if="one"><input type="checkbox" v-model="w.noEnd"><i></i>Bez konca (obsah beží, kým ho nenahradíte)</label>
          <div class="chips mt" v-if="one"><span class="muted sm">Rýchly výber:</span><button class="chip" @click="preset('day')">Dnes do polnoci</button><button class="chip" @click="preset('week')">7 dní</button><button class="chip" @click="preset('30')">30 dní</button><button class="chip" @click="preset('xmas')">Vianoce 24. až 26. 12.</button></div>
          <div class="dep-addt"><button type="button" class="btn btn-white dep-term-add" @click="addTerm"><ic n="plus" :s="16"></ic>Pridať termín</button><span class="muted sm">Napríklad ten istý obsah v dvoch týždňoch.</span></div>
          <div class="dep-rep">
            <div class="dep-repr"><label class="dep-ul" for="dep-rep">Opakovanie</label><select id="dep-rep" class="inp sel" :value="w.rep.k" @change="setRep($event.target.value)"><option value="none">Neopakovať</option><option value="day">Každý deň</option><option value="work">Pracovné dni (Po–Pi)</option><option value="week">Raz týždenne</option><option value="month">Raz mesačne</option></select></div>
            <template v-if="w.rep.k!=='none'">
              <p class="muted sm dep-rexp">V rámci {{ one?'termínu':'termínov' }} sa obsah zobrazí len {{ { day:'každý deň', work:'v pracovné dni', week:'vo vybrané dni', month:'raz mesačne v deň začiatku termínu'+(tv[0]&&tv[0].f?' ('+new Date(tv[0].f).getDate()+'.)':'') }[w.rep.k] }}{{ w.rep.tFrom!==null?' v zvolenom čase':'' }}. Doterajší obsah sa nenahrádza, beží mimo týchto časov.</p>
              <div class="dep-days" v-if="w.rep.k==='week'" role="group" aria-label="Dni v týždni"><button type="button" v-for="d in [1,2,3,4,5,6,0]" :key="d" class="chip sm" :class="{on:w.rep.days.includes(d)}" :aria-pressed="String(w.rep.days.includes(d))" @click="togDay(d)">{{ A.DN7[d] }}</button></div>
              <p class="err" v-if="repE.days" role="alert"><ic n="alert" :s="14"></ic>{{ repE.days }}</p>
              <label class="check dep-win"><input type="checkbox" :checked="w.rep.tFrom!==null" @change="togWin($event.target.checked)"><i></i>Len v určitom čase dňa</label>
              <div class="grid2" v-if="w.rep.tFrom!==null"><field label="Od" id="dep-tf" :err="repE.tf"><input id="dep-tf" class="inp" v-model="w.rep.tFrom" placeholder="HH:mm" inputmode="numeric" autocomplete="off"></field><field label="Do" id="dep-tt" :err="repE.tt"><input id="dep-tt" class="inp" v-model="w.rep.tTo" placeholder="HH:mm" inputmode="numeric" autocomplete="off"></field></div>
              <div class="dep-uend"><span class="dep-ul" id="dep-ul">Koniec opakovania</span><div class="dep-useg" role="radiogroup" aria-labelledby="dep-ul"><button type="button" class="chip" role="radio" :aria-checked="String(w.rep.until===null)" :class="{on:w.rep.until===null}" @click="setUntil(false)">{{ one&&w.noEnd?'Bez konca':'S koncom termínu' }}</button><button type="button" class="chip" role="radio" id="dep-until-on" :aria-checked="String(w.rep.until!==null)" :class="{on:w.rep.until!==null}" @click="setUntil(true)">Do dátumu</button></div>
                <field v-if="w.rep.until!==null" label="Opakovať do" id="dep-until" :err="repE.until"><dt-pick id="dep-until" date-only v-model="w.rep.until" label="Opakovať do"></dt-pick></field></div>
            </template>
          </div>
        </div>
        <div class="dep-later"><button class="btn btn-ghost btn-later" :disabled="w.busy||!ok" :title="ok?'Uloží priradenie so stavom Čaká na zverejnenie, zatiaľ sa nezobrazuje':why" @click="publish(true)"><ic n="clock" :s="18"></ic>Uložiť a zverejniť neskôr</button><span class="muted sm">Zatiaľ sa nezobrazí, zverejníte to neskôr.</span></div>
        <div class="dep-next"><div class="banner dn-l" v-for="x in nexts" :key="x.k" aria-hidden="true" :class="x.k==='ok'?'is-ok':'b-info'"><ic :n="x.k==='ok'?'check':'info'" :s="20"></ic><span class="grow">{{ x.t }}</span><span class="btn btn-sm btn-white" v-if="x.b">{{ x.b }}</span></div>
          <div class="banner dn-cur" id="dep-next" role="status" :class="next.k==='ok'?'is-ok':'b-info'" :data-k="next.k"><ic :n="next.k==='ok'?'check':'info'" :s="20"></ic><span class="grow">{{ next.t }}</span><button type="button" class="btn btn-sm btn-white" v-if="next.b" @click="goNext">{{ next.b }}</button></div></div>
      </section>
      </div>
      <section class="dep-c fsec dep-kde" :class="{'dep-hl':hl==='where'}" aria-labelledby="dep-h-where">
        <div class="fs-h"><h2 class="fs-t" id="dep-h-where">Kde</h2><p class="fs-d">Vyberte miesta, na ktorých sa obsah zobrazí.</p></div>
          <p class="muted sm" v-if="w.pre">Miesto <b>{{ D.PBY[w.pre].name }}</b> je predvyplnené. Môžete pridať ďalšie.</p>
          <p class="note q5-only" id="q5-only" role="status" v-if="allDev"><ic n="monitor" :s="18"></ic><span>Playlist je pre všetky displeje zariadenia <b>{{ devC(allDev).name }}</b>. Ponúkajú sa len miesta s týmto zariadením ({{ allN }}){{ allN ? '' : ' – v organizácii zatiaľ žiadne nie je' }}; na inom zariadení by sa displeje nezhodovali.</span></p>
          <p class="note warn" id="q5-miss" role="status" v-if="allMiss.length"><ic n="alert" :s="18"></ic><span>{{ A.n(allMiss.length,'vybrané miesto') }} {{ allMiss.length===1?'má':'majú' }} iné zariadenie ({{ allMiss.slice(0,3).map((id)=>D.PBY[id].name).join(', ') }}{{ allMiss.length>3?'…':'' }}). Playlist pre všetky displeje sa tam nedá zverejniť.</span><button type="button" class="btn btn-sm btn-white" id="q5-miss-x" @click="w.places=w.places.filter((id)=>!allMiss.includes(id))">Odobrať ich</button></p>
          <section class="dep-disp" id="dep-disp" v-if="multi.length" aria-labelledby="dep-h-disp"><!-- 14R3 (bod 9): v stĺpci Kde hneď pod nadpisom – viditeľné bez posúvania, pruh nad pätou ho neprekryje -->
      <h3 class="fs-t" id="dep-h-disp">Na ktorý displej <help-tip term="viacdisplej"></help-tip></h3>
            <div class="dd-row" v-for="m in multi" :key="m.dev" :data-dev="m.dev" role="radiogroup" :aria-label="m.name+': na ktorý displej'"><sh-disp class="dd-prev" :class="{many:m.many&&!m.sp}" :c="devC(m.dev)" :sel="m.sel" :join="m.sp?m.sp.d:null" @tog="togD(m,$event)"></sh-disp><p class="dd-span q5-dall" v-if="m.all"><ic n="monitor" :s="18"></ic><span><b>Všetky displeje zariadenia</b> – playlist má vlastné snímky pre každý displej a zobrazí sa naraz na {{ m.disps.map((d)=>A.dLabel(m.dev,d.i)).join(' a ') }}{{ content.all.mirror ? ' (strana B zrkadlí stranu A)' : '' }}.<template v-if="allRep(m.dev)"> Na {{ A.loc(allRep(m.dev)) }} nahradí playlisty jednotlivých displejov – podrobne v Zhrnutí.</template></span></p><p class="dd-span" v-else-if="m.sp"><ic n="grid" :s="18"></ic><span><b>{{ m.sp.label }} · {{ m.sp.w }} × {{ m.sp.h }} px</b> – zobrazí sa naraz na displejoch {{ m.sp.range }} ako jeden obraz.</span></p><div class="chips" v-else><button type="button" class="chip" v-for="o in m.opts" :key="o.v" role="radio" :aria-checked="String(m.v===o.v)" :class="{on:m.v===o.v}" :data-v="o.v" @click="w.dsel[m.dev]=o.v">{{ o.t }}</button></div>
        <p class="dd-now sm" :id="'dd-now-'+m.dev"><b>{{ m.name }}</b> ({{ A.n(m.n,'miesto') }}) · {{ nowTxt(m) }}</p><p class="note warn dd-warn" v-if="m.bad.length" role="status"><ic n="alert" :s="18"></ic><span>Playlist je pre <b>{{ A.szSort(content.sizes).join(', ') }}</b>, ale <b>{{ m.bad.map((d)=>d.name).join(', ') }}</b> má inú veľkosť. Obsah sa tam môže zobraziť zle.</span></p></div>
          </section>
          <place-picker v-model="w.places" compact :only="allOnly"></place-picker>
          <div class="q4-veh" id="q4-veh" v-if="vehOn"><div class="grow"><h3 class="h3" id="q4-veh-h">Vo vozidle</h3><p class="sm" id="q4-veh-sum">{{ A.vehTxt(veh) }}</p></div><button type="button" class="btn btn-white" id="q4-veh-open" aria-describedby="q4-veh-sum" @click="vehDlg=true"><ic n="vehicle" :s="18"></ic>{{ A.vehN(veh) ? 'Upraviť podmienky' : 'Určiť, kedy sa zobrazí' }}</button></div>
      </section>
    </div>
  </section>
  <p class="note warn wz-warn" id="dep-warn" v-if="conflictN" role="status"><ic n="alert" :s="18"></ic><span v-if="repOn">Na <b>{{ A.loc(conflictN) }}</b> obsah v čase opakovania prekryje doterajšie priradenie, mimo neho beží ďalej.</span><span v-else>Na <b>{{ A.loc(conflictN) }}</b> sa nahradí alebo zruší doterajšie priradenie. Po zverejnení to môžete vrátiť jedným klikom.</span></p>
  <footer class="wz-foot dep-foot">
    <button class="btn btn-white wz-cancel" :disabled="w.busy" title="Zavrieť (Esc)" @click="close">Zavrieť</button>
    <div class="wz-sum"><span v-if="content" class="sum-n" :title="content.name"><ic n="layers" :s="16"></ic><span class="ell">{{ content.name }}</span></span><span v-if="w.places.length" class="sum-p"><ic n="pin" :s="16"></ic>{{ A.n(w.places.length,'miesto') }}</span><span class="sum-w" :title="whenText"><ic n="clock" :s="16"></ic>{{ whenShort }}</span><button class="linkbtn" v-if="content&&w.places.length" @click="sum=true">Zhrnutie a náhľad</button></div>
    <span class="why" v-if="why" id="dep-why" role="status" :title="why">{{ why }}</span>
    <button type="button" class="btn btn-white btn-lg dep-bk" id="dep-back" v-if="edBack" :disabled="w.busy" title="Späť na úpravu playlistu – výber miest a čas ostanú zachované" aria-label="Späť na úpravu playlistu" aria-describedby="dep-bk-d" @click="editPl"><ic n="arrl" :s="18"></ic><span>Späť<span class="bk-m"> na úpravu</span><span class="bk-t"> playlistu</span></span></button><span class="sr" id="dep-bk-d" v-if="edBack">Výber miest a čas ostanú zachované.</span><!-- 14R3 (rozh. 109): naľavo od Zverejniť -->
    <button class="btn btn-green btn-lg btn-pub" :disabled="w.busy" :aria-disabled="!ok?'true':null" :aria-describedby="why?'dep-why':null" @click="A.act($event,ok,why,askPub,need)"><span class="spin" v-if="w.busy"></span><ic v-else n="send" :s="20"></ic>{{ w.busy&&!w.later?'Zverejňujem…':w.places.length?'Zverejniť na '+A.loc(w.places.length):'Zverejniť' }}</button>
  </footer>
  <drawer v-if="sum&&content" title="Zhrnutie a náhľad" sub="Skontrolujte, čo sa zverejní a čo sa nahradí" wide @close="sum=false">
    <div class="rev-top">
      <div class="rev-prev card pad"><div class="rev-ph"><h3 class="h3">Náhľad na displeji</h3><button type="button" class="btn btn-white" id="rev-play" @click="play=true"><ic n="play" :s="18"></ic>Prehrať</button></div><div class="rev-disp"><div class="dwrap" v-if="previewSlide"><disp :slide="previewSlide" :size="content.size" live></disp></div></div>
        <div class="row g4 wrap" v-if="content.slides.length>1"><button v-for="(x,i) in content.slides" :key="i" class="dot" :class="{on:preview===i}" :aria-label="'Snímka '+(i+1)" @click="preview=i">{{ i+1 }}</button></div></div>
      <div class="rev-sum">
        <dl class="dl big"><dt>Čo</dt><dd><b>{{ content.name }}</b><span class="muted"> · {{ A.n(content.slides.length,'snímka') }}, slučka {{ A.dur(content.slides.reduce((a,x)=>a+(x.sec||15),0)) }}</span><span class="muted" v-if="content.isNew"> · vytvorí sa nový playlist</span></dd><dt>Kde</dt><dd><b>{{ A.n(w.places.length,'miesto') }}</b><span class="rev-veh" id="q4-rev-veh" v-if="vehOn"><br>Vo vozidle: {{ A.vehTxt(veh) }}</span></dd><dt>Kedy</dt><dd><b>{{ whenText }}</b><ul class="rev-terms" v-if="w.when==='plan'&&(!one||repOn)"><li v-for="(t,i) in termsTxt" :key="i">{{ one?'Obdobie':'Termín '+(i+1) }}: {{ t }}</li></ul></dd></dl>
        <p class="note warn" v-if="conflictN&&repOn"><ic n="alert" :s="18"></ic><span>Na <b>{{ A.loc(conflictN) }}</b> obsah v čase opakovania prekryje doterajšie priradenie, mimo neho beží ďalej.</span></p>
        <p class="note warn" v-else-if="conflictN"><ic n="alert" :s="18"></ic><span>Na <b>{{ A.loc(conflictN) }}</b> sa nahradí alebo zruší doterajšie priradenie. Po zverejnení to môžete vrátiť jedným klikom.</span></p>
        <p class="note ok" v-else><ic n="check" :s="18"></ic><span>Na vybraných miestach sa nič nenahrádza.</span></p>
    <h3 class="h3 mt">Čo sa nahradí na miestach</h3>
    <div class="table-wrap"><table class="wt"><thead><tr><th>Miesto</th><th>Čo sa zobrazí</th><th>Od – do</th><th>Čo sa nahradí</th></tr></thead><tbody>
      <tr v-for="r in pagedRows" :key="r.p.id"><td class="ell-td"><b class="ell" :title="r.p.name">{{ r.p.name }}</b><small class="muted" v-if="r.p.dev&&A.disps(r.p)">{{ content.all&&r.p.dev===allDev ? 'Všetky displeje · jeden playlist' : r.t.map((d)=>A.dispName(r.p,d)).join(' + ') }}</small></td><td class="ell-td"><span class="ell" :title="content.name">{{ content.name }}</span></td><td class="nw rev-when"><span v-for="(t,i) in termsTxt" :key="i">{{ t }}</span><small class="muted" v-if="repOn">{{ A.repTxt(w.rep, tv[0].f) }}</small></td>
        <td><template v-if="r.c.length"><span v-for="c in r.c" :key="c.a.id" class="rep" :class="c.kind"><ic :n="c.kind==='ends'?'clock':c.kind==='over'?'layers':'x'" :s="14"></ic>{{ c.kind==='ends'?'Ukončí: ':c.kind==='over'?'Prekryje v čase opakovania: ':'Zruší naplánované: ' }}<template v-if="A.disps(r.p)">{{ A.dispName(r.p,c.d) }}: </template><b class="ell-i" :title="c.pl.name">{{ c.pl.name }}</b></span></template><span v-else class="muted"><ic n="check" :s="14"></ic> Nič (voľné)</span></td></tr></tbody></table></div>
    <div class="more" v-if="rows.length>rowPer"><button class="btn btn-white" @click="rowPer+=50">Zobraziť ďalšie ({{ A.num(rows.length-rowPer) }})</button></div>
      </div>
    </div>
  </drawer>
  <sim-overlay v-if="play&&content" :pl="simPl" :devs="simDevs" where="Zhrnutie a náhľad" @close="play=false"></sim-overlay>
  <veh-cond v-if="vehDlg" :value="veh" @done="vehDone" @close="vehClose"></veh-cond>
  </template>
  <section class="wz-done" v-else>
    <span class="done-ic"><ic n="check" :s="40"></ic></span>
    <h2>{{ w.done.reverted ? (w.done.later ? 'Uloženie sa vrátilo späť' : 'Zverejnenie sa vrátilo späť') : w.done.later ? 'Uložené na neskôr' : 'Zverejnené' }}</h2>
    <p class="lead"><b>{{ w.done.name }}</b> {{ w.done.reverted ? 'sa na vybraných miestach nezobrazuje.' : w.done.later ? 'je uložené pre ' + A.n(w.done.n, 'miesto') + ' so stavom Čaká na zverejnenie' + (w.done.when !== 'hneď' ? ' (' + w.done.when + ')' : '') + '. Zatiaľ sa nezobrazuje, zverejníte ho neskôr.' : 'sa zobrazí na ' + A.loc(w.done.n) + ' (' + w.done.when + ').' }}</p>
    <p class="muted" v-if="w.done.conf && !w.done.reverted">Na {{ A.loc(w.done.conf) }} sa nahradil doterajší obsah.</p>
    <p class="muted" id="q4-done-veh" v-if="w.done.veh && !w.done.reverted">Vo vozidle: {{ w.done.veh }}</p>
    <div class="row g8 wrap center"><button class="btn btn-green btn-lg" id="wz-goshare" v-if="shareOn" @click="goShare"><ic n="users" :s="20"></ic>Pokračovať na zdieľanie {{ D.RS.g }}</button><button class="btn btn-lg" :class="shareOn?'btn-white':'btn-green'" v-if="w.done.later" @click="seeWaiting"><ic n="pin" :s="20"></ic>Pozrieť miesta čakajúce na zverejnenie</button><button class="btn btn-lg" :class="shareOn?'btn-white':'btn-green'" v-else @click="seeNow"><ic n="eye" :s="20"></ic>Pozrieť, čo beží na displejoch</button><button class="btn btn-white btn-lg" v-if="!w.done.reverted" @click="revert"><ic n="undo" :s="20"></ic>{{ w.done.later ? 'Vrátiť uloženie' : 'Vrátiť zverejnenie' }}</button><button class="btn btn-white btn-lg" @click="again"><ic n="plus" :s="20"></ic>Urobiť ďalšie</button></div>
  </section>
</div>`
  };

  VIEWS['v-wizard'] = {
    created() { if (!S.wiz) A.wizStart(); },
    template: '<deploy-form v-if="S.wiz"></deploy-form>'
  };
})();

