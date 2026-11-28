
/* Nastavenia › Zvuk (14Q2, č. 294–297): kanály a hlasitosť, nočný útlm, hlas pre čítané texty.
   Úpravy sú koncept (d), do S.snd.set sa zapíšu až tlačidlom Uložiť zmeny (A.save / A.fail so Skúsiť znova, Späť v oznámení); koncept prežije odchod zo záložky (S.sndSetDraft).
   Skúšky hlasu používajú koncept, prehrávanie vo Zvukoch uložené nastavenie – vrátane nočného útlmu (A.sndVol vo v-sounds.js). */
(function () {
  const VIEWS = (window.VIEWS = window.VIEWS || {}); const K = D.SND;
  S.sndSetDraft = null;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  VIEWS['v-settings-zvuk'] = {
    data() { return { d: S.sndSetDraft || A.clone(S.snd.set), touched: false }; },
    computed: {
      CH: () => K.CH, can: () => A.can('snd'),
      dirty() { S.v; return !same(this.d, S.snd.set); },
      err() { const n = this.d.night, e = {}; if (n.on) { if (A.sndHm(n.from) == null) e.from = 'Čas zadajte v tvare HH:mm.'; if (A.sndHm(n.to) == null) e.to = 'Čas zadajte v tvare HH:mm.'; else if (!e.from && A.sndHm(n.from) === A.sndHm(n.to)) e.to = 'Koniec útlmu musí byť iný ako začiatok.'; } return e; },
      fe() { return this.touched ? this.err : {}; },
      nightNow() { S.tick; return A.sndVol(['in'], null, this.d).night; }
    },
    watch: { d: { deep: true, handler() { S.sndSetDraft = this.dirty ? this.d : null; } } },
    methods: {
      tryCh(c) { A.sndSay('Skúška kanála: ' + c[2].toLowerCase() + '.', { ch: [c[0]], set: this.d, what: 'Skúška · ' + c[2] }); },
      tryVoice() { const t = this.d.test.trim(); if (!t) return A.toast('Napíšte skúšobnú vetu.', { kind: 'info' }); A.sndSay(t, { ch: ['in'], set: this.d, what: 'Skúška hlasu' }); },
      discard() { this.d = A.clone(S.snd.set); this.touched = false; this.$nextTick(() => { S.sndSetDraft = null; }); },
      save(e) {
        this.touched = true; if (Object.keys(this.err).length) return A.act(e, false, 'Opravte čas nočného útlmu.', null, ['#sz-nf', '#sz-nt']);
        if (!this.can) return A.toast('Na zmenu nastavení zvuku nemáte oprávnenie.', { kind: 'err' });
        if (!A.save()) return A.fail('Nastavenia zvuku', () => this.save());
        const bak = A.clone(S.snd.set); Object.assign(S.snd.set, A.clone(this.d)); this.touched = false; S.sndSetDraft = null; S.v++;
        A.toast('Nastavenia zvuku sú uložené.', { undo: () => { Object.assign(S.snd.set, bak); this.d = A.clone(bak); S.v++; } });
      }
    },
    template: `
<section class="mt narrow-set one setz">
  <error-state v-if="S.listErr" title="Nastavenia zvuku sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Zobrazené údaje môžu byť zastarané.</error-state><loading-state v-else-if="S.listBusy" :n="3" kind="row"></loading-state><template v-else>
  <article class="card pad"><h2 class="h3">Kanály a hlasitosť</h2><p class="muted sm">Vypnutý kanál na zariadeniach mlčí. Ukážky vo Zvukoch sa prehrajú s hlasitosťou kanála.</p>
    <div class="sz-ch" v-for="c in CH" :key="c[0]" :data-ch="c[0]"><div class="sz-chn"><b>{{ c[2] }}</b><span class="muted sm">{{ c[3] }}</span></div>
      <label class="switch"><input type="checkbox" role="switch" v-model="d.ch[c[0]].on" :aria-label="c[2]+' zapnutý'"><i></i><span><b>{{ d.ch[c[0]].on?'Zapnutý':'Vypnutý' }}</b></span></label>
      <div class="sz-vol"><input type="range" class="pl-rng" min="0" max="100" step="5" v-model.number="d.ch[c[0]].vol" :disabled="!d.ch[c[0]].on" :aria-label="'Hlasitosť: '+c[2]" :aria-valuetext="d.ch[c[0]].vol+' %'"><output class="sz-pct">{{ d.ch[c[0]].vol }} %</output></div>
      <button type="button" class="btn btn-white sz-try" @click="tryCh(c)"><ic n="play" :s="16"></ic>Skúška</button></div>
  </article>
  <article class="card pad"><div class="srow nb"><div class="grow"><h2 class="h3" style="margin:0">Nočný útlm</h2><p class="muted sm">V noci sa hlásenia prehrajú tichšie. Útlm platí aj pre ukážky vo Zvukoch.</p></div><label class="switch"><input type="checkbox" role="switch" id="sz-non" v-model="d.night.on" aria-label="Nočný útlm"><i></i><span><b>{{ d.night.on?'Zapnutý':'Vypnutý' }}</b></span></label></div>
    <div class="sz-night" v-if="d.night.on"><field label="Od" id="sz-nf" :err="fe.from"><input id="sz-nf" class="inp" inputmode="numeric" maxlength="5" placeholder="HH:mm" v-model="d.night.from"></field><field label="Do" id="sz-nt" :err="fe.to"><input id="sz-nt" class="inp" inputmode="numeric" maxlength="5" placeholder="HH:mm" v-model="d.night.to"></field>
      <field label="Stíšiť na" id="sz-np" hint="Podiel z hlasitosti kanála."><select id="sz-np" class="inp sel" v-model.number="d.night.pct"><option v-for="p in [10,20,30,40,50,60,70,80,90,100]" :key="p" :value="p">{{ p }} %</option></select></field></div>
    <p class="sm muted sz-nn" v-if="d.night.on&&!err.from&&!err.to" role="status">{{ nightNow ? 'Práve teraz útlm platí.' : 'Práve teraz útlm neplatí.' }}</p>
  </article>
  <article class="card pad"><h2 class="h3">Hlas pre texty čítané nahlas</h2><p class="muted sm">Použijú ho zvuky a hlásenia so zdrojom „Prečítať text hlasom“.</p>
    <div class="sz-voice"><field label="Jazyk" id="sz-lang"><select id="sz-lang" class="inp sel" v-model="d.lang"><option value="sk-SK">Slovenčina</option><option value="en-GB">Angličtina</option></select></field>
      <div class="field"><span class="fl-l" id="sz-rate-l">Rýchlosť</span><div class="chips" role="radiogroup" aria-labelledby="sz-rate-l"><button type="button" v-for="r in [[0.85,'Pomalšie'],[1,'Normálne'],[1.15,'Rýchlejšie']]" :key="r[0]" class="chip" role="radio" :aria-checked="String(d.rate===r[0])" :class="{on:d.rate===r[0]}" :data-rate="r[0]" @click="d.rate=r[0]">{{ r[1] }}</button></div></div></div>
    <field label="Skúšobná veta" id="sz-test"><input id="sz-test" class="inp" maxlength="160" v-model="d.test"></field>
    <button type="button" class="btn btn-white" id="sz-tryv" @click="tryVoice"><ic n="play" :s="16"></ic>Vyskúšať hlas</button>
  </article>
  <div class="sz-foot" :class="{dirty}"><span class="sz-st" role="status"><template v-if="dirty"><ic n="edit" :s="16"></ic>Neuložené zmeny (koncept)</template><template v-else><ic n="check" :s="16"></ic>Všetko je uložené</template></span><div class="grow"></div>
    <a class="linkbtn" :href="A.href('zvuky')" @click="A.nav($event,()=>A.go('zvuky'))">Prejsť na Zvuky</a>
    <button type="button" class="btn btn-white btn-lg" id="sz-discard" :disabled="!dirty" @click="discard">Zahodiť zmeny</button><button type="button" class="btn btn-green btn-lg" id="sz-save" :aria-disabled="dirty?null:'true'" @click="dirty&&save($event)">Uložiť zmeny</button></div>
  </template>
</section>`
  };
})();

