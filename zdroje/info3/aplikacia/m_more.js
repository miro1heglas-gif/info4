/* Viac: účet, Schvaľovanie, Zvuky, Nastavenia (AI, Zdroje dát, Cloud, Zdieľanie, Oprávnenia, Zariadenia, Zvuk), AI asistent, Ako to funguje, hľadanie. */
(function () {
  const { C } = window.MAPP; const reg = M.reg; const clone = (o) => JSON.parse(JSON.stringify(o));
  const ini = (n) => (n || '').split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase();

  /* ---------- Viac ---------- */
  C['s-more'] = {
    computed: { bell() { S.v; return M.bell(); }, setOk() { const t = A.setTabs(); return t.includes('zdroje') || t.includes('zariadenia'); }, dlv() { M.clock; const d = M.dlv.find(M.dlvMine); return d ? M.dlvSum(d).t : ''; } },
    template: `<div class="pg">
  <div class="card pad"><div class="row" style="gap:12px"><span class="lic" style="width:48px;height:48px;font-weight:800;font-size:18px">{{ ini(S.me.name) }}</span><div class="grow"><p class="h3">{{ S.me.name }}</p><p class="sub">{{ A.accLab() }}</p><p class="xs muted">{{ A.scopeText() }}</p></div></div>
    <button class="btn btn-s btn-bl mt" @click="M.sh('sh-acc',{},'Prepnúť účet','Prototyp: ukážkové účty z desktopu')"><ic n="swap" :s="18"></ic>Prepnúť účet</button></div>
  <m-sl label="Prevádzka"></m-sl>
  <div class="list"><m-li ic="tv" t="Teraz sa zobrazuje" s="Čo beží na displejoch, problémy navrchu" @click="M.go('now')"></m-li>
    <m-li v-if="!M.isP()" ic="send" t="Stav doručenia" :s="dlv?dlv:'Kam už dorazila správa alebo playlist'" @click="M.go('dlvs')"></m-li>
    <m-li v-if="!M.isP()" ic="msg" t="Správy" s="Bežiace, naplánované a skončené rýchle správy" @click="M.go('spravy')"></m-li>
    <m-li v-if="bell!==null" ic="check" :t="M.isP()||(!A.can('share')&&!A.can('publish'))?'Moje odoslané na schválenie':'Schvaľovanie'" s="Zmeny playlistov a obsah partnerov" @click="M.go('apv')"><template #r><span class="pill o" v-if="bell">{{ bell }}</span></template></m-li>
    <m-li v-if="A.can('share')" ic="list" t="Záznam aktivít" s="Kto čo zverejnil, prepol, poslal alebo schválil" @click="M.go('log')"></m-li></div>
  <m-sl label="Obsah a miesta"></m-sl>
  <div class="list"><m-li v-if="!M.isP()" ic="image" t="Galéria" s="Fotky, videá a zvuky · nahrať z telefónu" @click="M.go('obsah',{seg:'galeria'})"></m-li>
    <m-li v-if="!M.isP()" ic="grid" t="Skupiny miest" s="Prepnúť playlist alebo poslať správu celej skupine" @click="M.go('groups')"></m-li>
    <m-li v-if="!M.isP()" ic="speaker" t="Hlásenia" s="Zapnúť alebo vypnúť hlásenia pri udalostiach" @click="M.go('snd')"></m-li>
    <m-li ic="spark" t="AI asistent" s="Aj v hlavičke každej obrazovky · pozná, kde práve ste" @click="M.openAi()"></m-li></div>
  <m-sl label="Nastavenia"></m-sl><div class="list"><m-li ic="cog" t="Nastavenia" :s="(M.I4?'Verzia: Info3 · ':'')+'Vzhľad: '+({light:'svetlý',dark:'tmavý',auto:'podľa telefónu'})[M.theme]+' · upozornenia'+(setOk?' · stav systému':'')" @click="M.go('set')"></m-li></div>
  <m-sl label="Pomoc"></m-sl>
  <div class="list"><m-li ic="help" t="Ako to funguje" s="Pojmy a rady k aplikácii" @click="M.go('how')"></m-li></div>
  <m-sl label="Prototyp"></m-sl>
  <div class="list"><m-sw v-model="M.off" t="Simulovať výpadok pripojenia" s="Odosielanie sa zablokuje, úpravy ostanú v telefóne."></m-sw><m-sw v-model="S.failNext" t="Zlyhanie najbližšieho uloženia" s="Ukáže chybové hlásenie so Skúsiť znova."></m-sw></div>
  <p class="ver">{{ M.APP }} · verzia {{ M.VERS }}{{ M.BUILD?' · zostavenie '+M.BUILD.slice(6,8).replace(/^0/,'')+'. '+M.BUILD.slice(4,6).replace(/^0/,'')+'. '+M.BUILD.slice(0,4)+' '+M.BUILD.slice(9,11)+':'+M.BUILD.slice(11,13):'' }}<br>Prevádzka v telefóne, tvorba v počítači · logika a dáta z desktopu Info Designer B v53</p>
</div>`,
    methods: { ini }
  };
  reg('viac', 's-more', 'Viac');
  C['sh-acc'] = { computed: { acc() { return A.accounts(); } }, methods: { desc(a) { if (a.kind === 'partner') return 'Vkladá obsah do svojej plochy a posiela ho na schválenie.'; const r = D.ROLES.find((x) => x.name === a.role); return r ? r.desc : ''; }, go(a) { M.closeSheet(); M.setAcc(a.id); } },
    template: `<div class="sh-b flush"><div class="list" style="border-radius:0;box-shadow:none"><button v-for="a in acc" :key="a.id" class="mli" :class="{sel:a.id===S.me.id}" @click="go(a)"><span class="lic" style="font-weight:800">{{ a.name.split(' ').map(x=>x[0]).join('').slice(0,2) }}</span><span class="grow"><span class="t" style="display:block">{{ a.name }} · {{ A.accLab(a) }}</span><span class="s" style="display:block">{{ desc(a) }}</span><span class="s2">{{ A.scopeText(a) }}</span></span><ic v-if="a.id===S.me.id" n="check" :s="22" style="color:var(--tealf)"></ic></button></div></div>` };

  /* ---------- Schvaľovanie ---------- */
  const qG = (q) => S.share.g.find((g) => g.id === q.g) || { name: '?' };
  M.seedApv = () => { if (M.apv.length) return; const ed = A.accounts().find((a) => a.role === 'Editor'); if (!ed || !ed.places) return; const set = new Set(ed.places); const a = S.assignments.find((x) => set.has(x.place) && A.asState(x) === 'active'); const pl = a && M.pl(a.pl); if (!pl || pl.slides.length < 3) return; const base = M.plSub(pl); const prop = clone(base); prop.slides[0].sec += 10; prop.slides.splice(prop.slides.length - 1, 1); M.apv.push({ id: 'pa1', kind: 'pl', pl: pl.id, title: pl.name, by: ed.name, role: 'Editor', at: Date.now() - 2 * 3600e3, st: 'wait', note: '', prop, base, n: A.plStats(pl.id).total }); };
  C['s-apv'] = {
    data() { return { t: 'wait' }; },
    computed: {
      appr() { return A.can('share') || A.can('publish'); },
      wait() { S.v; const o = []; if (M.isP()) { const gs = S.share.g.filter((g) => g.pid === S.me.partner).map((g) => g.id); S.share.q.filter((q) => gs.includes(q.g)).forEach((q) => o.push({ k: 'q', q })); return o; } if (A.can('share')) S.share.q.forEach((q) => o.push({ k: 'q', q })); M.apv.filter((a) => a.st === 'wait' && (A.can('publish') || a.by === S.me.name)).forEach((a) => o.push({ k: 'a', a })); return o; },
      done() { S.v; const o = []; const nm = M.isP() ? (S.share.g.find((g) => g.pid === S.me.partner) || {}).name : null; if (A.can('share') || M.isP()) S.share.done.filter((d) => !nm || d.from === nm).forEach((d) => o.push({ k: 'd', d })); M.apv.filter((a) => a.st !== 'wait' && (A.can('publish') || a.by === S.me.name)).forEach((a) => o.push({ k: 'a', a })); return o; }
    },
    template: `<div><m-tabs v-model="t" :items="[['wait','Čaká',wait.length||''],['done','Vybavené']]"></m-tabs><div class="pg">
  <template v-if="t==='wait'"><div class="list" v-if="wait.length"><template v-for="x in wait" :key="x.k+(x.q?x.q.id:x.a.id)">
    <button v-if="x.k==='q'" class="mli" @click="M.go('apvd',{q:x.q.id})"><span class="thb" :style="{width:'44px',height:'60px',background:x.q.img?'center/cover url('+x.q.img+')':x.q.sc?x.q.sc:x.q.bg}"></span><span class="grow"><span class="t" style="display:block">{{ x.q.title }}</span><span class="s" style="display:block">Partner: {{ qG(x.q).name }} · {{ x.q.type }}</span><span class="s2">{{ x.q.at }}</span></span><ic class="chev" n="chr" :s="20"></ic></button>
    <button v-else class="mli" @click="M.go('apvd',{a:x.a.id})"><span class="lic b"><ic n="layers" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">Zmeny playlistu „{{ x.a.title }}“</span><span class="s" style="display:block">{{ x.a.by }} ({{ x.a.role }}) · {{ M.diff(x.a.base,x.a.prop).length }} zmien</span><span class="s2">{{ M.when(x.a.at) }} · {{ A.n(x.a.n,'miesto') }}</span></span><ic class="chev" n="chr" :s="20"></ic></button></template></div>
    <m-empty v-else icon="check" t="Nič nečaká na schválenie"></m-empty></template>
  <template v-else><div class="list" v-if="done.length"><template v-for="(x,i) in done" :key="i"><div v-if="x.k==='d'" class="mli"><span class="grow"><span class="t" style="display:block">{{ x.d.title }}</span><span class="s" style="display:block">{{ x.d.from }} · {{ x.d.at }}</span><span class="s2" v-if="x.d.note">„{{ x.d.note }}“</span></span><st :k="x.d.res==='ok'?'ok':'down'" :text="x.d.res==='ok'?'Schválené':'Zamietnuté'"></st></div>
    <button v-else class="mli" @click="M.go('apvd',{a:x.a.id})"><span class="grow"><span class="t" style="display:block">Playlist „{{ x.a.title }}“</span><span class="s" style="display:block">{{ x.a.by }} · {{ x.a.dec||M.when(x.a.at) }}</span><span class="s2" v-if="x.a.note">„{{ x.a.note }}“</span></span><st :k="{ok:'ok',no:'down',ret:'slow',closed:'ended'}[x.a.st]" :text="{ok:'Schválené',no:'Zamietnuté',ret:'Vrátené',closed:'Uzavreté'}[x.a.st]"></st></button></template></div>
    <m-empty v-else icon="check" t="Zatiaľ nič"></m-empty></template>
</div></div>`,
    methods: { qG }
  };
  reg('apv', 's-apv', () => (A.can('share') || A.can('publish') ? 'Schvaľovanie' : 'Moje odoslané'), () => 'Playlisty a obsah partnerov');
  C['s-apvd'] = {
    props: { p: Object },
    computed: {
      q() { S.v; return this.p.q ? S.share.q.find((x) => x.id === this.p.q) : null; }, a() { return this.p.a ? M.apv.find((x) => x.id === this.p.a) : null; },
      pl() { return this.a ? M.pl(this.a.pl) : null; }, ch() { return this.a ? M.diff(this.a.base, this.a.prop) : []; },
      canQ() { return A.can('share') && !!this.q; }, canA() { return this.a && this.a.st === 'wait' && A.can('publish'); },
      g() { return this.q ? qG(this.q) : null; }, places() { return this.pl ? A.plAssigns(this.pl.id).map((x) => M.place(x.place)).filter(Boolean) : []; }
    },
    methods: {
      dec(v) { return v + ' ' + A.meShort() + ', ' + M.when(Date.now()); },
      okQ() { const q = this.q; if (!A.save()) return A.fail('Schválenie', () => this.okQ()); S.share.q.splice(S.share.q.indexOf(q), 1); S.share.done.unshift({ title: q.title, from: qG(q).name, res: 'ok', at: A.fmt(Date.now()), note: '' }); S.v++; M.act('part', 'Schválil(a) obsah partnera', q.title + ' · ' + qG(q).name); M.back(); A.toast('Obsah „' + q.title + '“ je schválený a zobrazí sa podľa nastaveného času.'); },
      noQ() { const q = this.q; M.confirm({ title: 'Zamietnuť obsah partnera?', kind: 'r', ok: 'Zamietnuť', input: { label: 'Dôvod zamietnutia', req: true, err: 'Napíšte dôvod, partner ho uvidí.' }, run: (r) => { S.share.q.splice(S.share.q.indexOf(q), 1); S.share.done.unshift({ title: q.title, from: qG(q).name, res: 'no', at: A.fmt(Date.now()), note: r.trim() }); S.v++; M.act('part', 'Zamietol(a) obsah partnera', q.title + ' · ' + qG(q).name + ' · „' + r.trim() + '“'); M.back(); A.toast('Obsah „' + q.title + '“ je zamietnutý.'); } }); },
      okA() { const a = this.a, pl = this.pl; if (M.guardOff()) return; if (!A.save()) return A.fail('Schválenie', () => this.okA()); const old = M.plSub(pl); const ch = M.diff(a.base, a.prop); Object.assign(pl, clone(a.prop)); a.st = 'ok'; a.dec = this.dec('schválil'); S.v++; M.back();
        const ids = [...new Set(A.plAssigns(pl.id).filter((x) => A.asState(x) === 'active').map((x) => x.place))]; const d = ids.length ? M.dlvStart('pl', pl.name, ids) : null;
        M.act('apv', 'Schválil(a) zmeny playlistu „' + pl.name + '“', a.by + ' · ' + ch.map((x) => x[1]).join(' · '), { pl: pl.id, apv: a.id, diff: ch, dlv: d && d.id });
        const o = { undo: () => { Object.assign(pl, old); a.st = 'wait'; a.dec = ''; S.v++; } }; if (d) M.dlvToast(d, 'Zmeny playlistu „' + pl.name + '“ sú schválené.', o); else A.toast('Zmeny playlistu „' + pl.name + '“ sú schválené.', o); },
      retA() { const a = this.a; M.confirm({ title: 'Vrátiť na úpravu?', kind: 'o', ok: 'Vrátiť', input: { label: 'Čo treba upraviť', req: true, err: 'Napíšte, čo treba upraviť. Autor to uvidí.' }, run: (r) => { a.st = 'ret'; a.note = r.trim(); a.dec = this.dec('vrátil'); S.v++; M.act('apv', 'Vrátil(a) zmeny playlistu „' + a.title + '“ na úpravu', a.by + ' · „' + a.note + '“', { pl: a.pl, apv: a.id }); M.back(); A.toast('Zmeny sú vrátené autorovi na úpravu.'); } }); },
      noA() { const a = this.a; M.confirm({ title: 'Zamietnuť zmeny?', text: 'Playlist ostane v pôvodnom stave.', kind: 'r', ok: 'Zamietnuť', input: { label: 'Dôvod zamietnutia', req: true, err: 'Napíšte dôvod, autor ho uvidí.' }, run: (r) => { a.st = 'no'; a.note = r.trim(); a.dec = this.dec('zamietol'); S.v++; M.act('apv', 'Zamietol(a) zmeny playlistu „' + a.title + '“', a.by + ' · „' + a.note + '“', { pl: a.pl, apv: a.id }); M.back(); A.toast('Zmeny playlistu sú zamietnuté.'); } }); }
    },
    template: `<div class="pg has-foot">
  <template v-if="q"><div class="q-prev" :style="{background:q.img?'center/cover url('+q.img+')':q.sc?q.sc:q.bg,minHeight:'220px'}"><span style="background:rgba(0,0,0,.35);padding:4px 8px">{{ q.txt }}</span></div>
    <div class="card pad mt"><dl class="kv"><dt>Partner</dt><dd>{{ g.name }}</dd><dt>Plocha</dt><dd>{{ (g.area||{}).name||'–' }}</dd><dt>Typ</dt><dd>{{ q.type }}</dd><dt>Trvanie</dt><dd>{{ q.dur?q.dur+' s':'podľa limitu' }}</dd><dt>Poslané</dt><dd>{{ q.at }}{{ q.by?' · '+q.by:'' }}</dd></dl></div>
    <p class="xs muted mt" v-if="g.lim">Limity zdieľania: najviac {{ g.lim.n }} snímok, {{ g.lim.d0 }}–{{ g.lim.d1 }} s.</p>
    <div class="foot" v-if="canQ"><button class="btn btn-d" @click="noQ">Zamietnuť</button><button class="btn btn-p" @click="okQ"><ic n="check" :s="18"></ic>Schváliť</button></div>
    <div class="note b mt" v-else><ic n="clock" :s="18"></ic><span>Čaká na schválenie dopravcom.</span></div></template>
  <template v-else-if="a&&pl"><p class="h2">{{ pl.name }}</p><p class="sub">Navrhol {{ a.by }} ({{ a.role }}) · {{ M.when(a.at) }}</p>
    <div class="note mt" :class="{ok:'',no:'r',ret:'o',closed:''}[a.st]" v-if="a.st!=='wait'"><ic n="info" :s="18"></ic><span>{{ a.dec }}<template v-if="a.note">: „{{ a.note }}“</template></span></div>
    <m-sl label="Zmeny" :cnt="ch.length"></m-sl><div class="list"><div class="mli" v-for="(c,i) in ch" :key="i" style="min-height:48px"><span class="lic" :class="{add:'',rm:'r',edit:'b',ord:'n'}[c[0]]" style="width:32px;height:32px"><ic :n="{add:'plus',rm:'minus',edit:'edit',ord:'move'}[c[0]]" :s="18"></ic></span><span class="grow sm">{{ c[1] }}</span></div></div>
    <m-sl label="Navrhnuté poradie snímok" :cnt="a.prop.slides.length"></m-sl><div class="chips"><span v-for="(x,i) in a.prop.slides" :key="i" style="flex:none;text-align:center"><m-thumb :slide="M.sl(A.itSl(x))" :size="pl.size" :w="48" :h="86"></m-thumb><span class="xs" style="display:block">{{ x.sec }} s</span></span></div>
    <m-sl label="Kde sa zobrazí" :cnt="places.length"></m-sl><p class="sm">{{ places.slice(0,5).map(x=>x.name).join(', ') }}{{ places.length>5?' a ďalšie':'' }}</p>
    <div class="foot" v-if="canA"><button class="btn btn-d btn-sm" @click="noA">Zamietnuť</button><button class="btn btn-s btn-sm" @click="retA">Vrátiť</button><button class="btn btn-p btn-sm" @click="okA"><ic n="check" :s="16"></ic>Schváliť</button></div></template>
  <m-empty v-else icon="check" t="Položka už je vybavená"></m-empty>
</div>`
  };
  reg('apvd', 's-apvd', (p) => (p.q ? 'Obsah partnera' : 'Zmeny playlistu'), () => 'Schvaľovanie');

  /* ---------- Zvuky ---------- */
  const CTX = { line: '5', stop: 'Hlavná stanica', next: 'Námestie SNP', dest: 'Bytčica' };
  const chN = (c) => (D.SND.CH.find((x) => x[0] === c) || [c, c])[1];
  const pN = (p) => D.SND.PH[p] || (S.snd.sounds.find((z) => z.id === p) || {}).name || p;
  C['s-snd'] = {
    data() { return { t: 'ann', q: '' }; },
    computed: { snds() { S.v; return S.snd.sounds.filter((z) => !z.del && M.match(this.q, z.name, z.text, z.no)); }, cT() { return A.can('sndTog'); }, cE() { return A.can('snd'); } },
    methods: {
      chN, pN, st(x, g) { return A.sndState(x, g); },
      play(z) { A.sndPlay(z.id); A.toast('Prehráva sa: ' + z.name, { kind: 'info' }); },
      sayA(a) { const t = A.sndText(a.seq, CTX); A.sndSay(t, { ch: a.ch[0] }); A.toast('Prehráva sa: „' + t + '“', { kind: 'info' }); },
      sayT(t, ch) { A.sndSay(t, { ch: (ch || ['in'])[0] }); A.toast('Prehráva sa: „' + t + '“', { kind: 'info' }); },
      tog(x, v, what) { const o = x.on; x.on = v; S.v++; A.toast((v ? 'Zapnuté: ' : 'Vypnuté: ') + what, { undo: () => { x.on = o; S.v++; } }); },
      openZ(z) { M.sh('sh-snd', { z }, z.name, 'Zvuk č. ' + z.no); }, openA(a) { M.sh('sh-ann', { a }, a.ev, 'Hlásenie pri udalosti'); },
      add() { M.sh('sh-snd', { z: null }, 'Nový zvuk', 'Čítaný text'); }
    },
    template: `<div><m-tabs v-model="t" :items="[['ann','Hlásenia'],['ext','Doplnkové'],['info','Pre nevidiacich']]"></m-tabs><div class="pg" style="padding-bottom:90px">
  <template v-if="t==='lib'"><m-srch v-model="q" ph="Hľadať zvuk"></m-srch><div class="list mt"><div class="mli" v-for="z in snds" :key="z.id"><button class="ibtn" :aria-label="'Prehrať: '+z.name" @click="play(z)"><ic n="play" :s="22"></ic></button><button class="grow" style="text-align:left" @click="openZ(z)"><span class="t" style="display:block">{{ z.no }} · {{ z.name }}</span><span class="s ell" style="display:block">{{ A.sndSrcTxt(z) }}</span></button><ic class="chev" n="chr" :s="20"></ic></div></div>
    <button v-if="cE" class="fab" style="position:fixed;right:max(16px,calc(50% - 244px));bottom:calc(var(--tb-h) + 24px)" @click="add"><ic n="plus" :s="22"></ic>Nový zvuk</button></template>
  <template v-else-if="t==='ann'"><p class="sub mb">Hlásenia sa prehrajú pri udalosti vo vozidle alebo na zastávke. Tu ich zapnete alebo vypnete; zvukovú knižnicu a poradie častí upravíte v počítači.</p><div class="list"><div class="mli" v-for="a in S.snd.ann" :key="a.id" style="align-items:flex-start"><button class="grow" style="text-align:left" @click="openA(a)"><span class="t" style="display:block">{{ a.ev }}</span><span class="s" style="display:block">{{ a.ch.map(chN).join(', ') }} reproduktor</span><span class="chips wrap" style="margin-top:6px;gap:4px"><span class="pill" v-for="(x,i) in a.seq" :key="i" :class="x[0]==='@'?'b':''">{{ pN(x) }}</span></span></button><label class="sw" style="margin-top:4px"><input type="checkbox" role="switch" :aria-label="'Zapnuté: '+a.ev" :checked="a.on" :disabled="!cT" @change="tog(a,$event.target.checked,a.ev)"><i></i></label></div></div></template>
  <template v-else-if="t==='ext'"><template v-for="g in S.snd.extra" :key="g.id"><m-sl :label="g.name" :cnt="M.range(g.from,g.to)"></m-sl><div class="list"><div class="mli" v-for="x in g.items" :key="x.id"><button class="ibtn" :aria-label="'Prehrať: '+x.name" @click="sayT(x.text||x.name,x.ch)"><ic n="play" :s="22"></ic></button><span class="grow"><span class="t" style="display:block">{{ x.name }}</span><span class="s">{{ x.ch.map(chN).join(', ') }} · <st :k="{active:'active',off:'ended',planned:'planned',ended:'ended'}[st(x,g)]" :text="{active:'Beží',off:'Vypnuté',planned:'Naplánované',ended:'Skončené'}[st(x,g)]"></st></span></span><label class="sw"><input type="checkbox" role="switch" :aria-label="'Zapnuté: '+x.name" :checked="x.on" :disabled="!cT" @change="tog(x,$event.target.checked,x.name)"><i></i></label></div></div></template></template>
  <template v-else><p class="sub mb">Infohlásenia pre nevidiacich na tlačidlo (APEX, HW tlačidlo).</p><div class="list"><div class="mli" v-for="x in S.snd.info" :key="x.id"><span class="grow"><span class="t" style="display:block">{{ x.name }}</span><span class="s">{{ A.sndInfoSum(x) }} · {{ x.ctl.map(c=>c.toUpperCase()).join(' + ') }}</span></span><label class="sw"><input type="checkbox" role="switch" :aria-label="'Zapnuté: '+x.name" :checked="x.on" :disabled="!cT" @change="tog(x,$event.target.checked,x.name)"><i></i></label></div></div></template>
</div></div>`
  };
  reg('snd', 's-snd', 'Zvuky a hlásenia');
  C['sh-snd'] = {
    props: { p: Object }, data() { const z = this.p.z; return { name: z ? z.name : '', text: z ? z.text : '', err: '' }; },
    computed: { z() { return this.p.z; }, use() { return this.z ? A.sndUse(this.z.id) : []; }, can() { return A.can('snd'); }, tts() { return !this.z || this.z.src === 'tts'; } },
    methods: {
      save() { if (!this.name.trim()) { this.err = 'Zadajte názov.'; return; } if (this.tts && !this.text.trim()) { this.err = 'Napíšte text, ktorý sa prečíta.'; return; } const z = this.z;
        if (!z) { const n = { id: 's' + A.uid(), no: Math.max(...S.snd.sounds.map((x) => x.no).filter((x) => x < 100)) + 1, name: this.name.trim(), type: 'other', src: 'tts', file: '', text: this.text.trim(), link: '', from: Date.now(), to: 0, on: true }; S.snd.sounds.push(n); S.v++; M.closeSheet(); A.toast('Zvuk č. ' + n.no + ' „' + n.name + '“ je vytvorený.', { undo: () => { S.snd.sounds.splice(S.snd.sounds.indexOf(n), 1); S.v++; } }); return; }
        const old = { name: z.name, text: z.text }; z.name = this.name.trim(); if (this.tts) z.text = this.text.trim(); S.v++; M.closeSheet(); A.toast('Zvuk je uložený.', { undo: () => { Object.assign(z, old); S.v++; } }); },
      test() { A.sndSay(this.text || this.name); },
      del() { const z = this.z; M.closeSheet(); z.del = true; S.v++; A.toast('Zvuk „' + z.name + '“ sa zmazal.', { undo: () => { z.del = false; S.v++; } }); }
    },
    template: `<div class="sh-b"><label class="fld"><span class="lb req">Názov</span><input class="inp" v-model="name" :disabled="!can"></label>
  <label class="fld" v-if="tts"><span class="lb req">Text, ktorý sa prečíta</span><textarea class="inp" v-model="text" :disabled="!can"></textarea></label><p class="sm mt" v-else>{{ A.sndSrcTxt(z) }}</p>
  <button class="btn btn-s btn-sm mt" @click="tts?test():A.sndPlay(z.id)"><ic n="play" :s="16"></ic>Vyskúšať</button><p class="err-t" v-if="err">{{ err }}</p>
  <template v-if="z"><m-sl label="Kde sa používa" :cnt="use.length"></m-sl><div class="list" v-if="use.length"><div class="mli" v-for="(u,i) in use" :key="i" style="min-height:48px"><span class="grow"><span class="s">{{ u.k }}</span><span class="t" style="display:block">{{ u.t }}</span></span></div></div><p class="sub" v-else>Zvuk sa zatiaľ nepoužíva.</p></template></div>
  <div class="sh-f" v-if="can"><button v-if="z&&!use.length" class="btn btn-d" @click="del">Zmazať</button><button class="btn btn-p" @click="save">{{ z?'Uložiť':'Vytvoriť' }}</button></div>`
  };
  C['sh-ann'] = {
    props: { p: Object }, data() { return { seq: this.p.a.seq.slice() }; },
    computed: { a() { return this.p.a; }, can() { return false; }, opts() { return Object.keys(D.SND.PH).map((k) => [k, D.SND.PH[k]]).concat(S.snd.sounds.filter((z) => !z.del && z.type === 'other').map((z) => [z.id, z.no + ' · ' + z.name])); } },
    methods: { pN, add(e) { const v = e.target.value; if (v) this.seq.push(v); e.target.value = ''; }, test() { const t = A.sndText(this.seq, CTX); A.sndSay(t, { ch: this.a.ch[0] }); A.toast('Prehráva sa: „' + t + '“', { kind: 'info' }); }, save() { const a = this.a, old = a.seq.slice(); a.seq = this.seq.slice(); S.v++; M.closeSheet(); A.toast('Hlásenie „' + a.ev + '“ je uložené.', { undo: () => { a.seq = old; S.v++; } }); } },
    template: `<div class="sh-b"><p class="sub">Časti hlásenia sa prehrajú za sebou. Modré časti sa dopĺňajú podľa spoja (linka, zastávka).</p>
  <div class="list mt"><div class="mli" v-for="(x,i) in seq" :key="i" style="min-height:50px"><span class="ord" style="width:22px;font-weight:700;color:var(--ink3)">{{ i+1 }}</span><span class="grow"><span class="pill" :class="x[0]==='@'?'b':''">{{ pN(x) }}</span></span><button v-if="can" class="ibtn" :aria-label="'Odstrániť časť '+(i+1)" :disabled="seq.length<2" @click="seq.splice(i,1)"><ic n="x" :s="20"></ic></button></div></div>
  <label class="fld" v-if="can"><span class="lb">Pridať časť</span><select class="inp" @change="add"><option value="">Vyberte zvuk alebo údaj spoja…</option><option v-for="o in opts" :key="o[0]" :value="o[0]">{{ o[1] }}</option></select></label>
  <p class="note o mt" v-if="(D.SND.LOCK||{})[a.ev]"><ic n="lock" :s="16"></ic><span>Hlásenie pre nevidiacich určuje norma, poradie sa nedá meniť.</span></p><p class="note mt" v-else-if="A.can('snd')"><ic n="monitor" :s="16"></ic><span>Poradie častí hlásenia upravíte v počítači.</span></p>
  <button class="btn btn-s btn-sm mt" @click="test"><ic n="play" :s="16"></ic>Vyskúšať s ukážkovým spojom</button></div>
  <div class="sh-f" v-if="can"><button class="btn btn-s" @click="M.closeSheet()">Zrušiť</button><button class="btn btn-p" @click="save">Uložiť</button></div>`
  };

  /* ---------- Nastavenia ---------- */
  const SETS = [['ai', 'AI asistent', 'spark', 'Návrhy a kontrola textov'], ['zdroje', 'Zdroje dát', 'db', 'Odchody, cestovné poriadky, počasie'], ['cloud', 'Cloudové úložisko', 'upload', 'Veľkosť a záloha galérie'], ['zdielanie', 'Zdieľanie partnerom', 'users', 'Plochy partnerov a schvaľovanie'], ['opravnenia', 'Oprávnenia', 'key', 'Členovia, roly a rozsah miest'], ['zariadenia', 'Zariadenia', 'monitor', 'Displeje, tabule a reproduktory'], ['zvuk', 'Zvuk', 'speaker', 'Kanály, hlasitosť, nočný útlm, hlas']];
  C['s-set'] = { computed: { rows() { const t = A.setTabs(); return SETS.filter((s) => t.includes(s[0]) || (s[0] === 'opravnenia' && A.can('perms'))); },
      sys() { S.v; const t = A.setTabs(); const o = []; const bad = S.dataSources.filter((d) => !d.del && d.status === 'down').length, off = (S.devs || []).filter((d) => !d.on).length;
        if (t.includes('zdroje')) o.push(['zdroje', 'Zdroje dát', 'db', '', 'Odchody, cestovné poriadky, počasie · skontrolovať znova', bad ? bad + ' nedostupné' : '']);
        if (t.includes('zariadenia')) o.push(['zariadenia', 'Zariadenia', 'monitor', '', 'Displeje, tabule a reproduktory · reštart', off ? off + ' offline' : '']); return o; } },
    template: `<div class="pg">
  <m-sl label="Aplikácia"></m-sl>
  <div class="card pad" v-if="M.I4"><p class="h3">Verzia aplikácie</p><p class="xs muted" style="margin:2px 0 10px">Info4 obsahuje pôvodnú mobilnú aplikáciu a Info3 (s dátami a rolami desktopu). Medzi verziami sa údaje nezdieľajú, zdieľa sa len vzhľad.</p><div class="seg" role="radiogroup" aria-label="Verzia aplikácie"><button v-for="t in [['povodna','Pôvodná'],['info3','Info3']]" :key="t[0]" type="button" role="radio" :aria-checked="String(t[0]==='info3')" :class="{on:t[0]==='info3'}" @click="M.switchApp(t[0])">{{ t[1] }}</button></div></div>
  <div class="card pad"><p class="h3">Vzhľad</p><p class="xs muted" style="margin:2px 0 10px">Podľa telefónu sa prepne sám, keď má telefón zapnutý tmavý režim.</p><div class="seg mode-seg c3" role="radiogroup" aria-label="Vzhľad"><button v-for="t in [['light','Svetlý','sun'],['dark','Tmavý','moon'],['auto','Podľa telefónu','phone']]" :key="t[0]" type="button" role="radio" :aria-checked="String(M.theme===t[0])" :class="{on:M.theme===t[0]}" @click="M.setTheme(t[0])"><ic :n="t[2]" :s="18"></ic>{{ t[1] }}</button></div></div>
  <div class="list mt"><m-sw v-model="M.notif.apv" t="Upozorniť na schvaľovanie" s="Keď niečo čaká na vaše schválenie alebo vám zmeny vrátia."></m-sw><m-sw v-model="M.notif.msg" t="Upozorniť na koniec správy" s="Pred koncom platnosti rýchlej správy, ktorú ste poslali."></m-sw><m-sw v-model="M.notif.deliv" t="Upozorniť na nezverejnený obsah" s="Keď miesto čaká na obsah alebo mu expiruje playlist."></m-sw></div>
  <template v-if="sys.length"><m-sl label="Stav systému"></m-sl><div class="list"><m-li v-for="s in sys" :key="s[0]" :ic="s[2]" :t="s[1]" :s="s[4]" @click="M.go('set-'+(s[0]==='zdroje'?'src':s[0]))"><template #r><span class="pill r" v-if="s[5]">{{ s[5] }}</span></template></m-li></div></template>
  <m-fullhint v-if="rows.some(s=>!['zdroje','zariadenia'].includes(s[0]))" t="AI, cloudové úložisko, zdieľanie partnerom, oprávnenia a zvuk sa nastavujú v počítači."></m-fullhint>
</div>` };
  reg('set', 's-set', 'Nastavenia');

  C['s-set-ai'] = { computed: { c() { return S.cfg.ai; }, ed() { return A.can('cfgEdit'); } },
    template: `<div class="pg"><div class="list"><m-sw v-model="c.on" t="AI asistent" s="Chat v aplikácii, ktorý pomáha so správami a nájde problémy." :dis="!ed"></m-sw><m-sw v-model="c.sug" t="Návrhy textov" s="Pri písaní správy ponúkne hotové formulácie." :dis="!ed||!c.on"></m-sw><m-sw v-model="c.check" t="Kontrola pred odoslaním" s="Upozorní na preklepy a chýbajúce údaje." :dis="!ed||!c.on"></m-sw><m-sw v-model="c.tone" t="Úprava tónu" s="Navrhne zdvorilejšiu alebo stručnejšiu verziu." :dis="!ed||!c.on"></m-sw></div><p class="xs muted mt">AI pracuje len s údajmi vašej organizácie a nič neodošle bez vášho potvrdenia.</p></div>` };
  reg('set-ai', 's-set-ai', 'AI asistent', () => 'Nastavenia');
  C['s-set-src'] = { data() { return { busy: '' }; },
    computed: { rows() { S.v; const o = { down: 0, slow: 1, ok: 2 }; return S.dataSources.filter((d) => !d.del).slice().sort((a, b) => o[a.status] - o[b.status]); }, bad() { return this.rows.filter((d) => d.status === 'down').length; } },
    methods: { retry(d) { this.busy = d.id; setTimeout(() => { this.busy = ''; const o = d.status; d.status = 'ok'; d.checked = Date.now(); d.lat = 80 + Math.round(Math.random() * 60); S.v++; A.toast('Zdroj „' + d.name + '“ odpovedá, dáta sa aktualizujú.', { undo: () => { d.status = o; S.v++; } }); }, 900); } },
    template: `<div class="pg"><div class="note r mb" v-if="bad"><ic n="alert" :s="18"></ic><span>{{ bad }} {{ bad===1?'zdroj nie je dostupný':'zdroje nie sú dostupné' }}. Odchody na ich miestach sa nemusia aktualizovať.</span></div>
  <div class="list"><div class="mli" v-for="d in rows" :key="d.id" style="align-items:flex-start"><span class="grow"><span class="t" style="display:block">{{ d.name }}</span><span class="s" style="display:block">{{ d.org }} · {{ d.sub }} · {{ d.ext }}</span><span class="s2" style="display:block">{{ (M.place(d.place)||{}).name }} · {{ d.ip }} · overené {{ M.when(d.checked) }}</span><span class="row" style="margin-top:6px"><st :k="d.status"></st><button v-if="d.status!=='ok'&&A.can('src')" class="btn btn-s btn-sm" @click="retry(d)"><span class="spin dk" v-if="busy===d.id"></span>Skontrolovať znova</button></span></span></div></div></div>` };
  reg('set-src', 's-set-src', 'Zdroje dát', () => 'Nastavenia');
  reg('set-zdroje', 's-set-src', 'Zdroje dát', () => 'Nastavenia');
  C['s-set-cloud'] = { computed: { c() { return S.cfg.cloud; }, ed() { return A.can('cfgEdit'); }, pct() { return Math.min(100, Math.round(A.mediaUsed() / this.c.sz * 100)); } },
    template: `<div class="pg"><div class="card pad"><p class="h3">{{ A.fmtMB(A.mediaUsed()) }} z {{ A.fmtMB(c.sz) }}</p><div class="bar mt"><i :style="{width:pct+'%'}"></i></div><p class="xs muted mt">Galéria: {{ S.media.items.filter(m=>!m.del).length }} súborov</p></div>
  <m-sl label="Veľkosť úložiska"></m-sl><div class="chips wrap"><button v-for="s in [512,1024,2048,5120]" :key="s" class="chip" :class="{on:c.sz===s}" :disabled="!ed" @click="c.sz=s">{{ A.fmtMB(s) }}</button></div>
  <div class="list mt"><m-sw v-model="c.auto" t="Automatická záloha" s="Galéria sa pravidelne zálohuje do cloudu." :dis="!ed"></m-sw></div>
  <m-sl label="Interval zálohy"></m-sl><div class="chips wrap"><button v-for="m in [15,30,60,240]" :key="m" class="chip" :class="{on:c.iv===m}" :disabled="!ed||!c.auto" @click="c.iv=m">{{ m<60?m+' min':m/60+' h' }}</button></div></div>` };
  reg('set-cloud', 's-set-cloud', 'Cloudové úložisko', () => 'Nastavenia');
  C['s-set-share'] = { computed: { gs() { S.v; return S.share.g; } }, methods: { open(g) { M.sh('sh-share', { g }, g.name, g.kind === 'org' ? 'Organizácia' : 'Osoba'); } },
    template: `<div class="pg"><div class="list"><m-li ic="check" t="Na schválenie" :s="M.pn(S.share.q.length,['položka','položky','položiek'])" @click="M.go('apv')"></m-li></div>
  <m-sl label="Zdieľania" :cnt="gs.length"></m-sl><div class="list"><button class="mli" v-for="g in gs" :key="g.id" @click="open(g)"><span class="lic"><ic :n="g.kind==='org'?'users':'user'" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">{{ g.name }}</span><span class="s" style="display:block">{{ (g.area||{}).name||'Plocha' }} · {{ g.devs.length }} zariadení</span><span class="row wrap" style="margin-top:4px"><span class="pill" :class="g.appr?'o':'t'">{{ g.appr?'schvaľuje sa':'bez schvaľovania' }}</span><span class="pill r" v-if="g.paused">pozastavené</span></span></span><ic class="chev" n="chr" :s="20"></ic></button></div>
  <m-sl label="Partneri" :cnt="S.share.partners.length"></m-sl><div class="list"><div class="mli" v-for="p in S.share.partners" :key="p.id" style="min-height:52px"><span class="grow"><span class="t" style="display:block">{{ p.name }}</span><span class="s">{{ p.kind==='org'?'Organizácia':'Osoba' }} · {{ p.contact }}</span></span></div></div></div>` };
  reg('set-zdielanie', 's-set-share', 'Zdieľanie partnerom', () => 'Nastavenia');
  C['sh-share'] = { props: { p: Object }, computed: { g() { return this.p.g; }, ed() { return A.can('share'); }, devs() { return this.g.devs.map((id) => (S.devs || []).find((d) => d.id === id)).filter(Boolean); } },
    methods: { tog(k, v) { const g = this.g, o = g[k]; g[k] = v; S.v++; A.toast(k === 'paused' ? (v ? 'Zdieľanie je pozastavené.' : 'Zdieľanie znova beží.') : v ? 'Obsah partnera sa bude schvaľovať.' : 'Obsah partnera sa zobrazí bez schvaľovania.', { undo: () => { g[k] = o; S.v++; } }); } },
    template: `<div class="sh-b"><dl class="kv"><dt>Kontakt</dt><dd>{{ g.contact }}</dd><dt>Plocha</dt><dd>{{ (g.area||{}).name }} ({{ g.scope==='part'?'časť obrazovky':'celá obrazovka' }})</dd><dt>Limity</dt><dd>najviac {{ g.lim.n }} snímok · {{ g.lim.d0 }}–{{ g.lim.d1 }} s</dd><dt>Čas</dt><dd><template v-for="(w,i) in g.wins" :key="i">{{ w.d1 }} – {{ w.d2 }}, {{ w.t1 }}–{{ w.t2 }} </template></dd></dl>
  <div class="list mt"><m-sw :model-value="g.appr" @update:model-value="tog('appr',$event)" t="Schvaľovať obsah" s="Nový obsah partnera sa zobrazí až po schválení." :dis="!ed"></m-sw><m-sw :model-value="g.paused" @update:model-value="tog('paused',$event)" t="Pozastaviť zdieľanie" s="Obsah partnera sa dočasne nezobrazí." :dis="!ed"></m-sw></div>
  <m-sl label="Zariadenia" :cnt="devs.length"></m-sl><div class="list"><div class="mli" v-for="d in devs" :key="d.id" style="min-height:50px"><span class="grow"><span class="t" style="display:block">{{ d.name }}</span><span class="s">{{ d.typ }} · {{ (M.place(d.place)||{}).name }}</span></span><st :k="d.on?'ok':'down'" :text="d.on?'Online':'Offline'"></st></div></div></div>` };
  const SCOPE = ['Všetky miesta', 'Vidí všetky, spravuje pridelené', 'Len pridelené miesta'];
  C['s-set-perm'] = { data() { return { t: 'mem', q: '', n: 30 }; },
    computed: { rows() { S.v; return S.members.filter((m) => M.match(this.q, m.name, m.email)); }, ed() { return A.can('perms'); } },
    methods: { role(m) { return (D.ROLES.find((r) => r.id === m.role) || {}).name; }, open(m) { M.sh('sh-mem', { m }, m.name, m.email); } },
    template: `<div><m-tabs v-model="t" :items="[['mem','Členovia'],['roles','Roly a oprávnenia']]"></m-tabs><div class="pg">
  <template v-if="t==='mem'"><m-srch v-model="q" ph="Hľadať člena"></m-srch><div class="list mt"><button class="mli" v-for="m in rows.slice(0,n)" :key="m.id" @click="open(m)"><span class="lic" :class="m.active?'':'n'" style="font-weight:800">{{ m.name.split(' ').map(x=>x[0]).join('') }}</span><span class="grow"><span class="t" style="display:block">{{ m.name }}</span><span class="s" style="display:block">{{ role(m) }} · {{ SCOPE[(m.scope||1)-1] }}</span><span class="s2">{{ m.active?(m.until?'do '+A.fmtD(m.until):'bez obmedzenia'):'neaktívny' }}</span></span><ic class="chev" n="chr" :s="20"></ic></button><button class="more-row" v-if="rows.length>n" @click="n+=30">Zobraziť ďalšie</button></div></template>
  <template v-else><div style="overflow-x:auto;margin:0 -16px"><table class="mx"><thead><tr><th>Oprávnenie</th><th v-for="r in D.ROLES" :key="r.id">{{ r.name }}</th></tr></thead><tbody><template v-for="g in D.CAPS" :key="g[0]"><tr class="g"><td :colspan="D.ROLES.length+1">{{ g[0] }}</td></tr><tr v-for="c in g[1]" :key="c[2]"><td>{{ c[0] }}</td><td v-for="(v,i) in c[1]" :key="i" :class="v?'y':'n'">{{ v?'✓':'–' }}</td></tr></template></tbody></table></div>
    <p class="xs muted mt">Partner je externý účet, nie rola: vkladá obsah do svojej plochy a posiela ho na schválenie.</p></template>
</div></div>`, setup() { return { SCOPE }; } };
  reg('set-opravnenia', 's-set-perm', 'Oprávnenia', () => 'Nastavenia');
  C['sh-mem'] = { props: { p: Object }, computed: { m() { return this.p.m; }, ed() { return A.can('perms') && this.m.id !== 1; } },
    methods: { setR(id) { const m = this.m, o = m.role; if (o === id) return; m.role = id; S.v++; A.toast('Rola člena ' + m.name + ': ' + D.ROLES.find((r) => r.id === id).name + '.', { undo: () => { m.role = o; S.v++; } }); }, setS(v) { const m = this.m, o = m.scope; m.scope = v; S.v++; A.toast('Rozsah miest: ' + SCOPE[v - 1].toLowerCase() + '.', { undo: () => { m.scope = o; S.v++; } }); }, setA(v) { const m = this.m, o = m.active; m.active = v; S.v++; A.toast(v ? 'Člen je aktívny.' : 'Člen je deaktivovaný.', { undo: () => { m.active = o; S.v++; } }); } },
    template: `<div class="sh-b"><m-sl label="Rola"></m-sl><div class="list"><m-opt v-for="r in D.ROLES" :key="r.id" :on="m.role===r.id" :t="r.name" :s="r.desc" :dis="!ed" @pick="setR(r.id)"></m-opt></div>
  <m-sl label="Rozsah miest"></m-sl><div class="list"><m-opt v-for="(s,i) in SCOPE" :key="i" :on="(m.scope||1)===i+1" :t="s" :dis="!ed||m.role===3" @pick="setS(i+1)"></m-opt></div>
  <div class="list mt"><m-sw :model-value="m.active" @update:model-value="setA" t="Aktívny člen" :dis="!ed"></m-sw></div><p class="xs muted mt" v-if="m.id===1">Vlastný účet nemôžete meniť.</p></div>`, setup() { return { SCOPE }; } };
  C['s-set-dev'] = { data() { return { q: '', f: 'all' }; },
    computed: { rows() { S.v; return (S.devs || []).filter((d) => (this.f === 'all' || (this.f === 'on') === !!d.on) && M.match(this.q, d.name, d.typ, d.ip)); }, off() { return (S.devs || []).filter((d) => !d.on).length; } },
    methods: { restart(d) { A.toast('Zariadenie „' + d.name + '“ sa reštartuje. Obnoví sa asi o minútu.', { kind: 'info' }); } },
    template: `<div class="pg"><m-srch v-model="q" ph="Hľadať zariadenie alebo IP"></m-srch><div class="mt"><m-chips v-model="f" label="Stav" :items="[['all','Všetky',(S.devs||[]).length],['on','Online'],['off','Offline',off]]"></m-chips></div>
  <div class="list"><div class="mli" v-for="d in rows" :key="d.id" style="align-items:flex-start"><span class="lic" :class="d.on?'':'r'"><ic n="monitor" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">{{ d.name }}</span><span class="s" style="display:block">{{ d.typ }} · {{ d.ip }}</span><span class="s2" v-if="d.place" style="display:block">{{ (M.place(d.place)||{}).name }}</span><span class="row" style="margin-top:6px"><st :k="d.isNew?'planned':d.on?'ok':'down'" :text="d.isNew?'Čaká na pripojenie':d.on?'Online':'Offline'"></st><button v-if="A.can('cfgEdit')&&!d.isNew" class="btn btn-s btn-sm" @click="restart(d)">Reštartovať</button><button v-if="d.place" class="btn btn-t btn-sm" @click="M.open('miesta','place',{id:d.place})">Miesto</button></span></span></div></div></div>` };
  reg('set-zariadenia', 's-set-dev', 'Zariadenia', () => 'Nastavenia');
  C['s-set-snd'] = { data() { return { d: clone(S.snd.set) }; },
    computed: { ed() { return A.can('snd'); }, dirty() { return JSON.stringify(this.d) !== JSON.stringify(S.snd.set); } },
    methods: { save() { const o = clone(S.snd.set); S.snd.set = clone(this.d); S.v++; A.toast('Nastavenie zvuku je uložené.', { undo: () => { S.snd.set = o; this.d = clone(o); S.v++; } }); }, test() { A.sndSay(this.d.test, { set: this.d }); A.toast('Prehráva sa ukážka hlasu.', { kind: 'info' }); } },
    template: `<div class="pg has-foot"><m-sl label="Kanály"></m-sl><div class="list"><div class="swrow" v-for="c in D.SND.CH" :key="c[0]" style="flex-wrap:wrap"><span class="grow"><span class="t" style="display:block">{{ c[2] }}</span><span class="s">{{ c[3] }}</span></span><span class="sw"><input type="checkbox" role="switch" :aria-label="c[2]" v-model="d.ch[c[0]].on" :disabled="!ed"><i></i></span><label style="flex-basis:100%" class="row"><span class="xs muted" style="width:70px">Hlasitosť {{ d.ch[c[0]].vol }} %</span><input type="range" min="0" max="100" step="5" v-model.number="d.ch[c[0]].vol" :disabled="!ed||!d.ch[c[0]].on" :aria-label="'Hlasitosť: '+c[2]"></label></div></div>
  <m-sl label="Nočný útlm"></m-sl><div class="list"><m-sw v-model="d.night.on" t="Stíšiť v noci" :s="'Od '+d.night.from+' do '+d.night.to+' na '+d.night.pct+' %'" :dis="!ed"></m-sw></div>
  <div class="row mt" v-if="d.night.on"><label class="fld grow" style="margin:0"><span class="lb">Od</span><input class="inp" type="time" v-model="d.night.from" :disabled="!ed"></label><label class="fld grow" style="margin:0"><span class="lb">Do</span><input class="inp" type="time" v-model="d.night.to" :disabled="!ed"></label></div>
  <label class="fld" v-if="d.night.on"><span class="lb">Hlasitosť v noci: {{ d.night.pct }} %</span><input type="range" min="10" max="90" step="10" v-model.number="d.night.pct" :disabled="!ed"></label>
  <m-sl label="Hlas pre čítané texty"></m-sl><label class="fld"><span class="lb">Rýchlosť reči: {{ d.rate }}×</span><input type="range" min="0.7" max="1.3" step="0.05" v-model.number="d.rate" :disabled="!ed"></label>
  <label class="fld"><span class="lb">Skúšobný text</span><input class="inp" v-model="d.test"></label><button class="btn btn-s btn-sm mt" @click="test"><ic n="play" :s="16"></ic>Vyskúšať hlas</button>
  <div class="foot" v-if="ed&&dirty"><button class="btn btn-s" @click="d=JSON.parse(JSON.stringify(S.snd.set))">Zahodiť</button><button class="btn btn-p" @click="save">Uložiť zmeny</button></div></div>` };
  reg('set-zvuk', 's-set-snd', 'Zvuk', () => 'Nastavenia');

  /* ---------- Ako to funguje ---------- */
  C['s-how'] = { computed: { gl() { return Object.values(A.GLOSS || {}); } },
    template: `<div class="pg"><div class="card pad"><p class="h3">Telefón na prevádzku, počítač na tvorbu</p><p class="sm mt">Čo smiete robiť, určuje vaša rola. Telefón je na to, čo treba vybaviť hneď a v teréne; to, čo sa tvorí a nastavuje dlhšie, je v počítači.</p>
  <p class="sm mt"><b>V telefóne:</b> rýchla správa (aj meškanie či odklon linky), prepnutie playlistu na mieste na čas, zverejnenie, úprava poradia a trvania snímok, fotka do playlistu, schvaľovanie, stav doručenia a záznam aktivít.</p>
  <p class="sm mt"><b>V počítači:</b> nový playlist od nuly, nové snímky a rozloženia, mazanie, zvuková knižnica, zdieľanie partnerom, oprávnenia a nastavenia systému.</p>
  <p class="sm mt">Ovládanie je pre prst: čas nastavíte kolieskami a každú zmenu vrátite tlačidlom Vrátiť v oznámení.</p></div>
  <m-sl label="Pojmy" :cnt="gl.length"></m-sl><div class="list"><div class="mli" v-for="g in gl" :key="g[0]" style="align-items:flex-start"><span class="grow"><span class="t" style="display:block">{{ g[0] }}</span><span class="s">{{ g[1] }}</span></span></div></div></div>` };
  reg('how', 's-how', 'Ako to funguje');

  /* ---------- hľadanie (ako desktopová paleta Ctrl K) ---------- */
  C['m-search'] = {
    data() { return { q: '' }; }, mounted() { this.$nextTick(() => this.$refs.i && this.$refs.i.focus()); },
    computed: {
      acts() { const a = [['Poslať rýchlu správu', 'msg', () => M.open('spravy', 'msgform', {}), A.can('msg')], ['Zverejniť obsah', 'send', () => M.open('home', 'pub', {}), A.can('publish')], ['Nový playlist', 'layers', () => M.open('obsah', 'plnew', {}), A.can('plCreate') && M.full()], ['Nová snímka', 'image', () => M.open('obsah', 'slnew', {}), A.can('slide') && M.full()], ['Snímka z fotky', 'camera', () => M.open('obsah', 'slnew', { photo: 1 }), A.can('slide') && M.full()], ['Nové rozloženie', 'layout', () => M.open('obsah', 'patnew', {}), A.can('pattern') && M.full()], ['Vzhľad: svetlý / tmavý', 'moon', () => M.open('viac', 'set'), true], ['Prepnúť na pôvodnú aplikáciu', 'swap', () => { M.search = false; M.switchApp('povodna'); }, M.I4], ['Teraz sa zobrazuje', 'tv', () => M.open('home', 'now'), true], ['Stav doručenia', 'send', () => M.open('viac', 'dlvs'), !M.isP()], ['Záznam aktivít', 'list', () => M.open('viac', 'log'), A.can('share')], ['Správy', 'msg', () => M.open('viac', 'spravy'), !M.isP()], ['Miesta offline', 'wifioff', () => M.goPlaces('off'), !M.isP()], ['Miesta s problémom', 'alert', () => M.goPlaces('problem'), true], ['Schvaľovanie', 'check', () => M.open('viac', 'apv'), M.bell() !== null], ['Hlásenia', 'speaker', () => M.open('viac', 'snd'), !M.isP()], ['Nastavenia', 'cog', () => M.open('viac', 'set'), true], ['AI asistent', 'spark', () => { M.search = false; M.openAi(); }, true], ['Prepnúť účet', 'swap', () => { M.search = false; M.sh('sh-acc', {}, 'Prepnúť účet'); }, true]]; return a.filter((x) => x[3] && M.match(this.q, x[0])); },
      pl() { if (this.q.trim().length < 2) return []; return S.places.filter((p) => M.match(this.q, p.name, p.snr)).slice(0, 6); },
      pls() { if (this.q.trim().length < 2) return []; return S.playlists.filter((x) => !x.del && A.plOk(x) && M.match(this.q, x.name)).slice(0, 5); },
      sls() { if (this.q.trim().length < 2) return []; return S.slides.filter((x) => !x.del && A.slOk(x) && M.match(this.q, x.name)).slice(0, 5); },
      msgs() { if (this.q.trim().length < 2) return []; return S.messages.filter((m) => M.msgMine(m) && M.match(this.q, m.text)).slice(0, 4); }
    },
    methods: { go(f) { M.search = false; f(); } },
    template: `<div class="scrim" style="align-items:stretch;background:var(--bg);animation:none"><div style="width:100%;max-width:520px;margin:0 auto;display:flex;flex-direction:column;height:100%"><div class="hd"><button class="hib" aria-label="Zavrieť hľadanie" @click="M.search=false"><ic n="chl" :s="26"></ic></button><input ref="i" class="inp" style="flex:1;background:var(--inp);color:var(--ink)" type="search" v-model="q" placeholder="Hľadať miesto, obsah alebo akciu" aria-label="Hľadať"></div>
  <div style="flex:1;overflow-y:auto" class="pg">
    <template v-if="acts.length"><m-sl label="Akcie"></m-sl><div class="list"><m-li v-for="a in acts.slice(0,q?5:12)" :key="a[0]" :ic="a[1]" :t="a[0]" @click="go(a[2])"></m-li></div></template>
    <template v-if="pl.length"><m-sl label="Miesta"></m-sl><div class="list"><m-li v-for="p in pl" :key="p.id" :ic="M.tyIc(p.type)" icc="n" :t="p.name" :s="M.stLab[A.info(p.id).state]" @click="go(()=>M.open('miesta','place',{id:p.id}))"></m-li></div></template>
    <template v-if="pls.length"><m-sl label="Playlisty"></m-sl><div class="list"><m-li v-for="x in pls" :key="x.id" ic="layers" :t="x.name" :s="x.size" @click="go(()=>M.open('obsah','pl',{id:x.id}))"></m-li></div></template>
    <template v-if="sls.length"><m-sl label="Snímky"></m-sl><div class="list"><m-li v-for="x in sls" :key="x.id" ic="image" :t="x.name" :s="x.size" @click="go(()=>M.open('obsah','sl',{id:x.id}))"></m-li></div></template>
    <template v-if="msgs.length"><m-sl label="Správy"></m-sl><div class="list"><m-li v-for="m in msgs" :key="m.id" ic="msg" :t="m.text" @click="go(()=>M.open('spravy','msg',{id:m.id}))"></m-li></div></template>
    <p class="sub mt" v-if="q.trim().length>=2&&!acts.length&&!pl.length&&!pls.length&&!sls.length&&!msgs.length">Nič sa nenašlo pre „{{ q }}“.</p>
  </div></div></div>`
  };

  /* ---------- spustenie ---------- */
  M.boot = () => {
    const { App } = window.MAPP; const app = Vue.createApp(App);
    Object.assign(app.config.globalProperties, { S, A, D, PV, M, PWG: window.PWG });
    ['Ic', 'Disp', 'St'].forEach((k) => app.component(k.toLowerCase(), COMPS[k]));
    Object.entries(C).forEach(([k, v]) => app.component(k, v));
    app.config.errorHandler = (e) => { console.error(e); };
    M.seedApv(); M.seedOps();
    try { history.replaceState({ m: 0 }, ''); } catch (e) { }
    app.mount('#app');
  };
})();
