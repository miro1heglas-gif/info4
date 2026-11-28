
/* Schematická mapa Slovenska, virtuálny zoznam miest, rozdelený pohľad Miesta s panelom miesta. */
(function () {
  const VIEWS = (window.VIEWS = window.VIEWS || {}); const C = window.COMPS;
  const BORDER = [[16.85, 48.38], [16.95, 48.62], [17.2, 48.88], [17.55, 49.02], [18.0, 49.15], [18.35, 49.3], [18.55, 49.5], [18.85, 49.52], [19.15, 49.4], [19.45, 49.6], [19.75, 49.42], [20.05, 49.18], [20.35, 49.4], [20.75, 49.38], [21.05, 49.42], [21.55, 49.4], [22.05, 49.22], [22.55, 49.08], [22.5, 48.9], [22.15, 48.38], [21.75, 48.33], [21.4, 48.55], [20.8, 48.57], [20.35, 48.25], [19.65, 48.23], [19.15, 48.05], [18.8, 47.85], [18.2, 47.75], [17.75, 47.77], [17.1, 48.0]];
  const KX = 0.66; const STC = { run: '#1B7F4B', notup: '#E07A00', expired: '#D00000', planned: '#1240AB', none: '#697575' };
  /* 14P3b (rozh. 79): farby, ikony a zhluky typov miest presne podľa InfoDesigner2 (/opt/git/InformationSystem/WEB_InfoDesigner2/VueApp/src: globals.js PLACE_TYPES,
     common/designerMap.js styles.Place, PlaceCluster, StopCluster, PlaceClusterLayersGroup); tie isté farby a ikony v zozname, filtri a legende. Mapovanie B ↔ ID2:
     stop ↔ STOP, info ↔ INFO_POINT, vehicle ↔ BUS + VEHICLE (clusterGroup „vehicle“), parking ↔ STREET (Parkovisko), charger ↔ CHARGING. TYF = farba ikony a čísla:
     biela ako v ID2, pri #edb666 čierna (ID2 má čierne varianty ikon iconBlack; biela by mala 1,8 : 1). */
  const TYC = { stop: '#0071CE', vehicle: '#edb666', info: '#BD5500', parking: '#3064a0', charger: '#1d800a' }; const TYC2 = { stop: '#48aafa', vehicle: '#f7d199', info: '#FFC89A', parking: '#6ea1db', charger: '#78db65' };
  const TYF = { vehicle: '#231F20' }; const TYI = { stop: 'pt_stop', vehicle: 'pt_vehicle', info: 'pt_info', parking: 'pt_parking', charger: 'pt_charger' };
  const TYG = (t) => (t === 'vehicle' ? 'vehicle' : t); /* zhluková skupina ID2 (BUS a VEHICLE spolu); rôzne skupiny sa nikdy nezlúčia do jedného zhluku */
  const KRC = '#2F3535'; /* krajový zhluk obsahuje všetky typy – ID2 by zmiešanému zhluku dalo #BD5500 (farba info bodu), čo by miatlo; tmavosivá z palety B */
  const CELL = 50; /* ID2: ol.source.Cluster distance 50 px (ClusterLayerWrapper) */
  const clR = (n) => Math.max(12, Math.min(n * 0.3, 18)); /* ID2 PlaceCluster/StopCluster: plný kruh max(12, min(n · 0,3, 18)) px + priesvitný okraj 10 px (5 px von) → terč ≥ 34 px */
  const rgba = (h, a) => 'rgba(' + [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ') + ', ' + a + ')'; /* ID2 designerMap.hexToRgba */
  /* značka miesta ako ID2 mapImg (ikona 96 px, scale 0,4): tieň r 19 (čierna 22 %, vybrané miesto tyrkys #009999 50 %), kruh typu r 10,5 s ikonou; kotva 0,75 = stred 10 px nad polohou miesta */
  const PH = -10, PY = -10;
  /* krajové zhluky pri malom priblížení: k < KR_IN zapne, k > KR_OUT vypne, medzi nimi ostáva doterajší režim (hysteréza, žiadne blikanie pri kolísaní) */
  const KR_IN = 2.2, KR_OUT = 2.8; const KUP = { TT: 1, TN: 1, ZA: 1, PO: 1 }; /* popis kraja nad zhlukom (inak pod ním), aby sa susedné popisy nebili */
  A.TYC = TYC; A.TYF = TYF; A.TYI = TYI;

  const LAND = BORDER.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join('') + 'Z';
  const RIVERS = [[[19.3, 49.08], [18.95, 49.18], [18.74, 49.22], [18.4, 49.05], [18.04, 48.89], [17.83, 48.59], [18.0, 48.2], [18.13, 47.76]], [[19.64, 48.8], [19.12, 48.58], [18.85, 48.4], [18.61, 48.22], [18.72, 47.8]], [[20.3, 49.06], [20.56, 48.95], [21.0, 48.85], [21.26, 48.72]], [[17.1, 48.0], [17.75, 47.77], [18.2, 47.75], [18.8, 47.85]]];
  const ROADS = [[[17.11, 48.15], [17.59, 48.38], [18.04, 48.89], [18.74, 49.22], [18.92, 49.07], [20.3, 49.06], [21.24, 49.0], [21.26, 48.72]]];
  const GRAT = []; for (let lon = 17; lon <= 22.5; lon += 0.5) GRAT.push('M' + lon + ' 47.6L' + lon + ' 49.7'); for (let lat = 47.5; lat <= 49.7; lat += 0.25) GRAT.push('M16.7 ' + lat + 'L22.7 ' + lat);
  const RIVERS_P = RIVERS.map((r) => r.map((q, i) => (i ? 'L' : 'M') + q[0] + ' ' + q[1]).join('')); const ROADS_P = ROADS.map((r) => r.map((q, i) => (i ? 'L' : 'M') + q[0] + ' ' + q[1]).join(''));
  const STATES = [['all', 'Všetky'], ['run', 'Beží'], ['wait', 'Čaká na obsah'], ['notup', 'Čaká na zverejnenie'], ['expired', 'Expirované'], ['planned', 'Naplánované'], ['none', 'Bez priradenia']];
  const TYPES5 = [['', 'Všetko', 'layers'], ['stop', 'Zastávky', 'pt_stop'], ['vehicle', 'Vozidlá', 'pt_vehicle'], ['info', 'Info body', 'pt_info'], ['parking', 'Parkovanie', 'pt_parking'], ['charger', 'Nabíjanie', 'pt_charger']]; /* 14P3b: ikony typov z ID2 */
  A.placeMatch = (p, type, st) => { if (type && p.type !== type) return false; if (!st || st === 'all') return true; const i = A.info(p.id); if (st === 'problem') return i.problem; if (st === 'wait') return i.state === 'notup' || i.state === 'expired'; /* 14k2 (F1): Čaká na obsah = banner na Domove */ if (st === 'soon') return !!i.soon; return i.state === st; };
  /* 14P3 (rozh. 77): skupina miest je bežné kritérium filtra – miesta z ktorejkoľvek vybranej skupiny (gids prázdne = všetky miesta) */
  A.groupBase = (gids) => { const gs = (gids || []).map((id) => S.groups.find((g) => g.id === id && !g.del)).filter(Boolean); if (!gs.length) return (gids || []).length ? [] : S.places; const ids = new Set(); gs.forEach((g) => g.places.forEach((i) => ids.add(i))); return S.places.filter((p) => ids.has(p.id)); };
  const STL = { run: 'Beží', wait: 'Čaká na obsah', notup: 'Čaká na zverejnenie', expired: 'Expirované', planned: 'Naplánované', none: 'Bez priradenia', problem: 'Problémy', soon: 'Expiruje do 7 dní' };
  C.PlaceFilters = {
    props: { type: String, st: String, base: Array, gids: { type: Array, default: () => [] } }, emits: ['update:type', 'update:st', 'update:gids'],
    computed: {
      tc() { this.S.v; const c = { '': 0, stop: 0, vehicle: 0, info: 0, parking: 0, charger: 0 }; (this.base || this.S.places).forEach((p) => { c[''] ++; c[p.type]++; }); return c; },
      sc() { this.S.v; const c = { all: 0, run: 0, wait: 0, notup: 0, expired: 0, planned: 0, none: 0 }; (this.base || this.S.places).forEach((p) => { if (this.type && p.type !== this.type) return; c.all++; const s = A.info(p.id).state; c[s]++; if (s === 'notup' || s === 'expired') c.wait++; }); return c; },
      grs() { this.S.v; return A.myGroups(); }, gl() { return 'pf-g' + this.$.uid; },
      T() { return TYPES5; }, ST() { return STATES; }, SI() { return { all: 'layers', run: 'check', wait: 'clock', notup: 'upload', expired: 'alert', planned: 'calendar', none: 'ban' }; }
    },
    methods: { togG(id) { const a = this.gids || []; this.$emit('update:gids', a.includes(id) ? a.filter((x) => x !== id) : [...a, id]); } },
    template: `<div class="pfilters">
  <div class="pf-g"><span class="pf-l" id="pf-t">Typ miesta</span><div class="ptypes" role="group" aria-labelledby="pf-t"><button v-for="t in T" :key="t[0]" class="ptype" :class="['pty-'+(t[0]||'all'),{on:type===t[0]}]" :aria-pressed="type===t[0]" :title="t[1]" @click="$emit('update:type',t[0])"><span class="pty-ic"><ic :n="t[2]" :s="16"></ic></span><span class="pty-l">{{ t[1] }}</span><small v-if="!S.listErr">{{ A.num(tc[t[0]]) }}</small></button></div></div>
  <div class="pf-g pf-grp"><span class="pf-l" :id="gl">Skupina miest <span class="pf-lh">jedna alebo viac</span></span><div class="pgroups" role="group" :aria-labelledby="gl" v-if="grs.length"><button v-for="g in grs" :key="g.id" type="button" class="pgrp" :class="{on:gids.includes(g.id)}" :aria-pressed="String(gids.includes(g.id))" :data-gid="g.id" @click="togG(g.id)"><ic :n="gids.includes(g.id)?'check':'grid'" :s="14"></ic><span class="ell">{{ g.name }}</span><small v-if="!S.listErr">{{ A.num(g.places.length) }}</small></button></div><p class="sm muted" v-else>Zatiaľ nemáte skupinu. Vytvoríte ju v Miesta › Skupiny alebo z vybraných miest.</p></div>
  <div class="pf-g"><span class="pf-l" id="pf-s">Stav priradenia</span><div class="pstates" role="group" aria-labelledby="pf-s"><button v-for="s in ST" :key="s[0]" class="pstate" :class="['ps-'+s[0],{on:(st||'all')===s[0]||(s[0]==='all'&&!st)}]" :aria-pressed="(st||'all')===s[0]||(s[0]==='all'&&!st)" @click="$emit('update:st',s[0])"><ic :n="SI[s[0]]" :s="14"></ic>{{ s[1] }}<small v-if="!S.listErr">{{ A.num(sc[s[0]]) }}</small></button></div></div>
</div>`
  };
  /* 14P3 (rozh. 77, 60): jeden filter miest pre Miesta, Zverejniť – Kde a výber miest v Správe a Skupinách. Tlačidlo Filtre s počtom aktívnych kritérií, súhrn ako odstrániteľné
     štítky (Typ, Stav, Skupina), bez filtra veta, podľa čoho sa dá filtrovať. Okno Filtre je vysúvacie a nezakrýva zoznam: vedľa zoznamu (vľavo, inak vpravo), kde je ≥ 320 px
     voľného miesta v ploche aplikácie alebo panelu; inak (≤ 900 px, jeden stĺpec) spodný panel do 50 % výšky a riadok filtra sa posunie do hornej polovice. Sloty: predvolený
     (pred tlačidlom – hľadanie v Zverejniť), mid (za tlačidlom – Moje filtre), end (počet miest). */
  C.PlaceFbar = {
    props: { type: String, st: String, gids: { type: Array, default: () => [] }, base: Array, n: Number, pid: { type: String, default: 'pp-filters' }, bid: { type: String, default: 'pp-fbtn' }, hint: { type: Boolean, default: true } }, /* hint = veta bez filtra (Miesta ju skryjú pri výbere, ako tip hromadného výberu) */
    emits: ['update:type', 'update:st', 'update:gids'],
    data() { return { fopen: false, fpos: null, fmode: 'side' }; },
    computed: {
      chips() { this.S.v; const o = []; if (this.type) o.push({ k: 'type', t: 'Typ: ' + A.TYPELABEL[this.type] }); if (this.st && this.st !== 'all') o.push({ k: 'st', t: 'Stav: ' + (STL[this.st] || this.st) }); (this.gids || []).forEach((id) => { const g = S.groups.find((x) => x.id === id && !x.del); if (g) o.push({ k: 'g' + id, gid: id, t: 'Skupina: ' + g.name }); }); return o; }
    },
    methods: {
      rm(c, i) { if (c.k === 'type') this.$emit('update:type', ''); else if (c.k === 'st') this.$emit('update:st', 'all'); else this.$emit('update:gids', this.gids.filter((x) => x !== c.gid)); this.$nextTick(() => { const x = [...this.$el.querySelectorAll('.fchip-x')]; (x[Math.min(i, x.length - 1)] || this.$refs.fb).focus(); }); },
      clear() { this.$emit('update:type', ''); this.$emit('update:st', 'all'); this.$emit('update:gids', []); },
      fplace() {
        const b = this.$refs.fb; if (!b || !this.fopen) return; const host = this.$el.closest('.pp, .places') || this.$el; const l = host.querySelector('.pp-l, .pl-col'); const r = (l && l.offsetWidth ? l : host).getBoundingClientRect(), br = b.getBoundingClientRect();
        const fr = (this.$el.closest('.drawer') || document.querySelector('.appmain') || document.body).getBoundingClientRect(); const G = 16, W = 360;
        const lr = r.left - fr.left - G - 8, rr = fr.right - r.right - G - 8; const top = Math.max(fr.top + 8, Math.min(br.top, innerHeight - 380)); const mh = Math.max(240, innerHeight - top - 16);
        if (innerWidth > 900 && lr >= 320) { this.fmode = 'side'; this.fpos = { left: Math.round(r.left - G - Math.min(W, lr)) + 'px', top: Math.round(top) + 'px', width: Math.round(Math.min(W, lr)) + 'px', maxHeight: Math.round(mh) + 'px' }; }
        else if (innerWidth > 900 && rr >= 320) { this.fmode = 'side'; this.fpos = { left: Math.round(r.right + G) + 'px', top: Math.round(top) + 'px', width: Math.round(Math.min(W, rr)) + 'px', maxHeight: Math.round(mh) + 'px' }; }
        else { this.fmode = 'sheet'; this.fpos = { left: Math.round(fr.left) + 'px', width: Math.round(fr.width) + 'px', maxHeight: '50vh' }; }
      },
      fshow(on) {
        if (on === this.fopen) return; this.fopen = on;
        if (on) {
          this._fk = (e) => { if (e.key === 'Escape' && this.fopen) { e.stopPropagation(); e.preventDefault(); this.fshow(false); this.$refs.fb && this.$refs.fb.focus(); } };
          this._fd = (e) => { const t = e.target; if (this.fopen && this.$refs.fp && !this.$refs.fp.contains(t) && !(this.$refs.fb && this.$refs.fb.contains(t))) this.fshow(false); };
          this._fr = () => this.fplace(); window.addEventListener('keydown', this._fk, true); document.addEventListener('pointerdown', this._fd, true); window.addEventListener('resize', this._fr); window.addEventListener('scroll', this._fr, true);
          this.fplace(); this.$nextTick(() => { if (this.fmode === 'sheet') { this.$el.scrollIntoView({ block: 'start' }); this.fplace(); } const f = this.$refs.fp && this.$refs.fp.querySelector('.pp-fb button'); f && f.focus({ preventScroll: true }); });
        } else this.funl();
      },
      done() { this.fshow(false); this.$refs.fb && this.$refs.fb.focus(); },
      funl() { window.removeEventListener('keydown', this._fk, true); document.removeEventListener('pointerdown', this._fd, true); window.removeEventListener('resize', this._fr); window.removeEventListener('scroll', this._fr, true); }
    },
    unmounted() { this.funl(); },
    template: `<div class="pfbar"><slot></slot><button type="button" class="btn btn-white pp-fbtn" :id="bid" ref="fb" :class="{on:fopen}" :aria-expanded="String(fopen)" :aria-controls="pid" :aria-label="'Filtre'+(chips.length?', aktívne: '+chips.length:', podľa typu, skupiny alebo stavu')" @click="fshow(!fopen)"><ic n="filter" :s="16"></ic>Filtre<span class="pp-fn" v-if="chips.length" aria-hidden="true">{{ chips.length }}</span></button><slot name="mid"></slot>
  <span class="fsum" v-if="chips.length||hint" aria-live="polite"><template v-if="chips.length"><span class="fchip" v-for="(c,i) in chips" :key="c.k" :data-k="c.k">{{ c.t }}<button type="button" class="fchip-x" :aria-label="'Zrušiť filter '+c.t" :title="'Zrušiť filter '+c.t" @click="rm(c,i)"><ic n="x" :s="14"></ic></button></span><button type="button" class="linkbtn" @click="clear">Zrušiť filtre</button></template><span class="muted fhint" v-else>Filtrovať podľa typu, skupiny alebo stavu priradenia</span></span><slot name="end"></slot>
  <div class="pp-fpop" :class="fmode" :id="pid" ref="fp" v-show="fopen" role="dialog" aria-label="Filtre miest" :style="fpos"><div class="pp-fh"><b>Filtre</b><span class="muted sm">Zoznam aj mapa sa filtrujú hneď.</span><button type="button" class="icon-btn" aria-label="Zavrieť filtre" title="Zavrieť (Esc)" @click="done"><ic n="x" :s="18"></ic></button></div>
    <div class="pp-fb"><place-filters :type="type" :st="st" :gids="gids" :base="base" @update:type="$emit('update:type',$event)" @update:st="$emit('update:st',$event)" @update:gids="$emit('update:gids',$event)"></place-filters></div>
    <div class="pp-ff"><span class="muted sm" aria-live="polite">Nájdené: {{ A.num(n) }}</span><button type="button" class="btn btn-white" :disabled="!chips.length" @click="clear">Zrušiť filtre</button><button type="button" class="btn btn-green" @click="done">Hotovo</button></div></div></div>`
  };

  C.PlaceMap = {
    props: { places: Array, selected: { type: Object, default: () => new Set() }, focus: Number, fit: Boolean, limit: { type: Number, default: 0 }, box: Boolean, color: { type: Boolean, default: true }, fsBtn: Boolean, isFs: Boolean }, emits: ['pick', 'box', 'fs'],
    data() { return { w: 600, h: 400, k: 1, clon: 19.55, clat: 48.7, drag: null, rect: null, boxOn: false, anim: null, rid: 0, fk: '', kr: null }; },
    computed: {
      k0() { return Math.min(this.w / (6 * KX), this.h / 2.1) * 0.9; },
      s() { return this.k0 * this.k; },
      tf() { return 'translate(' + (this.w / 2 - this.clon * KX * this.s).toFixed(2) + ' ' + (this.h / 2 + this.clat * this.s).toFixed(2) + ') scale(' + (KX * this.s).toFixed(3) + ' ' + (-this.s).toFixed(3) + ')'; },
      LAND() { return LAND; }, RIV() { return RIVERS_P; }, ROAD() { return ROADS_P; }, GRAT() { return GRAT.join(''); },
      towns() { return D.TOWNS.filter((t) => t.w >= (this.k > 6 ? 1 : this.k > 2.5 ? 3 : 6)).map((t) => ({ n: t.name, x: this.sx(t.lon), y: this.sy(t.lat) })).filter((t) => t.x > -20 && t.x < this.w + 20 && t.y > -10 && t.y < this.h + 10); },
      /* zhluky: pri krajovom režime jeden zhluk na kraj (ťažisko jeho miest, všetky miesta bez ohľadu na výrez), inak mriežka CELL px ako doteraz.
         Každý zhluk nesie počty typov (ty = typy podľa počtu, výplň = prevažujúci typ, zmiešaný = prstenec s dielmi typov) */
      items() {
        this.S.v; const sel = this.selected; const pad = 30, out = []; const KR = this.KRB;
        const add = (m, key, p, x, y) => { let c = m.get(key); if (!c) m.set(key, (c = { n: 0, x: 0, y: 0, sel: 0, first: p, st: {}, tn: {}, mem: [] })); c.n++; c.x += x; c.y += y; c.mem.push(p); if (sel.has(p.id)) c.sel++; const st = A.info(p.id).state; c.st[st] = (c.st[st] || 0) + 1; c.tn[p.type] = (c.tn[p.type] || 0) + 1; };
        const m = new Map();
        if (this.kr) { for (const p of this.places) add(m, p.kraj, p, this.sx(p.lon), this.sy(p.lat)); }
        else { const ox = this.sx(16), oy = this.sy(50); /* 14P3: mriežka je ukotvená k mape (nie k oknu) – posun mapy nemení zloženie zhlukov ani kľúče značiek, fokus a klik ostanú na tej istej značke */
          for (const p of this.places) { const x = this.sx(p.lon), y = this.sy(p.lat); if (x < -pad || y < -pad || x > this.w + pad || y > this.h + pad) continue; add(m, TYG(p.type) + ':' + Math.floor((x - ox) / CELL) + ':' + Math.floor((y - oy) / CELL), p, x, y); } } /* 14P3b: zhluky zvlášť pre každý typ (ID2 PlaceClusterLayersGroup) */
        if (!this.kr) { /* ako ID2 (zhlukovanie podľa vzdialenosti): bunky, ktorých značky by sa prekrývali, sa zlúčia do väčšej (jej kľúč ostáva) */
          const cs = [...m.entries()].map(([k, c]) => ({ k, c, g: TYG(c.first.type), x: c.x / c.n, y: c.y / c.n })).sort((a, b) => b.c.n - a.c.n); const rr = (c) => (c.n > 1 ? clR(c.n) + 5 : 12);
          for (let i = 0; i < cs.length; i++) { const a = cs[i]; if (a.dead) continue; for (let j = i + 1; j < cs.length; j++) { const b = cs[j]; if (b.dead || b.g !== a.g || Math.hypot(a.x - b.x, a.y - b.y) >= rr(a.c) + rr(b.c) + 2) continue; const A1 = a.c, B1 = b.c; A1.n += B1.n; A1.x += B1.x; A1.y += B1.y; A1.sel += B1.sel; A1.mem.push(...B1.mem); for (const q in B1.st) A1.st[q] = (A1.st[q] || 0) + B1.st[q]; for (const q in B1.tn) A1.tn[q] = (A1.tn[q] || 0) + B1.tn[q]; a.x = A1.x / A1.n; a.y = A1.y / A1.n; b.dead = true; m.delete(b.k); } }
        }
        m.forEach((c, k) => { const st = c.st.expired ? 'expired' : c.st.notup ? 'notup' : c.st.run ? 'run' : c.st.planned ? 'planned' : 'none'; const ty = Object.keys(c.tn).sort((a, b) => c.tn[b] - c.tn[a]); const r = clR(c.n); const kr = this.kr && c.n > 1 ? KR[k] : null; const mix = ty.length > 1; const col = mix ? KRC : TYC[ty[0]]; /* ako ID2 PlaceCluster: jeden typ = jeho farba, zmiešaný (len krajový zhluk) = náhradná farba */
          out.push({ k: this.kr ? 'k:' + k : k, n: c.n, x: c.x / c.n, y: c.y / c.n, sel: c.sel, p: c.first, st, ty, tn: c.tn, r, col, fg: mix ? '#fff' : TYF[ty[0]] || '#fff', ring: rgba(col, 0.4), mem: c.mem, kr }); });
        if (this.kr) { /* prekrývajúce sa krajové zhluky (malá mapa) sa od seba mierne odsunú, ostatné ostávajú v ťažisku */
          for (let it = 0; it < 3; it++) for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) { const a = out[i], b = out[j], need = a.r + b.r + 14, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d < need) { const f = (need - d) / 2 / d; a.x -= dx * f; a.y -= dy * f; b.x += dx * f; b.y += dy * f; } }
          return out.filter((c) => c.x > -pad && c.y > -pad && c.x < this.w + pad && c.y < this.h + pad);
        }
        return out;
      },
      /* 14e (B F03): jedna tabulátorová zastávka: značka s tabindex 0 je tá, ktorá obsahuje naposledy zaostrené miesto (rid), inak prvá; ostatné majú -1 a prechádza sa šípkami */
      curKey() { const l = this.items; const c = this.rid && l.find((it) => it.mem.some((m) => m.id === this.rid)); return c ? c.k : l.length ? l[0].k : ''; },
      top() { const it = this.fk && this.items.find((x) => x.k === this.fk); return it ? { k: it.k, x: it.x, y: it.y, cy: it.n > 1 ? it.y : it.y + PY, r: it.n > 1 ? it.r + 8 : 21 } : null; },
      legend() { return [['run', 'Beží'], ['notup', 'Čaká na zverejnenie'], ['expired', 'Expirovaný'], ['planned', 'Naplánované'], ['none', 'Bez priradenia']]; },
      /* legenda typov: len typy, ktoré sú medzi zobrazenými miestami (poradie ako vo filtri) */
      legT() { const s = new Set(this.places.map((p) => p.type)); return Object.keys(TYC).filter((t) => s.has(t)); },
      krl() { return this.items.filter((it) => it.kr); }
    },
    watch: { focus(id) { const p = D.PBY[id]; if (p) this.animateTo(Math.max(this.k, 9), p.lon, p.lat); }, places() { if (this.fit && !this.focus) this.fitTo(true); },
      k: { immediate: true, handler(k) { if (k < KR_IN) this.kr = true; else if (k > KR_OUT) this.kr = false; else if (this.kr === null) this.kr = k < (KR_IN + KR_OUT) / 2; } } },
    created() { this.STC = STC; this.TYC = TYC; this.TYF = TYF; this.PH = PH; this.PY = PY; this.KUP = KUP; this.KRB = Object.fromEntries(D.KRAJE.map((x) => [x.k, x])); this.uid = 'mi' + this.$.uid; },
    mounted() { this._pd = (e) => { if (this.$refs.box && !this.$refs.box.contains(e.target)) this._kf = false; }; document.addEventListener('pointerdown', this._pd, true); const ro = new ResizeObserver(() => { const r = this.$refs.box.getBoundingClientRect(); this.w = Math.max(200, r.width); this.h = Math.max(160, r.height); if (this.fit && !this._fd && !this.focus) { this._fd = true; this.fitTo(false); } }); ro.observe(this.$refs.box); this._ro = ro; if (this.focus && D.PBY[this.focus]) { const p = D.PBY[this.focus]; this.clon = p.lon; this.clat = p.lat; this.k = 9; }  },
    unmounted() { this._ro && this._ro.disconnect(); cancelAnimationFrame(this.anim); document.removeEventListener('pointerdown', this._pd, true); },
    /* značky sú kľúčované bunkou obrazovky (v krajovom režime kódom kraja), takže po posune alebo priblížení sa uzly nahradia alebo presunú (fokus sa stratí): ak mal fokus značku mapy a nikam inam sa nepresunul (relatedTarget), vráti sa na značku s tým istým miestom */
    updated() { if (!this._kf || !this._fe || !document.hasFocus()) return; const a = document.activeElement; if (a && a !== document.body) return; const g = this.curKey && this.$el.querySelector('.mk[data-k="' + this.curKey + '"]'); const t = g || this.$refs.box; t.focus({ preventScroll: true }); /* 14k2 (B-01): _fe sa už pred pokusom nemaže (onFocus ho nastaví znova), takže ak je mapa práve skrytá (úzke okno, krátky prepočet rozloženia), fokus sa vráti pri ďalšom prekreslení */ },
    methods: {
      sx(lon) { return this.w / 2 + (lon - this.clon) * KX * this.s; },
      sy(lat) { return this.h / 2 - (lat - this.clat) * this.s; },
      sid(t) { return this.uid + '-' + t; }, ico(t) { return ICONS[TYI[t]] || ''; }, did(k) { return k.replace(':', '_'); },
      animateTo(k, lon, lat, ms = 420) {
        cancelAnimationFrame(this.anim); k = Math.min(120, Math.max(0.8, k));
        const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduce || ms <= 0) { this.k = k; this.clon = lon; this.clat = lat; return; }
        const k1 = this.k, lo1 = this.clon, la1 = this.clat, t0 = performance.now();
        const step = (t) => { const u = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - u, 3); this.k = k1 * Math.pow(k / k1, e); this.clon = lo1 + (lon - lo1) * e; this.clat = la1 + (lat - la1) * e; if (u < 1) this.anim = requestAnimationFrame(step); };
        this.anim = requestAnimationFrame(step);
      },
      zoom(f, px, py) { const nk = Math.min(120, Math.max(0.8, this.k * f)); if (px !== undefined) { const lon = this.clon + (px - this.w / 2) / (KX * this.s), lat = this.clat - (py - this.h / 2) / this.s; this.k = nk; this.clon = lon - (px - this.w / 2) / (KX * this.s); this.clat = lat + (py - this.h / 2) / this.s; } else this.animateTo(nk, this.clon, this.clat, 220); },
      /* fitBounds: priblíži mapu tak, aby sa zobrazené miesta zmestili (okraj 15 %) */
      fitTo(anim) { const l = this.places; if (!l.length) { this.animateTo(1, 19.55, 48.7, anim ? 420 : 0); return; } let a = 1e9, b = -1e9, c = 1e9, d = -1e9; l.forEach((p) => { a = Math.min(a, p.lon); b = Math.max(b, p.lon); c = Math.min(c, p.lat); d = Math.max(d, p.lat); }); const dl = Math.max(b - a, 0.02), dt = Math.max(d - c, 0.02); const k = Math.min(Math.min((this.w * 0.7) / (KX * dl), (this.h * 0.7) / dt) / this.k0, 40); this.animateTo(Math.max(0.8, k), (a + b) / 2, (c + d) / 2, anim ? 420 : 0); },
      reset() { if (this.fit) this.fitTo(true); else this.animateTo(1, 19.55, 48.7); },
      wheel(e) { cancelAnimationFrame(this.anim); const r = this.$refs.box.getBoundingClientRect(); this.zoom(e.deltaY < 0 ? 1.25 : 0.8, e.clientX - r.left, e.clientY - r.top); },
      down(e) { if (e.target.closest('.map-ctl,.map-fs')) return; const r = this.$refs.box.getBoundingClientRect(); this.drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, box: this.boxOn || e.shiftKey, ox: e.clientX - r.left, oy: e.clientY - r.top, id: e.pointerId }; },
      move(e) { const d = this.drag; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.moved) { if (Math.hypot(dx, dy) < 5) return; d.moved = true; cancelAnimationFrame(this.anim); try { this.$refs.box.setPointerCapture(d.id); } catch (x) { } } if (d.box && this.box) { this.rect = { x: Math.min(d.ox, d.ox + dx), y: Math.min(d.oy, d.oy + dy), w: Math.abs(dx), h: Math.abs(dy) }; return; } this.clon -= (e.clientX - d.lx) / (KX * this.s); this.clat += (e.clientY - d.ly) / this.s; d.lx = e.clientX; d.ly = e.clientY; },
      up(e) { const d = this.drag; this.drag = null; if (!d) return; if (d.moved) { this._sup = true; setTimeout(() => (this._sup = false), 0); } if (this.rect) { const r = this.rect; this.rect = null; const ids = this.places.filter((p) => { const x = this.sx(p.lon), y = this.sy(p.lat); return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }).map((p) => p.id); this.$emit('box', ids); } },
      /* klik na zhluk priblíži na jeho miesta; krajový zhluk aspoň za prah krajov, aby sa kraj jedným klikom rozpadol na bežné zhluky */
      click(it) {
        if (this._sup) return;
        if (it.n === 1) { this.$emit('pick', it.p); return; }
        if (this.k >= 100) { this.$emit('box', it.mem.map((m) => m.id)); A.toast('Vybrali ste ' + A.n(it.n, 'miesto') + ' na jednom mieste.', { kind: 'info' }); return; }
        let a = 1e9, b = -1e9, c = 1e9, dd = -1e9; it.mem.forEach((p) => { a = Math.min(a, p.lon); b = Math.max(b, p.lon); c = Math.min(c, p.lat); dd = Math.max(dd, p.lat); });
        if (!it.kr) { /* 14P3b: ako ID2 (StopsMapContent → zoomToFeatureByOneLevel): stred na zhluk a priblíženie o 1 úroveň (× 2) */ const lo = it.mem.reduce((x, p) => x + p.lon, 0) / it.n, la = it.mem.reduce((x, p) => x + p.lat, 0) / it.n; this.animateTo(this.k * 2, lo, la); return; }
        const dl = Math.max(b - a, 0.0008), dt = Math.max(dd - c, 0.0008);
        const need = Math.min((this.w * 0.62) / (KX * dl), (this.h * 0.62) / dt) / this.k0;
        this.animateTo(Math.max(need, KR_OUT * 1.15), (a + b) / 2, (c + dd) / 2); /* krajový zhluk: na celý kraj, za prah krajov */
      },
      pan(d) { const st = 40 / (KX * this.s); if (d[0]) this.clon += d[0] * st; if (d[1]) this.clat -= d[1] * st * KX; },
      /* najbližšia značka v smere šípky (priemet na smer, odchýlka do strany sa započíta polovičnou váhou) */
      nearest(k, d) { const c = this.items.find((x) => x.k === k); if (!c) return null; let best = null, bs = 1e9; this.items.forEach((x) => { if (x === c) return; const dx = x.x - c.x, dy = x.y - c.y, al = dx * d[0] + dy * d[1], pe = Math.abs(dx * d[1] - dy * d[0]); if (al <= 1 || pe > al * 2.5) return; const s = al + pe * 0.5; if (s < bs) { bs = s; best = x; } }); return best; },
      focusMk(k) { const g = this.$el.querySelector('.mk[data-k="' + k + '"]'); g && g.focus({ preventScroll: true }); },
      onFocus(e) { this._kf = true; const g = e.target.closest && e.target.closest('.mk'); this._fe = g || null; if (!g) { this.fk = ''; return; } const it = this.items.find((x) => x.k === g.getAttribute('data-k')); if (it) this.rid = it.mem[0].id; if (it && g.matches(':focus-visible')) { /* zaostrená značka pri okraji sa posunie dovnútra, aby fokusový rám nebol orezaný; 14P3: len pri fokuse z klávesnice – pri kliku myšou by sa značka pod kurzorom posunula a klik by sa stratil */ const M = 36; let dx = 0, dy = 0; if (it.x < M) dx = M - it.x; else if (it.x > this.w - M) dx = this.w - M - it.x; if (it.y < M) dy = M - it.y; else if (it.y > this.h - M) dy = this.h - M - it.y; if (dx || dy) { this.clon -= dx / (KX * this.s); this.clat += dy / this.s; } } this.fk = g.matches(':focus-visible') ? g.getAttribute('data-k') : ''; },
      onBlur(e) { const n = e.relatedTarget; if (n) this._fe = null; if (n && !this.$refs.box.contains(n)) this._kf = false; if (!n || !this.$refs.box.contains(n) || !n.closest('.mk')) this.fk = ''; },
      key(e) {
        const mk = e.target.closest && e.target.closest('.mk'); if (e.target !== this.$refs.box && !mk) return;
        const D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (D) { e.preventDefault(); const n = mk && this.nearest(mk.getAttribute('data-k'), D); if (n) this.focusMk(n.k); else this.pan(D); return; }
        if (e.key === '+' || e.key === '=') this.zoom(1.4); else if (e.key === '-') this.zoom(0.7); else return; e.preventDefault();
      },
      stl(k) { return { run: 'Beží', notup: 'Čaká na zverejnenie', expired: 'Expirovaný', planned: 'Naplánované', none: 'Bez priradenia' }[k]; },
      tyl(it) { return it.ty.map((t) => A.TYPELABEL[t] + ' ' + A.num(it.tn[t])).join(', '); },
      label(it) { const s = it.sel ? ', z toho ' + A.num(it.sel) + ' vybraných' : ''; if (it.n === 1) return it.p.name + ', ' + A.TYPELABEL[it.p.type] + ', ' + this.stl(it.st) + (this.selected.has(it.p.id) ? ', vybrané' : ''); if (it.kr) return it.kr.name + ': ' + A.n(it.n, 'miesto') + s + ', kliknutím priblížite na kraj'; return 'Skupina ' + it.n + ' miest' + (it.ty.length > 1 ? ' (' + this.tyl(it) + ')' : ', ' + A.TYPELABEL[it.ty[0]]) + s + ', kliknutím priblížite'; }
    },
    template: `
<div class="map" ref="box" :tabindex="items.length?-1:0" role="group" :data-mode="kr?'kraje':'zhluky'" aria-label="Schematická mapa miest. Na mapu sa Tabom vstúpi jednou zastávkou: šípky presúvajú medzi značkami a na okraji posúvajú mapu, plus a mínus približujú, Enter vyberie značku. Pri malom priblížení je jeden zhluk na kraj. Zoznam miest je plnohodnotná náhrada mapy." @wheel.prevent="wheel" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @keydown="key" @focusin="onFocus" @focusout="onBlur">
  <svg :width="w" :height="h" class="map-svg">
    <defs><symbol v-for="t in Object.keys(TYC)" :key="t" :id="sid(t)" viewBox="0 0 24 24" v-html="ico(t)"></symbol></defs>
    <g :transform="tf" class="map-base"><path :d="GRAT" class="map-grat"/><path :d="LAND" class="map-land"/><path v-for="r in RIV" :key="r" :d="r" class="map-riv"/><path v-for="r in ROAD" :key="r" :d="r" class="map-road"/></g>
    <g class="map-towns" aria-hidden="true" v-if="!kr"><g v-for="t in towns" :key="t.n"><circle :cx="t.x" :cy="t.y" r="2.2"/><text :x="t.x+5" :y="t.y+3.5">{{ t.n }}</text></g></g>
    <g class="map-krl" aria-hidden="true" v-if="kr"><text v-for="it in krl" :key="it.k" :x="it.x.toFixed(1)" :y="(it.y+(KUP[it.kr.k]?-it.r-11:it.r+19)).toFixed(1)" text-anchor="middle">{{ it.kr.n }}</text></g>
    <g v-for="it in items" :key="it.k" class="mk" :class="{'mk-kr':!!it.kr,'mk-1':it.n===1}" role="button" :id="'mk-'+did(it.k)" :data-k="it.k" :data-kr="it.kr?it.kr.k:null" :data-t="it.n===1?it.p.type:it.ty.join(' ')" :data-st="it.n===1?it.st:null" :tabindex="it.k===curKey?0:-1" :aria-label="label(it)" @click.stop="click(it)" @keydown.enter.prevent.stop="click(it)" @keydown.space.prevent.stop="click(it)" :transform="'translate('+it.x.toFixed(1)+','+it.y.toFixed(1)+')'">
      <g class="mk-vis" :id="'mkv-'+did(it.k)">
      <template v-if="it.n>1"><circle :r="it.r+5" class="cl" :class="{sel:it.sel}" :style="{'--tc':it.ring}"/><circle :r="it.r" class="cl-in" :style="{'--tc':it.col}"/><text class="cl-t" y="4.5" text-anchor="middle" :style="{fill:it.fg}">{{ it.n }}</text><title>{{ label(it) }}</title></template>
      <template v-else>
        <circle :cy="PY" r="19" class="mk-hit"/>
        <circle :cy="PH" r="19" class="mk-halo" :class="{sel:selected.has(it.p.id)}"/>
        <circle :cy="PH" r="10.5" class="mk-pin" :class="'pst-'+it.st" :style="{'--tc':color?TYC[it.p.type]:'#231F20'}"/>
        <use :href="'#'+sid(it.p.type)" x="-6.5" :y="PH-6.5" width="13" height="13" class="mk-ic" :style="{color:color?(TYF[it.p.type]||'#fff'):'#fff'}"/>
        <g class="mk-st" :transform="'translate(10,'+(PH-10)+')'">
          <circle v-if="!color||it.st==='run'" r="4.6" :fill="color?STC.run:'#231F20'" class="mk-s"/>
          <path v-else-if="it.st==='notup'" d="M0-5.6L5.6 0 0 5.6-5.6 0z" :fill="STC.notup" class="mk-s"/>
          <path v-else-if="it.st==='expired'" d="M0-5.6L5.6 4.6-5.6 4.6z" :fill="STC.expired" class="mk-s"/>
          <rect v-else-if="it.st==='planned'" x="-4.4" y="-4.4" width="8.8" height="8.8" :fill="STC.planned" class="mk-s"/>
          <circle v-else r="4" fill="#fff" :stroke="STC.none" stroke-width="2" class="mk-s0"/>
        </g>
        <title>{{ label(it) }}</title>
      </template>
      </g>
    </g>
    <g class="mk-top" v-if="top" aria-hidden="true"><use :href="'#mkv-'+did(top.k)" :x="top.x" :y="top.y"/><circle class="mk-fhalo" :cx="top.x" :cy="top.cy" :r="top.r"/><circle class="mk-fring" :cx="top.x" :cy="top.cy" :r="top.r"/></g>
  </svg>
  <div class="map-rect" v-if="rect" :style="{left:rect.x+'px',top:rect.y+'px',width:rect.w+'px',height:rect.h+'px'}"></div>
  <button v-if="fsBtn" class="icon-btn sq map-fs" :aria-label="isFs?'Ukončiť celú obrazovku':'Zobraziť mapu a zoznam na celú obrazovku'" :title="isFs?'Ukončiť celú obrazovku (Esc)':'Celá obrazovka: mapa aj zoznam miest'" @click="$emit('fs')"><ic :n="isFs?'fsx':'fs'"></ic></button>
  <div class="map-ctl"><button class="icon-btn sq" aria-label="Priblížiť" @click="zoom(1.6)"><ic n="plus"></ic></button><button class="icon-btn sq" aria-label="Oddialiť" @click="zoom(0.62)"><ic n="minus"></ic></button><button class="icon-btn sq" aria-label="Zacieliť na všetky miesta" title="Zacieliť na všetky miesta" @click="reset"><ic n="fit"></ic></button><button v-if="box" class="icon-btn sq" :class="{on:boxOn}" :aria-pressed="boxOn" title="Vybrať miesta rámčekom (alebo Shift a ťahanie)" aria-label="Vybrať miesta rámčekom" @click="boxOn=!boxOn"><ic n="layout"></ic></button></div>
  <div class="map-lw">
    <p class="map-note" v-if="!S.listErr">{{ A.n(places.length,'miesto') }} na mape{{ kr ? ' · zhluky podľa krajov' : '' }}</p>
    <template v-if="color">
    <ul class="map-legt" v-if="legT.length" aria-label="Typ miesta (farba a ikona značky)"><li class="map-lh" aria-hidden="true">Typ</li><li v-for="t in legT" :key="t" :data-t="t"><svg width="18" height="18" viewBox="-11 -11 22 22" aria-hidden="true"><circle r="10.5" :fill="TYC[t]"/><use :href="'#'+sid(t)" x="-6.5" y="-6.5" width="13" height="13" :style="{color:TYF[t]||'#fff'}"/></svg>{{ A.TYPELABEL[t] }}</li></ul>
    <ul class="map-leg" aria-label="Stav miesta (odznak na značke)"><li class="map-lh" aria-hidden="true">Stav</li><li v-for="l in legend" :key="l[0]"><svg width="14" height="14" viewBox="-8 -8 16 16" aria-hidden="true"><circle v-if="l[0]==='run'" r="6" :fill="STC.run"/><path v-else-if="l[0]==='notup'" d="M0-8L8 0 0 8-8 0z" :fill="STC.notup"/><path v-else-if="l[0]==='expired'" d="M0-8L8 7-8 7z" :fill="STC.expired"/><rect v-else-if="l[0]==='planned'" x="-6" y="-6" width="12" height="12" :fill="STC.planned"/><circle v-else r="5" fill="#fff" :stroke="STC.none" stroke-width="2.5"/></svg>{{ l[1] }}</li></ul>
    </template>
  </div>
</div>`
  };

  C.PlaceList = {
    props: { places: Array, selected: { type: Object, default: () => new Set() }, active: Number, check: Boolean, rowH: { type: Number, default: 56 }, q: String, onlyProblems: Boolean, deploy: Boolean }, emits: ['pick', 'toggle', 'reset', 'deploy'],
    data() { return { top: 0, hh: 500, tabId: 0 }; },
    computed: {
      /* 14f2 (B F2): zoznam je jedna zastávka Tab (roving tabindex): šípky, Home/End, PageUp/PageDown presúvajú, Medzera vyberie, Enter otvorí */
      stop() { const r = this.rows; if (this.tabId && r.some((x) => x.p.id === this.tabId)) return this.tabId; if (this.active && r.some((x) => x.p.id === this.active)) return this.active; return r.length ? r[0].p.id : 0; },
      first() { return Math.max(0, Math.floor(this.top / this.rowH) - 4); },
      last() { return Math.min(this.places.length, Math.ceil((this.top + this.hh) / this.rowH) + 4); },
      rows() { this.S.v; return this.places.slice(this.first, this.last).map((p, i) => ({ p, i: A.info(p.id), y: (this.first + i) * this.rowH })); }
    },
    watch: { places() { this.top = 0; if (this.$refs.sc) this.$refs.sc.scrollTop = 0; } },
    mounted() { const ro = new ResizeObserver(() => { this.hh = this.$refs.sc.clientHeight; }); ro.observe(this.$refs.sc); this._ro = ro; this.hh = this.$refs.sc.clientHeight; },
    unmounted() { this._ro && this._ro.disconnect(); },
    methods: {
      scroll(e) { this.top = e.target.scrollTop; },
      key(e) {
        const t = e.target; if (!t || !t.classList || !t.classList.contains('pl-main')) return; const K = e.key;
        if (K === ' ' && this.check) { e.preventDefault(); const p = this.places.find((x) => x.id === +t.dataset.pid); if (p) this.$emit('toggle', p); return; }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageDown', 'PageUp'].includes(K)) return; e.preventDefault();
        const btns = [...this.$refs.sc.querySelectorAll('.pl-row .pl-main')]; const i = btns.indexOf(t); if (i < 0) return;
        const step = K === 'ArrowDown' ? 1 : K === 'ArrowUp' ? -1 : K === 'PageDown' ? 8 : K === 'PageUp' ? -8 : 0; const idx = this.places.findIndex((x) => x.id === +t.dataset.pid);
        const to = K === 'Home' ? 0 : K === 'End' ? this.places.length - 1 : Math.max(0, Math.min(this.places.length - 1, idx + step)); const p = this.places[to]; if (!p) return;
        this.tabId = p.id; const sc = this.$refs.sc; const y = to * this.rowH; if (y < sc.scrollTop) sc.scrollTop = y; else if (y + this.rowH > sc.scrollTop + sc.clientHeight) sc.scrollTop = y + this.rowH - sc.clientHeight;
        this.$nextTick(() => { const b = sc.querySelector('.pl-main[data-pid="' + p.id + '"]'); b && b.focus(); });
      },
      sub(i, p) { const d = A.disps(p); return 'SNR ' + p.snr + ' · ' + (d ? A.n(d.length, 'displej') + ' · ' : '') + (i.pl ? i.pl.name : i.plan ? 'od ' + A.fmtD(i.plan.from) : 'predvolený playlist'); }
    },
    template: `
<div class="pl-sc" ref="sc" @scroll="scroll" @keydown="key" role="list" aria-label="Zoznam miest">
  <div class="pl-in" :style="{height:places.length*rowH+'px'}">
    <div v-for="r in rows" :key="r.p.id" class="pl-row" role="listitem" :class="{on:active===r.p.id,sel:selected.has(r.p.id)}" :style="{top:r.y+'px',height:rowH+'px'}">
      <label class="pl-chk" v-if="check"><input type="checkbox" tabindex="-1" :checked="selected.has(r.p.id)" @change="$emit('toggle',r.p)" :aria-label="'Vybrať '+r.p.name"><i></i></label>
      <button class="pl-main" :data-pid="r.p.id" :tabindex="r.p.id===stop?0:-1" @focus="tabId=r.p.id" @click="$emit('pick',r.p)" :aria-current="active===r.p.id?'true':null">
        <span class="pl-ic" :class="'pty-'+r.p.type"><place-ic :t="r.p.type"></place-ic></span>
        <span class="pl-t"><b class="ell" :title="r.p.name">{{ r.p.name }}</b><span class="ell sm muted" :title="'SNR je číslo miesta vo Wertyze. '+sub(r.i,r.p)">{{ sub(r.i,r.p) }}</span></span>
        <span class="pl-st"><st :k="r.i.state"></st></span><span class="sr" v-if="check&&selected.has(r.p.id)">, vybrané</span>
      </button>
      <button type="button" class="btn btn-white pl-dep" v-if="deploy" :tabindex="r.p.id===stop?0:-1" :aria-label="'Zverejniť na mieste '+r.p.name" title="Zverejniť obsah na tomto mieste (otvorí Zverejniť obsah s týmto miestom)" @click.stop="$emit('deploy',r.p)"><ic n="pin" :s="16"></ic>Zverejniť</button>
    </div>
  </div>
  <div class="pl-empty" v-if="!places.length"><empty-state v-if="!S.places.length" icon="pin" title="Zatiaľ nemáte žiadne miesto" text="Miesta sa pridávajú vo Wertyze. Po pridaní sa zobrazia tu."></empty-state><empty-state v-else-if="onlyProblems" icon="check" title="Žiadne problémy" text="Všetko beží."></empty-state><empty-state v-else icon="search" title="Nič sa nenašlo" :q="q" text="Skúste iný výraz alebo zrušte niektorý filter." @reset="$emit('reset')"></empty-state></div>
</div>`
  };

  /* Prehrávanie playlistu: priesvitný čierny overlay cez stránku, playlist na takmer celý viewport, voliteľná veľkosť displeja, rýchlosť a pozastavenie */
  /* 14N2 (rozh. 62): voliteľné devs = [{ k, name, place, dev, disps: [{ i, name, size, mine, pl }] }] – typy zariadení vo výbere (Zhrnutie pri Zverejniť); zariadenie s viacerými
     displejmi sa prehrá naraz v rozložení zariadenia (stĺp pod sebou, obojstranný vedľa seba, mierka podľa uhlopriečky), mine = zverejňovaný playlist, inak to, čo beží dnes */
  /* 14Q5 (č. 106): playlist pre všetky displeje zariadenia sa prehrá v rozložení zariadenia aj bez devs (doplní ich sám); klik na displej ho urobí hlavným (interaktívnym –
     dotyk a povely APEX platia preň), strana B so zrkadlením „zrkadlí stranu A“. 14Q1 (dlh): ťuknutie na dotykovú plochu, dlaždicu, záložku pätičky a sekciu, ‹ Späť a návrat
     po nečinnosti – jedna implementácia pre Prehrať v editore playlistu, v Obsahu, na mieste aj pri Zverejniť (predtým len v editore). 14Q4 (dlh): povely APEX 1–6 v každom
     Prehrať (zariadenie playlistu s APEX); pri LED playliste bez čipov veľkosti. pl = playlist (slides so sub/subBack/subBtn/snd, touch, dev). */
  const footOf = (sl) => Object.values((sl && sl.sections) || {}).find((x) => x && x.type === 'footer') || null;
  /* 14R3 (rozh. 108): časovanie – speed 0 = Ručne (snímky sa samy nemenia, hodiny bežia ×1); poradie čipov od ručného po najrýchlejšie */
  const SPD = [[0, 'Ručne', 'Ručne – snímky sa samy nemenia, prepnete ich tlačidlami ‹ ›, šípkami ← → alebo klikom na snímku'], [1, 'Skutočné ×1', 'Skutočné časovanie'], [10, '×10', 'Zrýchlené ×10'], [60, '×60', 'Zrýchlené ×60']];
  const zo = (n) => ([4, 6, 7, 14, 16, 17].includes(n) || (n >= 40 && n < 50) || (n >= 60 && n < 80) || (n >= 100 && n < 200) ? 'zo ' : 'z ') + n; /* „Snímka 3 zo 7“, „z 5“ */
  C.SimOverlay = { props: { pl: Object, where: String, devs: Array }, emits: ['close'],
    /* 14R3: hold = čas strávený v režime Ručne (hodiny výberu snímky stoja), off = posun ručného kroku podľa displeja (kľúč = index displeja, zrkadlená strana B = 0) */
    data() { return { size: '31″', speed: 1, playing: true, t: Date.now(), gi: 0, main: 0, jump: 0, sub: null, msg: '', hl: false, apMsg: '', hold: 0, off: {}, say: '', SPD }; },
    computed: { sizes() { return Object.keys(D.SIZES); }, r() { const sp = A.spanOf(this.pl); return sp && sp.size === this.size ? sp.w / sp.h : (D.SIZES[this.size] || { r: 9 / 16 }).r; },
      lp() { return this.grp && !this.grp.disps[0].mine ? this.grp.disps[0].pl : this.pl; },
      slide() { if (this.tch && this.jump) return A.plView(this.pl, S.slides[this.jump - 1] || null); const pl = this.lp; return A.plView(pl, A.curSlide(pl, this.st(0))); },
      /* typy zariadení: zadané (Zverejniť) alebo celé zariadenie playlistu pre všetky displeje */
      G() { if (this.devs && this.devs.length) return this.devs; const p = this.pl; if (!A.plAll(p)) return null; const c = PWDEV.byId(p.dev);
        return [{ k: p.dev, name: A.devName(p) || c.name, place: c.name, dev: p.dev, disps: PWDEV.multi(p.dev).map((o, i) => ({ i, name: A.dLabel(p.dev, i), size: o[1], mine: true, pl: A.plD(p, i), mir: !!(p.mirror && i === 1) })) }]; },
      grp() { const G = this.G; return G && G.length ? G[Math.min(this.gi, G.length - 1)] : null; },
      /* 14O1 (rozh. 67): nástenka (mriežka) sa prehrá v mriežke displejov; spojené plátno je jeden blok cez svoje displeje s hranicami (preview.js), ostatné displeje samostatne */
      grid() { return this.multi && window.PWDEV ? PWDEV.join(this.grp.dev) : null; },
      gst() { const g = this.grid; if (!g) return {}; const c = PWDEV.byId(this.grp.dev), [w, h] = PWDEV.dims(c, 0); const ar = (g[0] * w) / (g[1] * h); return { '--gc': g[0], '--gr': g[1], aspectRatio: ar.toFixed(4), width: 'min(100cqw, calc((100cqh - 30px) * ' + ar.toFixed(4) + '))' }; },
      cells() { const g = this.grid; if (!g) return []; const C = g[0], ds = this.grp.disps, used = new Set(), out = []; const plOf = (x) => (x.mine ? x.pl || this.pl : x.pl);
        const blk = (d, pl, mine) => { const sp = d.length > 1 ? A.span({ dev: this.grp.dev, d }) : null; d.forEach((i) => used.add(i)); out.push({ k: d.join('-'), d, pl, mine, sp, st: sp ? { gridColumn: (sp.c0 + 1) + ' / span ' + sp.cols, gridRow: (sp.r0 + 1) + ' / span ' + sp.rows } : { gridColumn: String(d[0] % C + 1), gridRow: String(Math.floor(d[0] / C) + 1) }, lab: A.dLab(d) + (sp ? ' · spojené plátno' : '') }); };
        if (this.grp.span) blk(this.grp.span, this.pl, true);
        ds.forEach((x) => { if (used.has(x.i)) return; const pl = plOf(x); const sd = pl && pl.span && pl.span.dev === this.grp.dev && pl.span.d.includes(x.i) && pl.span.d.every((i) => { const y = ds.find((z) => z.i === i); return y && !used.has(i) && (plOf(y) || {}).id === pl.id; }) ? pl.span.d : [x.i]; blk(sd, pl, x.mine); });
        return out; }, clock() { const d = new Date(this.t); const p2 = (n) => String(n).padStart(2, '0'); return p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds()); },
      multi() { return !!(this.grp && this.grp.disps.length > 1); },
      row() { return this.multi && this.grp.dev === 'obojstr'; },
      boxes() { if (!this.multi) return []; return this.grp.disps.map((d) => { const r = (D.SIZES[d.size] || { r: 9 / 16 }).r, inch = parseFloat(String(d.size).replace(',', '.')) || 31, h = inch / Math.sqrt(1 + r * r); return { d, w: +(r * h).toFixed(2), h: +h.toFixed(2), pl: d.mine ? d.pl || this.pl : d.pl }; }); },
      /* mierka --k z rozmerov plochy (container query jednotky .sim-stage): 34 px popis nad displejom, 18 px medzera */
      kst() { const b = this.boxes, n = b.length; if (!n) return {}; const sum = (k) => b.reduce((a, x) => a + x[k], 0), mx = (k) => Math.max(...b.map((x) => x[k]));
        return { '--k': this.row ? `min(calc((100cqw - ${18 * (n - 1)}px) / ${sum('w')}), calc((100cqh - 34px) / ${mx('h')}))` : `min(calc(100cqw / ${mx('w')}), calc((100cqh - ${34 * n + 18 * (n - 1)}px) / ${sum('h')}))` }; },
      /* hlavný displej (14Q5): jediný displej, inak zvolený v rozložení zariadenia; jeho snímka dostáva dotyk a povely APEX */
      mainB() { return this.multi ? this.boxes.find((b) => b.d.i === this.main) || this.boxes[0] : null; },
      mainPl() { return this.mainB ? this.mainB.pl : this.lp; },
      onSlide() { if (!this.mainB) return this.slide; const p = this.mainB.pl; return p ? A.curSlide(p, this.st(this.mk)) : null; },
      /* 14R3 (rozh. 108): ručný krok mení hlavný displej (nástenka: blok s hlavným displejom), ostatné displeje bežia ďalej */
      mcell() { return this.grid ? this.cells.find((x) => x.d.includes(this.main)) || this.cells[0] : null; },
      mk() { return this.grid ? (this.mcell ? this.mcell.d[0] : 0) : this.mainB ? this.kOf(this.mainB.d) : 0; },
      npl() { return this.grid ? (this.mcell || {}).pl : this.mainPl; },
      mains() { return this.pl ? this.pl.slides.filter((x) => A.itSl(x) && !x.sub && S.slides[A.itSl(x) - 1] && !S.slides[A.itSl(x) - 1].del).map(A.itSl) : []; },
      /* poloha na hlavnom displeji { i, n, sl }: dotykový = hlavné snímky (podsnímka patrí rodičovi), inak snímky, ktoré sa teraz striedajú (A.itSl, platnosť) */
      nav() { if (this.tch) { const m = this.mains, i = Math.max(0, m.indexOf(this.sub ? this.sub.parent : this.jump)); return m.length ? { i, n: m.length, sl: S.slides[m[i] - 1] } : null; }
        const T = this.st(this.mk), ss = this.seq(this.npl, T); if (!ss.length) return null; const i = this.cyc(ss, T).i; return { i, n: ss.length, sl: S.slides[A.itSl(ss[i]) - 1] }; },
      mlab() { return this.grid ? (this.cells.length > 1 ? this.mcell.lab : '') : this.mainB ? this.mainB.d.name : ''; },
      caps() { return A.devCaps(this.mainPl || this.pl || {}, true); },
      tch() { const p = this.pl; return !!(p && p.touch && !this.multi && (!this.grp || this.grp.disps[0].mine)); },
      led() { return !!A.ledOf(this.pl); },
      hint() { const q = this.sub; return q ? 'Podsnímka' + (q.sec > 0 ? ' · po ' + q.sec + ' s nečinnosti sa vráti na snímku „' + (S.slides[q.parent - 1] || {}).name + '“' : ' · bez návratu po nečinnosti') : 'Ťuknite na dotykovú plochu, dlaždicu alebo záložku – ako na displeji.'; } },
    watch: { grp: { immediate: true, handler(g) { if (g && !this.multi) this.size = g.disps[0].size; this.off = {}; } } },
    methods: { slideOf(pl, k) { return pl ? A.curSlide(pl, this.st(k || 0)) : null; },
      /* 14R3: hodiny výberu snímky displeja k (čas prehrávania bez času v režime Ručne + ručný posun displeja) */
      st(k) { return this.t - this.hold + (this.off[k] || 0); },
      kOf(d) { return d.mir ? 0 : d.i; },
      seq(pl, T) { return pl ? pl.slides.filter((x) => A.itSl(x) && !x.sub && x.sec > 0 && A.slValid(x, T)) : []; }, /* rovnaké poradie a platnosť ako A.curSlide */
      cyc(ss, T) { const p = (T / 1000) % ss.reduce((a, x) => a + x.sec, 0); let i = 0, a = 0; while (i < ss.length - 1 && p >= a + ss[i].sec) { a += ss[i].sec; i++; } return { i, p }; },
      /* ‹ › / ← → / klik: dotykový playlist ide po hlavných snímkach, inak sa hodiny hlavného displeja posunú na začiatok zvolenej snímky (+1 ms proti zaokrúhleniu) a odtiaľ bežia ďalej */
      step(d) { if (this.tch) { const m = this.mains; if (!m.length) return; const i = m.indexOf(this.sub ? this.sub.parent : this.jump); this.go(m[(Math.max(0, i) + d + m.length) % m.length]); }
        else { const k = this.mk, T = this.st(k), ss = this.seq(this.npl, T); if (!ss.length) return; const c = this.cyc(ss, T), j = (c.i + d + ss.length) % ss.length; this.off[k] = (this.off[k] || 0) + (ss.slice(0, j).reduce((a, x) => a + x.sec, 0) - c.p) * 1000 + 1; }
        this.$nextTick(() => { const n = this.nav; this.say = n ? 'Snímka ' + (n.i + 1) + ' ' + zo(n.n) + ': ' + (n.sl ? n.sl.name : '') : ''; }); },
      dm(b) { if (b.d.i === this.main) return; this.main = b.d.i; this.apMsg = ''; },
      gc(b) { if (b.d[0] === this.mk) this.step(1); else this.main = b.d[0]; }, /* nástenka: klik na hlavný blok = ďalšia snímka, na iný ho urobí hlavným */
      cap(b) { const t = b.d.mir ? 'zrkadlí stranu A' : !this.devs ? A.n(b.pl.slides.filter(A.itSl).length, 'snimka') : b.d.mine ? 'zverejňovaný obsah' : b.pl ? 'beží dnes: ' + b.pl.name : 'bez obsahu'; return this.mainB === b && !this.devs ? 'hlavný · ' + t : t; }, /* pri Zverejniť ostáva popis „zverejňovaný obsah / beží dnes“ (hlavný displej ukazuje rám) */
      /* ---- dotyk (14Q1, č. 91): poradie ťuknutia = voľná plocha, dlaždica Info menu, záložka pätičky, celá sekcia ---- */
      bs(j) { const a = this.pl.slides; while (j > 0 && a[j] && a[j].sub) j--; return j; },
      tap(e) { if (!this.tch) { this.step(1); return; } /* 14R3: nedotykový playlist – klik na snímku = ďalšia */ if (!e.target.closest || e.target.closest('.q1-simx')) return; const cur = S.slides[this.jump - 1]; if (!cur) return; this.idle();
        const hot = e.target.closest('[data-hot]'); const h = hot ? (cur.hots || []).find((x) => String(x.id) === hot.getAttribute('data-hot')) : null; if (h) { this.act(h, 'Dotyková plocha „' + h.name + '“'); return; }
        const t = e.target.closest('[data-tile]'); const lk = (x) => (x ? String(x.getAttribute('data-lk') || '').split(',').filter(Boolean).map(Number)[0] || 0 : 0); if (t && lk(t)) { this.go(lk(t)); return; }
        const f = e.target.closest('[data-tab]'); if (f) { this.tab(+f.getAttribute('data-tab'), cur); return; }
        const z = e.target.closest('.dz[data-tch]'); const st = z ? A.secTouch((cur.sections || {})[z.getAttribute('data-z')]) : null; if (st) this.act(st, 'Sekcia'); },
      act(t, who) { if (A.speak(t.act) && !this.caps.spk) { this.msg = who + ': zariadenie nemá reproduktor, nič sa neprehrá.'; return; } if (t.act === 'sub') { if (t.target && S.slides[t.target - 1]) this.go(t.target); else this.msg = who + ' nemá cieľ – dotyk nič neurobí.'; return; } this.msg = A.tRun(t); },
      /* prechod na snímku: podsnímka si pamätá rodiča (hlavnú snímku svojho bloku) – tlačidlo ‹ Späť a návrat po nečinnosti vedú naň */
      go(id) { const a = this.pl.slides; if (!S.slides[id - 1]) return; const j = a.findIndex((x) => x.slide === id && x.sub); const it = j >= 0 ? a[j] : null; this.sub = it ? { parent: A.itSl(a[this.bs(j)]), sec: it.subBack === undefined ? 30 : +it.subBack || 0, btn: it.subBtn !== false } : null; this.jump = id; this.msg = ''; this.idle(); },
      back() { const q = this.sub; if (!q) return; clearTimeout(this._sit); this.sub = null; this.jump = q.parent; this.msg = 'Návrat na snímku „' + (S.slides[q.parent - 1] || {}).name + '“.'; this.$nextTick(() => { const b = document.getElementById('q1-sim-hl'); b && b.focus(); }); },
      idle() { clearTimeout(this._sit); const q = this.sub; if (q && q.sec > 0) this._sit = setTimeout(() => this.back(), q.sec * 1000); },
      tab(k, cur) {
        const a = this.pl.slides; const f = footOf(cur); const act = (f && ((f.props || {}).acts || [])[k]) || ''; const mains = this.mains; const base = this.sub ? this.sub.parent : this.jump;
        if (A.speak(act) && !this.caps.spk) { this.msg = 'Zariadenie nemá reproduktor, nič sa neprehrá.'; return; }
        if (act === 'say') { A.voice(A.slSay(cur)); this.msg = 'Displej prečíta snímku „' + cur.name + '“.'; return; }
        if (act === 'snd') { const it = a.find((x) => A.itSl(x) === this.jump); this.msg = it && it.snd && A.sndGo('gal', it.snd) ? 'Prehrá sa zvuk snímky.' : 'Snímka nemá nastavený zvuk (Nastavenia snímky v playliste › Pokročilé).'; return; }
        if (act === 'prev' || act === 'next') { const i = mains.indexOf(base); if (mains.length) this.go(mains[(Math.max(0, i) + (act === 'next' ? 1 : -1) + mains.length) % mains.length]); return; }
        if (act === 'home') { if (mains.length) this.go(mains[0]); return; }
        const tb = A.tlBuild(a).tabs.find((x) => x.k === k); if (tb && tb.target >= 0) this.go(a[tb.target].slide);
      },
      /* 14Q4: povel APEX – platí pre snímku na hlavnom displeji (rozpracovaná snímka vo vloženom editore = jej stav v editore) */
      apex(n) { const v = this.onSlide; if (!v) { this.apMsg = 'Na displeji nie je žiadna snímka.'; return; } const live = S.pl && S.pl.mode === 'snimka' && S.sn && S.sn.id === v.id ? { name: v.name, sections: S.sn.sec, apex: S.sn.apex } : v;
        const r = A.apexRows(live, this.caps)[n - 1]; this.apMsg = A.apexPlay(r, live); } },
    created() { this.size = (this.pl && this.pl.size) || '31″'; if (this.grp && !this.multi) this.size = this.grp.disps[0].size; this._i = setInterval(() => { if (!this.playing) return; const dt = 250 * (this.speed || 1); this.t += dt; if (!this.speed) this.hold += dt; }, 250);
      if (this.tch) { const g = A.tlBuild(this.pl.slides); this.jump = g.entry >= 0 ? A.itSl(this.pl.slides[g.entry]) : 0; } /* dotykový playlist sa začína vstupnou snímkou a ďalej ide len dotykom */ },
    mounted() { this._t = A.trap(this.$refs.box, () => this.$emit('close')); this.$nextTick(() => this.$refs.cl && this.$refs.cl.focus());
      /* 14R3: ← → prepnú snímku, keď fokus nie je v poli (zaškrtávacie pole šípky nepoužíva) */
      this._kd = (e) => { if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return; const t = e.target; if (t && (t.isContentEditable || /^(TEXTAREA|SELECT)$/.test(t.tagName) || (t.tagName === 'INPUT' && t.type !== 'checkbox'))) return; e.preventDefault(); this.step(e.key === 'ArrowRight' ? 1 : -1); };
      window.addEventListener('keydown', this._kd); },
    unmounted() { clearInterval(this._i); clearTimeout(this._sit); this._t && this._t(); window.removeEventListener('keydown', this._kd); },
    template: `<teleport to=".frame"><div class="sim-ov" @click.self="$emit('close')"><div class="sim-box" ref="box" role="dialog" aria-modal="true" @click.self="$emit('close')" :aria-label="'Prehrávanie playlistu '+pl.name">
      <header class="sim-h"><div class="grow"><span class="sim-k"><ic n="layers" :s="16"></ic>Prehrávanie playlistu{{ where ? ' · ' + where : '' }}</span><b class="ell" :title="pl.name">{{ pl.name }}</b></div><div class="sim-devs" v-if="G&&G.length>1" role="group" aria-label="Typ zariadenia"><button v-for="(g,i) in G" :key="g.k" type="button" class="chip sm" :class="{on:gi===i}" :aria-pressed="String(gi===i)" :title="'Napríklad '+g.place" @click="gi=i">{{ g.name }}</button></div><button ref="cl" class="btn btn-white sim-x" aria-label="Zavrieť prehrávanie" title="Zavrieť (Esc)" @click="$emit('close')"><ic n="x" :s="18"></ic>Zavrieť</button></header>
      <p class="sim-mh" id="q5-sim-mh" v-if="multi&&!grid"><ic n="monitor" :s="16"></ic>Všetky displeje zariadenia prehrávajú súčasne · kliknutím na displej ho prepnete na hlavný (dotyk a povely APEX platia pre hlavný displej)</p>
      <div class="sim-stage" @click.self="$emit('close')"><div class="sim-grid" v-if="grid" role="group" :aria-label="grp.name+', '+grp.place+': všetky displeje'"><div class="sim-gw" :style="gst"><figure class="sim-gc" v-for="b in cells" :key="b.k" :style="b.st" :data-d="b.d.join(',')" :class="{mine:b.mine,span:!!b.sp,main:cells.length>1&&b.d[0]===mk}" @click="gc(b)"><div class="dwrap" v-if="slideOf(b.pl,b.d[0])"><disp :slide="A.plView(b.pl, slideOf(b.pl,b.d[0]))" :size="b.pl.size" :now="t" live></disp></div><div class="thumb-empty" v-else><ic n="ban" :s="18"></ic><span>Bez obsahu</span></div><figcaption class="sim-gl"><b>{{ b.lab }}</b><span :class="{mine:b.mine}">{{ b.mine ? 'zverejňovaný obsah' : b.pl ? 'beží dnes: ' + b.pl.name : 'bez obsahu' }}</span></figcaption></figure></div></div><div class="sim-multi" v-else-if="multi" :class="{row}" :style="kst" role="group" :aria-label="grp.name+', '+grp.place+': všetky displeje'"><figure class="sim-dd" v-for="b in boxes" :key="b.d.i" :data-di="b.d.i" :class="{main:mainB===b}" :style="{width:'calc(var(--k) * '+b.w+')'}" @click="mainB===b?step(1):dm(b)"><figcaption class="sim-dl"><button type="button" class="sim-dm" :aria-pressed="String(mainB===b)" :aria-label="b.d.name+(mainB===b?', hlavný displej':', prepnúť na hlavný displej')" @click.stop="dm(b)"><b>{{ b.d.name }}</b></button><span :class="{mine:b.d.mine}">{{ cap(b) }}</span></figcaption><div class="sim-d1" :style="{height:'calc(var(--k) * '+b.h+')'}"><div class="dwrap" v-if="slideOf(b.pl,kOf(b.d))"><disp :slide="A.plView(b.pl, slideOf(b.pl,kOf(b.d)))" :size="b.d.size" :now="t" live></disp></div><div class="thumb-empty" v-else><ic n="ban" :s="22"></ic><span>Bez obsahu</span></div></div></figure></div>
      <div class="sim-d" v-else :class="{wide:r>1,'r3-clk':!tch&&!!nav}" :style="{'--r':r}" @click="tap"><div class="dwrap" v-if="slide"><disp :slide="slide" :size="size" :now="t" live></disp></div><div class="thumb-empty" v-else><ic n="ban" :s="26"></ic><span>{{ pl.slides.some(A.itSl) ? 'Teraz nie je platná žiadna snímka' : 'Prázdny playlist' }}</span></div><div class="q1-simx" :class="{hl}" v-if="tch"><button type="button" class="q1-sback" id="q1-sim-back" v-if="sub&&sub.btn" @click.stop="back">‹ Späť</button></div></div></div>
      <nav class="sim-nav" id="r3-nav" aria-label="Prepínanie snímok"><button type="button" class="btn btn-sm btn-white" id="r3-prev" :disabled="!nav||nav.n<2" title="Predchádzajúca snímka (←)" @click="step(-1)"><ic n="chl" :s="16"></ic>Predchádzajúca</button><span class="sim-pos" id="r3-pos" :title="nav&&nav.sl?nav.sl.name:''"><span class="sim-pk" v-if="mlab">{{ mlab }} ·</span><b id="r3-num">{{ nav ? (nav.i+1)+' / '+nav.n : '–' }}</b><span class="ell" id="r3-name" v-if="nav&&nav.sl">{{ nav.sl.name }}</span></span><button type="button" class="btn btn-sm btn-white" id="r3-next" :disabled="!nav||nav.n<2" title="Ďalšia snímka (→)" @click="step(1)">Ďalšia<ic n="chr" :s="16"></ic></button><span class="sr" id="r3-say" aria-live="polite">{{ say }}</span></nav>
      <footer class="sim-c"><div class="sim-g" v-if="!grp&&!led" role="group" aria-label="Veľkosť displeja"><span>Veľkosť</span><button v-for="s in sizes" :key="s" class="chip sm" :class="{on:size===s}" :aria-pressed="size===s" @click="size=s">{{ s }}</button></div>
        <div class="sim-g" role="group" aria-label="Časovanie"><span>Časovanie</span><button v-for="x in SPD" :key="x[0]" type="button" class="chip sm" :data-sp="x[0]" :class="{on:speed===x[0]}" :aria-pressed="String(speed===x[0])" :title="x[2]" @click="speed=x[0]">{{ x[1] }}</button></div>
        <button class="btn btn-sm btn-white" :aria-pressed="!playing" @click="playing=!playing"><ic :n="playing?'pause':'play'" :s="16"></ic>{{ playing?'Pozastaviť':'Prehrať' }}</button><span class="sim-t">Čas prehrávania {{ clock }}</span>
        <div class="sim-g q4-simap" id="q4-simap" role="group" aria-label="APEX – povely z vysielačky" v-if="caps.apex"><span>APEX</span><button type="button" v-for="n in 6" :key="n" class="chip sm q4-povel" :data-povel="n" :title="'Povel '+n+' z vysielačky – prehrá, čo zariadenie povie pri snímke na '+(mainB?'hlavnom displeji':'displeji')" @click.stop="apex(n)">Povel {{ n }}</button><span class="sim-t q4-simapm" id="q4-simap-msg" role="status">{{ apMsg }}</span></div>
        <div class="sim-g q1-simc" v-if="tch"><label class="check sm q1-simhl"><input type="checkbox" id="q1-sim-hl" v-model="hl"><i></i><span>Zvýrazniť dotykové plochy</span></label><span class="sim-t q1-simmsg" id="q1-sim-msg" role="status">{{ msg || hint }}</span></div></footer>
    </div></div></teleport>` };
  C.PlacePanel = {
    props: { place: Object }, emits: ['close'],
    data() { return { sim: false, size: '31″', speed: 1, off: 0, playing: true, t: null, retry: {}, adding: false }; },
    computed: {
      i() { this.S.v; return A.info(this.place.id); },
      pl() { return this.i.pl; },
      defPl() { return this.S.playlists.find((p) => p.def); },
      shownPl() { return this.pl || this.defPl; },
      now() { return this.S.tick; },
      slide() { return A.plView(this.shownPl, A.curSlide(this.shownPl, this.now)); },
      list() { this.S.v; return A.assignsOf(this.place.id); },
      src() { return this.S.dataSources.filter((d) => d.place === this.place.id); },
      tl() {
        const now = Date.now(), D1 = 864e5; let lo = now - 21 * D1, hi = now + 75 * D1;
        this.list.forEach((x) => { lo = Math.min(lo, x.from - 3 * D1); if (x.to) hi = Math.max(hi, x.to + 3 * D1); });
        lo = Math.max(lo, now - 120 * D1); hi = Math.min(hi, now + 200 * D1); const rg = hi - lo; const pos = (t) => Math.min(100, Math.max(0, (t - lo) / rg * 100));
        const MON = ['jan', 'feb', 'mar', 'apr', 'máj', 'jún', 'júl', 'aug', 'sep', 'okt', 'nov', 'dec']; const ticks = []; const d = new Date(lo); d.setDate(1); d.setHours(0, 0, 0, 0); d.setMonth(d.getMonth() + 1);
        while (d.getTime() < hi) { ticks.push({ p: pos(d.getTime()), l: MON[d.getMonth()] + (d.getMonth() === 0 ? ' ' + d.getFullYear() : '') }); d.setMonth(d.getMonth() + 1); }
        return { today: pos(now), ticks, rows: this.list.map((a) => { const l = pos(a.from), r = a.to ? pos(a.to) : 100; return { a, l, w: Math.max(2, r - l), st: A.asState(a), open: !a.to }; }) };
      },
      sizes() { return Object.keys(D.SIZES); },
      /* 14i3: displeje zariadenia (stĺp, obojstranný): čo na ktorom beží */
      dsp() { this.S.v; return A.dispRows(this.place); }, /* 14O1: displeje so spojeným plátnom sú jeden riadok „Displej 1–4 · spojené plátno“ */
      dspN() { this.S.v; return (A.disps(this.place) || []).length; }, joinable() { return !!(window.PWDEV && PWDEV.join(this.place.dev)); },
      devLine() { const p = this.place, d = p.dev && PWDEV.byId(p.dev); return d ? d.name : 'Jeden displej'; },
      parts() { this.S.v; return A.partAreas ? A.partAreas(this.place) : []; } /* 14R3: plocha partnera na mieste (riadok s odkazom do Zdieľania) */
    },
    watch: { place() { this.sim = false; this.off = 0; this.size = (this.shownPl || {}).size || '31″'; } },
    created() { this.size = (this.shownPl || {}).size || '31″'; this._t = setInterval(() => { if (this.sim && this.playing) this.off += 500 * (this.speed - 1) + 0; }, 500); },
    unmounted() { clearInterval(this._t); },
    methods: {
      stl(a) { return { active: 'Beží', planned: 'Naplánované', expired: 'Expirovaný', notup: 'Čaká na zverejnenie' }[A.asState(a)]; },
      stk(a) { return A.asState(a); },
      end(a) { const u = A.endAssign(a); A.toast('Priradenie sa ukončilo.', { undo: u }); },
      cancel(a) { const i = S.assignments.indexOf(a); S.assignments.splice(i, 1); S.v++; A.toast('Naplánované priradenie sa zrušilo.', { undo: () => { S.assignments.push(a); S.v++; } }); },
      upload(a) { a.up = true; S.v++; A.toast('Priradenie sa zverejnilo na mieste.'); },
      change() { A.wizStart({ places: [this.place.id] }); },
      changeD(di) { A.wizStart({ places: [this.place.id], disp: di }); },
      dpl(d) { const a = d.inf.active || d.inf.pend || d.inf.plan || d.inf.list[0]; return a ? S.playlists[a.pl - 1].name : ''; },
      dtxt(a) { const n = A.dispName(this.place, a.disp); return n ? ' · ' + n : ''; },
      msg() { A.msgOpen({ places: [this.place.id] }); },
      tryAgain(d) { this.retry[d.id] = true; setTimeout(() => { d.status = 'ok'; d.lat = 90; d.checked = Date.now(); this.retry[d.id] = false; S.v++; A.toast('Zdroj dát „' + d.name + '“ je opäť dostupný.'); }, 900); },
      openPl(id) { A.go('studio-' + id); }
    },
    template: `
<drawer :title="place.name" :sub="'SNR '+place.snr+' · '+A.TYPELABEL[place.type]+(place.plat>1?' · Nástupište '+place.plat:'')" @close="$emit('close')">
  <section class="pp-sec">
    <div class="pp-now">
      <div class="pp-disp"><div class="dwrap" v-if="slide"><disp :slide="slide" :size="shownPl.size" :now="now" live></disp></div><div class="thumb-empty" v-else><ic n="ban" :s="26"></ic><span>Nič sa nezobrazuje</span></div></div>
      <div class="pp-meta">
        <h3 class="h3">{{ i.state==='run' ? 'Beží teraz' : 'Teraz beží predvolený playlist' }}</h3>
        <p class="pp-pl"><button class="plink" v-if="shownPl" :title="'Otvoriť playlist „'+shownPl.name+'“ v editore'" :disabled="!A.hashOk('studio-'+shownPl.id)" @click="openPl(shownPl.id)"><span class="plink-k"><ic n="layers" :s="14"></ic>Playlist</span><b class="ell">{{ shownPl.name }}</b><ic n="chr" :s="16"></ic></button><span v-else>–</span></p>
        <p class="muted sm" v-if="!pl && defPl">{{ { notup: 'Priradený playlist „' + (i.pend && S.playlists[i.pend.pl-1].name) + '“ čaká na zverejnenie na mieste. Zatiaľ beží predvolený playlist.', expired: 'Posledné priradenie vypršalo. Beží predvolený playlist.', planned: 'Priradený playlist sa spustí ' + (i.plan ? A.rel(i.plan.from) : '') + '. Zatiaľ beží predvolený playlist.', none: 'Na mieste nie je priradený žiadny playlist, preto beží predvolený.' }[i.state] }}</p>
        <p class="muted sm" v-if="shownPl&&shownPl.slides.length">{{ A.n(shownPl.slides.filter(A.itSl).length,'snímka') }}, slučka {{ A.dur(A.plSecs(shownPl)) }}{{ A.plAll(shownPl) ? ' · všetky displeje zariadenia' : '' }}</p>
        <p class="sm" id="q4-pp-veh" v-if="i.active&&i.active.veh">Vo vozidle: {{ A.vehTxt(i.active.veh) }}</p>
        <p class="sm r3-part" v-for="a in parts" :key="a.id+'|'+a.name+'|'+a.size"><ic n="users" :s="14"></ic>Plocha partnera: <b>{{ a.partner }}</b> · {{ A.partK(a.rect).t }}<template v-if="parts.length>1"> · {{ a.size }}</template><template v-if="A.can('share')"> · <a class="r3-pgo" :href="A.href('zdielanie-'+a.id)" @click="A.nav($event,()=>A.go('zdielanie-'+a.id))" :aria-label="'Zdieľanie pre partnera '+a.partner">Zdieľanie</a></template></p>
        <st :k="i.state"></st>
        <p class="bad-t sm" v-if="i.down"><ic n="alert" :s="14"></ic> Zdroj dát je nedostupný, odchody sa nemusia aktualizovať.</p>
        <p class="o-t sm" v-if="i.soon"><ic n="clock" :s="14"></ic> Obsah expiruje {{ A.rel(i.active.to) }} ({{ A.fmt(i.active.to) }}).</p>
      </div>
    </div>
    <div class="row wrap g8 mt"><button v-if="A.can('publish')" class="btn" :class="i.state==='notup'?'btn-white':'btn-green'" @click="change"><ic n="pin" :s="18"></ic>Zverejniť obsah</button><button v-if="A.can('msg')" class="btn btn-white" @click="msg"><ic n="msg" :s="18"></ic>Poslať správu sem</button><button class="btn btn-white" :aria-haspopup="'dialog'" :disabled="!shownPl" @click="sim=true"><ic n="play" :s="18"></ic>Prehrať</button></div>
    <sim-overlay v-if="sim" :pl="shownPl" :where="place.name" @close="sim=false"></sim-overlay>
  </section>
  <section class="pp-sec" id="pp-disps" v-if="dsp">
    <h3 class="h3">Displeje zariadenia <help-tip term="viacdisplej"></help-tip></h3>
    <p class="muted sm">{{ A.devName(place) }} má {{ A.n(dspN,'displej') }}. {{ dsp.some((d)=>d.all) ? 'Všetky displeje plní jeden playlist – každý displej má v ňom vlastné snímky.' : joinable ? 'Obsah môže byť pre jeden displej alebo spojené plátno cez viac displejov.' : 'Každý má vlastný obsah, alebo jeden playlist pre všetky displeje.' }}</p>
    <ul class="alist dsp-l"><li v-for="d in dsp" :key="d.i" :data-di="d.i" :data-ds="d.ds.join(',')" :class="{'dsp-span':d.span}"><div class="grow"><b>{{ d.name }}</b><span class="sm muted ell" :title="dpl(d)">{{ dpl(d) || 'Nič nezverejnené' }}</span></div><st v-if="d.inf.state!=='none'" :k="d.inf.state"></st><button v-if="A.can('publish')" class="btn btn-sm btn-white dsp-go" :aria-label="d.all?'Zverejniť obsah na všetkých displejoch':'Zverejniť obsah na displeji '+d.name" @click="d.all?change():changeD(d.i)">Zverejniť obsah</button></li></ul>
  </section>
  <section class="pp-sec">
    <h3 class="h3">Kedy sa čo zobrazuje <help-tip term="priradenie"></help-tip></h3>
    <p class="muted sm">Každý riadok je jedno priradenie playlistu. Pás ukazuje, odkedy dokedy platí.</p>
    <ul class="kt-leg" aria-label="Legenda farieb"><li><i class="s-active"></i>Beží</li><li><i class="s-notup"></i>Čaká na zverejnenie</li><li><i class="s-expired"></i>Expirovaný</li><li><i class="s-planned"></i>Naplánované</li></ul>
    <div class="kt" v-if="list.length">
      <div class="kt-axis" aria-hidden="true"><span v-for="t in tl.ticks" :key="t.l" :style="{left:t.p+'%'}">{{ t.l }}</span><span class="kt-dnes" :style="{left:tl.today+'%',transform:tl.today<12?'translateX(-10px)':tl.today>88?'translateX(calc(-100% + 10px))':'translateX(-50%)'}">Dnes {{ A.fmtD(Date.now()) }}</span></div>
      <div class="kt-rows">
        <div class="kt-r" v-for="r in tl.rows" :key="r.a.id">
          <div class="kt-t"><button class="plink grow" :title="'Otvoriť playlist „'+S.playlists[r.a.pl-1].name+'“ v editore'" :disabled="!A.hashOk('studio-'+r.a.pl)" @click="openPl(r.a.pl)"><span class="plink-k"><ic n="layers" :s="14"></ic>Playlist</span><b class="ell">{{ S.playlists[r.a.pl-1].name }}</b><ic n="chr" :s="16"></ic></button><st :k="r.st" :text="stl(r.a)"></st></div>
          <div class="kt-track" aria-hidden="true"><span class="kt-tm" :style="{left:tl.today+'%'}"></span><span class="kt-b" :class="'s-'+r.st" :style="{left:r.l+'%',width:r.w+'%'}"></span></div>
          <div class="kt-d"><span class="sm">Od {{ A.fmt(r.a.from) }} do {{ r.a.to ? A.fmt(r.a.to) : 'bez konca' }}{{ dtxt(r.a) }}{{ r.a.rep && r.a.rep.k !== 'none' ? ' · ' + A.repTxt(r.a.rep, r.a.from) : '' }}<template v-if="r.a.veh"><br><span class="q5-veh">Vo vozidle: {{ A.vehTxt(r.a.veh) }}</span></template></span><div class="grow"></div><button class="btn btn-sm btn-ghost" v-if="(r.st==='active')&&A.can('publish')" @click="end(r.a)">Ukončiť</button><button class="btn btn-sm btn-ghost" v-if="(r.st==='planned')&&A.can('publish')" @click="cancel(r.a)">Zrušiť</button><button class="btn btn-sm btn-green btn-now" v-if="(r.st==='notup')&&A.can('publish')" :title="'Hneď zverejní „'+S.playlists[r.a.pl-1].name+'“ na tomto mieste, bez ďalšieho potvrdenia. Vrátiť sa dá cez Späť v oznámení.'" @click="upload(r.a)"><span class="ell">Zverejniť „{{ S.playlists[r.a.pl-1].name }}“ teraz</span></button></div>
        </div>
      </div>
    </div>
    <empty v-else icon="calendar" title="Zatiaľ žiadne priradenie" :text="A.can('publish')?'Použite Zverejniť obsah a vyberte playlist.':'Na tomto mieste beží predvolený playlist.'"></empty>
  </section>
  <section class="pp-sec">
    <h3 class="h3">Zdroje dát</h3>
    <ul class="alist" v-if="src.length"><li v-for="d in src" :key="d.id"><div class="grow"><b class="ell" :title="d.name">{{ d.name }}</b><span class="sm muted">{{ d.sub }} · {{ d.org }}</span></div><st :k="d.status"></st><button class="btn btn-sm btn-white" v-if="d.status==='down'" :disabled="retry[d.id]" @click="tryAgain(d)">{{ retry[d.id]?'Skúšam…':'Skúsiť znova' }}</button></li></ul>
    <p class="muted sm" v-else>Toto miesto nemá externý zdroj dát. <button v-if="A.can('src')" class="linkbtn" @click="S.ctx.addDs=place.id;A.go('nastavenia-zdroje')">Pridať zdroj dát</button></p>
  </section>
  <section class="pp-sec">
    <h3 class="h3">Zariadenie</h3>
    <dl class="dl"><dt>SNR <help-tip term="snr"></help-tip></dt><dd>{{ place.snr }}</dd><dt>Typ</dt><dd>{{ A.TYPELABEL[place.type] }}</dd><dt>Súradnice</dt><dd>{{ place.lat.toFixed(4) }}, {{ place.lon.toFixed(4) }}</dd><dt>Zariadenie</dt><dd>{{ devLine }}</dd></dl>
  </section>
</drawer>`
  };

  VIEWS['v-places'] = {
    props: ['arg'],
    data() { const c = S.ctx.places || {}; return { q: '', type: c.type || '', st: c.st || 'all', gids: c.gids || (c.gid ? [c.gid] : []), sel: new Set(), mobile: 'list', saving: false, gname: '', gtarget: 0, gerr: '', load: false, fs: '', fnote: null }; }, /* 14P3: S.ctx.places = { st, type, gids } (odkaz zvonka, napr. banner na Domove) */
    created() { delete S.ctx.places; },
    mounted() { this._fc = () => { if (this.fs === 'api' && document.fullscreenElement !== this.$refs.root) this.fs = ''; }; this._fk = (e) => { if (e.key === 'Escape' && this.fs === 'fb' && !document.querySelector('.drawer, .dlg, .sim-ov')) this.fsExit(); }; document.addEventListener('fullscreenchange', this._fc); window.addEventListener('keydown', this._fk); },
    unmounted() { document.removeEventListener('fullscreenchange', this._fc); window.removeEventListener('keydown', this._fk); if (this.fs) this.fsExit(); },
    computed: {
      kVis() { const s = this.sel; return s.size ? this.list.reduce((n, p) => n + (s.has(p.id) ? 1 : 0), 0) : 0; },
      active() { return this.arg ? +this.arg : 0; },
      place() { return this.active ? D.PBY[this.active] : null; },
      base() { S.v; return A.groupBase(this.gids); },
      list() { S.v; let a = this.base; if (this.type || (this.st && this.st !== 'all')) a = a.filter((p) => A.placeMatch(p, this.type, this.st)); if (this.q.trim()) a = A.find(a, this.q, 4000); return a; },
      narrow() { return S.w < 1250; },
      filtered() { return !!(this.q.trim() || this.type || this.st !== 'all' || this.gids.length); }, /* 14P3: „Vybrať všetky nájdené“ (14k1) je teraz „Označiť všetky nájdené (N)“ v riadku výberu nad zoznamom */
      mbTxt() { const f = this.fnote, n = this.sel.size; if (f && f.size === n && f.n === n) return 'Vybraných ' + A.num(n) + ' miest ' + (f.q ? 'z hľadania „' + f.q + '“' : 'podľa filtra'); return A.num(n) + ' ' + (n === 1 ? 'vybrané miesto' : n >= 2 && n <= 4 ? 'vybrané miesta' : 'vybraných miest'); },
      selArr() { return S.places.filter((p) => this.sel.has(p.id)); },
      selMap() { const s = new Set(this.sel); if (this.active) s.add(this.active); return s; },
      cur() { return { type: this.type, st: this.st, gid: this.gids[0] || 0, gids: this.gids.slice(), q: this.q.trim() }; } /* gid = prvá skupina pre súhrn v Moje filtre (v-help.js) */
    },
    watch: { list() { this.load = false; }, st() { this.flash(); }, type() { this.flash(); }, gids() { this.flash(); } },
    methods: {
      flash() { this.load = true; clearTimeout(this._f); this._f = setTimeout(() => (this.load = false), 280); },
      pick(p) { A.go('miesta-' + p.id); this.mobile = 'list'; },
      toggle(p) { const s = new Set(this.sel); s.has(p.id) ? s.delete(p.id) : s.add(p.id); this.sel = s; },
      /* rozh. 63: Označiť všetky / Zrušiť výber nájdených nad zoznamom miest */
      noneVis() { const v = new Set(this.list.map((p) => p.id)); this.sel = new Set([...this.sel].filter((id) => !v.has(id))); },
      boxSel(ids) { const s = new Set(this.sel); ids.forEach((i) => s.add(i)); this.sel = s; },
      all() { const s = new Set(this.sel); this.list.slice(0, 5000).forEach((p) => s.add(p.id)); this.sel = s; const q = this.q.trim(); this.fnote = { size: s.size, q, n: this.list.length }; /* 14k2 (F14): odkiaľ sa výber vzal */ },
      change() { A.wizStart({ places: [...this.sel] }); },
      deployOne(p) { A.wizStart({ places: [p.id] }); }, /* 14k2 (F6): rýchla akcia v riadku miesta, bez medzistránky s panelom */
      msg() { A.msgOpen({ places: [...this.sel] }); },
      saveGroup() { if (this.gtarget) { const g = S.groups.find((x) => x.id === this.gtarget); const before = [...g.places]; g.places = [...new Set([...g.places, ...this.sel])]; S.v++; this.gids = [g.id]; this.saving = false; this.gerr = ''; this.sel = new Set(); A.toast('Do skupiny „' + g.name + '“ sa pridalo ' + A.n(g.places.length - before.length, 'miesto') + '.', { undo: () => { g.places = before; S.v++; } }); return; } const n = this.gname.trim(); if (!n) { this.gerr = 'Zadajte názov skupiny.'; return; } if (S.groups.some((g) => g.name.toLowerCase() === n.toLowerCase())) { this.gerr = 'Skupina s týmto názvom už existuje.'; return; } const g = { id: A.uid(), name: n, places: [...this.sel] }; S.groups.push(g); this.gids = [g.id]; this.saving = false; this.gname = ''; this.gerr = ''; this.sel = new Set(); A.toast('Skupina „' + n + '“ je uložená (' + A.n(g.places.length, 'miesto') + ').'); },
      /* skutočná celá obrazovka (Fullscreen API) pre kontajner so zoznamom aj mapou; ak ju prehliadač/iframe nepovolí, rovnaké rozloženie ako fixný prekryv cez celé okno */
      async fsToggle() { if (this.fs) { this.fsExit(); return; } const el = this.$refs.root; try { if (document.fullscreenEnabled && el.requestFullscreen) { await el.requestFullscreen(); this.fs = 'api'; return; } } catch (e) { /* iframe bez allow=fullscreen */ } this.fs = 'fb'; },
      fsExit() { if (this.fs === 'api') { try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* nič */ } } this.fs = ''; },
      close() { A.go('miesta'); },
      resetAll() { this.type = ''; this.st = 'all'; this.gids = []; this.q = ''; },
      applyF(f) { this.type = f.type || ''; this.st = f.st || 'all'; this.gids = (f.gids || (f.gid ? [f.gid] : [])).filter((id) => S.groups.some((g) => g.id === id && !g.del)); this.q = f.q || ''; A.toast('Použitý filter „' + f.name + '“.'); }
    },
    template: `
<div class="places" ref="root" :class="{two:!narrow,fsfb:fs==='fb',isfs:!!fs}">
  <div class="pl-col" v-show="!narrow || mobile==='list'">
    <div class="pl-top">
      <div class="search-in w100"><ic n="search" :s="16"></ic><input class="inp" type="search" v-model="q" placeholder="Hľadať miesto, SNR alebo obec" aria-label="Hľadať miesto"></div>
      <place-fbar class="fbar pl-fbar" pid="pl-filters" bid="pl-fbtn" :hint="!sel.size" v-model:type="type" v-model:st="st" v-model:gids="gids" :base="base" :n="list.length"><template #mid><saved-filters kind="places" :cur="cur" :can="!!(cur.type||cur.st!=='all'||cur.gids.length||cur.q)" @apply="applyF"></saved-filters></template><template #end><span class="sm muted fcnt" aria-live="polite"><template v-if="!S.listErr">{{ A.n(list.length,'miesto') }}<template v-if="list.length!==S.places.length"> z {{ A.num(S.places.length) }}</template></template></span></template></place-fbar>
      <div class="pl-selrow" v-if="!S.listErr&&!S.listBusy"><sel-all :n="list.length" :k="kVis" :f="filtered" what="miesta" @all="all" @none="noneVis"></sel-all></div>
      <p class="sm hint-multi" v-if="!sel.size&&!S.ctx.noHint"><span>Tip: zaškrtnite miesta vľavo (alebo ich označte na mape rámčekom) a naraz im <b>zverejníte obsah</b>, <b>pošlete správu</b> alebo ich pridáte do skupiny. Pri jednom mieste stačí stlačiť <b>Zverejniť</b> v jeho riadku.</span><button class="icon-btn" aria-label="Skryť tip" @click="S.ctx.noHint=true"><ic n="x" :s="14"></ic></button></p>
    </div>
    <error-state v-if="S.listErr" title="Zoznam miest sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Miesta a ich stav sa nezmenili.</error-state>
    <loading-state v-else-if="load||S.listBusy" :n="8" kind="row"></loading-state>
    <place-list v-else :places="list" :selected="sel" :active="active" :check="true" :deploy="A.can('publish')" :q="q.trim()" :only-problems="st==='problem'&&!type&&!gids.length&&!q.trim()" @pick="pick" @toggle="toggle" @reset="resetAll" @deploy="deployOne"></place-list>
    <div class="multi-bar" v-if="sel.size"><b class="mb-n" id="mb-n" role="status">{{ mbTxt }}</b><button class="btn btn-sm btn-white" @click="all" :disabled="!list.length" title="Vybrať všetky miesta, ktoré zodpovedajú hľadaniu a filtrom">Všetky nájdené ({{ A.num(list.length) }})</button><button class="btn btn-sm btn-ghost" @click="sel=new Set();saving=false">Zrušiť výber</button><button v-if="A.canGroups()" class="btn btn-sm btn-ghost" @click="saving=!saving"><ic n="grid" :s="16"></ic>Pridať do skupiny…</button><button v-if="A.can('publish')" class="btn btn-sm btn-green" @click="change"><ic n="pin" :s="16"></ic>Zverejniť obsah na vybraných ({{ A.num(sel.size) }})</button><button v-if="A.can('msg')" class="btn btn-sm btn-white" @click="msg"><ic n="msg" :s="16"></ic>Poslať správu ({{ A.num(sel.size) }})</button>
      <form class="row g8 grow-row" v-if="saving" @submit.prevent="saveGroup"><label class="fsel"><span>Skupina</span><select class="inp sm" v-model.number="gtarget" aria-label="Cieľová skupina"><option :value="0">Nová skupina…</option><option v-for="g in S.groups" :key="g.id" :value="g.id">{{ g.name }} ({{ A.num(g.places.length) }})</option></select></label><div class="grow" v-if="!gtarget"><input class="inp req" v-model="gname" aria-label="Názov skupiny" placeholder="Názov novej skupiny" data-autofocus :class="{'is-err':gerr}" :aria-invalid="gerr?'true':null"><p class="err" v-if="gerr" role="alert"><ic n="alert" :s="14"></ic>{{ gerr }}</p></div><button class="btn btn-green" type="submit">{{ gtarget ? 'Pridať do skupiny' : 'Vytvoriť skupinu' }}</button><button class="btn btn-ghost" type="button" @click="saving=false;gerr=''">Zrušiť</button></form></div>
  </div>
  <div class="map-col" v-show="!narrow || mobile==='map'"><place-map :places="S.listErr?[]:list" :selected="selMap" :focus="active" :box="true" fs-btn :is-fs="!!fs" @fs="fsToggle" @pick="pick" @box="boxSel"></place-map></div>
  <seg v-if="narrow" class="mob-seg" v-model="mobile" label="Zobrazenie" :items="[['list','Zoznam'],['map','Mapa']]"></seg>
  <place-panel v-if="place" :place="place" :key="place.id" @close="close"></place-panel>
</div>`
  };
})();

