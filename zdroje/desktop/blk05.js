
/* Rev. 13b: pomoc a žargón (HelpTip + slovník z jedného zdroja), „Ako to funguje“, prvé spustenie, globálne skratky,
   spoločné stavy EmptyState / ErrorState / LoadingState, uložené filtre, Enter a Esc v sprievodcoch. */
(function () {
  const C = window.COMPS; const VIEWS = (window.VIEWS = window.VIEWS || {});

  /* ---- slovník pojmov: jediný zdroj pre HelpTip aj modál „Ako to funguje“ ---- */
  /* 14f2 (A F05): jadro pojmov (playlist, snímka, rozloženie, miesto, displej, slučka, sekcia, koncept, zverejniť, zariadenie) je navrchu, okrajové (SNR, Plocha, Vyhradená snímka – D.RS) naspodku */
  A.GLOSS = {
    playlist: ['Playlist', 'Playlist je poradie snímok, ktoré sa na displeji striedajú. Je buď koncept, alebo zverejnený na miestach.'],
    snimka: ['Snímka', 'Snímka je jedna obrazovka obsahu. Skladá sa zo sekcií podľa rozloženia a pridáva sa do playlistov.'],
    vzor: ['Rozloženie', 'Rozloženie určuje, ako sa displej delí na sekcie. Zmena rozloženia sa prejaví vo všetkých snímkach, ktoré ho používajú.'],
    miesto: ['Miesto', 'Miesto je zastávka alebo stojan s číslom SNR. Obsah sa zverejňuje na miestach a každé miesto má jeden alebo viac displejov.'],
    displej: ['Displej', 'Displej je obrazovka zariadenia na mieste. Veľkosť a orientácia displeja určujú, aké snímky naň pasujú.'],
    slucka: ['Slučka', 'Slučka je jeden celý obeh playlistu: všetky snímky podľa ich trvania. Po poslednej snímke sa začne znova od prvej.'],
    sekcia: ['Sekcia', 'Sekcia je časť snímky s jedným druhom obsahu (odchody, obrázok, čas…). Sekcie v snímke určuje rozloženie.'],
    koncept: ['Koncept', 'Koncept je rozpracovaná verzia. Na displejoch sa nezobrazuje, kým ju nezverejníte na miestach.'],
    nasadit: ['Zverejniť', 'Zverejniť znamená poslať playlist na vybrané miesta. Obsah sa na displeji objaví hneď alebo v čase, ktorý zvolíte.'],
    zverejnit: ['Zverejniť zmeny', 'Zmeny už zverejneného playlistu sa zverejnia znova: uložené zmeny sa pošlú na miesta, kde playlist beží. Uložiť ako koncept zmeny len zapíše, na displejoch sa nič nezmení.'], /* kľúč ostáva kvôli editorom; jedno sloveso je „zverejniť“ (14L, rozh. 38) */
    predvoleny: ['Predvolený playlist', 'Predvolený playlist beží na miestach, ktoré nemajú vlastné priradenie. Upraviť playlist zmení jeho snímky, Vybrať iný predvolený určí iný playlist.'],
    caka: ['Čaká na obsah', 'Miesto čaká na obsah, ak jeho priradený playlist ešte nie je zverejnený alebo vypršal, a zatiaľ tam beží predvolený playlist. Problém je to, alebo nedostupný zdroj dát (ten zverejnenie nevyrieši).'],
    priradenie: ['Priradenie', 'Priradenie je spojenie „playlist na mieste v určitom čase“. Jedno miesto môže mať viac priradení.'],
    zariadenie: ['Zariadenie', 'Zariadenie je technika s vlastnou adresou (IP) a určitým typom, ktorá stojí na mieste (Nastavenia → Zariadenia). Zariadenie môže mať viac displejov. Miesto hovorí, kde zariadenie stojí, displej je jeho obrazovka, na ktorej sa obsah zobrazuje.'],
    vyber: ['Rýchly výber miest', 'Bez priradenia = miesta, na ktorých beží len predvolený playlist. Označiť všetky nájdené = všetky miesta podľa hľadania a filtrov. Miesta jednej skupiny: vo Filtroch zvoľte Skupinu miest a stlačte Označiť všetky nájdené. Výber sa len pridáva, odstrániť ho môžete čipom alebo tlačidlom Zrušiť výber.'],
    cpfarba: ['Farby cestovných poriadkov', 'Predvolenú farbu cestovných poriadkov (zelená, červená, modrá alebo oranžová) určuje nastavenie organizácie – na serveri súbor settings.txt. V sekcii ju zmeníte v bloku Vzhľad a farby dizajnu.'],
    snr: ['SNR', 'SNR je číslo miesta (6 číslic, napríklad 100023). Podľa neho nájdete konkrétne miesto.'],
    plocha: ['Plocha', 'Plocha je časť displeja, do ktorej môže partner nahrávať obsah: predvolene sekcia rozloženia, ktorú majú všetky snímky playlistu, alebo vlastná plocha – nakreslený obdĺžnik, ktorý playlist prekryje. Zvyšok displeja ostáva váš.'],
    prazdne: [D.RS.N, D.RS.N + ' je miesto v playliste pre obsah partnera alebo kolegu. Kým ju nikto nevyplní, hrá sa predvolená snímka, alebo sa na zariadení preskočí.']
  };

  /* skratky celej aplikácie (tabuľka z jedného zdroja; skratky editorov sú v A.EDK a modál ich pripája) */
  A.KEYS = [['Ctrl+K alebo /', 'Hľadať miesto, playlist, snímku alebo akciu; to isté otvorí tlačidlo Rýchle akcie v hlavičke'], ['Menu Info Designer: Enter alebo medzerník', 'Položka so šípkou (Obsah, Miesta, Zvuky, Nastavenia) rozbalí alebo zbalí podmenu; otvorené je len podmenu stránky, na ktorej ste'], ['?', 'Otvoriť Ako to funguje (táto pomoc)'], ['g, potom d / o / m / s', 'Prejsť na Domov / Obsah / Miesta / Správy'], ['Alt+1 až Alt+5', 'Domov, Obsah, Miesta, Správy, Nastavenia'], ['Mapa: Tab, potom šípky', 'Tab vstúpi do mapy jednou zastávkou, šípky presúvajú medzi značkami (na okraji posúvajú mapu), + a − približujú, Enter vyberie značku'], ['Zoznam miest a playlistov: Tab, potom šípky', 'Tab vstúpi do zoznamu jednou zastávkou, šípky, Home a End presúvajú medzi riadkami, Medzerník vyberie miesto, Enter ho otvorí'], ['Pole dátumu: ↓', 'Otvorí kalendár: šípky a PageUp/PageDown menia deň a mesiac, Enter vyberie, Esc zavrie a vráti fokus na pole'], ['Esc', 'Zavrieť rozpracovaný formulár (pri rozpracovanom stave sa opýta), zavrieť okno alebo panel']];
  A.GO_KEYS = { d: ['home', 'Domov'], o: ['obsah', 'Obsah'], m: ['miesta', 'Miesta'], s: ['spravy', 'Správy'] };
  A.NAV_KEYS = ['home', 'obsah', 'miesta', 'spravy', 'nastavenia-zdroje'];

  /* ---- HelpTip: ikona „?“ (terč 32 px) a popover s 1 až 3 vetami; Esc zatvorí, aria-describedby ---- */
  let htN = 0;
  C.HelpTip = {
    props: { term: String, terms: Array, text: String, label: String, lbl: Boolean },
    data() { return { open: false, pin: false, x: 0, y: 0, ox: 0, id: 'ht-' + (++htN) }; },
    computed: { g() { return this.term && A.GLOSS[this.term] ? A.GLOSS[this.term] : [this.label || 'Vysvetlenie', this.text || '']; }, items() { return (this.terms || []).filter((k) => A.GLOSS[k]).map((k) => A.GLOSS[k]); } },
    methods: {
      place() { const b = this.$refs.b; if (!b) return; const r = b.getBoundingClientRect(); this.x = Math.max(8, Math.min(innerWidth - 328, r.left - 8)); this.y = Math.min(innerHeight - 140, r.bottom + 6); this.ox = Math.round(r.left + r.width / 2 - this.x); /* 14f1: origin animácie pri ikone */ },
      show() { clearTimeout(this._h); this.place(); this.open = true; },
      toggle() { if (this.open && this.pin) { this.open = false; this.pin = false; } else { this.pin = true; this.show(); } },
      hide() { clearTimeout(this._h); this._h = setTimeout(() => { if (!this.pin) this.open = false; }, 120); }, /* 14h2ab (B10, WCAG 1.4.13): popup ostane, keď sa myš presunie z ikony naň; zavrie sa až po krátkom oneskorení */
      keep() { clearTimeout(this._h); },
      esc(e) { if (this.open && e.key === 'Escape') { e.stopPropagation(); this.open = false; this.pin = false; this.$refs.b && this.$refs.b.focus(); } }
    },
    mounted() { this._k = (e) => this.esc(e); window.addEventListener('keydown', this._k, true); this._d = (e) => { if (this.open && !this.$el.contains(e.target) && !(e.target.closest && e.target.closest('.helptip-pop'))) { this.open = false; this.pin = false; } }; document.addEventListener('pointerdown', this._d, true); },
    unmounted() { clearTimeout(this._h); window.removeEventListener('keydown', this._k, true); document.removeEventListener('pointerdown', this._d, true); },
    template: `<span class="helptip" @mouseenter="show" @mouseleave="hide"><button type="button" class="helptip-b" ref="b" :aria-label="'Čo je to: '+g[0]" :aria-expanded="String(open)" :aria-describedby="id" @click.stop="toggle"><ic n="help" :s="16"></ic><span class="helptip-t" v-if="lbl">{{ g[0] }}</span></button><teleport to=".frame"><transition name="tip"><span class="helptip-pop" :class="{multi:terms}" :id="id" role="tooltip" v-show="open" @mouseenter="keep" @mouseleave="hide" :style="{left:x+'px',top:y+'px',transformOrigin:ox+'px 0'}"><template v-if="terms"><span class="ht-i" v-for="x in items" :key="x[0]"><b>{{ x[0] }}</b>{{ x[1] }}</span></template><template v-else><b>{{ g[0] }}</b>{{ g[1] }}</template></span></transition></teleport></span>`
  };

  /* ---- jednotné stavy: prázdny, chyba, načítavanie ---- */
  C.EmptyState = C.Empty = {
    props: { icon: { type: String, default: 'box' }, title: String, text: String, action: String, q: String, compact: Boolean },
    computed: { hasReset() { return !!this.$attrs.onReset; }, ttl() { return this.q ? 'Žiadne výsledky pre „' + this.q + '“' : this.title; }, sub() { return this.q ? [this.title, this.text].filter(Boolean).join('. ') : this.text; } },
    template: '<div class="empty est" :class="{compact}" role="status"><span class="empty-ic big"><ic :n="icon" :s="26"></ic></span><div class="est-b"><b>{{ ttl }}</b><p v-if="sub">{{ sub }}</p><slot></slot><div class="row g8 wrap est-a" v-if="action||hasReset"><button type="button" class="btn btn-white" v-if="action" @click="$emit(\'action\')">{{ action }}</button><button type="button" class="btn btn-white" v-if="hasReset" @click="$emit(\'reset\')">Zrušiť filtre</button></div></div></div>'
  };
  C.ErrorState = C.Banner = {
    props: { title: String, inline: Boolean, kind: String },
    template: '<div class="est est-err" :class="inline||kind?\'banner b-err\':\'empty\'" role="alert"><span class="empty-ic big red" v-if="!(inline||kind)"><ic n="alert" :s="26"></ic></span><ic n="alert" :s="18" v-else></ic><div class="est-b grow"><b v-if="!(inline||kind)">{{ title || \'Nepodarilo sa načítať\' }}</b><p v-if="!(inline||kind)"><slot>Spojenie so serverom vypadlo. Vaše údaje sa nezmenili.</slot></p><slot v-else></slot><div class="row g8 est-a" v-if="$attrs.onRetry&&!(inline||kind)"><button type="button" class="btn btn-white" @click="$emit(\'retry\')"><ic n="refresh" :s="16"></ic>Skúsiť znova</button></div></div><button type="button" class="btn btn-sm btn-white" v-if="$attrs.onRetry&&(inline||kind)" @click="$emit(\'retry\')"><ic n="refresh" :s="16"></ic>Skúsiť znova</button><button type="button" class="icon-btn" v-if="$attrs.onClose" aria-label="Zavrieť" @click="$emit(\'close\')"><ic n="x" :s="16"></ic></button></div>'
  };
  C.LoadingState = C.Skel = { props: { n: { type: Number, default: 8 }, kind: { type: String, default: 'card' } }, template: '<div class="skel-grid" role="status" aria-busy="true" aria-label="Načítavam"><div v-for="i in n" :key="i" class="skel" :class="kind"></div><span class="sr">Načítavam…</span></div>' };

  /* simulované zlyhanie načítania zoznamov (dev panel v „Ako to funguje“ alebo paleta Ctrl+K); Skúsiť znova ukáže načítavanie a obnoví zoznam */
  S.listErr = false; S.listBusy = false; S.how = false; S.cfm = null; S.firstOpen = true;
  A.listRetry = () => { S.listErr = false; S.listBusy = true; setTimeout(() => { S.listBusy = false; }, 450); };
  A.listState = () => (S.listErr ? 'err' : S.listBusy ? 'busy' : '');

  /* ---- Moje filtre: pomenovať aktuálny filter a rýchlo ho použiť (localStorage s try/catch) ---- */
  C.SavedFilters = {
    props: { kind: String, cur: Object, can: Boolean }, emits: ['apply'],
    data() { return { open: false, name: '', list: A.lsGet('idSF_' + this.kind, []), err: '' }; },
    methods: {
      sum(f) { return [f.type && A.TYPELABEL[f.type], f.st && f.st !== 'all' && ({ run: 'Beží', wait: 'Čaká na obsah', notup: 'Čaká na zverejnenie', expired: 'Expirované', planned: 'Naplánované', none: 'Bez priradenia', problem: 'Problémy', soon: 'Expiruje do 7 dní' }[f.st] || f.st), ...(f.gids || (f.gid ? [f.gid] : [])).map((id) => (S.groups.find((g) => g.id === id) || {}).name), f.q && '„' + f.q + '“'].filter(Boolean).join(' · ') || 'všetky miesta'; },
      save() { const n = this.name.trim(); if (!n) { this.err = 'Zadajte názov filtra.'; return; } if (this.list.some((x) => x.name.toLowerCase() === n.toLowerCase())) { this.err = 'Filter s týmto názvom už existuje.'; return; } this.list = [...this.list, Object.assign({ name: n }, this.cur)]; A.lsSet('idSF_' + this.kind, this.list); this.name = ''; this.err = ''; A.toast('Filter „' + n + '“ je uložený v Moje filtre.'); },
      use(f) { this.open = false; this.$emit('apply', f); this.$nextTick(() => this.$refs.b && this.$refs.b.focus()); },
      del(f) { const old = this.list; this.list = this.list.filter((x) => x !== f); A.lsSet('idSF_' + this.kind, this.list); A.toast('Filter „' + f.name + '“ je zmazaný.', { undo: () => { this.list = old; A.lsSet('idSF_' + this.kind, old); } }); },
      toggle() { this.open = !this.open; if (this.open) this.$nextTick(() => { const e = this.$refs.pop && this.$refs.pop.querySelector('button.sf-use, input'); e && e.focus(); }); },
      esc(e) { if (this.open && e.key === 'Escape') { e.stopPropagation(); this.open = false; this.$refs.b.focus(); } }
    },
    mounted() { this._d = (e) => { if (this.open && !this.$el.contains(e.target)) this.open = false; }; document.addEventListener('pointerdown', this._d, true); },
    unmounted() { document.removeEventListener('pointerdown', this._d, true); },
    template: `<span class="sfw" @keydown="esc"> <button type="button" class="btn btn-sm btn-white" ref="b" id="sf-btn" title="Moje filtre: uložené filtre" aria-haspopup="true" :aria-expanded="String(open)" :aria-controls="open?'sf-pop':null" @click="toggle"><ic n="star" :s="16"></ic><span class="sfl">Moje filtre</span><small v-if="list.length">{{ A.num(list.length) }}</small></button>
      <div class="sf-pop" id="sf-pop" ref="pop" v-if="open" role="group" aria-label="Moje filtre"><ul v-if="list.length"><li v-for="f in list" :key="f.name"><button type="button" class="sf-use" @click="use(f)"><b class="ell">{{ f.name }}</b><span class="ell sm muted">{{ sum(f) }}</span></button><button type="button" class="icon-btn sq sm" :aria-label="'Zmazať filter '+f.name" @click="del(f)"><ic n="trash" :s="16"></ic></button></li></ul><p class="sm muted" v-else>Zatiaľ nemáte uložený žiadny filter. Nastavte filter a pomenujte ho nižšie.</p>
        <form class="sf-new" @submit.prevent="save"><label class="sr" for="sf-name">Názov filtra</label><input id="sf-name" class="inp sm req" v-model="name" maxlength="40" :placeholder="can?'Názov aktuálneho filtra':'Najprv nastavte filter'" :disabled="!can" :class="{'is-err':err}" :aria-invalid="err?'true':null"><button class="btn btn-sm btn-green" type="submit" :disabled="!can">Uložiť filter</button></form><p class="err" v-if="err" role="alert"><ic n="alert" :s="14"></ic>{{ err }}</p></div></span>`
  };

  /* ---- uložené filtre (localStorage s try/catch, inak len v relácii) ---- */
  const mem = {};
  A.lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } };
  A.lsSet = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* len v relácii */ } };

  /* ---- Zavrieť sprievodcu: s potvrdením pri rozpracovanom stave (tlačidlo aj Esc) ---- */
  A.wizDirty = (kind) => { if (kind === 'nasadit') { const w = S.wiz; return !!(w && !w.done && (w.pl || w.comp.length || w.newSlide || w.places.length)); } if (kind === 'sprava') { const m = S.msgw; return !!(m && !m.done && (m.text.trim() || m.places.length || m.pl || m.group || m.device)); } if (kind === 'zdielanie') { const m = S.shw; return !!(m && !m.done && JSON.stringify(m.g) !== m.base); } return false; };
  A.wizCancel = (kind) => {
    const run = () => { if (kind === 'nasadit') { S.wiz = null; A.go('home'); } else if (kind === 'zdielanie') { S.ctx.perm = 'zdielania'; S.shw = null; A.go('nastavenia-zdielanie'); } else { S.msgw = null; A.go('spravy'); } };
    if (!A.wizDirty(kind)) { run(); return; }
    S.cfm = { title: kind === 'zdielanie' ? 'Zavrieť rozpracované zdieľanie?' : kind === 'nasadit' ? 'Zavrieť rozpracované zverejnenie?' : 'Zavrieť rozpracovanú správu?', text: kind === 'nasadit' ? 'Vybraný obsah, miesta a čas sa zahodia. Na displejoch sa nič nezmení.' : kind === 'zdielanie' ? 'Rozpísané zdieľanie sa zahodí. Nikomu sa nič nezdieľa.' : 'Rozpísaná správa a výber miest sa zahodia. Nič sa nepošle.', ok: 'Zahodiť a zavrieť', cancel: 'Pokračovať', run };
  };

  /* ---- globálne skratky ---- */
  /* 14h2ab (B1, WCAG 2.1.4): jednoznakové skratky (?, /, g + písmeno) sa dajú vypnúť v Pomoci; predvolene zapnuté, pamätá sa v localStorage */
  S.oneKey = A.lsGet('idOneKey', true) !== false;
  A.setOneKey = (v) => { S.oneKey = !!v; A.lsSet('idOneKey', S.oneKey); };
  const typing = (t) => !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
  const modalOpen = () => !!document.querySelector('.confirm-ov,.pal,.sim-ov,.overlay,.drawer');
  let gAt = 0;
  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.isComposing) return; const t = e.target; const nm = S.r.name; const ed = nm === 'studio' || nm === 'snimka' || nm === 'vzor' || nm === 'playlist';
    if (e.altKey && !e.ctrlKey && !e.metaKey && /^Digit[1-5]$/.test(e.code)) { e.preventDefault(); A.go(A.navTo(A.NAV_KEYS[+e.code.slice(5) - 1])); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (S.oneKey && e.key === '?' && !typing(t) && !modalOpen() && !S.palette && !document.getElementById('ed-help') && !S.how) { e.preventDefault(); S.how = true; return; }
    if (S.oneKey && !ed && !typing(t) && !modalOpen() && !S.palette) {
      if (e.key === 'g' && !e.shiftKey) { gAt = Date.now(); return; }
      if (gAt && Date.now() - gAt < 1300 && A.GO_KEYS[e.key]) { gAt = 0; e.preventDefault(); A.go(A.GO_KEYS[e.key][0]); return; }
      gAt = 0;
    }
    /* Esc = Zavrieť formulár (Zverejniť, Správa, Zdieľanie); Enter už nič nespúšťa (jedna obrazovka) */
    if ((nm === 'nasadit' || nm === 'sprava' || nm === 'zdielanie') && !modalOpen() && !S.palette && !S.how && !S.cfm) {
      if (e.key === 'Escape' && !typing(t) && !S.ai && !S.bell && !(t && t.closest && t.closest('.menu-list'))) { const b = document.querySelector('.wz-head .wz-cancel, .wz1 .wz-cancel'); if (b) { e.preventDefault(); b.click(); } }
    }
  });
  A.openHow = (sec, emb) => { S.howSec = typeof sec === 'string' ? sec : null; S.howEmb = !!emb; S.how = true; };

  /* 14h2ab (L06/B8): „Ako na to“ – 4 krátke postupy pre hlavné úlohy, každý s odkazom na príslušnú obrazovku */
  A.HOW = [
    { k: 'nasadit', t: 'Zverejniť obsah – playlisty, snímky…', to: 'nasadit', go: 'Otvoriť Zverejniť obsah', run: () => A.wizStart(), kroky: ['Vyberte obsah (Čo): playlist alebo jednu snímku.', 'Vyberte miesta (Kde): hľadaním, tlačidlom Filtre vedľa hľadania (typ, skupina miest, stav priradenia) alebo na mape; Označiť všetky vyberie všetky nájdené.', 'Zvoľte, kedy sa má obsah zobraziť (Kedy): hneď, alebo naplánujte jeden či viac termínov a opakovanie (každý deň, pracovné dni, raz týždenne, raz mesačne).', 'V Zhrnutí a náhľade si obsah môžete prehrať (Prehrať) – snímky prepnete aj ručne tlačidlami ‹ Predchádzajúca / Ďalšia ›, šípkami ← → alebo klikom na snímku; pri časovaní Ručne sa samy nemenia. Stlačte Zverejniť – obsah sa objaví na vybraných miestach.'] },
    { k: 'sprava', t: 'Rýchla správa', to: 'sprava', go: 'Otvoriť Rýchla správa', run: () => A.msgStart(), kroky: ['Vyberte, komu správa patrí: jedno miesto (hľadaním podľa názvu, nástupišťa alebo SNR), vybrané miesta, miesta s playlistom alebo skupina.', 'Napíšte text alebo vyberte hotový text (vlastné si uložíte cez Nový hotový text), zvoľte prioritu a kde na obrazovke sa správa ukáže (horný pás, dolný pás alebo celá obrazovka). Miesta s reproduktorom môžu správu aj prečítať.', 'Nastavte, dokedy má správa platiť.', 'Stlačte Poslať. Správu môžete kedykoľvek ukončiť v Správach.'] },
    { k: 'playlist', t: 'Vytvoriť nový playlist', to: 'studio-new', go: 'Otvoriť Nový playlist', kroky: ['V Obsahu stlačte Nový playlist a pomenujte ho.', 'Pridajte snímky tlačidlom Nová snímka alebo Zo zoznamu snímok a nastavte, ako dlho sa každá ukáže.', 'Kliknutím na snímku ju otvoríte v editore: obsah a rozloženie upravíte na plátne (Upraviť rozloženie je pod plátnom), trvanie a platnosť v bloku Nastavenia snímky v playliste. Všetko sa uloží naraz pri uložení playlistu.', 'Stlačte Uložiť ako koncept, alebo Uložiť a zverejniť na miestach.'] },
    { k: 'vzor', t: 'Vytvoriť nové rozloženie', to: 'vzor-new', go: 'Otvoriť Nové rozloženie', kroky: ['V Obsahu na záložke Rozloženia stlačte Nové rozloženie a pomenujte ho.', 'Vyberte hotové rozloženie alebo začnite z prázdneho a rozdeľte displej na sekcie.', 'Stlačte Vytvoriť rozloženie. Rozloženie potom vyberiete pri novej snímke.'] },
    { k: 'ukoncit', t: 'Ukončiť priradenie na mieste', to: 'miesta', go: 'Otvoriť Miesta', kroky: ['V Miestach otvorte miesto, ktoré chcete zmeniť.', 'V časovej osi priradení stlačte Ukončiť pri priradení, ktoré beží (naplánované sa ruší).', 'Na mieste sa potom zobrazí predvolený playlist.'] },
    { k: 'predvoleny', t: 'Zmeniť predvolený playlist', to: 'home', go: 'Otvoriť Domov', kroky: ['Na Domove v bloku Predvolený playlist stlačte Vybrať iný predvolený.', 'Vyberte playlist zo zoznamu.', 'Stlačte Nastaviť. Beží na všetkých miestach bez vlastného priradenia.'] },
    { k: 'snimka', t: 'Vytvoriť novú snímku', to: 'snimka-new', go: 'Otvoriť Nová snímka', kroky: ['V Obsahu na záložke Snímky stlačte Nová snímka.', 'Vyberte rozloženie a veľkosť displeja (rozloženie neskôr zmeníte ikonou Vybrať rozloženie v ľavej lište editora).', 'Vyplňte sekcie snímky (text, obrázok, odchody…). Typ Text zobrazí váš text priamo na displeji – písmo sa prispôsobí veľkosti sekcie a text kedykoľvek upravíte.' /* 14S4 (rozh. 121) */, 'Stlačte Uložiť. Snímku potom pridáte do playlistu.'] },
    /* 14k1 (B L10): postupy pre zdieľanie, skupinu miest, zariadenie, dotykový playlist a viac displejov */
    { k: 'skupina', t: 'Vytvoriť skupinu miest', to: 'miesta', go: 'Otvoriť Miesta', kroky: ['V Miestach zaškrtnite miesta v zozname alebo ich označte na mape rámčekom.', 'V lište výberu stlačte Pridať do skupiny.', 'Zadajte názov novej skupiny alebo vyberte existujúcu a potvrďte.', 'Skupinu potom nájdete v menu Miesta › Skupiny a môžete v nej naraz zverejniť obsah.'] },
    { k: 'zdielanie', t: 'Zdieľať displeje s partnerom', to: 'zdielanie-new', go: 'Otvoriť Nové zdieľanie', kroky: ['V Nastaveniach otvorte Zdieľanie a stlačte Nové zdieľanie.', 'Vyberte, komu (nový partner alebo uložený z adresára) a na ktorých zariadeniach zdieľate. Ak má zariadenie viac displejov, môžete zvoliť len niektoré.', 'Zvoľte, čo smie partner robiť: celý displej, len časť plochy alebo ' + D.RS.np + ' v playlistoch. Časť plochy je predvolene sekcia rozloženia (vyberiete rozloženie z kariet a kliknete na sekciu), druhou voľbou je vlastná plocha, ktorá playlist prekryje; nastavíte limity obsahu a čo sa zobrazí, keď partner nič nemá. ' + D.RS.N + ' zdieľate aj priamo v editore playlistu: kliknite na ňu a v časti Zdieľanie zvoľte komu a či celú snímku alebo jej sekciu.', 'Nastavte, kedy zdieľanie platí a ako často sa obsah partnera v ploche zobrazuje (Ukážka dňa to ukáže na časovej osi), a stlačte Uložiť zdieľanie. V zozname zdieľaní vidíte pri každom miesta, kde platí, a tlačidlom Vyskúšať otvoríte playlist, v ktorom ho uvidíte.'] },
    { k: 'zariadenie', t: 'Pridať zariadenie', to: 'nastavenia-zariadenia', go: 'Otvoriť Zariadenia', kroky: ['V Nastaveniach otvorte Zariadenia a stlačte Pridať zariadenie.', 'Zadajte názov, IP adresu a vyberte typ zariadenia.', 'Typ určuje počet displejov, rozlíšenie a rozloženia, ktoré môžete pri tvorbe obsahu použiť.'] },
    { k: 'dotykovy', t: 'Vytvoriť dotykový playlist', to: 'studio-new', go: 'Otvoriť Nový playlist', kroky: ['V Obsahu stlačte Nový playlist a pri type vyberte Dotykový.', 'Pridajte snímky (Nová snímka alebo Zo zoznamu snímok): prvá je vstupná, ďalšie sú podsnímky alebo snímky, na ktoré vedú odkazy z dlaždíc a dotykových plôch.', 'V snímke stlačte Nakresliť dotykovú plochu a potiahnite myšou obdĺžnik (alebo Pridať plochu). V paneli vyberte, čo sa stane po dotyku: Zobraziť podsnímku, Otvoriť web, Prečítať hlasom alebo Prehrať zvuk; dotyk celej sekcie nastavíte v paneli sekcie. Podsnímka sa po nečinnosti (predvolene 30 s) alebo tlačidlom ‹ Späť vráti na svoju snímku.', 'Prepínačom Karty, Pruhy a Mapa si pozrite, ako snímky navzájom na seba odkazujú, tlačidlom Prehrať si dotyky vyskúšajte. Potom stlačte Uložiť ako koncept, alebo Uložiť a zverejniť na miestach.'] },
    { k: 'viacdisplej', t: 'Zverejniť na hornom alebo dolnom displeji', to: 'nasadit', go: 'Otvoriť Zverejniť obsah', run: () => A.wizStart(), kroky: ['Pri Zverejniť vyberte playlist a miesto so zariadením s viacerými displejmi (napríklad stĺp).', 'Blok Na ktorý displej je v časti Kde hneď nad zoznamom miest (vyskúšajte miesto Prešov, Stará tržnica 2) a ukazuje, čo dnes beží na každom displeji. Kliknite na displej v náhľade zariadenia alebo zvoľte Horný, Dolný, Oba.', 'Stlačte Zverejniť. Druhý displej ostane bez zmeny.', 'Pri novom playliste zvoľte Jeden displej, keď má každý displej vlastný playlist (napríklad iný obsah na hornom a dolnom), alebo Všetky displeje zariadenia, keď zariadenie plní jeden playlist – každý displej má v ňom vlastné snímky, zverejní sa naraz na celé zariadenie a strana B obojstranného označníka predvolene zrkadlí stranu A. Na nástenke sú všetky displeje spojené plátno – jeden obraz cez viac displejov.'] }
  ];

  /* ---- „Ako to funguje“ (jediný vstup do pomoci): pojmy, skratky, pomoc k editorom; ukážkové stavy len v #demo ---- */
  S.howSec = null; S.howEmb = false;
  VIEWS['how-dlg'] = {
    computed: {
      gloss() { return Object.values(A.GLOSS); },
      keys() { return A.KEYS; },
      recipes() { return A.HOW; },
      sec() { return S.howSec; },
      eds() { return ['pl', 'sn', 'vz'].map((k) => Object.assign({ k, text: A.edHelp(k, S.howEmb && S.howSec === k) }, A.EDK[k])); }
    },
    mounted() { this.$nextTick(() => { const e = this.sec && document.getElementById('how-ed-' + this.sec); if (e) e.scrollIntoView({ block: 'start' }); }); },
    methods: { close() { S.how = false; S.howSec = null; }, goTo(e, r) { A.nav(e, () => { S.how = false; S.howSec = null; if (r.run) r.run(); else A.go(r.to); }); }, errOn() { S.how = false; S.listErr = true; A.toast('Simulované zlyhanie načítania: zoznamy ukážu chybu so Skúsiť znova.', { kind: 'info' }); }, saveFail() { S.failNext = true; S.how = false; A.toast('Nasledujúce uloženie alebo zverejnenie zlyhá. Uvidíte chybu so Skúsiť znova.', { kind: 'info' }); } },
    template: `<sn-dlg title="Ako to funguje" wide @close="close"><div class="how" id="how-body">
      <h4 aria-level="3">Ako na to</h4><div class="how-r" id="how-recipes"><section v-for="r in recipes" :key="r.k" :id="'how-r-'+r.k"><h5 aria-level="4">{{ r.t }}</h5><ol class="how-eh"><li v-for="(t,i) in r.kroky" :key="i">{{ t }}</li></ol><a class="how-go" v-if="A.hashOk(r.to)" :href="A.href(r.to)" @click="goTo($event,r)">{{ r.go }} ›</a></section></div>
      <h4 aria-level="3">Zvuky a hlásenia</h4><div class="how-snd" id="how-snd"><ul class="how-eh"><li><b>Zvuk</b> pridáte v časti Zvuky tlačidlom Nový zvuk. Je to text, ktorý prečíta hlas, súbor z Galérie alebo nový nahraný súbor.</li><li><b>Hlásenie</b> zaznie vo vozidle pri udalosti, napríklad pri príchode na zastávku. Skladá sa zo zvukov; linka, zastávka, nasledujúca zastávka a cieľ sa dosadia samy. Poradie zmeníte ťahaním za úchyt alebo šípkami hore a dole na úchyte.</li><li><b>Doplnkové hlásenia</b> spúšťa vodič alebo dispečing a sú v skupinách s platnosťou. <b>Infohlásenia</b> sú pre nevidiacich na zastávkach a v info bodoch: povely APEX 1, 2 a 6 z vysielačky alebo HW tlačidlo na zariadení.</li><li>Hlasitosť kanálov, nočný útlm, jazyk a rýchlosť hlasu sú v Nastaveniach, časť Zvuk. Ukážky vo Zvukoch sa prehrajú s touto hlasitosťou. Zvuky otvorí aj <kbd>Alt+6</kbd>.</li></ul><a class="how-go" :href="A.href('zvuky')" @click="goTo($event,{to:'zvuky'})">Otvoriť Zvuky ›</a> <a class="how-go" :href="A.href('nastavenia-zvuk')" @click="goTo($event,{to:'nastavenia-zvuk'})">Otvoriť Nastavenia – Zvuk ›</a></div>
      <h4 aria-level="3">LED tabule, vozidlá a APEX</h4><div class="how-q4" id="how-q4"><ul class="how-eh"><li><b>LED tabuľa</b> sa v editore kreslí ako bodková matica v skutočnom rastri (napríklad 192 × 64 bodov). Ponúka len obsah, ktorý vie zobraziť: text (aj bežiaci), odchody, čas a dátum, obrázok a video; tabuľa vo vozidle namiesto odchodov linku a smer. Čo sa do rastra nezmestí, hlási upozornenie v paneli sekcie. Jednofarebná tabuľa svieti jednou farbou, pri farebnej (RGB) zvolíte farbu textu sekcie.</li><li><b>Vo vozidle</b>: pri zverejnení na vozidlo je v časti Kde tlačidlo „Určiť, kedy sa zobrazí“ – podľa vozidla, skupiny vozidiel, linky, spoja, zastávky alebo oblasti na mape. Oblasť nakreslíte ťahaním alebo zadáte stred a rozmer číslami.</li><li><b>APEX</b> (povely z vysielačky pre nevidiacich): pri zariadení s APEX je v paneli snímky blok so 6 povelmi podľa normy. Upraviť sa dá len text povelu 2; ▶ povel prehrá. Hlasitosť a nočný režim sú v Nastavenia – Zvuk. Čo zariadenie hovorí na mieste vždy, nastavíte v Zvuky – Infohlásenia. V okne Prehrať sú tlačidlá Povel 1 až 6.</li></ul></div>
      <h4 aria-level="3">Účty a oprávnenia</h4><div class="how-acc" id="how-acc"><ul class="how-eh"><li><b>Čo vidíte a čo smiete,</b> určuje váš účet: rola (Pozorovateľ, Dispečer, Editor, Moderátor alebo Administrátor) a rozsah miest. Oboje je hore v pravom menu. Teraz ste prihlásený ako {{ S.me.name }} ({{ A.accLab() }}, {{ A.scopeText().charAt(0).toLowerCase() + A.scopeText().slice(1) }}).</li><li><b>Rozsah miest.</b> Administrátor vidí všetky miesta. Ostatným ich prideľuje administrátor v časti Nastavenia › Zdieľanie › Členovia. S pridelenými miestami vidíte len ich, ich skupiny a obsah, ktorý na nich beží alebo ste ho vytvorili.</li><li><b>Akcia, na ktorú nemáte právo,</b> sa nezobrazí. Hlavné tlačidlo obrazovky ostane zablokované s vysvetlením. Ak otvoríte nedostupnú časť priamo z adresy, ukáže sa Nemáte oprávnenie s tlačidlom späť.</li><li><b>Len na čítanie.</b> Niektoré časti smiete len prezerať, napríklad Zariadenia alebo veľkosť cloudu. Poznáte to podľa štítka Len na čítanie.</li><li><b>Partner</b> nie je rola, ale externý účet – človek alebo organizácia mimo vašej organizácie. Ak je partnerom organizácia, zdieľanie platí pre každého jej aktuálneho člena. Vidí len miesta so svojou plochou, vkladá do nej obsah a posiela ho na schválenie. Schvaľuje administrátor alebo moderátor v časti Nastavenia › Zdieľanie › Na schválenie.</li><li><b>Kto môže čo,</b> ukazuje tabuľka v Nastavenia › Zdieľanie. V prototype účet prepnete kliknutím na rolu v pravom menu.</li></ul></div>
      <h4 aria-level="3">Pojmy</h4><dl class="how-g"><template v-for="g in gloss" :key="g[0]"><dt>{{ g[0] }}</dt><dd>{{ g[1] }}</dd></template></dl>
      <h4 aria-level="3">Klávesové skratky</h4><label class="switch how-ok"><input type="checkbox" id="how-onekey" role="switch" :checked="S.oneKey" @change="A.setOneKey($event.target.checked)"><i></i><span><b>Jednoznakové skratky</b><small>{{ S.oneKey ? 'Zapnuté: ? otvorí pomoc, / vyhľadávanie a g, potom d / o / m / s prejde na obrazovku. Vypnite ich, ak píšete hlasom alebo máte klávesnicu, na ktorej sa klávesy ľahko stlačia omylom.' : 'Vypnuté: ?, / a g nič nespúšťajú. Skratky s Ctrl alebo Alt (Ctrl+K, Alt+1 až Alt+5) fungujú ďalej.' }}</small></span></label><dl class="how-k"><template v-for="k in keys" :key="k[0]"><dt><kbd>{{ k[0] }}</kbd></dt><dd>{{ k[1] }}</dd></template></dl>
      <h4 aria-level="3">Editory</h4><details class="how-ed" v-for="e in eds" :key="e.k" :id="'how-ed-'+e.k" :open="sec===e.k"><summary>{{ e.title }}</summary><ul class="how-eh"><li v-for="(t,i) in e.text" :key="i">{{ t }}</li></ul><dl class="how-k"><template v-for="(t,id) in e.tools" :key="id"><dt><kbd>{{ t.k }}</kbd></dt><dd>{{ t.label }}</dd></template><template v-for="(r,i) in e.more" :key="'m'+i"><dt><kbd>{{ r[0] }}</kbd></dt><dd>{{ r[1] }}</dd></template></dl></details>
      <details class="how-ed" id="how-demo" v-if="S.demo"><summary>Ukážkové stavy (pre prezentáciu prototypu)</summary><p class="sm muted">Vyvolajú chybu, aby ste videli, ako aplikácia obnovu zvláda. Nič sa nikam neposiela.</p><div class="row g8 wrap"><button type="button" class="btn btn-sm btn-white" id="how-simerr" @click="errOn">Simulovať chybu načítania zoznamov</button><button type="button" class="btn btn-sm btn-white" id="how-simsave" @click="saveFail">Simulovať zlyhanie ďalšieho uloženia</button></div></details>
    </div><div class="dlg-b"><button type="button" class="btn btn-green" id="how-close" data-autofocus @click="close">Zavrieť</button></div></sn-dlg>`
  };
})();

