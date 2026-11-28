
/* Správy: Rýchla správa (formulár Komu · Text · Priorita · Platnosť) a história. */
(function () {
  const VIEWS = (window.VIEWS = window.VIEWS || {}); const C = window.COMPS;
  const TPL = [['Meškanie', 'Linka 5 mešká približne 10 minút. Ďakujeme za trpezlivosť.', 'warn'], ['Odklon', 'Linka 5 je dnes odklonená. Zastávka je dočasne presunutá.', 'warn'], ['Výpadok', 'Pre technickú poruchu je premávka obmedzená. Sledujte pokyny personálu.', 'alert'], ['Výluka', 'Zastávka je mimo prevádzky z dôvodu rekonštrukcie cesty.', 'alert'], ['Info', 'Od pondelka platí nový cestovný poriadok.', 'info'],
    /* 14Q3 (č. 366): ďalšie vstavané hotové texty sú pod „Viac (N)“; prvých päť ostáva v pôvodnom poradí */
    ['Zatvorená zastávka', 'Zastávka je dočasne zatvorená. Použite najbližšiu zastávku.', 'alert'], ['Náhradná doprava', 'Namiesto linky premáva náhradná autobusová doprava.', 'warn'], ['Zmena nástupišťa', 'Spoj dnes odchádza z iného nástupišťa. Sledujte informačné tabule.', 'warn'], ['Bezplatná doprava', 'Dnes cestujete mestskou dopravou zadarmo.', 'info']];
  /* 14Q3 (č. 367, 374): vlastné hotové texty [názov, text, priorita, id] a názvy zmazaných vstavaných; „Obnoviť pôvodné texty“ vyprázdni off (slovník B: „hotový text“, nie kolegovo „šablóna“) */
  S.msgTpl = S.msgTpl || { own: [], off: [] };
  const PRI = { info: ['Informácia', 'info', 'Bežné oznámenie bez naliehavosti.'], warn: ['Upozornenie', 'alert', 'Dôležitá zmena, ktorú si cestujúci musí všimnúť.'], alert: ['Mimoriadne', 'ban', 'Výpadok alebo ohrozenie. Predvolene sa zobrazí cez celú obrazovku.'] };
  /* 14L2 (rozh. 39): Kde na obrazovke; ukážkové správy bez údaja = Dolný pás */
  const POS = { top: ['Horný pás', 'hdr', 'Pás v hornej časti obrazovky, obsah pod ním ostane viditeľný.'], bottom: ['Dolný pás', 'ftr', 'Pás v dolnej časti obrazovky, obsah nad ním ostane viditeľný.'], full: ['Celá obrazovka', 'fs', 'Správa prekryje celú obrazovku, obsah pod ňou nie je vidieť.'] };
  A.msgPos = (m) => (POS[m.pos] ? m.pos : 'bottom'); A.msgPosName = (m) => POS[A.msgPos(m)][0];
  const DUR = [['15m', '15 minút', 15 * 60e3], ['1h', '1 hodinu', 3600e3], ['day', 'Do konca dňa', 0], ['stop', 'Kým ju nezruším', 0], ['plan', 'Vlastný čas', 0]];
  /* 14P1 (rozh. 73): Jedno miesto je prvé; bez „(SNR)“, hľadá sa podľa názvu, nástupišťa aj SNR */
  const MODES = { device: ['device', 'Jedno miesto', 'bus', 'Vyhľadáte podľa názvu, nástupišťa alebo SNR.'], places: ['places', 'Vybrané miesta', 'pin', 'Vyberiete v zozname alebo na mape.'], pl: ['pl', 'Všetky miesta s playlistom', 'layers', 'Tam, kde práve beží zvolený playlist.'], group: ['group', 'Skupina miest', 'grid', 'Uložený výber, napríklad Nemocnice.'] };
  /* adresáti ukážkových správ sú zadaní len textom („Skupina X“, „Miesto a ďalších N miest“…): z textu odvodíme výber pre krok Kde */
  A.msgTgt = (m) => {
    if (m.tgt) return m.tgt; const to = m.to || '', P = S.places; let r;
    const grp = (n) => S.groups.find((g) => g.name === n);
    let x = /^Skupina (.+)$/.exec(to) || /^(.+) \(\d+ miest\)$/.exec(to); const g = x && grp(x[1]);
    if (g) r = { target: 'group', group: g.id };
    else if ((x = /playlistom „(.+)“$/.exec(to))) { const i = S.playlists.findIndex((q) => q.name === x[1]); if (i >= 0) r = { target: 'pl', pl: i + 1 }; }
    else if ((x = /^(.+) a ďalších (\d+) miest$/.exec(to))) { const p0 = P.find((p) => p.name === x[1]); if (p0) r = { target: 'places', places: [p0.id].concat(P.filter((p) => p.town === p0.town && p.id !== p0.id && p.type === p0.type).slice(0, +x[2]).map((p) => p.id)) }; }
    else { const p0 = P.find((p) => p.name === to); if (p0) r = { target: 'places', places: [p0.id] }; }
    return r;
  };
  /* Poslať správu (14d): jedna obrazovka Komu · Text · Priorita · Platnosť + živý náhľad; drawer = zúžená podoba s predvyplneným Komu */
  S.msgDr = false;
  const fresh = () => ({ target: 'places', places: [], pl: 0, group: 0, device: '', dp: 0, text: '', prio: (S.ctx.lastMsg && S.ctx.lastMsg.prio) || 'warn', prioNote: '', pos: (S.ctx.lastMsg && S.ctx.lastMsg.pos) || 'bottom', posNote: '', posPrev: '', dur: (S.ctx.lastMsg && S.ctx.lastMsg.dur) || '1h', from: '', to: '', read: true, done: null, err: false, busy: false, touched: false });
  const prefill = (o) => {
    if (o.edit) { const e = o.edit, t = A.msgTgt(e) || {}; Object.assign(S.msgw, { editOf: e.id, editTo: e.to, target: t.target || 'places', places: (t.places || []).slice(), pl: t.pl || 0, group: t.group || 0, device: t.device || '', dp: t.dp || 0, text: e.text, prio: e.prio, pos: A.msgPos(e), read: e.read !== false }); if (e.open) S.msgw.dur = 'stop'; else { S.msgw.dur = 'plan'; S.msgw.from = A.fmt(Date.now()); S.msgw.to = A.fmt(e.until); } }
    if (o.places) S.msgw.places = [...new Set(o.places)].filter((id) => A.placeAct(id));
    if (o.text) S.msgw.text = o.text;
  };
  const noMsg = () => (A.can('msg') ? false : (A.toast('Posielať správy smie dispečer, editor, moderátor a administrátor.', { kind: 'err' }), true)); /* 14Q7: poistka, tlačidlá sa bez práva nezobrazia */
  A.msgStart = (o = {}) => { if (noMsg()) return; const keep = S.msgw && !S.msgw.done && !S.msgDr; if (!keep || o.places || o.text || o.edit) S.msgw = fresh(); S.msgDr = false; prefill(o); A.go('sprava'); };
  /* bočný panel (z panela miesta a hromadného výberu), bez zmeny routy */
  A.msgOpen = (o = {}) => { if (noMsg()) return; S.msgw = fresh(); prefill(o); S.msgDr = true; };
  A.msgClose = () => { S.msgDr = false; S.msgw = null; };

  /* 14P1 (rozh. 73): Jedno miesto – vyhľadávací výber (wertyz multiselect, výber jednej hodnoty). Hľadá naraz podľa názvu, čísla nástupišťa a SNR;
     miesto s viacerými nástupišťami (p.plat > 1) má v ponuke riadok pre každé nástupište. Hodnota = SNR ako text (kompatibilné so správami s cieľom „device“), nástupište v druhom modeli. */
  C.PlaceOne = {
    props: { modelValue: { type: [String, Number], default: '' }, plat: { type: Number, default: 0 }, id: { type: String, default: 'm-d' }, invalid: Boolean }, emits: ['update:modelValue', 'update:plat'],
    data() { return { q: '', open: false, hi: 0, browse: false }; },
    computed: {
      rows() { S.v; const out = []; for (const p of S.places) { const k = A.nrm(p.name + ' ' + p.snr); if (p.plat > 1) { for (let n = 1; n <= p.plat; n++) out.push({ p, n, nk: k + ' nastupiste ' + n }); } else out.push({ p, n: 0, nk: k }); } return out; },
      sel() { const v = String(this.modelValue || ''); return v ? S.places.find((p) => String(p.snr) === v) || null : null; },
      selTxt() { const p = this.sel; return p ? p.name + (this.plat ? ' · nástupište ' + this.plat : '') + ' · SNR ' + p.snr : String(this.modelValue); },
      res() {
        const q = this.q, nq = A.nrm(q); if (!nq) return this.browse ? this.rows.slice(0, 30) : []; /* šípka dole alebo klik na modrý blok bez textu ukáže prvých 30 */ const toks = nq.split(' '); const out = [];
        for (const r of this.rows) { let s = A.match(r.nk, q, nq); if (s && r.n && toks.includes(String(r.n))) s += 5; if (s) out.push([s, r]); }
        out.sort((a, b) => b[0] - a[0]); let r = out.map((x) => x[1]);
        if (r.length < 3 && nq.length >= 4) { const seen = new Set(r); for (const x of this.rows) if (!seen.has(x) && A.fuzzy(x.nk, nq)) r.push(x); }
        return r.slice(0, 30);
      },
      shown() { return this.open && !this.sel && (!!this.q.trim() || this.browse); }
    },
    watch: { q() { this.hi = 0; this.browse = false; this.open = !!this.q.trim(); } },
    methods: {
      pick(r) { if (!r) return; this.$emit('update:modelValue', String(r.p.snr)); this.$emit('update:plat', r.n); this.q = ''; this.open = false; this.$nextTick(() => this.$refs.x && this.$refs.x.focus()); },
      clear() { this.$emit('update:modelValue', ''); this.$emit('update:plat', 0); this.q = ''; this.$nextTick(() => this.$refs.i && this.$refs.i.focus()); },
      toggle() { if (this.sel) return; if (this.shown) { this.open = false; this.browse = false; } else { this.open = true; this.browse = !this.q.trim(); this.hi = 0; if (this.$refs.i) this.$refs.i.focus(); } },
      move(d) { if (!this.shown) { if (!this.sel) { this.open = true; this.browse = !this.q.trim(); this.hi = 0; } return; } const n = this.res.length; if (n) { this.hi = (this.hi + d + n) % n; this.$nextTick(() => { const e = this.$el.querySelector('.p1-o.on'); e && e.scrollIntoView({ block: 'nearest' }); }); } },
      type(e) { if (!this.sel) this.q = e.target.value; },
      key(e) { if (e.key === 'Enter') { e.preventDefault(); if (this.shown) this.pick(this.res[this.hi]); } else if (e.key === 'Escape') { if (this.shown) { this.open = false; e.stopPropagation(); } else if (this.q) { this.q = ''; e.stopPropagation(); } } else if (this.sel && (e.key === 'Backspace' || e.key === 'Delete')) { e.preventDefault(); this.clear(); } }
    },
    template: `<div class="p1" :class="{has:!!sel}"><div class="p1-in" :class="{inv:invalid}">
      <input :id="id" ref="i" class="inp req p1-inp" type="text" role="combobox" aria-autocomplete="list" autocomplete="off" spellcheck="false" aria-haspopup="listbox" :aria-expanded="String(shown)" :aria-controls="id+'-res'" :aria-activedescendant="shown&&res.length?id+'-o'+hi:null" :aria-invalid="invalid?'true':null" :readonly="!!sel" :value="sel?selTxt:q" :title="sel?selTxt:null" placeholder="Hľadať miesto – názov, nástupište alebo SNR" @input="type" @keydown="key" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @blur="open=false;browse=false" @focus="open=open||!!q.trim()">
      <button type="button" class="p1-x" ref="x" v-if="sel" aria-label="Zrušiť výber miesta" title="Zrušiť výber miesta" @click="clear"><ic n="x" :s="16"></ic></button>
      <button type="button" class="p1-c" tabindex="-1" aria-hidden="true" @mousedown.prevent @click="toggle"><svg width="38" height="38" viewBox="0 0 38 38"><path d="M13 16h12l-6 7z" fill="#fff"></path></svg></button></div>
      <ul class="p1-res" :id="id+'-res'" role="listbox" aria-label="Nájdené miesta" v-show="shown&&res.length" @mousedown.prevent><li v-for="(r,i) in res" :key="r.p.id+'-'+r.n" :id="id+'-o'+i" role="option" :aria-selected="i===hi" class="p1-o" :class="{on:i===hi}" @mousemove="hi=i" @click="pick(r)"><b class="ell">{{ r.p.name }}<template v-if="r.n"> · nástupište {{ r.n }}</template></b><small class="ell">SNR {{ r.p.snr }}<template v-if="r.n"> · nástupište {{ r.n }} z {{ r.p.plat }}</template> · {{ A.TYPELABEL[r.p.type] }}</small></li></ul>
      <p class="p1-none muted sm" v-if="shown&&!res.length" role="status"><ic n="info" :s="16"></ic>Žiadne miesto sa nenašlo. Skúste názov, číslo nástupišťa alebo SNR.</p>
      <span class="sr" role="status" aria-live="polite">{{ shown ? (res.length ? 'Počet výsledkov: ' + res.length : 'Nič sa nenašlo') : '' }}</span></div>`
  };

  C.MsgForm = {
    props: { drawer: Boolean },
    data() { return { pick: false, expand: false, tplAll: false, tf: null }; },
    computed: {
      m() { return S.msgw; },
      ids() { return this.ids0.filter((id) => A.placeAct(id)); }, /* 14Q7: správa ide len na miesta, ktoré účet spravuje; uložený výber (skupina, playlist) sa tým nemení */
      ids0() { const m = this.m; if (m.target === 'places') return m.places; if (m.target === 'pl') return [...new Set(A.plAssigns(m.pl).filter((a) => A.asState(a) === 'active').map((a) => a.place))]; if (m.target === 'group') { const g = S.groups.find((x) => x.id === m.group); return g ? g.places : []; } if (m.target === 'device') { const p = this.devPlace; return p ? [p.id] : []; } return []; },
      devPlace() { const n = +this.m.device; return S.places.find((p) => p.snr === n) || null; },
      devErr() { const m = this.m; if (!m.device) return m.touched ? 'Vyberte miesto.' : ''; if (!this.devPlace) return 'Miesto s týmto SNR sa nenašlo. Vyberte miesto znova.'; return ''; }, /* 14P1: výber z vyhľadávania; staré správy majú SNR ako text (target device), ten sa dohľadá v zozname miest */
      textErr() { const t = this.m.text.trim(); return !t && this.m.touched ? 'Napíšte text správy.' : t.length > 160 ? 'Text je dlhší ako 160 znakov.' : ''; },
      win() { const m = this.m, now = Date.now(); const e = new Date(now); const d = DUR.find((x) => x[0] === m.dur); if (m.dur === 'plan') { const f = A.parse(m.from), t = A.parse(m.to); let fe = '', te = ''; if (!f) fe = 'Zadajte začiatok v tvare DD.MM.RRRR HH:mm.'; if (!t) te = 'Zadajte koniec v tvare DD.MM.RRRR HH:mm.'; else if (f && t <= f) te = 'Koniec musí byť po začiatku.'; return { from: f, to: t, fe, te, ok: !fe && !te }; } return { from: now, to: m.dur === 'stop' ? 0 : m.dur === 'day' ? new Date(e.getFullYear(), e.getMonth(), e.getDate(), 23, 59).getTime() : now + d[2], ok: true }; },
      okKomu() { const m = this.m; return m.target === 'device' ? !this.devErr && !!m.device : m.target === 'pl' ? !!m.pl && this.ids.length > 0 : m.target === 'group' ? !!m.group : m.places.length > 0; },
      okText() { const m = this.m; return !!m.text.trim() && m.text.length <= 160; },
      ok() { return this.okKomu && this.okText && this.win.ok; },
      why() { const m = this.m; if (!this.okKomu) return m.target === 'pl' ? (m.pl && !this.ids.length ? 'Tento playlist teraz nikde nebeží. Vyberte iný alebo iný spôsob.' : 'Vyberte playlist.') : m.target === 'group' ? 'Vyberte skupinu miest.' : m.target === 'device' ? (this.devErr || 'Vyberte miesto.') : 'Vyberte aspoň jedno miesto.'; if (!m.text.trim()) return 'Napíšte text správy.'; if (m.text.length > 160) return 'Skráťte text na 160 znakov.'; if (!this.win.ok) return 'Opravte čas platnosti.'; return ''; },
      to() { const m = this.m; return m.target === 'places' ? A.n(m.places.length, 'miesto') : m.target === 'pl' ? (m.pl ? 'playlist „' + S.playlists[m.pl - 1].name + '“ (' + A.n(this.ids.length, 'miesto') + ')' : '–') : m.target === 'group' ? (m.group ? 'skupina „' + S.groups.find((g) => g.id === m.group).name + '“ (' + A.n(this.ids.length, 'miesto') + ')' : '–') : this.devPlace ? this.devPlace.name + (m.dp ? ', nástupište ' + m.dp : '') + ' (SNR ' + this.devPlace.snr + ')' : '–'; },
      demo() { const p = this.ids[0] && D.PBY[this.ids[0]]; const pl = p && A.info(p.id).pl || S.playlists.find((x) => x.def); return A.curSlide(pl, S.tick) || S.slides[0]; },
      pls() { return S.playlists.filter((p) => !p.del && p.slides.length && A.plOk(p)); },
      chips() { return (this.expand ? this.m.places : this.m.places.slice(0, 4)).map((id) => D.PBY[id]); },
      sendLabel() { const m = this.m, n = this.ids.length; const base = m.prio === 'alert' ? (m.editOf ? 'Poslať upravenú mimoriadnu správu' : 'Poslať mimoriadnu správu') : m.editOf ? 'Poslať upravenú správu' : 'Poslať'; return n ? base + ' na ' + A.n(n, 'miesto') : base; },
      /* 14Q3: hotové texty – vstavané (bez zmazaných) a za nimi vlastné; zobrazí sa 5, ostatné pod Viac (N) */
      canTpl() { return A.can('msgTpl'); },
      tpls() { const T = S.msgTpl; return TPL.filter((t) => !T.off.includes(t[0])).map((t) => ({ t, own: false })).concat(T.own.map((t) => ({ t, own: true }))); },
      tplShown() { return this.tplAll ? this.tpls : this.tpls.slice(0, 5); },
      /* 14Q3 (č. 380): koľko vybraných miest má zariadenie s reproduktorom */
      spkN() { S.v; const sp = new Map((S.devs || []).filter((d) => d.place).map((d) => [d.place, d.typ])); const cap = {}; const spk = (k) => (k in cap ? cap[k] : (cap[k] = !!A.devCaps({ dev: k }).spk)); let n = 0; for (const id of this.ids) { const p = D.PBY[id]; if (p && spk(sp.get(id) || p.dev || '')) n++; } return n; }, /* zariadenie z Nastavenia › Zariadenia (d.place) alebo typ zariadenia miesta; podľa A.devCaps (neznáme zariadenie = má reproduktor) */
      MODES() { return MODES; }, PRI() { return PRI; }, POS() { return POS; }, TPL() { return TPL; }, DUR() { return DUR; }
    },
    methods: {
      tpl(t) { const m = this.m; const ch = t[2] !== m.prio; m.text = t[1]; this.prio(t[2]); m.prioNote = ch ? 'Priorita „' + PRI[t[2]][0] + '“ je navrhnutá hotovým textom „' + t[0] + '“. Môžete ju zmeniť.' : ''; },
      setPrio(k) { this.prio(k); this.m.prioNote = ''; },
      tplNew() { this.tf = { name: '', text: this.m.text.slice(0, 160), prio: this.m.prio }; this.$nextTick(() => { const e = document.getElementById('tp-n'); e && e.focus(); }); },
      tplSave() { const f = this.tf, t = f.text.trim(); if (!t) return; S.msgTpl.own.push([f.name.trim() || t.slice(0, 18), t, f.prio, 't' + Date.now()]); this.tf = null; this.tplAll = true; A.toast('Hotový text je uložený.'); this.$nextTick(() => { const e = document.querySelector('.tpl-new'); e && e.focus(); }); },
      tplDel(x) { const T = S.msgTpl; if (x.own) { const i = T.own.indexOf(x.t); T.own.splice(i, 1); A.toast('Hotový text „' + x.t[0] + '“ je zmazaný.', { undo: () => T.own.splice(i, 0, x.t) }); } else { T.off.push(x.t[0]); A.toast('Hotový text „' + x.t[0] + '“ je zmazaný. Pôvodné texty môžete kedykoľvek obnoviť.', { undo: () => { const i = T.off.indexOf(x.t[0]); if (i >= 0) T.off.splice(i, 1); } }); } this.$nextTick(() => { const e = document.querySelector('.tplbar .chip, .tpl-new'); e && e.focus(); }); },
      tplRestore() { const b = S.msgTpl.off.splice(0); A.toast('Pôvodné hotové texty sú obnovené.', { undo: () => S.msgTpl.off.push(...b) }); },
      clearText() { this.m.text = ''; this.m.prioNote = ''; this.$nextTick(() => { const e = document.getElementById('m-t'); e && e.focus(); }); },
      play() { A.voice(this.m.text); A.toast('Ukážka čítania: „' + this.m.text.trim() + '“', { kind: 'info' }); },
      /* Mimoriadne navrhne Celú obrazovku; po odchode z Mimoriadnych sa vráti predošlá poloha, ak ju používateľ medzitým nezmenil */
      prio(k) { const m = this.m; const was = m.prio; m.prio = k; if (k === 'alert' && was !== 'alert' && m.pos !== 'full') { m.posPrev = m.pos; m.pos = 'full'; m.posNote = 'Poloha „Celá obrazovka“ je navrhnutá prioritou „Mimoriadne“. Môžete ju zmeniť.'; } else if (k !== 'alert' && m.posNote) { if (m.posPrev && m.pos === 'full') m.pos = m.posPrev; m.posNote = ''; m.posPrev = ''; } },
      setPos(k) { this.m.pos = k; this.m.posNote = ''; this.m.posPrev = ''; },
      addPlace(id) { if (!this.m.places.includes(id)) this.m.places.push(id); },
      rm(id) { this.m.places = this.m.places.filter((x) => x !== id); },
      /* 14f2 (B F4): neaktívne Poslať ohlási dôvod a presunie fokus na prvé chýbajúce pole (Komu, text, platnosť) */
      tryGo(e) { const m = this.m; if (!this.ok) m.touched = true; A.act(e, this.ok, this.why, () => this.askSend(), !this.okKomu ? (m.target === 'places' ? ['.komu-add input', '.msg-form .btn-pick'] : ['#m-pl', '#m-g', '#m-d']) : !this.okText ? ['#m-t'] : ['.dtp-in', '#m-f']); },
      askSend() { const n = this.ids.length; if (n <= 100) { this.send(); return; } S.cfm = { title: 'Poslať správu na ' + A.n(n, 'miesto') + '?', text: (this.m.prio === 'alert' ? (this.m.pos === 'full' ? 'Mimoriadna správa prekryje celú obrazovku na ' : 'Mimoriadna správa prekryje obsah v ' + (this.m.pos === 'top' ? 'hornom' : 'dolnom') + ' páse na ') + A.loc(n) + '. ' : 'Správa sa zobrazí na ' + A.loc(n) + ' (' + POS[this.m.pos][0].toLowerCase() + '). ') + 'Správu môžete kedykoľvek ukončiť v histórii správ.', ok: 'Poslať na ' + A.n(n, 'miesto'), cancel: 'Späť', run: () => this.send() }; },
      async send() {
        const m = this.m; m.err = false; m.busy = true; await new Promise((r) => setTimeout(r, 700));
        if (!A.save()) { m.busy = false; m.err = true; return; }
        if (m.prio !== 'alert') S.ctx.lastMsg = { prio: m.prio, dur: m.dur === 'plan' ? '1h' : m.dur, pos: m.pos }; const w = this.win; const msg = { id: S.messages.length + 1, text: m.text.trim(), prio: m.prio, pos: m.pos, to: this.to, from: w.from, until: w.to || w.from + 3650 * 864e5, open: !w.to, by: A.meName(), read: this.spkN > 0 && m.read !== false, ended: false, tgt: { target: m.target, places: this.ids.slice(), pl: m.pl, group: m.group, device: m.device, dp: m.dp } }; S.messages.unshift(msg); const old = m.editOf ? S.messages.find((x) => x.id === m.editOf) : null; const oldEnd = old ? { ended: old.ended, until: old.until } : null; if (old) { old.ended = true; old.replacedBy = msg.id; msg.replaces = old.id; }
        m.busy = false; m.done = { msg, n: this.ids.length, replaced: !!old }; A.toast(old ? 'Upravená správa sa poslala a nahradila pôvodnú (' + A.n(this.ids.length, 'miesto') + ').' : 'Správa sa poslala (' + A.n(this.ids.length, 'miesto') + ').', { undo: () => { msg.ended = true; msg.cancelled = true; if (old) { old.ended = oldEnd.ended; delete old.replacedBy; A.toast('Upravená správa sa ukončila, pôvodná platí znova.'); } else A.toast('Správa sa ukončila.'); }, label: old ? 'Vrátiť pôvodnú' : 'Ukončiť' });
      },
      again() { S.msgw = null; A.msgStart(); },
      close() { if (this.drawer) A.msgClose(); else A.wizCancel('sprava'); },
      toPage() { S.msgDr = false; A.go('sprava'); },
      history() { if (this.drawer) A.msgClose(); A.go('spravy'); }
    },
    template: `
<div class="wz wz1 msgf" :class="{dr:drawer}" v-if="m">
  <template v-if="!m.done">
  <section class="wz-body">
    <banner v-if="m.err" kind="err" @retry="send">Správu sa nepodarilo poslať, spojenie vypadlo. Text a adresáti ostali zachované.</banner>
    <p class="note edit-note" v-if="m.editOf"><ic n="edit" :s="18"></ic><span><b>Upravujete poslanú správu.</b> Po poslaní nová správa nahradí pôvodnú a jej platnosť sa ukončí. Ak úpravu zrušíte, pôvodná správa ostane bez zmeny.<template v-if="!m.places.length&&m.target==='places'"> Pôvodní adresáti: {{ m.editTo }}. Vyberte ich znova.</template></span></p>
    <div class="msg-cols">
      <div class="msg-form">
        <section class="fsec" aria-labelledby="mf-h-komu">
          <h2 class="fs-t" id="mf-h-komu">Komu</h2>
          <template v-if="!drawer">
            <div class="chips mode-chips" role="radiogroup" aria-label="Adresáti"><button v-for="t in Object.values(MODES)" :key="t[0]" class="chip" role="radio" :aria-checked="m.target===t[0]" :class="{on:m.target===t[0]}" @click="m.target=t[0]" :title="t[3]"><ic :n="t[2]" :s="16"></ic>{{ t[1] }}</button></div>
            <p class="fs-d" v-if="m.target!=='places'">{{ MODES[m.target][3] }}</p>
          </template>
          <div v-if="m.target==='places'">
            <div class="sel-strip" aria-live="polite" v-if="m.places.length||drawer"><b>Vybrané: {{ A.num(m.places.length) }}</b>
              <ul class="chips-sel" v-if="m.places.length"><li v-for="p in chips" :key="p.id"><span class="ell" :title="p.name">{{ p.name }}</span><button aria-label="Odstrániť miesto" :title="'Odstrániť '+p.name" @click="rm(p.id)"><ic n="x" :s="14"></ic></button></li><li v-if="!expand && m.places.length>4"><button class="linkbtn" @click="expand=true">a ďalších {{ m.places.length-4 }}</button></li><li v-if="expand && m.places.length>4"><button class="linkbtn" @click="expand=false">Zbaliť</button></li></ul>
              <span class="muted" v-else>Zatiaľ nie je vybrané žiadne miesto.</span>
              <div class="grow"></div><button class="btn btn-sm btn-ghost" v-if="m.places.length" @click="m.places=[]">Zrušiť výber</button></div>
            <div class="komu-add" v-if="!drawer"><place-add :exclude="m.places" @add="addPlace"></place-add><button class="btn btn-white btn-pick" aria-haspopup="dialog" @click="pick=true"><ic n="pin" :s="18"></ic>Vybrať miesta</button></div>
            <p class="sm" v-else><button class="linkbtn" @click="toPage">Zmeniť adresátov (celá stránka)</button></p>
            <p class="err mt" id="m-pl-err" v-if="m.touched&&!m.places.length"><ic n="alert" :s="14"></ic>Vyberte aspoň jedno miesto.</p>
          </div>
          <div class="narrowbox" v-if="m.target==='pl'"><field label="Playlist" id="m-pl" req :err="m.pl&&!ids.length?'Tento playlist teraz nikde nebeží.':m.touched&&!m.pl?'Vyberte playlist.':''"><select id="m-pl" class="inp sel req" v-model.number="m.pl"><option :value="0">Vyberte playlist</option><option v-for="p in pls" :key="p.id" :value="p.id">{{ p.name }}</option></select></field><p class="muted" v-if="m.pl&&ids.length">Správa sa zobrazí na <b>{{ A.loc(ids.length) }}</b>.</p></div>
          <div class="narrowbox" v-if="m.target==='group'"><field label="Skupina miest" id="m-g" req :err="m.touched&&!m.group?'Vyberte skupinu miest.':''"><select id="m-g" class="inp sel req" v-model.number="m.group"><option :value="0">Vyberte skupinu</option><option v-for="g in A.myGroups()" :key="g.id" :value="g.id">{{ g.name }} ({{ A.num(g.places.length) }})</option></select></field></div>
          <div class="narrowbox p1-box" v-if="m.target==='device'"><field label="Miesto" id="m-d" req :err="devErr"><place-one id="m-d" v-model="m.device" v-model:plat="m.dp" :invalid="!!devErr"></place-one></field></div>
        </section>
        <section class="fsec" aria-labelledby="mf-h-text">
          <h2 class="fs-t" id="mf-h-text">Text</h2>
          <div class="chips tplbar"><span class="muted sm">Hotové texty:</span><span class="tpl" :class="{own:x.own}" v-for="x in tplShown" :key="x.t[3]||x.t[0]"><button type="button" class="chip" :title="(x.own?'Vlastný hotový text: ':'')+x.t[1]" @click="tpl(x.t)"><ic v-if="x.own" n="edit" :s="14"></ic>{{ x.t[0] }}<span class="sr" v-if="x.own"> (vlastný text)</span></button><button type="button" class="tpl-x" v-if="canTpl" :aria-label="'Zmazať hotový text '+x.t[0]" :title="'Zmazať hotový text '+x.t[0]" @click="tplDel(x)"><ic n="x" :s="14"></ic></button></span>
            <button type="button" class="linkbtn tpl-more" v-if="tpls.length>5" :aria-expanded="String(tplAll)" @click="tplAll=!tplAll">{{ tplAll ? 'Menej' : 'Viac (' + (tpls.length-5) + ')' }}</button>
            <button type="button" class="btn btn-sm btn-white tpl-new" v-if="canTpl&&!tf" @click="tplNew"><ic n="plus" :s="16"></ic>Nový hotový text</button>
            <button type="button" class="linkbtn tpl-res" v-if="canTpl&&S.msgTpl.off.length" @click="tplRestore">Obnoviť pôvodné texty</button></div>
          <form class="tpl-form" v-if="tf" @submit.prevent="tplSave" novalidate aria-label="Nový hotový text"><div class="grid2"><field label="Názov" id="tp-n" opt hint="Najviac 30 znakov. Bez názvu sa použije začiatok textu."><input id="tp-n" class="inp" v-model="tf.name" maxlength="30"></field><field label="Priorita" id="tp-p"><select id="tp-p" class="inp sel" v-model="tf.prio"><option v-for="(p,k) in PRI" :key="k" :value="k">{{ p[0] }}</option></select></field></div>
            <field label="Hotový text" id="tp-t" req><textarea id="tp-t" class="inp area req" rows="2" v-model="tf.text" maxlength="160"></textarea></field><p class="count">{{ tf.text.length }} / 160</p>
            <div class="row g8"><button class="btn btn-green" type="submit" :disabled="!tf.text.trim()">Uložiť hotový text</button><button class="btn btn-white" type="button" @click="tf=null">Zrušiť</button></div></form>
          <field class="mt" label="Text správy" id="m-t" req :err="textErr"><textarea id="m-t" class="inp area req" rows="2" v-model="m.text" maxlength="200" @blur="m.touched=true" placeholder="Napríklad: Linka 5 mešká približne 10 minút."></textarea></field>
          <div class="m-trow"><button type="button" class="linkbtn m-clear" v-if="m.text" @mousedown.prevent @click="clearText">Zmazať text</button><p class="count" :class="{over:m.text.length>160}">{{ m.text.length }} / 160</p></div>
          <div class="m-read" v-if="ids.length"><template v-if="spkN"><label class="check"><input type="checkbox" id="m-read" v-model="m.read"><i></i><span><b>Zariadenia s reproduktorom správu aj prečítajú</b> <small class="muted">(reproduktor: {{ A.num(spkN) }} z {{ A.n(ids.length, 'miesto') }})</small></span></label><button type="button" class="btn btn-sm btn-white m-play" v-if="m.read" :disabled="!m.text.trim()" @click="play"><ic n="play" :s="16"></ic>Prehrať ukážku</button></template>
            <p class="muted sm m-read-no" v-else><ic n="info" :s="16"></ic>Zariadenia na vybraných miestach nemajú reproduktor, správa sa len zobrazí.</p></div>
        </section>
        <section class="fsec" aria-labelledby="mf-h-prio">
          <div class="fs-h"><h2 class="fs-t" id="mf-h-prio">Priorita</h2><p class="fs-d prio-desc">{{ PRI[m.prio][2] }}</p></div>
          <div class="when-cards three" role="radiogroup" aria-label="Priorita"><button v-for="(p,k) in PRI" :key="k" class="wcard" :class="['p-'+k,{on:m.prio===k}]" role="radio" :aria-checked="m.prio===k" @click="setPrio(k)"><ic :n="p[1]" :s="24"></ic><b>{{ p[0] }}</b></button></div>
          <p class="note ok prio-note" v-if="m.prioNote" role="status"><ic n="info" :s="18"></ic><span>{{ m.prioNote }}</span></p>
        </section>
        <section class="fsec" aria-labelledby="mf-h-plat">
          <div class="fs-h"><h2 class="fs-t" id="mf-h-plat">Platnosť</h2><p class="fs-d" v-if="m.dur!=='plan'">Zobrazí sa <b>hneď</b> a skončí {{ win.to ? A.fmt(win.to) : 'až keď ju ukončíte' }}.</p></div>
          <div class="chips"><button v-for="d in DUR" :key="d[0]" class="chip lg" :class="{on:m.dur===d[0]}" :aria-pressed="m.dur===d[0]" @click="m.dur=d[0]">{{ d[1] }}</button></div>
          <div class="grid2 mt" v-if="m.dur==='plan'"><field label="Od" id="m-f" req :err="win.fe" hint="DD.MM.RRRR HH:mm"><dt-pick id="m-f" req v-model="m.from" placeholder="24.12.2026 08:00" label="Od"></dt-pick></field><field label="Do" id="m-to" req :err="win.te" hint="DD.MM.RRRR HH:mm"><dt-pick id="m-to" req v-model="m.to" def-time="23:59" placeholder="24.12.2026 18:00" label="Do"></dt-pick></field></div>
        </section>
      </div>
      <aside class="msg-prev" aria-label="Náhľad správy">
        <section class="fsec pos-sec" aria-labelledby="mf-h-pos">
          <div class="fs-h"><h2 class="fs-t" id="mf-h-pos">Kde na obrazovke</h2><p class="fs-d pos-desc">{{ POS[m.pos][2] }}</p></div>
          <div class="when-cards three" role="radiogroup" aria-label="Kde na obrazovke"><button v-for="(p,k) in POS" :key="k" class="wcard" :class="['pos-'+k,{on:m.pos===k}]" role="radio" :aria-checked="m.pos===k" @click="setPos(k)"><ic :n="p[1]" :s="20"></ic><b>{{ p[0] }}</b></button></div>
          <p class="note ok pos-note" v-if="m.posNote" role="status"><ic n="info" :s="18"></ic><span>{{ m.posNote }}</span></p>
        </section>
        <div class="rev-prev card pad"><h3 class="h3">Náhľad na displeji</h3><div class="rev-disp msgp" role="img" aria-label="Náhľad správy na displeji"><div class="dwrap" aria-hidden="true"><disp :slide="demo" :size="demo.size"></disp><div class="msg-ov" :class="['p-'+m.prio,'pos-'+m.pos]" v-if="m.text.trim()"><ic :n="PRI[m.prio][1]" :s="18"></ic><span>{{ m.text }}</span></div></div></div>
          <p class="muted sm" v-if="!m.text.trim()">Text správy sa ukáže tu, ako ho uvidia cestujúci.</p>
          <dl class="dl"><dt>Komu</dt><dd><b>{{ to }}</b></dd><dt>Priorita</dt><dd><st :k="m.prio"></st></dd><dt>Poloha</dt><dd><b>{{ POS[m.pos][0] }}</b></dd><template v-if="spkN&&m.read"><dt>Hlasom</dt><dd><b>aj prečítané</b></dd></template><dt>Platí</dt><dd><b>{{ A.fmt(win.from) }} – {{ win.to?A.fmt(win.to):'kým ju neukončíte' }}</b></dd></dl>
          <p class="note ok" v-if="m.editOf"><ic n="check" :s="18"></ic><span>Pôvodná správa sa po poslaní ukončí a nahradí ju táto.</span></p>
          <p class="note err ext-warn" v-if="m.prio==='alert'" role="alert"><ic n="alert" :s="18"></ic><span v-if="m.pos==='full'"><b>Prekryje celú obrazovku na {{ A.loc(ids.length) }}.</b> Cestujúci uvidia len túto správu, kým ju neukončíte alebo nevyprší.</span><span v-else><b>Prekryje obsah v {{ m.pos==='top'?'hornom':'dolnom' }} páse na {{ A.loc(ids.length) }}.</b> Zvyšok obrazovky ostane viditeľný, kým správu neukončíte alebo nevyprší.</span></p>
        </div>
      </aside>
    </div>
  </section>
  <footer class="wz-foot dep-foot">
    <button v-if="!drawer" class="btn btn-white wz-cancel" :disabled="m.busy" title="Zavrieť (Esc)" @click="close">Zavrieť</button>
    <div class="wz-sum"><span v-if="ids.length" class="ell" :title="to"><ic n="pin" :s="16"></ic>{{ to }}</span></div>
    <span class="why" v-if="why" id="mf-why" role="status">{{ why }}</span>
    <button class="btn btn-green btn-lg btn-pub" :disabled="m.busy" :aria-disabled="!ok?'true':null" :aria-describedby="why?'mf-why':null" @click="tryGo($event)"><span class="spin" v-if="m.busy"></span><ic v-else n="send" :s="20"></ic>{{ m.busy?'Posielam…':sendLabel }}</button>
  </footer>
  <drawer v-if="pick" title="Vybrať miesta" sub="Hľadanie, filtre, skupiny a mapa" wide @close="pick=false"><place-picker v-model="m.places"></place-picker><template #foot><span class="why">Vybrané: {{ A.num(m.places.length) }}</span><div class="grow"></div><button class="btn btn-green" data-autofocus @click="pick=false">Hotovo</button></template></drawer>
  </template>
  <section class="wz-done" v-else><span class="done-ic"><ic n="check" :s="40"></ic></span><h2>{{ m.done.replaced?'Upravená správa je poslaná':'Správa je poslaná' }}</h2><p class="lead">Zobrazí sa na <b>{{ A.loc(m.done.n) }}</b>.<template v-if="m.done.msg.read"> Zariadenia s reproduktorom ju aj prečítajú.</template><template v-if="m.done.replaced"> Pôvodná správa je ukončená a nahradená touto.</template></p><div class="row g8 wrap center"><button class="btn btn-green btn-lg" @click="history">Pozrieť históriu správ</button><button class="btn btn-white btn-lg" v-if="!drawer" @click="again"><ic n="plus" :s="20"></ic>Poslať ďalšiu</button><button class="btn btn-white btn-lg" v-else @click="close">Zavrieť</button></div></section>
</div>`
  };

  VIEWS['v-msgwiz'] = {
    created() { if (!S.msgw) A.msgStart(); },
    template: '<msg-form v-if="S.msgw"></msg-form>'
  };

  C.MsgDrawer = {
    computed: { sub() { const m = S.msgw; return m && m.places.length === 1 ? D.PBY[m.places[0]].name : m ? A.n(m.places.length, 'miesto') : ''; } },
    template: '<drawer title="Rýchla správa" :sub="sub" flush @close="A.msgClose()"><msg-form drawer></msg-form></drawer>'
  };


  VIEWS['v-messages'] = {
    data() { return { f: 'all', q: '', page: 1, per: 10, load: false }; },
    computed: {
      st() { S.tick; const now = Date.now(); return (m) => (m.cancelled ? 'cancelled' : m.ended || m.until < now ? 'ended' : m.from > now ? 'planned' : 'active'); }, /* 14Q3 (č. 361): ručne ukončená správa = zrušená (m.ended ostáva pravda), vypršaná alebo nahradená = skončená */
      /* 14Q7: obmedzený účet vidí správy, ktoré poslal alebo ktoré idú na jeho miesta */
      mine() { S.v; if (!A.scoped()) return S.messages; const ok = (m) => { if (m.by === S.me.name) return true; const t = A.msgTgt(m); if (!t) return false; if (t.target === 'places') return t.places.some((id) => A.placeOk(id)); if (t.target === 'group') return A.myGroups().some((g) => g.id === t.group); if (t.target === 'pl') return A.plAssigns(t.pl).length > 0; return false; }; return S.messages.filter(ok); },
      canMsg() { return A.can('msg'); },
      all() { return this.mine.map((m) => ({ m, s: this.st(m) })); },
      counts() { const c = { all: this.all.length, active: 0, planned: 0, ended: 0, cancelled: 0 }; this.all.forEach((x) => c[x.s]++); return c; },
      rows() { let a = this.all.filter((x) => this.f === 'all' || x.s === this.f); if (this.q.trim()) { const nq = D.norm(this.q).trim(); a = a.filter((x) => D.norm(x.m.text + ' ' + x.m.to).includes(nq)); } return a; },
      pg() { return this.rows.slice((this.page - 1) * this.per, this.page * this.per); }
    },
    watch: { f() { this.page = 1; this.flash(); }, q() { this.page = 1; } },
    methods: { flash() { this.load = true; setTimeout(() => (this.load = false), 260); }, end(m) { m.ended = true; m.cancelled = true; A.toast('Správa sa ukončila.', { undo: () => { m.ended = false; m.cancelled = false; } }); }, focusMsg(id) { this.f = 'all'; this.q = ''; const i = this.rows.findIndex((x) => x.m.id === id); if (i >= 0) this.page = Math.floor(i / this.per) + 1; this.$nextTick(() => { const t = [...document.querySelectorAll('.msgtab tbody tr')].find((r) => r.dataset.mid == id); if (t) { t.classList.add('flash'); t.scrollIntoView({ block: 'center' }); setTimeout(() => t.classList.remove('flash'), 1800); } }); }, dup(m) { A.msgStart({ text: m.text }); const w = S.msgw; w.prio = m.prio; w.pos = A.msgPos(m); w.read = m.read !== false; const t = A.msgTgt(m); if (t) Object.assign(w, { target: t.target, places: (t.places || []).slice(), pl: t.pl || 0, group: t.group || 0, device: t.device || '', dp: t.dp || 0 }); } },
    template: `
<div class="page wide">
  <seg v-model="f" panel="tp-main" label="Filter správ" :items="[['all','Všetky',S.listErr?undefined:counts.all],['active','Beží',S.listErr?undefined:counts.active],['planned','Naplánované',S.listErr?undefined:counts.planned],['ended','Skončené',S.listErr?undefined:counts.ended],['cancelled','Zrušené',S.listErr?undefined:counts.cancelled]]"></seg>
  <div class="tp" role="tabpanel" id="tp-main" tabindex="-1">
  <div class="toolbar"><div class="search-in"><ic n="search" :s="16"></ic><input class="inp" type="search" v-model="q" placeholder="Hľadať v správach" aria-label="Hľadať v správach"></div><span class="why q7-why" id="msg-new-why" v-if="!canMsg" role="status">Posielať správy smie dispečer, editor, moderátor a administrátor.</span><button class="btn btn-green btn-lg" id="msg-new" :aria-disabled="canMsg?null:'true'" :aria-describedby="canMsg?null:'msg-new-why'" @click="canMsg&&A.msgStart()"><ic n="send" :s="18"></ic>Poslať správu</button></div>
  <error-state v-if="S.listErr" title="Správy sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Poslané správy sa nezmenili.</error-state>
  <loading-state v-else-if="load||S.listBusy" :n="6" kind="row"></loading-state>
  <empty-state v-else-if="!rows.length&&(q.trim()||f!=='all')" icon="msg" title="Žiadne správy" :q="q.trim()" text="Pre tento filter nie je žiadna správa." @reset="f='all';q=''"></empty-state>
  <empty-state v-else-if="!rows.length" icon="msg" title="Žiadne správy" :text="canMsg?'Zatiaľ ste neposlali žiadnu správu.':'Na vaše miesta zatiaľ nešla žiadna správa.'" :action="canMsg?'Poslať správu':null" @action="A.msgStart()"></empty-state>
  <div class="table-wrap" v-else><table class="wt msgtab"><colgroup><col style="width:33%"><col style="width:14%"><col style="width:23%"><col style="width:30%"></colgroup><thead><tr><th>Správa</th><th>Priorita</th><th>Stav a platnosť</th><th><span class="sr">Akcie</span></th></tr></thead><tbody>
    <tr v-for="x in pg" :key="x.m.id" :data-mid="x.m.id"><td><span class="m-t" :title="x.m.text">{{ x.m.text }}</span><span class="m-s">Komu: {{ x.m.to }} · poslal {{ x.m.by }}</span></td><td><st :k="x.m.prio"></st><span class="m-pos">{{ A.msgPosName(x.m) }}</span><span class="m-rd" v-if="x.m.read"><ic n="play" :s="12"></ic>aj prečítané</span></td><td><st :k="x.s==='cancelled'?'ended':x.s" :text="x.m.replacedBy?'nahradená':x.s==='cancelled'?'Zrušená':null"></st><span class="m-d" v-if="x.m.replacedBy">Nahradená <button class="linkbtn" @click="focusMsg(x.m.replacedBy)">novou správou</button></span><span class="m-d" v-else-if="x.m.replaces">Nahradila staršiu správu</span><span class="m-d"><span class="nw">{{ A.fmt(x.m.from) }}</span> – <span class="nw">{{ x.m.open?'bez konca':A.fmt(x.m.until) }}</span></span></td><td><div class="m-a ra"><button class="btn btn-sm btn-white" v-if="(x.s==='active')&&canMsg" @click="end(x.m)">Ukončiť</button><button class="btn btn-sm btn-ghost" v-if="(x.s!=='ended'&&x.s!=='cancelled')&&canMsg" @click="A.msgStart({edit:x.m})" title="Upraviť: otvorí správu vo formulári a po poslaní nahradí pôvodnú" aria-describedby="m-hd-edit"><ic n="edit" :s="16"></ic>Upraviť</button><button v-if="canMsg" class="btn btn-sm btn-ghost" @click="dup(x.m)" title="Znova: vytvorí novú správu s týmto textom, pôvodná ostane" aria-describedby="m-hd-again"><ic n="copy" :s="16"></ic>Znova</button></div></td></tr></tbody></table></div>
  <span class="sr" id="m-hd-edit">Upraviť nahradí pôvodnú správu upravenou verziou.</span><span class="sr" id="m-hd-again">Znova vytvorí novú správu s rovnakým textom, pôvodná ostane.</span>
  <pager v-if="!S.listErr" :total="rows.length" v-model:page="page" :per="per"></pager>
  </div>
</div>`
  };
})();

