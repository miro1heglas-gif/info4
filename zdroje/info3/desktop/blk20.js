
/* Globálna paleta (Ctrl+K, /) a AI asistent (návrhy na schválenie). */
(function () {
  const VIEWS = (window.VIEWS = window.VIEWS || {});
  /* 14P1 (rozh. 74): rýchle akcie v tomto poradí (prázdne pole), bez Domova; Domov a ostatné stránky sa nájdu písaním */
  const QUICK = [
    ['Rýchla správa', 'send', () => A.msgStart(), 'poslat spravu sprava oznam meskanie'],
    ['Nový playlist', 'layers', () => A.go('studio-new'), 'vytvorit pridat studio snimky miesta termin'],
    ['Zverejniť obsah – playlisty, snímky…', 'pin', () => A.wizStart(), 'zverejnit obsah na miestach playlist snimka sprievodca nasadit nahrat zobrazit priradit'],
    ['Teraz sa zobrazuje', 'eye', () => A.go('teraz'), 'tabula co bezi'],
    ['Nová snímka', 'image', () => A.go('snimka-new'), 'vytvorit pridat']
  ];
  const ACTS = [
    ['Domov', 'home', () => A.go('home'), 'uvod ulohy'],
    ['Obsah – playlisty', 'layers', () => { S.ctx.lib = { seg: 'playlisty' }; A.go('obsah'); }, 'kniznica'],
    ['Obsah – snímky', 'image', () => { S.ctx.lib = { seg: 'snimky' }; A.go('obsah'); }, 'kniznica'],
    ['Obsah – rozloženia', 'layout', () => { S.ctx.lib = { seg: 'vzory' }; A.go('obsah'); }, 'kniznica vzor vzory rozlozenie'],
    ['Obsah – galéria', 'image', () => { S.ctx.lib = { seg: 'galeria' }; A.go('obsah'); }, 'obrazky videa zvuky subory'],
    ['Miesta', 'pin', () => A.go('miesta'), 'mapa zastavky'],
    ['Skupiny miest', 'grid', () => A.go('skupiny'), 'skupina vyber'],
    ['Správy', 'msg', () => A.go('spravy'), 'historia sprav'],
    ['Zvuky – knižnica zvukov', 'speaker', () => A.go('zvuky'), 'zvuk palubne hlasenia gong nahravka hlas reproduktor'],
    ['Zvuky – Hlásenia', 'voice', () => A.go('zvuky-hlasenia'), 'zvuky palubne hlasenie udalost zastavka vozidlo'],
    ['Zvuky – Doplnkové hlásenia', 'list', () => A.go('zvuky-doplnkove'), 'zvuky oznam skupina vodic dispecing'],
    ['Zvuky – Infohlásenia', 'info', () => A.go('zvuky-info'), 'zvuky apex nevidiaci hw tlacidlo hlasovy majak'],
    ['Nastavenia – AI', 'spark', () => A.go('nastavenia-ai'), 'asistent'],
    ['Nastavenia – Zdroje dát', 'db', () => A.go('nastavenia-zdroje'), 'datove zdroje poskytovatelia'],
    ['Nastavenia – Cloudové úložisko', 'box', () => A.go('nastavenia-cloud'), 'uloziste automaticke ukladanie'],
    ['Nové zdieľanie', 'users', () => A.go('zdielanie-new'), 'zdielat partner organizacia osoba pristup zariadenia plocha'],
    ['Nastavenia – Zdieľanie a oprávnenia', 'users', () => A.go('nastavenia-zdielanie'), 'roly clenovia partneri schvalovanie opravnenia'],
    ['Nastavenia – Zvuk', 'speaker', () => A.go('nastavenia-zvuk'), 'hlasitost kanaly nocny utlm hlas jazyk rychlost reproduktor'],
    ['Nastavenia – Zariadenia', 'vehicle', () => A.go('nastavenia-zdielanie'.replace('zdielanie','zariadenia')), 'tabule ip'],
    ['Ako to funguje (pomoc a skratky)', 'help', () => A.openHow(), 'pomoc navod skratky klavesove pojmy slovnik'],
    ['Otvoriť asistenta', 'spark', () => { S.ai = true; }, 'ai navrh'],
    ['Test: zoznamy ukážu chybu načítania', 'alert', () => { S.listErr = true; A.toast('Prototyp: zoznamy ukážu chybu načítania so Skúsiť znova.', { kind: 'info' }); }, 'simulacia nacitanie zoznam vypadok test'],
    ['Test: nasledujúce uloženie zlyhá', 'alert', () => { S.failNext = true; A.toast('Prototyp: nasledujúce uloženie alebo zverejnenie zlyhá. Uvidíte chybové hlásenie so Skúsiť znova.', { kind: 'info' }); }, 'chyba vypadok test']
  ];
  /* 14Q7: akcia palety → adresa (alebo cap:kľúč), podľa ktorej sa pre účet ponúkne alebo neponúkne (A.hashOk / A.can) */
  const TO = { 'Rýchla správa': 'sprava', 'Nový playlist': 'studio-new', 'Zverejniť obsah – playlisty, snímky…': 'nasadit', 'Teraz sa zobrazuje': 'teraz', 'Nová snímka': 'snimka-new', 'Obsah – playlisty': 'obsah', 'Obsah – snímky': 'obsah-snimky', 'Obsah – rozloženia': 'obsah-vzory', 'Obsah – galéria': 'obsah-galeria', 'Miesta': 'miesta', 'Skupiny miest': 'skupiny', 'Správy': 'spravy',
    'Zvuky – knižnica zvukov': 'zvuky', 'Zvuky – Hlásenia': 'zvuky-hlasenia', 'Zvuky – Doplnkové hlásenia': 'zvuky-doplnkove', 'Zvuky – Infohlásenia': 'zvuky-info', 'Nastavenia – AI': 'nastavenia-ai', 'Nastavenia – Zdroje dát': 'nastavenia-zdroje', 'Nastavenia – Cloudové úložisko': 'nastavenia-cloud', 'Nové zdieľanie': 'zdielanie-new', 'Nastavenia – Zdieľanie a oprávnenia': 'nastavenia-zdielanie', 'Nastavenia – Zvuk': 'nastavenia-zvuk', 'Nastavenia – Zariadenia': 'nastavenia-zariadenia', 'Otvoriť asistenta': 'cap:plCreate' };
  const palOk = (a) => { const to = TO[a[0]]; return !to || (to.startsWith('cap:') ? A.can(to.slice(4)) && S.cfg.ai.on : A.hashOk(to)); };
  VIEWS['palette'] = {
    data() { return { q: '', i: 0 }; },
    computed: {
      groups() {
        const q = this.q.trim(); const g = [];
        const acts = QUICK.concat(ACTS).filter((a) => (S.demo || !/^Test:/.test(a[0])) && palOk(a)).map((a) => ({ t: a[0], ic: a[1], run: a[2], k: 'Akcia', _s: a[0] + ' ' + a[3] }));
        const A1 = q ? A.find(acts, q, 6, (x) => x._s) : acts.slice(0, QUICK.filter(palOk).length);
        if (A1.length) g.push([q ? 'Akcie a stránky' : 'Rýchle akcie', A1]);
        if (q) {
          const pl = A.find(S.places, q, 6).map((p) => ({ t: p.name, sub: 'SNR ' + p.snr + ' · ' + A.TYPELABEL[p.type], ic: 'pin', run: () => A.go('miesta-' + p.id) })); if (pl.length) g.push(['Miesta', pl]);
          const pp = A.find(S.playlists.filter((x) => !x.del && A.hashOk('studio-' + x.id)), q, 5).map((p) => ({ t: p.name, sub: A.szTxt(p) + ' · ' + A.n(A.plN(p), 'snímka'), ic: 'layers', run: () => A.go('playlist-' + p.id) })); if (pp.length) g.push(['Playlisty', pp]);
          const ss = A.find(S.slides.filter((x) => !x.del && A.hashOk('snimka-' + x.id)), q, 5).map((p) => ({ t: p.name, sub: A.szTxt(p) + ' · ' + S.patterns[p.patternId - 1].name, ic: 'image', run: () => A.go('snimka-' + p.id) })); if (ss.length) g.push(['Snímky', ss]);
          const pt = A.find(S.patterns.filter((x) => !x.del && A.hashOk('vzor-' + x.id)), q, 3).map((p) => ({ t: p.name, sub: p.zones.length + ' zón', ic: 'layout', run: () => A.go('vzor-' + p.id) })); if (pt.length) g.push(['Rozloženia', pt]);
        }
        let n = 0; g.forEach((x) => x[1].forEach((it) => (it.n = n++))); return g;
      },
      flat() { return this.groups.flatMap((x) => x[1]); }
    },
    watch: { q() { this.i = 0; } },
    mounted() { this._t = A.trap(this.$el.querySelector('.pal'), () => { S.palette = false; }); this.$refs.in.focus(); },
    unmounted() { this._t && this._t(); },
    methods: {
      key(e) { const n = this.flat.length; if (e.key === 'ArrowDown') { this.i = (this.i + 1) % Math.max(n, 1); e.preventDefault(); this.sc(); } else if (e.key === 'ArrowUp') { this.i = (this.i - 1 + n) % Math.max(n, 1); e.preventDefault(); this.sc(); } else if (e.key === 'Enter') { e.preventDefault(); this.run(this.flat[this.i]); } else if (e.key === 'Escape') { e.stopPropagation(); S.palette = false; } },
      sc() { this.$nextTick(() => { const el = this.$el.querySelector('.pal-i.on'); el && el.scrollIntoView({ block: 'nearest' }); }); },
      run(it) { if (!it) return; S.palette = false; it.run(); }
    },
    template: `
<div class="overlay top" @click.self="S.palette=false"><div class="pal" role="dialog" aria-modal="true" aria-label="Hľadanie a akcie" @keydown="key">
  <div class="pal-in"><ic n="search" :s="20"></ic><input ref="in" v-model="q" class="pal-input" type="text" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="pal-list" :aria-activedescendant="'pal-'+i" placeholder="Hľadať miesto alebo obsah…" aria-label="Hľadať miesto, playlist, snímku, rozloženie alebo akciu" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div>
  <div class="sr" id="pal-count" role="status" aria-live="polite">{{ flat.length ? 'Počet výsledkov: ' + flat.length : 'Nič sa nenašlo' }}</div>
  <div class="pal-or" role="separator" v-if="!q.trim()"><span>ALEBO</span></div>
  <div class="pal-l" id="pal-list" role="listbox"><div v-for="g in groups" :key="g[0]"><div class="pal-g">{{ g[0] }}</div><button v-for="it in g[1]" :key="g[0]+it.n" :id="'pal-'+it.n" role="option" :aria-selected="it.n===i" class="pal-i" :class="{on:it.n===i}" @mousemove="i=it.n" @click="run(it)"><ic :n="it.ic" :s="18"></ic><span class="pal-t"><b class="ell" :title="it.t">{{ it.t }}</b><small class="ell" v-if="it.sub">{{ it.sub }}</small></span><ic n="arr" :s="16" class="pal-go"></ic></button></div>
    <p class="muted pal-none" v-if="!flat.length">Nič sa nenašlo. Skúste kratší výraz. Diakritika nevadí.</p></div>
  <div class="pal-f"><span><kbd>↑</kbd><kbd>↓</kbd> vybrať</span><span><kbd>Enter</kbd> otvoriť</span><span><kbd>Esc</kbd> zavrieť</span></div>
</div></div>`
  };

  /* ---- AI asistent ---- */
  const guessTown = (nt) => (D.TOWNS.find((t) => nt.includes(D.norm(t.name))) || D.TOWNS[4]).name;
  const mkSlideData = (name, title, kinds) => { const d = A.blank('slide'); const p = D.patterns.find((x) => x.zones.length === 3 && x.hdr && !x.ftr) || D.patterns[2]; d.name = name; d.patternId = p.id; const sec = {}; let k = 0; p.zones.forEach((z) => { sec[z.id] = z.role === 'hl' ? { type: 'header', props: { title, day: true } } : (kinds[k++] || null); }); d.sections = sec; return d; };
  VIEWS['ai-panel'] = {
    data() { return { text: '', busy: false }; },
    computed: { msgs() { return S.aiMsgs; } },
    mounted() { this.$refs.in.focus(); this._k = (e) => { if (e.key === 'Escape' && !S.palette) S.ai = false; }; window.addEventListener('keydown', this._k); this.scroll(); },
    unmounted() { window.removeEventListener('keydown', this._k); const b = document.querySelector('.btn-ai'); if (b && (!document.activeElement || document.activeElement === document.body)) b.focus(); },
    methods: {
      scroll() { this.$nextTick(() => { const el = this.$refs.list; if (el) el.scrollTop = el.scrollHeight; }); },
      ask(t) {
        t = (t || this.text).trim(); if (!t || this.busy) return; this.text = ''; S.aiMsgs.push({ id: A.uid(), who: 'me', t }); this.busy = true; this.scroll();
        setTimeout(() => { S.aiMsgs.push(this.reply(t)); this.busy = false; this.scroll(); }, 700);
      },
      reply(t) {
        const n = D.norm(t); const id = A.uid();
        if (/vianoc|trh|advent/.test(n)) { const d1 = mkSlideData('Vianočné trhy – program', 'Vianočné trhy', [D.mkSection('image', { img: 'sc7' }), D.mkSection('calendar', {})]); const d2 = mkSlideData('Vianočné počasie', 'Počasie', [D.mkSection('weather', { place: 'Žilina', full: true })]); return { id, who: 'ai', t: 'Navrhujem playlist Vianočné trhy z dvoch snímok: program trhov a počasie. Playlist nebude nikde zverejnený, kým ho neschválite.', prop: { kind: 'playlist', slides: [d1, d2], name: 'Vianočné trhy 2026 – návrh' } }; }
        if (/pocasi/.test(n)) { const town = guessTown(n); const d = mkSlideData('Počasie ' + town, town, [D.mkSection('weather', { place: town, full: true })]); return { id, who: 'ai', t: 'Pripravil som snímku s počasím pre ' + town + '. Zobrazuje teplotu a predpoveď na tri dni.', prop: { kind: 'slide', d } }; }
        if (/odchod|zastavk/.test(n)) { const town = guessTown(n); const st = (D.byTown[town] || [])[0]; const d = mkSlideData('Odchody – ' + town, town, [D.mkSection('departures', { stop: st ? st.name : '', rows: 8 }), D.mkSection('map', { stop: st ? st.name : '' })]); return { id, who: 'ai', t: 'Navrhujem snímku s odchodmi a mapou okolia pre ' + town + '.', prop: { kind: 'slide', d } }; }
        if (/sprav|meska|odklon|vyluk|vypadok/.test(n)) { const txt = /odklon/.test(n) ? 'Linka 5 je dnes odklonená. Zastávka je dočasne presunutá.' : /vyluk|vypadok/.test(n) ? 'Pre technickú poruchu je premávka obmedzená. Sledujte pokyny personálu.' : 'Linka 5 mešká približne 10 minút. Ďakujeme za trpezlivosť.'; return { id, who: 'ai', t: 'Pripravil som text správy. Adresátov a platnosť vyberiete v sprievodcovi.', prop: { kind: 'msg', text: txt } }; }
        if (/bez obsah|bez priradenia|prazd|nepriraden|volne/.test(n)) { const ids = S.places.filter((p) => A.info(p.id).state === 'none' && p.type === 'stop').slice(0, 200).map((p) => p.id); return { id, who: 'ai', t: 'Našiel som ' + A.n(S.places.filter((p) => A.info(p.id).state === 'none').length, 'miesto') + ' bez vlastného priradenia. Navrhujem vybrať prvých 200 zastávok a pokračovať sprievodcom.', prop: { kind: 'places', ids } }; }
        return { id, who: 'ai', t: 'Tomu zatiaľ nerozumiem. Skúste napríklad: „Pripraviť snímku s počasím pre Martin“, „Vianočné trhy“, „Správa o meškaní linky 5“ alebo „Vybrať miesta bez priradenia“. Nič nezverejním bez vášho schválenia.' };
      },
      accept(m, edit) {
        const p = m.prop;
        if (p.kind === 'slide') { const s = A.createSlide(p.d); S.v++; if (edit) { S.ai = false; A.toast('Návrh je uložený v Obsahu ako snímka „' + s.name + '“. Otvára sa editor snímky.'); A.go('snimka-new'); } else A.toast('Návrh je uložený v Obsahu ako snímka „' + s.name + '“. Nič nie je zverejnené.'); }
        else if (p.kind === 'playlist') { const ids = p.slides.map((d) => A.createSlide(d).id); const pl = { id: S.playlists.length + 1, name: p.name, size: '31″', sizes: ['31″'], def: false, loop: true, slides: ids.map((s) => ({ slide: s, sec: 15 })), created: Date.now(), author: A.meName() }; S.playlists.push(pl); S.v++; if (edit) { S.ai = false; A.toast('Návrh je uložený v Obsahu ako playlist „' + pl.name + '“. Otvára sa editor playlistu.'); A.go('playlist-new'); } else A.toast('Návrh je uložený v Obsahu ako playlist „' + pl.name + '“. Nič nie je zverejnené.'); }
        else if (p.kind === 'msg') { S.ai = false; A.msgStart({ text: p.text }); }
        else { S.ai = false; A.wizStart({ places: p.ids }); }
        m.state = edit ? 'Otvorené na úpravu' : 'Uložené do Obsahu';
      },
      drop(m) { m.state = 'Zahodené'; },
      accLabel(k) { return { slide: 'Uložiť do Obsahu', playlist: 'Uložiť do Obsahu', msg: 'Prijať a pokračovať', places: 'Prijať a pokračovať' }[k]; }
    },
    template: `
<aside class="ai" role="complementary" aria-label="AI asistent">
  <header><ic n="spark" :s="20"></ic><h2>Asistent</h2><div class="grow"></div><button class="icon-btn" aria-label="Zavrieť asistenta" @click="S.ai=false"><ic n="x"></ic></button></header>
  <div class="ai-note"><ic n="info" :s="16"></ic>Odpovede a návrhy generuje AI. Skontrolujte ich. Asistent nikdy nič nezverejní sám, vždy čaká na vaše schválenie.</div>
  <div class="ai-list" ref="list" aria-live="polite">
    <div class="ai-hi" v-if="!msgs.length"><h3>Opíšte, čo chcete zobraziť</h3><p class="muted">Napíšte vlastnými slovami. Pripravím návrh, vy ho prijmete, upravíte alebo zahodíte.</p><div class="chips col-chips"><button v-for="s in ['Pripraviť snímku s počasím pre Martin','Vianočné trhy na miestach','Správa o meškaní linky 5','Vybrať miesta bez priradenia']" :key="s" class="chip" @click="ask(s)">{{ s }}</button></div></div>
    <div v-for="m in msgs" :key="m.id" class="ai-m" :class="m.who"><p>{{ m.t }}</p>
      <div class="ai-prop" v-if="m.prop"><span class="ai-tag">Návrh</span>
        <div class="ai-pv" v-if="m.prop.kind==='slide'"><div class="dwrap"><disp :slide="m.prop.d" size="31&quot;"></disp></div></div>
        <div class="ai-pv multi" v-else-if="m.prop.kind==='playlist'"><div class="dwrap" v-for="(d,i) in m.prop.slides" :key="i"><disp :slide="d" size="31&quot;"></disp></div></div>
        <blockquote v-else-if="m.prop.kind==='msg'">{{ m.prop.text }}</blockquote>
        <p v-else class="muted sm">{{ A.n(m.prop.ids.length,'miesto') }}</p>
        <div class="row g8 wrap" v-if="!m.state"><button class="btn btn-sm btn-green" @click="accept(m,false)">{{ accLabel(m.prop.kind) }}</button><button class="btn btn-sm btn-white" v-if="m.prop.kind==='slide'||m.prop.kind==='playlist'" @click="accept(m,true)">Upraviť</button><button class="btn btn-sm btn-ghost" @click="drop(m)">Zahodiť</button></div>
        <p class="sm muted" v-else><ic n="check" :s="14"></ic> {{ m.state }}</p></div></div>
    <div class="ai-m ai" v-if="busy"><p class="muted">Pripravujem návrh…</p></div>
  </div>
  <form class="ai-in" @submit.prevent="ask()"><label class="sr" for="ai-t">Opíšte, čo chcete zobraziť</label><textarea id="ai-t" ref="in" class="inp area" rows="2" v-model="text" placeholder="Opíšte, čo chcete zobraziť…" @keydown.enter.exact.prevent="ask()"></textarea><button class="btn btn-green" type="submit" :disabled="!text.trim()||busy" :aria-describedby="!text.trim()&&!busy?'ai-why':null" aria-label="Poslať"><ic n="send" :s="18"></ic></button></form><p class="why ai-why" id="ai-why" v-if="!text.trim()&&!busy" role="status">Napíšte požiadavku a potom ju pošlite.</p>
</aside>`
  };
})();

