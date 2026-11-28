/* Domov, Teraz sa zobrazuje, Miesta (zoznam a mapa), Detail miesta, Skupiny miest, Zverejniť obsah, výber miest a playlistu. */
(function () {
  const { C } = window.MAPP; const reg = M.reg;
  const PER = 40;
  const STATES = [['all', 'Všetky'], ['problem', 'Problémy'], ['wait', 'Čaká na obsah'], ['soon', 'Expiruje do 7 dní'], ['run', 'Beží'], ['notup', 'Čaká na zverejnenie'], ['expired', 'Expirované'], ['planned', 'Naplánované'], ['none', 'Bez priradenia'], ['off', 'Offline']];
  const TYPES5 = [['', 'Všetky typy', null, 'layers'], ['stop', 'Zastávky', null, 'pt_stop'], ['vehicle', 'Vozidlá', null, 'pt_vehicle'], ['info', 'Info body', null, 'pt_info'], ['parking', 'Parkovanie', null, 'pt_parking'], ['charger', 'Nabíjanie', null, 'pt_charger']];
  M.STATES = STATES;
  const prob = (p) => A.info(p.id).problem;
  const sortP = (a, b) => (prob(b) - prob(a)) || a.name.localeCompare(b.name, 'sk');
  const plOf = (p) => { const i = A.info(p.id); return i.pl || (i.pend ? M.pl(i.pend.pl) : i.plan ? M.pl(i.plan.pl) : null); };
  M.plOf = plOf;

  /* ---------- Domov (Info3: prevádzka ako v pôvodnej mobilnej aplikácii – rýchla správa, pozornosť, doručenie, správy a čo beží s akciami priamo na karte) ---------- */
  M.offN = () => S.places.reduce((a, p) => a + (M.offline(p.id) ? 1 : 0), 0);
  M.dlvMine = (d) => !M.isP() && (!A.scoped() || d.ids.some((id) => A.placeOk(id)));
  C['s-home'] = {
    data() { return { attAll: false }; },
    computed: {
      cEd() { return A.can('plEdit') || A.can('plScreens') || A.can('slotFill'); },
      att() { S.v; S.tick; const out = []; const can = A.can('publish');
        A.attention().forEach((a) => {
          if (a.ic === 'alert') { const ids = S.places.filter((p) => ['notup', 'expired'].includes(A.info(p.id).state)).map((p) => p.id); out.push({ k: 'r', ic: 'alert', t: a.t, acts: [['Zobraziť', () => M.goPlaces('wait')]].concat(can ? [[ids.length === 1 ? 'Zverejniť obsah na tomto mieste' : 'Zverejniť obsah na týchto ' + A.loc(ids.length), () => M.go('pub', { places: ids.filter((id) => A.placeAct(id)) }), 1]] : []) }); }
          else if (a.ic === 'db') out.push({ k: 'r', ic: 'db', t: a.t, acts: [[A.can('src') ? 'Opraviť' : 'Zobraziť', () => (A.can('src') ? M.open('viac', 'set-src') : M.goPlaces('problem'))]] });
          else if (a.ic === 'clock') out.push({ k: 'o', ic: 'clock', t: a.t, acts: [['Zobraziť', () => M.goPlaces('soon')]] });
          else if (a.ic === 'msg') out.push({ k: 'b', ic: 'msg', t: a.t, acts: [['Zobraziť', () => M.open('spravy')]] });
        });
        const off = this.off; if (off) out.push({ k: 'o', ic: 'wifioff', t: (off === 1 ? '1 miesto je offline' : M.pn(off, ['miesto je', 'miesta sú', 'miest je']) + ' offline') + ' – obsah a správy sa doručia po pripojení', acts: [['Zobraziť', () => M.goPlaces('off')]] });
        const n = M.bell(); if (n && (A.can('share') || A.can('publish'))) out.unshift({ k: 'o', ic: 'check', t: M.pn(n, ['položka čaká', 'položky čakajú', 'položiek čaká']) + ' na schválenie', acts: [['Schváliť', () => M.open('viac', 'apv'), 1]] });
        M.apv.filter((x) => x.by === S.me.name && x.st === 'ret').forEach((x) => out.unshift({ k: 'o', ic: 'undo', t: 'Playlist „' + x.title + '“ vám vrátili na úpravu: ' + x.note, acts: [['Upraviť', () => M.open('obsah', 'pl', { id: x.pl }), 1]] }));
        return out; },
      st() { S.v; return A.stats(); },
      off() { S.v; return M.offN(); },
      dl() { M.clock; const d = M.dlv.find(M.dlvMine); return d && Date.now() - d.at < 36 * 36e5 ? d : null; },
      dlS() { return this.dl ? M.dlvSum(this.dl) : null; },
      msgs() { S.v; S.tick; return S.messages.filter((m) => M.msgSt(m) === 'active' && M.msgMine(m)).slice(0, 3); },
      nowP() { S.v; S.tick; const sc = (p) => (M.tmpOf(p.id) ? 4 : 0) + (A.info(p.id).problem ? 2 : 0) + (M.offline(p.id) ? 1 : 0); return S.places.filter((p) => A.info(p.id).state !== 'none' || M.tmpOf(p.id)).sort((a, b) => (sc(b) - sc(a)) || a.name.localeCompare(b.name, 'sk')).slice(0, 4); },
      part() { S.v; return M.isP() ? A.partInfo() : null; },
      partQ() { S.v; if (!M.isP()) return []; const gs = S.share.g.filter((g) => g.pid === S.me.partner).map((g) => g.id); return S.share.q.filter((q) => gs.includes(q.g)); },
      partDone() { S.v; if (!M.isP()) return []; const nm = (S.share.g.find((g) => g.pid === S.me.partner) || {}).name; return S.share.done.filter((d) => d.from === nm).slice(0, 4); },
      today() { const d = new Date(); return ['Nedeľa', 'Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota'][d.getDay()] + ' ' + d.getDate() + '. ' + ['januára', 'februára', 'marca', 'apríla', 'mája', 'júna', 'júla', 'augusta', 'septembra', 'októbra', 'novembra', 'decembra'][d.getMonth()]; }
    },
    template: `
<div>
  <div class="hello"><p class="h1">Dobrý deň, {{ M.first() }}</p><p class="sub">{{ today }} · {{ A.scopeText() }}</p></div>
  <div class="pg" style="padding-top:10px">
    <button v-if="A.can('msg')" class="hero" @click="M.go('msgform',{})"><span class="hero-i"><ic n="msg" :s="24"></ic></span><span class="grow"><span class="t" style="display:block">Nová rýchla správa</span><span class="s">Meškanie, odklon, výluka · na displejoch do pár sekúnd</span></span><ic n="chr" :s="22"></ic></button>
    <button v-if="part" class="hero" @click="M.go('partnew',{})"><span class="hero-i"><ic n="plus" :s="24"></ic></span><span class="grow"><span class="t" style="display:block">Pridať obsah do plochy</span><span class="s">Obrázok, video alebo text · ide na schválenie</span></span><ic n="chr" :s="22"></ic></button>
    <div class="qa" v-if="!part"><button v-if="A.can('publish')" class="btn btn-s btn-sm" @click="M.go('pub',{})"><ic n="send" :s="16"></ic>Zverejniť obsah</button><button class="btn btn-s btn-sm" @click="M.go('now')"><ic n="tv" :s="16"></ic>Teraz sa zobrazuje</button></div>

    <template v-if="att.length&&!part"><m-sl label="Vyžaduje pozornosť" :cnt="att.length"></m-sl>
    <div class="card acc-r"><div class="att-i" v-for="(a,i) in (attAll?att:att.slice(0,3))" :key="i"><span class="lic" :class="a.k"><ic :n="a.ic" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">{{ a.t }}</span><span class="acts"><button v-for="b in a.acts" :key="b[0]" class="btn btn-sm" :class="b[2]?'btn-p':'btn-s'" @click="b[1]()">{{ b[0] }}</button></span></span></div><button class="more-row" v-if="att.length>3&&!attAll" @click="attAll=true">Zobraziť ďalšie ({{ att.length-3 }})</button></div></template>

    <template v-if="dl"><m-sl label="Stav doručenia" link="História" @link="M.go('dlvs')"></m-sl>
    <div class="list"><button class="mli dlvc" @click="M.go('dlv',{id:dl.id})"><span class="lic" :class="{ok:'',send:'b',wait:'o'}[dlS.st]"><ic :n="dlS.st==='send'?'refresh':dlS.st==='wait'?'clock':'check'" :s="22"></ic></span><span class="grow"><span class="s" style="display:block">{{ M.DKIND[dl.kind] }} · {{ M.when(dl.at) }}</span><span class="t ell2" style="display:block">{{ dl.name }}</span><span class="bar" style="margin:8px 0 6px"><i :style="{width:(dlS.ok/Math.max(1,dlS.n)*100)+'%'}"></i></span><span class="s" style="display:block">{{ dlS.t }}</span></span><ic class="chev" n="chr" :s="20"></ic></button></div></template>

    <template v-if="part"><m-sl label="Moja plocha"></m-sl>
      <div class="list"><div class="mli" v-for="a in part.areas" :key="a.k"><span class="lic"><ic n="layout" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">{{ a.name }} · {{ a.size }}</span><span class="s" style="display:block">{{ a.where }}</span><span class="s2" style="display:block">{{ a.limits.text }}{{ a.until?' · do '+a.until:'' }}</span></span></div></div>
      <m-sl label="Čaká na schválenie" :cnt="partQ.length"></m-sl>
      <div class="list" v-if="partQ.length"><div class="mli" v-for="q in partQ" :key="q.id"><span class="lic o"><ic n="clock" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">{{ q.title }}</span><span class="s">{{ q.type }} · {{ q.at }}</span></span><st k="planned" text="Čaká"></st></div></div>
      <p class="sub" v-else>Nič nečaká na schválenie.</p>
      <template v-if="partDone.length"><m-sl label="Vybavené"></m-sl><div class="list"><div class="mli" v-for="(d,i) in partDone" :key="i"><span class="grow"><span class="t" style="display:block">{{ d.title }}</span><span class="s">{{ d.at }}<template v-if="d.note"> · {{ d.note }}</template></span></span><st :k="d.res==='ok'?'ok':'down'" :text="d.res==='ok'?'Schválené':'Zamietnuté'"></st></div></div></template>
    </template>

    <template v-if="msgs.length"><m-sl label="Práve zobrazené správy" :cnt="msgs.length" link="Všetky" @link="M.open('spravy')"></m-sl>
      <div class="list"><div class="mli" v-for="m in msgs" :key="m.id" style="align-items:flex-start"><span class="lic" :class="{info:'b',warn:'o',alert:'r'}[m.prio]"><ic :n="M.PRI[m.prio][1]" :s="20"></ic></span><span class="grow"><button class="lnk0 t ell2" @click="M.go('msg',{id:m.id})">{{ m.text }}</button><span class="s" style="display:block">{{ m.to }} · {{ m.open?'kým ju nezrušíte':'do '+M.when(m.until) }}</span><span class="acts" v-if="M.msgCanEnd(m)"><button class="btn btn-s btn-sm" @click="M.go('msgform',{edit:m.id})"><ic n="edit" :s="16"></ic>Upraviť</button><button class="btn btn-d btn-sm" @click="M.msgEnd(m)"><ic n="ban" :s="16"></ic>Ukončiť</button></span></span></div></div>
    </template>

    <template v-if="!part"><m-sl label="Čo sa teraz prehráva" link="Všetko" @link="M.go('now')"></m-sl>
      <div class="list"><div class="mli nowc" v-for="x in nowP" :key="x.id" role="group" :aria-label="x.name"><button class="nowc-h" @click="M.open('miesta','place',{id:x.id})"><m-plthumb :pl="M.plOf(x)" :w="44" :h="78"></m-plthumb><span class="grow"><span class="t" style="display:block">{{ x.name }}</span><span class="s" style="display:block">{{ M.plOf(x)?M.plOf(x).name:A.info(x.id).bad?'Skončil „'+M.pl(A.info(x.id).bad.pl).name+'“':'Nič' }}</span><span class="row wrap" style="margin-top:4px;gap:6px"><st :k="A.info(x.id).problem&&A.info(x.id).state==='run'?'problem':A.info(x.id).state"></st><span class="pill b" v-if="M.tmpOf(x.id)"><ic n="clock" :s="12"></ic>dočasne {{ M.tmpOf(x.id).to?'do '+A.hm(M.tmpOf(x.id).to):'do odvolania' }}</span><span class="pill o" v-if="M.offline(x.id)"><ic n="wifioff" :s="12"></ic>offline</span></span></span><ic class="chev" n="chr" :s="20"></ic></button>
        <span class="acts" v-if="M.pubOk(x.id)||(M.plOf(x)&&cEd)"><button v-if="M.pubOk(x.id)" class="btn btn-p btn-sm" @click="M.openSwitch({place:x.id})"><ic n="swap" :s="16"></ic>Prepnúť playlist</button><button v-if="M.plOf(x)&&cEd" class="btn btn-s btn-sm" @click="M.open('obsah','pl',{id:M.plOf(x).id})"><ic n="edit" :s="16"></ic>Upraviť playlist</button></span></div></div>
      <button class="sumline" @click="M.goPlaces(st.prob?'problem':'all')"><span>Miesta: <b>{{ A.num(st.tot-st.prob) }} z {{ A.num(st.tot) }}</b> bez problému</span><span v-if="off"> · <b>{{ A.num(off) }}</b> offline</span><ic n="chr" :s="16"></ic></button></template>
  </div>
</div>`
  };
  M.goPlaces = (st, type) => { S.ctx.places = { st: st || 'all', type: type || '' }; M.open('miesta'); };
  reg('home', 's-home', 'Domov');

  /* ---------- Vytvoriť obsah (panel) ---------- */
  C['sh-new'] = { template: `<div class="sh-b flush"><div class="list" style="border-radius:0;box-shadow:none">
    <m-li v-if="A.can('plCreate')" ic="layers" t="Nový playlist" s="Názov, displej a snímky" @click="M.closeSheet();M.open('obsah','plnew',{})"></m-li>
    <m-li v-if="A.can('slide')" ic="image" t="Nová snímka" s="Displej, rozloženie a obsah sekcií" @click="M.closeSheet();M.open('obsah','slnew',{})"></m-li>
    <m-li v-if="A.can('slide')" ic="camera" t="Snímka z fotky" s="Odfotíte alebo vyberiete fotku z telefónu" @click="M.closeSheet();M.open('obsah','slnew',{photo:1})"></m-li>
    <m-li v-if="A.can('pattern')" ic="layout" t="Nové rozloženie" s="Rozdelenie displeja na sekcie" @click="M.closeSheet();M.open('obsah','patnew',{})"></m-li>
    <m-li v-if="A.can('media')" ic="upload" t="Nahrať do galérie" s="Obrázok, video alebo zvuk" @click="M.closeSheet();M.open('obsah','obsah',{seg:'galeria'})"></m-li>
  </div></div>` };

  /* ---------- Teraz sa zobrazuje ---------- */
  C['s-now'] = {
    data() { return { f: 'all', n: PER }; },
    computed: {
      all() { S.v; return S.places.filter((p) => A.info(p.id).state !== 'none').slice().sort(sortP); },
      cnt() { const c = { all: this.all.length, problem: 0, wait: 0, soon: 0, run: 0 }; this.all.forEach((p) => { const i = A.info(p.id); if (i.problem) c.problem++; if (i.state === 'notup' || i.state === 'expired') c.wait++; if (i.soon) c.soon++; if (i.state === 'run') c.run++; }); return c; },
      rows() { return this.f === 'all' ? this.all : this.all.filter((p) => A.placeMatch(p, '', this.f)); }
    },
    watch: { f() { this.n = PER; } },
    template: `<div class="pg">
  <m-chips v-model="f" label="Filter stavu" :items="[['all','Všetky',cnt.all],['problem','Problémy',cnt.problem],['wait','Čaká na obsah',cnt.wait],['soon','Expiruje do 7 dní',cnt.soon],['run','Beží',cnt.run]]"></m-chips>
  <p class="xs muted mb">Aktualizované {{ A.hm(S.tick) }} · problémy sú navrchu</p>
  <div class="list" v-if="rows.length"><button class="mli" v-for="p in rows.slice(0,n)" :key="p.id" @click="M.go('place',{id:p.id})"><m-plthumb :pl="M.plOf(p)" :w="40" :h="70"></m-plthumb><span class="grow"><span class="t" style="display:block">{{ p.name }}</span><span class="s" style="display:block">{{ M.plOf(p)?M.plOf(p).name:'Nič' }}</span><span class="row mt" style="margin-top:4px"><st :k="A.info(p.id).problem&&A.info(p.id).state==='run'?'problem':A.info(p.id).state"></st><span class="pill r" v-if="A.info(p.id).down"><ic n="db" :s="12"></ic>dáta</span></span></span><ic class="chev" n="chr" :s="20"></ic></button>
    <button class="more-row" v-if="rows.length>n" @click="n+=PER">Zobraziť ďalšie ({{ A.num(rows.length-n) }})</button></div>
  <m-empty v-else icon="tv" t="Nič tu nie je" s="Pre tento filter nie je žiadne miesto."></m-empty>
</div>`
  };
  reg('now', 's-now', 'Teraz sa zobrazuje');

  /* ---------- Miesta ---------- */
  C['s-places'] = {
    data() { return { v: 'list', q: '', st: 'all', ty: '', n: PER, pick: null }; },
    activated() { this.take(); }, created() { this.take(); },
    computed: {
      base() { S.v; return S.places.filter((p) => (!this.ty || p.type === this.ty) && M.match(this.q, p.name, p.town, p.snr)); },
      cnt() { const c = {}; STATES.forEach(([k]) => (c[k] = 0)); this.base.forEach((p) => { const i = A.info(p.id); c.all++; if (i.problem) c.problem++; if (i.state === 'notup' || i.state === 'expired') c.wait++; if (i.soon) c.soon++; c[i.state]++; if (M.offline(p.id)) c.off++; }); return c; },
      rows() { const r = this.st === 'all' ? this.base : this.st === 'off' ? this.base.filter((p) => M.offline(p.id)) : this.base.filter((p) => A.placeMatch(p, '', this.st)); return r.slice().sort(sortP); },
      groups() { S.v; return A.myGroups(); }
    },
    watch: { q() { this.n = PER; }, st() { this.n = PER; }, ty() { this.n = PER; } },
    methods: { take() { const c = S.ctx.places; if (c) { this.st = c.st || 'all'; this.ty = c.type || ''; this.q = ''; delete S.ctx.places; } } },
    template: `<div class="pg">
  <m-seg v-model="v" label="Zobrazenie" :items="[['list','Zoznam'],['map','Mapa']]"></m-seg>
  <div class="mt"><m-srch v-model="q" ph="Hľadať miesto, mesto alebo SNR"></m-srch></div>
  <div class="mt"><m-chips v-model="st" label="Stav" :items="M.STATES.map(s=>[s[0],s[1],cnt[s[0]]])"></m-chips></div>
  <m-chips v-model="ty" label="Typ miesta" :items="[['','Všetky typy',null,'layers'],['stop','Zastávky',null,'pt_stop'],['vehicle','Vozidlá',null,'pt_vehicle'],['info','Info body',null,'pt_info'],['parking','Parkovanie',null,'pt_parking'],['charger','Nabíjanie',null,'pt_charger']]"></m-chips>
  <template v-if="v==='list'">
    <div class="list mb" v-if="!q&&st==='all'&&!ty"><m-li ic="grid" t="Skupiny miest" :s="M.pn(groups.length,['skupina','skupiny','skupín'])" @click="M.go('groups')"></m-li></div>
    <p class="xs muted mb" aria-live="polite">{{ A.n(rows.length,'miesto') }}</p>
    <div class="list" v-if="rows.length"><button class="mli" v-for="p in rows.slice(0,n)" :key="p.id" @click="M.go('place',{id:p.id})"><span class="lic n"><ic :n="M.tyIc(p.type)" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">{{ p.name }}</span><span class="s" style="display:block">{{ M.plOf(p)?M.plOf(p).name:(M.TYL[p.type]+' · SNR '+p.snr) }}</span><span class="row" style="margin-top:4px"><st :k="A.info(p.id).problem&&A.info(p.id).state==='run'?'problem':A.info(p.id).state"></st><span class="pill o" v-if="M.offline(p.id)"><ic n="wifioff" :s="12"></ic>offline</span><span class="pill" v-if="A.scoped()&&!A.placeAct(p)">len na čítanie</span></span></span><ic class="chev" n="chr" :s="20"></ic></button>
      <button class="more-row" v-if="rows.length>n" @click="n+=PER">Zobraziť ďalšie ({{ A.num(rows.length-n) }})</button></div>
    <m-empty v-else icon="pin" t="Žiadne miesto" s="Skúste iné hľadanie alebo filter."><button class="btn btn-s" @click="q='';st='all';ty=''">Zrušiť filtre</button></m-empty>
  </template>
  <template v-else><m-map :places="rows" @pick="pick=$event"></m-map>
    <div class="legend"><span><i style="background:#009999"></i>Beží</span><span><i style="background:#FF7400"></i>Čaká na zverejnenie</span><span><i style="background:#D00000"></i>Expirovaný / problém</span><span><i style="background:#1240AB"></i>Naplánované</span><span><i style="background:#9AA5A5"></i>Bez priradenia</span></div>
  </template>
</div>`
  };
  reg('miesta', 's-places', 'Miesta', () => A.scoped() ? A.n(S.places.length, 'miesto') + ' vo vašom rozsahu' : '');

  /* mapa: schematická mapa Slovenska z desktopu (hranica, rieky, cesty), zhluky, posun prstom, priblíženie dvoma prstami */
  const KX = 0.66; const SCOL = { run: '#009999', notup: '#FF7400', expired: '#D00000', planned: '#1240AB', none: '#9AA5A5' };
  C['m-map'] = {
    props: { places: Array }, emits: ['pick'],
    data() { return { w: 340, h: 420, clon: 19.7, clat: 48.68, s: 60, s0: 60, pts: new Map(), drag: null, sel: null, moved: false }; },
    mounted() { const r = () => { const b = this.$refs.box; if (!b) return; this.w = b.clientWidth; this.h = b.clientHeight; this.s0 = Math.min(this.w / (5.9 * KX), this.h / 2.05) * 0.96; if (!this._init) { this.s = this.s0; this._init = 1; } }; r(); this._ro = new ResizeObserver(r); this._ro.observe(this.$refs.box); },
    unmounted() { this._ro && this._ro.disconnect(); },
    computed: {
      tf() { return 'translate(' + (this.w / 2 - this.clon * KX * this.s).toFixed(2) + ' ' + (this.h / 2 + this.clat * this.s).toFixed(2) + ') scale(' + (KX * this.s).toFixed(4) + ' ' + (-this.s).toFixed(4) + ')'; },
      land() { const G = window.MGEO; return G.B.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join('') + 'Z'; },
      riv() { return window.MGEO.R.map((r) => r.map((q, i) => (i ? 'L' : 'M') + q[0] + ' ' + q[1]).join('')); },
      road() { return window.MGEO.RD.map((r) => r.map((q, i) => (i ? 'L' : 'M') + q[0] + ' ' + q[1]).join('')); },
      towns() { const k = this.s / this.s0; return D.TOWNS.filter((t) => t.w >= (k > 6 ? 1 : k > 2.5 ? 3 : 6)).map((t) => ({ n: t.name, x: this.sx(t.lon), y: this.sy(t.lat) })).filter((t) => t.x > -20 && t.x < this.w + 20 && t.y > -10 && t.y < this.h + 10); },
      kr() { return this.s / this.s0 < 1.8; },
      cl() { S.v; const CELL = 58, m = new Map(); const ord = { expired: 5, notup: 4, planned: 3, run: 2, none: 1 }; const kr = this.kr && this.places.length > 30;
        for (const p of this.places) { const x = this.sx(p.lon), y = this.sy(p.lat); if (x < -30 || y < -30 || x > this.w + 30 || y > this.h + 30) continue; const k = kr ? p.kraj : Math.floor(x / CELL) + ':' + Math.floor(y / CELL); let c = m.get(k); if (!c) { c = { k, n: 0, x: 0, y: 0, st: 'none', mem: [] }; m.set(k, c); } const i = A.info(p.id); const st = i.problem && i.state === 'run' ? 'expired' : i.state; if (ord[st] > ord[c.st]) c.st = st; c.n++; c.x += x; c.y += y; c.mem.push(p); }
        return [...m.values()].map((c) => Object.assign(c, { x: c.x / c.n, y: c.y / c.n, col: SCOL[c.st], r: c.n === 1 ? 8 : Math.min(20, 10 + Math.log2(c.n) * 2) })); }
    },
    methods: {
      sx(lon) { return this.w / 2 + (lon - this.clon) * KX * this.s; }, sy(lat) { return this.h / 2 - (lat - this.clat) * this.s; },
      zoomAt(f, px, py) { const s2 = Math.max(this.s0 * 0.9, Math.min(this.s0 * 60, this.s * f)); const lon = this.clon + (px - this.w / 2) / (KX * this.s), lat = this.clat - (py - this.h / 2) / this.s; this.s = s2; this.clon = lon - (px - this.w / 2) / (KX * s2); this.clat = lat + (py - this.h / 2) / s2; },
      xy(e) { const r = this.$refs.box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; },
      down(e) { this.$refs.box.setPointerCapture && this.$refs.box.setPointerCapture(e.pointerId); this.pts.set(e.pointerId, this.xy(e)); this.moved = false; this.drag = { d0: this.dist() }; },
      dist() { const v = [...this.pts.values()]; return v.length > 1 ? Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]) : 0; },
      move(e) { if (!this.pts.has(e.pointerId)) return; const old = this.pts.get(e.pointerId), nw = this.xy(e); if (this.pts.size === 1) { const dx = nw[0] - old[0], dy = nw[1] - old[1]; if (Math.abs(dx) + Math.abs(dy) > 2) this.moved = true; this.clon -= dx / (KX * this.s); this.clat += dy / this.s; this.pts.set(e.pointerId, nw); } else { this.pts.set(e.pointerId, nw); const d = this.dist(); if (this.drag && this.drag.d0) { const v = [...this.pts.values()]; this.zoomAt(d / this.drag.d0, (v[0][0] + v[1][0]) / 2, (v[0][1] + v[1][1]) / 2); this.drag.d0 = d; this.moved = true; } } },
      up(e) { this.pts.delete(e.pointerId); if (this.pts.size < 2 && this.drag) this.drag.d0 = 0; },
      wheel(e) { e.preventDefault(); const [x, y] = this.xy(e); this.zoomAt(e.deltaY < 0 ? 1.25 : 0.8, x, y); },
      tap(c) { if (this.moved) return; if (c.n > 1) { this.zoomAt(2.2, c.x, c.y); this.clon = this.clon + (c.x - this.w / 2) / (KX * this.s) * 0; const lon = c.mem.reduce((a, p) => a + p.lon, 0) / c.n, lat = c.mem.reduce((a, p) => a + p.lat, 0) / c.n; this.clon = lon; this.clat = lat; } else { this.sel = c.mem[0]; this.$emit('pick', c.mem[0]); } },
      reset() { this.s = this.s0; this.clon = 19.7; this.clat = 48.68; }
    },
    template: `<div class="mapbox" ref="box" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @wheel="wheel" role="application" aria-label="Mapa miest. Ťuknutím na zhluk sa priblíži, na miesto sa ukáže jeho karta.">
  <svg :viewBox="'0 0 '+w+' '+h"><g :transform="tf"><path :d="land" class="map-land"></path><path v-for="r in riv" :key="r" :d="r" class="map-riv"></path><path v-for="r in road" :key="r" :d="r" class="map-road"></path></g>
    <g v-if="!(kr&&places.length>30)"><g v-for="t in towns" :key="t.n"><circle :cx="t.x" :cy="t.y" r="2" fill="#7A8785"></circle><text class="map-town" :x="t.x+5" :y="t.y+4">{{ t.n }}</text></g></g>
    <g v-for="c in cl" :key="c.k" @click.stop="tap(c)" style="cursor:pointer"><title>{{ c.n===1?c.mem[0].name:c.n+' miest' }}</title><circle :cx="c.x" :cy="c.y" :r="c.r+4" :fill="c.col" fill-opacity=".25"></circle><circle :cx="c.x" :cy="c.y" :r="c.r" :fill="c.col" :stroke="sel&&c.n===1&&c.mem[0]===sel?'#000':'#fff'" stroke-width="2"></circle><text v-if="c.n>1" :x="c.x" :y="c.y+4.5" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">{{ c.n }}</text></g>
    <g v-if="kr&&places.length>30" aria-hidden="true"><text v-for="c in cl" :key="'l'+c.k" :x="c.x" :y="c.y+c.r+15" text-anchor="middle" class="map-town" style="font-size:11px">{{ (D.KRAJE.find(k=>k.k===c.k)||{}).n }}</text></g>
  </svg>
  <div class="mapctl"><button type="button" aria-label="Priblížiť" @click="zoomAt(1.6,w/2,h/2)"><ic n="plus" :s="22"></ic></button><button type="button" aria-label="Oddialiť" @click="zoomAt(0.62,w/2,h/2)"><ic n="minus" :s="22"></ic></button><button type="button" aria-label="Celé Slovensko" @click="reset"><ic n="expand" :s="20"></ic></button></div>
  <div class="mapcard" v-if="sel" @pointerdown.stop><div class="card pad"><div class="row"><span class="grow"><p class="h3">{{ sel.name }}</p><p class="sub">{{ M.plOf(sel)?M.plOf(sel).name:M.TYL[sel.type] }}</p></span><button class="ibtn" aria-label="Zavrieť kartu" @click="sel=null"><ic n="x" :s="20"></ic></button></div><div class="row mt"><st :k="A.info(sel.id).state"></st><span class="grow"></span><button class="btn btn-p btn-sm" @click="M.go('place',{id:sel.id})">Detail miesta</button></div></div></div>
</div>`
  };

  /* ---------- Detail miesta ---------- */
  C['s-place'] = {
    props: { p: Object },
    computed: {
      pl() { return M.place(this.p.id); },
      i() { S.v; S.tick; return A.info(this.p.id); },
      cur() { S.tick; const pl = M.nowPl(this.p.id); return pl ? { pl, sl: A.plView(pl, A.curSlide(pl)) } : null; },
      list() { S.v; return A.assignsOf(this.p.id); },
      msgs() { S.v; S.tick; return S.messages.filter((m) => ['active', 'planned'].includes(M.msgSt(m)) && M.msgIds(m).includes(this.p.id)); },
      grps() { S.v; return A.myGroups().filter((g) => g.places.includes(this.p.id)); },
      dev() { return (S.devs || []).find((d) => d.place === this.p.id); },
      src() { return S.dataSources.filter((d) => d.place === this.p.id && !d.del); },
      act() { return M.pubOk(this.p.id); },
      rows() { return A.dispRows(this.pl); },
      tmp() { S.v; S.tick; return M.tmpOf(this.p.id); }, back() { S.v; return this.tmp ? M.afterTmp(this.p.id) : null; },
      off() { return M.offline(this.p.id); },
      dls() { M.clock; return M.dlvOf(this.p.id).slice(0, 3); }
    },
    methods: {
      up(a) { if (M.guardOff()) return; a.up = true; S.v++; A.toast('Playlist „' + M.pl(a.pl).name + '“ je zverejnený na tomto mieste.', { undo: () => { a.up = false; S.v++; } }); },
      end(a) { if (a.tmp) return M.revertTmp(a); const u = A.endAssign(a); A.toast('Zobrazovanie playlistu sa ukončilo.', { undo: u }); },
      cancel(a) { const i = S.assignments.indexOf(a); S.assignments.splice(i, 1); S.v++; A.toast('Naplánované priradenie sa zrušilo.', { undo: () => { S.assignments.push(a); S.v++; } }); },
      ext(a) { M.sh('sh-ext', { a }, 'Predĺžiť platnosť', M.pl(a.pl).name); }
    },
    template: `<div class="pg has-foot" v-if="pl">
  <div class="row" style="align-items:flex-start"><span class="lic n"><ic :n="M.tyIc(pl.type)" :s="22"></ic></span><div class="grow"><p class="h2">{{ pl.name }}</p><p class="sub">{{ M.TYL[pl.type] }} · {{ pl.town }} · SNR {{ pl.snr }}<template v-if="pl.plat"> · nástupište {{ pl.plat }}</template></p><div class="row mt" style="margin-top:6px"><st :k="i.state"></st><span class="pill" v-if="A.scoped()&&!A.placeAct(pl)">len na čítanie</span></div></div></div>
  <div class="note o mt" v-if="off"><ic n="wifioff" :s="18"></ic><span>Zariadenie na mieste je offline. Zmeny a správy sa doručia hneď po pripojení.</span></div>
  <div class="note b mt" v-if="tmp"><ic n="clock" :s="18"></ic><span>Dočasne beží „{{ M.pl(tmp.pl).name }}“ {{ tmp.to?'do '+M.when(tmp.to):'do odvolania' }}. Potom sa vráti {{ back?'„'+back.name+'“':'pôvodný plán' }}.<button v-if="act" class="lnk" style="display:block;margin-top:4px" @click="M.revertTmp(tmp)">Vrátiť pôvodný plán teraz</button></span></div>
  <div class="note r mt" v-if="i.down"><ic n="db" :s="18"></ic><span>Zdroj dát miesta nie je dostupný, odchody sa nemusia aktualizovať.<button v-if="A.can('src')" class="lnk" style="display:block;margin-top:4px" @click="M.open('viac','set-src')">Opraviť zdroj dát</button></span></div>

  <m-sl :label="i.state==='run'?'Beží teraz':'Teraz sa zobrazuje'"></m-sl>
  <template v-if="cur"><m-prev :slide="cur.sl" :size="cur.pl.size" :orient="cur.pl.orient" :h="280" live></m-prev>
    <div class="list mt"><m-li :t="cur.pl.name" :s="(cur.pl.def&&i.state!=='run'?'Predvolený playlist · ':'')+A.n(A.plN(cur.pl),'snimka')+' · slučka '+A.dur(A.plSecs(cur.pl))+(i.active&&i.active.to?' · do '+M.when(i.active.to):'')" ic="layers" @click="M.open('obsah','pl',{id:cur.pl.id})"></m-li></div></template>
  <div class="note o" v-else><ic n="alert" :s="18"></ic><span>Na mieste sa nič nezobrazuje.</span></div>
  <div class="note o mt" v-if="i.state==='notup'"><ic n="clock" :s="18"></ic><span>Playlist „{{ M.pl(i.pend.pl).name }}“ čaká na zverejnenie. Kým ho nezverejníte, beží predvolený playlist.</span></div>
  <div class="note r mt" v-if="i.state==='expired'"><ic n="alert" :s="18"></ic><span>Platnosť playlistu „{{ M.pl(i.bad.pl).name }}“ skončila {{ M.when(i.bad.to) }}.</span></div>

  <template v-if="rows"><m-sl label="Displeje zariadenia" :cnt="rows.length"></m-sl><div class="list"><div class="mli" v-for="r in rows" :key="r.i"><span class="lic n"><ic n="monitor" :s="20"></ic></span><span class="grow"><span class="t" style="display:block">{{ r.name }}</span><span class="s">{{ r.inf.pl?r.inf.pl.name:'nič' }}</span></span><st :k="r.inf.state"></st></div></div></template>

  <m-sl label="Kedy sa čo zobrazuje" :cnt="list.length"></m-sl>
  <div class="list" v-if="list.length"><div class="mli" v-for="a in list" :key="a.id" style="align-items:flex-start"><span class="grow"><button class="t lnk" style="text-decoration:none;display:block;text-align:left" @click="M.open('obsah','pl',{id:a.pl})">{{ M.pl(a.pl).name }}</button><span class="s" style="display:block">{{ M.range(a.from,a.to) }}<template v-if="rows"> · {{ A.dispName(pl,a.disp) }}</template></span><span class="row wrap" style="margin-top:6px"><st :k="M.asK[A.asState(a)]" :text="M.asLab[A.asState(a)]"></st><span class="pill b" v-if="a.tmp">dočasné prepnutie</span>
      <template v-if="act"><button v-if="A.asState(a)==='notup'" class="btn btn-p btn-sm" @click="up(a)">Zverejniť</button><button v-if="A.asState(a)==='planned'" class="btn btn-d btn-sm" @click="cancel(a)">Zrušiť</button><button v-if="A.asState(a)==='active'" class="btn btn-s btn-sm" @click="end(a)">{{ a.tmp?'Vrátiť pôvodný':'Ukončiť' }}</button><button v-if="!a.tmp&&(A.asState(a)==='expired'||A.asState(a)==='active')" class="btn btn-s btn-sm" @click="ext(a)">Predĺžiť</button></template></span></span></div></div>
  <p class="sub" v-else>Miesto nemá vlastné priradenie, beží predvolený playlist.</p>
  <div class="list mt" v-if="act"><m-li ic="calendar" t="Naplánovať playlist" s="Od – do, viac miest naraz alebo len pripraviť" @click="M.go('pub',{places:[pl.id]})"></m-li></div>
  <template v-if="dls.length"><m-sl label="Posledné doručenia" :cnt="dls.length"></m-sl><div class="list"><button class="mli" v-for="d in dls" :key="d.id" @click="M.go('dlv',{id:d.id})"><span class="grow"><span class="s" style="display:block">{{ M.DKIND[d.kind] }} · {{ M.when(d.at) }}</span><span class="t ell2" style="display:block">{{ d.name }}</span></span><st :k="M.DST[M.dlvSt(d,pl.id)][0]" :text="M.DSTP(d,M.dlvSt(d,pl.id))"></st></button></div></template>

  <template v-if="msgs.length"><m-sl label="Správy na mieste" :cnt="msgs.length"></m-sl><div class="list"><m-li v-for="m in msgs" :key="m.id" :t="m.text" :s="M.PRI[m.prio][0]+' · '+(M.msgSt(m)==='planned'?'od '+M.when(m.from):'do '+M.when(m.until))" @click="M.open('spravy','msg',{id:m.id})"></m-li></div></template>
  <template v-if="dev||src.length"><m-sl label="Zariadenie a dáta"></m-sl><div class="card pad"><dl class="kv"><template v-if="dev"><dt>Zariadenie</dt><dd>{{ dev.name }} · {{ dev.typ }}</dd><dt>Stav</dt><dd><st :k="dev.on?'ok':'down'" :text="dev.on?'Online':'Offline'"></st></dd><dt>IP adresa</dt><dd>{{ dev.ip }}</dd></template><template v-for="d in src" :key="d.id"><dt>Zdroj dát</dt><dd>{{ d.name }} <st :k="d.status"></st></dd></template></dl></div></template>
  <template v-if="grps.length"><m-sl label="Skupiny" :cnt="grps.length"></m-sl><div class="chips wrap"><button v-for="g in grps" :key="g.id" class="chip" @click="M.go('group',{id:g.id})"><ic n="grid" :s="16"></ic>{{ g.name }}</button></div></template>
  <div class="foot" v-if="act||A.can('msg')"><button v-if="A.can('msg')&&A.placeAct(pl)" class="btn btn-s" @click="M.open('spravy','msgform',{places:[pl.id]})"><ic n="msg" :s="18"></ic>Správa</button><button v-if="act" class="btn btn-p" @click="M.openSwitch({place:pl.id})"><ic n="swap" :s="18"></ic>Prepnúť playlist</button></div>
</div>`
  };
  reg('place', 's-place', (p) => (M.place(p.id) || {}).name || 'Miesto', (p) => 'Detail miesta');

  C['sh-ext'] = { props: { p: Object }, data() { return { k: '7' }; },
    computed: { base() { const a = this.p.a; return Math.max(Date.now(), a.to || Date.now()); } },
    methods: { go() { const a = this.p.a, old = a.to; a.to = this.k === '0' ? 0 : this.base + +this.k * 864e5; S.v++; M.closeSheet(); A.toast(a.to ? 'Platnosť je predĺžená do ' + M.when(a.to) + '.' : 'Playlist sa zobrazuje bez konca.', { undo: () => { a.to = old; S.v++; } }); } },
    template: `<div class="sh-b"><div class="list"><m-opt v-for="o in [['7','O 7 dní'],['30','O 30 dní'],['90','O 90 dní'],['0','Bez konca']]" :key="o[0]" :t="o[1]" :s="o[0]==='0'?'kým ho neukončíte':'do '+M.when(base+o[0]*864e5)" :on="k===o[0]" @pick="k=o[0]"></m-opt></div></div><div class="sh-f"><button class="btn btn-s" @click="M.closeSheet()">Zrušiť</button><button class="btn btn-p" @click="go">Predĺžiť</button></div>` };

  /* ---------- Skupiny miest ---------- */
  C['s-groups'] = {
    computed: { gs() { S.v; return A.myGroups(); } },
    template: `<div class="pg"><p class="sub mb">Skupina je uložený výber miest, napríklad Nemocnice. Použijete ju pri zverejnení obsahu aj pri správe.</p>
  <div class="list" v-if="gs.length"><m-li v-for="g in gs" :key="g.id" ic="grid" :t="g.name" :s="A.n(g.places.length,'miesto')" @click="M.go('group',{id:g.id})"></m-li></div>
  <m-empty v-else icon="grid" t="Žiadne skupiny"></m-empty>
  <button v-if="A.canGroups()&&M.full()" class="btn btn-p btn-bl mt" @click="M.go('group',{id:0})"><ic n="plus" :s="20"></ic>Nová skupina</button></div>`
  };
  reg('groups', 's-groups', 'Skupiny miest');
  C['s-group'] = {
    props: { p: Object }, data() { return { name: '', err: '', n: PER, ids: [] }; },
    created() { const g = this.g; this.name = g ? g.name : ''; this.ids = g ? g.places.slice() : []; },
    computed: { g() { S.v; return this.p.id ? S.groups.find((x) => x.id === this.p.id) : null; }, mine() { return this.g ? A.myGroups().find((x) => x.id === this.g.id) : null; }, can() { return A.canGroups() && M.full(); }, members() { return (this.g ? (this.mine || this.g).places : this.ids).map((id) => M.place(id)).filter(Boolean); } },
    methods: {
      add() { M.sh('sh-places', { sel: this.g ? this.g.places.slice() : this.ids.slice(), done: (ids) => { if (this.g) { const old = this.g.places.slice(); this.g.places = ids; S.v++; A.toast('Členovia skupiny sú upravení (' + A.n(ids.length, 'miesto') + ').', { undo: () => { this.g.places = old; S.v++; } }); } else this.ids = ids; } }, 'Miesta v skupine'); },
      rm(p) { const g = this.g; const i = g.places.indexOf(p.id); g.places.splice(i, 1); S.v++; A.toast('Miesto sa odstránilo zo skupiny.', { undo: () => { g.places.splice(i, 0, p.id); S.v++; } }); },
      save() { const n = this.name.trim(); if (!n) { this.err = 'Zadajte názov skupiny.'; return; } if (S.groups.some((x) => x !== this.g && !x.del && x.name.toLowerCase() === n.toLowerCase())) { this.err = 'Skupina s týmto názvom už existuje.'; return; } this.err = '';
        if (this.g) { const old = this.g.name; if (n !== old) { this.g.name = n; S.v++; A.toast('Skupina je premenovaná.', { undo: () => { this.g.name = old; S.v++; } }); } return; }
        if (!this.ids.length) { this.err = 'Vyberte aspoň jedno miesto.'; return; } const g = { id: Math.max(0, ...S.groups.map((x) => x.id)) + 1, name: n, places: this.ids.slice() }; S.groups.push(g); S.v++; A.toast('Skupina „' + n + '“ je vytvorená.'); M.replace('group', { id: g.id }); },
      del() { M.confirm({ title: 'Zmazať skupinu?', text: 'Skupina „' + this.g.name + '“ sa zmaže. Miesta ani ich obsah sa nezmenia.', ok: 'Zmazať', kind: 'r', run: () => { const g = this.g, i = S.groups.indexOf(g); S.groups.splice(i, 1); S.v++; M.back(); A.toast('Skupina „' + g.name + '“ sa zmazala.', { undo: () => { S.groups.splice(i, 0, g); S.v++; } }); } }); }
    },
    template: `<div class="pg has-foot">
  <label class="fld" v-if="can"><span class="lb req">Názov skupiny</span><input class="inp" :class="{err}" v-model="name" placeholder="Napríklad Nemocnice" @change="g&&save()"><span class="err-t" v-if="err">{{ err }}</span></label>
  <p class="h2" v-else>{{ g&&g.name }}</p>
  <m-sl label="Miesta" :cnt="members.length" :link="can?'Upraviť výber':''" @link="add"></m-sl>
  <div class="list" v-if="members.length"><div class="mli" v-for="p in members.slice(0,n)" :key="p.id"><span class="lic n"><ic :n="M.tyIc(p.type)" :s="20"></ic></span><button class="grow" style="text-align:left" @click="M.go('place',{id:p.id})"><span class="t" style="display:block">{{ p.name }}</span><span class="s">{{ M.stLab[A.info(p.id).state] }}</span></button><button v-if="can&&g" class="ibtn" :aria-label="'Odstrániť zo skupiny: '+p.name" @click="rm(p)"><ic n="x" :s="20"></ic></button></div><button class="more-row" v-if="members.length>n" @click="n+=PER">Zobraziť ďalšie</button></div>
  <m-empty v-else icon="pin" t="Žiadne miesta"><button class="btn btn-s" @click="add">Vybrať miesta</button></m-empty>
  <template v-if="g"><div class="btns mt2"><button v-if="A.can('publish')&&g.places.some(id=>A.placeAct(id))" class="btn btn-p" @click="M.openSwitch({places:g.places.filter(id=>A.placeAct(id))})"><ic n="swap" :s="18"></ic>Prepnúť playlist</button><button v-if="A.can('publish')" class="btn btn-s" @click="M.go('pub',{places:g.places.filter(id=>A.placeAct(id))})"><ic n="calendar" :s="18"></ic>Naplánovať</button><button v-if="A.can('msg')" class="btn btn-s" @click="M.open('spravy','msgform',{group:g.id})"><ic n="msg" :s="18"></ic>Poslať správu</button></div>
    <button v-if="can" class="btn btn-d btn-bl mt2" @click="del"><ic n="trash" :s="18"></ic>Zmazať skupinu</button></template>
  <div class="foot" v-else><button class="btn btn-s" @click="M.back()">Zrušiť</button><button class="btn btn-p" @click="save">Vytvoriť skupinu</button></div>
</div>`
  };
  reg('group', 's-group', (p) => (p.id ? (S.groups.find((x) => x.id === p.id) || {}).name || 'Skupina' : 'Nová skupina'), () => 'Skupina miest');

  /* ---------- výber miest (panel) ---------- */
  C['sh-places'] = {
    props: { p: Object }, data() { return { q: '', st: 'all', g: 0, n: PER, sel: new Set(this.p.sel || []) }; },
    computed: {
      base() { S.v; const gp = this.g ? new Set((A.myGroups().find((x) => x.id === this.g) || { places: [] }).places) : null; return S.places.filter((p) => (this.p.all || A.placeAct(p)) && (!gp || gp.has(p.id)) && A.placeMatch(p, '', this.st) && M.match(this.q, p.name, p.town, p.snr)); },
      gs() { return A.myGroups(); }, c() { return this.sel.size; }
    },
    watch: { q() { this.n = PER; }, st() { this.n = PER; }, g() { this.n = PER; } },
    methods: { tog(id) { const s = new Set(this.sel); s.has(id) ? s.delete(id) : s.add(id); this.sel = s; }, all() { const s = new Set(this.sel); const on = this.base.every((p) => s.has(p.id)); this.base.forEach((p) => (on ? s.delete(p.id) : s.add(p.id))); this.sel = s; }, done() { const ids = [...this.sel]; M.closeSheet(); this.p.done && this.p.done(ids); } },
    template: `<div class="sh-b"><m-srch v-model="q" ph="Hľadať miesto, mesto alebo SNR"></m-srch>
  <div class="mt"><m-chips v-model="st" label="Stav" :items="[['all','Všetky'],['none','Bez priradenia'],['wait','Čaká na obsah'],['run','Beží'],['problem','Problémy']]"></m-chips></div>
  <m-chips v-if="gs.length" v-model="g" label="Skupina" :items="[[0,'Všetky skupiny',null,'grid']].concat(gs.map(x=>[x.id,x.name,x.places.length]))"></m-chips>
  <div class="row mb"><span class="xs muted grow">{{ A.n(base.length,'miesto') }}</span><button class="btn btn-t btn-sm" @click="all" v-if="base.length&&base.length<=5000">{{ base.every(p=>sel.has(p.id))?'Zrušiť výber zobrazených':'Vybrať všetky zobrazené' }}</button></div>
  <div class="list"><m-opt v-for="x in base.slice(0,n)" :key="x.id" multi :on="sel.has(x.id)" :t="x.name" :s="(M.plOf(x)?M.plOf(x).name:M.stLab[A.info(x.id).state])" @pick="tog(x.id)"></m-opt><button class="more-row" v-if="base.length>n" @click="n+=PER">Zobraziť ďalšie ({{ A.num(base.length-n) }})</button></div>
  <p class="sub" v-if="!base.length">Žiadne miesto pre tento filter.</p></div>
  <div class="sh-f"><button class="btn btn-s" @click="sel=new Set()" :disabled="!c">Zrušiť výber</button><button class="btn btn-p" @click="done">Hotovo · {{ A.n(c,'vybrané miesto') }}</button></div>`
  };

  /* ---------- výber playlistu (panel) ---------- */
  C['sh-pl'] = {
    props: { p: Object }, data() { return { q: '', sel: this.p.cur || 0 }; },
    computed: { rows() { S.v; return S.playlists.filter((x) => !x.del && A.plOk(x) && (!this.p.not || x.id !== this.p.not) && M.match(this.q, x.name, x.size)); } },
    methods: { done() { M.closeSheet(); this.p.done && this.p.done(this.sel); } },
    template: `<div class="sh-b"><p class="sub mb" v-if="p.note">{{ p.note }}</p><m-srch v-model="q" ph="Hľadať playlist"></m-srch>
  <div class="list mt"><button v-for="x in rows" :key="x.id" class="mli" :class="{sel:sel===x.id}" role="radio" :aria-checked="String(sel===x.id)" @click="sel=x.id"><m-plthumb :pl="x" :w="36" :h="64"></m-plthumb><span class="grow"><span class="t" style="display:block">{{ x.name }}</span><span class="s">{{ x.size }} · {{ A.n(A.plN(x),'snimka') }} · {{ A.n(A.plStats(x.id).total,'miesto') }}</span></span><ic v-if="sel===x.id" n="check" :s="22" style="color:var(--tealf)"></ic></button></div></div>
  <div class="sh-f"><button class="btn btn-s" @click="M.closeSheet()">Zrušiť</button><button class="btn btn-p" :disabled="!sel" @click="done">Vybrať</button></div>`
  };

  /* ---------- Zverejniť obsah: Čo · Kde · Kedy na jednej obrazovke (ako desktop #nasadit) ---------- */
  C['s-pub'] = {
    props: { p: Object },
    data() { const now = Date.now(); return { pl: this.p.pl || 0, places: (this.p.places || []).slice(), when: 'now', from: Math.ceil(now / 3e5) * 3e5 + 36e5, end: 'none', to: M.sod(now) + 8 * 864e5 - 6e4, mode: 'pub', busy: false, tried: false }; },
    computed: {
      P() { return M.pl(this.pl); },
      f() { return this.when === 'now' ? Date.now() : this.from; }, t() { return this.end === 'none' ? 0 : this.to; },
      conf() { S.v; let ends = 0, rep = 0, same = 0; if (!this.pl || this.mode === 'later') return { ends, rep, same }; this.places.forEach((pid) => A.conflicts(pid, this.f, this.t, 0).forEach((c) => { if (c.a.pl === this.pl) same++; else if (c.kind === 'ends') ends++; else rep++; })); return { ends, rep, same }; },
      why() { if (!this.pl) return 'Vyberte playlist.'; if (!this.places.length) return 'Vyberte aspoň jedno miesto.'; if (this.end === 'date' && this.to <= this.f) return 'Koniec musí byť po začiatku.'; return ''; },
      shown() { return this.places.slice(0, 6).map((id) => M.place(id)).filter(Boolean); }
    },
    methods: {
      pickPl() { M.sh('sh-pl', { cur: this.pl, done: (id) => (this.pl = id) }, 'Čo zverejniť'); },
      pickPl2() { M.sh('sh-places', { sel: this.places, done: (ids) => (this.places = ids) }, 'Kde zverejniť'); },
      go() { this.tried = true; if (this.why || M.guardOff()) return; const n = this.places.length; const run = () => { this.busy = true; setTimeout(() => { this.busy = false; if (!A.save()) return A.fail('Zverejnenie', () => this.go()); const u = A.apply(this.places, this.pl, this.f, this.t, 0, this.mode === 'later'); const nm = this.P.name; const ids = this.places.slice(); M.back();
          const d = this.mode !== 'later' && this.when === 'now' ? M.dlvStart('pub', nm, ids) : null; const o = { undo: () => A.undoApply(u) };
          M.act('pub', (this.mode === 'later' ? 'Pripravil(a) playlist „' : this.when === 'now' ? 'Zverejnil(a) playlist „' : 'Naplánoval(a) playlist „') + nm + '“', A.n(n, 'miesto') + ' · ' + M.range(this.f, this.t), { pl: this.pl, place: n === 1 ? ids[0] : null, dlv: d && d.id });
          if (d) M.dlvToast(d, 'Playlist „' + nm + '“ je zverejnený.', o); else A.toast(this.mode === 'later' ? 'Playlist „' + nm + '“ je pripravený na ' + A.loc(n) + ' a čaká na zverejnenie.' : 'Playlist „' + nm + '“ je naplánovaný na ' + A.loc(n) + ' od ' + M.when(this.f) + '.', o); }, 500); };
        if (n > 100 || this.conf.rep + this.conf.ends) M.confirm({ title: 'Zverejniť na ' + A.n(n, 'miesto') + '?', text: (this.conf.rep ? 'Nahradí ' + M.pn(this.conf.rep, ['priradenie', 'priradenia', 'priradení']) + '. ' : '') + (this.conf.ends ? 'Skráti ' + this.conf.ends + ' priradení, ktoré bežia teraz. ' : '') + 'Zmenu môžete vrátiť v oznámení.', ok: 'Zverejniť', kind: 't', run }); else run(); }
    },
    template: `<div class="pg has-foot">
  <m-sl label="Čo"></m-sl>
  <div class="list"><button class="mli" @click="pickPl"><m-plthumb v-if="P" :pl="P" :w="36" :h="64"></m-plthumb><span v-else class="lic"><ic n="layers" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">{{ P?P.name:'Vybrať playlist' }}</span><span class="s" v-if="P">{{ P.size }} · {{ A.n(A.plN(P),'snimka') }} · slučka {{ A.dur(A.plSecs(P)) }}</span></span><ic class="chev" n="chr" :s="20"></ic></button></div>
  <m-sl label="Kde" :cnt="A.n(places.length,'miesto')"></m-sl>
  <div class="list"><button class="mli" @click="pickPl2"><span class="lic"><ic n="pin" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">{{ places.length?A.n(places.length,'vybrané miesto'):'Vybrať miesta' }}</span><span class="s" v-if="places.length">{{ shown.map(x=>x.name).join(', ') }}{{ places.length>6?' a ďalšie':'' }}</span></span><ic class="chev" n="chr" :s="20"></ic></button></div>
  <m-sl label="Kedy"></m-sl>
  <m-seg v-model="when" label="Začiatok" :items="[['now','Hneď'],['plan','Naplánovať']]"></m-seg>
  <div class="mt" v-if="when==='plan'"><m-dt v-model="from" label="Začiatok" :min="Date.now()"></m-dt></div>
  <div class="mt"><m-seg v-model="end" label="Koniec" :items="[['none','Bez konca'],['date','Do dátumu']]"></m-seg></div>
  <div class="mt" v-if="end==='date'"><m-dt v-model="to" label="Koniec" :min="f"></m-dt></div>
  <m-sl label="Spôsob"></m-sl>
  <div class="list"><m-opt :on="mode==='pub'" t="Zverejniť" :s="when==='now'?'Zobrazí sa na displejoch hneď.':'Zobrazí sa v naplánovanom čase.'" @pick="mode='pub'"></m-opt><m-opt :on="mode==='later'" t="Len pripraviť" s="Priradenie čaká na zverejnenie, displeje sa zatiaľ nezmenia." @pick="mode='later'"></m-opt></div>
  <div class="note o mt" v-if="conf.rep||conf.ends"><ic n="alert" :s="18"></ic><span><template v-if="conf.rep">Nahradí {{ conf.rep }} naplánovaných alebo čakajúcich priradení. </template><template v-if="conf.ends">Skráti {{ conf.ends }} priradení, ktoré bežia teraz.</template></span></div>
  <div class="note mt" v-if="conf.same"><ic n="info" :s="18"></ic><span>Na {{ A.loc(conf.same) }} už tento playlist je; priradenie sa obnoví.</span></div>
  <div class="foot"><span class="why" v-if="tried&&why">{{ why }}</span><button class="btn btn-p" :aria-disabled="why?'true':null" @click="go"><span class="spin" v-if="busy"></span><ic v-else n="send" :s="18"></ic>{{ mode==='later'?'Pripraviť':'Zverejniť' }}{{ places.length?' na '+A.loc(places.length):'' }}</button></div>
</div>`
  };
  reg('pub', 's-pub', 'Zverejniť obsah', () => 'Čo · Kde · Kedy');
})();
