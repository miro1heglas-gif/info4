/* Správy: zoznam (ako desktop v-messages), detail, Rýchla správa (Komu · Text · Priorita · Kde na obrazovke · Platnosť · náhľad). */
(function () {
  const { C } = window.MAPP; const reg = M.reg; const PER = 20;
  const TPL = [['Meškanie', 'Linka 5 mešká približne 10 minút. Ďakujeme za trpezlivosť.', 'warn'], ['Odklon', 'Linka 5 je dnes odklonená. Zastávka je dočasne presunutá.', 'warn'], ['Výpadok', 'Pre technickú poruchu je premávka obmedzená. Sledujte pokyny personálu.', 'alert'], ['Výluka', 'Zastávka je mimo prevádzky z dôvodu rekonštrukcie cesty.', 'alert'], ['Info', 'Od pondelka platí nový cestovný poriadok.', 'info'],
    ['Zatvorená zastávka', 'Zastávka je dočasne zatvorená. Použite najbližšiu zastávku.', 'alert'], ['Náhradná doprava', 'Namiesto linky premáva náhradná autobusová doprava.', 'warn'], ['Zmena nástupišťa', 'Spoj dnes odchádza z iného nástupišťa. Sledujte informačné tabule.', 'warn'], ['Bezplatná doprava', 'Dnes cestujete mestskou dopravou zadarmo.', 'info']];
  const SL = { active: ['active', 'Beží'], planned: ['planned', 'Naplánovaná'], ended: ['ended', 'Skončená'], cancelled: ['ended', 'Zrušená'] };
  M.SL = SL;

  /* ukončenie správy – z detailu aj priamo z Domova (ako pôvodná mobilná aplikácia) */
  M.msgEnd = (m) => { const n = M.msgIds(m).length; M.confirm({ title: 'Ukončiť správu?', text: '„' + m.text + '“ zmizne z ' + (n === 1 ? '1 miesta' : A.num(n) + ' miest') + ' do pár sekúnd.', ok: 'Ukončiť', kind: 'r', run: () => { m.ended = true; m.cancelled = true; S.v++; M.act('msgEnd', 'Ukončil(a) správu', m.text + ' · ' + m.to, { msg: m.id }); A.toast('Správa sa ukončila.', { undo: () => { m.ended = false; m.cancelled = false; S.v++; } }); } }); };
  /* typ displeja podľa playlistu, ktorý na mieste beží – náhľad správy pre každý typ zvlášť */
  M.dispKind = (pl) => (!pl ? null : M.isLed(pl.size) ? 'led' : (() => { const d = M.dim(pl.size, pl.orient); return d.w < d.h ? 'por' : 'land'; })());
  M.DKL = { por: 'Na výšku', land: 'Na šírku', led: 'LED' };
  C['s-msgs'] = {
    data() { return { f: 'all', q: '', n: PER }; },
    computed: {
      mine() { S.v; S.tick; return S.messages.filter((m) => M.msgMine(m)); },
      cnt() { const c = { all: 0, active: 0, planned: 0, ended: 0, cancelled: 0 }; this.mine.forEach((m) => { c.all++; c[M.msgSt(m)]++; }); return c; },
      rows() { return this.mine.filter((m) => (this.f === 'all' || M.msgSt(m) === this.f) && M.match(this.q, m.text, m.to, m.by)); }
    },
    watch: { f() { this.n = PER; }, q() { this.n = PER; } },
    template: `<div class="pg" style="padding-bottom:90px">
  <m-srch v-model="q" ph="Hľadať v správach"></m-srch>
  <div class="mt"><m-chips v-model="f" label="Stav správ" :items="[['all','Všetky',cnt.all],['active','Beží',cnt.active],['planned','Naplánované',cnt.planned],['ended','Skončené',cnt.ended],['cancelled','Zrušené',cnt.cancelled]]"></m-chips></div>
  <div class="list" v-if="rows.length"><button class="mli" v-for="m in rows.slice(0,n)" :key="m.id" style="align-items:flex-start" @click="M.go('msg',{id:m.id})"><span class="lic" :class="{info:'b',warn:'o',alert:'r'}[m.prio]"><ic :n="M.PRI[m.prio][1]" :s="20"></ic></span><span class="grow"><span class="t ell2" style="display:block;font-size:15px">{{ m.text }}</span><span class="s" style="display:block">{{ m.to }}</span><span class="row wrap" style="margin-top:4px"><st :k="SL[M.msgSt(m)][0]" :text="m.replacedBy?'Nahradená':SL[M.msgSt(m)][1]"></st><span class="xs muted">{{ M.msgSt(m)==='planned'?'od '+M.when(m.from):M.msgSt(m)==='active'?(m.open?'kým ju nezrušíte':'do '+M.when(m.until)):M.when(m.until) }}</span></span></span></button><button class="more-row" v-if="rows.length>n" @click="n+=PER">Zobraziť ďalšie ({{ rows.length-n }})</button></div>
  <m-empty v-else icon="msg" t="Žiadne správy" :s="q||f!=='all'?'Pre tento filter nie je žiadna správa.':'Zatiaľ ste neposlali žiadnu správu.'"></m-empty>
  <button v-if="A.can('msg')" class="fab" style="position:fixed;right:max(16px,calc(50% - 244px));bottom:calc(var(--tb-h) + 24px)" @click="M.go('msgform',{})"><ic n="send" :s="20"></ic>Poslať správu</button>
</div>`,
    setup() { return { SL }; }
  };
  reg('spravy', 's-msgs', 'Správy');

  C['s-msg'] = {
    props: { p: Object },
    computed: {
      m() { S.v; S.tick; return S.messages.find((x) => x.id === this.p.id); }, st() { return M.msgSt(this.m); },
      ids() { return M.msgIds(this.m); }, places() { return this.ids.map((id) => M.place(id)).filter(Boolean); },
      demo() { const p = this.places[0]; const pl = p ? M.nowPl(p.id) : S.playlists.find((x) => x.def); return pl ? { sl: A.plView(pl, A.curSlide(pl)), size: pl.size } : null; },
      canEnd() { return M.msgCanEnd(this.m) && ['active', 'planned'].includes(this.st); },
      dl() { M.clock; return M.dlv.find((d) => d.msg === this.m.id) || null; }
    },
    methods: {
      end() { M.msgEnd(this.m); },
      edit() { M.go('msgform', { edit: this.m.id }); }, again() { M.go('msgform', { copy: this.m.id }); }
    },
    template: `<div class="pg" v-if="m">
  <m-prev v-if="demo" :slide="demo.sl" :size="demo.size" :h="240" :msg="{text:m.text,prio:m.prio,pos:A.msgPos(m)}"></m-prev>
  <p class="h2 mt">{{ m.text }}</p>
  <div class="row wrap mt"><st :k="SL[st][0]" :text="m.replacedBy?'Nahradená novou správou':SL[st][1]"></st><st :k="m.prio"></st></div>
  <div class="card pad mt"><dl class="kv"><dt>Komu</dt><dd>{{ m.to }}</dd><dt>Kde</dt><dd>{{ A.msgPosName(m) }}</dd><dt>Platnosť</dt><dd>{{ M.when(m.from) }} – {{ m.open?'kým ju nezrušíte':M.when(m.until) }}</dd><dt>Poslal</dt><dd>{{ m.by }}</dd><template v-if="m.read"><dt>Hlasom</dt><dd>áno, na miestach s reproduktorom</dd></template></dl></div>
  <div class="note b mt" v-if="m.replacedBy"><ic n="info" :s="18"></ic><span>Správu nahradila upravená verzia. <button class="lnk" @click="M.replace('msg',{id:m.replacedBy})">Otvoriť novú správu</button></span></div>
  <div class="list mt" v-if="dl"><m-li ic="send" t="Stav doručenia" :s="M.dlvSum(dl).t" @click="M.go('dlv',{id:dl.id})"></m-li></div>
  <m-sl label="Miesta" :cnt="places.length"></m-sl>
  <div class="list" v-if="places.length"><m-li v-for="x in places.slice(0,8)" :key="x.id" :t="x.name" :s="M.TYL[x.type]" @click="M.open('miesta','place',{id:x.id})"></m-li></div>
  <div class="btns mt2"><button v-if="canEnd" class="btn btn-d" @click="end"><ic n="ban" :s="18"></ic>Ukončiť</button><button v-if="canEnd" class="btn btn-s" @click="edit"><ic n="edit" :s="18"></ic>Upraviť</button><button v-if="A.can('msg')&&!canEnd" class="btn btn-s" @click="again"><ic n="copy" :s="18"></ic>Poslať znova</button></div>
  <p class="xs muted mt" v-if="canEnd">Upraviť pošle novú verziu a pôvodnú správu nahradí, rovnako ako v počítači.</p>
</div>
<div class="pg" v-else><m-empty icon="msg" t="Správa neexistuje"></m-empty></div>`,
    setup() { return { SL }; }
  };
  reg('msg', 's-msg', 'Správa', (p) => { const m = S.messages.find((x) => x.id === p.id); return m ? SL[M.msgSt(m)][1] + ' · ' + M.PRI[m.prio][0] : ''; });

  /* ---------- Rýchla správa ---------- */
  const DUR = [['15m', '15 minút', 15 * 60e3], ['1h', '1 hodinu', 3600e3], ['day', 'Do konca dňa', 0], ['stop', 'Kým ju nezruším', 0], ['plan', 'Vlastný čas', 0]];
  C['s-msgform'] = {
    props: { p: Object },
    data() { const now = Math.ceil(Date.now() / 3e5) * 3e5; const L = S.ctx.lastMsg || {}; return { target: 'places', places: [], pl: 0, group: 0, text: '', prio: L.prio || 'warn', pos: L.pos || 'bottom', dur: L.dur || '1h', from: now, to: now + 2 * 3600e3, read: true, editOf: 0, tried: false, busy: false, tplAll: false, tb: '', line: '5', mins: 10, pv: '' }; },
    created() { M.aiForm = this; const p = this.p; if (p.text) { this.text = p.text; if (p.prio) this.prio = p.prio; if (p.prio === 'alert') this.pos = 'full'; } if (p.places) { this.places = p.places.slice(); } if (p.group) { this.target = 'group'; this.group = p.group; } const src = S.messages.find((x) => x.id === (p.edit || p.copy)); if (src) { this.text = src.text; this.prio = src.prio; this.pos = A.msgPos(src); const t = A.msgTgt(src) || {}; this.target = t.target === 'device' ? 'places' : t.target || 'places'; this.places = (t.places || []).slice(); this.pl = t.pl || 0; this.group = t.group || 0; if (p.edit) { this.editOf = src.id; this.dur = src.open ? 'stop' : 'plan'; this.from = Math.max(Date.now(), src.from); this.to = src.until; } } },
    activated() { M.aiForm = this; }, deactivated() { if (M.aiForm === this) M.aiForm = null; }, unmounted() { if (M.aiForm === this) M.aiForm = null; },
    computed: {
      ids() { S.v; if (this.target === 'places') return this.places.filter((id) => A.placeAct(id)); if (this.target === 'group') { const g = A.myGroups().find((x) => x.id === this.group); return g ? g.places.filter((id) => A.placeAct(id)) : []; } if (this.target === 'pl') return [...new Set(A.plAssigns(this.pl).filter((a) => A.asState(a) === 'active' && A.placeAct(a.place)).map((a) => a.place))]; return []; },
      toTxt() { const n = this.ids.length; if (this.target === 'group') { const g = S.groups.find((x) => x.id === this.group); return g ? 'Skupina ' + g.name : ''; } if (this.target === 'pl') { const p = M.pl(this.pl); return p ? 'Všetky miesta s playlistom „' + p.name + '“' : ''; } if (!n) return ''; const p0 = M.place(this.ids[0]); const k = n - 1; return n === 1 ? p0.name : p0.name + (k === 1 ? ' a 1 ďalšie miesto' : k < 5 ? ' a ďalšie ' + k + ' miesta' : ' a ďalších ' + k + ' miest'); },
      win() { const now = Date.now(); if (this.dur === 'plan') return { from: this.from, to: this.to }; if (this.dur === 'day') { const d = new Date(); d.setHours(23, 59, 0, 0); return { from: now, to: d.getTime() }; } if (this.dur === 'stop') return { from: now, to: 0 }; const x = DUR.find((d) => d[0] === this.dur); return { from: now, to: now + x[2] }; },
      why() { if (!this.ids.length) return this.target === 'places' ? 'Vyberte aspoň jedno miesto.' : this.target === 'group' ? 'Vyberte skupinu.' : 'Vyberte playlist, ktorý beží na miestach.'; if (!this.text.trim()) return 'Napíšte text správy.'; if (this.dur === 'plan' && this.to <= this.from) return 'Koniec musí byť po začiatku.'; return ''; },
      kinds() { S.v; const o = {}; this.ids.slice(0, 3000).forEach((id) => { const pl = M.nowPl(id); const k = M.dispKind(pl); if (!k) return; if (!o[k]) o[k] = { n: 0, pl }; o[k].n++; }); return ['por', 'land', 'led'].filter((k) => o[k]).map((k) => [k, o[k]]); },
      pvK() { return this.kinds.some((k) => k[0] === this.pv) ? this.pv : this.kinds.length ? this.kinds[0][0] : ''; },
      demo() { const k = this.kinds.find((x) => x[0] === this.pvK); let pl = k ? k[1].pl : null; if (!pl) { const p = this.ids[0] || (S.places[0] || {}).id; pl = p ? M.nowPl(p) : null; } return pl ? { sl: A.plView(pl, A.curSlide(pl)), size: pl.size, orient: pl.orient } : null; },
      LINES() { return D.SND.LINES; },
      tpls() { const own = (S.msgTpl.own || []).map((x) => [x[0], x[1], x[2], x[3]]); const off = S.msgTpl.off || []; return own.concat(TPL.filter((t) => !off.includes(t[0]))); },
      gs() { return A.myGroups(); }, plName() { const p = M.pl(this.pl); return p ? p.name : ''; },
      sumTxt() { const w = this.win; return (w.from > Date.now() + 60e3 ? 'Zobrazí sa ' + M.when(w.from) : 'Zobrazí sa hneď') + (w.to ? ' a skončí ' + M.when(w.to) + '.' : ' a bude, kým ju nezrušíte.'); }
    },
    methods: {
      pick() { M.sh('sh-places', { sel: this.places, done: (ids) => (this.places = ids) }, 'Komu'); },
      pickPl() { M.sh('sh-pl', { cur: this.pl, done: (id) => (this.pl = id) }, 'Miesta s playlistom'); },
      useTpl(t) { this.tb = ['Meškanie', 'Odklon'].includes(t[0]) && !t[3] ? t[0] : ''; this.text = t[1]; this.prio = t[2]; if (t[2] === 'alert') this.pos = 'full'; if (this.tb) this.compose(); },
      compose() { this.text = this.tb === 'Meškanie' ? 'Linka ' + this.line + ' mešká približne ' + this.mins + ' minút. Ďakujeme za trpezlivosť.' : 'Linka ' + this.line + ' je dnes odklonená. Zastávka je dočasne presunutá.'; },
      saveTpl() { if (!this.text.trim()) return; M.confirm({ title: 'Uložiť ako hotový text', kind: 't', ok: 'Uložiť', input: { label: 'Názov hotového textu', req: true, ph: 'Napríklad Meškanie linky 14' }, run: (v) => { S.msgTpl.own.unshift([v.trim(), this.text.trim(), this.prio, 'o' + A.uid()]); S.v++; A.toast('Hotový text „' + v.trim() + '“ je uložený.'); } }); },
      go() { this.tried = true; if (this.why || M.guardOff()) return; const n = this.ids.length; const run = () => this.send(); if (n > 100 || this.prio === 'alert') M.confirm({ title: 'Poslať správu na ' + A.n(n, 'miesto') + '?', text: this.prio === 'alert' ? (this.pos === 'full' ? 'Mimoriadna správa prekryje celú obrazovku na ' : 'Mimoriadna správa prekryje obsah v ' + (this.pos === 'top' ? 'hornom' : 'dolnom') + ' páse na ') + A.loc(n) + '.' : 'Správa sa zobrazí na ' + A.loc(n) + '.', ok: 'Poslať', kind: this.prio === 'alert' ? 'r' : 't', run }); else run(); },
      send() { this.busy = true; setTimeout(() => { this.busy = false; if (!A.save()) return A.fail('Správu', () => this.send());
        if (this.prio !== 'alert') S.ctx.lastMsg = { prio: this.prio, dur: this.dur === 'plan' ? '1h' : this.dur, pos: this.pos }; const w = this.win;
        const msg = { id: S.messages.length + 1, text: this.text.trim(), prio: this.prio, pos: this.pos, to: this.toTxt, from: w.from, until: w.to || w.from + 3650 * 864e5, open: !w.to, by: A.meName(), read: !!this.read, ended: false, tgt: { target: this.target, places: this.ids.slice(), pl: this.pl, group: this.group } };
        S.messages.unshift(msg); const old = this.editOf ? S.messages.find((x) => x.id === this.editOf) : null; const oldE = old ? { ended: old.ended } : null; if (old) { old.ended = true; old.replacedBy = msg.id; msg.replaces = old.id; } S.v++;
        const now = w.from <= Date.now() + 60e3; const d = now ? M.dlvStart('msg', msg.text, this.ids, { msg: msg.id }) : null;
        M.act(old ? 'msgEdit' : 'msg', old ? 'Upravil(a) správu' : now ? 'Poslal(a) rýchlu správu' : 'Naplánoval(a) správu na ' + M.when(w.from), msg.text + ' · ' + msg.to, { msg: msg.id, dlv: d && d.id });
        const o = { undo: () => { msg.ended = true; msg.cancelled = true; if (old) { old.ended = oldE.ended; delete old.replacedBy; } S.v++; }, label: old ? 'Vrátiť pôvodnú' : 'Ukončiť' };
        M.back(); if (d) M.dlvToast(d, old ? 'Upravená správa nahradila pôvodnú.' : 'Správa sa poslala.', o); else A.toast('Správa je naplánovaná na ' + M.when(w.from) + ' (' + A.n(this.ids.length, 'miesto') + ').', o); }, 500); }
    },
    template: `<div class="pg has-foot">
  <m-sl label="Komu"></m-sl>
  <m-seg v-model="target" label="Komu" :items="[['places','Miesta'],['group','Skupina'],['pl','Playlist']]"></m-seg>
  <div class="list mt" v-if="target==='places'"><button class="mli" @click="pick"><span class="lic"><ic n="pin" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">{{ ids.length?A.n(ids.length,'vybrané miesto'):'Vybrať miesta' }}</span><span class="s" v-if="ids.length">{{ toTxt }}</span></span><ic class="chev" n="chr" :s="20"></ic></button></div>
  <div class="list mt" v-if="target==='group'"><m-opt v-for="g in gs" :key="g.id" :on="group===g.id" :t="g.name" :s="A.n(g.places.length,'miesto')" @pick="group=g.id"></m-opt><p class="sub" style="padding:12px" v-if="!gs.length">Nemáte žiadnu skupinu miest.</p></div>
  <div class="list mt" v-if="target==='pl'"><button class="mli" @click="pickPl"><span class="lic"><ic n="layers" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">{{ plName||'Vybrať playlist' }}</span><span class="s" v-if="pl">Tam, kde práve beží · {{ A.n(ids.length,'miesto') }}</span></span><ic class="chev" n="chr" :s="20"></ic></button></div>

  <m-sl label="Text"></m-sl>
  <div class="chips"><button v-for="t in (tplAll?tpls:tpls.slice(0,5))" :key="t[0]" class="chip" :class="{on:tb===t[0]}" @click="useTpl(t)">{{ t[0] }}</button><button class="chip" v-if="!tplAll&&tpls.length>5" @click="tplAll=true">Viac ({{ tpls.length-5 }})</button></div>
  <div class="card pad mb tplb" v-if="tb"><div class="row"><p class="sm grow"><b>{{ tb }}</b> · vyberte linku{{ tb==='Meškanie'?' a koľko mešká':'' }}</p><button class="ibtn sm" aria-label="Zavrieť výber linky" @click="tb=''"><ic n="x" :s="18"></ic></button></div>
    <div class="chips wrap mt" role="group" aria-label="Linka"><button v-for="l in LINES" :key="l[0]" type="button" class="chip" :class="{on:line===l[0]}" :aria-pressed="String(line===l[0])" @click="line=l[0];compose()">Linka {{ l[0] }}</button></div>
    <div class="row" v-if="tb==='Meškanie'"><span class="grow sm">Meškanie</span><m-step :model-value="mins" @update:model-value="mins=$event;compose()" :min="5" :max="60" :step="5" suf=" min" label="Meškanie v minútach"></m-step></div></div>
  <label class="fld"><span class="lb req">Text správy</span><textarea class="inp" :class="{err:tried&&!text.trim()}" v-model="text" maxlength="160" placeholder="Napríklad: Linka 5 mešká približne 10 minút."></textarea><span class="cnt-t">{{ text.length }} / 160</span></label>
  <button v-if="A.can('msgTpl')&&text.trim()" class="btn btn-t btn-sm" @click="saveTpl"><ic n="save" :s="16"></ic>Uložiť ako hotový text</button>

  <m-sl label="Priorita"></m-sl>
  <div class="choice"><button v-for="(v,k) in M.PRI" :key="k" type="button" :class="['p-'+k,{on:prio===k}]" :aria-pressed="String(prio===k)" @click="prio=k"><ic :n="v[1]" :s="20"></ic>{{ v[0] }}</button></div>
  <p class="xs muted mt">{{ M.PRI[prio][2] }}</p>
  <m-sl label="Kde na obrazovke"></m-sl>
  <div class="choice"><button v-for="(v,k) in M.POS" :key="k" type="button" :class="{on:pos===k}" :aria-pressed="String(pos===k)" @click="pos=k"><ic :n="v[1]" :s="20"></ic>{{ v[0] }}</button></div>
  <m-sl label="Platnosť"></m-sl>
  <div class="chips wrap"><button v-for="d in DUR" :key="d[0]" class="chip" :class="{on:dur===d[0]}" @click="dur=d[0]">{{ d[1] }}</button></div>
  <template v-if="dur==='plan'"><div class="mt"><m-dt v-model="from" label="Začiatok" :min="Date.now()-6e4"></m-dt></div><div class="mt"><m-dt v-model="to" label="Koniec" :min="from+3e5"></m-dt></div></template>
  <p class="xs muted mt">{{ sumTxt }}</p>
  <div class="list mt"><m-sw v-model="read" t="Prečítať hlasom" s="Na miestach s reproduktorom sa správa aj prečíta."></m-sw></div>
  <m-sl label="Náhľad na displeji" :cnt="kinds.length>1?kinds.length+' typy':''"></m-sl>
  <div class="mb" v-if="kinds.length>1"><m-seg :model-value="pvK" @update:model-value="pv=$event" label="Typ displeja" :items="kinds.map(k=>[k[0],M.DKL[k[0]]+' · '+A.num(k[1].n)])"></m-seg></div>
  <m-prev v-if="demo" :key="pvK" :slide="demo.sl" :size="demo.size" :orient="demo.orient" :h="pvK==='land'||pvK==='led'?190:260" :msg="{text:text||'Text správy',prio,pos}"></m-prev>
  <p class="xs muted mt" v-if="kinds.length>1">Správa sa prispôsobí každému typu displeja. Prepínaním skontrolujete, ako bude vyzerať.</p>
  <div class="foot"><span class="why" v-if="tried&&why">{{ why }}</span><button class="btn btn-p" :aria-disabled="why?'true':null" @click="go"><span class="spin" v-if="busy"></span><ic v-else n="send" :s="18"></ic>{{ editOf?'Poslať upravenú':'Poslať' }}{{ ids.length?' · '+A.n(ids.length,'miesto'):'' }}</button></div>
</div>`,
    setup() { return { DUR }; }
  };
  reg('msgform', 's-msgform', (p) => (p.edit ? 'Upraviť správu' : 'Rýchla správa'), () => 'Komu · Text · Priorita · Platnosť');
})();
