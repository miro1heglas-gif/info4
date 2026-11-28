/* Info3 – prevádzka: stav doručenia, záznam aktivít a prepnutie playlistu na mieste (z pôvodnej mobilnej aplikácie v55),
   nad dátami a pravidlami desktopu. Prepnutie na čas je bežné priradenie desktopu s príznakom tmp: najnovšie priradenie má prednosť,
   po jeho konci sa vráti pôvodné (desktop ho zobrazí ako priradenie s časom od–do). Doručenie je v prototype simulované. */
(function () {
  const { C } = window.MAPP; const reg = M.reg;
  const hs = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  M.offline = (pid) => (S.devs || []).some((d) => d.place === pid && !d.on) || hs('off' + pid) % 101 === 0;

  /* ---------- stav doručenia ---------- */
  M.dlv = []; M.clock = Date.now(); let tk = null;
  const DKIND = { msg: 'Rýchla správa', pub: 'Zverejnenie playlistu', sw: 'Prepnutie playlistu', pl: 'Zmena playlistu' }; M.DKIND = DKIND;
  const DOK = { msg: 'Zobrazené', pub: 'Nahraté', sw: 'Nahraté', pl: 'Nahraté' };
  M.dlvSt = (d, pid) => { if (M.offline(pid)) return 'wait'; return M.clock - d.at >= 1200 + (hs(d.id + ':' + pid) % 4800) ? 'ok' : 'send'; };
  M.dlvSum = (d) => { M.clock; let ok = 0, send = 0, wait = 0; d.ids.forEach((pid) => { const s = M.dlvSt(d, pid); s === 'ok' ? ok++ : s === 'send' ? send++ : wait++; }); const n = d.ids.length;
    const t = (send ? 'Odosiela sa… ' : '') + DOK[d.kind] + ' na ' + ok + ' z ' + n + (n === 1 ? ' miesta' : ' miest') + (wait ? ', ' + wait + ' offline – čaká na pripojenie' : '');
    return { n, ok, send, wait, t, st: send ? 'send' : wait ? 'wait' : 'ok' }; };
  M.DST = { ok: ['ok', 'Hotovo'], send: ['planned', 'Odosiela sa'], wait: ['slow', 'Čaká – offline'] };
  M.DSTP = (d, k) => (k === 'ok' ? DOK[d.kind] : k === 'send' ? 'Odosiela sa…' : 'Čaká – offline');
  const tick = () => { if (tk) return; tk = setInterval(() => { M.clock = Date.now(); if (!M.dlv.some((d) => Date.now() - d.at < 8000)) { clearInterval(tk); tk = null; } }, 700); };
  M.dlvStart = (kind, name, ids, ex) => { const d = Object.assign({ id: 'd' + A.uid(), kind, name, at: Date.now(), ids: [...new Set(ids)], by: S.me.name }, ex || {}); M.dlv.unshift(d); M.clock = Date.now(); tick(); return M.dlv[0]; };
  /* hlásenie po odoslaní ukazuje priebeh doručenia naživo a neblokuje ťuknutia */
  M.dlvToast = (d, msg, o) => { const t = A.toast(msg + ' ' + M.dlvSum(d).t + '.', o); const id = t.id; let k = 0; const iv = setInterval(() => { const x = S.toasts.find((y) => y.id === id); if (!x || ++k > 14) { clearInterval(iv); return; } x.msg = msg + ' ' + M.dlvSum(d).t + '.'; }, 700); return t; };
  M.dlvOf = (pid) => M.dlv.filter((d) => d.ids.includes(pid));

  /* ---------- záznam aktivít ---------- */
  M.log = [];
  const LK = { pub: ['send', 'Zverejnenie', ''], sw: ['swap', 'Prepnutie', 'b'], msg: ['msg', 'Správa', 'o'], msgEdit: ['edit', 'Úprava správy', 'o'], msgEnd: ['ban', 'Ukončenie správy', 'n'], apv: ['check', 'Schválenie', ''], pl: ['layers', 'Úprava playlistu', 'b'], sl: ['image', 'Úprava snímky', 'b'], part: ['users', 'Obsah partnera', 'o'] }; M.LK = LK;
  M.act = (kind, t, sub, ref) => { M.log.unshift({ id: 'l' + A.uid(), at: Date.now(), by: S.me.name, role: A.accLab(), kind, t, sub: sub || '', ref: ref || {} }); };
  M.seedOps = () => {
    if (M.log.length) return; const L = [];
    S.messages.slice(0, 12).forEach((m) => L.push({ id: 'l' + A.uid(), at: m.from, by: m.by, role: '', kind: 'msg', t: 'Poslal(a) rýchlu správu', sub: m.text + ' · ' + m.to, ref: { msg: m.id } }));
    const pd = (s) => { const x = /(\d+)\.(\d+)\.(\d+) (\d+):(\d+)/.exec(s || ''); return x ? new Date(+x[3], +x[2] - 1, +x[1], +x[4], +x[5]).getTime() : Date.now() - 864e5; };
    S.share.done.forEach((d) => L.push({ id: 'l' + A.uid(), at: pd(d.at), by: 'Ján Varga', role: 'Moderátor', kind: 'apv', t: d.res === 'ok' ? 'Schválil obsah partnera' : 'Zamietol obsah partnera', sub: d.title + ' · ' + d.from + (d.note ? ' · „' + d.note + '“' : ''), ref: {} }));
    M.apv.forEach((a) => L.push({ id: 'l' + A.uid(), at: a.at, by: a.by, role: a.role, kind: 'pl', t: 'Poslal(a) zmeny playlistu na schválenie', sub: '„' + a.title + '“ · ' + M.diff(a.base, a.prop).map((x) => x[1]).join(' · '), ref: { pl: a.pl, apv: a.id } }));
    const pl = M.pl(2); if (pl) { const ids = A.plAssigns(2).map((a) => a.place); const off = (S.devs || []).find((d) => !d.on && d.place); if (off) ids.push(off.place); const y = new Date(Date.now() - 864e5); y.setHours(22, 30, 0, 0); const d = { id: 'd0', kind: 'pub', name: pl.name, at: y.getTime(), ids: [...new Set(ids)], by: 'Ján Varga' }; M.dlv.push(d); L.push({ id: 'l' + A.uid(), at: d.at, by: 'Ján Varga', role: 'Moderátor', kind: 'pub', t: 'Zverejnil playlist „' + pl.name + '“', sub: A.n(d.ids.length, 'miesto'), ref: { pl: 2, dlv: 'd0' } }); }
    const m = S.messages.find((x) => M.msgSt(x) === 'active'); if (m) M.dlv.unshift({ id: 'd1', kind: 'msg', name: m.text, at: m.from, ids: M.msgIds(m), by: m.by, msg: m.id });
    L.sort((a, b) => b.at - a.at); M.log.push(...L);
  };

  /* ---------- prepnutie playlistu na mieste (na čas, do odvolania, natrvalo) ---------- */
  const endOfDay = () => { const d = new Date(); d.setHours(23, 59, 0, 0); return d.getTime(); };
  M.tmpOf = (pid) => { const i = A.info(pid); return i.active && i.active.tmp ? i.active : null; };
  M.afterTmp = (pid) => { const a = A.assignsOf(pid).find((x) => !x.tmp && A.asState(x) === 'active'); return a ? M.pl(a.pl) : S.playlists.find((p) => p.def && !p.del); };
  M.revertTmp = (a) => { const old = a.to; a.to = Date.now() - 60e3; S.v++; const pl = M.afterTmp(a.place); M.act('sw', 'Vrátil(a) pôvodný plán', M.place(a.place).name + (pl ? ' · beží „' + pl.name + '“' : ''), { place: a.place }); A.toast('Na mieste sa vrátil pôvodný plán' + (pl ? ': „' + pl.name + '“' : '') + '.', { undo: () => { a.to = old; S.v++; } }); };
  const DURS = [['today', 'Len dnes', () => 'do ' + A.hm(endOfDay()) + ', potom sa vráti pôvodný plán'], ['h1', 'Na 1 hodinu', () => 'do ' + A.hm(Date.now() + 36e5)], ['h4', 'Na 4 hodiny', () => 'do ' + M.when(Date.now() + 4 * 36e5)], ['rev', 'Do odvolania', () => 'kým pôvodný plán nevrátite ručne'], ['custom', 'Vlastný čas', () => 'vyberte začiatok a koniec'], ['perm', 'Natrvalo', () => 'nahradí plán na mieste, ako Zverejniť obsah']];
  C['sh-switch'] = {
    props: { p: Object },
    data() { const now = Math.ceil(Date.now() / 3e5) * 3e5; return { step: 'pl', pl: 0, q: '', dur: 'today', from: now, to: now + 2 * 36e5, n: 30 }; },
    computed: {
      ids() { return (this.p.places || [this.p.place]).filter((id) => M.pubOk(id)); },
      cur() { return this.ids.length === 1 ? M.nowPl(this.ids[0]) : null; },
      rows() { S.v; return S.playlists.filter((x) => !x.del && A.plOk(x) && (!this.cur || x.id !== this.cur.id) && M.match(this.q, x.name, x.size)); },
      P() { return M.pl(this.pl); }, DURS() { return DURS; },
      win() { const now = Date.now(); return this.dur === 'today' ? [now, endOfDay()] : this.dur === 'h1' ? [now, now + 36e5] : this.dur === 'h4' ? [now, now + 4 * 36e5] : this.dur === 'rev' ? [now, 0] : this.dur === 'custom' ? [this.from, this.to] : [now, 0]; },
      why() { if (!this.pl) return 'Vyberte playlist.'; if (this.dur === 'custom' && this.to <= this.from) return 'Koniec musí byť po začiatku.'; return ''; }
    },
    methods: {
      go() { if (this.why || M.guardOff()) return; const ids = this.ids, P = this.P, [f, t] = this.win; let undo;
        if (this.dur === 'perm') { const u = A.apply(ids, P.id, f, 0, 0, false); undo = () => A.undoApply(u); }
        else { const add = ids.map((pid) => ({ id: A.uid(), place: pid, pl: P.id, side: 0, disp: 0, from: f, to: t, up: true, tmp: true, by: S.me.name })); add.forEach((a) => S.assignments.push(a)); undo = () => { add.forEach((a) => { const i = S.assignments.indexOf(a); if (i >= 0) S.assignments.splice(i, 1); }); S.v++; }; }
        S.v++; M.closeSheet(); const where = ids.length === 1 ? M.place(ids[0]).name : A.loc(ids.length);
        const d = f <= Date.now() + 6e4 ? M.dlvStart('sw', P.name, ids) : null;
        M.act('sw', (this.dur === 'perm' ? 'Zverejnil(a) natrvalo „' : 'Prepol(a) na „') + P.name + '“', where + ' · ' + (this.dur === 'perm' ? 'natrvalo' : this.dur === 'rev' ? 'do odvolania' : M.range(f, t)), { pl: P.id, place: ids.length === 1 ? ids[0] : null, dlv: d && d.id });
        const msg = this.dur === 'perm' ? 'Na ' + (ids.length === 1 ? 'mieste ' + where : where) + ' beží natrvalo „' + P.name + '“.' : f > Date.now() + 6e4 ? 'Prepnutie na „' + P.name + '“ je naplánované od ' + M.when(f) + '.' : 'Prepnuté na „' + P.name + '“' + (t ? ' do ' + M.when(t) : ' do odvolania') + '.';
        d ? M.dlvToast(d, msg, { undo }) : A.toast(msg, { undo }); }
    },
    template: `<div class="sh-b" v-if="step==='pl'"><p class="sub mb">{{ ids.length===1?M.place(ids[0]).name:A.n(ids.length,'vybrané miesto') }}<template v-if="cur"> · teraz beží „{{ cur.name }}“</template></p><m-srch v-model="q" ph="Hľadať playlist"></m-srch>
  <div class="list mt"><button v-for="x in rows.slice(0,n)" :key="x.id" class="mli" :class="{sel:pl===x.id}" role="radio" :aria-checked="String(pl===x.id)" @click="pl=x.id"><m-plthumb :pl="x" :w="36" :h="64"></m-plthumb><span class="grow"><span class="t" style="display:block">{{ x.name }}</span><span class="s">{{ x.size }} · {{ A.n(A.plN(x),'snimka') }}</span></span><ic v-if="pl===x.id" n="check" :s="22" style="color:var(--tealf)"></ic></button><button class="more-row" v-if="rows.length>n" @click="n+=30">Zobraziť ďalšie</button></div></div>
<div class="sh-b" v-else><p class="sub mb">„{{ P.name }}“ na {{ ids.length===1?'mieste '+M.place(ids[0]).name:A.loc(ids.length) }}.<br>Po skončení sa vráti pôvodný plán prehrávania.</p>
  <div class="list"><m-opt v-for="d in DURS" :key="d[0]" :on="dur===d[0]" :t="d[1]" :s="d[2]()" @pick="dur=d[0]"></m-opt></div>
  <template v-if="dur==='custom'"><div class="mt"><m-dt v-model="from" label="Začiatok" :min="Date.now()-6e4"></m-dt></div><div class="mt"><m-dt v-model="to" label="Koniec" :min="from+3e5"></m-dt></div></template></div>
<div class="sh-f"><button class="btn btn-s" @click="step==='pl'?M.closeSheet():step='pl'">{{ step==='pl'?'Zrušiť':'Späť' }}</button><button v-if="step==='pl'" class="btn btn-p" :disabled="!pl" @click="step='dur'">Ďalej</button><button v-else class="btn btn-p" :aria-disabled="why?'true':null" @click="go"><ic n="swap" :s="18"></ic>{{ dur==='perm'?'Zverejniť':'Prepnúť' }}{{ ids.length>1?' na '+A.loc(ids.length):'' }}</button></div>`
  };
  M.openSwitch = (o) => { const ids = o.places || [o.place]; M.sh('sh-switch', o, 'Prepnúť playlist', ids.length === 1 ? 'Čo a ako dlho prehrávať' : A.n(ids.length, 'miesto')); };

  /* ---------- obrazovky: stav doručenia, záznam aktivít ---------- */
  C['s-dlv'] = {
    props: { p: Object }, data() { return { f: 'all', n: 40 }; },
    computed: { d() { return M.dlv.find((x) => x.id === this.p.id); }, sum() { return this.d ? M.dlvSum(this.d) : null; },
      rows() { M.clock; const d = this.d; return d.ids.map((pid) => ({ p: M.place(pid), k: M.dlvSt(d, pid) })).filter((x) => x.p && (this.f === 'all' || x.k === this.f)).sort((a, b) => ({ wait: 0, send: 1, ok: 2 })[a.k] - ({ wait: 0, send: 1, ok: 2 })[b.k]); } },
    template: `<div class="pg" v-if="d"><div class="card pad"><p class="xs muted">{{ M.DKIND[d.kind] }} · {{ M.when(d.at) }} · {{ d.by }}</p><p class="h3" style="margin-top:2px">{{ d.name }}</p><p class="sm" style="margin-top:6px"><b>{{ sum.t }}</b></p><div class="bar mt"><i :style="{width:(sum.ok/Math.max(1,sum.n)*100)+'%'}"></i></div></div>
  <div class="note o mt" v-if="sum.wait"><ic n="info" :s="18"></ic><span>Na offline miesta sa obsah doručí hneď po pripojení zariadenia.</span></div>
  <div class="mt"><m-chips v-model="f" label="Stav" :items="[['all','Všetky',sum.n],['send','Odosiela sa',sum.send],['wait','Čaká – offline',sum.wait],['ok','Hotovo',sum.ok]]"></m-chips></div>
  <div class="list"><button class="mli" v-for="x in rows.slice(0,n)" :key="x.p.id" @click="M.open('miesta','place',{id:x.p.id})"><span class="lic" :class="{ok:'',send:'b',wait:'o'}[x.k]"><ic :n="x.k==='ok'?'check':x.k==='send'?'refresh':'clock'" :s="20"></ic></span><span class="grow"><span class="t" style="display:block">{{ x.p.name }}</span><span class="s">{{ x.k==='wait'?'Zariadenie je offline':M.TYL[x.p.type] }}</span></span><st :k="M.DST[x.k][0]" :text="M.DSTP(d,x.k)"></st></button><button class="more-row" v-if="rows.length>n" @click="n+=40">Zobraziť ďalšie</button></div></div>
<div class="pg" v-else><m-empty icon="send" t="Doručenie sa nenašlo"></m-empty></div>`
  };
  reg('dlv', 's-dlv', 'Stav doručenia', (p) => { const d = M.dlv.find((x) => x.id === p.id); return d ? M.DKIND[d.kind] : ''; });
  C['s-dlvs'] = { computed: { rows() { M.clock; return M.dlv.slice(0, 30); } },
    template: `<div class="pg"><div class="list" v-if="rows.length"><button class="mli" v-for="d in rows" :key="d.id" @click="M.go('dlv',{id:d.id})"><span class="lic" :class="{ok:'',send:'b',wait:'o'}[M.dlvSum(d).st]"><ic :n="d.kind==='msg'?'msg':d.kind==='sw'?'swap':'layers'" :s="20"></ic></span><span class="grow"><span class="s">{{ M.DKIND[d.kind] }} · {{ M.when(d.at) }}</span><span class="t ell2" style="display:block">{{ d.name }}</span><span class="s2">{{ M.dlvSum(d).t }}</span></span><ic class="chev" n="chr" :s="20"></ic></button></div><m-empty v-else icon="send" t="Zatiaľ nič"></m-empty></div>` };
  reg('dlvs', 's-dlvs', 'Stav doručenia');

  C['s-log'] = { data() { return { f: 'all', n: 40 }; },
    computed: { rows() { const g = { pub: ['pub', 'sw'], msg: ['msg', 'msgEdit', 'msgEnd'], apv: ['apv', 'part'], ed: ['pl', 'sl'] }; return M.log.filter((x) => this.f === 'all' || g[this.f].includes(x.kind)); } },
    template: `<div class="pg"><p class="sub mb">Kto čo zverejnil, prepol, poslal, zrušil alebo schválil. Vidí administrátor a moderátor.</p><m-chips v-model="f" label="Typ" :items="[['all','Všetko'],['pub','Zverejnenia a prepnutia'],['msg','Správy'],['apv','Schvaľovanie'],['ed','Úpravy']]"></m-chips>
  <div class="list" v-if="rows.length"><button class="mli" v-for="x in rows.slice(0,n)" :key="x.id" @click="M.go('logd',{id:x.id})"><span class="lic" :class="M.LK[x.kind][2]"><ic :n="M.LK[x.kind][0]" :s="20"></ic></span><span class="grow"><span class="t ell2" style="display:block;font-size:15px">{{ x.t }}</span><span class="s ell2" style="display:block">{{ x.sub }}</span><span class="s2">{{ x.by }} · {{ M.when(x.at) }}</span></span><ic class="chev" n="chr" :s="20"></ic></button><button class="more-row" v-if="rows.length>n" @click="n+=40">Zobraziť ďalšie</button></div><m-empty v-else icon="list" t="Žiadny záznam"></m-empty></div>` };
  reg('log', 's-log', 'Záznam aktivít');
  C['s-logd'] = { props: { p: Object }, computed: { x() { return M.log.find((y) => y.id === this.p.id); }, r() { return (this.x && this.x.ref) || {}; } },
    template: `<div class="pg" v-if="x"><div class="row"><span class="lic" :class="M.LK[x.kind][2]"><ic :n="M.LK[x.kind][0]" :s="22"></ic></span><p class="h2 grow">{{ x.t }}</p></div>
  <div class="card pad mt"><dl class="kv"><dt>Kto</dt><dd>{{ x.by }}{{ x.role?' ('+x.role+')':'' }}</dd><dt>Kedy</dt><dd>{{ M.when(x.at) }}</dd><dt>Typ</dt><dd>{{ M.LK[x.kind][1] }}</dd><template v-if="x.sub"><dt>Podrobnosti</dt><dd>{{ x.sub }}</dd></template></dl></div>
  <template v-if="r.diff&&r.diff.length"><m-sl label="Zmeny" :cnt="r.diff.length"></m-sl><div class="list"><div class="mli" v-for="(c,i) in r.diff" :key="i" style="min-height:48px"><span class="grow sm">{{ c[1] }}</span></div></div></template>
  <div class="list mt2"><m-li v-if="r.dlv&&M.dlv.find(d=>d.id===r.dlv)" ic="send" t="Stav doručenia" :s="M.dlvSum(M.dlv.find(d=>d.id===r.dlv)).t" @click="M.go('dlv',{id:r.dlv})"></m-li><m-li v-if="r.pl&&M.pl(r.pl)" ic="layers" :t="M.pl(r.pl).name" s="Otvoriť playlist" @click="M.open('obsah','pl',{id:r.pl})"></m-li><m-li v-if="r.place&&M.place(r.place)" ic="pin" :t="M.place(r.place).name" s="Detail miesta" @click="M.open('miesta','place',{id:r.place})"></m-li><m-li v-if="r.msg&&S.messages.find(m=>m.id===r.msg)" ic="msg" t="Detail správy" @click="M.go('msg',{id:r.msg})"></m-li><m-li v-if="r.apv&&M.apv.find(a=>a.id===r.apv)" ic="check" t="Schvaľovanie" @click="M.go('apvd',{a:r.apv})"></m-li></div></div>` };
  reg('logd', 's-logd', 'Detail aktivity');
})();
