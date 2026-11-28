/* Prepínač režimu aplikácie: Jednoduchý (pôvodná mobilná aplikácia) a Úplný (všetko ako desktop).
   Umiestnenie: Nastavenia › Aplikácia › Režim aplikácie (hlavné miesto), výber pri prvom spustení, výzva pri funkcii, ktorá je len v úplnom režime. */
(function () {
  const { C } = window.MAPP;
  /* obrazovky, ktoré sú len v úplnom režime (tvorba, rozloženia, zvuky, správa systému) */
  const set = () => true;
  M.FULLONLY = { plnew: set, slnew: set, patnew: set, pat: set, snd: set, 'set-ai': set, 'set-src': set, 'set-zdroje': set, 'set-cloud': set, 'set-zdielanie': set, 'set-opravnenia': set, 'set-zariadenia': set, 'set-zvuk': set, group: (p) => !p.id, obsah: (p) => p.seg === 'vzory' };
  M.MODES = {
    simple: { n: 'Jednoduchý', ic: 'phone', s: 'Rýchle úkony v teréne', li: ['Rýchla správa na Domove, história správ vo Viac', 'Úprava playlistov: poradie, trvanie, fotka, zverejnenie', 'Miesta, mapa a čo sa kde zobrazuje', 'Schvaľovanie, galéria a AI asistent'] },
    full: { n: 'Úplný', ic: 'monitor', s: 'Všetko ako v počítači', li: ['Všetko z jednoduchého režimu', 'Tvorba a mazanie playlistov, snímok a rozložení', 'Skupiny miest, zvuky a hlásenia', 'Nastavenia: zdroje dát, zdieľanie, oprávnenia, zariadenia'] }
  };
  M.setMode = (m, quiet) => { if (m !== 'simple' && m !== 'full') return; const old = M.mode; M.mode = m; M.modeChosen = true; if (m === 'simple' && M.tab === 'spravy') { const top = M.st.spravy[M.st.spravy.length - 1]; M.tab = 'home'; if (top.n !== 'spravy') M.st.home.push(top); } try { localStorage.setItem('wz_m2_mode', m); } catch (e) { } if (M.I4 && window.WZ_NOTE) window.WZ_NOTE(M.i4Key());
    if (old !== m && !quiet) A.toast((m === 'full' ? 'Úplný režim: všetko ako v počítači.' : 'Jednoduchý režim: rýchle úkony v teréne.') + ' Zmeníte v Nastaveniach.', { undo: () => M.setMode(old, true), label: 'Vrátiť' }); };
  /* segmentový prepínač s popisom – použitý vo Viac */
  C['m-mode'] = {
    template: `<div><div class="seg mode-seg" role="radiogroup" aria-label="Režim aplikácie"><button v-for="(v,k) in M.MODES" :key="k" type="button" role="radio" :aria-checked="String(M.mode===k)" :class="{on:M.mode===k}" @click="M.setMode(k)"><ic :n="v.ic" :s="18"></ic>{{ v.n }}</button></div>
  <ul class="mode-li"><li v-for="l in M.MODES[M.mode].li" :key="l">{{ l }}</li></ul><p class="xs muted">Čo smiete robiť, určuje vaša rola v oboch režimoch.</p></div>`
  };
  /* výber režimu: pri prvom spustení a z čipu na Domove */
  C['sh-mode'] = {
    props: { p: Object }, data() { return { m: M.mode }; },
    methods: { go() { M.closeSheet(); M.setMode(this.m, this.p.first); if (this.p.first) A.toast((this.m === 'full' ? 'Úplný režim' : 'Jednoduchý režim') + ' je zapnutý. Zmeníte ho v Nastaveniach › Režim aplikácie.', { kind: 'info' }); } },
    template: `<div class="sh-b"><p class="sub mb" v-if="p.first">Aplikáciu môžete používať jednoducho na rýchle úkony v teréne, alebo naplno ako v počítači. Režim kedykoľvek zmeníte v Nastaveniach.</p>
  <div class="col"><button v-for="(v,k) in M.MODES" :key="k" type="button" class="mode-card" :class="{on:m===k}" role="radio" :aria-checked="String(m===k)" @click="m=k"><span class="row"><span class="lic" :class="m===k?'':'n'"><ic :n="v.ic" :s="22"></ic></span><span class="grow"><span class="h3" style="display:block">{{ v.n }} režim</span><span class="xs muted">{{ v.s }}</span></span><span class="rd"></span></span><ul><li v-for="l in v.li" :key="l">{{ l }}</li></ul></button></div>
  <p class="xs muted mt">Režim nemení vaše oprávnenia, len to, čo aplikácia ukazuje.</p></div>
<div class="sh-f"><button class="btn btn-p" @click="go">{{ p.first?'Začať':'Použiť' }} – {{ M.MODES[m].n.toLowerCase() }} režim</button></div>`
  };
  M.openMode = (first) => M.sh('sh-mode', { first: !!first }, first ? 'Ako chcete aplikáciu používať?' : 'Režim aplikácie', first ? M.APP + ' na telefóne' : 'Jednoduchý alebo úplný');
  /* obrazovka, ktorá je len v úplnom režime */
  C['s-modeblock'] = { template: `<div class="pg"><div class="empty"><ic n="monitor" :s="40"></ic><p class="h3">Toto je v úplnom režime</p><p class="sm">Tvorba obsahu, rozloženia, zvuky a nastavenia sú v úplnom režime. Jednoduchý režim je na rýchle úkony v teréne.</p>
  <div class="btns mt" style="justify-content:center"><button class="btn btn-p" @click="M.setMode('full')"><ic n="swap" :s="18"></ic>Prepnúť na úplný režim</button><button class="btn btn-s" @click="M.back()">Späť</button></div></div></div>` };
  /* poznámka na konci zoznamov v jednoduchom režime */
  C['m-fullhint'] = { props: { t: String }, template: `<p class="note mt2" v-if="!M.full()"><ic n="info" :s="16"></ic><span>{{ t }} <button class="lnk" @click="M.setMode('full')">Prepnúť na úplný režim</button></span></p>` };
})();
