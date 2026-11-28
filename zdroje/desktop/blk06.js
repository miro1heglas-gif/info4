
/* Domov „Čo chcete urobiť?“ a tabuľa Teraz */
(function () {
  window.VIEWS = window.VIEWS || {};
  const VIEWS = window.VIEWS;
  const ill = {
    show: '<svg viewBox="0 0 220 110" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect x="12" y="14" width="46" height="82" rx="4" fill="#231F20"/><rect x="17" y="20" width="36" height="22" fill="#009999"/><rect x="17" y="46" width="36" height="6" fill="#4b5757"/><rect x="17" y="56" width="26" height="6" fill="#4b5757"/><rect x="17" y="68" width="36" height="22" fill="#FF7400"/><path d="M70 55h30" stroke="#008080" stroke-width="3" stroke-linecap="round"/><path d="M94 47l8 8-8 8" fill="none" stroke="#008080" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="140" cy="38" r="8" fill="#008080"/><circle cx="178" cy="62" r="8" fill="#008080"/><circle cx="154" cy="82" r="8" fill="#008080"/><path d="M112 98c20-8 30-40 36-52M150 44l22 16M174 70l-14 8" stroke="#8ba5a4" stroke-width="2" fill="none" stroke-dasharray="3 4"/></svg>',
    now: '<svg viewBox="0 0 220 110" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect x="10" y="10" width="200" height="90" rx="4" fill="#e3ecec"/><path d="M10 70c40-30 70 10 110-14s60-6 90-18v60H10z" fill="#cfe3ee"/><g fill="#231F20"><rect x="40" y="26" width="26" height="40" rx="3"/><rect x="100" y="30" width="26" height="40" rx="3"/><rect x="160" y="22" width="26" height="40" rx="3"/></g><rect x="44" y="30" width="18" height="12" fill="#009999"/><rect x="104" y="34" width="18" height="12" fill="#FF7400"/><rect x="164" y="26" width="18" height="12" fill="#D00000"/><circle cx="173" cy="68" r="9" fill="#D00000"/><path d="M173 63v6M173 72v.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    msg: '<svg viewBox="0 0 220 110" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect x="14" y="16" width="130" height="54" rx="6" fill="#231F20"/><path d="M40 70l-6 20 24-20z" fill="#231F20"/><rect x="28" y="30" width="98" height="8" fill="#FFC89A"/><rect x="28" y="44" width="70" height="6" fill="#8a9696"/><rect x="28" y="55" width="50" height="6" fill="#8a9696"/><g fill="#008080"><rect x="156" y="30" width="46" height="70" rx="4"/></g><rect x="161" y="36" width="36" height="14" fill="#fff" opacity=".9"/><rect x="161" y="56" width="36" height="6" fill="#fff" opacity=".55"/><rect x="161" y="66" width="24" height="6" fill="#fff" opacity=".55"/></svg>',
    make: '<svg viewBox="0 0 220 110" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect x="16" y="12" width="58" height="86" rx="4" fill="#fff" stroke="#8ba5a4" stroke-width="2"/><rect x="22" y="18" width="46" height="16" fill="#009999"/><rect x="22" y="38" width="46" height="26" fill="#FF7400" opacity=".85"/><rect x="22" y="68" width="46" height="24" fill="#231F20"/><g stroke="#8ba5a4" stroke-width="2" fill="#fff"><rect x="96" y="28" width="30" height="54" rx="3"/><rect x="132" y="28" width="30" height="54" rx="3"/><rect x="168" y="28" width="30" height="54" rx="3"/></g><path d="M96 92h102" stroke="#008080" stroke-width="3"/><path d="M108 55h6M144 55h6M180 55h6" stroke="#008080" stroke-width="3" stroke-linecap="round"/></svg>'
  };
  VIEWS['v-home'] = {
    data() { return { ill, allAtt: false, pdlg: false, pick0: 0 }; },
    computed: {
      att() { S.v; S.tick; return A.attention(); },
      attShown() { return this.allAtt ? this.att : this.att.slice(0, 2); }, /* 14g2 (A08): karta pozornosti max 2 riadky + Zobraziť všetko */
      attCls() { const k = this.att.map((a) => a.k); return k.includes('r') ? 'sev-r' : k.length ? 'sev-o' : 'sev-g'; },
      st() { S.v; return A.stats(); },
      kpis() {
        const s = this.st; const go = (st) => () => { S.ctx.places = { st }; A.go('miesta'); };
        return [['Miesta s playlistom', s.run, 'run', 'Beží na displeji', go('run'), 'g'], ['Čakajú na obsah', s.wait, 'wait', 'Priradený playlist ešte nie je zverejnený alebo vypršal', go('wait'), 'o'], ['Expiruje do 7 dní', s.soon, 'soon', 'Obsah čoskoro skončí', go('soon'), 'r'], ['Bez priradenia', s.none, 'none', 'Beží tam predvolený playlist', go('none'), 'n']].map(([l, n, k, h, run, c]) => ({ l, n, k, h, run, c }));
      },
      def() { S.v; return S.playlists.find((p) => p.def && !p.del); },
      defSlide() { return this.def ? A.curSlide(this.def, S.tick) : null; },
      defSlides() { const d = this.def; return d ? d.slides.filter((x) => A.itSl(x) && !x.sub).slice(0, 4).map((x) => ({ n: S.slides[A.itSl(x) - 1].name, sec: x.sec || 15 })) : []; }, /* 14k1 (C 1): zoznam snímok vpravo v karte, aby karta nebola v ľavej tretine s prázdnom vpravo */
      defMore() { const d = this.def; return d ? Math.max(0, d.slides.filter((x) => A.itSl(x) && !x.sub).length - 4) : 0; },
      defPlaces() { return S.places.filter((p) => A.info(p.id).state === 'none').length; },
      pls() { S.v; return S.playlists.filter((p) => !p.del && !p.draft && p.slides.length); },
      tiles() { return [['show', 'pin', 'Zverejniť obsah – playlisty, snímky…', 'Vyberiete obsah, miesta a čas.', 'Vybrať obsah a miesta', true, 'nasadit'], ['now', 'eye', 'Teraz sa zobrazuje', 'Čo sa práve prehráva. Problémy sú navrchu.', 'Pozrieť, čo beží na displejoch', false, 'teraz'], ['msg', 'msg', 'Rýchla správa', 'Komu, text, priorita a platnosť.', 'Poslať správu', false, 'sprava'], ['make', 'layers', 'Vytvoriť alebo upraviť obsah', 'Playlisty, snímky, rozloženia a galéria.', 'Otvoriť obsah', false, 'obsah']].concat(A.isPartner() ? [['make', 'layers', 'Môj obsah', 'Snímky a súbory do vašej plochy. Hotový obsah pošlete na schválenie.', 'Otvoriť môj obsah', false, 'obsah-snimky'], ['now', 'pin', 'Miesta s vašou plochou', 'Kde sa váš obsah zobrazuje.', 'Otvoriť miesta', false, 'miesta']] : []).filter((t) => A.hashOk(t[6])); }, /* 14Q7: dlaždice podľa účtu */
      part() { S.v; return A.isPartner() ? A.partInfo() : null; }
    },
    methods: {
      tt(t) { const i = t.search(/ [(–]/); return i > 0 ? [t.slice(0, i), t.slice(i + 1)] : [t]; }, /* 14P1: zátvorka v názve dlaždice je menším rezom, nech dlaždica ostane 1 riadok nadpisu */
      start(k, to) { if (A.isPartner()) A.go(to); else if (k === 'show') A.wizStart(); else if (k === 'now') A.go('teraz'); else if (k === 'msg') A.msgStart(); else { S.ctx.lib = { seg: S.libSeg || 'playlisty' }; A.go('obsah'); } },
      openDef() { this.pick0 = this.def ? this.def.id : 0; this.pdlg = true; },
      setDef() { const pl = S.playlists.find((p) => p.id === this.pick0); if (!pl || pl.def) return; if (!A.save()) return A.fail('Predvolený playlist', () => this.setDef()); /* audit 22 B8-06 */ const old = S.playlists.find((p) => p.def); S.playlists.forEach((p) => { p.def = false; }); pl.def = true; S.v++; this.pdlg = false; A.toast('Predvolený playlist je „' + pl.name.slice(0, 40) + '“.', { undo: () => { pl.def = false; if (old) old.def = true; S.v++; } }); }
    },
    template: `
<div class="page home">
  <section class="card pad q7-part" v-if="part" aria-labelledby="q7p-h">
    <h2 class="h3" id="q7p-h">Vaše plochy</h2>
    <p class="muted sm">Do týchto plôch vkladáte obsah. {{ part.areas.some(a=>a.appr) ? 'Zobrazí sa až po schválení správcom.' : 'Zobrazí sa hneď po poslaní.' }}</p>
    <empty-state v-if="!part.areas.length" icon="users" title="Teraz nemáte žiadnu aktívnu plochu" text="Zdieľanie je pozastavené alebo jeho čas skončil. Obráťte sa na správcu."></empty-state>
    <ul class="list q7-areas" v-else><li v-for="a in part.areas" :key="a.k"><span class="att-ic k-g"><ic n="layout" :s="18"></ic></span><span class="li-t grow"><b>{{ a.name }}</b><span>{{ a.n===1 ? 'Na 1 mieste' : 'Na ' + a.n + ' miestach' }} ({{ a.where }})</span><small class="muted q7-lim">{{ a.limits.text }} · {{ a.freq.text }}</small></span></li></ul>
    <h3 class="fs-t">Stav schvaľovania</h3>
    <p class="muted sm" v-if="!part.q.length&&!part.done.length" role="status">Zatiaľ ste nič neposlali.</p>
    <ul class="list q7-q" v-else><li v-for="q in part.q" :key="q.id"><span class="li-t grow"><b>{{ q.title }}</b><small class="muted">{{ q.type }} · {{ q.at }}</small></span><st k="planned" text="čaká na schválenie"></st></li><li v-for="(d,i) in part.done" :key="'d'+i"><span class="li-t grow"><b>{{ d.title }}</b><small class="muted">{{ d.at }}<template v-if="d.note"> · {{ d.note }}</template></small></span><st :k="d.res==='ok'?'active':'ended'" :text="d.res==='ok'?'schválené':'zamietnuté'"></st></li></ul>
  </section>
  <section class="card pad att-card" v-if="!part" :class="attCls" aria-labelledby="att-h" :aria-busy="S.listBusy ? 'true' : null">
    <h2 class="h3" id="att-h">Vyžaduje pozornosť<span class="att-n" id="att-n" v-if="att.length&&!S.listErr&&!S.listBusy" :title="A.attLabel()">{{ A.attLabel().replace(' upozornení','').replace(' upozornenia','') }}</span></h2>
    <error-state v-if="S.listErr" title="Upozornenia sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Zobrazené údaje môžu byť zastarané.</error-state>
    <loading-state v-else-if="S.listBusy" :n="2" kind="row"></loading-state>
    <template v-else>
    <p class="note ok att-ok" v-if="!att.length" role="status"><ic n="check" :s="18"></ic><span><b>Všetko beží.</b> Žiadne miesto ani zdroj dát nevyžaduje pozornosť.</span></p>
    <ul class="list" v-else><li v-for="(a,i) in attShown" :key="a.t" class="att" :class="'ak-'+a.k"><span class="att-ic" :class="'k-'+a.k"><ic :n="a.ic" :s="18"></ic></span><span class="li-t grow">{{ a.t }}<help-tip v-if="a.tip" :term="a.tip"></help-tip></span><a class="btn btn-green" v-if="a.b2&&A.hashOk(a.to2)" :href="A.href(a.to2)" @click="A.nav($event,a.run2)">{{ a.b2 }}</a><a class="btn btn-white" v-if="A.hashOk(a.to)" :href="A.href(a.to)" @click="A.nav($event,a.run)">{{ a.b }}</a></li></ul>
    <button type="button" class="linkbtn att-all" id="att-all" v-if="att.length>2" :aria-expanded="allAtt" @click="allAtt=!allAtt">{{ allAtt ? 'Zobraziť menej' : 'Zobraziť všetko (' + att.length + ')' }}</button>
    </template>
  </section>
  <h2 class="home-h2">Čo chcete urobiť?</h2>
  <div class="tiles">
    <div v-for="t in tiles" :key="t[0]" class="tile-w" :class="{'has-acts':t[0]==='make'&&(A.hashOk('studio-new')||A.hashOk('snimka-new'))}"><a class="tile" :class="{primary:t[5]}" :href="A.href(t[6])" @click="A.nav($event,()=>start(t[0],t[6]))"><span class="tile-v" v-html="ill[t[0]]"></span><span class="tile-b"><span class="tile-t">{{ tt(t[2])[0] }}<span class="tile-par" v-if="tt(t[2])[1]">{{ ' ' + tt(t[2])[1] }}</span></span><span class="tile-d">{{ t[3] }}</span><span class="tile-go">{{ t[4] }} <ic n="arr" :s="18"></ic></span></span></a><span class="tile-acts" v-if="t[0]==='make'&&(A.hashOk('studio-new')||A.hashOk('snimka-new'))" role="group" aria-label="Rýchle akcie"><a class="btn btn-ghost" id="home-new-pl" v-if="A.hashOk('studio-new')" :href="A.href('studio-new')" @click="A.nav($event,()=>A.go('studio-new'))"><ic n="plus" :s="16"></ic>Nový playlist</a><a class="btn btn-ghost" id="home-new-sn" v-if="A.hashOk('snimka-new')" :href="A.href('snimka-new')" @click="A.nav($event,()=>A.go('snimka-new'))"><ic n="plus" :s="16"></ic>Nová snímka</a></span></div>
  </div>
  <template v-if="!part">
  <h2 class="h3 sec-h">Štatistiky</h2>
  <error-state v-if="S.listErr" title="Štatistiky sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Zobrazené údaje môžu byť zastarané.</error-state>
  <loading-state v-else-if="S.listBusy" :n="4" kind="row"></loading-state>
  <div class="kpis kpis-c" v-else><a v-for="k in kpis" :key="k.k" class="kpi" :class="['kc-'+k.c, {zero:!k.n}]" :title="k.h" :href="A.href('miesta')" @click="A.nav($event,k.run)" :aria-label="k.l+': '+k.n+'. Otvoriť zoznam miest.'"><span class="kpi-l">{{ k.l }}</span><b class="kpi-n">{{ k.n.toLocaleString('sk-SK') }}</b></a></div>
  <div class="home-cols">
    <section class="card pad defcard">
      <div class="def-hd"><h3 class="h3">Predvolený playlist <help-tip term="predvoleny"></help-tip></h3><div class="row g8 wrap def-act" v-if="def&&(A.hashOk('studio-'+def.id)||A.can('publish'))"><a class="btn btn-green" v-if="A.hashOk('studio-'+def.id)" :href="A.href('studio-'+def.id)" @click="A.nav($event,()=>A.go('studio-'+def.id))"><ic n="edit" :s="18"></ic>Upraviť playlist</a><button class="btn btn-white" id="def-change" v-if="A.can('publish')" @click="openDef">Vybrať iný predvolený</button></div></div>
      <div class="def-row" v-if="def">
        <div class="def-th"><pl-thumb :slide="defSlide" :size="def.size" :key="def.id"></pl-thumb></div>
        <div class="def-b"><div class="def-main"><b class="def-n ell2" :title="def.name">{{ def.name }}</b><span class="muted">{{ A.szTxt(def) }} · {{ A.n(A.plN(def),'snímka') }} · slučka {{ A.dur(A.plSecs(def)) }}</span><p class="muted sm">Zobrazuje sa na miestach bez vlastného priradenia ({{ A.n(defPlaces,'miesto') }}).</p></div>
          <ol class="def-sl" aria-label="Snímky predvoleného playlistu" v-if="defSlides.length"><li v-for="(x,i) in defSlides" :key="i"><span class="def-i" aria-hidden="true">{{ i+1 }}</span><span class="ell" :title="x.n">{{ x.n }}</span><span class="muted tab">{{ x.sec }} s</span></li><li class="def-more muted" v-if="defMore">a ďalších {{ defMore }}</li></ol>
          </div>
      </div>
      <empty v-else icon="star" title="Nie je nastavený predvolený playlist" text="Miesta bez priradenia zostanú prázdne."><button class="btn btn-white" id="def-change" v-if="A.can('publish')" @click="openDef">Nastaviť predvolený</button></empty>
    </section>
  </div>
  </template>
  <sn-dlg v-if="pdlg" title="Vyberte predvolený playlist" @close="pdlg=false">
    <p class="sm muted">Predvolený playlist beží na miestach, ktoré nemajú vlastné priradenie ({{ A.n(defPlaces,'miesto') }}).</p>
    <div class="when-cards one def-pick" role="radiogroup" aria-label="Playlist"><button v-for="(p,pi) in pls" :key="p.id" type="button" class="wcard" role="radio" :aria-checked="pick0===p.id" :class="{on:pick0===p.id}" :data-autofocus="(pls.some(q=>q.id===pick0)?pick0===p.id:pi===0)?'':null" @click="pick0=p.id"><b class="ell">{{ p.name }}</b><small class="muted">{{ A.szTxt(p) }} · {{ A.n(A.plN(p),'snímka') }}<template v-if="p.def"> · teraz predvolený</template></small></button></div>
    <div class="dlg-b"><span class="why grow" id="def-why" v-if="!pick0||(def&&pick0===def.id)" role="status">Vyberte iný playlist, než je teraz predvolený.</span><button type="button" class="btn btn-white" @click="pdlg=false">Zrušiť</button><button type="button" class="btn btn-green" id="def-set" :disabled="!pick0||(def&&pick0===def.id)" :aria-describedby="(!pick0||(def&&pick0===def.id))?'def-why':null" @click="setDef">Nastaviť</button></div>
  </sn-dlg>
</div>`
  };

  VIEWS['v-teraz'] = {
    data() { const c = S.ctx.teraz; delete S.ctx.teraz; /* 14g2 (A06): predvolene Problémy, ak nejaké sú */ return { f: c || (S.places.some((p) => A.isProblem(p.id)) ? 'problem' : 'all'), q: '', per: 24, view: 'cards', at: Date.now(), busy: false }; },
    computed: {
      all() { S.v; return S.places.filter((p) => A.assignsOf(p.id).length || A.isProblem(p.id)); }, /* aj miesto s nedostupným zdrojom dát bez priradenia je problém (jedna definícia, F1) */
      rows() {
        S.v; const f = this.f; const nq = A.nrm(this.q);
        let a = this.all.map((p) => ({ p, i: A.info(p.id) }));
        a = a.filter((x) => f === 'all' || (f === 'problem' && x.i.problem) || (f === 'wait' && (x.i.state === 'notup' || x.i.state === 'expired')) || (f === 'ok' && x.i.state === 'run' && !x.i.problem) || (f === 'run' && x.i.state === 'run') || (f === 'planned' && x.i.state === 'planned') || (f === 'soon' && x.i.soon));
        if (nq) a = a.filter((x) => A.nn(x.p).includes(nq) || (x.i.pl && A.nrm(x.i.pl.name).includes(nq)));
        const rank = (x) => (x.i.problem ? 0 : x.i.soon ? 1 : x.i.state === 'run' ? 2 : 3);
        return a.sort((x, y) => rank(x) - rank(y) || x.p.name.localeCompare(y.p.name, 'sk'));
      },
      counts() { S.v; const c = { all: 0, problem: 0, run: 0, planned: 0, soon: 0, wait: 0, ok: 0 }; this.all.forEach((p) => { const i = A.info(p.id); c.all++; if (i.problem) c.problem++; if (i.state === 'notup' || i.state === 'expired') c.wait++; if (i.state === 'run' && !i.problem) c.ok++; if (i.state === 'run') c.run++; if (i.state === 'planned') c.planned++; if (i.soon) c.soon++; }); return c; },
      shown() { return this.rows.slice(0, this.per); },
      mapPlaces() { return this.rows.map((x) => x.p); },
      narrow() { return S.w < 1250; },
      ago() { const m = Math.floor((S.tick - this.at) / 6e4); return m < 1 ? 'práve teraz' : 'pred ' + m + ' min'; },
      filtered() { return this.f !== 'all' || !!this.q.trim(); }
    },
    watch: { f() { this.per = 24; }, q() { this.per = 24; } },
    methods: {
      refresh() { this.busy = true; setTimeout(() => { this.busy = false; this.at = Date.now(); S.tick = Date.now(); S.v++; }, 450); },
      reset() { this.f = 'all'; this.q = ''; },
      cs(i) { return A.curSlide(i.pl, S.tick); },
      open(p) { A.go('miesta-' + p.id); },
      why(i) { return { notup: 'Priradený playlist čaká na zverejnenie, zatiaľ beží predvolený.', expired: 'Priradenie vypršalo, beží predvolený playlist.', planned: 'Začne ' + (i.plan ? A.rel(i.plan.from) : '') + ', zatiaľ beží predvolený.', none: 'Beží predvolený playlist.' }[i.state] || (i.soon ? 'Expiruje ' + A.rel(i.active.to) + '.' : ''); },
      /* 14i3: zariadenie s viacerými displejmi: stav každého displeja */
      dsum(p) { return A.dispSum(p); },
      cs2(i) { return A.curSlide(i.pl || S.playlists.find((p) => p.def), S.tick); },
      sz2(i) { return (i.pl || S.playlists.find((p) => p.def)).size; },
      pa(p) { const a = A.partAreas ? A.partAreas(p)[0] : null; return a ? 'Plocha partnera: ' + a.partner + ' · ' + A.partK(a.rect).t : ''; } /* 14R3: karta je odkaz na miesto – odkaz do Zdieľania je v paneli miesta */
    },
    template: `
<div class="page wide teraz">
  <seg v-model="f" class="seg-t" panel="tp-main" label="Filter stavu" :items="[['all','Všetky',S.listErr?undefined:counts.all],['problem','Problémy',S.listErr?undefined:counts.problem],['wait','Čakajú na obsah',S.listErr?undefined:counts.wait],['soon','Expiruje do 7 dní',S.listErr?undefined:counts.soon],['planned','Naplánované',S.listErr?undefined:counts.planned]]"></seg>
  <div class="tp" role="tabpanel" id="tp-main" tabindex="-1">
  <div class="tz-sum" role="status" aria-live="polite" aria-label="Stav údajov"><span class="grow"></span><span class="tz-upd muted sm" id="tz-upd">Aktualizované {{ ago }}</span><button type="button" class="btn btn-sm btn-white" id="tz-refresh" :disabled="busy" @click="refresh"><ic n="refresh" :s="16"></ic>Obnoviť</button></div>
  <div class="toolbar">
    <div class="search-in"><ic n="search" :s="16"></ic><input class="inp" type="search" v-model="q" placeholder="Hľadať miesto alebo playlist" aria-label="Hľadať miesto alebo playlist"></div>
    <seg v-if="narrow" v-model="view" label="Zobrazenie" :items="[['cards','Karty'],['map','Mapa']]"></seg>
  </div>
  <error-state v-if="S.listErr" title="Prehľad „Teraz sa zobrazuje“ sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Zobrazené údaje môžu byť zastarané.</error-state>
  <loading-state v-else-if="busy||S.listBusy" :n="6" kind="row"></loading-state>
  <div class="teraz-body" :class="{two:!narrow}" v-else>
    <div class="teraz-list" v-show="!narrow || view==='cards'">
      <p class="muted sm" v-if="f==='problem'">Problémy sú navrchu: čaká na obsah {{ counts.wait }}, nedostupný zdroj dát {{ counts.problem-counts.wait }}.<help-tip term="caka"></help-tip> Kliknutím otvoríte miesto a môžete zmeniť obsah.</p>
      <empty-state v-if="!rows.length&&filtered" icon="search" title="Žiadne miesta na zobrazenie" :q="q.trim()" @reset="reset"></empty-state>
      <empty-state v-else-if="!rows.length" icon="check" title="Žiadne miesta na zobrazenie" text="Zatiaľ žiadne miesto nemá priradený obsah."></empty-state>
      <div class="pcards"><a v-for="x in shown" :key="x.p.id" class="pcard" :class="{bad:x.i.problem}" :href="A.href('miesta-'+x.p.id)" @click="A.nav($event,()=>open(x.p))">
        <span class="pc-th" aria-hidden="true"><pl-thumb :slide="cs2(x.i)" :size="sz2(x.i)"></pl-thumb></span>
        <span class="pc-b"><b class="ell" :title="x.p.name">{{ x.p.name }}</b><span class="ell sm muted" :title="x.i.pl ? x.i.pl.name : ''">{{ x.i.pl ? x.i.pl.name : 'Predvolený playlist' }}</span>
        <span class="row g6"><st :k="x.i.state"></st></span><span class="sm muted" v-if="why(x.i)">{{ why(x.i) }}</span><span class="sm muted ell pc-disp" v-if="A.disps(x.p)" :title="dsum(x.p)">{{ dsum(x.p) }}</span><span class="sm muted ell r3-tpart" v-if="pa(x.p)" :title="pa(x.p)">{{ pa(x.p) }}</span><span class="sm muted ell q4-tveh" v-if="x.i.active&&x.i.active.veh" :title="'Vo vozidle: '+A.vehTxt(x.i.active.veh)">Vo vozidle: {{ A.vehTxt(x.i.active.veh) }}</span><span class="sm bad-t" v-if="x.i.down"><ic n="alert" :s="13"></ic>Zdroj dát nedostupný</span></span>
      </a></div>
      <div class="more" v-if="rows.length>per"><button class="btn btn-white" @click="per+=24">Zobraziť ďalšie ({{ A.num(rows.length-per) }})</button></div>
    </div>
    <div class="teraz-map" v-show="!narrow || view==='map'"><place-map :places="mapPlaces" :limit="400" fit @pick="open"></place-map></div>
  </div>
  </div>
</div>`
  };
})();

