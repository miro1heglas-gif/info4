
/* Základ pre integráciu originálnych editorov (modul ed/): prázdne záznamy, vytvorenie záznamu po uložení v editore, návrat do pôvodného toku. */
(function () {
  const hm = () => new Date().toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' });
  A.blank = (kind) => kind === 'slide' ? { id: 0, name: '', patternId: 0, size: '31″', ctrl: 'none', orient: 'v', hw: null, idleBack: true, addTo: [], sections: {}, tags: [], touch: false, template: false, sizes: ['31″'], updated: Date.now(), author: A.meName() }
    : kind === 'playlist' ? { id: 0, name: 'Nový playlist', size: '31″', sizes: ['31″'], def: false, loop: true, slides: [], created: Date.now(), author: A.meName() }
      : { id: 0, name: 'Nové rozloženie', zones: [{ id: 'z1', x: 0, y: 0, w: 100, h: 100, role: '' }], touch: false, template: false };
  A.createSlide = (data) => { const s = Object.assign(A.clone(data), { id: S.slides.length + 1, updated: Date.now() }); s.touch = !!D.patterns[s.patternId - 1].touch; A.szSet(s, A.szs(s)); S.slides.push(s); return S.slides[S.slides.length - 1]; };
  /* Originálne editory sú ukážkové dosky bez väzby na dáta B. Po „Uložiť“ v editore pribudne v Obsahu záznam, aby sa tok dokončil (vzor, snímka, playlist). */
  A.edRecord = (kind) => {
    const t = hm();
    if (kind === 'snimka') { const d = A.blank('slide'); const np = S.ctx.newSlidePat && S.patterns[S.ctx.newSlidePat - 1]; S.ctx.newSlidePat = 0; const p = np || D.patterns[2]; d.name = 'Nová snímka z editora ' + t; d.patternId = p.id; if (np) { d.size = np.size || d.size; d.orient = np.orient || d.orient; A.szSet(d, A.szs(np)); let first = true; d.sections = {}; p.zones.forEach((z) => { d.sections[z.id] = z.role === 'hl' ? { type: 'header', props: { title: 'Nová snímka', day: true } } : first && !z.role ? (first = false, D.mkSection('image', { img: 'sc7' })) : null; }); } else d.sections = { z1: { type: 'header', props: { title: 'Nová snímka', day: true } }, z2: D.mkSection('image', { img: 'sc7' }), z3: null }; const s = A.createSlide(d); S.v++; return { kind, id: s.id, name: s.name }; }
    if (kind === 'playlist' || kind === 'studio') { const sl = S.slides.filter((x) => !x.del && x.size === '31″').slice(0, 2); const pl = { id: S.playlists.length + 1, name: 'Nový playlist z editora ' + t, size: '31″', sizes: ['31″'], def: false, loop: true, slides: sl.map((x) => ({ slide: x.id, sec: 15 })), created: Date.now(), author: A.meName() }; S.playlists.push(pl); S.v++; return { kind, id: pl.id, name: pl.name }; }
    if (kind === 'vzor') { const src = D.patterns[2]; const pt = Object.assign(A.clone(src), { id: S.patterns.length + 1, name: 'Nové rozloženie z editora ' + t, del: false }); S.patterns.push(pt); S.v++; return { kind, id: pt.id, name: pt.name }; }
    return null;
  };
})();

/* Spoločné pre editory playlistu, snímky a vzoru (rev. 13a): jedna tabuľka skratiek (tooltip nástroja aj modál „?“ čerpajú z nej), kontextová pomoc „?“,
 * tlačidlo Popisy a stav „Nenájdené“ pre neplatné id v hashi. */
(function () {
  const T = (icon, label, k, desc) => ({ icon, label, k, desc });
  const UR = { undo: T('undo', 'Krok späť', 'Ctrl+Z', ''), redo: T('redo', 'Krok vpred', 'Ctrl+Shift+Z', '') };
  A.EDK = {
    pl: { title: 'Editor playlistu', tools: {
      sn: T('image', 'Snímky', 'S', 'Snímky z knižnice. Kliknutím alebo potiahnutím do zoznamu ich pridáte do playlistu.'),
      play: T('play', 'Prehrať', 'P', 'Náhľad prehrávania playlistu podľa trvaní.'),
      disp: T('monitor', 'Typ a displej', 'D', 'Zmení dotykový/nedotykový playlist, veľkosť a orientáciu.'),
      blank: T('box', 'Pridať ' + D.RS.a, 'B', D.RS.N + ' je miesto v playliste, ktoré neskôr vyplní partner alebo kolega. Kým je prázdna, hrá predvolenú snímku alebo sa preskočí.'),
      dup: T('copy', 'Duplikovať', 'U', 'Skopíruje vybranú snímku (aj s jej podsnímkami).'),
      edit: T('edit', 'Upraviť snímku', 'E', 'Otvorí vybranú snímku v editore, rovnako ako klik na jej kartu.'), /* 14N1 (rozh. 56) */
      left: T('chl', 'Posunúť skôr', '[', 'Posunie vybranú snímku (aj s jej podsnímkami) o jedno miesto skôr.'),
      right: T('chr', 'Posunúť neskôr', ']', 'Posunie vybranú snímku (aj s jej podsnímkami) o jedno miesto neskôr.'),
      del: T('trash', 'Odstrániť z playlistu', 'Del', 'Odstráni vybranú snímku (aj s jej podsnímkami) z playlistu. Dá sa vrátiť.'), undo: UR.undo, redo: UR.redo },
      more: [['Šípky, Home, End', 'Pohyb medzi snímkami v zozname'], ['Enter, Medzerník', 'Otvoriť vybranú snímku v editore (' + D.RS.a + ' v jej nastaveniach)'], ['Backspace', 'Odstrániť vybranú snímku (ako Del)'], ['Ctrl+Y', 'Krok vpred'], ['Esc', 'Zavrieť panel alebo sa vrátiť na prehľad snímok (úpravy ostávajú v playliste)'], ['?', 'Zobraziť tieto skratky']] },
    sn: { title: 'Editor snímky', tools: {
      sek: T('list', 'Sekcie', 'S', 'Zoznam sekcií snímky. Kliknutím sekciu vyberiete.'),
      gal: T('image', 'Galéria', 'G', 'Obrázky a videá. Kliknutím alebo potiahnutím na sekciu ich vložíte.'),
      vz: T('layout', 'Vybrať rozloženie', 'E', 'Otvorí zoznam rozložení. Výberom zmeníte rozloženie snímky, obsah sekcií sa prenesie podľa poradia. Rozloženie upravíte tlačidlom Upraviť rozloženie pod plátnom.'),
      disp: T('monitor', 'Zmena displeja', 'D', 'Zmení ovládanie, veľkosť a orientáciu displeja.'),
      hw: T('zap', 'HW tlačidlá', 'H', 'Akcie fyzických tlačidiel pod displejom.'),
      hot: T('bolt', 'Dotyková plocha', 'K', 'Ťahaním na plátne nakreslíte plochu, ktorej sa návštevník dotkne: otvorí podsnímku alebo web, prečíta text či prehrá zvuk. Esc kreslenie zruší.'),
      type: T('edit', 'Zmeniť obsah', 'T', 'Vybraná sekcia dostane iný obsah, napríklad obrázok, odchody alebo počasie.'),
      clr: T('trash', 'Vyčistiť obsah sekcie', 'Del', 'Sekcia sa vráti do prázdneho stavu. Dá sa vrátiť.'), undo: UR.undo, redo: UR.redo },
      more: [['Enter, Medzerník', 'Vybrať sekciu na plátne'], ['+ / −', 'Priblížiť / oddialiť plátno'], ['Ctrl+0', 'Prispôsobiť plátno oknu'], ['Ctrl+Y', 'Krok vpred'], ['Esc', 'Zrušiť výber sekcie; v playliste späť na prehľad snímok'], ['Šípky na dotykovej ploche', 'Posun plochy o 1 % (so Shift o 5 %); Alt + šípky menia veľkosť, Delete plochu odstráni'], ['?', 'Zobraziť tieto skratky']] },
    vz: { title: 'Editor rozloženia', tools: {
      move: T('move', 'Presunúť sekciu', 'V', 'Sekciu potiahnite na inú sekciu – vymenia si miesto, obsah, nastavenia aj názov idú so sekciou. Esc ťah zruší. Klávesnicou: šípkou zvoľte cieľ a Enter.'),
      marquee: T('marquee', 'Výber obdĺžnikom', 'M', 'Ťahaním obdĺžnika vyberiete viac sekcií naraz (Shift pridáva).'),
      cut: T('cut', 'Výrezávač', 'C', 'Ťahaním po rozložení rozdelíte sekcie, ktoré rez pokrýva aspoň z polovice. Rez sa vyrovná na vodorovný alebo zvislý.'),
      rows: T('rows', 'Rozdeliť vodorovne', 'R', 'Vybranú sekciu rozdelí na dva riadky.'),
      cols: T('cols', 'Rozdeliť zvislo', 'S', 'Vybranú sekciu rozdelí na dva stĺpce.'),
      merge: T('merge', 'Zlúčiť sekcie', 'U', 'Spojí vybrané sekcie do jednej. Jedna vybraná sa spojí so susedom.'),
      del: T('trash', 'Odstrániť sekciu', 'Del', 'Uvoľnenú plochu zaberie susedná sekcia.'), undo: UR.undo, redo: UR.redo },
      more: [['Shift + klik', 'Pridať sekciu do výberu'], ['Šípky, Enter (Presunúť sekciu)', 'Šípkou zvolíte sekciu, s ktorou sa vybraná vymení, Enter ich vymení, Esc výber zruší'], ['Alt + šípky', 'Zmení veľkosť vybranej sekcie o 1 % (s Shift o 5 %); presné hodnoty sú v poliach Šírka a Výška'], ['Ctrl+A', 'Vybrať všetky sekcie'], ['+ / −', 'Priblížiť / oddialiť plátno'], ['Ctrl+0', 'Prispôsobiť plátno oknu'], ['Ctrl+Y', 'Krok vpred'], ['Esc', 'Zrušiť výber sekcií'], ['?', 'Zobraziť tieto skratky']] }
  };
  /* text pomoci: 4 až 6 viet podľa editora (emb = vložený do playlistu) */
  A.edHelp = (kind, emb) => ({
    pl: ['Prehľad ukazuje snímky v poradí, v akom sa prehrajú. Kliknutím na snímku (alebo Upraviť snímku, E) ju otvoríte v editore, pás snímok hore prepína medzi snímkami a Všetky snímky vráti prehľad. Krížik na karte snímku odstráni z playlistu, Krok späť ju vráti.', 'Trvanie, platnosť, prechod a zvuk nastavíte v bloku Nastavenia snímky v playliste v pravom paneli editora. Platia len v tomto playliste a snímku samotnú nemenia.', 'Obsah snímky upravíte v sekciách. Rozloženie (ako sa plocha delí na sekcie) zmeníte ikonou Vybrať rozloženie a upravíte tlačidlom Upraviť rozloženie pod plátnom.', 'Tlačidlo na pridanie má dve polovice: Nová snímka vytvorí snímku s rozložením 1×1 rovno v playliste, Zo zoznamu snímok pridá existujúcu.', 'Úpravy snímok a rozložení sa uložia spolu s playlistom: Uložiť ako koncept na displejoch nič nezmení, Uložiť a zverejniť otvorí výber miest. Zavrieť bez uloženia vráti aj snímky a rozloženia.', 'Plocha partnera: pri playliste so zvoleným zariadením, ktorý beží na miestach so zdieľanou časťou obrazovky, ukáže editor plochu partnera pruhom nad plátnom a zamknutým rámom na snímkach. Ak je plocha sekcia rozloženia, musí ju mať každá snímka: nová snímka dostane rozloženie zdieľania a snímke bez sekcie ho dá „Použiť rozloženie so sekciou partnera“ (Krok späť ju vráti); obsah sekcie počas platného zdieľania mení len partner. Pri vlastnej ploche pás alebo stĺpec vašu časť zmenší, rohová plocha musí ostať voľná – rozloženia, ktoré do nej zasahujú, sú zamknuté a Prispôsobiť snímky prestaví bez straty obsahu. Kým niektorá snímka pravidlo nespĺňa, playlist sa dá uložiť len ako koncept. Klik na pruh otvorí panel plochy, v ňom nastavíte, čo sa zobrazí, keď partner nič nemá (prázdna plocha alebo predvolený obsah).'],
    sn: ['Snímka sa skladá zo sekcií podľa rozloženia. Vyberte sekciu a v pravom paneli nastavte jej obsah.', 'Obrázky a videá vložíte z Galérie alebo nahraním súboru do sekcie.', 'Ikona Vybrať rozloženie zmení rozloženie snímky, tlačidlo Upraviť rozloženie pod plátnom ho upraví. Rozmery a okraje sekcie nájdete pod ikonou pravítka.', emb ? 'Zmeny snímky sa uložia spolu s playlistom tlačidlami v päte.' : 'Snímka sa uloží tlačidlom Uložiť v päte. Zavrieť bez uloženia zahodí zmeny.'],
    vz: ['Rozloženie určuje, na koľko sekcií sa plocha displeja delí. Nástroje vľavo sekcie presúvajú, delia, zlučujú a odstraňujú.', emb ? 'Uložiť rozloženie pod plátnom použije zmenu v snímke, Zrušiť vráti rozloženie pred úpravou.' : 'Zmena rozloženia sa prejaví vo všetkých snímkach, ktoré ho používajú.', emb ? 'Rozmery, okraje a zarovnanie sekcie nastavíte v pravom paneli pod ikonou pravítka.' : 'Okraje, rozmery a zarovnanie vybranej sekcie nastavíte v pravom paneli.', emb ? 'V playliste sa rozloženie uloží spolu s playlistom, v samostatnom editore snímky si pri uložení vyberiete, či vznikne nové rozloženie.' : 'Rozloženie sa uloží tlačidlom v päte (Vytvoriť rozloženie alebo Uložiť rozloženie).']
  })[kind];

  /* copy-on-write snapshot pre Vrátiť (A.cow nastavuje editor playlistu pri otvorení vloženého editora): záznam sa uloží pred prvou zmenou, nové záznamy (id > n) sa pri Vrátiť zmažú */
  A.cow = null;
  A.cowSl = (x) => { const c = A.cow; if (c && x && x.id <= c.n.sl && !(x.id in c.sl)) c.sl[x.id] = JSON.stringify(x); };
  A.cowPt = (x) => { const c = A.cow; if (c && x && x.id <= c.n.pt && !(x.id in c.pt)) c.pt[x.id] = JSON.stringify(x); };
  const EH = [];
  /* ikona „?“ v hornej lište editora: popover s krátkou pomocou + odkaz na modál všetkých skratiek; pri prvom otvorení editora nenápadný hint (len raz) */
  window.COMPS.EdHelp = { props: { kind: String, emb: Boolean }, data() { return { open: false, keys: false, hint: false, px: 0, py: 0 }; },
    computed: { text() { return A.edHelp(this.kind, this.emb); }, rows() { return A.EDK[this.kind]; }, ttl() { return this.rows.title; } },
    mounted() {
      EH.push(this); this._k = (e) => { if (EH[EH.length - 1] !== this) return; const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return; if (e.key === '?' && A.inEd(t) && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('.confirm-ov,.sim-ov') && !S.palette && !S.ai) { e.preventDefault(); this.toggle(); } };
      window.addEventListener('keydown', this._k);
      this._d = (e) => { if (this.open && !(e.target.closest && e.target.closest('#ed-help'))) this.open = false; if (this.hint) this.hint = false; }; window.addEventListener('pointerdown', this._d, true);
      let seen = false; try { seen = localStorage.getItem('idHelp_' + this.kind) === '1'; localStorage.setItem('idHelp_' + this.kind, '1'); } catch (e) { seen = false; }
      if (!seen) { this.hint = true; this._ht = setTimeout(() => { this.hint = false; }, 9000); }
    },
    unmounted() { const i = EH.indexOf(this); if (i >= 0) EH.splice(i, 1); window.removeEventListener('keydown', this._k); window.removeEventListener('pointerdown', this._d, true); clearTimeout(this._ht); },
    methods: {
      toggle() { this.hint = false; if (this.$refs.b) this.$refs.b.focus(); A.openHow(this.kind, this.emb); }, /* fokus na „?“, aby sa po zatvorení dialógu vrátil sem */
      close(ret) { this.open = false; if (ret) this.$nextTick(() => { this.$refs.b && this.$refs.b.focus(); }); },
      showKeys() { this.open = false; this.keys = true; },
      closeKeys() { this.keys = false; setTimeout(() => { this.$refs.b && this.$refs.b.focus(); }, 30); }
    },
    template: `<span class="edh-w"><span class="edh-hint" id="ed-help-hint" v-if="hint" role="status"><ic n="chr" :s="14"></ic>Pomoc a skratky</span><button type="button" class="icon-btn sq sm edh-b" :class="{pulse:hint}" id="ed-help" ref="b" aria-haspopup="dialog" aria-label="Pomoc k editoru" title="Pomoc k editoru (?)" @click="toggle"><ic n="help" :s="18"></ic></button>
</span>` };

  /* tlačidlo Popisy s viditeľným textom v dolnej časti ľavej lišty (rozbalí lištu o popisy ikon; voľba sa pamätá) */
  window.COMPS.EdTbl = { props: { on: Boolean },
    template: `<button type="button" class="btn btn-sm btn-white pwtog" :class="{on:on}" id="pw-tbl" :aria-pressed="String(on)" aria-label="Popisy ikon" :title="on?'Skryť popisy ikon':'Zobraziť popisy ikon'" @click="A.setTbl(!on)"><ic n="list" :s="16"></ic><span>Popisy</span></button>` };

  /* neplatné id v hashi (#studio-9999, #snimka-9999, #vzor-9999): stav Nenájdené s odkazom na Obsah */
  /* 14e (B F06): aj neznáma routa (#neexistuje) a argument tam, kde stránka žiadny nemá (#obsah-xyz, #teraz-abc, #zobrazit-abc, #home-x) ukáže Nenájdené namiesto ticho Domova */
  const NOARG = ['home', 'teraz', 'nasadit', 'obsah', 'sprava', 'spravy'], WITHARG = ['studio', 'playlist', 'snimka', 'vzor', 'miesta', 'skupiny', 'nastavenia', 'zdielanie'];
  A.nfKind = () => { const n = S.r.name, a = S.r.arg; if (!NOARG.includes(n) && !WITHARG.includes(n)) return 'route'; if (!a) return null; if (NOARG.includes(n)) return 'route'; if (a === 'new') return null; if (n === 'miesta') return /^\d+$/.test(a) && D.PBY[+a] ? null : 'miesto'; if (n === 'skupiny') return /^\d+$/.test(a) && S.groups.find((g) => g.id === +a && !g.del) ? null : 'skupina'; if (n === 'zdielanie') return S.share && S.share.g.find((g) => g.id === a) ? null : 'zdielanie'; if (n === 'nastavenia') return ['ai', 'zdroje', 'cloud', 'zdielanie', 'opravnenia', 'zariadenia'].includes(a) ? null : 'nastavenia'; const arr = n === 'studio' || n === 'playlist' ? S.playlists : n === 'snimka' ? S.slides : n === 'vzor' ? S.patterns : null; if (!arr) return null; const o = /^\d+$/.test(a) ? arr[+a - 1] : null; return o && !o.del ? null : n === 'snimka' ? 'snimka' : n === 'vzor' ? 'vzor' : 'playlist'; };
  (window.VIEWS = window.VIEWS || {})['v-nf'] = { props: ['arg'],
    computed: { what() { const k = A.nfKind(); return { playlist: ['Playlist', 'playlisty', 'obsah', 'Prejsť do Obsahu', 'bol', 'ý'], snimka: ['Snímka', 'snimky', 'obsah', 'Prejsť do Obsahu', 'bola', 'á'], vzor: ['Rozloženie', 'vzory', 'obsah', 'Prejsť do Obsahu', 'bolo', 'é'], miesto: ['Miesto', '', 'miesta', 'Prejsť na Miesta', 'bolo', 'é'], skupina: ['Skupina', '', 'skupiny', 'Prejsť na Skupiny', 'bola', 'á'], zdielanie: ['Zdieľanie', '', 'nastavenia-zdielanie', 'Prejsť na Zdieľanie', 'bolo', 'é'], nastavenia: ['Nastavenie', '', 'nastavenia-zdroje', 'Prejsť do Nastavení', 'bolo', 'é'], route: ['Stránka', '', 'home', 'Prejsť na Domov', 'bola', 'á'] }[k] || ['Záznam', 'playlisty', 'obsah', 'Prejsť do Obsahu', 'bol', 'ý']; }, route() { return A.nfKind() === 'route'; }, hash() { return '#' + S.r.name + (S.r.arg ? '-' + S.r.arg : ''); } },
    mounted() { this.$nextTick(() => { const b = document.getElementById('nf-go'); b && b.focus(); }); },
    methods: { go() { if (this.what[1]) S.ctx.lib = { seg: this.what[1] }; if (this.what[2] === 'nastavenia-zdielanie') S.ctx.perm = 'zdielania'; A.go(this.what[2]); } },
    template: `<section class="nf" aria-labelledby="nf-h"><span class="empty-ic"><ic n="search" :s="30"></ic></span><h2 id="nf-h" tabindex="-1">Nenájdené</h2><p v-if="route">Stránka „{{ hash }}“ neexistuje alebo bola presunutá.</p><p v-else-if="/^\\d+$/.test(arg)">{{ what[0] }} č. {{ arg }} neexistuje alebo {{ what[4] }} odstránen{{ what[5] }}.</p><p v-else>{{ what[0] }} „{{ arg }}“ neexistuje.</p><button type="button" class="btn btn-green btn-lg" id="nf-go" @click="go"><ic :n="route?'home':'layers'" :s="20"></ic>{{ what[3] }}</button></section>` };
})();

/* 14g3 (B F01, F02): a) jednoznakové skratky editorov len pri fokuse v editore (WCAG 2.1.4); b) roving tabindex a šípky pre každé [role=radiogroup] a [role=toolbar] v aplikácii
 * (delegácia + MutationObserver, takže funguje aj pre neskôr vykreslené prvky); skupina s vlastným ovládaním sa vynechá cez data-rove="own". */
(function () {
  A.inEd = (t) => !!(t && t.closest && t.closest('.pw-ed, .sn-win'));
  /* po zatvorení dialógu (A.trap vráti fokus cez setTimeout 0) preto až o chvíľu */
  A.edFocus = () => setTimeout(() => { const ed = document.querySelector('.pw-ed'); if (!ed || (document.activeElement && document.activeElement !== document.body && document.activeElement.id !== 'main' && document.activeElement.closest('.pw-ed'))) return; if (!ed.hasAttribute('tabindex')) ed.tabIndex = -1; ed.focus({ preventScroll: true }); }, 20);
  /* ťuknutie do plochy editora (nie do ovládača) presunie fokus na kontajner .pw-ed, aby tam skratky fungovali */
  document.addEventListener('pointerdown', (e) => { const t = e.target; const ed = t && t.closest && t.closest('.pw-ed'); if (!ed) return; const f = t.closest('input,textarea,select,button,a,[tabindex]'); if (f && f !== ed && ed.contains(f)) return; if (!ed.hasAttribute('tabindex')) ed.tabIndex = -1; ed.focus({ preventScroll: true }); }, true);

  const SEL = '[role=radiogroup],[role=toolbar]', last = new WeakMap();
  const isRadio = (g) => g.getAttribute('role') === 'radiogroup';
  const items = (g) => [...g.querySelectorAll(isRadio(g) ? '[role=radio]' : 'button,[role=button],a[href],[role=radio]')].filter((e) => !e.disabled && e.closest(SEL) === g && e.getClientRects().length);
  const norm = (g) => {
    if (g.dataset.rove === 'own') return; const it = items(g); if (!it.length) return;
    const on = isRadio(g) ? it.find((e) => e.getAttribute('aria-checked') === 'true') : it.includes(last.get(g)) ? last.get(g) : null; const cur = on || it[0];
    it.forEach((e) => { const v = e === cur ? '0' : '-1'; if (e.getAttribute('tabindex') !== v) e.setAttribute('tabindex', v); });
  };
  const all = () => document.querySelectorAll(SEL).forEach(norm);
  let pend = false; const sched = () => { if (pend) return; pend = true; Promise.resolve().then(() => { pend = false; all(); }); };
  const start = () => { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-checked', 'disabled', 'tabindex'] }); all(); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  document.addEventListener('focusin', (e) => { const t = e.target; const g = t.closest && t.closest(SEL); if (!g || g.dataset.rove === 'own' || t.closest(SEL) !== g) return; if (!isRadio(g)) { last.set(g, t); norm(g); } }, true);
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return; const t = e.target; const g = t.closest && t.closest(SEL); if (!g || g.dataset.rove === 'own') return;
    const it = items(g); const i = it.indexOf(t); if (i < 0) return; const fw = ['ArrowRight', 'ArrowDown']; const bw = ['ArrowLeft', 'ArrowUp'];
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? it.length - 1 : fw.includes(e.key) ? (i + 1) % it.length : bw.includes(e.key) ? (i - 1 + it.length) % it.length : -1; if (j < 0) return;
    e.preventDefault(); const n = it[j]; if (isRadio(g)) { n.focus(); if (n.getAttribute('aria-checked') !== 'true') n.click(); } else { last.set(g, n); norm(g); n.focus(); }
  });
})();

/* 14g3 (B F03): po zlyhaní uloženia ostane fokus na tlačidle Uložiť (nie BODY); po úspechu ho na #main presunie app.js po zmene routy */
(function () {
  A.focusSave = () => { const a = document.activeElement; if (a && a !== document.body) return; const b = document.querySelector('#sn-save, #vz-save, #pw-save, .wz-foot .btn-green:last-child'); b && b.focus(); };
})();

/* ==== 14P2 (rozh. 75, 78): schopnosti zariadenia a orientácia – jedno miesto pravdy pre panely editorov playlistu, snímky a rozloženia ====
 * x = playlist, snímka alebo stav editora { dev, devDisp, size, sizes, orient, span, touch }; touch = dotykové nastavenia sú k dispozícii. Zariadenie = x.dev (uloží sa pri tvorbe podľa zariadenia)
 * alebo zariadenie spojeného plátna. Bez zariadenia platí všetko ako doteraz, obmedzí len zvolený displej (13″ = e-papier).
 * Orientácia je voľná len pri displeji s voľnou orientáciou (D.ORIG), bez spojeného plátna a bez zariadenia, ktoré ju určuje. */
(function () {
  A.devCaps = (x, pl) => { /* pl = x je playlist: jeho typ (dotykový/nedotykový) platí aj bez zariadenia */
    x = x || {}; const P = window.PWDEV; const sp = A.spanOf(x); const id = x.dev || (sp && sp.dev) || ''; /* spojené plátno platí len pri jeho veľkosti a orientácii */
    const c = id && P ? P.byId(id) : null; const cfg = c ? P.cfg(c, sp ? sp.d[0] : x.devDisp || 0) : null;
    const szl = (D.SIZES[c ? cfg.size : x.size] || {}).led || null; /* 14Q4: LED = veľkosť s rastrom; pri zariadení s viacerými displejmi druh určuje displej (cfg.kind) */
    const disp = cfg && cfg.kind ? cfg.kind : (c ? c.disp === 'epaper' || cfg.size === '13″' : A.szs(x).includes('13″')) ? 'epaper' : c ? c.disp : szl ? 'led' : '';
    const isLed = disp === 'led', veh0 = c ? !!c.veh : null;
    /* only = typy obsahu, ktoré displej zobrazí (null = bez obmedzenia): displej s vlastným zoznamom, inak LED zastávková / vozidlová (príručka 2.7, 2.10.1) */
    const only = cfg && cfg.only ? cfg.only : isLed ? (veh0 ? ['ledroute', 'ledtext', 'time', 'image', 'video'] : ['departures', 'ledtext', 'time', 'image', 'video']) : null;
    const dm = A.dimX(x); const ow = (o) => (o === 'h' ? 'na šírku' : 'na výšku');
    const why = sp ? 'Spojené plátno cez displeje zariadenia „' + (c ? c.name : '') + '“ má pevnú orientáciu (' + ow(dm.w > dm.h ? 'h' : 'v') + ').'
      : !D.ORIG.includes(x.size) ? 'Displej ' + (x.size || '') + ' má pevnú orientáciu (' + ow(dm.w > dm.h ? 'h' : 'v') + ').'
        : c ? 'Orientáciu určuje zariadenie „' + c.name + '“ (' + ow(cfg.orient) + ').' : '';
    return { known: !!c, id: c ? c.id : '', name: c ? c.name : '', disp, ep: disp === 'epaper', led: disp === 'led', lcd: !disp || /^(lcd|oled|bar)$/.test(disp),
      touch: isLed ? false : c ? !!cfg.touch : pl ? !!x.touch : true, spk: c ? !!c.spk : true, apex: !!(c && c.apex), hwN: c ? c.hwN || 0 : null, veh: veh0, ledCfg: isLed ? szl : null, only, multi: !!(c && P.multi(c.id)), ori: { free: !why, why } };
  };
  /* ovládač orientácie v pravom paneli (nad Sekciami): segment s ikonou a textom; zamknutý = viditeľný s vysvetlením (vzor Režimu predpovede) */
  window.COMPS.OriCtl = { props: { v: String, lock: String, note: String }, emits: ['set'], data() { return { O: [['v', 'Na výšku'], ['h', 'Na šírku']] }; },
    methods: { go(o) { if (!this.lock && o !== this.v) this.$emit('set', o); } },
    template: `<section class="pw-blk ori-blk" id="ori-blk" aria-labelledby="ori-lbl"><div class="ori-r"><h2 class="pw-bh ori-hd" id="ori-lbl">Orientácia</h2><div class="seg2 ori-seg" role="radiogroup" aria-labelledby="ori-lbl" :aria-describedby="lock?'ori-why':note?'ori-note':null"><button v-for="o in O" :key="o[0]" type="button" role="radio" :id="'ori-btn-'+o[0]" :class="{on:v===o[0],lk:!!lock}" :aria-checked="String(v===o[0])" :aria-disabled="lock?'true':null" @click="go(o[0])"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><rect :x="o[0]==='v'?7:3" :y="o[0]==='v'?3:7" :width="o[0]==='v'?10:18" :height="o[0]==='v'?18:10" rx="2" fill="none" stroke="currentColor" stroke-width="2"></rect></svg>{{ o[1] }}</button></div></div><p class="hint sn-lock ori-why" id="ori-why" v-if="lock"><ic n="lock" :s="14"></ic>{{ lock }}</p><p class="sm muted ori-note" id="ori-note" v-else-if="note">{{ note }}</p></section>` };
})();

/* ==== 14Q1 (rozh. 81, 92–94): dotyk – jedno miesto pravdy pre voľné dotykové plochy, dotyk sekcie, akcie záložiek pätičky ====
 * Snímka: sl.hots = [{ id, name, x, y, w, h (% plátna), look: 'text'|'icon'|'img', text, icon, img (id média), color, act, target (id snímky), url, say, snd, sndSrc: 'lib'|'gal' }].
 * Sekcia: props.touch = { mode: 'whole'|'none', act, target, url, say, snd, sndSrc }; staré dáta (v47 props.touch { mode: 'whole' } a 14i2 props.interactive + iLinks) sa čítajú
 * ako „Zobraziť podsnímku“ s cieľom iLinks[0] – nič sa neprepisuje, kým používateľ dotyk sekcie nezmení (mode 'none' = výslovne Bez akcie).
 * Pätička: props.acts[i] = '' (prejsť na snímku, kde je záložka aktívna) | 'say' | 'snd' | 'prev' | 'next' | 'home'.
 * Položka playlistu: sub (podsnímka bloku), subBack (s nečinnosti do návratu na rodiča, 0 = nevracať, predvolene 30), subBtn (tlačidlo ‹ Späť, predvolene zapnuté). */
(function () {
  A.TACT = [['sub', 'Zobraziť podsnímku'], ['web', 'Otvoriť web'], ['say', 'Prečítať hlasom'], ['snd', 'Prehrať zvuk']];
  A.TACTL = Object.fromEntries(A.TACT);
  A.FACT = [['', 'Prejsť na snímku'], ['say', 'Prečítať snímku hlasom'], ['snd', 'Prehrať zvuk snímky'], ['prev', 'Predchádzajúca'], ['next', 'Ďalšia'], ['home', 'Úvodná snímka']];
  /* farby tlačidla plochy: výplň + farba textu (kontrast ≥ 4,5:1 je daný dvojicou) */
  A.HCOL = [['teal', 'Tyrkysová', '#008080', '#FFFFFF'], ['dark', 'Tmavá', '#1F2A2A', '#FFFFFF'], ['white', 'Biela', '#FFFFFF', '#006666'], ['red', 'Červená', '#D00000', '#FFFFFF']];
  A.HICO = ['vd/svg/info', 'infoMenu/svg/bus', 'infoMenu/svg/oznam', 'infoMenu/svg/divadlo', 'infoMenu/svg/kino', 'infoMenu/svg/plavaren', 'vd/svg/hviezda', 'svg/location'];
  A.speak = (a) => a === 'say' || a === 'snd'; /* akcie, ktoré potrebujú reproduktor */
  /* 14Q7 (dlh): typy sekcií podľa roly – jedno miesto: základné (obrázok, video, odkaz, info menu) = secBasic, ostatné vrátane hlavičky a pätičky = secAll */
  A.SEC_BASIC = ['image', 'video', 'link', 'infomenu', 'text']; /* 14S4: Text je základný obsah – vyplní ho aj Editor a partner (rozh. 121) */
  A.secOk = (t) => (A.SEC_BASIC.includes(t) ? A.can('secBasic') : A.can('secAll'));
  A.webErr = (v) => { v = String(v || '').trim(); if (!v) return ''; let u; const bad = 'Neplatná adresa. Zadajte platnú URL (napr. https://example.com).'; try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : 'https://' + v); } catch (e) { return bad; } if (/^(javascript|data|blob|file):$/.test(u.protocol)) return 'Nepodporovaný typ adresy.'; if (/\s/.test(v) || !u.hostname.includes('.')) return bad; if (u.protocol !== 'https:') return 'Povolené sú len HTTPS adresy.'; if (u.hostname === location.hostname) return 'Adresa z tej istej domény nie je povolená.'; return ''; };
  A.secTouch = (x) => { const p = x && x.props; if (!p) return null; const t = p.touch; if (t && t.mode === 'none') return null; const leg = Array.isArray(p.iLinks) && p.iLinks.length ? p.iLinks[0] : 0; if (t && t.mode === 'whole') return t.act ? t : { mode: 'whole', act: 'sub', target: t.target || leg }; return !t && p.interactive && leg ? { mode: 'whole', act: 'sub', target: leg } : null; };
  /* čo akcii chýba ('' = úplná); spk = zariadenie má reproduktor */
  A.tMiss = (t) => (!t || !t.act ? '' : t.act === 'sub' ? (t.target ? '' : 'nemá cieľ') : t.act === 'web' ? (!String(t.url || '').trim() ? 'nemá adresu webu' : A.webErr(t.url) ? 'má neplatnú adresu webu' : '') : t.act === 'say' ? (String(t.say || '').trim() ? '' : 'nemá text na prečítanie') : t.snd ? '' : 'nemá vybraný zvuk');
  const secs = (sl) => Object.entries((sl && sl.sections) || {}).filter((e) => e[1]);
  /* všetky dotykové väzby snímky na iné snímky: dlaždice Info menu, voľné plochy, dotyk sekcie */
  A.slLinks = (sl) => { const out = []; secs(sl).forEach(([zid, x]) => { const p = x.props || {}; if (x.type === 'infomenu') (p.tabs || []).forEach((t, i) => { const ids = (p.links && p.links[i]) || []; if (ids.length) out.push({ k: 'tile', label: t || 'Dlaždica ' + (i + 1), ids }); }); const t = A.secTouch(x); if (t && t.act === 'sub' && t.target) out.push({ k: 'sec', label: (window.D && D.TYPE[x.type] ? D.TYPE[x.type].name : 'Sekcia'), ids: [t.target], zid }); }); ((sl && sl.hots) || []).forEach((h) => { if (h.act === 'sub' && h.target) out.push({ k: 'hot', label: h.name, ids: [h.target], hot: h.id }); }); return out; };
  /* nedokončené dotykové akcie snímky (kontrola pred uložením a zverejnením) */
  A.slTouchIssues = (sl) => { const out = []; ((sl && sl.hots) || []).forEach((h) => { const w = A.tMiss(h); if (w) out.push('dotyková plocha „' + h.name + '“ ' + w); }); secs(sl).forEach(([, x]) => { const w = A.tMiss(A.secTouch(x)); if (w) out.push('dotyk sekcie ' + (window.D && D.TYPE[x.type] ? D.TYPE[x.type].name : '') + ' ' + w); }); return out; };
  /* odstráni väzby na zaniknuté snímky (gone = Set id); o = { sections, hots } snímky alebo stavu editora */
  A.clearTargets = (o, gone) => { Object.values(o.sections || {}).forEach((x) => { if (!x || !x.props) return; const p = x.props; if (x.type === 'infomenu' && p.links) p.links = p.links.map((a) => (a || []).filter((id) => !gone.has(id))); const t = A.secTouch(x); if (t && t.act === 'sub' && gone.has(t.target)) p.touch = Object.assign({}, t, { target: 0 }); }); (o.hots || []).forEach((h) => { if (gone.has(h.target)) h.target = 0; }); };
  /* zvuky na výber: knižnica zvukov (14Q2), kým je prázdna, zvukové súbory z Galérie */
  A.sndOpts = () => { const L = (S.snd && S.snd.sounds) || []; return L.length ? L.map((z) => ({ src: 'lib', id: z.id, name: z.name })) : S.media.items.filter((x) => x.t === 'aud').map((x) => ({ src: 'gal', id: x.id, name: x.name })); };
  A.sndName = (t) => { if (!t || !t.snd) return ''; const z = t.sndSrc === 'lib' ? (S.snd.sounds || []).find((x) => x.id === t.snd) : S.media.items.find((x) => x.id === t.snd); return z ? z.name : 'odstránený zvuk'; };
  A.sndGo = (src, id) => { if (src === 'lib') { if (!((S.snd && S.snd.sounds) || []).some((x) => x.id === id)) return false; A.sndPlay(id); return true; } /* modul Zvuky (14Q2) prehrá sám; návratová hodnota A.sndPlay sa nepredpokladá */ const z = S.media.items.find((x) => x.id === id); if (!z) return false; S.voiceLog.push({ t: Date.now(), kind: 'snd', id, text: z.name }); return true; };
  /* text snímky pre „Prečítať snímku hlasom“: názov a nadpisy sekcií */
  A.slSay = (sl) => { if (!sl) return ''; const o = [sl.name]; secs(sl).forEach(([, x]) => { const p = x.props || {}; if (x.type === 'header' && p.title) o.push(p.title); if (x.type === 'text') [p.title, p.text].forEach((t) => { t = String(t || '').replace(/\s+/g, ' ').trim(); if (t) o.push(t); }); /* 14S4: Text sa prečíta hlasom */ }); return [...new Set(o)].join('. '); };
  /* vykoná akciu, ktorá nikam neprechádza; vráti vetu pre náhľad prehrávania */
  A.tRun = (t) => { if (t.act === 'web') return 'Na displeji sa otvorí web ' + String(t.url || '').trim(); if (t.act === 'say') { A.voice(t.say); return 'Displej prečíta: „' + String(t.say || '').trim().slice(0, 80) + '“'; } if (t.act === 'snd') return A.sndGo(t.sndSrc, t.snd) ? 'Prehrá sa zvuk „' + A.sndName(t) + '“' : 'Zvuk sa nenašiel'; return ''; };
  /* háčik modulu Zvuky (14Q2): kde sa zvuk z knižnice používa – dotykové plochy a dotyk sekcií; funguje aj bez modulu (pole si založí) */
  A.sndUseExt = A.sndUseExt || [];
  A.sndUseExt.push((id) => { const out = []; S.slides.forEach((sl) => { if (!sl || sl.del) return; (sl.hots || []).forEach((h) => { if (h.act === 'snd' && h.sndSrc === 'lib' && h.snd === id) out.push({ k: 'Dotyková plocha', t: 'Snímka „' + sl.name + '“ · ' + h.name }); }); secs(sl).forEach(([, x]) => { const t = A.secTouch(x); if (t && t.act === 'snd' && t.sndSrc === 'lib' && t.snd === id) out.push({ k: 'Dotyk sekcie', t: 'Snímka „' + sl.name + '“' }); }); }); return out; });
  A.hotStyle = (h) => 'left:' + h.x + '%;top:' + h.y + '%;width:' + h.w + '%;height:' + h.h + '%';
})();

/* ==== 14Q4 (rozh. 82–84): LED tabule, podmienky zobrazenia vo vozidle, APEX povely na snímke – spoločné funkcie a slovník ==== */
(function () {
  /* --- LED --- */
  A.ledOf = (x) => { const z = x && D.SIZES[x.size]; return (z && z.led) || null; }; /* { c, r, rgb, col } alebo null */
  /* rozmery slovom: LED tabuľa v bodoch (D.SIZES drží body × 10 kvôli mierke plátna), ostatné v px */
  A.dimTxt = (d, size) => (A.ledOf({ size }) ? Math.round(d[0] / 10) + ' × ' + Math.round(d[1] / 10) + ' bodov' : d[0] + ' × ' + d[1] + ' px');
  A.ledColName = (k) => (D.LEDCOL.find((x) => x[0] === k) || D.LEDCOL[0])[1];
  A.ledTypes = (caps) => (caps.only || []).map((id) => D.TYPE[id]).filter(Boolean);
  A.ledTypesTxt = (caps) => A.ledTypes(caps).map((t) => (t.id === 'departures' ? 'odchody' : t.name.toLowerCase())).join(', ');
  /* rozmer sekcie v bodoch a upozornenia náhľadu (PV.ledLay) pre panel sekcie */
  A.ledDots = (z, led) => { const q = window.PWG ? PWG.inner(z) : z; return { lc: Math.round(q.w / 100 * led.c), lr: Math.round(q.h / 100 * led.r) }; };
  A.ledWarn = (sec, z, led) => { if (!sec || !z || !led) return []; const d = A.ledDots(z, led); return PV.ledLay(sec, d.lc, d.lr, led, Math.floor(Date.now() / 60e3) * 60e3).warn; };
  /* --- APEX povely na snímke (rozh. 83, č. 162, 163, 185; príručka 2.5.5, 2.10.2) ---
     sl.apex = { on, t2 (text povelu 2), beacon ('ding' | 'tick' | 's:<id zvuku z knižnice>'), own (prepísať hlasitosť na snímke), vol (30–100), night: { on, from, to, pct } }.
     Hlasitosť a nočný útlm platia z Nastavenia › Zvuk (S.snd.set, vonkajší reproduktor); own ich prepíše len pre povely tejto snímky. */
  A.apexDef = () => ({ on: true, t2: '', beacon: 'ding', own: false, vol: 80, night: { on: true, from: '22:00', to: '06:00', pct: 50 } });
  A.apexOf = (sl) => Object.assign(A.apexDef(), A.clone((sl && sl.apex) || {}));
  A.APEXB = [['ding', 'Ding-dong'], ['tick', 'Tikanie']];
  A.apexBeacon = (b) => { const x = A.APEXB.find((q) => q[0] === b); if (x) return x[1]; const z = ((S.snd && S.snd.sounds) || []).find((q) => 's:' + q.id === b); return z ? z.name : 'Ding-dong'; };
  /* 6 povelov podľa normy: [{ n, l, lock (daný normou), d (čo zariadenie urobí), say (čo prečíta; '' = nereaguje), ch }]; x = { name, sections, apex }, caps = A.devCaps */
  A.apexRows = (x, caps) => {
    const ap = A.apexOf(x), veh = !!caps.veh, secs = Object.values((x && x.sections) || {}).filter(Boolean); const dep = secs.some((q) => ['departures', 'vroute', 'ledroute'].includes(q.type));
    const stop = String(window.PV ? PV.devStop() : '').replace(/^Žilina,\s*/, ''); const L = D.SND.LINES[1]; const t2 = String(ap.t2 || '').trim();
    const mins = (m) => (m <= 1 ? 'o minútu' : m < 5 ? 'o ' + m + ' minúty' : 'o ' + m + ' minút');
    const board = dep && !veh ? PV.dests(PV.devStop(), 3).map((q) => 'Linka ' + q.line + ', ' + q.dest + ', ' + mins(Math.max(1, q.off)) + '.').join(' ') : secs.filter((q) => q.type === 'ledtext' && q.props.text).map((q) => String(q.props.text).replace(/\{[a-z]+\}/g, ' ').replace(/\s+/g, ' ').trim()).join('. ') || A.slSay(x);
    const cut = (t) => (t.length > 70 ? t.slice(0, 68) + '…' : t), no = 'len vo vozidle – toto zariadenie nereaguje';
    return [
      { n: 1, l: 'Orientácia (maják)', lock: true, d: '♪ ' + A.apexBeacon(ap.beacon) + ' · „' + stop + '“ · dlhé stlačenie opakuje každé 3 s počas 1 min', say: stop, ch: 'out' },
      { n: 2, l: 'Doplňujúca informácia', lock: false, d: t2 ? '„' + cut(t2) + '“' : 'nereaguje – doplňte text nižšie', say: t2, ch: 'out' },
      { n: 3, l: 'Linka a smer vozidla', lock: true, d: veh ? '„Linka ' + L[0] + ', smer ' + L[1] + '.“ – vonkajší reproduktor' : no, say: veh ? 'Linka ' + L[0] + ', smer ' + L[1] + '.' : '', ch: 'out' },
      { n: 4, l: 'Nástup nevidiaceho', lock: true, d: veh ? 'upozorní vodiča: „Pozor, nastupuje nevidiaci cestujúci.“' : no, say: veh ? 'Pozor, nastupuje nevidiaci cestujúci.' : '', ch: 'drv' },
      { n: 5, l: 'Pauza / zopakovanie riadku', lock: true, d: dep ? 'počas čítania tabule zastaví čítanie, ďalšie stlačenie zopakuje riadok – robí zariadenie samo' : 'snímka nemá tabuľu odchodov – nereaguje', say: '', ch: 'out' },
      { n: 6, l: 'Informačná tabuľa', lock: true, d: board ? '♪ úvodný trilok · „' + cut(board) + '“ · ♪ cvak' : 'snímka nemá text ani odchody – nereaguje', say: board, ch: 'out' }];
  };
  /* prehrá povel: zápis do S.voiceLog cez A.sndSay s hlasitosťou a nočným útlmom z Nastavenia › Zvuk (alebo prepísanými na snímke); bez reakcie nič nezapíše a vráti vetu prečo */
  A.apexPlay = (r, x) => { const ap = A.apexOf(x); if (!ap.on) return 'APEX je na tejto snímke vypnutý – zariadenie na povely nereaguje.'; if (!r.say) return 'Povel ' + r.n + ': zariadenie nereaguje (' + r.d + ').';
    let set; if (ap.own) { set = A.clone(S.snd.set); set.ch[r.ch] = { on: true, vol: Math.max(30, Math.min(100, +ap.vol || 80)) }; set.night = Object.assign({}, set.night, ap.night); }
    A.sndSay(r.say, { ch: [r.ch], what: 'APEX povel ' + r.n + ' · ' + r.l, set }); return 'Povel ' + r.n + ': „' + r.say + '“'; };
  /* --- podmienky zobrazenia vo vozidle (rozh. 84, č. 143; príručka 2.3.2) ---
     v = { vehs: [č. vozidla], groups: [kľúč skupiny], lines: [č. linky], trips: [id spoja], stops: [zastávka], trig: 'before' | 'at' | 'after', area: null | { kind: 'circle' | 'rect', lat, lon, r, w, h (m) } }.
     Vozidlá, skupiny, linky a zastávky sú z jedného zoznamu so Zvukmi (D.SND – len čítať); spoje sú odvodené z liniek. Ukladá sa na priradenie (assignment.veh). */
  A.VEHTRIG = [['before', 'pred príchodom na zastávku'], ['at', 'počas státia na zastávke'], ['after', 'po odchode zo zastávky']];
  A.vehEmpty = () => ({ vehs: [], groups: [], lines: [], trips: [], stops: [], trig: 'before', area: null });
  A.vehTrips = () => D.SND.LINES.flatMap(([n, dest], i) => [0, 1, 2].map((k) => { const h = 5 + k * 6 + (i % 3), mi = (i * 7 + k * 12) % 60; const t = String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0'); return { id: n + '/' + (k + 1), line: n, name: 'Linka ' + n + ' · spoj ' + t + ' → ' + dest }; }));
  A.vehN = (v) => (v ? v.vehs.length + v.groups.length + v.lines.length + v.trips.length + v.stops.length + (v.area ? 1 : 0) : 0);
  A.vehAreaTxt = (a) => (!a ? '' : a.kind === 'circle' ? 'kruh s polomerom ' + A.num(Math.round(a.r)) + ' m' : 'obdĺžnik ' + A.num(Math.round(a.w)) + ' × ' + A.num(Math.round(a.h)) + ' m');
  /* jedna veta pre súhrn v Zverejniť, zhrnutie, panel miesta/vozidla a Teraz sa zobrazuje */
  A.vehTxt = (v) => { if (!A.vehN(v)) return 'Zobrazí sa vo všetkých vozidlách, na ktoré ho zverejníte – bez ďalších podmienok.'; const p = [], q = (a) => a.join(', ');
    if (v.vehs.length) p.push((v.vehs.length === 1 ? 'vo vozidle ' : 'vo vozidlách ') + q(v.vehs));
    if (v.groups.length) p.push((v.groups.length === 1 ? 'v skupine ' : 'v skupinách ') + q(v.groups.map((k) => (D.SND.VGR.find((g) => g[0] === k) || [k, k])[1])));
    if (v.lines.length) p.push((v.lines.length === 1 ? 'na linke ' : 'na linkách ') + q(v.lines));
    if (v.trips.length) p.push((v.trips.length === 1 ? 'na spoji ' : 'na spojoch ') + q(v.trips));
    if (v.stops.length) p.push((A.VEHTRIG.find((t) => t[0] === v.trig) || A.VEHTRIG[0])[1].replace(/ (na zastávku|na zastávke|zo zastávky)$/, '') + (v.trig === 'before' ? ' na ' : v.trig === 'at' ? ' na ' : ' zo ') + (v.stops.length === 1 ? (v.trig === 'before' ? 'zastávku ' : v.trig === 'at' ? 'zastávke ' : 'zastávky ') : (v.trig === 'before' ? 'zastávky ' : v.trig === 'at' ? 'zastávkach ' : 'zastávok ')) + q(v.stops));
    if (v.area) p.push('v oblasti na mape (' + A.vehAreaTxt(v.area) + ')');
    return 'Zobrazí sa len ' + p.join('; ') + '.'; };
  /* je cieľ vozidlový? playlist so zariadením do vozidla alebo vybrané miesto-vozidlo (jedno miesto pravdy pre blok „Vo vozidle“) */
  A.isVehTarget = (pl, placeIds) => !!((pl && A.devCaps(pl).veh) || (placeIds || []).some((id) => { const p = D.PBY[id]; return p && (p.type === 'vehicle' || (p.dev && window.PWDEV && (PWDEV.byId(p.dev) || {}).veh)); }));
  /* súhrn hlasitosti slovom (jedno nastavenie: Nastavenia › Zvuk) */
  A.apexVolTxt = () => { const z = S.snd.set, o = z.ch.out, n = z.night; return 'vonkajší reproduktor ' + (o.on ? o.vol + ' %' : 'vypnutý') + (n.on ? ', v noci (' + n.from + '–' + n.to + ') stíšené na ' + n.pct + ' %' : ', bez nočného útlmu'); };
})();
/* ==== 14Q6 (rozh. 90, 91; porovnanie č. 342–354): plocha partnera v editore playlistu ====
   Jedna brána (A.plPart): uložený playlist so zvoleným zariadením (14P2, rozh. 88 – u kolegu devChosen), nie LED, nie spojené plátno; plocha pre práve zobrazenú veľkosť (rozh. 27).
   Obdĺžnik je v % celého displeja (A.partAreas, 14Q3). Tvar mojej časti: pás / stĺpec = moja časť je obdĺžnik, snímka sa do nej zmenší;
   roh / prekryv = snímka ostáva celá a plochu obchádza vyhradená sekcia (sekcia s rozmermi plochy, zostáva prázdna, písmená a kontroly ju vynechávajú). */
(function () {
  const PE = 0.6; /* tolerancia v % (33,3 + 33,4 …) */
  const r2 = (v) => Math.round(v * 100) / 100;
  const ix = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), iy = (a, b) => Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  A.partHit = (z, r) => ix(z, r) > PE && iy(z, r) > PE;
  A.partSame = (z, r) => ['x', 'y', 'w', 'h'].every((k) => Math.abs(z[k] - r[k]) < PE);
  A.partK = (r) => {
    const L = r.x <= PE, T = r.y <= PE, R = r.x + r.w >= 100 - PE, B = r.y + r.h >= 100 - PE;
    if (L && R && T !== B) return { k: 'band', side: T ? 'top' : 'bottom', t: 'pás ' + (T ? 'hore' : 'dole'), my: T ? { x: 0, y: r2(r.y + r.h), w: 100, h: r2(100 - r.y - r.h) } : { x: 0, y: 0, w: 100, h: r2(r.y) } };
    if (T && B && L !== R) return { k: 'col', side: L ? 'left' : 'right', t: 'stĺpec ' + (L ? 'vľavo' : 'vpravo'), my: L ? { x: r2(r.x + r.w), y: 0, w: r2(100 - r.x - r.w), h: 100 } : { x: 0, y: 0, w: r2(r.x), h: 100 } };
    if (L !== R && T !== B) return { k: 'corner', side: (T ? 'top' : 'bottom') + '-' + (L ? 'left' : 'right'), t: 'roh ' + (T ? 'hore' : 'dole') + ' ' + (L ? 'vľavo' : 'vpravo'), my: null };
    return { k: 'over', side: '', t: 'prekryv', my: null };
  };
  /* brána + plocha pre editor (m = S.pl): { a, K, list, conflict } | null; conflict = miesta playlistu majú pri tejto veľkosti rôzne plochy partnerov */
  A.plPart = (m) => {
    if (!m || !m.ex || !m.dev || A.spanOf(m) || !A.partAreas || A.isPartner()) return null; const c = A.devCaps(m, true); if (!c.known || c.led) return null; /* 14Q7: účet partnera plochu partnera v editore nevidí */
    const L = A.partAreas(m.ex, m.size, c.multi ? m.devDisp || 0 : undefined); if (!L.length) return null; /* 14Q5: pri viacdisplejovom zariadení plocha podľa displeja, nie podľa veľkosti */ const a = L[0], key = (x) => x.id + '|' + [x.rect.x, x.rect.y, x.rect.w, x.rect.h].join();
    return { a, K: A.partKs(a), list: L, conflict: L.some((x) => key(x) !== key(a)) };
  };
  /* 14S1 (rozh. 112, 114): plocha zo sekcie rozloženia je sekcia snímky – snímka sa nezmenšuje (my: null) ani pri páse/stĺpci; vlastná plocha ostáva podľa tvaru (14Q6) */
  A.partKs = (a) => (a.by === 'sekcia' ? { k: 'sec', side: '', t: 'sekcia ' + a.zones.join(', ') + ' rozloženia „' + (a.pattern || {}).name + '“', my: null } : A.partK(a.rect));
  A.partLockT = (a) => 'Obsah dodáva partner ' + a.partner + (a.until ? ' · zdieľanie platí do ' + a.until : '');
  /* 14S1 (rozh. 114): rozloženie so sekciou partnera = rozloženie zo zdieľania; viac zdieľaných sekcií sa v ňom spojí do jednej (partner má jednu súvislú plochu, jedna vyhradená sekcia) */
  A.partUse = (P, x) => { const a = P.a, p = a.pattern && S.patterns.find((q) => q.id === a.pattern.id && !q.del); if (!p) return null; if (A.partChk(p.zones, {}, P).ok) return p;
    const r = a.rect, zs = p.zones.filter((z) => !a.zoneIds.includes(z.id)).concat([{ id: 'zp', x: r.x, y: r.y, w: r.w, h: r.h, role: '' }]); return A.partPat(window.PWG.order(zs), p.name + ' – sekcia partnera', x); };
  /* obsah snímky do nového rozloženia: hlavička/pätička podľa úlohy, ostatné v poradí čítania do voľných sekcií (okrem vyhradenej res); čo sa nezmestí, strieda sa v poslednej sekcii (extra) – nič sa nestratí */
  A.partMove = (zones, sec, np, res) => { sec = JSON.parse(JSON.stringify(sec || {})); const body = (zs) => window.PWG.order(zs.filter((z) => !z.role)), out = {}; np.zones.forEach((z) => { out[z.id] = null; });
    const its = []; zones.filter((z) => z.role).forEach((z) => { const n = np.zones.find((q) => q.role === z.role); if (n) out[n.id] = sec[z.id] || null; else if (sec[z.id]) its.push(sec[z.id]); });
    body(zones).forEach((z) => { if (sec[z.id]) its.push(sec[z.id]); }); const free = body(np.zones).filter((z) => z.id !== res);
    its.forEach((s, i) => { if (i < free.length) out[free[i].id] = s; else { const l = out[free[free.length - 1].id]; l.extra = (l.extra || []).concat([Object.assign({}, s, { extra: undefined })], s.extra || []); } });
    return out; };
  /* 14S1 (rozh. 114): zámok sekcie partnera v samostatnom editore snímky – prvý playlist so snímkou a platným zdieľaním sekcie (partner a uplynuté zdieľanie zámok nemajú) */
  A.slPart = (id) => { if (!id || A.isPartner()) return null; for (const pl of S.playlists) { if (pl.del || !A.plItems(pl).some((x) => x.slide === id)) continue; const P = A.plPart(Object.assign({ ex: pl }, pl)); if (P && P.a.by === 'sekcia') return Object.assign({ pl: { id: pl.id, name: pl.name } }, P); } return null; }; /* 14S4 (rozh. 123): platí v každom editore snímky; pl = playlist, kvôli ktorému je sekcia zamknutá */
  /* rozmery mojej časti v px (pás/stĺpec), inak celý displej */
  A.partDims = (P, w, h) => (P && P.K.my ? [Math.round(w * P.K.my.w / 100), Math.round(h * P.K.my.h / 100)] : [w, h]);
  /* snímka a plocha: res = vyhradená sekcia (rozmery plochy), bad = sekcie, ktoré do plochy zasahujú (aj vyhradená s obsahom – obsah by plocha prekryla) */
  A.partChk = (zones, sec, P) => {
    if (!P || P.K.my) return { ok: true, res: '', bad: [] }; const r = P.a.rect; zones = zones || [];
    const res = zones.find((z) => !z.role && A.partSame(z, r)); const bad = zones.filter((z) => z !== res && A.partHit(z, r)).map((z) => z.id); if (res && sec && sec[res.id]) bad.push(res.id);
    return { ok: !bad.length, res: res ? res.id : '', bad };
  };
  /* dotykové plochy (14Q1), ktoré zasahujú do plochy partnera (roh/prekryv; pri páse a stĺpci sú plochy v mojej časti) */
  A.partHots = (hots, P) => (!P || P.K.my ? [] : (hots || []).filter((h) => A.partHit(h, P.a.rect)));
  /* Prispôsobiť: nové rozloženie, ktoré plochu obchádza. v = 1 „3 sekcie“, 2 „Široká + 1“, 3 „1 + vysoká“ (č. 349).
     Hlavička a pätička ostávajú, ak do plochy nezasahujú. Obsah sa nestratí: sekcie pod plochou idú na koniec poradia a ak je obsahu viac ako sekcií,
     najväčšia sekcia sa delí, kým sa nezmestí všetok (rozh. 28, 49). dims = [w, h] displeja v px (delí sa dlhšia strana). */
  A.PART_V = { 1: '3 sekcie', 2: 'Široká + 1', 3: '1 + vysoká' };
  A.partFit = (zones, sec, r, v, dims) => {
    const [W, H] = dims || [100, 100]; sec = sec || {};
    /* hlavička/pätička, do ktorej plocha zasahuje celou výškou z jednej strany, ostane vedľa plochy (orezaná); inak sa jej obsah presunie do sekcie */
    const clip = (z) => { if (r.y > z.y + PE || r.y + r.h < z.y + z.h - PE) return null; if (r.x <= z.x + PE && r.x + r.w < z.x + z.w - PE) return { x: r2(r.x + r.w), y: z.y, w: r2(z.x + z.w - r.x - r.w), h: z.h }; if (r.x > z.x + PE && r.x + r.w >= z.x + z.w - PE) return { x: z.x, y: z.y, w: r2(r.x - z.x), h: z.h }; return null; };
    const role = (k) => { const z = zones.find((q) => q.role === k); return !z ? [null, null] : !A.partHit(z, r) ? [z, null] : [null, clip(z) ? z : null]; };
    const [hl, hlC] = role('hl'), [pt, ptC] = role('pat');
    const y0 = hl ? hl.y + hl.h : 0, y1 = pt ? pt.y : 100;
    const rx0 = Math.max(0, r.x), rx1 = Math.min(100, r.x + r.w), ry0 = Math.max(y0, r.y), ry1 = Math.min(y1, r.y + r.h);
    const bx = (xa, ya, xb, yb) => (xb - xa > PE && yb - ya > PE ? { x: r2(xa), y: r2(ya), w: r2(xb - xa), h: r2(yb - ya) } : null);
    const body = window.PWG.order(zones.filter((z) => z !== hl && z !== pt && z !== hlC && z !== ptC)); const cin = (z) => { const cx = z.x + z.w / 2, cy = z.y + z.h / 2; return cx > rx0 && cx < rx1 && cy > ry0 && cy < ry1; };
    const C = body.filter((z) => !cin(z)).concat(body.filter(cin)).map((z) => sec[z.id]).filter(Boolean);
    v = v || (C.length >= 3 ? 1 : 2); let N;
    if (v === 3) N = [bx(0, y0, rx0, y1), bx(rx0, y0, rx1, ry0), bx(rx0, ry1, rx1, y1), bx(rx1, y0, 100, y1)];
    else {
      const up = bx(0, y0, 100, ry0), dn = bx(0, ry1, 100, y1); N = [up, bx(0, ry0, rx0, ry1), bx(rx1, ry0, 100, ry1), dn];
      const cut = rx0 > PE ? rx0 : rx1, w = up && dn ? (up.h >= dn.h ? up : dn) : up || dn;
      if (v === 1 && w && cut > PE && cut < 100 - PE) N.splice(N.indexOf(w), 1, bx(w.x, w.y, cut, w.y + w.h), bx(cut, w.y, w.x + w.w, w.y + w.h));
    }
    N = N.filter(Boolean);
    [[hlC, 1], [ptC, 0]].forEach(([z, top]) => { if (!z) return; const c = clip(z); N = N.map((q) => { if (!A.partHit(q, c) || c.x > q.x + PE || c.x + c.w < q.x + q.w - PE) return q; return top ? bx(q.x, c.y + c.h, q.x + q.w, q.y + q.h) : bx(q.x, q.y, q.x + q.w, c.y); }).filter(Boolean); });
    while (N.length < C.length) { const big = N.reduce((a, z) => (z.w * W * z.h * H > a.w * W * a.h * H ? z : a)); const i = N.indexOf(big); const vert = big.w * W >= big.h * H;
      N.splice(i, 1, vert ? bx(big.x, big.y, big.x + big.w / 2, big.y + big.h) : bx(big.x, big.y, big.x + big.w, big.y + big.h / 2), vert ? bx(big.x + big.w / 2, big.y, big.x + big.w, big.y + big.h) : bx(big.x, big.y + big.h / 2, big.x + big.w, big.y + big.h)); }
    N = window.PWG.order(N); let n = 0; const id = () => 'z' + (++n); const out = [], os = {};
    const put = (z, role, s) => { const q = { id: id(), x: z.x, y: z.y, w: z.w, h: z.h, role }; out.push(q); os[q.id] = s || null; };
    if (hl || hlC) put(hl || clip(hlC), 'hl', sec[(hl || hlC).id]); N.forEach((z, i) => put(z, '', C[i])); put({ x: r2(rx0), y: r2(ry0), w: r2(rx1 - rx0), h: r2(ry1 - ry0) }, '', null); if (pt || ptC) put(pt || clip(ptC), 'pat', sec[(pt || ptC).id]);
    return { zones: out, sec: os, v, name: A.PART_V[v] + ' – mimo plochy partnera' };
  };
  /* nájde alebo vytvorí rozloženie s danými sekciami (x = snímka alebo playlist: veľkosti, orientácia, dotyk) */
  A.partPat = (zones, name, x) => { const js = JSON.stringify(zones), o = x.orient || 'v'; const hit = S.patterns.find((p) => !p.del && (p.orient || 'v') === o && JSON.stringify(p.zones) === js); if (hit) return hit;
    S.patterns.push({ id: S.patterns.length + 1, name, size: A.szs(x)[0], sizes: A.szs(x).slice(), orient: o, kind: '', touch: !!x.touch, template: false, del: false, zones, hdr: zones.some((z) => z.role === 'hl'), ftr: zones.some((z) => z.role === 'pat') }); return S.patterns[S.patterns.length - 1]; };
  /* predvolený obsah plochy (č. 347): jeden pre playlist; typy B, ktoré v ploche dávajú zmysel */
  A.PART_T = ['weather', 'image', 'video', 'departures', 'map', 'water', 'calendar', 'time', 'text']; /* 14S4 (rozh. 121): aj Text */
  /* 14S1 (rozh. 114): čo hrá v ploche, keď partner nič nemá – playlist (shDef) › zdieľanie (g.def) › sekcia rozloženia: prázdna plocha (null), vlastná plocha: Počasie (14Q6 bez zmeny); { type: '' } = výslovne prázdna */
  A.partDef = (x, a) => { const v = x && x.shDef ? x.shDef : a && a.def ? a.def : null; if (v) return v.type ? v : null; return a && a.by === 'sekcia' ? null : D.mkSection('weather'); };
  /* obsah partnera pre Prehrať (č. 354): schválený obsah partnera zo Zdieľania, doplnený ukážkami na 3 snímky */
  const PC = ['#1F4E8C', '#B3261E', '#2F6B3A', '#5A4A7C', '#7A3500'], PS = ['Oznam', 'Pozvánka na podujatie', 'Užitočné informácie'];
  A.partItems = (a) => { const ok = (S.share.done || []).filter((x) => x.res === 'ok' && x.from === a.partner).map((x) => x.title); if (a.by === 'sekcia') return ok.slice(0, 5).map((t, i) => [t, a.partner, PC[i % PC.length]]); /* 14S1: sekcia ukazuje len skutočný schválený obsah – bez neho predvolené zobrazenie */ return ok.concat(PS).slice(0, Math.max(3, Math.min(ok.length, 5))).map((t, i) => [t, a.partner, PC[i % PC.length]]); };
  /* fáza ukážky v čase t (ms): ukážka je zrýchlená – 1 minúta plánu = 1 s; okno/slučka/striedavo podľa frekvencie zdieľania */
  A.partPhase = (a, t) => {
    const f = a.freq || { mode: 'always' }, it = A.partItems(a), u = Math.floor(t / 1000); if (!it.length) return { on: false }; const P = (k) => ({ on: true, i: k % it.length, n: it.length, it: it[k % it.length] });
    if (f.mode === 'always') return P(Math.floor(u / 5));
    const every = Math.max(1, f.every || 60), len = f.mode === 'win' ? Math.min(every, f.len || 10) : f.mode === 'loop' ? Math.min(every, it.length * (f.n || 1)) : 1; const ph = u % every, st = f.at === 'end' ? every - len : 0;
    return ph >= st && ph < st + len ? P(f.mode === 'alt' ? Math.floor(u / every) : Math.floor((ph - st) / Math.max(1, len / it.length))) : { on: false };
  };
})();
/* ==== 14S1 (rozh. 114): čo sa zobrazí v ploche partnera, keď partner nič nemá – Prázdna plocha / Predvolený obsah (typy a polia predvoleného obsahu zo 14Q6).
   Ten istý ovládač v paneli plochy partnera (playlist, px = 'q6') aj v sprievodcovi Zdieľania (px = 'sh'). v = sekcia alebo null (prázdna); set('') = prázdna, set(typ) = predvolený obsah. ==== */
window.COMPS.PartDef = { props: { v: Object, caps: { type: Object, default: () => ({}) }, px: String, sm: Boolean },
  emits: ['set', 'prop'],
  computed: { types() { const k = this.caps || {}; return A.PART_T.map((id) => ({ id, name: D.TYPE[id].name, why: k.ep && id === 'video' ? 'E-papier nezobrazuje video – vyberte obrázok.' : k.only && !k.only.includes(id) ? 'Tento displej zobrazí len: ' + A.ledTypesTxt(k) + '.' : '' })); },
    first() { const t = this.types.find((x) => !x.why); return t ? t.id : 'image'; } },
  template: `<div class="s1-pdef"><div class="chips" role="radiogroup" aria-label="Keď partner nič nemá"><button type="button" class="chip" :class="{sm,on:!v}" role="radio" :aria-checked="String(!v)" :id="px+'-show-e'" @click="v&&$emit('set','')">Prázdna plocha</button><button type="button" class="chip" :class="{sm,on:!!v}" role="radio" :aria-checked="String(!!v)" :id="px+'-show-d'" @click="v||$emit('set',first)">Predvolený obsah</button></div>
    <p class="sm muted s1-pe" v-if="!v">Kým partner nemá obsah, sekcia ostane prázdna (vyšrafovaná plocha so štítkom partnera).</p>
    <template v-else><div class="field"><label :for="px+'-def'">Čo sa zobrazí</label><select class="inp sel" :class="{sm}" :id="px+'-def'" :value="v.type" :aria-describedby="px+'-def-d'" @change="$emit('set',$event.target.value)"><option v-for="t in types" :key="t.id" :value="t.id" :disabled="!!t.why">{{ t.name }}{{ t.why?' – nie pre tento displej':'' }}</option></select></div>
    <p class="hint sn-lock" :id="px+'-def-why'" v-if="types.some((t)=>t.why)"><ic n="lock" :s="14"></ic>{{ types.filter((t)=>t.why).map((t)=>t.why).join(' ') }}</p>
    <div class="field" v-if="v.type==='weather'"><label :for="px+'-dp'">Mesto</label><input class="inp" :class="{sm}" :id="px+'-dp'" maxlength="40" :value="v.props.place||''" @input="$emit('prop','place',$event.target.value)"></div>
    <div class="field" v-else-if="v.type==='departures'"><label :for="px+'-dp'">Zastávka/nástupište</label><input class="inp" :class="{sm}" :id="px+'-dp'" maxlength="60" placeholder="Podľa zariadenia" :value="v.props.stop||''" @input="$emit('prop','stop',$event.target.value)"></div>
    <div class="field" v-else-if="v.type==='image'"><label :for="px+'-dp'">Obrázok</label><select class="inp sel" :class="{sm}" :id="px+'-dp'" :value="v.props.img" @change="$emit('prop','img',$event.target.value)"><option v-for="x in D.SCENES" :key="x.id" :value="x.id">{{ x.name }}</option></select></div>
    <div class="field" v-else-if="v.type==='video'"><label :for="px+'-dp'">Video</label><select class="inp sel" :class="{sm}" :id="px+'-dp'" :value="v.props.clip" @change="$emit('prop','clip',$event.target.value)"><option v-for="x in D.CLIPS" :key="x.id" :value="x.id">{{ x.name }}</option></select></div>
    <div class="field" v-else-if="v.type==='text'"><label :for="px+'-dp'">Text</label><textarea class="inp" rows="3" :id="px+'-dp'" maxlength="1000" :value="v.props.text||''" @input="$emit('prop','text',$event.target.value)"></textarea></div></template></div>`
};

