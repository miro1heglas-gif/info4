
/* Skupiny miest: zoznam, vytvorenie, detail s členmi, priradenie playlistu skupine. */
(function () {
  const VIEWS = (window.VIEWS = window.VIEWS || {});
  const stat = (g) => { const r = { run: 0, notup: 0, expired: 0, planned: 0, none: 0 }; g.places.forEach((id) => { r[A.info(id).state]++; }); return r; };
  const plOf = (g) => { const set = new Map(); g.places.forEach((id) => { const i = A.info(id); set.set(i.pl ? i.pl.id : 0, i.pl); }); if (set.size === 1) { const p = [...set.values()][0]; return p ? { one: p } : { none: true }; } return { mixed: set.size }; };
  VIEWS['v-groups'] = {
    props: ['arg'],
    data() { return { q: '', page: 1, per: 10, nw: null, nerr: '', picks: [], ren: '', renErr: '', delc: false, add: null, mpage: 1, mq: '' }; },
    computed: {
      gid() { return this.arg ? +this.arg : 0; },
      g() { S.v; return this.gid ? A.myGroups().find((x) => x.id === this.gid) : null; }, canG() { return A.canGroups(); }, /* 14Q7: skupiny podľa rozsahu miest účtu */
      rows() { S.v; const a = A.find(A.myGroups(), this.q, 500); return a.map((g) => ({ g, st: stat(g), pl: plOf(g) })); },
      pg() { return this.rows.slice((this.page - 1) * this.per, this.page * this.per); },
      members() { S.v; if (!this.g) return []; const nq = A.nrm(this.mq); return this.g.places.map((id) => D.PBY[id]).filter((p) => !nq || A.nn(p).includes(nq)); },
      mpg() { return this.members.slice((this.mpage - 1) * 10, this.mpage * 10); },
      gst() { S.v; return this.g ? stat(this.g) : null; },
      gpl() { S.v; return this.g ? plOf(this.g) : null; }
    },
    watch: { arg() { this.ren = this.g ? this.g.name : ''; this.renErr = ''; this.delc = false; this.mpage = 1; }, q() { this.page = 1; } },
    created() { this.ren = this.g ? this.g.name : ''; },
    methods: {
      openNew() { this.nw = { name: '', places: [] }; this.nerr = ''; },
      create() { const n = this.nw.name.trim(); if (!n) { this.nerr = 'Zadajte názov skupiny.'; this.$nextTick(() => A.focusErr()); return; } if (S.groups.some((x) => !x.del && x.name.toLowerCase() === n.toLowerCase())) { this.nerr = 'Skupina s týmto názvom už existuje.'; this.$nextTick(() => A.focusErr()); return; } if (!this.nw.places.length) { this.nerr = 'Vyberte aspoň jedno miesto.'; this.$nextTick(() => A.focusErr()); return; } if (!A.save()) return A.fail('Skupinu', () => this.create()); const g = { id: A.uid(), name: n, places: [...this.nw.places] }; S.groups.push(g); S.v++; this.nw = null; A.toast('Skupina „' + n + '“ je vytvorená (' + A.n(g.places.length, 'miesto') + ').'); A.go('skupiny-' + g.id); },
      saveName() { if (!this.canG) return; const n = this.ren.trim(); if (!n) { this.renErr = 'Zadajte názov skupiny.'; return; } if (S.groups.some((x) => x !== this.g && !x.del && x.name.toLowerCase() === n.toLowerCase())) { this.renErr = 'Skupina s týmto názvom už existuje.'; return; } this.renErr = ''; if (n !== this.g.name) { if (!A.save()) return A.fail('Premenovanie skupiny', () => this.saveName()); const old = this.g.name; this.g.name = n; A.toast('Skupina je premenovaná.', { undo: () => { this.g.name = old; this.ren = old; } }); } },
      remove(p) { if (!A.save()) return A.fail('Zmenu skupiny', () => this.remove(p)); const i = this.g.places.indexOf(p.id); this.g.places.splice(i, 1); S.v++; A.toast('Miesto sa odstránilo zo skupiny.', { undo: () => { this.g.places.splice(i, 0, p.id); S.v++; } }); },
      openAdd() { this.add = { places: [...this.g.places] }; },
      saveAdd() { if (!A.save()) return A.fail('Zmenu skupiny', () => this.saveAdd()); const old = [...this.g.places]; this.g.places = [...this.add.places]; S.v++; this.add = null; A.toast('Členovia skupiny sú upravení (' + A.n(this.g.places.length, 'miesto') + ').', { undo: () => { this.g.places = old; S.v++; } }); },
      delG() { if (!A.save()) { this.delc = false; return A.fail('Zmazanie skupiny', () => { this.delc = true; this.delG(); }); } const g = this.g, i = S.groups.indexOf(g); S.groups.splice(i, 1); this.delc = false; S.v++; A.toast('Skupina „' + g.name + '“ sa zmazala.', { undo: () => { S.groups.splice(i, 0, g); S.v++; } }); A.go('skupiny'); },
      show(g) { A.wizStart({ places: g.places }); }, msg(g) { A.msgStart({ places: g.places }); },
      stText(s) { return [s.run && s.run + ' beží', s.notup && s.notup + ' čaká na zverejnenie', s.expired && s.expired + ' expirované', s.planned && s.planned + ' naplánované', s.none && s.none + ' bez priradenia'].filter(Boolean).join(' · '); }
    },
    template: `
<div class="page wide grp">
  <template v-if="!g">
    <div class="toolbar"><div class="search-in"><ic n="search" :s="16"></ic><input class="inp" type="search" v-model="q" placeholder="Hľadať skupinu" aria-label="Hľadať skupinu"></div><div class="grow"></div><button v-if="canG" class="btn btn-green btn-lg" @click="openNew"><ic n="plus" :s="18"></ic>Nová skupina</button></div>
    <p class="muted">Skupina je uložený výber miest. Použijete ju pri zobrazení obsahu, v správach aj pri hromadných úpravách.</p>
    <error-state v-if="S.listErr" title="Skupiny sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Skupiny sa nezmenili.</error-state>
    <loading-state v-else-if="S.listBusy" :n="5" kind="row"></loading-state>
    <empty-state v-else-if="!rows.length&&q.trim()" icon="grid" :q="q.trim()" text="Žiadna skupina nezodpovedá hľadaniu. Skúste iný názov." @reset="q=''"></empty-state>
    <empty-state v-else-if="!rows.length" icon="grid" title="Zatiaľ žiadna skupina" :text="canG?'Vytvorte skupinu tlačidlom nižšie alebo uložte výber v zozname miest.':'Na vašich miestach nie je žiadna skupina.'" :action="canG?'Nová skupina':null" @action="openNew"></empty-state>
    <div class="table-wrap" v-else><table class="wt grt"><colgroup><col style="width:23%"><col style="width:12%"><col style="width:26%"><col style="width:18%"><col style="width:21%"></colgroup><thead><tr><th>Názov</th><th>Počet miest</th><th>Stavy</th><th>Playlist</th><th><span class="sr">Akcie</span></th></tr></thead><tbody>
      <tr v-for="r in pg" :key="r.g.id" class="rowp" @click="A.go('skupiny-'+r.g.id)"><td class="ell-td td-n"><button class="linkbtn nm" :title="r.g.name" @click.stop="A.go('skupiny-'+r.g.id)">{{ r.g.name }}</button></td><td class="nw tab">{{ A.num(r.g.places.length) }}</td>
        <td><span class="stline"><template v-for="k in ['run','notup','expired','planned','none']" :key="k"><st v-if="r.st[k]" :k="k" :text="r.st[k]+' '+{run:'beží',notup:'čaká',expired:'expirované',planned:'naplánované',none:'bez priradenia'}[k]"></st></template></span></td>
        <td class="ell-td"><span class="ell" v-if="r.pl.one" :title="r.pl.one.name">{{ r.pl.one.name }}</span><span class="muted" v-else-if="r.pl.none">Predvolený playlist</span><span class="muted" v-else>Rôzne ({{ r.pl.mixed }})</span></td>
        <td class="act-td" @click.stop><button v-if="A.can('publish')" class="btn btn-sm btn-white" @click="show(r.g)">Zverejniť obsah</button> <button v-if="A.can('msg')" class="btn btn-sm btn-ghost msg-i" :aria-label="'Poslať správu skupine '+r.g.name" title="Poslať správu na miesta tejto skupiny" @click="msg(r.g)"><ic n="msg" :s="18"></ic></button></td></tr></tbody></table></div>
    <pager v-if="!S.listErr" :total="rows.length" v-model:page="page" :per="per"></pager>
  </template>
  <template v-else>
    <div class="ed-bar flat">
      <a class="icon-btn" aria-label="Späť na zoznam skupín" title="Späť na skupiny" :href="A.href('skupiny')" @click="A.nav($event,()=>A.go('skupiny'))"><ic n="chl" :s="22"></ic></a>
      <div class="ed-name"><label class="sr" for="g-ren">Názov skupiny</label><input id="g-ren" class="inp name req" :class="{'is-err':renErr}" :aria-invalid="renErr?'true':null" v-model="ren" :readonly="!canG" @blur="saveName" @keydown.enter="saveName" maxlength="80"><p class="err" v-if="renErr" role="alert"><ic n="alert" :s="14"></ic>{{ renErr }}</p></div>
      <div class="grow"></div>
      <button v-if="A.can('publish')" class="btn btn-green btn-lg" @click="show(g)" :disabled="!g.places.length"><ic n="pin" :s="18"></ic>Zverejniť obsah v skupine</button><button v-if="A.can('msg')" class="btn btn-white" @click="msg(g)" :disabled="!g.places.length"><ic n="msg" :s="18"></ic>Poslať správu</button><span class="why" id="grp-why" v-if="!g.places.length" role="status">Skupina nemá žiadne miesta.</span><button v-if="canG" class="btn btn-red" @click="delc=true"><ic n="trash" :s="18"></ic>Zmazať skupinu</button>
    </div>
    <div class="grp-sum card pad"><div><h3 class="h3">Čo sa na skupine zobrazuje</h3><p v-if="gpl.one"><b>{{ gpl.one.name }}</b> beží na všetkých miestach skupiny.</p><p v-else-if="gpl.none" class="muted">Žiadne miesto skupiny nemá vlastné priradenie, zobrazuje sa predvolený playlist.</p><p v-else class="muted">Na miestach skupiny beží {{ gpl.mixed }} rôznych playlistov. Použite „Zverejniť obsah v skupine“, aby mala každé miesto rovnaký obsah.</p></div><div class="stline" v-if="gst"><template v-for="k in ['run','notup','expired','planned','none']" :key="k"><st v-if="gst[k]" :k="k" :text="gst[k]+' '+{run:'beží',notup:'čaká na zverejnenie',expired:'expirované',planned:'naplánované',none:'bez priradenia'}[k]"></st></template></div></div>
    <div class="toolbar mt"><h3 class="h3 grow" style="margin:0">Členovia skupiny ({{ A.num(g.places.length) }})</h3><div class="search-in"><ic n="search" :s="16"></ic><input class="inp" type="search" v-model="mq" placeholder="Hľadať člena" aria-label="Hľadať člena skupiny"></div><button v-if="canG" class="btn btn-white" @click="openAdd"><ic n="plus" :s="16"></ic>Upraviť členov</button></div>
    <empty-state v-if="!members.length&&mq.trim()" icon="search" title="Žiadny člen" :q="mq.trim()" @reset="mq=''"></empty-state>
    <empty-state v-else-if="!members.length" icon="pin" title="Skupina je prázdna" text="Pridajte miesta tlačidlom Upraviť členov." :action="canG?'Upraviť členov':null" @action="openAdd"></empty-state>
    <div class="table-wrap" v-else><table class="wt"><thead><tr><th>Miesto</th><th>Typ</th><th>Stav</th><th>Playlist</th><th><span class="sr">Akcie</span></th></tr></thead><tbody><tr v-for="p in mpg" :key="p.id"><td class="ell-td td-n"><a class="linkbtn nm" :title="p.name" :href="A.href('miesta-'+p.id)" @click="A.nav($event,()=>A.go('miesta-'+p.id))">{{ p.name }}</a></td><td class="nw">{{ A.TYPELABEL[p.type] }}</td><td><st :k="A.info(p.id).state"></st></td><td class="ell-td"><span class="ell" :title="A.info(p.id).pl?A.info(p.id).pl.name:''">{{ A.info(p.id).pl ? A.info(p.id).pl.name : 'Predvolený playlist' }}</span></td><td class="nw"><button v-if="canG" class="btn btn-sm btn-red" @click="remove(p)" :aria-label="'Odstrániť '+p.name+' zo skupiny'"><ic n="x" :s="16"></ic>Odstrániť</button></td></tr></tbody></table></div>
    <pager :total="members.length" v-model:page="mpage" :per="10"></pager>
    <confirm-dlg v-if="delc" :title="'Zmazať skupinu „' + g.name + '“?'" ok="Zmazať skupinu" @ok="delG" @cancel="delc=false"><p class="sm">Zmaže sa len skupina ({{ A.n(g.places.length,'miesto') }}). Miesta a ich obsah ostanú. Zmazanie môžete hneď vrátiť.</p></confirm-dlg>
    <drawer v-if="add" title="Členovia skupiny" :sub="g.name" wide @close="add=null"><place-picker v-model="add.places" :quick="true"></place-picker><template #foot><button class="btn btn-green" @click="saveAdd">Uložiť členov ({{ A.num(add.places.length) }})</button><button class="btn btn-ghost" @click="add=null">Zrušiť</button></template></drawer>
  </template>
  <drawer v-if="nw" title="Nová skupina" sub="Pomenujte skupinu a vyberte miesta" wide @close="nw=null">
    <field label="Názov skupiny" id="ng-n" req :err="nerr&&!/miesto\.$/.test(nerr)?nerr:''"><input id="ng-n" class="inp req" v-model="nw.name" maxlength="80" data-autofocus placeholder="Napríklad Nemocnice"></field>
    <p class="err" v-if="nerr&&/miesto\.$/.test(nerr)" role="alert"><ic n="alert" :s="14"></ic>{{ nerr }}</p>
    <place-picker v-model="nw.places"></place-picker>
    <template #foot><button class="btn btn-green btn-lg" @click="create">Vytvoriť skupinu ({{ A.num(nw.places.length) }})</button><button class="btn btn-ghost" @click="nw=null">Zrušiť</button></template>
  </drawer>
</div>`
  };
})();

