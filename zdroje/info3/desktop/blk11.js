
/* Vytvorenie a úprava vzoru: stepper (Štart, Displej, Editor, Zhrnutie) ako pri Poslať správu; v kroku Editor rozloženie ako vo Photoshope. */
(function () {
  const VIEWS = (window.VIEWS = window.VIEWS || {});
  const G = window.PWG;
  const MIN = G.MIN, GRID = 2.5;
  const PRESETS = [
    ['Celá plocha', [[0, 0, 100, 100, '']]],
    ['2 riadky', [[0, 0, 100, 50, ''], [0, 50, 100, 50, '']]],
    ['2 stĺpce', [[0, 0, 50, 100, ''], [50, 0, 50, 100, '']]],
    ['3 riadky', [[0, 0, 100, 33.3, ''], [0, 33.3, 100, 33.4, ''], [0, 66.7, 100, 33.3, '']]],
    ['3 stĺpce', [[0, 0, 33.3, 100, ''], [33.3, 0, 33.4, 100, ''], [66.7, 0, 33.3, 100, '']]],
    ['Hlavná a bočný pruh', [[0, 0, 70, 100, ''], [70, 0, 30, 100, '']]],
    ['Hlavná a pätička', [[0, 0, 100, 88, ''], [0, 88, 100, 12, 'pat']]],
    ['Hlavička, hlavná, pätička', [[0, 0, 100, 12, 'hl'], [0, 12, 100, 68, ''], [0, 80, 100, 20, 'pat']]],
    ['Mriežka 2 × 2', [[0, 0, 50, 50, ''], [50, 0, 50, 50, ''], [0, 50, 50, 50, ''], [50, 50, 50, 50, '']]],
    ['Hlavná a 2 pod ňou', [[0, 0, 100, 60, ''], [0, 60, 50, 40, ''], [50, 60, 50, 40, '']]],
    ['2 hore a hlavná dole', [[0, 0, 50, 40, ''], [50, 0, 50, 40, ''], [0, 40, 100, 60, '']]],
    ['Hlavná a 3 pruhy', [[0, 0, 100, 55, ''], [0, 55, 100, 15, ''], [0, 70, 100, 15, ''], [0, 85, 100, 15, '']]]
  ];
  const KINDS = [['any', 'Nezadaný', 'Rozloženie sa dá použiť pre statickú aj dotykovú snímku.', 'layers'], ['static', 'Statický', 'Snímka sa len zobrazuje, bez dotyku.', 'image'], ['touch', 'Dotykový', 'Snímka reaguje na dotyk, rozloženie býva s pätičkou.', 'bolt']];
  const TOOLS = ['move', 'marquee', 'cut'].map((id) => { const t = A.EDK.vz.tools[id]; return [id, t.icon, t.label, t.k, t.desc]; });
  const HND = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
  const ALX = [['l', 'Vľavo', 'vľavo'], ['cx', 'Na stred', 'na stred'], ['r', 'Vpravo', 'vpravo']], ALY = [['t', 'Hore', 'hore'], ['cy', 'Na stred', 'na stred'], ['b', 'Dole', 'dole']];
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const pad2 = (n) => String(n).padStart(2, '0');
  const sizeDims = (size, orient) => { const s = D.SIZES[size] || D.SIZES['31″']; const a = Math.min(s.w, s.h), b = Math.max(s.w, s.h); return orient === 'h' ? [b, a] : [a, b]; };
  const mk = (defs) => defs.map((d, i) => ({ id: 'z' + (i + 1), x: d[0], y: d[1], w: d[2], h: d[3], role: d[4], m: null }));
  const KLAB = { any: 'Nezadaný', static: 'Statický', touch: 'Dotykový' };

  /* zariadenia z Nastavenia > Zariadenia (D.CAT19): výber zariadenia nastaví displej a preskočí krok Displej (spoločné pre editor vzoru aj snímky) */
  const MULTI = { stlp: [['Horný displej – LCD 43″', '43″', 'v'], ['Dolný displej – e-papier 13,3″', '13″', 'v']], obojstr: [['Strana A', '31″', 'v'], ['Strana B', '31″', 'v']], wall22: [1, 2, 3, 4].map((n) => ['Displej ' + n, '55″', 'h']), wall44: Array.from({ length: 16 }, (_, i) => ['Displej ' + (i + 1), '65″', 'h']),
    /* 14Q4 (č. 97, 331): označník – 3 displeje pod sebou; 4. prvok = druh displeja, 5. = povolené typy obsahu (jedno miesto pravdy, číta A.devCaps) */
    oznled: [['Horná LED – čas a dátum', 'LED 128×64', 'h', 'led', ['time']], ['Stredná LED – odchody', 'LED 128×160', 'v', 'led', ['departures', 'ledtext']], ['Dolný displej – e-papier 31,5″', '31″', 'v', 'epaper']] };
  /* 14O1 (rozh. 67): mriežka nástenky (stĺpce × riadky, displej i = riadok · stĺpce + stĺpec); len tieto zariadenia majú rovnaké displeje, ktoré sa dajú spojiť do jedného plátna */
  const JOIN = { wall22: [2, 2], wall44: [4, 4] };
  const dnm = (id, i) => { const o = (MULTI[id] || [])[i]; if (!o) return 'Displej ' + (i + 1); const [a, b] = o[0].split(' – '); return b ? a + ' (' + b + ')' : a; };
  const low = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  const PWDEV = window.PWDEV = {
    list: () => D.CAT19.filter((d) => d.resL !== '—'), byId: (id) => D.CAT19.find((d) => d.id === id) || null, multi: (id) => MULTI[id] || null,
    cfg(d, di) { let size = d.size, orient = d.orient, sizes = [size], kind = '', only = null; const mu = MULTI[d.id]; if (mu) { const o = mu[di || 0] || mu[0]; size = o[1]; orient = o[2]; kind = o[3] || ''; only = o[4] || null; sizes = A.szSort(mu.map((x) => x[1])); } return { size, sizes, orient, kind, only, touch: /touch/.test(d.dev), hw: /hw/.test(d.dev), hwN: d.hwN || 0 }; },
    dims(d, di) { const c = PWDEV.cfg(d, di); const x = A.dimOf(c.size, c.orient); return [x.w, x.h]; },
    join: (id) => JOIN[id] || null,
    /* 14O1: dá sa výber displejov d spojiť do jedného plátna? { ok, why, d, g, c0, r0, cols, rows } – why vysvetľuje nepovolený výber pri náhľade */
    chk(id, d0) {
      const d = [...new Set(d0 || [])].sort((a, b) => a - b); if (d.length < 2) return { ok: true, d };
      const mu = MULTI[id] || [], g = JOIN[id];
      if (!g) { const nm = d.map((i) => dnm(id, i)); const same = d.every((i) => mu[i] && mu[i][1] === mu[d[0]][1]);
        return { ok: false, d, why: same ? nm.join(' a ') + ' sú na opačných stranách zariadenia, nedajú sa spojiť do jedného plátna. Rovnaký obsah na obe strany zvolíte pri zverejnení: Na ktorý displej › Obe.' : nm[0] + ' a ' + low(nm.slice(1).join(' a ')) + ' sa nedajú spojiť do jedného plátna – majú iný druh a rozlíšenie. Obsah pre každý displej vytvorte zvlášť.' }; }
      const [C] = g; const cs = d.map((i) => i % C), rs = d.map((i) => Math.floor(i / C)); const c0 = Math.min(...cs), r0 = Math.min(...rs), cols = Math.max(...cs) - c0 + 1, rows = Math.max(...rs) - r0 + 1;
      if (cols * rows !== d.length) return { ok: false, d, why: 'Displeje ' + d.slice(0, -1).map((i) => i + 1).join(', ') + ' a ' + (d[d.length - 1] + 1) + ' netvoria obdĺžnik. Spojiť sa dajú len susedné displeje, ktoré spolu tvoria obdĺžnik (napríklad 1 + 2, 1 + ' + (C + 1) + ' alebo všetky ' + mu.length + '). Pridajte alebo odoberte displej v náhľade.' };
      return { ok: true, d, g, c0, r0, cols, rows };
    }
  };
  /* 14O1 (rozh. 67): span = vybrané displeje spojeného plátna (null = jeden displej disp). pick = { id, disp } pri jednom displeji, { id, disp, span, bad } pri viacerých
     (disp = prvý displej, bad = dôvod, prečo sa výber nedá spojiť – rodič vtedy nepustí ďalej). Klik na displej v náhľade ho pridá/odoberie (nástenka), pri zariadení,
     ktorého displeje sa spojiť nedajú, vyberie len ten displej a vysvetlí prečo; pomenované tlačidlá vyberú vždy len jeden displej. */
  /* 14Q5 (rozh. 89): modes = dialóg nového playlistu ponúka „Jeden displej | Všetky displeje zariadenia“ (allMode = zvolený režim); pri nástenke „všetky“ = spojené plátno cez všetky displeje,
     pri zariadení, ktorého displeje sa nespájajú, pick = { id, disp: 0, all: true } (jeden playlist, každý displej má vlastné snímky) */
  window.COMPS.DevPick = { props: { dev: String, disp: { type: Number, default: 0 }, span: { type: Array, default: null }, skip: { type: Boolean, default: true }, modes: Boolean, allMode: Boolean }, emits: ['pick'],
    data() { return { q: '', szf: [], note: '' }; },
    /* 14N2: po výbere viacdisplejového zariadenia sa výber displeja (pod mriežkou) posunie do výrezu nad pätu dialógu */
    watch: { dev() { this.note = ''; if (this.mu) this.$nextTick(() => { const e = this.$el.querySelector('.sn-devsel'); e && e.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }); } },
    computed: { all() { return PWDEV.list(); }, sizes() { return A.szSort(this.all.map((d) => PWDEV.cfg(d, 0).size)); },
      list() { const nq = A.nrm(this.q); return this.all.filter((d) => (!this.szf.length || this.szf.includes(PWDEV.cfg(d, 0).size)) && (!nq || A.nrm(d.name + ' ' + PWDEV.cfg(d, 0).size + ' ' + d.dispL + ' ' + d.devL).includes(nq))); }, cur() { return PWDEV.byId(this.dev); }, mu() { return this.cur ? PWDEV.multi(this.cur.id) : null; },
      sel() { return this.allOn ? this.mu.map((_, i) => i) : this.span && this.span.length > 1 ? this.span : [this.disp]; }, chk() { return this.cur && !this.allOn ? PWDEV.chk(this.cur.id, this.sel) : { ok: true }; },
      allOn() { return !!(this.modes && this.allMode && this.mu && !this.canJoin); }, isAll() { return this.allOn || !!(this.modes && this.canJoin && this.mu && this.span && this.span.length === this.mu.length); },
      sp() { return this.cur && !this.allOn && this.sel.length > 1 ? A.span({ dev: this.cur.id, d: this.sel }) : null; }, canJoin() { return !!(this.cur && PWDEV.join(this.cur.id)); },
      selTxt() { if (!this.cur) return ''; if (this.allOn) return 'Všetky displeje zariadenia · ' + A.n(this.mu.length, 'displej') + ' · každý má vlastné snímky'; const sp = this.sp; if (sp) return sp.label + ' · ' + A.n(sp.n, 'displej') + ' · ' + sp.w + ' × ' + sp.h + ' px'; const x = PWDEV.dims(this.cur, this.sel[0]); return 'Jeden displej: ' + (this.mu[this.sel[0]] || [''])[0] + ' · ' + A.dimTxt(x, PWDEV.cfg(this.cur, this.sel[0]).size); } },
    methods: {
      togSz(z) { this.szf = this.szf.includes(z) ? this.szf.filter((x) => x !== z) : this.szf.concat(z); },
      clear() { this.q = ''; this.szf = []; },
      dims(d) { return PWDEV.dims(d, 0); },
      sz(d) { const c = PWDEV.cfg(d, 0); const x = this.dims(d); return (A.ledOf(c) ? '' : c.size + ' · ') + A.dimTxt(x, c.size); },
      cfg: (d) => PWDEV.cfg(d, 0), multi: (id) => PWDEV.multi(id),
      put(d) { const id = this.cur.id; const r = PWDEV.chk(id, d); this.$emit('pick', r.d.length > 1 ? { id, disp: r.d[0], span: r.d, bad: r.ok ? '' : r.why } : { id, disp: r.d[0] });
        this.$nextTick(() => { const w = this.$el.querySelector('#sn-spanw'); w && w.scrollIntoView({ block: 'nearest', behavior: 'instant' }); }); }, /* vysvetlenie je pod tlačidlami (nič neposkočí), posun bez animácie */
      /* klik v náhľade: nástenka pridá/odoberie displej (aspoň jeden ostáva), inak vyberie len ten displej a vysvetlí, prečo sa nespojili */
      /* 14Q5: režim playlistu; klik na displej v náhľade pri „všetkých“ prepne na jeden displej (ten) */
      mode(all) { if (!this.cur) return; this.note = ''; if (this.canJoin) this.put(all ? this.mu.map((_, i) => i) : [this.sel[0]]); else this.$emit('pick', all ? { id: this.cur.id, disp: 0, all: true } : { id: this.cur.id, disp: this.disp }); },
      tog(i) { const cur = this.sel; if (this.allOn) { this.put([i]); return; } if (!this.canJoin) { if (cur.length === 1 && cur[0] === i) return; this.note = PWDEV.chk(this.cur.id, cur.concat(i)).why || ''; this.put([i]); return; }
        this.note = ''; const n = cur.includes(i) ? cur.filter((x) => x !== i) : cur.concat(i); if (n.length) this.put(n); },
      one(i) { this.note = ''; this.put([i]); },
      /* pomenované tlačidlo: pri nástenke pridá/odoberie displej ako klik v náhľade (prístupné z klávesnice), inak vyberie len ten displej */
      btn(i) { if (this.canJoin) this.tog(i); else this.one(i); }
    },
    template: `<section class="pw-qs sn-devs" aria-labelledby="sn-dev-h"><h3 class="h3" id="sn-dev-h"><ic n="monitor" :s="20"></ic>Pre aké zariadenie tvoríte obsah?</h3><p class="muted sm">Zvoľte zariadenie a displej sa nastaví podľa neho (ovládanie, veľkosť, orientácia, HW tlačidlá).<template v-if="skip"> Krok Displej sa preskočí.</template></p>
      <div class="row g8 wrap sn-pf sn-df"><div class="search-in grow-s"><ic n="search" :s="16"></ic><input class="inp" type="search" id="sn-dq" v-model="q" placeholder="Hľadať zariadenie" aria-label="Hľadať zariadenie podľa názvu alebo typu"></div><div class="sn-dsz" role="group" aria-label="Veľkosť displeja"><span class="sn-dszl">Veľkosť displeja</span><button type="button" class="chip sm" id="sn-sz-all" :class="{on:!szf.length}" :aria-pressed="String(!szf.length)" @click="szf=[]">Všetky</button><button v-for="z in sizes" :key="z" type="button" class="chip sm" :class="{on:szf.includes(z)}" :aria-pressed="String(szf.includes(z))" :data-sz="z" @click="togSz(z)">{{ z }}</button></div></div>
      <div class="sn-dempty" id="sn-dempty" v-if="!list.length"><ic n="search" :s="22"></ic><b>Žiadne zariadenie nevyhovuje</b><span>Zmeňte hľadaný výraz alebo veľkosť displeja.</span><button type="button" class="btn btn-sm btn-white" id="sn-dclear" @click="clear">Zrušiť filtre</button></div>
      <div class="sn-dgrid" role="radiogroup" aria-label="Zariadenia" v-else><button v-for="d in list" :key="d.id" type="button" role="radio" :id="'sn-dev-'+d.id" class="sn-dc" :class="{on:dev===d.id}" :aria-checked="String(dev===d.id)" :title="d.name" @click="$emit('pick',{id:d.id,disp:0})"><span class="sn-dprev" aria-hidden="true"><scr-layout :c="d" :sel="dev===d.id&&mu?sel:null"></scr-layout></span><b class="sn-dn">{{ d.name }}</b><small>{{ sz(d) }}</small><span class="sn-dtags"><em v-if="cfg(d).touch">dotykový</em><em class="hw" v-if="cfg(d).hw">HW tlačidlá</em><em v-if="multi(d.id)">{{ multi(d.id).length }} displejov</em></span></button></div>
      <div class="sn-devsel" v-if="mu" :class="{'sn-span':sel.length>1}"><sh-disp :c="cur" :sel="sel" :join="sp?sp.d:null" :bad="!chk.ok" :class="{named:mu.length<=4}" @tog="tog"></sh-disp>
        <div class="sn-dsel-b"><b id="sn-dsel-h">Displej zariadenia {{ cur.name }}</b>
          <div class="seg2 q5-mode" role="radiogroup" aria-label="Pre ktoré displeje tvoríte playlist" v-if="modes"><button type="button" role="radio" id="q5-m-one" :class="{on:!isAll}" :aria-checked="String(!isAll)" @click="mode(false)">Jeden displej</button><button type="button" role="radio" id="q5-m-all" :class="{on:isAll}" :aria-checked="String(isAll)" @click="mode(true)">Všetky displeje zariadenia</button></div>
          <span class="muted sm" id="sn-dhint">{{ allOn ? 'Jeden playlist pre celé zariadenie: každý displej dostane vlastné snímky, displeje prepínate v editore.' + (cur.id === 'obojstr' ? ' Strana B predvolene zobrazuje to isté ako strana A.' : '') : modes && canJoin ? 'Všetky displeje = spojené plátno cez celú nástenku (jeden obraz). Kliknite na displej v náhľade alebo nižšie – ďalší displej pridá a vznikne spojené plátno cez viac displejov.' : canJoin ? 'Kliknite na displej v náhľade alebo nižšie. Ďalší displej pridá a vznikne spojené plátno cez viac displejov.' : 'Kliknite na displej v náhľade alebo ho vyberte nižšie.' }}</span>
          <p class="sn-spantx" id="sn-span" aria-live="polite" :data-k="sp?'span':chk.ok?'one':'bad'"><ic :n="sp?'grid':chk.ok?'monitor':'alert'" :s="16"></ic><b>{{ chk.ok ? selTxt : 'Výber sa nedá spojiť' }}</b><span class="muted" v-if="sp&&sp.gapTxt">· medzera {{ sp.gapTxt }}</span><button type="button" class="linkbtn sm" id="sn-span-x" v-if="sel.length>1&&!allOn" @click="one(sel[0])">Len jeden displej</button></p>
          <div class="sn-dds" id="sn-dispsel" role="group" aria-labelledby="sn-dsel-h" v-if="mu.length<=4&&!allOn"><button type="button" v-for="(o,i) in mu" :key="i" class="chip sn-dd" :class="{on:sel.includes(i)}" :data-di="i" :aria-pressed="String(sel.includes(i))" @click="btn(i)"><b class="sn-ddn">{{ i+1 }}</b>{{ o[0] }}</button></div>
          <span class="sm" id="sn-dispsel" v-else-if="!allOn" aria-live="polite">Vybraný: <b>{{ sp ? 'displeje ' + sp.range : mu[disp] ? mu[disp][0] : '' }}</b></span>
          <p class="note warn sn-spanw" id="sn-spanw" role="status" v-if="!chk.ok||note"><ic n="alert" :s="16"></ic><span>{{ chk.ok ? note : chk.why }}</span></p>
        </div></div></section>` }; /* 14N2 (rozh. 61): náhľad celého zariadenia (ScrLayout v karte, ShDisp pri výbere displeja), displej sa vyberá klikom na náhľade; udalosť pick ostáva { id, disp } */

  window.COMPS.PwThumb = { props: { zones: Array, w: Number, h: Number }, methods: { st(z) { const q = G.inner(z); return { left: q.x + '%', top: q.y + '%', width: q.w + '%', height: q.h + '%' }; } }, template: '<span class="pwt" :style="{aspectRatio:(w||9)+\' / \'+(h||16),\'--r\':(w||9)/(h||16)}"><i v-for="z in zones" :key="z.id" :class="\'r-\'+(z.role||\'x\')" :style="st(z)"></i></span>' };
  window.COMPS.PwTool = { props: { icon: String, label: String, k: String, desc: String, on: Boolean, off: Boolean, why: String, id: String, up: Boolean, pulse: Boolean, lab: String, cls: String }, emits: ['go'], data() { return { lp: false }; },
    methods: { dn() { clearTimeout(this._lt); this._lt = setTimeout(() => { this.lp = true; this._lpd = true; setTimeout(() => { this._lpd = false; }, 700); clearTimeout(this._lh); this._lh = setTimeout(() => { this.lp = false; }, 3000); }, 550); }, upx() { clearTimeout(this._lt); }, go() { if (this._lpd || this.off) return; this.lp = false; this.$emit('go'); } },
    unmounted() { clearTimeout(this._lt); clearTimeout(this._lh); },
    template: '<span class="tip-w pwtw" :class="{lp:lp}"><button class="pwtb" type="button" :id="id" :class="[cls,{on:on,off:off,pulse:pulse}]" :aria-label="label+(k?\' (\'+k+\')\':\'\')" :aria-pressed="on===undefined?null:String(!!on)" :aria-disabled="off?\'true\':null" :aria-describedby="id+\'-t\'" @pointerdown="dn" @pointerup="upx" @pointerleave="upx" @pointercancel="upx" @click="go"><ic :n="icon" :s="22"></ic><span class="pwl" aria-hidden="true">{{ label }}</span></button><span class="pwlab" v-if="lab" aria-hidden="true">{{ lab }}</span><span class="tip pwtip" :class="{up:up}" :id="id+\'-t\'" role="tooltip"><b>{{ label }}</b><kbd v-if="k">{{ k }}</kbd><span v-if="off&&why" class="tw">{{ why }}</span><span v-else-if="desc" class="td">{{ desc }}</span></span></span>' };

  A.patStart = (arg) => {
    const ex = arg && arg !== 'new' ? S.patterns[+arg - 1] : null;
    const last = S.ctx.pwLast || { size: '31″', orient: 'v' };
    const m = ex ? { rid: String(arg), id: ex.id, isNew: false, step: 2, mode: 'edit', name: ex.name, size: ex.size || '31″', sizes: A.szs(ex).slice(), orient: ex.orient || 'v', span: ex.span || null, kind: ex.kind || (ex.touch ? 'touch' : 'any'), zs: G.clone(ex.zones).map((z) => Object.assign({ m: null }, z)), ex }
      : { rid: String(arg || 'new'), id: 0, isNew: true, step: 0, mode: '', name: 'Nové rozloženie', size: last.size, sizes: A.szs(last).slice(), orient: last.orient, kind: 'any', zs: mk(PRESETS[0][1]), ex: null };
    Object.assign(m, { path: 'pat', dispOpen: false, pre: ex ? -1 : 0, nameDirty: false, base: { size: m.size, sizes: m.sizes.slice(), orient: m.orient, kind: m.kind }, dev: '', devDisp: 0, mu: '%', sel: [], tool: 'move', hist: [], fut: [], dirty: false, touched: false, useSlide: false, done: null, busy: false, err: false, errTo: undefined, snap: true, pxMode: false });
    S.pw = m;
  };

  /* 14L1: vlastnosti jednej sekcie rozloženia (názov, hlavička/pätička, rozmery, okraje, zarovnanie): v paneli editora rozloženia pre vybranú sekciu,
   * v editore snímky v zbaliteľnom bloku pod ikonou pravítka (aj pre nevybranú sekciu); vz = inštancia v-vzor (metódy s parametrom sekcie), z = sekcia */
  window.COMPS.PwProps = { props: { vz: Object, z: Object }, data() { return { ALX, ALY }; },
    template: `<div class="pw-props">
            <div class="pw-grp"><label class="pw-gh" for="pw-name">Názov sekcie <span class="pw-opt">(nepovinné)</span></label><div class="pw-nmr"><input id="pw-name" class="inp sm" :value="z.name||''" :placeholder="vz.autoLabel(z)" maxlength="60" @focus="vz.nameFocus()" @input="vz.nameInput($event,z)" @change="vz.nameChange()"><div class="seg2 pw-role" role="group" aria-label="Úloha sekcie" v-if="vz.caps.lcd||z.role"><button type="button" id="rl-hl" :class="{on:z.role==='hl'}" :aria-pressed="String(z.role==='hl')" aria-label="Hlavička" title="Hlavička (len jedna v rozložení, opätovným kliknutím sa zruší)" @click="vz.setRole('hl',z)"><ic n="hdr" :s="18"></ic></button><button type="button" id="rl-pat" :class="{on:z.role==='pat'}" :aria-pressed="String(z.role==='pat')" aria-label="Pätička" title="Pätička (len jedna v rozložení, opätovným kliknutím sa zruší)" @click="vz.setRole('pat',z)"><ic n="ftr" :s="18"></ic></button></div></div></div>
            <div class="pw-grp"><div class="pw-gr"><h3 class="pw-gh">Rozmery</h3><div class="seg2" role="group" aria-label="Jednotky rozmerov"><button type="button" :class="{on:!vz.m.pxMode}" :aria-pressed="String(!vz.m.pxMode)" @click="vz.m.pxMode=false">%</button><button type="button" :class="{on:vz.m.pxMode}" :aria-pressed="String(vz.m.pxMode)" @click="vz.m.pxMode=true">px</button></div></div>
              <div class="pw-g2"><label class="field"><span class="pw-pm">Šírka</span><input class="inp sm" type="number" step="any" :value="vz.sizeVal(z,'w')" @change="vz.setSize('w',$event,z)" id="pp-w"></label><label class="field"><span class="pw-pm">Výška</span><input class="inp sm" type="number" step="any" :value="vz.sizeVal(z,'h')" @change="vz.setSize('h',$event,z)" id="pp-h"></label></div>
              <p class="sm muted pw-px">= {{ vz.pxTxt(z) }}</p></div>
            <div class="pw-grp"><div class="pw-gr"><h3 class="pw-gh">Vnútorný okraj <span class="pw-opt">(nepovinné)</span></h3><div class="seg2" role="group" aria-label="Jednotky okrajov"><button type="button" :class="{on:vz.m.mu==='%'}" :aria-pressed="String(vz.m.mu==='%')" @click="vz.m.mu='%'">%</button><button type="button" :class="{on:vz.m.mu==='px'}" :aria-pressed="String(vz.m.mu==='px')" @click="vz.m.mu='px'">px</button></div></div>
              <div class="pw-g4"><label v-for="(n,i) in ['Hore','Vpravo','Dole','Vľavo']" :key="n" class="field"><span class="pw-pm">{{ n }}</span><input class="inp sm" type="number" min="0" step="any" :value="vz.mVal(z,i)" :aria-label="'Vnútorný okraj '+n.toLowerCase()+' v '+vz.m.mu" @change="vz.setM(i,$event,z)" :id="'pp-m'+i"></label></div>
              <div v-if="vz.hasM(z)" class="pw-al" role="group" aria-label="Zarovnanie sekcie v bunke"><span class="pw-pm">Zarovnanie v bunke</span>
                <div class="pw-alg" role="group" aria-label="Horizontálne zarovnanie"><span class="pw-alh">Horizontálne</span><div class="seg2 pw-ala"><button v-for="a in ALX" :key="a[0]" type="button" :id="'al-'+a[0]" :class="{on:vz.alOn(z,a[0])}" :aria-pressed="String(vz.alOn(z,a[0]))" :aria-label="'Zarovnať horizontálne '+a[2]" @click="vz.align(a[0],z)"><ic :n="'al-'+a[0]" :s="16"></ic>{{ a[1] }}</button></div></div>
                <div class="pw-alg" role="group" aria-label="Vertikálne zarovnanie"><span class="pw-alh">Vertikálne</span><div class="seg2 pw-ala"><button v-for="a in ALY" :key="a[0]" type="button" :id="'al-'+a[0]" :class="{on:vz.alOn(z,a[0])}" :aria-pressed="String(vz.alOn(z,a[0]))" :aria-label="'Zarovnať vertikálne '+a[2]" @click="vz.align(a[0],z)"><ic :n="'al-'+a[0]" :s="16"></ic>{{ a[1] }}</button></div></div>
                <button type="button" class="linkbtn sm pw-alx" @click="vz.resetM(z)">Zrušiť okraje</button></div></div>
</div>` };
  const ED = `      <div class="pw-tools" role="toolbar" aria-orientation="vertical" aria-label="Nástroje rozloženia">
        <div class="pw-tg" role="group" aria-label="Všeobecné nástroje"><pw-tool v-for="t in TOOLS" :key="t[0]" :id="'pwt-'+t[0]" :icon="t[1]" :label="t[2]" :k="t[3]" :desc="t[4]" :on="m.tool===t[0]" @go="setTool(t[0])"></pw-tool></div>
        <div class="pw-tg pw-tsel" role="group" aria-label="Nástroje pre vybranú sekciu"><pw-tool up id="pwt-rows" v-bind="K.rows" :off="!canRows" :why="hint||'Sekcia je príliš malá.'" @go="doRows"></pw-tool><pw-tool up id="pwt-cols" v-bind="K.cols" :off="!canCols" :why="hint||'Sekcia je príliš malá.'" @go="doCols"></pw-tool><pw-tool up id="pwt-merge" v-bind="K.merge" :off="!canMerge" :why="hint||'Vybrané sekcie musia tvoriť obdĺžnik.'" @go="doMerge"></pw-tool><pw-tool up id="pwt-del" v-bind="K.del" :off="!canDel" :why="hint||'Aspoň jedna sekcia musí ostať.'" @go="doDel"></pw-tool></div>
        <div class="pw-tg pw-thist" role="group" aria-label="Späť a vpred"><pw-tool up id="pwt-undo" v-bind="K.undo" :off="!m.hist.length" why="Nie je čo vrátiť." @go="undo"></pw-tool><pw-tool up id="pwt-redo" v-bind="K.redo" :off="!m.fut.length" why="Nie je čo zopakovať." @go="redo"></pw-tool></div>
      </div>
      <div class="pw-top"><div class="pw-nm" v-if="embed"><b class="pw-emt" id="pw-emt" :title="m.name">Úprava rozloženia</b></div><div class="pw-nm" v-else><template v-if="!editName"><button type="button" class="pw-nmb" id="vz-nm0" ref="nmb" @click="startName" :aria-label="(m.name||'Bez názvu')+', premenovať'" title="Kliknutím premenujete rozloženie"><b class="ell">{{ m.name||'Bez názvu' }}</b><ic n="edit" :s="16"></ic></button></template><input v-else ref="nmi" id="vz-nmi" class="inp sm pw-nmi" :value="nmDraft" aria-label="Názov rozloženia" :class="{'is-err':nmErr}" :aria-invalid="nmErr?'true':null" maxlength="80" @input="nmDraft=$event.target.value;nmErr=false" @blur="nmCommit()" @keydown.enter.prevent="nmCommit(true)" @keydown.esc.stop="nmCancel(true)"><span class="err nm-err" v-if="nmErr" role="alert"><ic n="alert" :s="14"></ic>Zadajte názov rozloženia.</span></div>
        <size-view :sizes="m.sizes" v-model="m.size" :warn="szWarn"></size-view><div class="pw-zm" role="group" aria-label="Priblíženie"><button class="icon-btn sq sm" aria-label="Oddialiť" title="Oddialiť (−)" @click="zoomTo(-1)"><ic n="minus" :s="18"></ic></button><b class="pw-zv" aria-live="polite">{{ zoomPct }} %</b><button class="icon-btn sq sm" aria-label="Priblížiť" title="Priblížiť (+)" @click="zoomTo(1)"><ic n="plus" :s="18"></ic></button><button class="btn btn-sm btn-white" :class="{on:fitOn}" @click="fitNow" title="Prispôsobiť oknu (Ctrl+0)" aria-label="Prispôsobiť oknu"><ic n="fit" :s="16"></ic><span class="pw-fl">Prispôsobiť</span></button></div><span class="pw-brk" aria-hidden="true"></span><ed-tbl :on="tbOn"></ed-tbl><ed-help kind="vz" :emb="!!embed"></ed-help></div>
      <div class="pw-blank" aria-hidden="true"></div>
      <div class="pw-cv" ref="cv" :class="{'is-drg':dr&&dr.kind==='move'&&!dr.kb}" draggable="false" @pointerdown="cvDown" @selectstart.prevent @dragstart.prevent><span class="sr" aria-live="polite">{{ mvMsg }}</span><p class="note warn sz-note q6-vzm" id="q6-vzm" role="status" v-if="q6m"><ic n="lock" :s="16"></ic><span>{{ q6m }}</span></p><div class="pw-stage"><div class="pw-wrap">
        <div class="pw-rt" :style="{width:dispPx.width}" aria-hidden="true"><div v-for="(g,i) in rulerX" :key="'x'+i" class="pw-rs" :class="{sel:g.sel}" :style="{left:g.a+'%',width:(g.b-g.a)+'%'}" :title="g.t"><template v-if="g.px>=44"><b>{{ g.pct }} %</b><small>{{ g.pxv }} px</small></template><b v-else-if="g.px>=34">{{ g.pct }} %</b></div></div>
        <div class="pw-rl" :style="{height:dispPx.height}" aria-hidden="true"><div v-for="(g,i) in rulerY" :key="'y'+i" class="pw-rs" :class="{sel:g.sel}" :style="{top:g.a+'%',height:(g.b-g.a)+'%'}" :title="g.t"><template v-if="g.px>=30"><b>{{ g.pct }} %</b><small>{{ g.pxv }} px</small></template><b v-else-if="g.px>=15">{{ g.pct }} %</b></div></div>
        <div class="pw-bezel"><div class="pw-disp" :class="{'pw-realm':realSec}" ref="disp" :style="realSec?Object.assign({'--u':realU+'cqw'},dispPx):dispPx">
        <div v-for="z in vzZs" :key="z.id" class="pw-z" :class="[colorOf(z),{sel:isSel(z),tgt:dr&&dr.kind==='move'&&dr.tgt===z.id,drg:dr&&dr.kind==='move'&&dr.id===z.id,cutp:dr&&dr.kind==='cut'&&dr.hit.includes(z.id),mg:hasM(z)}]" :style="pos(z)" :data-z="z.id" role="button" tabindex="0" :aria-pressed="String(isSel(z))" :aria-label="label(z)+', '+pxTxt(z)" @keydown="zKey($event,z)"><span class="pw-swp" v-if="dr&&dr.kind==='move'&&dr.tgt===z.id" aria-hidden="true"><ic n="move" :s="16"></ic>{{ dr.kb?'Enter: vymeniť sem':'Pustením vymeníte' }}</span><div class="pw-sec" :class="{stk:lb(z).st}" :style="secStyle(z)" :title="label(z)+' · '+pxTxt(z)"><div class="pw-real" v-if="realSec&&!realEmpty(z)" v-html="realHtml(z)" aria-hidden="true"></div><span class="pw-esec" v-else-if="realSec">{{ realEmpty(z) }}</span><template v-if="isSel(z)&&m.sel.length===1"><span class="pw-tab" v-if="lb(z).tab">{{ lb(z).tab }}</span><span class="pw-dim" v-if="lb(z).dim">{{ lb(z).dim }}</span><span class="pw-hint" v-if="lb(z).hint">Potiahnite okraj na zmenu veľkosti</span></template><template v-else><span class="pw-zl" v-if="lb(z).name">{{ lb(z).name }}</span><small class="pw-zs" v-if="lb(z).dim">{{ lb(z).dim }}</small></template></div></div>
        <button type="button" class="q6-cvpa q6-vzpa" v-if="q6" id="q6-vzpa" :style="{left:q6.r.x+'%',top:q6.r.y+'%',width:q6.r.w+'%',height:q6.r.h+'%'}" :aria-label="'Plocha partnera '+q6.partner+', zamknutá – nedá sa vybrať, presunúť ani zmeniť'" :title="'Plocha partnera · '+q6.partner+' – zamknutá'" @click.stop="q6m='Plocha partnera je zamknutá – nedá sa vybrať, presunúť ani zmeniť. Upravte len svoje sekcie.'"><span class="q6-in" aria-hidden="true" v-html="q6.html"></span><span class="q6-tag"><ic n="lock" :s="12"></ic>Plocha partnera · {{ q6.partner }}</span></button>
        <template v-if="sel1"><div class="pw-cellb" v-if="hasM(sel1)" :style="pos(sel1)" aria-hidden="true"></div><div class="pw-hs" :style="secPos(sel1)"><i v-for="h in HND" :key="h" class="pwh" :class="'ph-'+h" :data-h="h" aria-hidden="true" @pointerdown="hDown($event,h)"></i></div></template>
        <div v-if="dr&&dr.kind==='move'&&dr.gx!==undefined" class="pw-ghost" :class="colorOf(zOf(dr.id))" :style="{left:dr.gx+'%',top:dr.gy+'%',width:dr.gw+'%',height:dr.gh+'%'}" aria-hidden="true"><span>{{ label(zOf(dr.id)) }}</span></div>
        <div v-if="dr&&dr.cx!==undefined&&dr.cx" class="pw-cg v" :style="{left:dr.cx+'%'}"></div><div v-if="dr&&dr.cy!==undefined&&dr.cy" class="pw-cg h" :style="{top:dr.cy+'%'}"></div>
        <div v-if="dr&&dr.kind==='marq'" class="pw-mq" :style="{left:dr.x0+'%',top:dr.y0+'%',width:(dr.x1-dr.x0)+'%',height:(dr.y1-dr.y0)+'%'}"></div>
        <div v-if="dr&&dr.kind==='cut'" class="pw-cl" :class="{h:dr.horiz,v:!dr.horiz,ok:dr.hit.length}" :style="dr.horiz?{left:Math.min(dr.p0.x,dr.p.x)+'%',width:Math.abs(dr.p.x-dr.p0.x)+'%',top:(dr.line!==null?dr.line:(dr.p0.y+dr.p.y)/2)+'%'}:{top:Math.min(dr.p0.y,dr.p.y)+'%',height:Math.abs(dr.p.y-dr.p0.y)+'%',left:(dr.line!==null?dr.line:(dr.p0.x+dr.p.x)/2)+'%'}"></div>
        </div></div>
        <slot name="below"></slot>
      </div></div></div>
`;

  VIEWS['v-vzor'] = {
    mixins: [window.PWCV],
    props: ['arg', 'embed'], emits: ['save', 'cancel', 'ready'],
    data() { return { q6m: '', editName: false, nmDraft: '', nmErr: false, dr: null, MIN, HND, ALX, ALY, PRESETS, KINDS, TOOLS, tipsOff: false, FROM: [['pat', 'Z hotového rozloženia', 'Vyberiete z hotových rozložení.', 'layout'], ['dev', 'Podľa veľkosti displeja', 'Vyberiete zariadenie, displej prevezme jeho veľkosť a orientáciu.', 'monitor'], ['blank', 'Prázdny', 'Jedna celoplošná sekcia, ďalšie vytvoríte v editore.', 'plus']] }; },
    created() { if (this.embed) { const cur = S.pw; this._prevPw = cur && cur.emb ? cur.prev : cur; A.patStart(this.embed.pat); Object.assign(S.pw, { rid: 'emb', step: 2, mode: 'edit', size: this.embed.size, sizes: A.szs(this.embed).slice(), orient: this.embed.orient, span: this.embed.span || null, useSlide: false, emb: true, prev: this._prevPw }); if (this.embed.zs) S.pw.zs = G.clone(this.embed.zs); if (this.embed.sel && S.pw.zs.some((z) => z.id === this.embed.sel)) S.pw.sel = [this.embed.sel]; /* 14L1: výber sekcie z editora snímky ostáva */ this._myPw = S.pw; return; } if (!S.pw || S.pw.rid !== String(this.arg || 'new')) A.patStart(this.arg); this._myPw = S.pw; this._gt = A.setGuard(() => !!(S.pw && S.pw.dirty && !S.pw.done), () => { S.pw = null; }, { info: () => this.leaveInfo(), save: (to) => this.save(to) }); },
    mounted() {
      this._k = (e) => this.key(e); window.addEventListener('keydown', this._k); if (this.m && this.m.step === 2 && !this.embed) this.$nextTick(A.edFocus); if (this.bare) this.$emit('ready', this);
    },
    unmounted() { window.removeEventListener('keydown', this._k); if (this.embed) { if (S.pw === this._myPw) S.pw = this._prevPw || null; return; } A.clearGuard(this._gt); if (S.pw === this._myPw && !S.pw.dirty) S.pw = null; },
    computed: {
      m() { return S.pw; },
      shGone() { const q = this.m && this.m.shq; return !!q && q.L.some((x) => !x.ok); }, /* 14S4: zdieľaná sekcia by zanikla – Uložiť aj tak nejde */
      self() { return this; }, bare() { return !!(this.embed && this.embed.bare); }, /* 14L1: inštancia pre PwProps; bare = časti mriežky editora snímky */
      dims() { if (this.embed && this.embed.dims) return this.embed.dims; /* 14Q6: pás/stĺpec partnera – rozloženie mojej časti */ const sp = A.spanOf(this.m); return sp ? [sp.w, sp.h] : sizeDims(this.m.size, this.m.orient); },
      /* 14Q6 (č. 351): rohová plocha partnera v úprave rozloženia snímky z playlistu – vyhradená sekcia sa nedá vybrať, sekcie pri nej sa do plochy neposunú ani ju nezmenia */
      q6() { return this.embed && this.embed.q6 ? this.embed.q6 : null; },
      vzZs() { const q = this.q6; return q && q.res ? this.m.zs.filter((z) => z.id !== q.res) : this.m.zs; },
      sorted() { return G.order(this.vzZs); }, /* 14O1: spojené plátno */
      fit() { return A.cvFit(this); },
      szLine() { return this.m.sizes.join(' · '); },
      szV() { const m = this.m; return m.sizes.length > 1 ? ' (' + m.size + ')' : ''; },
      szWarn() { const m = this.m; const n = A.szIssues(m.zs, m.size, m.orient); return m.sizes.length > 1 && n ? m.size + ': ' + (n === 1 ? '1 sekcia' : n < 5 ? n + ' sekcie' : n + ' sekcií') + ' pod 160 px' : ''; },
      labels() { const out = {}; const cx = this._cx || (this._cx = document.createElement('canvas').getContext('2d')); const W = (t, f) => { cx.font = f; return Math.ceil(cx.measureText(t).width * 1.06); }; const f13 = '600 13px "Source Sans 3", sans-serif', f12 = '400 12px "Source Sans 3", sans-serif', f12b = '700 12px "Source Sans 3", sans-serif'; const m = this.m; const only = m.sel.length === 1 ? m.sel[0] : null;
        for (const z of m.zs) { const q = G.inner(z); const sw = q.w / 100 * this.dims[0] * this.zoom, sh = q.h / 100 * this.dims[1] * this.zoom; const name = this.label(z); const num = this.shortLabel(z); const px = this.pxOf(z); const dim = px[0] + ' × ' + px[1], dimc = px[0] + '×' + px[1]; let r = {};
          if (only === z.id) { const tabW = W(name, f12b) + 16; r.tab = sh >= 20 && sw >= tabW ? name : sh >= 18 && sw >= W(num, f12b) + 16 ? num : ''; if (sh >= 58) { const d = sw >= W(dim, f12) + 16 ? dim : sw >= W(dimc, f12) + 12 ? dimc : ''; r.dim = d; if (d && sh >= 84 && sw >= 230) r.hint = true; } }
          else if (sh >= 20) { const wn = W(name, f13), wd = W(dim, f12), wc = W(dimc, f12); if (sw >= wn + wd + 36) r = { name, dim }; else if (sw >= wn + wc + 30) r = { name, dim: dimc }; else if (sh >= 42 && sw >= Math.max(wn, wd) + 22) r = { name, dim, st: true }; else if (sh >= 42 && sw >= Math.max(wn, wc) + 20) r = { name, dim: dimc, st: true }; else if (sw >= wn + 24) r = { name }; else if (sw >= W(num, f13) + 22) r = { name: num }; }
          out[z.id] = r; }
        return out; },
      sel1() { const m = this.m; return m.sel.length === 1 ? m.zs.find((z) => z.id === m.sel[0]) : null; },
      mov() { return this.sel1 ? G.movable(this.m.zs, this.sel1.id) : {}; },
      canRows() { const m = this.m; return m.sel.length > 0 && m.zs.some((z) => m.sel.includes(z.id) && z.h >= 2 * MIN - 0.1); },
      canCols() { const m = this.m; return m.sel.length > 0 && m.zs.some((z) => m.sel.includes(z.id) && z.w >= 2 * MIN - 0.1); },
      canMerge() { const m = this.m; if (m.sel.length >= 2) return !!G.mergeZ(m.zs, m.sel); return m.sel.length === 1 && !!G.neighbor(m.zs, m.sel[0]); },
      canDel() { const m = this.m; if (!m.sel.length || m.sel.length >= m.zs.length) return false; let zs = m.zs; for (const id of m.sel) { zs = G.removeZ(zs, id); if (!zs) return false; } return true; },
      errName() { return this.m.touched && !this.m.name.trim() ? 'Zadajte názov rozloženia.' : ''; },
      devOn() { const m = this.m; return m.path === 'dev' && !!m.dev; },
      /* 14g3 (rozh. 28): v úprave rozloženia z playlistu (vzOnly) sekcie ukazujú skutočný obsah snímky; priradenie podľa poradia ako pri uložení (remap) */
      caps() { return this.embed && this.embed.caps ? this.embed.caps : A.devCaps({ size: this.m.size, sizes: this.m.sizes, orient: this.m.orient, span: this.m.span }); }, /* 14P2: vložený editor preberá schopnosti od editora snímky (zariadenie playlistu) */
      oriLock() { return !this.embed && A.spanOf(this.m) ? this.caps.ori.why : ''; }, /* rozloženie: orientácia voľná pri každej veľkosti (sizeDims), zamkne ju len spojené plátno */
      mvMsg() { const d = this.dr; if (!d || d.kind !== 'move' || !d.kb || !d.tgt) return ''; return 'Presun sekcie ' + this.label(this.zOf(d.id)) + ': cieľ ' + this.label(this.zOf(d.tgt)) + '. Enter vymení sekcie, Esc presun zruší.'; },
      realSec() { const r = this.embed && this.embed.real; if (!r) return null; return G.remapById(r.sec, r.zs, this.m.zs); },
      realU() { const sz = D.SIZES[this.m.size] || D.SIZES['31″']; return (this.m.orient === 'h' && D.ORIG.includes(this.m.size)) ? 0.5625 : sz.u; },
      /* 14g3 (A09): nový vzor = dialóg (Názov · Začať z · Displej) → editor s pätou, bez 4-krokového stepperu; Zhrnutie je v päte (súhrn, počet snímok) */
      stOn() { return !this.embed && !!this.m && !this.m.isNew; }, /* 14g3 (B F07): otvorenie existujúceho vzoru má stav načítania a chyby ako zoznamy */
      dlgNew() { const m = this.m; return !this.embed && !!m && m.isNew && m.step === 0; },
      statTitle() { const m = this.m; return [A.secTxt(m.zs), m.sizes.join(' · '), this.dimTxt, m.orient === 'v' ? 'na výšku' : 'na šírku', KLAB[m.kind]].join(' · '); },
      usedBy() { return this.m.id ? A.patUse(this.m.id).length : 0 },
      tbOn() { return S.tbl !== false; }, /* 14M (A): popisy ikon sú predvolene zapnuté pri každej šírke, vypnutie sa pamätá */
      K() { return A.EDK.vz.tools; },
      hint() { return !this.m.sel.length ? 'Najprv vyberte sekciu' : ''; },
      startWhy() { const m = this.m; return m.path === 'dev' && !m.dev ? 'Vyberte zariadenie.' : m.path === 'dev' && m.spanBad ? m.spanBad : m.path === 'pat' && m.pre < 0 ? 'Vyberte hotové rozloženie.' : !m.name.trim() ? 'Zadajte názov rozloženia.' : ''; },
      why() { const m = this.m; if (m.step === 0 && m.isNew) return this.startWhy; return m.touched && !m.name.trim() ? 'Zadajte názov rozloženia.' : ''; }
    },
    watch: { 'm.step'(v) { A.stepTop(); this.$nextTick(() => { this.watchCv(); if (v === 2 && !this.embed) A.edFocus(); }); } },
    methods: {
      startName() { this.nmDraft = this.m.name; this.nmErr = false; this.editName = true; this.$nextTick(() => { const i = this.$refs.nmi; if (i) { i.focus(); i.select(); } }); },
      nmCancel(f) { this.editName = false; this.nmErr = false; if (f) this.$nextTick(() => { const b = this.$refs.nmb; b && b.focus(); }); }, /* 14i-int (B F03): Esc vráti pôvodný názov */
      nmCommit(f) { if (!this.editName) return; const m = this.m; const v = this.nmDraft.trim(); if (!v) { this.nmErr = true; return; } /* 14i-int (B F03): prázdny názov = chyba pri poli, nie tichý „Bez názvu“ */ this.editName = false; this.nmErr = false; if (f) this.$nextTick(() => { const b = this.$refs.nmb; b && b.focus(); }); if (v !== m.name) { m.name = v; m.dirty = true; } },
      lb(z) { return this.labels[z.id] || {}; },
      realHtml(z) { return PV.sec(this.realSec[z.id], { edit: true, zid: z.id }); },
      /* 14M (B): prázdna alebo nová sekcia v úprave rozloženia snímky = svetlá plocha sekcie s popisom (ako v editore snímky), nie tmavé pruhy */
      realEmpty(z) { const x = this.realSec[z.id]; if (!x) return 'Prázdna sekcia'; if ((x.type === 'image' || x.type === 'video') && x.props && x.props.noimg && !x.props.mid) return x.type === 'video' ? 'Bez videa' : 'Bez obrázka'; return ''; },
      hasM(z) { return G.hasMargin(z); },
      secStyle(z) { const m = G.margins(z); return { left: (m[3] / z.w * 100) + '%', top: (m[0] / z.h * 100) + '%', right: (m[1] / z.w * 100) + '%', bottom: (m[2] / z.h * 100) + '%' }; },
      secBig(z) { const q = G.inner(z); return q.w * this.dims[0] / 100 * this.zoom >= 190 && q.h * this.dims[1] / 100 * this.zoom >= 80; },
      pos(z) { return { left: z.x + '%', top: z.y + '%', width: z.w + '%', height: z.h + '%' }; },
      isSel(z) { return this.m.sel.includes(z.id); },
      colorOf(z) { return z.role === 'hl' ? 'hl' : z.role === 'pat' ? 'pat' : 'c' + (((+String(z.id).replace(/\D/g, '') || 1) - 1) % 5); },
      /* ---- história ---- */
      snapS() { return JSON.stringify({ zs: this.m.zs, sel: this.m.sel, o: this.m.orient }); }, /* 14P2: aj orientácia (krok späť ju vráti) */
      pushH(before) { const m = this.m; m.hist.push(before); if (m.hist.length > 100) m.hist.shift(); m.fut = []; m.dirty = true; },
      q6ok(zs) { const q = this.q6; if (!q || !q.res) return true; const r = zs.find((z) => z.id === q.res); return !!r && A.partSame(r, q.r) && !zs.some((z) => z.id !== q.res && A.partHit(z, q.r)); },
      q6no() { this.q6m = 'Plocha partnera je zamknutá – sekcie sa do nej nedajú posunúť a čiary pri nej sa nedajú ťahať.'; },
      commit(zs, sel, before) { if (!this.q6ok(zs)) { this.q6no(); return; } this.q6m = ''; const m = this.m; this.pushH(before || this.snapS()); m.zs = zs; if (sel) m.sel = sel; },
      undo() { const m = this.m; if (!m.hist.length) return; m.fut.push(this.snapS()); const s = JSON.parse(m.hist.pop()); m.zs = s.zs; m.sel = s.sel; if (s.o) m.orient = s.o; m.dirty = true; },
      redo() { const m = this.m; if (!m.fut.length) return; m.hist.push(this.snapS()); const s = JSON.parse(m.fut.pop()); m.zs = s.zs; m.sel = s.sel; if (s.o) m.orient = s.o; m.dirty = true; },
      oriSet(o) { const m = this.m; if (m.orient === o || this.oriLock) return; this.pushH(this.snapS()); m.orient = o; }, /* 14P2: orientácia v paneli (samostatný editor) aj z editora snímky počas úpravy rozloženia */
      /* ---- krok 1: štart ---- */
      /* Štart nového vzoru: Začať z (hotový vzor / podľa zariadenia / prázdny), názov; Vytvoriť hneď alebo Upraviť v editore */
      quick(i) { const m = this.m; const before = this.snapS(); m.zs = mk(PRESETS[i][1]); m.sel = []; m.pre = i; if (m.isNew) { m.mode = 'quick'; if (!m.nameDirty) m.name = PRESETS[i][0]; } m.dirty = true; if (!m.isNew) { this.pushH(before); m.step = 2; this.fitOn = true; } },
      setPath(p) { const m = this.m; if (m.path === p) return; if (m.dev && p !== 'dev') { Object.assign(m, m.base); m.dev = ''; m.devDisp = 0; } m.path = p; if (p === 'blank') { m.pre = -1; if (!m.nameDirty) m.name = 'Nové rozloženie'; } },
      /* podklad vzoru podľa voľby Začať z: prázdny / podľa zariadenia bez výberu = jedna celoplošná sekcia */
      prep() { const m = this.m; if (m.pre < 0 || m.path === 'blank') { m.zs = mk(PRESETS[0][1]); m.sel = []; m.mode = m.path === 'blank' ? 'scratch' : 'quick'; } m.dirty = true; },
      /* 14f2 (B F4): neaktívne tlačidlá štartu ohlásia dôvod a presunú fokus na prvé chýbajúce pole */
      tryStart(e) { if (this.startWhy) this.m.touched = true; A.act(e, !this.startWhy, this.startWhy, () => this.toEditor(), ['.field.bad input', '#pw-sn0', '.pw-pre']); },
      toEditor() { const m = this.m; m.touched = true; if (this.startWhy) { this.$nextTick(A.focusErr); return; } this.prep(); m.touched = false; m.step = 2; this.fitOn = true; },
      pickDev(e) { const m = this.m; m.dev = e.id; m.devDisp = e.disp || 0; m.span = e.span ? { dev: e.id, d: e.span.slice() } : null; m.spanBad = e.bad || ''; const c = PWDEV.cfg(PWDEV.byId(e.id), m.devDisp); m.sizes = c.sizes; m.size = c.size; m.orient = c.orient; m.kind = c.touch ? 'touch' : 'static'; m.dirty = true; },
      sizeSet(s) { const m = this.m; if (m.sizes.length === 1 && m.sizes[0] === s) return; A.szToggle(m, s, true); m.dirty = true; },
      orientSet(o) { this.m.orient = o; this.m.dirty = true; },
      kindSet(k) { this.m.kind = k; this.m.dirty = true; },
      cancel() { S.ctx.lib = { seg: 'vzory' }; A.go('obsah', this.dlgNew); A.focusOpener('#lib-new'); }, /* zrušenie dialógu (nič ešte nevzniklo) sa nepýta na neuložené zmeny */
      /* ---- nástroje ---- */
      setTool(t) { this.m.tool = t; },
      doRows() { this.doSplit('rows'); }, doCols() { this.doSplit('cols'); },
      doSplit(dir) { const m = this.m; if (!m.sel.length) return; const before = this.snapS(); let zs = m.zs; const sel = []; let n = 0; for (const id of m.sel.slice()) { const r = G.splitZ(zs, id, dir); if (r) { zs = r.zs; sel.push(...r.ids); n++; } else sel.push(id); } if (!n) return; this.commit(zs, sel, before); },
      doMerge() { const m = this.m; if (!this.canMerge) return; let r; if (m.sel.length >= 2) r = G.mergeZ(m.zs, m.sel); else r = G.mergeNeighbor(m.zs, m.sel[0]); if (r) this.commit(r.zs, [r.id]); },
      doDel() { const m = this.m; if (!this.canDel) return; let zs = m.zs; for (const id of m.sel) zs = G.removeZ(zs, id); this.commit(zs, []); },
      /* ---- plátno ---- */
      pt(e) { const r = this.$refs.disp.getBoundingClientRect(); return { x: Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)), y: Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100)) }; },
      sn(v) { return this.m.snap ? Math.round(v / GRID) * GRID : v; },
      zAt(p) { return this.m.zs.find((z) => p.x >= z.x - 0.01 && p.x <= z.x + z.w + 0.01 && p.y >= z.y - 0.01 && p.y <= z.y + z.h + 0.01); },
      select(id, add) { const m = this.m; if (this.q6 && id === this.q6.res) { this.q6no(); return; } if (add) m.sel = m.sel.includes(id) ? m.sel.filter((x) => x !== id) : m.sel.concat(id); else m.sel = [id]; },
      cvDown(e) {
        if (e.button) return; if (e.target.closest('.pwh')) return; if (e.target.closest('.sn-cvbar, button')) return; /* 14L1: tlačidlá pod snímkou v plátne (Zrušiť, Uložiť rozloženie) */ e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) { /* bez zachytenia */ }
        const m = this.m, d = this.$refs.disp; if (!d) return; const rc = d.getBoundingClientRect(); const raw = { x: (e.clientX - rc.left) / rc.width * 100, y: (e.clientY - rc.top) / rc.height * 100 };
        const outside = raw.x < 0 || raw.x > 100 || raw.y < 0 || raw.y > 100; const p0 = this.pt(e), x0 = e.clientX, y0 = e.clientY, z0 = outside ? null : this.zAt(p0), tool = m.tool; let moved = false, mode = '';
        const before = this.snapS(), start = G.clone(m.zs); let live = false;
        if (tool === 'move' && !z0) { /* klik mimo vzoru ruší výber, ťah nič nerobí */ if (!e.shiftKey) m.sel = []; return; }
        if (tool === 'move' && z0) { if (!m.sel.includes(z0.id)) this.select(z0.id, e.shiftKey); else if (e.shiftKey) this.select(z0.id, true); }
        /* 14P2 (rozh. 76): ťah sekcie = duch pri kurzore, cieľ pod kurzorom (len vnútri plochy – pustenie mimo nič nezmení), Esc ťah zruší (zachytenie pred ostatnými klávesmi) */
        const rawp = (ev) => { const r = d.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * 100, y: (ev.clientY - r.top) / r.height * 100 }; };
        const off = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); window.removeEventListener('keydown', esc, true); };
        const esc = (ev) => { if (ev.key !== 'Escape') return; ev.preventDefault(); ev.stopImmediatePropagation(); off(); if (live) m.zs = G.clone(start); this.dr = null; };
        const mv = (ev) => {
          const p = this.pt(ev); if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 4) return; moved = true;
          if (tool === 'move') {
            const zc = start.find((q) => q.id === z0.id); const inCell = G.hasMargin(zc) && p.x >= zc.x - 0.01 && p.x <= zc.x + zc.w + 0.01 && p.y >= zc.y - 0.01 && p.y <= zc.y + zc.h + 0.01; /* posun v bunke len pri sekcii s okrajmi */
            if (inCell) { const r = G.shiftInner(zc, p.x - p0.x, p.y - p0.y, 1.2); const nz = G.clone(start); const q = nz.find((x) => x.id === zc.id); q.m = r.m.every((v) => v < 0.005) ? null : r.m; m.zs = nz; live = true; mode = 'shift'; this.dr = { kind: 'shift', id: zc.id, cx: r.c.x ? zc.x + zc.w / 2 : 0, cy: r.c.y ? zc.y + zc.h / 2 : 0 }; }
            else { if (live) { m.zs = G.clone(start); live = false; } mode = 'swap'; const q = rawp(ev); const inD = q.x >= 0 && q.x <= 100 && q.y >= 0 && q.y <= 100; const t = inD ? this.zAt(q) : null; const k = Math.min(1, 40 / Math.max(zc.w, zc.h)); this.dr = { kind: 'move', id: z0.id, tgt: t && t.id !== z0.id ? t.id : '', gx: q.x, gy: q.y, gw: zc.w * k, gh: zc.h * k }; }
          } else if (tool === 'marquee') this.dr = { kind: 'marq', x0: Math.min(p0.x, p.x), y0: Math.min(p0.y, p.y), x1: Math.max(p0.x, p.x), y1: Math.max(p0.y, p.y) };
          else if (tool === 'cut') { const r = G.cutZones(m.zs, p0, p, this.sn); this.dr = { kind: 'cut', p0, p, hit: r ? r.ids : [], horiz: r ? r.horiz : Math.abs(p.x - p0.x) >= Math.abs(p.y - p0.y), line: r ? r.line : null }; }
        };
        const up = (ev) => {
          off();
          const p = this.pt(ev), dd = this.dr; this.dr = null;
          if (!moved) { if (outside) { if (!e.shiftKey) m.sel = []; } else if (z0 && !e.shiftKey && (tool !== 'move' || m.sel.length !== 1 || m.sel[0] !== z0.id)) this.select(z0.id, false); return; }
          if (tool === 'move') { if (mode === 'shift' && live) { if (JSON.stringify(m.zs) !== JSON.stringify(start)) { m.hist.push(before); m.fut = []; m.dirty = true; } } else if (mode === 'swap' && dd && dd.tgt) this.swapTo(dd.id, dd.tgt); }
          else if (tool === 'marquee' && dd) { const ids = m.zs.filter((z) => Math.min(dd.x1, z.x + z.w) - Math.max(dd.x0, z.x) > 0.01 && Math.min(dd.y1, z.y + z.h) - Math.max(dd.y0, z.y) > 0.01).map((z) => z.id); m.sel = e.shiftKey ? [...new Set(m.sel.concat(ids))] : ids; }
          else if (tool === 'cut') { const r = G.cutZones(m.zs, p0, p, this.sn); if (r) this.commit(r.zs, r.ids); }
        };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); window.addEventListener('keydown', esc, true);
      },
      zOf(id) { return this.m.zs.find((q) => q.id === id) || this.m.zs[0]; },
      swapTo(a, b) { const zs = G.swap(this.m.zs, a, b); if (zs) this.commit(zs, [a]); return !!zs; },
      /* 14P2: klávesnica pri nástroji Presunúť – šípka zvolí cieľ (najbližšia sekcia v smere), Enter vymení, Esc zruší */
      dirNb(from, d, skip) { const c = (q) => [q.x + q.w / 2, q.y + q.h / 2]; const [fx, fy] = c(from); let best = null, bs = 1e9; for (const q of this.m.zs) { if (q.id === from.id || q.id === skip) continue; const [x, y] = c(q); const a = (x - fx) * d[0] + (y - fy) * d[1]; if (a <= 0.5) continue; const sc = a + 2 * Math.abs((x - fx) * d[1] + (y - fy) * d[0]); if (sc < bs) { bs = sc; best = q; } } return best; },
      hDown(e, h) {
        if (e.button) return; e.preventDefault(); e.stopPropagation(); const m = this.m, z = this.sel1; if (!z) return;
        const before = this.snapS(), start = G.clone(m.zs), id = z.id, r0 = this.$refs.disp.getBoundingClientRect(), q = G.inner(z);
        const off = { x: (h.includes('e') ? q.x + q.w : q.x) - ((e.clientX - r0.left) / r0.width * 100), y: (h.includes('s') ? q.y + q.h : q.y) - ((e.clientY - r0.top) / r0.height * 100) };
        let changed = false;
        const ex = [z.x, z.x + z.w, 0, 100], ey = [z.y, z.y + z.h, 0, 100]; const tx = Math.max(2, 8 / r0.width * 100), ty = Math.max(2, 8 / r0.height * 100); const sv = (v, ed, th) => { const n = ed.find((q) => Math.abs(q - v) <= th); return n !== undefined ? n : this.sn(v); };
        const mv = (ev) => { const p = this.pt(ev); const zs = G.resizeInner(start, id, h, sv(p.x + off.x, ex, tx), sv(p.y + off.y, ey, ty)); if (zs && !this.q6ok(zs)) { this.q6no(); return; } if (zs) { m.zs = zs; changed = true; this.q6m = ''; } };
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); if (changed && JSON.stringify(m.zs) !== before.slice(before.indexOf('['), before.indexOf('],"sel"') + 1)) { m.hist.push(before); m.fut = []; m.dirty = true; } };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      },
      /* 14f2 (B F5, WCAG 2.1.1, 2.5.7): veľkosť vybranej sekcie šípkami (Alt+šípky o 1 %, s Shift o 5 %), rovnako ako číselné polia Šírka a Výška */
      nudge(e, z) { const K = e.key; if (!e.altKey || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(K)) return false; e.preventDefault(); this.select(z.id, false); const k = K === 'ArrowLeft' || K === 'ArrowRight' ? 'w' : 'h'; const q = G.inner(this.m.zs.find((x) => x.id === z.id) || z); const d = (K === 'ArrowRight' || K === 'ArrowDown' ? 1 : -1) * (e.shiftKey ? 5 : 1); const px = this.m.pxMode; this.m.pxMode = false; this.setSize(k, { target: { value: String((k === 'w' ? q.w : q.h) + d) } }); this.m.pxMode = px; return true; },
      zKey(e, z) {
        if (this.nudge(e, z)) return; const m = this.m, K = e.key, kb = this.dr && this.dr.kb && this.dr.id === z.id ? this.dr : null;
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[K];
        if (d && m.tool === 'move' && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); if (m.sel.length !== 1 || m.sel[0] !== z.id) this.select(z.id, false); const t = this.dirNb((kb && m.zs.find((q) => q.id === kb.tgt)) || z, d, z.id); if (t) this.dr = { kind: 'move', id: z.id, tgt: t.id, kb: true }; return; }
        if (kb && (K === 'Enter' || K === ' ')) { e.preventDefault(); e.stopPropagation(); this.dr = null; if (this.swapTo(z.id, kb.tgt)) this.$nextTick(() => { const el = this.$el && this.$el.querySelector && this.$el.querySelector('.pw-z[data-z="' + z.id + '"]'); (el || document.querySelector('.pw-z[data-z="' + z.id + '"]')).focus(); }); return; }
        if (kb && K === 'Escape') { e.preventDefault(); e.stopPropagation(); this.dr = null; return; }
        if (K === 'Enter' || K === ' ') { e.preventDefault(); this.select(z.id, e.shiftKey); }
      },
      /* ---- zoom ---- */
      /* ---- panel ---- */
      nameFocus() { this._nb = this.snapS(); },
      nameInput(ev, z0) { const z = z0 || this.sel1; if (!z) return; const zz = this.m.zs.find((q) => q.id === z.id); zz.name = ev.target.value; this.m.dirty = true; },
      nameChange() { if (this._nb && this._nb !== this.snapS()) { this.m.hist.push(this._nb); this.m.fut = []; } this._nb = null; },
      autoLabel(z) { return this.defLabel(z); },
      sizeVal(z, k) { const q = G.inner(z); const v = this.m.pxMode ? (k === 'w' ? q.w * this.dims[0] / 100 : q.h * this.dims[1] / 100) : (k === 'w' ? q.w : q.h); return this.m.pxMode ? Math.round(v) : G.r2(v); },
      setSize(k, ev, z0) {
        const z = z0 ? this.m.zs.find((q) => q.id === z0.id) : this.sel1; if (!z) return; const m = this.m; let v = parseFloat(ev.target.value); if (!(v > 0)) { ev.target.value = this.sizeVal(z, k); return; } if (m.pxMode) v = v / (k === 'w' ? this.dims[0] : this.dims[1]) * 100; v = Math.max(MIN, Math.min(100, v));
        const vx = k === 'w'; const L = vx ? z.w : z.h; const mg = G.margins(z); const lo = vx ? 3 : 0, hi = vx ? 1 : 2; let zs;
        if (v >= L - 0.4 && v <= L + 0.01) v = L; if (v <= L + 0.01) { const tot = L - v; const keep = Math.min(mg[lo], tot); const nz = G.clone(m.zs); const q = nz.find((x) => x.id === z.id); const mm = G.margins(q); mm[lo] = G.r2(keep); mm[hi] = G.r2(tot - keep); q.m = mm.every((x) => x < 0.005) ? null : mm; zs = G.valid(nz) ? nz : null; }
        else { const r = G.lineMove(m.zs, z.id, vx ? 'r' : 'b', (vx ? z.x : z.y) + v) || G.lineMove(m.zs, z.id, vx ? 'l' : 't', (vx ? z.x + z.w : z.y + z.h) - v); if (r) { const q = r.find((x) => x.id === z.id); const mm = G.margins(q); mm[lo] = 0; mm[hi] = 0; q.m = mm.every((x) => x < 0.005) ? null : mm; zs = r; } }
        if (zs) this.commit(zs);
        this.$nextTick(() => { const z2 = this.m.zs.find((q) => q.id === z.id); if (z2) ev.target.value = this.sizeVal(z2, k); });
      },
      mVal(z, i) { const v = G.margins(z)[i]; if (this.m.mu === '%') return G.r2(v); return Math.round(v * this.dims[i % 2 === 0 ? 1 : 0] / 100); },
      setM(i, ev, z0) { const z = z0 ? this.m.zs.find((q) => q.id === z0.id) : this.sel1; if (!z) return; let v = parseFloat(ev.target.value); if (isNaN(v) || v < 0) v = 0; const pct = this.m.mu === '%' ? v : v / this.dims[i % 2 === 0 ? 1 : 0] * 100; const zs = G.clone(this.m.zs); const q = zs.find((x) => x.id === z.id); const mm = G.margins(q); mm[i] = G.r2(pct); const iq = { w: q.w - mm[1] - mm[3], h: q.h - mm[0] - mm[2] }; if (iq.w < MIN || iq.h < MIN) { ev.target.value = this.mVal(z, i); return; } q.m = mm.every((x) => x < 0.005) ? null : mm; this.commit(zs); this.$nextTick(() => { ev.target.value = this.mVal(this.m.zs.find((x) => x.id === z.id) || q, i); }); },
      setRole(r, z0) { const z = z0 || this.sel1; if (!z) return; const zs = G.clone(this.m.zs); const q = zs.find((x) => x.id === z.id); const on = q.role === r; zs.forEach((x) => { if (x.role === r) x.role = ''; }); q.role = on ? '' : r; this.commit(zs); },
      alOn(z, k) { const m = G.margins(z); const x = m[3] < 0.05 && m[1] > 0.05 ? 'l' : m[1] < 0.05 && m[3] > 0.05 ? 'r' : Math.abs(m[1] - m[3]) < 0.05 && m[1] > 0.05 ? 'cx' : ''; const y = m[0] < 0.05 && m[2] > 0.05 ? 't' : m[2] < 0.05 && m[0] > 0.05 ? 'b' : Math.abs(m[0] - m[2]) < 0.05 && m[0] > 0.05 ? 'cy' : ''; return k === x || k === y; },
      align(k, z0) { const z = z0 || this.sel1; if (!z) return; const zs = G.clone(this.m.zs); const q = zs.find((x) => x.id === z.id); const mm = G.margins(q); const tx = mm[1] + mm[3], ty = mm[0] + mm[2]; if (k === 'l') { mm[3] = 0; mm[1] = tx; } else if (k === 'r') { mm[3] = tx; mm[1] = 0; } else if (k === 'cx') { mm[3] = tx / 2; mm[1] = tx / 2; } else if (k === 't') { mm[0] = 0; mm[2] = ty; } else if (k === 'b') { mm[0] = ty; mm[2] = 0; } else if (k === 'cy') { mm[0] = ty / 2; mm[2] = ty / 2; } q.m = mm.map(G.r2); this.commit(zs); },
      resetM(z0) { const z = z0 || this.sel1; if (!z) return; const zs = G.clone(this.m.zs); zs.find((x) => x.id === z.id).m = null; this.commit(zs); },
      rename(ev) { this.m.name = ev.target.value; this.m.dirty = true; },
      /* ---- klávesy ---- */
      key(e) {
        const m = this.m; if (!m || m.done || S.palette || S.ai || S.leave) return; const t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || (t && t.isContentEditable)) return;
        const mod = e.ctrlKey || e.metaKey; const k = e.key.toLowerCase();
        if (m.step !== 2) return;
        if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? this.redo() : this.undo(); return; }
        if (mod && k === 'y') { e.preventDefault(); this.redo(); return; }
        if (mod && k === 'a') { e.preventDefault(); m.sel = m.zs.map((z) => z.id); return; }
        if (mod && k === '0') { e.preventDefault(); this.fitNow(); return; }
        if (mod || e.altKey) return;
        if (!A.inEd(t) && e.key !== 'Escape') return; /* 14g3 (B F01, WCAG 2.1.4): jednoznakové skratky len pri fokuse v editore (Esc je mimo pravidla) */
        if (k === 'v') this.setTool('move'); else if (k === 'm') this.setTool('marquee'); else if (k === 'c') this.setTool('cut');
        else if (k === 'r') { e.preventDefault(); this.doRows(); } else if (k === 's') { e.preventDefault(); this.doCols(); } else if (k === 'u') { e.preventDefault(); this.doMerge(); }
        else if (k === 'delete' || k === 'backspace') { e.preventDefault(); this.doDel(); }
        else if (k === '+' || k === '=') { e.preventDefault(); this.zoomTo(1); } else if (k === '-') { e.preventDefault(); this.zoomTo(-1); }
        else if (k === 'escape') { m.sel = []; this.dr = null; }
      },
      /* ---- uloženie ---- */
      leaveInfo() { const m = this.m; const nm = m.name.trim(); return { text: (m.isNew ? 'Rozloženie „' + (nm || 'Nové rozloženie') + '“ ešte nie je uložené.' : 'Úpravy rozloženia „' + nm + '“ nie sú uložené, zmena sa prejaví vo všetkých snímkach s týmto rozložením.') + ' Uložiť ho uloží, Zahodiť zmeny ich zruší.', note: '', ok: !!nm, why: nm ? '' : 'Zadajte názov rozloženia.' }; },
      async save(to, sh) {
        const m = this.m; if (m.busy) return; m.touched = true; if (!m.name.trim()) { this.nmDraft = ''; this.nmErr = true; this.editName = true; this.$nextTick(() => this.$refs.nmi && this.$refs.nmi.focus()); return; } /* prázdny názov: zostane editor, otvorí sa úprava názvu v hlavičke */
        if (m.id && !sh && A.patShares(m.id).length) { m.shq = { to, L: A.patShares(m.id, this.zonesOut()) }; return; } /* 14S4 (rozh. 122): rozloženie používa zdieľanie – najprv upozornenie (Uložiť ako nové / Uložiť aj tak / Zrušiť); platí pre Uložiť, Uložiť v dialógu pri odchode aj Skúsiť znova */
        const asNew = sh === 'new'; m.err = false; m.busy = true; await new Promise((r) => setTimeout(r, 450)); m.busy = false;
        if (!A.save()) { m.err = true; m.errTo = to; m.errSh = sh; this.$nextTick(A.focusSave); return; } /* 14S4: Skúsiť znova si pamätá voľbu z upozornenia na zdieľanie */ /* 14e (B F05): simulované zlyhanie (S.failNext), vzor ostáva v editore */
        const zones = this.zonesOut();
        const data = { name: m.name.trim() + (asNew ? ' (kópia)' : ''), size: A.szPrim(m.ex && m.ex.size, m.sizes), sizes: m.sizes.slice(), orient: m.orient, span: A.spanOf(m) ? A.clone(m.span) : undefined, kind: m.kind, touch: m.kind === 'touch', zones, hdr: zones.some((z) => z.role === 'hl'), ftr: zones.some((z) => z.role === 'pat') };
        S.ctx.pwLast = { size: A.szPrim(m.size, m.sizes), sizes: m.sizes.slice(), orient: m.orient };
        let pt; if (m.id && !asNew) { pt = S.patterns[m.id - 1]; const bak = G.clone({ name: pt.name, size: pt.size, sizes: pt.sizes, orient: pt.orient, kind: pt.kind, touch: pt.touch, zones: pt.zones, hdr: pt.hdr, ftr: pt.ftr }); const und = A.patSharesFix(sh === 'over' ? A.patShares(pt.id, zones) : []); /* 14S4: zdieľané plochy idú s rozložením */ Object.assign(pt, data); A.toast('Rozloženie „' + pt.name + '“ je uložené.', { undo: () => { Object.assign(pt, bak); und(); S.v++; } }); }
        else { pt = Object.assign({ id: S.patterns.length + 1, template: false, del: false }, data); S.patterns.push(pt); pt = S.patterns[S.patterns.length - 1]; const p2 = pt; A.toast('Rozloženie „' + pt.name + '“ je vytvorené.', { undo: () => { p2.del = true; S.v++; } }); }
        S.v++; m.dirty = false; m.done = { id: pt.id, name: pt.name, isNew: !m.id || asNew };
        if (to) { S.pw = null; A.go(to, true); return; }
        if (m.useSlide) { S.ctx.newSlidePat = pt.id; S.pw = null; A.go('snimka-new', true); return; }
        S.pw = null; S.justSaved = { kind: 'vz', id: pt.id }; S.ctx.lib = { seg: 'vzory' }; A.go('obsah', true); /* ako snímka: po uložení späť do Obsahu (toast s Vrátiť) */
      },
      shSave(k) { const q = this.m.shq; this.m.shq = null; this.save(q.to, k); }, /* 14S4 */
      zonesOut() { return this.m.zs.map((z) => { const o = { id: z.id, x: z.x, y: z.y, w: z.w, h: z.h, role: z.role || '' }; if (z.name) o.name = z.name; if (z.m && G.hasMargin(z)) o.m = G.margins(z); return o; }); },
      emSave() { this.$emit('save', this.zonesOut(), this.m.zs.filter((z) => z.sw).map((z) => z.id)); }, /* 14P2: 2. argument = sekcie presunuté výmenou (obsah ide s nimi) */
      sizeKeys() { return Object.keys(D.SIZES); }, kl(k) { return KLAB[k]; }
    },
    template: `
<template v-if="m&&bare">${ED}</template>
<div class="wz pwz" v-else-if="m">
  <error-state v-if="stOn&&S.listErr" title="Rozloženie sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Vaše údaje sa nezmenili.</error-state>
  <loading-state v-else-if="stOn&&S.listBusy" :n="4" kind="row"></loading-state>
  <template v-else-if="!m.done">
  <section class="wz-body" :class="{pwfull:m.step===2}">
    <p class="wz-err" id="wz-err" tabindex="-1" role="alert" v-if="m.touched&&why"><ic n="alert" :s="16"></ic>{{ why }}</p>
    <!-- 3 EDITOR -->
    <div v-if="m.step===2" class="pw-ed" :class="['tool-'+m.tool,{tbl:tbOn}]">
${ED}      <aside class="pw-panel" aria-label="Panel rozloženia"><div class="pw-pb">
        <ori-ctl :v="dims[0]>dims[1]?'h':'v'" :lock="oriLock" @set="oriSet"></ori-ctl>
        <section class="pw-blk" aria-labelledby="pw-h-sek"><h2 class="pw-bh" id="pw-h-sek">Sekcie<span class="pw-bc">{{ m.zs.length }}</span></h2>
          <ul class="pw-ls" :aria-label="'Zoznam sekcií, '+m.zs.length"><li v-for="z in sorted" :key="z.id" :data-lz="z.id" :class="[colorOf(z),{sel:isSel(z)}]"><button type="button" class="pwl-b" :aria-pressed="String(isSel(z))" :aria-label="label(z)+', '+pxTxt(z)" @click="select(z.id,$event.shiftKey||$event.ctrlKey||$event.metaKey)"><i class="pwl-d"></i><span class="ell">{{ label(z) }}</span><ic v-if="z.role" class="pwl-r" :n="z.role==='hl'?'hdr':'ftr'" :s="14"></ic><small>{{ Math.round(z.w) }} × {{ Math.round(z.h) }} %</small></button></li></ul></section>
        <section class="pw-blk" aria-labelledby="pw-h-vl"><h2 class="pw-bh" id="pw-h-vl">Vlastnosti sekcie<span class="pw-bs" v-if="sel1">{{ label(sel1) }}</span></h2>
          <pw-props v-if="sel1" :vz="self" :z="sel1"></pw-props>
          <p class="sm muted pw-empty" v-else-if="m.sel.length>1">Vybrané sekcie: <b>{{ m.sel.length }}</b>. Vlastnosti sa zobrazujú pre jednu sekciu, vybrané môžete rozdeliť, zlúčiť alebo odstrániť.</p>
          <p class="sm muted pw-empty" v-else>Vyberte sekciu na plátne alebo v zozname, zobrazia sa jej vlastnosti.</p></section>
      </div></aside>
    </div>
  </section>
  <footer class="wz-foot" v-if="!embed&&m.step===2"><error-state v-if="m.err" inline class="wz-foot-err" @retry="save(m.errTo,m.errSh)">Rozloženie sa nepodarilo uložiť, spojenie so serverom vypadlo. Vaše zmeny ostali v editore.</error-state><button class="btn btn-white wz-cancel" id="pw-close" @click="cancel">Zavrieť</button>
    <div class="wz-sum pw-stat" id="pw-stat" :title="statTitle"><span id="ps-n"><ic n="layout" :s="16"></ic>{{ A.secTxt(m.zs) }}</span><i aria-hidden="true">·</i><span id="ps-i"><ic n="monitor" :s="16"></ic>{{ szLine }}</span><i aria-hidden="true">·</i><span id="ps-p">{{ dimTxt }}{{ szV }}</span><i aria-hidden="true">·</i><span id="ps-r">{{ ratio }}</span></div>
    <span class="pw-emu" v-if="usedBy" id="em-use"><ic n="info" :s="16"></ic>Rozloženie používa {{ A.n(usedBy,'snimka') }}</span><span class="why" id="pw-why" v-if="why" role="status">{{ why }}</span>
    <button class="btn btn-white btn-lg" id="vz-save-use" v-if="m.isNew" :aria-disabled="m.busy?'true':null" :aria-busy="m.busy?'true':null" @click="m.useSlide=true;save()"><ic n="image" :s="20"></ic>Vytvoriť a použiť na novú snímku</button>
    <button class="btn btn-green btn-lg btn-pub" id="vz-save" :aria-disabled="m.busy?'true':null" :aria-busy="m.busy?'true':null" @click="m.useSlide=false;save()"><span class="spin" v-if="m.busy"></span><ic v-else n="save" :s="20"></ic>{{ m.busy?'Ukladám…':m.isNew?'Vytvoriť rozloženie':'Uložiť rozloženie' }}</button></footer>
  <sn-dlg v-if="m.shq" title="Rozloženie používa zdieľanie" wide @close="m.shq=null"><!-- 14S4 (rozh. 122) -->
    <p class="sm" id="s4-sh-lead">Rozloženie „{{ m.name.trim() }}“ používa {{ A.patShareSum(m.shq.L) }}. Úprava rozloženia sa prejaví aj v ploche partnera:</p>
    <ul class="s4-shl" aria-label="Zdieľania, ktoré rozloženie používajú"><li v-for="x in m.shq.L" :key="x.g.id+x.key" :class="{bad:!x.ok}" :data-st="x.ok?(x.moved?'moved':'same'):'gone'"><ic :n="x.ok?(x.moved?'alert':'check'):'ban'" :s="16"></ic><span><b>{{ x.g.name }}</b><template v-if="x.where"> · {{ x.where }}</template>: zdieľaná sekcia {{ x.z }} {{ !x.ok ? 'zmizne – partner by nemal kam dať obsah' : x.moved ? 'sa zmení – plocha partnera sa posunie alebo zmení veľkosť podľa rozloženia' : 'ostane bez zmeny' }}</span></li></ul>
    <p class="note warn" id="s4-sh-gone" v-if="shGone"><ic n="alert" :s="16"></ic><span>Uložiť aj tak sa nedá: zdieľaná sekcia by zanikla. Uložte úpravu ako nové rozloženie (pôvodné ostane zdieľaniu), alebo sekciu vráťte.</span></p>
    <p class="sm muted" v-else>Uložiť aj tak zmení rozloženie aj v zdieľaní. Uložiť ako nové vytvorí „{{ m.name.trim() }} (kópia)“, pôvodné rozloženie ostane bez zmeny.</p>
    <div class="dlg-b"><button type="button" class="btn btn-white" id="s4-sh-cancel" @click="m.shq=null">Zrušiť</button><button type="button" class="btn btn-white" id="s4-sh-over" :aria-disabled="shGone?'true':null" :aria-describedby="shGone?'s4-sh-gone':null" :title="shGone?'Zdieľaná sekcia by zanikla – uložte ako nové rozloženie.':null" @click="shGone||shSave('over')">Uložiť aj tak</button><button type="button" class="btn btn-green" id="s4-sh-new" data-autofocus @click="shSave('new')"><ic n="plus" :s="18"></ic>Uložiť ako nové rozloženie</button></div>
  </sn-dlg>
  <sn-dlg v-if="dlgNew" title="Nové rozloženie" wide @close="cancel">
    <form class="npl-body snd-new" @submit.prevent="tryStart($event)" novalidate>
      <p class="wz-err" id="wz-err" tabindex="-1" role="alert" v-if="m.touched&&why"><ic n="alert" :s="16"></ic>{{ why }}</p>
      <field label="Názov rozloženia" id="pw-sn0" req :err="errName"><input id="pw-sn0" class="inp req" :class="{'is-err':errName}" v-model="m.name" maxlength="80" aria-label="Názov rozloženia" data-autofocus @input="m.nameDirty=true;m.dirty=true"></field>
      <section class="npl-sec fsec" aria-labelledby="vz-h-from"><h3 class="npl-h" id="vz-h-from">Ako začať</h3>
        <div class="sn-from npl-opts" role="radiogroup" aria-label="Ako začať"><label class="check" v-for="o in FROM" :key="o[0]"><input type="radio" name="vz-from" :id="'vz-from-'+o[0]" :value="o[0]" :checked="m.path===o[0]" @change="setPath(o[0])"><i class="rad"></i><span><b>{{ o[1] }}</b><small class="muted">{{ o[2] }}</small></span></label></div>
        <dev-pick v-if="m.path==='dev'" :dev="m.dev" :disp="m.devDisp" :span="m.span&&m.span.d" @pick="pickDev"></dev-pick>
        <section class="pw-qs" v-if="m.path==='pat'||devOn" aria-labelledby="pw-qh"><h3 class="h3" id="pw-qh"><ic n="layout" :s="20"></ic>{{ m.path==='pat' ? 'Vyberte rozloženie' : 'Rozloženie (nepovinné)' }}</h3><p class="muted sm vz-lead">Určuje, na koľko sekcií sa plocha displeja delí. <help-tip term="vzor"></help-tip> {{ m.path==='pat' ? 'V editore ho môžete upraviť.' : 'Bez výberu dostane rozloženie jednu celoplošnú sekciu.' }}</p>
          <div class="pw-gal sn-gal" role="radiogroup" aria-label="Hotové rozloženia"><button v-for="(p,i) in PRESETS" :key="p[0]" type="button" role="radio" :aria-checked="String(m.pre===i)" class="pw-pre" :class="{on:m.pre===i}" :data-i="i" @click="quick(i)"><span class="pw-chk" v-if="m.pre===i" aria-hidden="true"><ic n="check" :s="16"></ic></span><pw-thumb :zones="mkp(p)" :w="9" :h="16"></pw-thumb><b>{{ p[0] }}</b><small class="muted">{{ A.secTxt(mkp(p)) }}</small></button></div></section>
        <p class="muted sn-blank" v-if="m.path==='blank'">Prázdne rozloženie má jednu celoplošnú sekciu, ďalšie vytvoríte v editore.</p>
      </section>
      <section class="npl-sec fsec" aria-labelledby="vz-h-disp"><h3 class="npl-h" id="vz-h-disp">Displej</h3>
        <div class="sn-dsum"><p class="sm npl-sum" id="vz-sum"><ic n="monitor" :s="14"></ic><span><b>{{ szLine }}</b>, {{ m.orient==='v'?'na výšku':'na šírku' }}<template v-if="m.kind!=='any'">, {{ kl(m.kind).toLowerCase() }}</template><template v-if="devOn"> (podľa zariadenia)</template> <span class="muted">· {{ dimTxt }}{{ szV }}</span></span></p><button type="button" class="linkbtn sm" id="vz-disp-chg" aria-controls="vz-disp-box" :aria-expanded="String(m.dispOpen)" @click="m.dispOpen=!m.dispOpen">{{ m.dispOpen?'Zbaliť':'Zmeniť' }}</button></div>
        <div id="vz-disp-box" v-if="m.dispOpen">
          <div class="npl-row"><span class="npl-l" id="vz-l-ori">Orientácia</span><div class="chips" role="group" aria-labelledby="vz-l-ori"><button v-for="o in [['v','Na výšku'],['h','Na šírku']]" :key="o[0]" type="button" class="chip" :class="{on:m.orient===o[0]}" :aria-pressed="String(m.orient===o[0])" @click="orientSet(o[0])">{{ o[1] }}</button></div></div>
          <div class="npl-row"><span class="npl-l" id="vz-l-size">Veľkosť displeja</span><size-chips :sizes="m.sizes" :options="sizeKeys()" lbl="vz-l-size" @toggle="sizeSet"></size-chips></div>
          <div class="npl-row"><span class="npl-l" id="vz-l-kind">Typ snímky <span class="muted sm">(nepovinné)</span></span><div class="chips" role="radiogroup" aria-labelledby="vz-l-kind"><button v-for="k in KINDS" :key="k[0]" type="button" class="chip" role="radio" :aria-checked="String(m.kind===k[0])" :class="{on:m.kind===k[0]}" :title="k[2]" @click="kindSet(k[0])">{{ k[1] }}</button></div></div>
        </div>
      </section>
      <div class="dlg-b npl-b"><span class="why" id="pw-why" v-if="m.touched&&why" role="status">{{ why }}</span><button type="button" class="btn btn-white" id="vz-cancel0" @click="cancel">Zrušiť</button><button type="submit" class="btn btn-green" id="vz-go" :aria-describedby="m.touched&&why?'pw-why':null" :aria-disabled="startWhy?'true':null"><ic n="arr" :s="18"></ic>Pokračovať do editora</button></div>
    </form>
  </sn-dlg>
  </template>
</div>`
  };
  VIEWS['v-vzor'].methods.mkp = (p) => mk(p[1]);
})();

