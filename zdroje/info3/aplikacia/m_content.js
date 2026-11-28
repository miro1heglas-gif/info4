/* Obsah: Playlisty, Snímky, Rozloženia, Galéria; editor playlistu, snímky a rozloženia; nový obsah; obsah partnera. */
(function () {
  const { C } = window.MAPP; const reg = M.reg; const PER = 30;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  M.sizes = () => Object.keys(D.SIZES).concat(['LED 192×64', 'LED 256×128', 'LED 288×48', 'LED 192×32', 'LED 128×64', 'LED 128×160']).filter((s) => D.SIZES[s]);
  M.orientOf = (size) => { const z = D.SIZES[size] || {}; return z.w > z.h ? 'h' : 'v'; };
  const plSub = (pl) => ['slides', 'name', 'loop'].reduce((o, k) => ((o[k] = clone(pl[k])), o), {});
  M.plSub = plSub;
  const one = (size) => { let p = S.patterns.find((x) => !x.del && x.zones.length === 1 && A.szs(x).includes(size)); if (!p) { p = { id: S.patterns.length + 1, size, orient: M.orientOf(size), name: '1×1 – celá plocha', zones: [{ id: 'z1', x: 0, y: 0, w: 100, h: 100, role: '' }], touch: false, template: true, bi: 0, hdr: 0, ftr: 0, sizes: [size] }; S.patterns.push(p); } return p; };
  M.photoSlide = (size, src, name) => { const p = one(size); const img = M.isLed(size) ? null : src.mid ? { img: 'sc6', mid: src.mid, fit: 'cover', upload: '', compress: true } : { img: 'sc6', fit: 'cover', upload: src.upload, compress: true }; const d = A.blank('slide'); Object.assign(d, { name: name || 'Fotka ' + M.when(Date.now()), patternId: p.id, size, sizes: [size], orient: p.orient, sections: { z1: img ? { type: 'image', props: img } : D.mkSection('ledtext', { text: name || 'Text' }) } }); return d; };
  M.diff = (b, n) => { const o = []; if (b.name !== n.name) o.push(['edit', 'Názov: „' + b.name + '“ → „' + n.name + '“']); if (b.loop !== n.loop) o.push(['edit', n.loop ? 'Prehrávanie v slučke zapnuté' : 'Prehrávanie v slučke vypnuté']);
    const nm = (x) => (x.slide ? (M.sl(x.slide) || {}).name : D.RS.N); const bs = b.slides.map((x) => x.slide || x.bid), ns = n.slides.map((x) => x.slide || x.bid);
    b.slides.forEach((x) => { if (!ns.includes(x.slide || x.bid)) o.push(['rm', 'Odstránená snímka „' + nm(x) + '“']); });
    n.slides.forEach((x) => { const k = x.slide || x.bid; if (!bs.includes(k)) o.push(['add', 'Pridaná snímka „' + nm(x) + '“ (' + x.sec + ' s)']); else { const y = b.slides.find((z) => (z.slide || z.bid) === k); if (y.sec !== x.sec) o.push(['edit', '„' + nm(x) + '“: ' + y.sec + ' s → ' + x.sec + ' s']); if (!y.slide && x.slide) o.push(['edit', 'Vyplnená ' + D.RS.a + ': „' + nm(x) + '“']); } });
    const kept = ns.filter((k) => bs.includes(k)), bk = bs.filter((k) => ns.includes(k)); if (kept.join() !== bk.join()) o.push(['ord', 'Zmenené poradie snímok']); return o; };

  /* ---------- Obsah (zoznamy) ---------- */
  const SEGS = [['playlisty', 'Playlisty'], ['snimky', 'Snímky'], ['vzory', 'Rozloženia'], ['galeria', 'Galéria']];
  C['s-obsah'] = {
    props: { p: Object },
    data() { return { seg: M.isP() ? 'snimky' : 'playlisty', q: '', st: 'all', sz: '', fo: '', ty: '', n: PER }; },
    created() { if (this.p.seg) this.seg = this.p.seg; },
    activated() { if (S.ctx.lib && S.ctx.lib.seg) { this.seg = S.ctx.lib.seg; delete S.ctx.lib; } },
    watch: { 'M.mode'() { if (!this.segs.some((x) => x[0] === this.seg)) this.seg = this.segs[0][0]; }, seg() { this.q = ''; this.st = 'all'; this.sz = ''; this.fo = ''; this.ty = ''; this.n = PER; }, q() { this.n = PER; } },
    computed: {
      segs() { if (M.isP()) return SEGS.filter((s) => s[0] === 'snimky' || s[0] === 'galeria'); if (!M.full()) return SEGS.filter((s) => s[0] === (['galeria', 'snimky'].includes(this.p.seg) ? this.p.seg : 'playlisty')); return SEGS; },
      pls() { S.v; return S.playlists.filter((x) => !x.del && A.plOk(x)); },
      plCnt() { const c = { all: 0, run: 0, planned: 0, notup: 0, expired: 0, none: 0, default: 0, draft: 0 }; this.pls.forEach((x) => { c.all++; c[A.plState(x)]++; if (this.draft(x)) c.draft++; }); return c; },
      plRows() { return this.pls.filter((x) => (this.st === 'all' || (this.st === 'draft' ? this.draft(x) : A.plState(x) === this.st)) && M.match(this.q, x.name, x.size, x.author)); },
      sls() { S.v; return S.slides.filter((x) => !x.del && A.slOk(x)); },
      slSizes() { return [...new Set(this.sls.map((x) => x.size))]; },
      slRows() { return this.sls.filter((x) => (!this.sz || (this.sz === '_un' ? !A.slideUse(x.id).length : x.size === this.sz)) && M.match(this.q, x.name, x.size, (x.tags || []).join(' '))).slice().reverse(); },
      pats() { S.v; return S.patterns.filter((x) => !x.del); },
      patSizes() { return [...new Set(this.pats.map((x) => x.size))]; },
      patRows() { return this.pats.filter((x) => (!this.sz || A.szs(x).includes(this.sz)) && M.match(this.q, x.name)); },
      gal() { S.v; return S.media.items.filter((m) => !m.del && (!M.isP() || m.by === S.me.name)); },
      galRows() { return this.gal.filter((m) => (!this.fo || m.f === this.fo) && (!this.ty || m.t === this.ty) && M.match(this.q, m.name, m.f)); },
      fab() { const s = this.seg; if (!M.full() && !M.isP()) return s === 'galeria' && A.can('media') ? ['Nahrať', 'up'] : null; if (s === 'playlisty' && A.can('plCreate')) return ['Nový playlist', 'plnew']; if (s === 'snimky' && A.can('slide')) return ['Nová snímka', 'slnew']; if (s === 'vzory' && A.can('pattern')) return ['Nové rozloženie', 'patnew']; if (s === 'galeria' && A.can('media')) return ['Nahrať', 'up']; return null; }
    },
    methods: {
      draft(x) { return !!M.plDirty[x.id] || M.apv.some((a) => a.pl === x.id && a.st === 'wait'); },
      fabGo() { if (this.fab[1] === 'up') this.$refs.up.click(); else M.go(this.fab[1], {}); },
      async upl(e) { const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return; let n = 0; for (const f of fs) { if (await M.addMedia(f, this.fo || 'Z telefónu')) n++; } if (n) A.toast(n === 1 ? 'Súbor je nahratý do galérie.' : 'Nahraté súbory: ' + n + '.'); },
      openM(m) { M.sh('sh-media', { id: m.id }, m.name, m.f); }
    },
    template: `<div>
  <m-tabs v-if="segs.length>1" v-model="seg" :items="segs"></m-tabs>
  <div class="pg" style="padding-bottom:90px">
    <m-srch v-model="q" :ph="{playlisty:'Hľadať playlist',snimky:'Hľadať snímku',vzory:'Hľadať rozloženie',galeria:'Hľadať súbor'}[seg]"></m-srch>
    <template v-if="seg==='playlisty'">
      <div class="mt"><m-chips v-model="st" label="Stav" :items="[['all','Všetky',plCnt.all],['run','Beží',plCnt.run],['planned','Naplánované',plCnt.planned],['notup','Čaká na zverejnenie',plCnt.notup],['expired','Expirované',plCnt.expired],['none','Nepriradené',plCnt.none],['draft','Rozpracované',plCnt.draft]]"></m-chips></div>
      <div class="list" v-if="plRows.length"><button class="mli" v-for="x in plRows.slice(0,n)" :key="x.id" @click="M.go('pl',{id:x.id})"><m-plthumb :pl="x" :w="40" :h="70"></m-plthumb><span class="grow"><span class="t" style="display:block">{{ x.name }}</span><span class="s" style="display:block">{{ x.size }} · {{ A.n(A.plN(x),'snimka') }} · {{ A.dur(A.plSecs(x)) }}</span><span class="row wrap" style="margin-top:4px"><st :k="A.plState(x)"></st><span class="pill" v-if="A.plStats(x.id).total">{{ A.n(A.plStats(x.id).total,'miesto') }}</span><span class="pill b" v-if="draft(x)"><ic n="edit" :s="12"></ic>rozpracované</span></span></span><ic class="chev" n="chr" :s="20"></ic></button><button class="more-row" v-if="plRows.length>n" @click="n+=PER">Zobraziť ďalšie ({{ plRows.length-n }})</button></div>
      <m-empty v-else icon="layers" t="Žiadny playlist" s="Pre tento filter nie je žiadny playlist."></m-empty>
      <m-fullhint v-if="A.can('plCreate')||A.can('slide')" t="Nový playlist od nuly, snímky, rozloženia a mazanie sú v počítači. Kópiu playlistu vytvoríte v jeho Ďalších akciách."></m-fullhint>
    </template>
    <template v-else-if="seg==='snimky'">
      <div class="mt"><m-chips v-model="sz" label="Veľkosť" :items="[['','Všetky',sls.length]].concat(slSizes.map(s=>[s,s])).concat([['_un','Nepoužité']])"></m-chips></div>
      <div class="list" v-if="slRows.length"><button class="mli" v-for="x in slRows.slice(0,n)" :key="x.id" @click="M.go('sl',{id:x.id})"><m-thumb :slide="x" :w="40" :h="70"></m-thumb><span class="grow"><span class="t" style="display:block">{{ x.name }}</span><span class="s" style="display:block">{{ x.size }} · {{ (S.patterns[x.patternId-1]||{}).name }}</span><span class="s2" style="display:block">{{ A.slideUse(x.id).length?'V '+A.n(A.slideUse(x.id).length,'playlist').replace(/playlist(y|ov)?$/,m=>({playlist:'playliste',playlisty:'playlistoch',playlistov:'playlistoch'})[m]):'Nepoužitá' }}</span></span><ic class="chev" n="chr" :s="20"></ic></button><button class="more-row" v-if="slRows.length>n" @click="n+=PER">Zobraziť ďalšie ({{ slRows.length-n }})</button></div>
      <m-empty v-else icon="image" t="Žiadna snímka"></m-empty>
    </template>
    <template v-else-if="seg==='vzory'">
      <div class="mt"><m-chips v-model="sz" label="Veľkosť" :items="[['','Všetky',pats.length]].concat(patSizes.map(s=>[s,s]))"></m-chips></div>
      <div class="list" v-if="patRows.length"><button class="mli" v-for="x in patRows.slice(0,n)" :key="x.id" @click="M.go('pat',{id:x.id})"><span class="thb" :style="{width:M.fit(x.size,x.orient,40,70).w+'px',height:M.fit(x.size,x.orient,40,70).h+'px',background:'#fff'}" v-html="PV.patThumb(x,{h:100*M.fit(x.size,x.orient,40,70).h/M.fit(x.size,x.orient,40,70).w})"></span><span class="grow"><span class="t" style="display:block">{{ x.name }}</span><span class="s" style="display:block">{{ A.szs(x).join(', ') }} · {{ x.zones.length }} {{ x.zones.length===1?'sekcia':x.zones.length<5?'sekcie':'sekcií' }}{{ x.touch?' · dotykové':'' }}</span><span class="s2">{{ A.patUse(x.id).length?'V '+A.patUse(x.id).length+' snímkach':'Nepoužité' }}</span></span><ic class="chev" n="chr" :s="20"></ic></button><button class="more-row" v-if="patRows.length>n" @click="n+=PER">Zobraziť ďalšie</button></div>
    </template>
    <template v-else>
      <div class="mt"><m-chips v-model="fo" label="Priečinok" :items="[['','Všetky',gal.length]].concat(S.media.folders.map(f=>[f,f]))"></m-chips></div>
      <m-chips v-model="ty" label="Druh" :items="[['','Všetko'],['img','Obrázky',null,'image'],['vid','Videá',null,'video'],['aud','Zvuky',null,'speaker']]"></m-chips>
      <p class="xs muted mb">{{ galRows.length }} súborov · {{ A.fmtMB(A.mediaUsed()) }} z {{ A.fmtMB(S.cfg.cloud.sz) }}</p>
      <div class="gal" v-if="galRows.length"><button v-for="m in galRows" :key="m.id" :class="{aud:m.t==='aud'}" :style="m.t!=='aud'?{backgroundImage:M.mediaBg(m)}:null" @click="openM(m)" :aria-label="m.name"><span class="big" v-if="m.t==='aud'"><ic n="speaker" :s="34"></ic></span><span class="k" v-if="m.t!=='img'"><ic :n="m.t==='vid'?'video':'speaker'" :s="12"></ic>{{ m.dur }}</span><span class="nm">{{ m.name }}</span></button></div>
      <m-empty v-else icon="image" t="Žiadne súbory"></m-empty>
    </template>
  </div>
  <input type="file" ref="up" accept="image/*,video/*,audio/*" multiple hidden @change="upl">
  <button v-if="fab" class="fab" style="position:fixed;right:max(16px,calc(50% - 244px));bottom:calc(var(--tb-h) + 24px)" @click="fabGo"><ic :n="fab[1]==='up'?'upload':'plus'" :s="22"></ic>{{ fab[0] }}</button>
</div>`
  };
  reg('obsah', 's-obsah', (p) => (M.full() ? 'Obsah' : M.isP() ? 'Môj obsah' : p.seg === 'galeria' ? 'Galéria' : p.seg === 'snimky' ? 'Snímky' : 'Playlisty'));

  /* ---------- súbor galérie (panel) ---------- */
  C['sh-media'] = {
    props: { p: Object }, data() { return { f: '' }; },
    computed: { m() { S.v; return S.media.items.find((x) => x.id === this.p.id); }, uses() { return this.m ? this.m.uses.map((id) => M.sl(id)).filter((s) => s && !s.del) : []; }, can() { return A.can('media') && M.full() && (!M.isP() || this.m.by === S.me.name); } },
    created() { this.f = this.m ? this.m.f : ''; },
    methods: {
      move() { const m = this.m, old = m.f; if (this.f === old) return; m.f = this.f; S.v++; A.toast('Súbor je presunutý do priečinka ' + m.f + '.', { undo: () => { m.f = old; S.v++; } }); },
      del() { const m = this.m; if (this.uses.length) return; M.closeSheet(); m.del = true; S.v++; A.toast('Súbor „' + m.name + '“ sa zmazal.', { undo: () => { m.del = false; S.v++; } }); },
      send() { const m = this.m; M.closeSheet(); M.go('partnew', { mid: m.id }); },
      play() { A.toast('Prehráva sa ' + this.m.name + ' (' + this.m.dur + ').', { kind: 'info' }); }
    },
    template: `<div class="sh-b" v-if="m">
  <div class="prev" style="height:220px" v-if="m.t!=='aud'"><div style="position:absolute;inset:0;background-size:contain;background-repeat:no-repeat;background-position:center" :style="{backgroundImage:M.mediaBg(m)}"></div><span v-if="m.t==='vid'" class="pill" style="position:absolute;left:8px;top:8px"><ic n="video" :s="12"></ic>{{ m.dur }}</span></div>
  <button v-else class="btn btn-s btn-bl" @click="play"><ic n="play" :s="18"></ic>Prehrať · {{ m.dur }}</button>
  <dl class="kv mt"><template v-for="r in m.props" :key="r[0]"><dt>{{ r[0] }}</dt><dd>{{ r[1] }}</dd></template><dt>Priečinok</dt><dd>{{ m.f }}</dd></dl>
  <label class="fld mt" v-if="can"><span class="lb">Presunúť do priečinka</span><select class="inp" v-model="f" @change="move"><option v-for="x in S.media.folders" :key="x" :value="x">{{ x }}</option></select></label>
  <m-sl label="Použité v snímkach" :cnt="uses.length"></m-sl>
  <div class="list" v-if="uses.length"><m-li v-for="s in uses.slice(0,6)" :key="s.id" :t="s.name" :s="s.size" @click="M.closeSheet();M.open('obsah','sl',{id:s.id})"><template #l><m-thumb :slide="s" :w="30" :h="54"></m-thumb></template></m-li></div><p class="sub" v-else>Súbor nie je použitý v žiadnej snímke.</p>
</div>
<div class="sh-f" v-if="m"><button v-if="M.isP()" class="btn btn-p" @click="send"><ic n="send" :s="18"></ic>Poslať na schválenie</button><button v-if="can" class="btn btn-d" :aria-disabled="uses.length?'true':null" @click="del"><ic n="trash" :s="18"></ic>{{ uses.length?'Zmazať (najprv odstráňte zo snímok)':'Zmazať' }}</button></div>`
  };

  /* ---------- Playlist: detail a úpravy ---------- */
  C['s-pl'] = {
    props: { p: Object },
    data() { return { E: null, sel: 0, play: false, allW: false, tm: null }; },
    created() { this.load(); },
    activated() { const pd = M.pend; if (pd && pd.pl === this.p.id && this.E) { M.pend = null; this.E.slides.push({ slide: pd.slide, sec: M.isLed(this.pl.size) ? 10 : 15 }); this.sel = this.E.slides.length - 1; A.toast('Snímka je pridaná na koniec playlistu. Zmeny ešte uložte.'); } },
    deactivated() { this.stop(); }, unmounted() { this.stop(); },
    watch: { E: { deep: true, handler(v) { if (!v || !this.pl) return; if (JSON.stringify(v) !== JSON.stringify(plSub(this.pl))) M.plDirty[this.pl.id] = clone(v); else delete M.plDirty[this.pl.id]; } } },
    computed: {
      pl() { S.v; return M.pl(this.p.id); },
      ok() { return this.pl && !this.pl.del && A.plOk(this.pl); },
      pend() { return M.apv.find((a) => a.pl === this.p.id && a.st === 'wait'); },
      ret() { return M.apv.find((a) => a.pl === this.p.id && a.st === 'ret' && a.by === S.me.name); },
      lock() { return !!this.pend; },
      cComp() { return A.can('plScreens') && !this.lock; }, cTime() { return A.can('plEdit') && !this.lock; }, cFill() { return A.can('slotFill') && !this.lock; },
      cAny() { return this.cComp || this.cTime || this.cFill; },
      dirty() { S.v; return !!this.E && JSON.stringify(this.E) !== JSON.stringify(plSub(this.pl)); },
      onPl() { S.v; return A.plStats(this.p.id).total; },
      direct() { return A.can('publish') || !this.onPl; },
      asg() { S.v; return A.plAssigns(this.p.id).slice().sort((a, b) => ({ active: 0, notup: 1, planned: 2, expired: 3 })[A.asState(a)] - ({ active: 0, notup: 1, planned: 2, expired: 3 })[A.asState(b)]); },
      items() { return this.E ? this.E.slides : []; },
      secs() { return this.items.reduce((a, x) => a + (x.sub || !A.itSl(x) ? 0 : x.sec || 0), 0); },
      curIt() { return this.items[this.sel] || this.items[0]; },
      curSl() { const x = this.curIt; return x ? M.sl(A.itSl(x)) : null; },
      diff() { return this.dirty ? M.diff(plSub(this.pl), this.E) : []; }
    },
    methods: {
      load() { const pl = M.pl(this.p.id); if (!pl) return; this.E = clone(M.plDirty[pl.id] || (this.ret ? this.ret.prop : null) || plSub(pl)); },
      nm(x) { return x.slide ? (M.sl(x.slide) || {}).name || '?' : D.RS.N + (x.dflt ? ' · predvolená: ' + (M.sl(x.dflt) || {}).name : ' (prázdna)'); },
      stop() { clearTimeout(this.tm); this.play = false; },
      tog() { if (this.play) return this.stop(); this.play = true; const nx = () => { if (!this.play) return; const it = this.items[this.sel]; this.tm = setTimeout(() => { this.sel = (this.sel + 1) % Math.max(1, this.items.length); nx(); }, Math.min(4000, ((it && it.sec) || 5) * 250)); }; nx(); },
      mv(i, d) { const a = this.E.slides; const j = i + d; if (j < 0 || j >= a.length) return; const t = a[i]; a[i] = a[j]; a[j] = t; this.sel = j; },
      rm(i) { if (this.items.filter((x) => A.itSl(x)).length <= 1 && A.itSl(this.items[i])) { A.toast('Poslednú snímku playlistu nejde odstrániť.', { kind: 'err' }); return; } const x = this.E.slides.splice(i, 1)[0]; this.sel = Math.min(this.sel, this.E.slides.length - 1); A.toast('Snímka „' + this.nm(x) + '“ je odstránená z playlistu. V zozname snímok ostane.', { undo: () => this.E.slides.splice(i, 0, x) }); },
      menu(i) { const x = this.items[i]; M.sh('sh-item', { vm: this, i }, this.nm(x), 'Položka ' + (i + 1) + ' z ' + this.items.length); },
      add() { M.sh('sh-addsl', { vm: this }, 'Pridať snímku', this.pl.size); },
      discard() { M.confirm({ title: 'Zahodiť zmeny?', text: 'Neuložené úpravy playlistu sa zahodia: ' + this.diff.length + '.', ok: 'Zahodiť', kind: 'r', run: () => { delete M.plDirty[this.pl.id]; this.E = clone(plSub(this.pl)); this.sel = 0; if (this.ret) this.ret.st = 'closed'; } }); },
      save() { if (M.guardOff()) return; const pl = this.pl; if (!this.E.name.trim()) { A.toast('Playlist musí mať názov.', { kind: 'err' }); return; }
        if (!this.direct) { const a = { id: 'pa' + A.uid(), kind: 'pl', pl: pl.id, title: pl.name, by: S.me.name, role: A.accLab(), at: Date.now(), st: 'wait', note: '', prop: clone(this.E), base: plSub(pl), n: this.onPl }; if (this.ret) this.ret.st = 'closed'; M.apv.unshift(a); delete M.plDirty[pl.id]; this.E = clone(plSub(pl)); M.act('pl', 'Poslal(a) zmeny playlistu na schválenie', '„' + pl.name + '“ · ' + M.diff(a.base, a.prop).map((x) => x[1]).join(' · '), { pl: pl.id, apv: a.id, diff: M.diff(a.base, a.prop) }); A.toast('Zmeny sú poslané na schválenie. Kým ich moderátor neschváli, na displejoch beží pôvodný playlist.', { undo: () => { const k = M.apv.indexOf(a); if (k >= 0) M.apv.splice(k, 1); M.plDirty[pl.id] = clone(a.prop); this.E = clone(a.prop); }, label: 'Vziať späť' }); return; }
        if (!A.save()) return A.fail('Playlist', () => this.save()); const old = plSub(pl); const ch = M.diff(old, this.E); Object.assign(pl, clone(this.E)); delete M.plDirty[pl.id]; if (this.ret) this.ret.st = 'closed'; S.v++;
        const ids = [...new Set(A.plAssigns(pl.id).filter((x) => A.asState(x) === 'active').map((x) => x.place))]; const d = ids.length ? M.dlvStart('pl', pl.name, ids) : null;
        M.act('pl', 'Upravil(a) playlist „' + pl.name + '“', ch.map((x) => x[1]).join(' · '), { pl: pl.id, diff: ch, dlv: d && d.id }); const o = { undo: () => { Object.assign(pl, old); S.v++; this.E = clone(old); } };
        if (d) M.dlvToast(d, 'Playlist je uložený.', o); else A.toast(this.onPl ? 'Playlist je uložený a zmeny sa zobrazia na ' + A.loc(this.onPl) + '.' : 'Playlist je uložený.', o); },
      takeBack() { const a = this.pend; const k = M.apv.indexOf(a); M.apv.splice(k, 1); M.plDirty[this.pl.id] = clone(a.prop); this.E = clone(a.prop); A.toast('Zmeny sú vzaté späť zo schvaľovania a môžete ich upraviť.'); },
      more() { M.sh('sh-plmenu', { vm: this }, this.pl.name, 'Playlist'); }
    },
    template: `<div class="pg has-foot" v-if="ok&&E">
  <m-prev :slide="curSl?A.plView(pl,curSl):null" :size="pl.size" :orient="pl.orient" :h="260"></m-prev>
  <div class="prev-cap"><span class="grow">{{ curIt?(sel+1)+' / '+items.length+' · '+nm(curIt):'Prázdny playlist' }}</span><button class="btn btn-t btn-sm" @click="tog"><ic :n="play?'pause':'play'" :s="18"></ic>{{ play?'Zastaviť':'Prehrať' }}</button></div>
  <div class="note b mt" v-if="pend"><ic n="clock" :s="18"></ic><span>Zmeny čakajú na schválenie (poslal {{ pend.by }}, {{ M.when(pend.at) }}). Kým sa neschvália, nedajú sa upravovať.<button v-if="pend.by===S.me.name" class="lnk" style="display:block;margin-top:4px" @click="takeBack">Vziať späť a upraviť</button></span></div>
  <div class="note o mt" v-if="ret&&!pend"><ic n="undo" :s="18"></ic><span>Vrátené na úpravu ({{ ret.dec }}): „{{ ret.note }}“</span></div>
  <div class="note mt" v-if="dirty&&!pend"><ic n="edit" :s="18"></ic><span>Neuložené zmeny ({{ diff.length }}): {{ diff.map(d=>d[1]).slice(0,3).join(' · ') }}{{ diff.length>3?' …':'' }}</span></div>

  <m-sl label="Playlist"></m-sl>
  <div class="card pad">
    <label class="fld" v-if="cTime"><span class="lb req">Názov</span><input class="inp" v-model="E.name" maxlength="80"></label><p class="h3" v-else>{{ pl.name }}</p>
    <dl class="kv mt"><dt>Stav</dt><dd><st :k="A.plState(pl)"></st></dd><dt>Displej</dt><dd>{{ pl.size }}{{ A.plScope(pl)?' · '+A.plScope(pl):'' }}</dd><dt>Slučka</dt><dd>{{ A.dur(secs) }} · {{ A.n(items.filter(x=>A.itSl(x)).length,'snimka') }}</dd><dt>Vytvoril</dt><dd>{{ pl.author }}, {{ A.fmtD(pl.created) }}</dd></dl>
  </div>
  <div class="list mt" v-if="cTime"><m-sw v-model="E.loop" t="Prehrávať v slučke" s="Po poslednej snímke začne znova od prvej."></m-sw></div>

  <m-sl label="Snímky" :cnt="items.length" :link="cComp?'Pridať':''" @link="add"></m-sl>
  <div class="list"><div class="mli slrow" v-for="(x,i) in items" :key="(x.slide||x.bid)+'-'+i" :class="{sel:i===sel}" style="padding:8px 6px 8px 8px;gap:8px"><span class="ord">{{ i+1 }}</span><button style="display:flex" :aria-label="'Náhľad: '+nm(x)" @click="sel=i;stop()"><m-thumb :slide="M.sl(A.itSl(x))?A.plView(pl,M.sl(A.itSl(x))):null" :size="pl.size" :orient="pl.orient" :w="36" :h="64"></m-thumb></button><span class="grow" @click="sel=i;stop()"><span class="t ell2" style="display:block;font-size:15px">{{ nm(x) }}</span><span class="row" style="margin-top:4px"><m-step v-if="cTime" v-model="x.sec" :min="5" :max="600" :step="5" :label="'Trvanie: '+nm(x)"></m-step><span class="pill" v-else>{{ x.sec }} s</span><span class="pill o" v-if="x.valid&&x.valid.mode!=='always'"><ic n="calendar" :s="12"></ic>platnosť</span></span></span><button class="ibtn" :aria-label="'Možnosti: '+nm(x)" @click="menu(i)"><ic n="dots" :s="22"></ic></button></div>
    <button class="more-row" v-if="cComp" @click="add"><ic n="plus" :s="18"></ic> Pridať snímku</button></div>

  <m-sl label="Kde sa prehráva" :cnt="asg.length" :link="A.can('publish')?'Zverejniť':''" @link="M.go('pub',{pl:pl.id})"></m-sl>
  <div class="list" v-if="asg.length"><m-li v-for="a in (allW?asg:asg.slice(0,5))" :key="a.id" :t="M.place(a.place).name" :s="M.range(a.from,a.to)" @click="M.open('miesta','place',{id:a.place})"><template #r><st :k="M.asK[A.asState(a)]" :text="M.asLab[A.asState(a)]"></st></template></m-li><button class="more-row" v-if="asg.length>5&&!allW" @click="allW=true">Zobraziť všetky ({{ asg.length }})</button></div>
  <p class="sub" v-else>{{ pl.def?'Predvolený playlist beží na miestach bez vlastného priradenia.':'Playlist nie je zverejnený na žiadnom mieste.' }}</p>
  <button v-if="A.can('publish')||A.can('plCreate')" class="btn btn-s btn-bl mt2" @click="more"><ic n="dots" :s="18"></ic>Ďalšie akcie</button>

  <div class="foot" v-if="dirty&&!pend"><button class="btn btn-s" @click="discard">Zahodiť</button><button class="btn btn-p" @click="save"><ic :n="direct?'save':'send'" :s="18"></ic>{{ direct?(onPl?'Uložiť a zverejniť':'Uložiť'):'Poslať na schválenie' }}</button></div>
</div>
<div class="pg" v-else><m-empty icon="lock" t="Playlist nie je dostupný" s="Neexistuje, bol zmazaný alebo nie je vo vašom rozsahu."></m-empty></div>`
  };
  reg('pl', 's-pl', (p) => (M.pl(p.id) || {}).name || 'Playlist', (p) => { const x = M.pl(p.id); return x ? 'Playlist · ' + x.size : ''; });

  C['sh-item'] = {
    props: { p: Object },
    computed: { vm() { return this.p.vm; }, x() { return this.vm.items[this.p.i]; }, sl() { return M.sl(this.x && this.x.slide); }, va() { return (this.x && this.x.valid) || { mode: 'always' }; } },
    data() { return { vf: Date.now(), vt: Date.now() + 7 * 864e5 }; },
    created() { const v = this.va; if (v.mode === 'dates') { this.vf = v.from || Date.now(); this.vt = v.to || Date.now() + 7 * 864e5; } },
    methods: {
      ed() { M.closeSheet(); M.open('obsah', 'sl', { id: this.sl.id }); },
      fill() { const x = this.x; M.sh('sh-slpick', { size: this.vm.pl.size, done: (ids) => { if (ids[0]) { x.slide = ids[0]; } } }, 'Vyplniť ' + D.RS.a); },
      setV(m) { const x = this.x; if (m === 'always') delete x.valid; else x.valid = { mode: 'dates', from: this.vf, to: this.vt }; }
    },
    watch: { vf() { if (this.va.mode === 'dates') this.setV('dates'); }, vt() { if (this.va.mode === 'dates') this.setV('dates'); } },
    template: `<div class="sh-b" v-if="x">
  <div class="list"><m-li v-if="sl&&A.can('slide')&&A.slOk(sl)" ic="edit" t="Upraviť snímku" :s="'Zmena sa prejaví vo všetkých playlistoch so snímkou ('+A.slideUse(sl.id).length+')'" @click="ed"></m-li>
    <m-li v-if="!x.slide&&vm.cFill" ic="image" :t="'Vyplniť '+D.RS.a" s="Vyberte snímku zo zoznamu snímok" @click="fill"></m-li>
    <m-li v-if="vm.cComp" ic="chu" t="Posunúť vyššie" :chev="false" @click="vm.mv(p.i,-1);M.closeSheet()"></m-li><m-li v-if="vm.cComp" ic="chd" t="Posunúť nižšie" :chev="false" @click="vm.mv(p.i,1);M.closeSheet()"></m-li></div>
  <template v-if="vm.cTime"><m-sl label="Platnosť v playliste"></m-sl><m-seg :model-value="va.mode" @update:model-value="setV" label="Platnosť" :items="[['always','Vždy'],['dates','Podľa dátumu']]"></m-seg>
    <template v-if="va.mode==='dates'"><div class="mt"><m-dt v-model="vf" label="Od"></m-dt></div><div class="mt"><m-dt v-model="vt" label="Do" :min="vf"></m-dt></div><p class="xs muted mt">Mimo tohto času sa snímka v playliste preskočí.</p></template></template>
</div>
<div class="sh-f" v-if="x"><button class="btn btn-s" @click="M.closeSheet()">Hotovo</button><button v-if="vm.cComp" class="btn btn-d" @click="M.closeSheet();vm.rm(p.i)"><ic n="trash" :s="18"></ic>Odstrániť z playlistu</button></div>`
  };
  C['sh-plmenu'] = {
    props: { p: Object }, computed: { vm() { return this.p.vm; }, pl() { return this.vm.pl; } },
    methods: {
      dup() { const c = this.pl; const n = Object.assign(clone(c), { id: S.playlists.length + 1, name: c.name + ' (kópia)', def: false, del: false, created: Date.now(), author: A.meName(), owner: A.meName() }); S.playlists.push(n); S.v++; M.closeSheet(); M.act('pl', 'Vytvoril(a) kópiu playlistu „' + c.name + '“', n.name, { pl: n.id }); A.toast('Vytvorila sa kópia „' + c.name + '“.'); M.replace('pl', { id: n.id }); },
      def() { const c = this.pl, old = S.playlists.find((x) => x.def); S.playlists.forEach((x) => (x.def = false)); c.def = true; S.v++; M.closeSheet(); A.toast('Predvolený playlist je teraz „' + c.name + '“.', { undo: () => { c.def = false; if (old) old.def = true; S.v++; } }); },
      del() { const c = this.pl; M.closeSheet(); M.confirm({ title: 'Zmazať playlist?', text: 'Playlist „' + c.name + '“ sa zmaže' + (A.plStats(c.id).total ? ' a prestane sa zobrazovať na ' + A.loc(A.plStats(c.id).total) + '. Na týchto miestach potom pobeží predvolený playlist.' : '.') + ' Snímky ostanú v zozname snímok.', ok: 'Zmazať', kind: 'r', run: () => { c.del = true; const gone = S.assignments.filter((a) => a.pl === c.id); gone.forEach((a) => S.assignments.splice(S.assignments.indexOf(a), 1)); delete M.plDirty[c.id]; S.v++; M.back(); A.toast('Playlist „' + c.name + '“ sa zmazal.', { undo: () => { c.del = false; gone.forEach((a) => S.assignments.push(a)); S.v++; } }); } }); }
    },
    template: `<div class="sh-b flush"><div class="list" style="border-radius:0;box-shadow:none">
  <m-li v-if="A.can('publish')" ic="send" t="Zverejniť na miestach" s="Vyberiete miesta a čas" @click="M.closeSheet();M.go('pub',{pl:pl.id})"></m-li>
  <m-li v-if="A.can('publish')&&A.plStats(pl.id).active" ic="swap" t="Prepnúť na iný playlist" :s="'Na miestach, kde teraz beží ('+A.plStats(pl.id).active+')'" @click="M.closeSheet();M.openSwitch({places:[...new Set(A.plAssigns(pl.id).filter(a=>A.asState(a)==='active'&&A.placeAct(a.place)).map(a=>a.place))]})"></m-li>
  <m-li v-if="A.can('plCreate')" ic="copy" t="Vytvoriť kópiu" s="Rovnaké snímky a časy, potom ju upravíte" @click="dup"></m-li>
</div><p class="note" style="margin:12px 16px" v-if="A.can('plCreate')||A.can('del')"><ic n="monitor" :s="16"></ic><span>Predvolený playlist, nový playlist od nuly a mazanie nastavíte v počítači.</span></p></div>`
  };
  C['sh-addsl'] = {
    props: { p: Object }, computed: { vm() { return this.p.vm; }, pl() { return this.vm.pl; }, led() { return M.isLed(this.pl.size); } },
    methods: {
      push(id, sec) { this.vm.E.slides.push({ slide: id, sec: sec || (this.led ? 10 : 15) }); this.vm.sel = this.vm.E.slides.length - 1; },
      list() { M.sh('sh-slpick', { size: this.pl.size, multi: true, done: (ids) => { ids.forEach((id) => this.push(id)); if (ids.length) A.toast(ids.length === 1 ? 'Snímka je pridaná na koniec playlistu.' : 'Pridané snímky: ' + ids.length + '.'); } }, 'Snímky zo zoznamu', this.pl.size); },
      async photo(e) { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const up = await M.readFile(f, 1600); if (!up) { A.toast('Fotku sa nepodarilo načítať.', { kind: 'err' }); return; } const it = await M.addMedia(f, 'Z telefónu'); const d = M.photoSlide(this.pl.size, it ? { mid: it.id } : { upload: up }, (it ? it.name.replace(/\.[a-z0-9]+$/i, '') : 'Fotka')); const s = A.createSlide(d); if (it) it.uses.push(s.id); S.v++; M.closeSheet(); this.push(s.id, 10); A.toast('Fotka je pridaná ako nová snímka na koniec playlistu.'); },
      gal() { M.sh('sh-mpick', { t: 'img', done: (m) => { const d = M.photoSlide(this.pl.size, { mid: m.id }, m.name.replace(/\.[a-z0-9]+$/i, '')); const s = A.createSlide(d); m.uses.push(s.id); S.v++; this.push(s.id, 10); A.toast('Obrázok z galérie je pridaný ako nová snímka.'); } }, 'Vybrať z galérie'); },
      led2() { const d = M.photoSlide(this.pl.size, {}, 'Nový text'); const s = A.createSlide(d); S.v++; M.closeSheet(); this.push(s.id, 10); M.open('obsah', 'sl', { id: s.id }); },
      blank() { this.vm.E.slides.push({ slide: null, sec: 15, bid: A.rsNew() }); M.closeSheet(); A.toast(D.RS.N + ' je pridaná. Vyplní ju editor alebo partner.'); },
      fresh() { M.closeSheet(); M.open('obsah', 'slnew', { size: this.pl.size, ret: this.pl.id }); }
    },
    template: `<div class="sh-b flush"><div class="list" style="border-radius:0;box-shadow:none">
  <m-li ic="list" t="Zo zoznamu snímok" :s="'Hotové snímky pre '+pl.size" @click="list"></m-li>
  <template v-if="!led&&A.can('slide')"><label class="mli" style="cursor:pointer"><span class="lic"><ic n="camera" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">Odfotiť</span><span class="s">Fotka sa pridá ako nová snímka na celú plochu</span></span><input type="file" accept="image/*" capture="environment" hidden @change="photo"></label>
  <label class="mli" style="cursor:pointer"><span class="lic"><ic n="image" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">Fotka z telefónu</span><span class="s">Vyberiete fotku z telefónu</span></span><input type="file" accept="image/*" hidden @change="photo"></label>
  <m-li ic="layers" t="Z galérie" s="Obrázok, ktorý už je v galérii" @click="gal"></m-li></template>
  <m-li v-if="led&&A.can('slide')" ic="text" t="Nový text na LED tabuľu" s="Snímka s textom pre túto tabuľu" @click="led2"></m-li>
  <m-li v-if="A.can('slide')&&M.full()" ic="plus" t="Nová snímka" s="Vyberiete rozloženie a obsah sekcií" @click="fresh"></m-li>
  <m-li v-if="A.can('slotCreate')&&M.full()" ic="lock" :t="D.RS.N" :s="'Miesto v playliste, ktoré vyplní editor alebo partner'" @click="blank"></m-li>
</div></div>`
  };
  /* výber snímok zo zoznamu */
  C['sh-slpick'] = {
    props: { p: Object }, data() { return { q: '', sel: [], n: PER }; },
    computed: { rows() { S.v; return S.slides.filter((x) => !x.del && A.slOk(x) && (!this.p.size || A.szs(x).includes(this.p.size)) && M.match(this.q, x.name)).slice().reverse(); } },
    methods: { tog(id) { if (!this.p.multi) { this.sel = [id]; return; } const i = this.sel.indexOf(id); i >= 0 ? this.sel.splice(i, 1) : this.sel.push(id); }, done() { const ids = this.sel.slice(); M.closeSheet(); this.p.done(ids); } },
    template: `<div class="sh-b"><m-srch v-model="q" ph="Hľadať snímku"></m-srch><div class="list mt"><button v-for="x in rows.slice(0,n)" :key="x.id" class="mli" :class="{sel:sel.includes(x.id)}" @click="tog(x.id)"><m-thumb :slide="x" :w="36" :h="64"></m-thumb><span class="grow"><span class="t" style="display:block">{{ x.name }}</span><span class="s">{{ (S.patterns[x.patternId-1]||{}).name }}</span></span><ic v-if="sel.includes(x.id)" n="check" :s="22" style="color:var(--tealf)"></ic></button><button class="more-row" v-if="rows.length>n" @click="n+=PER">Zobraziť ďalšie</button></div><p class="sub mt" v-if="!rows.length">Pre túto veľkosť displeja nie je žiadna snímka.</p></div>
  <div class="sh-f"><button class="btn btn-s" @click="M.closeSheet()">Zrušiť</button><button class="btn btn-p" :disabled="!sel.length" @click="done">{{ p.multi?'Pridať ('+sel.length+')':'Vybrať' }}</button></div>`
  };
  /* výber súboru z galérie */
  C['sh-mpick'] = {
    props: { p: Object }, data() { return { sel: null }; },
    computed: { rows() { S.v; return S.media.items.filter((m) => !m.del && (!this.p.t || m.t === this.p.t) && (!M.isP() || m.by === S.me.name)); } },
    methods: { done() { const m = this.sel; M.closeSheet(); this.p.done(m); } },
    template: `<div class="sh-b"><div class="gal"><button v-for="m in rows" :key="m.id" :class="{sel:sel===m,aud:m.t==='aud'}" :style="m.t!=='aud'?{backgroundImage:M.mediaBg(m)}:null" :aria-pressed="String(sel===m)" @click="sel=m"><span class="k" v-if="m.t!=='img'"><ic :n="m.t==='vid'?'video':'speaker'" :s="12"></ic>{{ m.dur }}</span><span class="nm">{{ m.name }}</span></button></div><p class="sub" v-if="!rows.length">Galéria je prázdna.</p></div>
  <div class="sh-f"><button class="btn btn-s" @click="M.closeSheet()">Zrušiť</button><button class="btn btn-p" :disabled="!sel" @click="done">Vybrať</button></div>`
  };

  /* ---------- Nový playlist ---------- */
  C['s-plnew'] = {
    data() { return { name: '', size: '31″', from: 'empty', src: 0, sls: [], err: '' }; },
    computed: { srcPl() { return M.pl(this.src); } },
    methods: {
      pickSrc() { M.sh('sh-pl', { cur: this.src, done: (id) => { this.src = id; const p = M.pl(id); if (p) this.size = p.size; } }, 'Kópia playlistu'); },
      pickSl() { M.sh('sh-slpick', { size: this.size, multi: true, done: (ids) => (this.sls = ids) }, 'Snímky do playlistu', this.size); },
      go() { const n = this.name.trim(); if (!n) { this.err = 'Zadajte názov playlistu.'; return; } if (!A.save()) return A.fail('Playlist', () => this.go());
        const items = this.from === 'copy' && this.srcPl ? clone(this.srcPl.slides) : this.from === 'slides' ? this.sls.map((id) => ({ slide: id, sec: M.isLed(this.size) ? 10 : 15 })) : [];
        const pl = Object.assign(A.blank('playlist'), { id: S.playlists.length + 1, name: n, size: this.size, sizes: [this.size], slides: items, created: Date.now(), author: A.meName(), owner: A.meName() }); if (M.orientOf(this.size) === 'h' && D.ORIG.includes(this.size)) pl.orient = 'v'; S.playlists.push(pl); S.v++; A.toast('Playlist „' + n + '“ je vytvorený.' + (items.length ? '' : ' Pridajte doň snímky.')); M.replace('pl', { id: pl.id }); }
    },
    template: `<div class="pg has-foot">
  <label class="fld"><span class="lb req">Názov</span><input class="inp" :class="{err}" v-model="name" maxlength="80" placeholder="Napríklad Žilina – zimné oznamy"><span class="err-t" v-if="err">{{ err }}</span></label>
  <m-sl label="Displej"></m-sl><div class="chips wrap"><button v-for="s in M.sizes()" :key="s" class="chip" :class="{on:size===s}" @click="size=s;sls=[]">{{ s }}</button></div>
  <m-sl label="Začať z"></m-sl>
  <div class="list"><m-opt :on="from==='empty'" t="Prázdny playlist" s="Snímky pridáte v ďalšom kroku" @pick="from='empty'"></m-opt><m-opt :on="from==='slides'" t="Zo snímok" :s="sls.length?A.n(sls.length,'snimka')+' vybrané':'Vyberiete hotové snímky'" @pick="from='slides';!sls.length&&pickSl()"></m-opt><m-opt :on="from==='copy'" t="Kópia playlistu" :s="srcPl?srcPl.name:'Rovnaké snímky a časy ako iný playlist'" @pick="from='copy';!src&&pickSrc()"></m-opt></div>
  <button class="btn btn-t mt" v-if="from==='slides'" @click="pickSl">Zmeniť výber snímok</button><button class="btn btn-t mt" v-if="from==='copy'" @click="pickSrc">Vybrať iný playlist</button>
  <div class="foot"><button class="btn btn-s" @click="M.back()">Zrušiť</button><button class="btn btn-p" @click="go">Vytvoriť playlist</button></div>
</div>`
  };
  reg('plnew', 's-plnew', 'Nový playlist');

  /* ---------- Nová snímka: displej → rozloženie (alebo fotka) ---------- */
  C['s-slnew'] = {
    props: { p: Object }, data() { return { size: this.p.size || '31″', pat: 0, q: '' }; },
    computed: { pats() { S.v; return S.patterns.filter((x) => !x.del && A.szs(x).includes(this.size) && M.match(this.q, x.name)); }, led() { return M.isLed(this.size); } },
    methods: {
      next() { const pt = S.patterns[this.pat - 1]; if (!pt) return; const d = A.blank('slide'); let first = true; d.sections = {}; pt.zones.forEach((z) => { d.sections[z.id] = z.role === 'hl' ? D.mkSection('header', { title: 'Nová snímka', day: true }) : first && !z.role ? ((first = false), this.led ? D.mkSection('ledtext', { text: 'Nový text' }) : D.mkSection('image', { img: 'sc7' })) : null; }); Object.assign(d, { name: 'Nová snímka', patternId: pt.id, size: this.size, sizes: [this.size], orient: pt.orient || M.orientOf(this.size), touch: !!pt.touch }); M.replace('sl', { draft: d, ret: this.p.ret }); },
      async photo(e) { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const it = await M.addMedia(f, 'Z telefónu'); if (!it) return; const d = M.photoSlide(this.size, { mid: it.id }, it.name.replace(/\.[a-z0-9]+$/i, '')); M.replace('sl', { draft: d, ret: this.p.ret, mid: it.id }); }
    },
    template: `<div class="pg has-foot">
  <m-sl label="Displej"></m-sl><div class="chips wrap"><button v-for="s in M.sizes()" :key="s" class="chip" :class="{on:size===s}" @click="size=s;pat=0">{{ s }}</button></div>
  <template v-if="p.photo&&!led"><m-sl label="Fotka"></m-sl><div class="btns"><label class="btn btn-p"><ic n="camera" :s="18"></ic>Odfotiť<input type="file" accept="image/*" capture="environment" hidden @change="photo"></label><label class="btn btn-s"><ic n="image" :s="18"></ic>Z telefónu<input type="file" accept="image/*" hidden @change="photo"></label></div><p class="xs muted mt">Fotka sa vloží na celú plochu displeja a uloží do galérie (priečinok Z telefónu).</p></template>
  <template v-else><m-sl label="Rozloženie" :cnt="pats.length"></m-sl><m-srch v-model="q" ph="Hľadať rozloženie"></m-srch>
    <div class="gal mt" style="grid-template-columns:repeat(3,1fr)"><button v-for="x in pats" :key="x.id" :class="{sel:pat===x.id}" style="background:var(--surface);border:1px solid var(--line);flex-direction:column;align-items:stretch;padding:6px;aspect-ratio:auto" :aria-pressed="String(pat===x.id)" @click="pat=x.id"><span style="display:block;margin:0 auto" :style="{width:M.fit(size,x.orient,80,110).w+'px',height:M.fit(size,x.orient,80,110).h+'px'}" v-html="PV.patThumb(x,{h:100*M.fit(size,x.orient,80,110).h/M.fit(size,x.orient,80,110).w,sel:''})"></span><span class="xs" style="color:var(--ink);margin-top:4px;line-height:1.2">{{ x.name }}</span></button></div>
    <p class="sub mt" v-if="!pats.length">Pre {{ size }} nie je žiadne rozloženie. <button v-if="A.can('pattern')" class="lnk" @click="M.go('patnew',{size})">Vytvoriť rozloženie</button></p></template>
  <div class="foot" v-if="!p.photo||led"><button class="btn btn-s" @click="M.back()">Zrušiť</button><button class="btn btn-p" :disabled="!pat" @click="next">Pokračovať</button></div>
</div>`
  };
  reg('slnew', 's-slnew', (p) => (p.photo ? 'Snímka z fotky' : 'Nová snímka'));

  /* ---------- Editor snímky: ťuknutím na sekciu sa upravuje, polia podľa desktopu (A.SNF, A.SNFL) ---------- */
  const POS9 = [['left top', '↖'], ['center top', '↑'], ['right top', '↗'], ['left center', '←'], ['center center', '•'], ['right center', '→'], ['left bottom', '↙'], ['center bottom', '↓'], ['right bottom', '↘']];
  C['m-fields'] = {
    props: { sec: Object, led: Boolean, dis: Boolean },
    computed: { fs() { const F = (this.led ? A.SNFL : A.SNF) || {}; return (F[this.sec.type] || []).filter((f) => ['check', 'text', 'area', 'seg', 'sel', 'cards', 'num', 'ord', 'lnum', 'color', 'note', 'list', 'pos', 'lcol'].includes(f.t)); } },
    methods: {
      vis(f) { try { return !f.show || f.show(this.sec.props); } catch (e) { return true; } },
      lab(f) { return typeof f.l === 'function' ? f.l(this.sec.props) : f.l; }, ph(f) { return typeof f.ph === 'function' ? f.ph(this.sec.props) : f.ph || ''; },
      pv(k, d) { const p = this.sec.props || {}; if (k === 'fitC') return p.fit === 'contain'; const v = p[k]; return v === undefined ? d : v; },
      set(f, v) { const p = this.sec.props; if (f.num || ['num', 'ord', 'lnum'].includes(f.t)) v = v === '' ? '' : +v; if (f.p === 'fitC') { p.fit = v ? 'contain' : 'cover'; if (v && !p.pos) p.pos = this.sec.type === 'video' ? 'center center' : 'center top'; } else p[f.p] = v; },
      lst(f) { const a = this.pv(f.p, []); return Array.isArray(a) ? a : []; },
      lset(f, i, v) { const a = this.lst(f).slice(); a[i] = v; this.sec.props[f.p] = a; }, ladd(f) { const a = this.lst(f).slice(); a.push('Nová položka'); this.sec.props[f.p] = a; if (f.par && Array.isArray(this.sec.props[f.par])) this.sec.props[f.par].push(this.sec.props[f.par][0] || ''); }, lrm(f, i) { const a = this.lst(f).slice(); a.splice(i, 1); this.sec.props[f.p] = a; if (f.par && Array.isArray(this.sec.props[f.par])) this.sec.props[f.par].splice(i, 1); }
    },
    template: `<div><template v-for="f in fs" :key="f.p+f.t"><template v-if="vis(f)">
  <h3 class="sl" v-if="f.h" style="margin-top:16px">{{ f.h }}</h3>
  <p class="note mt" v-if="f.t==='note'"><ic n="info" :s="16"></ic><span>{{ lab(f) }}</span></p>
  <div class="list mt" v-else-if="f.t==='check'"><m-sw :model-value="!!pv(f.p,f.d)" @update:model-value="set(f,$event)" :t="lab(f)" :s="f.hint" :dis="dis"></m-sw></div>
  <label class="fld" v-else-if="f.t==='text'"><span class="lb">{{ lab(f) }}</span><input class="inp" :value="pv(f.p,'')" :maxlength="f.max||200" :placeholder="ph(f)" :disabled="dis" @input="set(f,$event.target.value)"><span class="xs muted" v-if="f.hint" style="display:block;margin-top:4px">{{ f.hint }}</span></label>
  <label class="fld" v-else-if="f.t==='area'"><span class="lb">{{ lab(f) }}</span><textarea class="inp" :value="pv(f.p,'')" :maxlength="f.max||1000" :disabled="dis" @input="set(f,$event.target.value)"></textarea></label>
  <div class="fld" v-else-if="['seg','sel','cards'].includes(f.t)"><span class="lb">{{ lab(f) }}</span><div class="chips wrap" role="radiogroup" :aria-label="lab(f)"><button v-for="o in f.o" :key="String(o[0])" type="button" class="chip" role="radio" :aria-checked="String(pv(f.p,f.d)===o[0]||(f.num&&+pv(f.p,f.d)===+o[0]))" :class="{on:pv(f.p,f.d)===o[0]||(f.num&&+pv(f.p,f.d)===+o[0])}" :disabled="dis" @click="set(f,o[0])"><span v-if="f.sw" :style="{width:'14px',height:'14px',display:'inline-block',border:'1px solid #999',background:(A.HCOL.find(c=>c[0]===o[0])||[])[2]}"></span>{{ o[1] }}</button></div><span class="xs muted" v-if="f.hint" style="display:block;margin-top:4px">{{ f.hint }}</span></div>
  <label class="fld" v-else-if="['num','ord','lnum'].includes(f.t)"><span class="lb">{{ lab(f) }}</span><input class="inp" type="number" inputmode="numeric" :min="f.min" :max="f.max" :value="pv(f.p,f.d===undefined?'':f.d)" :placeholder="ph(f)" :disabled="dis" @input="set(f,$event.target.value)"></label>
  <label class="fld row" v-else-if="f.t==='color'"><span class="lb grow" style="margin:0">{{ lab(f) }}</span><input type="color" :value="pv(f.p,f.d)" :disabled="dis" @input="set(f,$event.target.value)" style="width:56px;height:40px;border:1px solid var(--line2);border-radius:4px"></label>
  <div class="fld" v-else-if="f.t==='pos'"><span class="lb">{{ lab(f) }}</span><div style="display:grid;grid-template-columns:repeat(3,44px);gap:4px"><button v-for="o in POS9" :key="o[0]" type="button" class="chip" style="justify-content:center;padding:0" :class="{on:pv(f.p,f.d)===o[0]}" :aria-label="o[0]" @click="set(f,o[0])">{{ o[1] }}</button></div></div>
  <div class="fld" v-else-if="f.t==='lcol'"><span class="lb">{{ lab(f) }}</span><div class="chips wrap"><button v-for="c in D.LEDCOL" :key="c[0]" class="chip" :class="{on:pv(f.p,'amber')===c[0]}" @click="set(f,c[0])"><span :style="{width:'12px',height:'12px',borderRadius:'50%',display:'inline-block',background:c[2]}"></span>{{ c[1] }}</button></div></div>
  <div class="fld" v-else-if="f.t==='list'"><span class="lb">{{ lab(f) }}</span><div class="col"><div class="row" v-for="(v,i) in lst(f)" :key="i"><input class="inp" :value="v" :disabled="dis" @input="lset(f,i,$event.target.value)" :aria-label="lab(f)+' '+(i+1)"><button class="ibtn" :aria-label="'Odstrániť položku '+(i+1)" :disabled="dis||lst(f).length<=1" @click="lrm(f,i)"><ic n="x" :s="20"></ic></button></div><button class="btn btn-t btn-sm" style="align-self:flex-start" v-if="!dis&&lst(f).length<(f.max||6)" @click="ladd(f)"><ic n="plus" :s="16"></ic>Pridať položku</button></div></div>
</template></template></div>`,
    data() { return { POS9 }; }
  };

  C['s-sl'] = {
    props: { p: Object },
    data() { return { W: null, z: '', base: '' }; },
    created() { const s = this.p.id ? M.sl(this.p.id) : null; this.W = clone(s || this.p.draft); this.base = JSON.stringify(this.W); const zs = this.pat ? this.pat.zones : []; this.z = (zs.find((q) => this.W.sections[q.id]) || zs[0] || {}).id || ''; },
    computed: {
      sl() { S.v; return this.p.id ? M.sl(this.p.id) : null; },
      isNew() { return !this.p.id; },
      pat() { return this.W ? S.patterns[this.W.patternId - 1] : null; },
      led() { return this.W && M.isLed(this.W.size); },
      zs() { const r = { hl: 'Hlavička', pat: 'Pätička' }; let i = 0; return (this.pat ? PWG.order(this.pat.zones) : []).map((q) => ({ id: q.id, L: String.fromCharCode(65 + i++), role: r[q.role] || '', sec: this.W.sections[q.id] })); },
      sec() { return this.W && this.z ? this.W.sections[this.z] : null; },
      ty() { return this.sec ? D.TYPE[this.sec.type] || { name: this.sec.type } : null; },
      can() { return this.isNew ? A.can('slide') : A.can('slide') && A.slOk(this.sl); },
      canSec() { return this.can && (!this.sec || A.secOk(this.sec.type)); },
      dirty() { return JSON.stringify(this.W) !== this.base; },
      use() { S.v; return this.sl ? A.slideUse(this.sl.id) : []; },
      media() { const p = this.sec && this.sec.props; return p && p.mid ? S.media.items.find((m) => m.id === p.mid) : null; }
    },
    methods: {
      tyName(s) { return s ? (D.TYPE[s.type] || {}).name || s.type : 'Prázdna'; },
      pickType() { M.sh('sh-type', { led: this.led, touch: !!this.W.touch, wide: M.orientOf(this.W.size) === 'h' || this.W.orient === 'h', cur: this.sec && this.sec.type, done: (t) => { const old = this.W.sections[this.z]; this.W.sections[this.z] = D.mkSection(t, old && old.type === t ? old.props : {}); } }, 'Obsah sekcie ' + (this.zs.find((q) => q.id === this.z) || {}).L); },
      clear() { this.W.sections[this.z] = null; },
      galImg(t) { M.sh('sh-mpick', { t, done: (m) => { const p = this.sec.props; p.mid = m.id; p.upload = ''; if (t === 'vid') p.name = m.name; } }, t === 'vid' ? 'Video z galérie' : 'Obrázok z galérie'); },
      async ph(e) { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const it = await M.addMedia(f, 'Z telefónu'); if (!it) return; const p = this.sec.props; p.mid = it.id; p.upload = ''; A.toast('Fotka je v galérii (Z telefónu) a v sekcii.'); },
      scene(id) { const p = this.sec.props; p.img = id; p.mid = ''; p.upload = ''; },
      save() { if (M.guardOff()) return; if (!this.W.name.trim()) { A.toast('Snímka musí mať názov.', { kind: 'err' }); return; } if (!A.save()) return A.fail('Snímku', () => this.save());
        if (this.isNew) { const s = A.createSlide(this.W); if (this.p.mid) { const m = S.media.items.find((x) => x.id === this.p.mid); if (m) m.uses.push(s.id); } S.v++; this.base = JSON.stringify(this.W); if (this.p.ret) { M.pend = { pl: this.p.ret, slide: s.id }; A.toast('Snímka „' + s.name + '“ je vytvorená.'); M.back(); } else { A.toast('Snímka „' + s.name + '“ je vytvorená.'); M.replace('sl', { id: s.id }); } return; }
        const s = this.sl, old = clone(s); Object.assign(s, clone(this.W), { updated: Date.now(), author: A.meName() }); S.v++; this.base = JSON.stringify(this.W); M.act('sl', 'Upravil(a) snímku „' + s.name + '“', this.use.length ? 'V ' + this.use.length + (this.use.length === 1 ? ' playliste' : ' playlistoch') : 'Nepoužitá snímka', {}); A.toast(this.use.length ? 'Snímka je uložená, zmena sa prejaví v ' + this.use.length + (this.use.length === 1 ? ' playliste.' : ' playlistoch.') : 'Snímka je uložená.', { undo: () => { Object.assign(s, old); S.v++; this.W = clone(old); this.base = JSON.stringify(this.W); } }); },
      more() { M.sh('sh-slmenu', { vm: this }, this.sl.name, 'Snímka'); },
      reset() { this.W = JSON.parse(this.base); }
    },
    template: `<div class="pg has-foot" v-if="W&&pat">
  <m-prev :slide="W" :size="W.size" :orient="W.orient" :h="300" edit :sel="z" @zone="z=$event"></m-prev>
  <p class="prev-cap"><ic n="info" :s="16"></ic>Ťuknite na časť snímky, ktorú chcete upraviť.</p>
  <div class="chips mt" role="tablist" aria-label="Sekcie snímky"><button v-for="q in zs" :key="q.id" class="chip" role="tab" :aria-selected="String(z===q.id)" :class="{on:z===q.id}" @click="z=q.id"><b>{{ q.L }}</b>{{ q.role?q.role+' · ':'' }}{{ tyName(q.sec) }}</button></div>
  <div class="card pad">
    <div class="row"><span class="lic" :class="sec?'':'n'"><ic :n="sec?(ty.ic||'layers'):'plus'" :s="22"></ic></span><span class="grow"><span class="h3" style="display:block">{{ sec?ty.name:'Prázdna sekcia' }}</span><span class="xs muted">{{ sec?(ty.desc||ty.sub||''):'Sekcia sa na displeji nezobrazí.' }}</span></span><button v-if="can" class="btn btn-s btn-sm" @click="pickType">{{ sec?'Zmeniť':'Pridať obsah' }}</button></div>
    <p class="why" v-if="sec&&can&&!canSec"><ic n="lock" :s="16"></ic>Tento typ obsahu smie upravovať moderátor alebo administrátor.</p>
    <template v-if="sec&&sec.type==='image'"><h3 class="sl" style="margin-top:16px">Obrázok</h3><p class="sm">{{ media?media.name:sec.props.upload?'Vlastná fotka':(D.SCENES.find(x=>x.id===sec.props.img)||{}).name||'Ukážkový obrázok' }}</p>
      <div class="btns mt" v-if="canSec"><label class="btn btn-s btn-sm"><ic n="camera" :s="16"></ic>Odfotiť<input type="file" accept="image/*" capture="environment" hidden @change="ph"></label><label class="btn btn-s btn-sm"><ic n="phone" :s="16"></ic>Z telefónu<input type="file" accept="image/*" hidden @change="ph"></label><button class="btn btn-s btn-sm" @click="galImg('img')"><ic n="image" :s="16"></ic>Z galérie</button></div>
      <div class="gal mt" v-if="canSec" style="grid-template-columns:repeat(4,1fr)"><button v-for="x in D.SCENES" :key="x.id" :class="{sel:!sec.props.mid&&!sec.props.upload&&sec.props.img===x.id}" :style="{backgroundImage:PV.scene(x.id)}" :aria-label="x.name" @click="scene(x.id)"></button></div></template>
    <template v-if="sec&&sec.type==='video'"><h3 class="sl" style="margin-top:16px">Video</h3><div class="chips wrap"><button v-for="c in D.CLIPS" :key="c.id" class="chip" :class="{on:!sec.props.mid&&sec.props.clip===c.id}" :disabled="!canSec" @click="sec.props.clip=c.id;sec.props.mid=''">{{ c.name }}</button><button class="chip" :class="{on:!!sec.props.mid}" :disabled="!canSec" @click="galImg('vid')"><ic n="video" :s="16"></ic>{{ media?media.name:'Z galérie' }}</button></div></template>
    <m-fields v-if="sec" :sec="sec" :led="led" :dis="!canSec"></m-fields>
    <button v-if="sec&&can&&canSec" class="btn btn-t btn-sm mt" @click="clear"><ic n="x" :s="16"></ic>Vyprázdniť sekciu</button>
  </div>
  <m-sl label="Snímka"></m-sl>
  <div class="card pad"><label class="fld"><span class="lb req">Názov</span><input class="inp" v-model="W.name" :disabled="!can" maxlength="80"></label>
    <dl class="kv mt"><dt>Displej</dt><dd>{{ W.size }}</dd><dt>Rozloženie</dt><dd>{{ pat.name }}</dd><template v-if="sl"><dt>Upravil</dt><dd>{{ sl.author }}, {{ A.fmt(sl.updated) }}</dd></template></dl></div>
  <template v-if="sl"><m-sl label="V playlistoch" :cnt="use.length"></m-sl><div class="list" v-if="use.length"><m-li v-for="x in use.slice(0,8)" :key="x.id" :t="x.name" :s="A.n(A.plStats(x.id).total,'miesto')" @click="M.open('obsah','pl',{id:x.id})"></m-li></div><p class="sub" v-else>Snímka nie je v žiadnom playliste.</p>
    <button v-if="M.full()||M.isP()" class="btn btn-s btn-bl mt2" @click="more"><ic n="dots" :s="18"></ic>Ďalšie akcie</button></template>
  <div class="foot" v-if="can&&(dirty||isNew)"><button class="btn btn-s" @click="isNew?M.back():reset()">{{ isNew?'Zrušiť':'Zahodiť' }}</button><button class="btn btn-p" @click="save"><ic n="save" :s="18"></ic>{{ isNew?(p.ret?'Vytvoriť a pridať':'Vytvoriť snímku'):'Uložiť' }}</button></div>
</div>`
  };
  reg('sl', 's-sl', (p) => (p.id ? (M.sl(p.id) || {}).name || 'Snímka' : 'Nová snímka'), (p) => { const s = p.id ? M.sl(p.id) : p.draft; return s ? 'Snímka · ' + s.size : ''; });

  C['sh-type'] = {
    props: { p: Object },
    computed: { rows() { return D.TYPES.filter((t) => (this.p.led ? !!(A.SNFL || {})[t.id] : !t.led && t.id !== 'text' ? true : !t.led)).map((t) => ({ t, why: !A.secOk(t.id) ? 'Smie moderátor alebo administrátor' : t.id === 'infomenu' && !this.p.touch ? 'Len na dotykovej snímke' : t.id === 'vroute' && !this.p.wide ? 'Len pre snímku na šírku vo vozidle' : '' })); } },
    methods: { go(r) { if (r.why) return; M.closeSheet(); this.p.done(r.t.id); } },
    template: `<div class="sh-b flush"><div class="list" style="border-radius:0;box-shadow:none"><button v-for="r in rows" :key="r.t.id" class="mli" :class="{dis:!!r.why,sel:p.cur===r.t.id}" :aria-disabled="r.why?'true':null" @click="go(r)"><span class="lic" :class="r.why?'n':''"><ic :n="r.t.ic||'layers'" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">{{ r.t.name }}{{ r.t.sub?' – '+r.t.sub:'' }}</span><span class="s">{{ r.why||r.t.desc }}</span></span><ic v-if="r.why" n="lock" :s="18" class="chev"></ic></button></div></div>`
  };
  C['sh-slmenu'] = {
    props: { p: Object }, computed: { vm() { return this.p.vm; }, sl() { return this.vm.sl; } },
    methods: {
      dup() { const c = this.sl; const n = Object.assign(clone(c), { id: S.slides.length + 1, name: c.name + ' (kópia)', del: false, updated: Date.now(), author: A.meName(), owner: A.meName() }); S.slides.push(n); S.v++; M.closeSheet(); A.toast('Vytvorila sa kópia snímky.'); M.replace('sl', { id: n.id }); },
      del() { const c = this.sl; const use = A.slideUse(c.id); M.closeSheet(); M.confirm({ title: 'Zmazať snímku?', text: 'Snímka „' + c.name + '“ sa zmaže' + (use.length ? ' a odstráni z ' + use.length + (use.length === 1 ? ' playlistu.' : ' playlistov.') : '.'), ok: 'Zmazať', kind: 'r', run: () => { c.del = true; const hit = []; S.playlists.forEach((pl) => [pl.slides].concat(Object.values(pl.dsl || {})).forEach((a) => { let i; while ((i = a.findIndex((x) => x.slide === c.id)) >= 0) hit.push([a, a.splice(i, 1)[0], i]); })); S.v++; M.back(); A.toast('Snímka „' + c.name + '“ sa zmazala.', { undo: () => { c.del = false; hit.reverse().forEach(([a, x, i]) => a.splice(i, 0, x)); S.v++; } }); } }); },
      send() { M.closeSheet(); M.go('partnew', { sl: this.sl.id }); }
    },
    template: `<div class="sh-b flush"><div class="list" style="border-radius:0;box-shadow:none">
  <m-li v-if="M.isP()" ic="send" t="Poslať na schválenie" s="Do vašej plochy na displejoch" @click="send"></m-li>
  <m-li v-if="A.can('slide')" ic="copy" t="Duplikovať" @click="dup"></m-li>
  <m-li v-if="A.can('del')||(M.isP()&&sl.owner===S.me.name)" ic="trash" icc="r" t="Zmazať snímku" @click="del"></m-li>
</div></div>`
  };

  /* ---------- Rozloženie: editor sekcií (PWG z desktopu) ---------- */
  const PRE = [['1×1', [[0, 0, 100, 100]]], ['2 riadky', [[0, 0, 100, 50], [0, 50, 100, 50]]], ['3 riadky', [[0, 0, 100, 33.33], [0, 33.33, 100, 33.34], [0, 66.67, 100, 33.33]]], ['2 stĺpce', [[0, 0, 50, 100], [50, 0, 50, 100]]], ['2 × 2', [[0, 0, 50, 50], [50, 0, 50, 50], [0, 50, 50, 50], [50, 50, 50, 50]]], ['Hlavička + obsah', [[0, 0, 100, 12, 'hl'], [0, 12, 100, 88]]], ['Hlavička + 2', [[0, 0, 100, 12, 'hl'], [0, 12, 100, 44], [0, 56, 100, 44]]], ['Obsah + pás', [[0, 0, 100, 85], [0, 85, 100, 15]]]];
  C['s-pat'] = {
    props: { p: Object },
    data() { return { W: null, z: '', base: '', pre: 0, W0: 340 }; },
    created() { const pt = this.p.id ? S.patterns[this.p.id - 1] : null; const size = this.p.size || '31″'; this.W = pt ? { name: pt.name, zones: clone(pt.zones), touch: !!pt.touch, size: pt.size, orient: pt.orient } : { name: 'Nové rozloženie', zones: [{ id: 'z1', x: 0, y: 0, w: 100, h: 100, role: '' }], touch: false, size, orient: M.orientOf(size) }; this.base = JSON.stringify(this.W); this.z = this.W.zones[0].id; },
    mounted() { this.W0 = Math.max(220, this.$el.clientWidth - 32); },
    computed: {
      pt() { S.v; return this.p.id ? S.patterns[this.p.id - 1] : null; }, isNew() { return !this.p.id; },
      box() { return M.fit(this.W.size, this.W.orient, this.W0, 300); }, zs() { let i = 0; return PWG.order(this.W.zones).map((q) => Object.assign({ L: String.fromCharCode(65 + i++) }, q)); },
      cur() { return this.W.zones.find((q) => q.id === this.z); }, use() { S.v; return this.pt ? A.patUse(this.pt.id) : []; }, can() { return A.can('pattern'); }, dirty() { return JSON.stringify(this.W) !== this.base; },
      nb() { return PWG.neighbor(this.W.zones, this.z); }
    },
    methods: {
      op(fn, ...a) { const r = PWG[fn](this.W.zones, this.z, ...a); if (!r) { A.toast(fn === 'splitZ' ? 'Sekcia je príliš malá na rozdelenie.' : 'Túto sekciu nejde zlúčiť ani odstrániť.', { kind: 'err' }); return; } this.W.zones = r.zs; if (r.ids) this.z = r.ids[1]; else if (r.id) this.z = r.id; else if (!this.W.zones.find((q) => q.id === this.z)) this.z = this.W.zones[0].id; },
      role(r) { const c = this.cur; c.role = c.role === r ? '' : r; },
      preset(i) { this.pre = i; this.W.zones = PRE[i][1].map((q, k) => ({ id: 'z' + (k + 1), x: q[0], y: q[1], w: q[2], h: q[3], role: q[4] || '' })); this.z = 'z1'; },
      setSize(s) { this.W.size = s; this.W.orient = M.orientOf(s); this.W0 = Math.max(220, this.$el.clientWidth - 32); },
      save() { if (!this.W.name.trim()) { A.toast('Rozloženie musí mať názov.', { kind: 'err' }); return; } if (!PWG.valid(this.W.zones)) { A.toast('Sekcie musia pokryť celú plochu bez medzier.', { kind: 'err' }); return; }
        const go = () => { if (!A.save()) return A.fail('Rozloženie', () => this.save()); if (this.isNew) { const pt = { id: S.patterns.length + 1, size: this.W.size, orient: this.W.orient, name: this.W.name.trim(), zones: clone(this.W.zones), touch: this.W.touch, template: false, bi: 0, hdr: 0, ftr: 0, sizes: [this.W.size] }; S.patterns.push(pt); S.v++; this.base = JSON.stringify(this.W); A.toast('Rozloženie „' + pt.name + '“ je vytvorené.'); M.replace('pat', { id: pt.id }); return; }
          const pt = this.pt, old = { name: pt.name, zones: clone(pt.zones), touch: pt.touch }; Object.assign(pt, { name: this.W.name.trim(), zones: clone(this.W.zones), touch: this.W.touch }); S.v++; this.base = JSON.stringify(this.W); A.toast('Rozloženie je uložené' + (this.use.length ? ', zmena sa prejavila v ' + this.use.length + ' snímkach.' : '.'), { undo: () => { Object.assign(pt, old); S.v++; } }); };
        if (!this.isNew && this.use.length) M.confirm({ title: 'Zmeniť rozloženie v ' + this.use.length + ' snímkach?', text: 'Rozloženie používajú snímky na displejoch. Obsah zrušených sekcií sa na nich prestane zobrazovať.', ok: 'Uložiť', kind: 'o', run: go }); else go(); },
      del() { const pt = this.pt; M.confirm({ title: 'Zmazať rozloženie?', text: 'Rozloženie „' + pt.name + '“ sa zmaže.', ok: 'Zmazať', kind: 'r', run: () => { pt.del = true; S.v++; M.back(); A.toast('Rozloženie sa zmazalo.', { undo: () => { pt.del = false; S.v++; } }); } }); },
      dup() { const c = this.pt; const n = Object.assign(clone(c), { id: S.patterns.length + 1, name: c.name + ' (kópia)', del: false, template: false }); S.patterns.push(n); S.v++; A.toast('Vytvorila sa kópia rozloženia.'); M.replace('pat', { id: n.id }); }
    },
    template: `<div class="pg has-foot" v-if="W">
  <template v-if="isNew"><m-sl label="Displej"></m-sl><div class="chips wrap"><button v-for="s in M.sizes()" :key="s" class="chip" :class="{on:W.size===s}" @click="setSize(s)">{{ s }}</button></div>
    <m-sl label="Začať z"></m-sl><div class="chips"><button v-for="(x,i) in PRE" :key="i" class="chip" :class="{on:pre===i}" @click="preset(i)">{{ x[0] }}</button></div></template>
  <div class="zone-ed mt" :style="{width:box.w+'px',height:box.h+'px'}" role="group" aria-label="Sekcie rozloženia"><button v-for="q in zs" :key="q.id" class="z" :class="{sel:z===q.id,hl:q.role}" :style="{left:q.x+'%',top:q.y+'%',width:q.w+'%',height:q.h+'%'}" :aria-pressed="String(z===q.id)" :aria-label="'Sekcia '+q.L" @click="z=q.id">{{ q.L }}<small v-if="q.role" style="display:block;font-size:10px;font-weight:600">{{ q.role==='hl'?'hlavička':'pätička' }}</small></button></div>
  <p class="prev-cap" style="justify-content:center">{{ W.size }} · {{ zs.length }} {{ zs.length===1?'sekcia':zs.length<5?'sekcie':'sekcií' }}<template v-if="cur"> · vybraná {{ zs.find(q=>q.id===z).L }}: {{ Math.round(cur.w) }} × {{ Math.round(cur.h) }} %</template></p>
  <template v-if="can"><div class="btns mt"><button class="btn btn-s btn-sm" @click="op('splitZ','rows')"><ic n="rows" :s="18"></ic>Rozdeliť na riadky</button><button class="btn btn-s btn-sm" @click="op('splitZ','cols')"><ic n="cols" :s="18"></ic>Rozdeliť na stĺpce</button><button class="btn btn-s btn-sm" :disabled="!nb" @click="op('mergeNeighbor')"><ic n="merge" :s="18"></ic>Zlúčiť so susednou</button><button class="btn btn-s btn-sm" :disabled="W.zones.length<2" @click="op('removeZ')"><ic n="trash" :s="18"></ic>Odstrániť sekciu</button></div>
    <div class="chips wrap mt"><button class="chip" :class="{on:cur&&cur.role==='hl'}" @click="role('hl')"><ic n="hdr" :s="16"></ic>Hlavička</button><button class="chip" :class="{on:cur&&cur.role==='pat'}" @click="role('pat')"><ic n="ftr" :s="16"></ic>Pätička</button></div></template>
  <m-sl label="Rozloženie"></m-sl>
  <div class="card pad"><label class="fld"><span class="lb req">Názov</span><input class="inp" v-model="W.name" :disabled="!can" maxlength="60"></label></div>
  <div class="list mt"><m-sw v-model="W.touch" t="Dotykové rozloženie" s="Pre dotykové kiosky; má pätičku so záložkami." :dis="!can"></m-sw></div>
  <template v-if="pt"><m-sl label="Používajú ho snímky" :cnt="use.length"></m-sl><div class="list" v-if="use.length"><m-li v-for="s in use.slice(0,6)" :key="s.id" :t="s.name" :s="s.size" @click="M.go('sl',{id:s.id})"><template #l><m-thumb :slide="s" :w="30" :h="54"></m-thumb></template></m-li></div><p class="sub" v-else>Rozloženie zatiaľ nepoužíva žiadna snímka.</p>
    <div class="btns mt2" v-if="can"><button class="btn btn-s" @click="dup"><ic n="copy" :s="18"></ic>Duplikovať</button><button v-if="A.can('del')" class="btn btn-d" :aria-disabled="use.length?'true':null" @click="!use.length&&del()"><ic n="trash" :s="18"></ic>Zmazať</button></div><p class="why" v-if="use.length&&A.can('del')">Rozloženie, ktoré používajú snímky, nejde zmazať.</p></template>
  <div class="foot" v-if="can&&(dirty||isNew)"><button class="btn btn-s" @click="isNew?M.back():(W=JSON.parse(base))">{{ isNew?'Zrušiť':'Zahodiť' }}</button><button class="btn btn-p" @click="save"><ic n="save" :s="18"></ic>{{ isNew?'Vytvoriť':'Uložiť' }}</button></div>
</div>`,
    setup() { return { PRE }; }
  };
  reg('pat', 's-pat', (p) => (p.id ? (S.patterns[p.id - 1] || {}).name || 'Rozloženie' : 'Nové rozloženie'), () => 'Rozloženie');
  reg('patnew', 's-pat', 'Nové rozloženie');

  /* ---------- Partner: pridať obsah do plochy (A.partSend z desktopu → Zdieľanie › Na schválenie) ---------- */
  C['s-partnew'] = {
    props: { p: Object },
    data() { return { k: '', title: '', kind: 'img', txt: '', bg: '#2F7A3C', dur: 10, img: '', mid: this.p.mid || '', err: '' }; },
    created() { const a = this.areas[0]; if (a) { this.k = a.k; this.dur = a.limits.d0 || 10; } if (this.p.mid) { const m = S.media.items.find((x) => x.id === this.p.mid); if (m) { this.title = m.name.replace(/\.[a-z0-9]+$/i, ''); this.kind = m.t === 'vid' ? 'vid' : 'img'; } } if (this.p.sl) { const s = M.sl(this.p.sl); if (s) { this.title = s.name; this.kind = 'sl'; } } },
    computed: { areas() { S.v; return M.isP() ? A.partInfo().areas : []; }, a() { return this.areas.find((x) => x.k === this.k); }, m() { return S.media.items.find((x) => x.id === this.mid); }, lim() { return this.a ? this.a.limits : { d0: 5, d1: 15, types: ['img', 'vid', 'text'] }; } },
    methods: {
      async ph(e) { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const it = await M.addMedia(f, 'Z telefónu'); if (it) { this.mid = it.id; if (!this.title) this.title = it.name.replace(/\.[a-z0-9]+$/i, ''); } },
      gal() { M.sh('sh-mpick', { t: this.kind === 'vid' ? 'vid' : 'img', done: (m) => { this.mid = m.id; if (!this.title) this.title = m.name.replace(/\.[a-z0-9]+$/i, ''); } }, 'Z galérie'); },
      send() { if (M.guardOff()) return; if (!this.a) { this.err = 'Nemáte pridelenú žiadnu plochu.'; return; } if (!this.title.trim()) { this.err = 'Zadajte názov.'; return; } if (this.kind === 'text' && !this.txt.trim()) { this.err = 'Napíšte text.'; return; } if ((this.kind === 'img' || this.kind === 'vid') && !this.mid) { this.err = 'Vyberte alebo odfoťte obrázok.'; return; }
        const m = this.m; const type = this.kind === 'text' ? 'text' : this.kind === 'sl' ? 'snímka 0:' + String(this.dur).padStart(2, '0') : this.kind === 'vid' ? 'video ' + (m ? m.dur : '0:15') : 'obrázok ' + ((m && (m.props.find((x) => x[0] === 'Rozmer') || [])[1]) || 'z telefónu');
        const q = A.partSend({ g: this.a.id, title: this.title.trim(), type, txt: this.kind === 'text' ? this.txt.trim() : this.title.trim(), bg: this.bg, dur: this.dur, ref: this.mid ? 'm:' + this.mid : this.p.sl ? 's:' + this.p.sl : '' }); if (!q) return; if (m && m.thumb) q.img = m.thumb; else if (m) q.sc = A.mediaBg(m.id); M.act('part', 'Poslal(a) obsah do plochy', q.title + ' · ' + this.a.name);
        M.back(); A.toast(this.a.appr ? 'Obsah „' + q.title + '“ je poslaný na schválenie. Správca dostane upozornenie.' : 'Obsah „' + q.title + '“ je poslaný a zobrazí sa vo vašej ploche.', this.a.appr ? { undo: () => { const i = S.share.q.indexOf(q); if (i >= 0) S.share.q.splice(i, 1); S.v++; }, label: 'Vziať späť' } : {}); }
    },
    template: `<div class="pg has-foot">
  <m-sl label="Plocha"></m-sl><div class="list"><m-opt v-for="x in areas" :key="x.k" :on="k===x.k" :t="x.name+' · '+x.size" :s="x.where" @pick="k=x.k"></m-opt></div>
  <p class="xs muted mt" v-if="a">Limity: {{ a.limits.text }}{{ a.appr?' · obsah schvaľuje dopravca':'' }}</p>
  <m-sl label="Obsah"></m-sl>
  <m-seg v-if="kind!=='sl'" v-model="kind" label="Druh" :items="[['img','Obrázok'],['vid','Video'],['text','Text']].filter(x=>lim.types.includes(x[0]))"></m-seg>
  <label class="fld mt"><span class="lb req">Názov</span><input class="inp" v-model="title" maxlength="80" placeholder="Napríklad Uzávierka Hlavnej ulice"></label>
  <template v-if="kind==='img'||kind==='vid'"><div class="prev mt" style="height:180px" v-if="m"><div style="position:absolute;inset:0;background-size:contain;background-repeat:no-repeat;background-position:center" :style="{backgroundImage:M.mediaBg(m)}"></div></div>
    <div class="btns mt"><label class="btn btn-s" v-if="kind==='img'"><ic n="camera" :s="18"></ic>Odfotiť<input type="file" accept="image/*" capture="environment" hidden @change="ph"></label><label class="btn btn-s" v-if="kind==='img'"><ic n="phone" :s="18"></ic>Z telefónu<input type="file" accept="image/*" hidden @change="ph"></label><button class="btn btn-s" @click="gal"><ic n="image" :s="18"></ic>Z galérie</button></div></template>
  <template v-if="kind==='text'"><label class="fld"><span class="lb req">Text</span><textarea class="inp" v-model="txt" maxlength="160"></textarea></label><div class="fld"><span class="lb">Pozadie</span><div class="chips wrap"><button v-for="c in ['#2F7A3C','#C8322B','#1240AB','#5A4A7C','#231F20']" :key="c" class="chip" :class="{on:bg===c}" :aria-label="c" @click="bg=c"><span :style="{width:'18px',height:'18px',background:c,display:'inline-block'}"></span></button></div></div>
    <div class="q-prev mt" :style="{background:bg}">{{ txt||'Náhľad textu' }}</div></template>
  <label class="fld" v-if="kind!=='text'||true"><span class="lb">Trvanie na displeji</span><m-step v-model="dur" :min="lim.d0||5" :max="lim.d1||30" :step="1" label="Trvanie"></m-step></label>
  <p class="err-t mt" v-if="err">{{ err }}</p>
  <div class="foot"><button class="btn btn-s" @click="M.back()">Zrušiť</button><button class="btn btn-p" @click="send"><ic n="send" :s="18"></ic>{{ a&&!a.appr?'Poslať':'Poslať na schválenie' }}</button></div>
</div>`
  };
  reg('partnew', 's-partnew', 'Pridať obsah do plochy', () => 'Obsah partnera');
})();
