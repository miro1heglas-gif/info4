
/* Zvuky (14Q2, rozh. 80, 83): knižnica zvukov, hlásenia pri udalostiach, doplnkové hlásenia v skupinách, infohlásenia APEX/HW.
   Dáta: S.snd = { sounds, ann, extra, info, set } (tvar v CHANGES.md, ukážkové dáta D.SND v data.js). S.snd sa plní pri načítaní modulu a mení sa na mieste –
   ostatné moduly čítajú S.snd.sounds[].{ id, no, name, src, text } aj bez návštevy Zvukov. Súbory zvukov sú položky Galérie (S.media.items) – jeden spoločný zoznam. */
(function () {
  const VIEWS = (window.VIEWS = window.VIEWS || {}); const C = window.COMPS; const K = D.SND;
  Object.assign(S.snd, K.mk());
  A.sndReset = () => { Object.assign(S.snd, K.mk()); S.sndNow = null; S.v++; }; /* ukážkové dáta nanovo (testy) */
  /* rozh. 86: jediná podmienka roly pre modul Zvuky – vstup aj zápisové akcie (zatiaľ vždy true) */
  const can = () => A.can('snd'), canTog = () => A.can('sndTog'); /* 14Q7: can = vytvárať a upravovať, canTog = len zapnúť/vypnúť (dispečer); bez oboch len čítanie */
  const vis = (ids) => ids.filter((id) => A.placeOk(id)); /* miesta infohlásenia, ktoré účet vidí – počty a zoznam; uložený výber sa nikdy neoreže */
  S.sndNow = null;

  /* ---------- stav a platnosť ---------- */
  const DAY = 864e5, pad = (n) => String(n).padStart(2, '0');
  const parseD = (t) => { const m = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*$/.exec(t || ''); if (!m || +m[3] < 2000 || +m[3] > 2099) return null; const d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getMonth() === +m[2] - 1 ? d.getTime() : null; };
  const fmtD = (ts) => (ts ? A.fmtD(ts) : '');
  /* stav položky: off (vypnuté) › planned › ended › active; g = skupina doplnkového hlásenia (skončená alebo naplánovaná skupina platí aj pre hlásenie) */
  A.sndState = (x, g) => { const now = Date.now(); if (x.on === false) return 'off'; if (x.from > now) return 'planned'; if (x.to && x.to < now) return 'ended'; if (g) { const s = A.sndState(g); if (s !== 'active') return s; } return 'active'; };
  const ST = { active: ['active', 'Aktívne'], planned: ['planned', 'Naplánované'], ended: ['ended', 'Skončené'], off: ['none', 'Vypnuté'] };
  const validTxt = (x) => A.fmtD(x.from) + ' – ' + (x.to ? A.fmtD(x.to) : 'bez konca');
  const vfOk = (vf, st) => vf === 'all' || (vf === 'active') === (st === 'active');
  /* spoločná validácia platnosti formulára: vráti { from, to, e: { from, to } } */
  const valid = (f) => { const e = {}; const from = parseD(f.from); if (!from) e.from = f.from.trim() ? A.dateWhy(f.from, 'DD.MM.RRRR') : 'Zadajte, odkedy platí.'; let to = 0; if (f.to.trim()) { const t = parseD(f.to); if (!t) e.to = A.dateWhy(f.to, 'DD.MM.RRRR'); else if (from && t < from) e.to = 'Koniec platnosti musí byť po začiatku.'; else to = t + DAY - 1; } return { from, to, e }; };

  /* ---------- zvuky, súbory, texty ---------- */
  const zById = (id) => S.snd.sounds.find((z) => z.id === id);
  const media = (id) => S.media.items.find((m) => m.id === id);
  const auds = () => S.media.items.filter((m) => m.t === 'aud');
  const xById = (id) => { for (const g of S.snd.extra) { const x = g.items.find((i) => i.id === id); if (x) return x; } return null; };
  const typeOf = (k) => K.TYPES.find((t) => t[0] === k) || K.TYPES[0];
  const chTxt = (ch) => (ch || []).map((c) => (K.CH.find((x) => x[0] === c) || ['', c])[1]).join(', ');
  const tgTxt = (tg) => { if (!tg || tg.all) return 'Všetky vozidlá'; const p = []; if (tg.groups.length) p.push(tg.groups.map((k) => (K.VGR.find((g) => g[0] === k) || ['', k])[1]).join(', ')); if (tg.lines.length) p.push((tg.lines.length === 1 ? 'linka ' : 'linky ') + tg.lines.join(', ')); if (tg.vehs.length) p.push((tg.vehs.length === 1 ? 'vozidlo č. ' : 'vozidlá č. ') + tg.vehs.join(', ')); return p.join(' · ') || 'nič nevybrané'; };
  /* čo zaznie pri zvuku / doplnkovom hlásení: text hlasom, pri súbore prepis alebo „♪ názov súboru“; chýbajúci súbor = '' */
  const srcSay = (z) => (z.src === 'tts' ? z.text : media(z.file) ? z.text || '♪ ' + media(z.file).name : '');
  A.sndSrcTxt = (z) => (z.src === 'tts' ? 'Hlasom: „' + z.text + '“' : media(z.file) ? (z.src === 'file' ? 'Nahraný súbor: ' : 'Galéria: ') + media(z.file).name : 'Súbor v Galérii chýba');
  const nextNo = (type, skip) => { let n = typeOf(type)[2]; const used = new Set(S.snd.sounds.filter((z) => z !== skip).map((z) => z.no)); while (used.has(n)) n++; return n; };

  /* kontext ukážky hlásenia: linka + zastávka → nasledujúca zastávka a cieľ (dosadia sa do zástupných častí) */
  A.sndCx = (line, stop) => { const L = K.LINES.find((l) => l[0] === line) || K.LINES[1], r = L[2], i = r.indexOf(stop), j = Math.max(0, i); return { line: L[0], stop: r[j], next: r[Math.min(j + 1, r.length - 1)], dest: r[r.length - 1], off: i < 0 }; };
  const linkSnd = (type, link) => S.snd.sounds.find((z) => z.type === type && z.link === link && A.sndState(z) === 'active');
  /* jedna časť hlásenia → { t: popis, say: čo zaznie, ph: zástupná, miss: chýba } ; cx = kontext vozidla, pl = miesto (infohlásenie) */
  A.sndPart = (p, cx, pl) => {
    if (K.PH[p]) { const line = p === '@line', v = cx ? (line ? cx.line : p === '@stop' ? cx.stop : p === '@next' ? cx.next : cx.dest) : '', z = cx && linkSnd(line ? 'line' : 'stop', v); return z ? { t: K.PH[p], say: srcSay(z), ph: true, sub: z.name } : { t: K.PH[p], say: '', ph: true, miss: !!cx, sub: cx ? 'chýba zvuk: ' + (line ? 'Linka ' : '') + v : '' }; }
    if (K.PHI[p]) { const say = { '@beacon': '♪ orientačný tón', '@place': pl ? pl.name : 'názov miesta', '@dir': pl && pl.plat > 1 ? 'nástupište 1' : 'smer centrum', '@chime': '♪ trilok', '@dep': 'Linka 5, smer Vlčince, odchod o 3 minúty. Linka 14, smer Sídlisko Sever, odchod o 7 minút.', '@click': '♪ cvak', '@time': 'Je ' + pad(new Date().getHours()) + ':' + pad(new Date().getMinutes()) + '.' }[p]; return { t: K.PHI[p], say, ph: true }; }
    if (p.startsWith('t:')) return { t: '„' + p.slice(2) + '“', say: p.slice(2) };
    if (p.startsWith('x:')) { const x = xById(p.slice(2)); return x ? { t: 'Doplnkové: ' + x.name, say: srcSay(x) } : { t: 'Odstránené doplnkové hlásenie', say: '', miss: true }; }
    const z = zById(p.startsWith('s:') ? p.slice(2) : p); if (!z) return { t: 'Odstránený zvuk', say: '', miss: true };
    const st = A.sndState(z), say = srcSay(z); return { t: z.name, say: st === 'active' ? say : '', miss: st !== 'active' || !say, sub: st !== 'active' ? ST[st][1].toLowerCase() : !say ? 'súbor chýba' : '' };
  };
  A.sndText = (parts, cx, pl) => (parts || []).map((p) => A.sndPart(p, cx, pl).say).filter(Boolean).join(' ');

  /* ---------- prehrávanie: hlasitosť kanála × nočný útlm (oprava kolegovej chyby 13), jazyk a rýchlosť z Nastavení › Zvuk ---------- */
  const hm = (s) => { const m = /^\s*(\d{1,2}):(\d{2})\s*$/.exec(s || ''); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
  A.sndHm = hm;
  /* at = čas (ms alebo Date), set = nastavenia (predvolene uložené); útlm cez polnoc (22:00–06:00) = od ≤ t alebo t < do */
  A.sndVol = (chs, at, set) => {
    set = set || S.snd.set; chs = chs && chs.length ? chs : ['in']; const on = chs.filter((c) => set.ch[c] && set.ch[c].on), use = on.length ? on : chs.slice(0, 1);
    let vol = Math.max(0, ...use.map((c) => (set.ch[c] ? set.ch[c].vol : 100))); const d = at ? new Date(at) : new Date(), t = d.getHours() * 60 + d.getMinutes(), f = hm(set.night.from), e = hm(set.night.to);
    const night = !!set.night.on && f != null && e != null && f !== e && (f < e ? t >= f && t < e : t >= f || t < e); if (night) vol = Math.round(vol * set.night.pct / 100);
    return { vol, night, off: !on.length, ch: chs };
  };
  let nowT = 0;
  const showNow = (o) => { S.sndNow = o; clearTimeout(nowT); nowT = setTimeout(() => { S.sndNow = null; }, Math.min(12000, 2500 + 70 * String(o.text).length)); };
  /* prečíta text hlasom; o = { ch: [kanály], what: popis do lišty prehrávania, set, at }. Posledný zápis S.voiceLog doplní o vol (výsledná hlasitosť v %), night a what.
     hlasitosť (aj nočný útlm) ide do A.voice ako vol 0–1 */
  A.sndSay = (text, o = {}) => {
    const set = o.set || S.snd.set, v = A.sndVol(o.ch, o.at, set); if (!A.voice(text, { lang: set.lang, rate: set.rate, ch: v.ch.join(','), vol: v.vol / 100 })) return false;
    Object.assign(S.voiceLog[S.voiceLog.length - 1], { vol: v.vol, night: v.night, what: o.what || '' }); showNow({ what: o.what || 'Ukážka', text: String(text).trim(), vol: v.vol, night: v.night, ch: v.ch });
    if (v.off) A.toast('Kanál je vypnutý v Nastaveniach › Zvuk – na zariadení by toto hlásenie nezaznelo. Prehráva sa len ukážka.', { kind: 'info' });
    return true;
  };
  A.sndStop = () => { A.voiceStop(); clearTimeout(nowT); S.sndNow = null; };
  /* spoločné rozhranie 14Q0: prehrá zvuk z knižnice. Zápisy v S.voiceLog ostávajú ({ kind: 'snd', id, text: názov }, pri texte hlasom nasleduje zápis voice), pribudla hlasitosť a lišta prehrávania */
  A.sndPlay = (id, o = {}) => {
    const z = zById(id); if (!z) return false; const v = A.sndVol(o.ch), what = 'Zvuk č. ' + z.no + ' · ' + z.name;
    S.voiceLog.push({ t: Date.now(), kind: 'snd', id, text: z.name, vol: v.vol, night: v.night });
    if (z.src === 'tts') { if (z.text) A.sndSay(z.text, { ch: o.ch, what }); } else if (media(z.file)) showNow({ what, text: '♪ ' + media(z.file).name + (z.text ? ' · ' + z.text : ''), vol: v.vol, night: v.night, ch: v.ch }); else A.toast('Súbor zvuku „' + z.name + '“ v Galérii chýba. Vyberte iný súbor v úprave zvuku.', { kind: 'err' });
    return true;
  };

  /* ---------- kde sa zvuk používa ---------- */
  A.sndUseExt = A.sndUseExt || []; /* iné moduly (dotykové plochy, pätička snímky…) pridajú funkciu (id) → [{ k: 'Dotyková plocha', t: 'Snímka …' }] */
  A.sndUse = (id) => {
    const out = [], z = zById(id);
    S.snd.ann.forEach((a) => { if (a.seq.includes(id)) out.push({ k: 'Hlásenie', t: a.ev, go: 'zvuky-hlasenia' }); else if (z && ((z.type === 'line' && a.seq.includes('@line')) || (z.type === 'stop' && a.seq.some((p) => p === '@stop' || p === '@next' || p === '@dest')))) out.push({ k: 'Hlásenie', t: a.ev + ' (dosadí sa podľa ' + (z.type === 'line' ? 'linky' : 'zastávky') + ')', go: 'zvuky-hlasenia' }); });
    S.snd.info.forEach((i) => { if (['a2', 'hs', 'hl'].some((k) => i[k].includes('s:' + id))) out.push({ k: 'Infohlásenie', t: i.name, go: 'zvuky-info' }); });
    A.sndUseExt.forEach((f) => { try { out.push(...(f(id) || [])); } catch (e) { /* cudzí háčik nesmie zhodiť zoznam */ } });
    return out;
  };
  /* súbor Galérie vo Zvukoch: počet zvukov a doplnkových hlásení, ktoré ho prehrávajú (upozornenie pri mazaní v Galérii – oprava chyby 14) */
  A.sndFileUse = (mid) => S.snd.sounds.filter((z) => z.src !== 'tts' && z.file === mid).length + S.snd.extra.reduce((n, g) => n + g.items.filter((x) => x.src !== 'tts' && x.file === mid).length, 0);
  A.sndFileNote = (mid) => { const n = A.sndFileUse(mid); return n ? ' Súbor prehráva aj ' + n + (n === 1 ? ' položka' : n < 5 ? ' položky' : ' položiek') + ' v module Zvuky (zvuky a doplnkové hlásenia) – po zmazaní by ostali bez zvuku.' : ''; };

  /* ---------- zdroj zvuku (zvuk aj doplnkové hlásenie): text hlasom / súbor z Galérie / nahrať nový súbor ---------- */
  const srcErr = (f) => { const e = {}; if (f.src === 'tts') { if (!f.text.trim()) e.text = 'Napíšte text, ktorý sa prečíta.'; } else if (f.src === 'gal') { if (!media(f.file)) e.file = 'Vyberte súbor z Galérie.'; } else if (!f.up && !media(f.file)) e.up = f.upErr || 'Vyberte zvukový súbor MP3, WAV alebo OGG.'; return e; };
  /* nahraný súbor sa zapíše do Galérie (priečinok Zvukové hlásenia) v rovnakom tvare ako pri nahrávaní v Galérii; vráti id */
  const upload = (f) => { const file = f.up, mb = Math.max(0.01, file.size / 1048576), id = 'u' + A.uid(); S.media.items.unshift({ id, name: file.name, t: 'aud', f: 'Zvukové hlásenia', sc: null, dur: '0:15', props: [['Typ', 'Zvuk ' + (file.name.split('.').pop() || '').toUpperCase()], ['Veľkosť', A.fmtMB(mb)], ['Nahral', A.meShort() + ', dnes']], mb, uses: [], isNew: true, thumb: '', by: A.meName() }); return id; };
  C.SndSrc = {
    props: { f: Object, err: Object, pre: String }, emits: ['play'],
    computed: { auds, upName() { const f = this.f; return f.up ? f.up.name : f.src === 'file' && media(f.file) ? media(f.file).name : ''; } },
    methods: {
      pick(ev) { const file = ev.target.files[0]; ev.target.value = ''; const f = this.f; f.upErr = ''; if (!file) return; if (!/^audio\//.test(file.type) && !/\.(mp3|wav|ogg)$/i.test(file.name)) { f.up = null; f.upErr = 'Tento súbor nie je zvuk. Použite MP3, WAV alebo OGG.'; } else if (file.size > 20 * 1048576) { f.up = null; f.upErr = 'Súbor je väčší ako 20 MB. Zmenšite ho a skúste znova.'; } else f.up = Vue.markRaw(file); },
      gal(e) { A.nav(e, () => { S.ctx.lib = { seg: 'galeria' }; A.go('obsah'); }); }
    },
    template: `<fieldset class="fs snd-src"><legend>Zdroj zvuku</legend>
      <div class="snd-radios" role="radiogroup" aria-label="Zdroj zvuku"><label class="check" v-for="o in [['tts','Prečítať text hlasom'],['gal','Súbor z Galérie'],['file','Nahrať nový súbor']]" :key="o[0]"><input type="radio" :name="pre+'-src'" :value="o[0]" v-model="f.src"><i class="rad"></i>{{ o[1] }}</label></div>
      <field v-if="f.src==='tts'" label="Text, ktorý sa prečíta" :id="pre+'-text'" req :err="err.text" hint="Prečíta ho syntetický hlas – jazyk a rýchlosť sú v Nastaveniach › Zvuk."><textarea :id="pre+'-text'" class="inp ta" rows="3" maxlength="400" v-model="f.text"></textarea></field>
      <template v-else-if="f.src==='gal'"><field label="Zvukový súbor z Galérie" :id="pre+'-file'" req :err="err.file"><select :id="pre+'-file'" class="inp sel" v-model="f.file"><option value="">Vyberte súbor</option><option v-for="m in auds" :key="m.id" :value="m.id">{{ m.name }}{{ m.dur ? ' · ' + m.dur : '' }}</option></select></field><p class="sm muted snd-gl">Súbory sú spoločné s Galériou. <a class="linkbtn" :href="A.href('obsah-galeria')" @click="gal">Otvoriť Galériu</a></p></template>
      <template v-else><div class="field" :class="{bad:err.up}"><label :for="pre+'-up'">Zvukový súbor<span class="req" aria-hidden="true" title="Povinné pole"> *</span></label><div class="row g8 wrap"><label class="btn btn-white"><input type="file" class="sr" :id="pre+'-up'" accept="audio/*,.mp3,.wav,.ogg" :aria-invalid="err.up?'true':null" :aria-describedby="pre+'-up-h'" aria-required="true" @change="pick"><ic n="upload" :s="18"></ic>Vybrať MP3, WAV alebo OGG</label><b class="ell snd-upn" v-if="upName">{{ upName }}</b></div><p class="err" :id="pre+'-up-h'" v-if="err.up" role="alert"><ic n="alert" :s="14"></ic>{{ err.up }}</p><p class="hint" :id="pre+'-up-h'" v-else>Najviac 20 MB. Súbor sa uloží aj do Galérie, do priečinka Zvukové hlásenia.</p></div></template>
      <field v-if="f.src!=='tts'" label="Prepis (čo v nahrávke zaznie)" :id="pre+'-tr'" opt><input :id="pre+'-tr'" class="inp" maxlength="200" v-model="f.text"></field>
      <button type="button" class="btn btn-white snd-try" @click="$emit('play')"><ic n="play" :s="16"></ic>Vypočuť</button></fieldset>`
  };

  /* ---------- kanály a vozidlá (hlásenie aj doplnkové hlásenie) ---------- */
  C.SndWhere = {
    props: { f: Object, err: Object, pre: String, lock: Boolean },
    computed: { CH: () => K.CH, VGR: () => K.VGR, LINES: () => K.LINES, VEHS: () => K.VEHS, sum() { return tgTxt(this.f.tg); } },
    methods: { tog(a, k) { const i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); } },
    template: `<div class="snd-where"><fieldset class="fs" :class="{bad:err.ch}"><legend>Kde zaznie<span class="req" aria-hidden="true"> *</span></legend>
      <div class="snd-radios"><label class="check" v-for="c in CH" :key="c[0]"><input type="checkbox" :value="c[0]" v-model="f.ch" :disabled="lock" :data-ch="c[0]"><i></i><span>{{ c[1] }} <small class="muted">{{ c[3] }}</small></span></label></div>
      <p class="err" v-if="err.ch" role="alert"><ic n="alert" :s="14"></ic>{{ err.ch }}</p></fieldset>
      <fieldset class="fs" :class="{bad:err.tg}"><legend>Vozidlá</legend>
      <div class="snd-radios" role="radiogroup" aria-label="Vozidlá"><label class="check"><input type="radio" :name="pre+'-tg'" :value="true" v-model="f.tg.all"><i class="rad"></i>Všetky vozidlá organizácie</label><label class="check"><input type="radio" :name="pre+'-tg'" :value="false" v-model="f.tg.all"><i class="rad"></i>Len vybrané</label></div>
      <div class="snd-tg" v-if="!f.tg.all"><p class="sm muted">Zaznie vo vozidle, ktoré spĺňa aspoň jednu podmienku. Vybrané: <b>{{ sum }}</b></p>
        <div v-for="g in [['groups','Skupiny vozidiel',VGR.map(x=>[x[0],x[1]])],['lines','Linky',LINES.map(x=>[x[0],x[0],'smer '+x[1]])],['vehs','Vozidlá',VEHS.map(x=>[x[0],'č. '+x[0],x[1]])]]" :key="g[0]" class="snd-tgr"><span class="fl" :id="pre+'-tg-'+g[0]">{{ g[1] }}</span><div class="chips" role="group" :aria-labelledby="pre+'-tg-'+g[0]"><button type="button" v-for="o in g[2]" :key="o[0]" class="chip sm" :class="{on:f.tg[g[0]].includes(o[0])}" :aria-pressed="String(f.tg[g[0]].includes(o[0]))" :title="o[2]||null" :data-tg="g[0]+':'+o[0]" @click="tog(f.tg[g[0]],o[0])">{{ o[1] }}</button></div></div></div>
      <p class="err" v-if="err.tg" role="alert"><ic n="alert" :s="14"></ic>{{ err.tg }}</p></fieldset></div>`
  };
  const tgErr = (f) => (!f.tg.all && !f.tg.groups.length && !f.tg.lines.length && !f.tg.vehs.length ? 'Vyberte aspoň jednu skupinu, linku alebo vozidlo.' : '');

  /* ---------- poradie častí hlásenia: ťahanie za úchyt (myš, dotyk), šípky hore/dole na úchyte, tlačidlá vyššie/nižšie ---------- */
  C.SndParts = {
    props: { modelValue: Array, lab: Function, lock: Boolean, opts: Array, text: Boolean, pre: { type: String, default: 'sp' }, err: String },
    emits: ['update:modelValue'],
    data() { return { drag: -1, over: -1, add: '', txt: '', live: '' }; },
    computed: { rows() { return this.modelValue.map((p, i) => Object.assign({ p, i }, this.lab(p))); } },
    methods: {
      set(a, msg) { this.$emit('update:modelValue', a); if (msg) { this.live = ''; setTimeout(() => { this.live = msg; }, 30); } },
      move(i, j, focus) { const a = this.modelValue.slice(); if (j < 0 || j >= a.length || i === j) return; const x = a.splice(i, 1)[0]; a.splice(j, 0, x); this.set(a, this.rows[i].t + ': ' + (j + 1) + '. z ' + a.length); if (focus) this.$nextTick(() => { const b = this.$el.querySelectorAll('.sp-g')[j]; b && b.focus(); }); },
      rm(i) { const a = this.modelValue.slice(); const t = this.rows[i].t; a.splice(i, 1); this.set(a, 'Odobraté: ' + t); this.$nextTick(() => { const b = this.$el.querySelectorAll('.sp-x')[Math.min(i, a.length - 1)] || this.$el.querySelector('.sp-add'); b && b.focus(); }); },
      key(e, i) { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); this.move(i, i + (e.key === 'ArrowUp' ? -1 : 1), true); } },
      /* ťahanie: cieľ = riadok pod ukazovateľom (nad zoznamom prvý, pod ním posledný), pustenie presunie */
      down(e, i) { if (this.lock || e.button) return; e.preventDefault(); this.drag = i; this.over = i; const mv = (ev) => { const li = [...this.$el.querySelectorAll('.sp-i')]; let k = li.length - 1; for (let n = 0; n < li.length; n++) { const r = li[n].getBoundingClientRect(); if (ev.clientY < r.bottom) { k = n; break; } } this.over = k; }; const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); const a = this.drag, b = this.over; this.drag = -1; this.over = -1; if (a >= 0 && b >= 0) this.move(a, b); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); },
      addSel() { if (!this.add) return; this.set(this.modelValue.concat(this.add), 'Pridané: ' + this.lab(this.add).t); this.add = ''; },
      addTxt() { const t = this.txt.trim(); if (!t) return; this.set(this.modelValue.concat('t:' + t), 'Pridaný text'); this.txt = ''; }
    },
    template: `<div class="sp" :class="{lock,bad:err}">
      <ol class="sp-l" v-if="rows.length"><li v-for="r in rows" :key="r.i+r.p" class="sp-i" :class="{ph:r.ph,miss:r.miss,drag:drag===r.i,over:over===r.i&&drag>=0&&drag!==r.i}" :data-p="r.p">
        <button type="button" class="sp-g" v-if="!lock" :aria-label="'Presunúť: '+r.t+', '+(r.i+1)+'. z '+rows.length+'. Šípka hore alebo dole zmení poradie.'" title="Ťahaním alebo šípkami hore/dole zmeníte poradie" @pointerdown="down($event,r.i)" @keydown="key($event,r.i)"><ic n="grip" :s="16"></ic></button>
        <span class="sp-n" aria-hidden="true">{{ r.i+1 }}</span><span class="sp-t"><b>{{ r.t }}</b><small v-if="r.sub">{{ r.sub }}</small></span>
        <template v-if="!lock"><button type="button" class="icon-btn sp-u" :disabled="!r.i" :aria-label="'Posunúť vyššie: '+r.t" title="Posunúť vyššie" @click="move(r.i,r.i-1)"><ic n="chu" :s="16"></ic></button><button type="button" class="icon-btn sp-d" :disabled="r.i===rows.length-1" :aria-label="'Posunúť nižšie: '+r.t" title="Posunúť nižšie" @click="move(r.i,r.i+1)"><ic n="chd" :s="16"></ic></button><button type="button" class="icon-btn sp-x" :aria-label="'Odobrať: '+r.t" title="Odobrať" @click="rm(r.i)"><ic n="x" :s="16"></ic></button></template></li></ol>
      <p class="sm muted sp-e" v-else>Zatiaľ žiadna časť. Pridajte prvú nižšie.</p>
      <p class="err" v-if="err" role="alert"><ic n="alert" :s="14"></ic>{{ err }}</p>
      <div class="sp-a" v-if="!lock"><select class="inp sel sp-add" :id="pre+'-add'" v-model="add" aria-label="Pridať časť hlásenia" @change="addSel"><option value="">Pridať časť…</option><optgroup v-for="g in opts" :key="g[0]" :label="g[0]"><option v-for="o in g[1]" :key="o[0]" :value="o[0]">{{ o[1] }}</option></optgroup></select>
        <div class="sp-tx" v-if="text"><input class="inp" :id="pre+'-txt'" v-model="txt" maxlength="300" placeholder="Vlastný text hlasom" aria-label="Vlastný text, ktorý sa prečíta hlasom" @keydown.enter.prevent="addTxt"><button type="button" class="btn btn-white" @click="addTxt"><ic n="plus" :s="16"></ic>Pridať text</button></div></div>
      <span class="sr" role="status" aria-live="polite">{{ live }}</span></div>`
  };

  /* ---------- infohlásenia: povely ---------- */
  const HWO = [['a6', 'Ako APEX 6 – prečíta tabuľu'], ['a1', 'Ako APEX 1 – orientácia'], ['a2', 'Ako APEX 2 – doplňujúca informácia'], ['own', 'Vlastné hlásenie'], ['off', 'Nereaguje']];
  /* čo zaznie pri povele: a1 a a6 sú dané normou, a2 je upraviteľné, HW tlačidlo opakuje povel alebo má vlastné hlásenie */
  const eff = (x, k) => (k === 'a1' ? (x.kind === 'info' ? ['@beacon', '@place'] : ['@beacon', '@place', '@dir']) : k === 'a6' ? (x.board ? ['@chime', '@dep', '@click'] : []) : k === 'a2' ? x.a2 : k === 'hs' ? (x.hwShort === 'own' ? x.hs : x.hwShort === 'off' ? [] : eff(x, x.hwShort)) : k === 'hl' ? (x.hwLong === 'own' ? x.hl : x.hwLong === 'off' ? [] : eff(x, x.hwLong)) : []);
  const cmds = (x) => [].concat(x.ctl.includes('apex') ? [['a1', 'APEX 1 · Orientácia', true], ['a2', 'APEX 2 · Doplňujúca informácia', false], ['a6', 'APEX 6 · Informačná tabuľa', true]] : [], x.ctl.includes('hw') ? [['hs', 'HW tlačidlo – krátke stlačenie', false], ['hl', 'HW tlačidlo – dlhé stlačenie (viac ako 2 s)', false]] : []).map(([k, l, lock]) => ({ k, l, lock, parts: eff(x, k) }));
  const plOf = (x) => D.PBY[vis(x.places)[0]] || null;
  const devN = (ids) => ids.reduce((n, id) => n + ((D.PBY[id] && D.PBY[id].plat) || 1), 0); /* zariadenie na každom nástupišti miesta */
  A.sndInfoSum = (x) => A.n(vis(x.places).length, 'miesto') + ' · ' + A.n(devN(vis(x.places)), 'zariadenie');

  const TABS = [['', 'Zvuky', 'zvuky'], ['hlasenia', 'Hlásenia', 'zvuky-hlasenia'], ['doplnkove', 'Doplnkové hlásenia', 'zvuky-doplnkove'], ['info', 'Infohlásenia', 'zvuky-info']];
  const today = () => A.fmtD(Date.now());
  const tg0 = (tg) => (tg ? { all: tg.all, groups: tg.groups.slice(), lines: tg.lines.slice(), vehs: tg.vehs.slice() } : { all: true, groups: [], lines: [], vehs: [] });

  VIEWS['v-sounds'] = {
    props: ['arg'],
    data() { return { q: '', vf: 'all', tf: '', page: 1, per: 12, load: false, f: null, use: null, pick: false, cx: { line: '5', stop: 'Námestie SNP' } }; },
    computed: {
      can, canTog, TABS: () => TABS, K: () => K, HWO: () => HWO,
      tab() { return TABS.some((t) => t[0] === this.arg) ? this.arg : ''; },
      counts() { S.v; return { '': S.snd.sounds.length, hlasenia: S.snd.ann.length, doplnkove: S.snd.extra.reduce((n, g) => n + g.items.length, 0), info: S.snd.info.filter((x) => !A.scoped() || vis(x.places).length).length }; },
      intro() { return { '': 'Knižnica zvukov pre vozidlá a zastávky. Zvuk je nahrávka z Galérie, nový nahraný súbor alebo text, ktorý prečíta hlas. Zo zvukov sa skladajú hlásenia.', hlasenia: 'Hlásenie zaznie vo vozidle pri udalosti, napríklad pri príchode na zastávku. Skladá sa zo zvukov; linka, zastávka, nasledujúca zastávka a cieľ sa dosadia samy.', doplnkove: 'Doplnkové hlásenia spúšťa vodič na palubnom počítači alebo dispečing. Sú v skupinách s vlastnou platnosťou.', info: 'Hlasové informácie pre nevidiacich na zastávkach a v info bodoch. Spúšťajú sa povelom z vysielačky (APEX 1, 2 a 6) alebo tlačidlom na zariadení.' }[this.tab]; },
      /* zoznamy s odvodeným stavom */
      all() { S.v; S.tick; const t = this.tab; if (t === '') return S.snd.sounds.map((x) => ({ x, s: A.sndState(x) })); if (t === 'hlasenia') return S.snd.ann.map((x) => ({ x, s: A.sndState(x) })); if (t === 'info') return S.snd.info.filter((x) => !A.scoped() || vis(x.places).length).map((x) => ({ x, s: A.sndState(x) })); return [].concat(...S.snd.extra.map((g) => g.items.map((x) => ({ x, g, s: A.sndState(x, g) })))); },
      vfc() { const a = this.all.filter((r) => !this.tf || r.x.type === this.tf); return { all: a.length, active: a.filter((r) => r.s === 'active').length, inactive: a.filter((r) => r.s !== 'active').length }; },
      rows() { let a = this.all.filter((r) => vfOk(this.vf, r.s)); if (this.tab === '' && this.tf) a = a.filter((r) => r.x.type === this.tf); const nq = D.norm(this.q).trim(); if (nq) a = a.filter((r) => D.norm([r.x.name, r.x.ev, r.x.no, r.x.text, r.x.link, r.g && r.g.name].filter((v) => v != null).join(' ')).includes(nq)); if (this.tab === '') a = a.slice().sort((p, q) => p.x.no - q.x.no); return a; },
      pg() { return this.rows.slice((this.page - 1) * this.per, this.page * this.per); },
      filtered() { return !!(this.q.trim() || this.vf !== 'all' || this.tf); },
      groups() { return S.snd.extra.map((g, gi) => ({ g, gi, s: A.sndState(g), rows: this.rows.filter((r) => r.g === g), n: g.items.length })).filter((o) => !this.filtered || o.rows.length); },
      cxi() { return A.sndCx(this.cx.line, this.cx.stop); },
      route() { return (K.LINES.find((l) => l[0] === this.cx.line) || K.LINES[1])[2]; },
      /* voľby pre zoznam častí */
      annOpts() { S.v; return [['Dosadí sa samo', Object.entries(K.PH)], ['Zvuky z knižnice', S.snd.sounds.filter((z) => (z.type === 'other' || z.type === 'btn') && A.sndState(z) !== 'ended').map((z) => [z.id, z.no + ' · ' + z.name])]]; },
      infoOpts() { S.v; return [['Dosadí sa samo', Object.entries(K.PHI)], ['Zvuky z knižnice', S.snd.sounds.filter((z) => A.sndState(z) !== 'ended').map((z) => ['s:' + z.id, z.no + ' · ' + z.name])], ['Doplnkové hlásenia', [].concat(...S.snd.extra.map((g) => g.items.map((x) => ['x:' + x.id, x.name])))]]; },
      /* chyby formulára (ukážu sa po prvom pokuse o uloženie) */
      fe() { const f = this.f; if (!f || !f.touched) return {}; return this.errs(f); },
      fTitle() { const f = this.f; return f ? { snd: ['Nový zvuk', 'Upraviť zvuk'], ann: ['Nové hlásenie', 'Upraviť hlásenie'], grp: ['Nová skupina', 'Upraviť skupinu'], ext: ['Nové doplnkové hlásenie', 'Upraviť doplnkové hlásenie'], info: ['Nové infohlásenie', 'Upraviť infohlásenie'] }[f.kind][f.id ? 1 : 0] : ''; },
      fLock() { const f = this.f; return f && f.kind === 'ann' ? K.LOCK[f.ev] || null : null; },
      fSay() { const f = this.f; if (!f) return ''; return f.kind === 'ann' ? A.sndText(f.seq, this.cxi) : f.kind === 'snd' || f.kind === 'ext' ? (f.src === 'tts' ? f.text : f.up ? f.text || '♪ ' + f.up.name : srcSay(f)) : ''; },
      usedEv() { const f = this.f; return new Set(S.snd.ann.filter((a) => a.id !== (f && f.id) && A.sndState(a) === 'active').map((a) => a.ev)); },
      useRows() { return this.use ? A.sndUse(this.use.id) : []; }
    },
    watch: {
      arg() { this.q = ''; this.vf = 'all'; this.tf = ''; this.page = 1; this.f = null; this.use = null; this.flash(); },
      vf() { this.page = 1; this.flash(); }, tf() { this.page = 1; }, q() { this.page = 1; },
      'cx.line'() { if (!this.route.includes(this.cx.stop)) this.cx.stop = this.route[0]; },
      /* č. 15, 17: pri novom zvuku sa číslo prepočíta podľa typu; názov a text sledujú výber zastávky / linky, kým ich používateľ neprepíše (oprava kolegovej chyby: text ostával z prvej voľby) */
      'f.type'(t, o) { const f = this.f; if (!f || f.kind !== 'snd' || o === undefined) return; if (!f.id) f.no = String(nextNo(t)); f.link = ''; },
      'f.link'(v, o) { const f = this.f; if (!f || f.kind !== 'snd' || o === undefined) return; const nm = (x) => (!x ? '' : f.type === 'line' ? 'Linka ' + x : x); if (!f.name.trim() || f.name === nm(o)) f.name = nm(v); if (f.src === 'tts' && (!f.text.trim() || f.text === o)) f.text = v; },
      /* č. 30: udalosti pre nevidiacich majú poradie aj kanál dané normou */
      'f.ev'(v) { const f = this.f, l = f && f.kind === 'ann' && K.LOCK[v]; if (l) { f.ch = l[1].slice(); f.seq = l[2].slice(); } }
    },
    methods: {
      go(t) { A.go(t[2]); },
      flash() { this.load = true; setTimeout(() => { this.load = false; }, 260); },
      reset() { this.q = ''; this.vf = 'all'; this.tf = ''; },
      st(s) { return ST[s]; }, validTxt, chTxt, tgTxt, typeOf, srcTxt: A.sndSrcTxt, sum: A.sndInfoSum,
      /* jediná brána zápisových akcií (rozh. 86) */
      w(fn) { if (!can()) { A.toast('Na úpravu zvukov a hlásení nemáte oprávnenie.', { kind: 'err' }); return; } fn(); },
      useN(z) { return A.sndUse(z.id).length; },
      part(p) { return A.sndPart(p, this.cxi); },
      annSay(a) { return A.sndText(a.seq, this.cxi); },
      apex(a) { return K.LOCK[a.ev] ? 'APEX ' + K.LOCK[a.ev][0] : ''; },
      cmds, infoSay(x, c) { return A.sndText(c.parts, null, plOf(x)); },
      ipart(p) { const f = this.f; return A.sndPart(p, null, f ? plOf(f) : null); },

      /* --- prehrávanie --- */
      playSnd(z) { A.sndPlay(z.id); },
      playAnn(a) { const t = this.annSay(a); if (!t) return A.toast('Hlásenie nemá čo prehrať – chýbajú mu zvuky pre túto linku alebo zastávku.', { kind: 'err' }); A.sndSay(t, { ch: a.ch, what: 'Hlásenie · ' + a.ev + ' · linka ' + this.cxi.line + ' · ' + this.cxi.stop }); },
      playExt(x) { const t = srcSay(x); if (!t) return A.toast('Súbor hlásenia „' + x.name + '“ v Galérii chýba.', { kind: 'err' }); A.sndSay(t, { ch: x.ch, what: 'Doplnkové hlásenie · ' + x.name }); },
      playCmd(x, c) { const t = this.infoSay(x, c); if (t) A.sndSay(t, { ch: ['out'], what: c.l + ' · ' + (plOf(x) ? plOf(x).name : x.name) }); },
      playForm() { const f = this.f, t = this.fSay; if (!t || !String(t).trim()) return A.toast(f.kind === 'ann' ? 'Hlásenie zatiaľ nemá čo prehrať. Pridajte zvuk.' : 'Najprv napíšte text alebo vyberte súbor.', { kind: 'info' }); A.sndSay(t, { ch: f.ch, what: 'Ukážka · ' + (f.name || f.ev || 'zvuk') }); },

      /* --- formuláre --- */
      openSnd(z, dup) { this.w(() => { const b = z || { type: 'other', src: 'tts', file: '', text: '', link: '', name: '', from: Date.now(), to: 0, on: true }; this.f = { kind: 'snd', id: z && !dup ? z.id : null, name: dup ? z.name + ' (kópia)' : b.name, type: b.type, no: String(z && !dup ? z.no : nextNo(b.type)), link: dup ? '' : b.link, src: b.src, file: b.file, text: b.text, up: null, upErr: '', from: fmtD(b.from) || today(), to: fmtD(b.to), on: b.on !== false, touched: false }; }); },
      openAnn(a) { this.w(() => { const ev = a ? a.ev : K.EVT.find((e) => !K.LOCK[e] && !S.snd.ann.some((x) => x.ev === e && A.sndState(x) === 'active')) || K.EVT[0]; this.f = { kind: 'ann', id: a ? a.id : null, ev, ch: a ? a.ch.slice() : ['in'], seq: a ? a.seq.slice() : ['s1'], tg: tg0(a && a.tg), from: a ? fmtD(a.from) : today(), to: a ? fmtD(a.to) : '', on: a ? a.on !== false : true, touched: false }; }); },
      openGrp(g) { this.w(() => { this.f = { kind: 'grp', id: g ? g.id : null, name: g ? g.name : '', from: g ? fmtD(g.from) : today(), to: g ? fmtD(g.to) : '', touched: false }; }); },
      openExt(x, g) { this.w(() => { const b = x || { name: '', src: 'tts', file: '', text: '', ch: ['in'], from: Date.now(), to: 0, on: true }; this.f = { kind: 'ext', id: x ? x.id : null, name: b.name, grp: (g || S.snd.extra[0] || {}).id || '', ch: b.ch.slice(), tg: tg0(b.tg), src: b.src, file: b.file, text: b.text, up: null, upErr: '', from: fmtD(b.from), to: fmtD(b.to), on: b.on !== false, touched: false }; }); },
      openInfo(x) { this.w(() => { const b = x || { name: '', kind: 'stop', ctl: ['apex'], board: true, a2: [], hs: [], hl: [], hwShort: 'a6', hwLong: 'a1', places: [], from: Date.now(), to: 0, on: true }; this.f = { kind: 'info', id: x ? x.id : null, name: b.name, kind2: b.kind, ctl: b.ctl.slice(), board: b.board, a2: b.a2.slice(), hs: b.hs.slice(), hl: b.hl.slice(), hwShort: b.hwShort, hwLong: b.hwLong, places: b.places.slice(), from: fmtD(b.from), to: fmtD(b.to), on: b.on !== false, touched: false }; }); },
      errs(f) {
        const v = f.from !== undefined ? valid(f) : { e: {} }, e = Object.assign({}, v.e), name = (f.name || '').trim();
        if (f.kind !== 'ann' && !name) e.name = f.kind === 'grp' ? 'Zadajte názov skupiny.' : 'Zadajte názov.';
        if (f.kind === 'snd') {
          const n = +f.no; if (!/^\d+$/.test(f.no.trim()) || n < 1 || n > 99999) e.no = 'Zadajte číslo od 1 do 99 999.'; else if (S.snd.sounds.some((z) => z.id !== f.id && z.no === n)) e.no = 'Zvuk s týmto číslom už existuje. Voľné je ' + nextNo(f.type) + '.';
          if ((f.type === 'stop' || f.type === 'line') && !f.link) e.link = f.type === 'stop' ? 'Vyberte zastávku.' : 'Vyberte linku.'; else if (f.link && S.snd.sounds.some((z) => z.id !== f.id && z.type === f.type && z.link === f.link && A.sndState(z) === 'active')) e.link = (f.type === 'stop' ? 'Pre túto zastávku' : 'Pre túto linku') + ' už aktívny zvuk existuje – upravte existujúci.';
          Object.assign(e, srcErr(f));
        } else if (f.kind === 'ann') {
          if (this.usedEv.has(f.ev) && f.on) e.ev = 'Pre túto udalosť už aktívne hlásenie existuje – upravte existujúce.'; if (!f.ch.length) e.ch = 'Vyberte aspoň jeden kanál.'; if (!f.seq.length) e.seq = 'Pridajte aspoň jeden zvuk.'; if (tgErr(f)) e.tg = tgErr(f);
        } else if (f.kind === 'ext') {
          if (!S.snd.extra.some((g) => g.id === f.grp)) e.grp = 'Vyberte skupinu.'; if (!f.ch.length) e.ch = 'Vyberte aspoň jeden kanál.'; if (tgErr(f)) e.tg = tgErr(f); Object.assign(e, srcErr(f));
        } else if (f.kind === 'info') {
          if (!f.ctl.length) e.ctl = 'Vyberte ovládanie: APEX, HW tlačidlo alebo oboje.';
          if (f.ctl.includes('hw')) { const x = Object.assign({}, f, { kind: f.kind2 }); if (!eff(x, 'hs').length) e.hs = f.hwShort === 'own' ? 'Vlastné hlásenie je prázdne. Pridajte aspoň jednu časť.' : 'Krátke stlačenie musí niečo prehrať.'; if (f.hwLong === 'own' && !f.hl.length) e.hl = 'Vlastné hlásenie je prázdne. Pridajte aspoň jednu časť.'; }
          if (!f.places.length) e.places = 'Vyberte aspoň jedno miesto.';
        }
        return e;
      },
      save() {
        this.w(() => {
          const f = this.f; f.touched = true; const e = this.errs(f); if (Object.keys(e).length) { this.$nextTick(() => { A.focusErr('.drawer'); if (!document.activeElement || !document.activeElement.closest('.drawer .field, .drawer .fs')) { const b = document.querySelector('.drawer .fs.bad input, .drawer .sp.bad .sp-add, .drawer .snd-pl.bad button'); b && b.focus(); } }); return; }
          if (!A.save()) return A.fail({ snd: 'Zvuk', ann: 'Hlásenie', grp: 'Skupinu', ext: 'Doplnkové hlásenie', info: 'Infohlásenie' }[f.kind], () => this.save());
          const v = f.from !== undefined ? valid(f) : {}, name = (f.name || '').trim(), un = []; /* un = kroky Späť */
          const undo = () => { un.reverse().forEach((u) => u()); S.v++; };
          /* úprava mení ten istý objekt (ostatné moduly držia odkaz), nový dostane id; msg = [pridané, uložené] */
          const put = (arr, rec, msg) => { const old = arr.find((x) => x.id === f.id); if (old) { const bak = Object.assign({}, old); Object.assign(old, rec); un.push(() => { Object.keys(old).forEach((k) => delete old[k]); Object.assign(old, bak); }); A.toast(msg[1], { undo }); } else { const x = Object.assign({ id: 'n' + A.uid() }, rec); arr.push(x); un.push(() => { const i = arr.indexOf(x); if (i >= 0) arr.splice(i, 1); }); A.toast(msg[0], { undo }); } };
          const src = () => { let file = f.src === 'tts' ? '' : f.file; if (f.src === 'file' && f.up) { file = upload(f); un.push(() => { const i = S.media.items.findIndex((m) => m.id === file); if (i >= 0) S.media.items.splice(i, 1); }); } return { src: f.src, file, text: f.text.trim() }; };
          if (f.kind === 'snd') put(S.snd.sounds, Object.assign({ no: +f.no, name, type: f.type, link: f.link, from: v.from, to: v.to, on: f.on }, src()), ['Zvuk č. ' + +f.no + ' je pridaný.' + (f.src === 'file' && f.up ? ' Súbor je aj v Galérii.' : ''), 'Zvuk č. ' + +f.no + ' je uložený.']);
          else if (f.kind === 'ann') put(S.snd.ann, { ev: f.ev, ch: f.ch.slice(), seq: f.seq.slice(), tg: tg0(f.tg), from: v.from, to: v.to, on: f.on }, ['Hlásenie je pridané.', 'Hlásenie je uložené.']);
          else if (f.kind === 'grp') { const g = S.snd.extra.find((x) => x.id === f.id); put(S.snd.extra, { name, from: v.from, to: v.to, items: g ? g.items : [] }, ['Skupina „' + name + '“ je pridaná.', 'Skupina „' + name + '“ je uložená.']); }
          else if (f.kind === 'ext') { const rec = Object.assign({ name, ch: f.ch.slice(), tg: tg0(f.tg), from: v.from, to: v.to, on: f.on }, src()); const to = S.snd.extra.find((g) => g.id === f.grp), was = S.snd.extra.find((g) => g.items.some((x) => x.id === f.id)); if (was && was !== to) { const x = was.items.find((q) => q.id === f.id), i = was.items.indexOf(x); was.items.splice(i, 1); to.items.push(x); un.push(() => { to.items.splice(to.items.indexOf(x), 1); was.items.splice(i, 0, x); }); } put(to.items, rec, ['Doplnkové hlásenie je pridané.', 'Doplnkové hlásenie je uložené.']); }
          else put(S.snd.info, { name, kind: f.kind2, ctl: f.ctl.slice(), board: f.board, a2: f.a2.slice(), hs: f.hs.slice(), hl: f.hl.slice(), hwShort: f.hwShort, hwLong: f.hwLong, places: f.places.slice() /* celý výber, nikdy sa neoreže podľa roly ani typu miesta */, from: v.from, to: v.to, on: f.on }, ['Infohlásenie je pridané.', 'Infohlásenie je uložené.']);
          this.f = null; S.v++;
        });
      },
      /* zmazanie s potvrdením (rozh. 9) a Späť: vráti ten istý objekt na to isté miesto */
      del(arr, x, title, done, text) { this.w(() => { const run = () => { if (!A.save()) return A.fail('Zmazanie', run); const i = arr.indexOf(x); if (i < 0) return; arr.splice(i, 1); S.v++; A.toast(done, { undo: () => { arr.splice(Math.min(i, arr.length), 0, x); S.v++; }, label: 'Späť' }); }; S.cfm = { title, text: text || 'Zmazanie môžete hneď vrátiť tlačidlom Späť v oznámení.', ok: 'Zmazať', cancel: 'Ponechať', run }; }); },
      delSnd(z) { const n = this.useN(z); this.del(S.snd.sounds, z, 'Zmazať zvuk č. ' + z.no + ' „' + z.name + '“?', 'Zvuk č. ' + z.no + ' „' + z.name + '“ je zmazaný.', n ? 'Zvuk sa používa na ' + n + (n === 1 ? ' mieste' : ' miestach') + ' (hlásenia, infohlásenia, dotykové plochy). Po zmazaní sa v nich neprehrá. Zmazanie môžete hneď vrátiť tlačidlom Späť.' : ''); },
      delAnn(a) { this.del(S.snd.ann, a, 'Zmazať hlásenie „' + a.ev + '“?', 'Hlásenie „' + a.ev + '“ je zmazané.'); },
      delExt(x, g) { this.del(g.items, x, 'Zmazať doplnkové hlásenie „' + x.name + '“?', 'Doplnkové hlásenie „' + x.name + '“ je zmazané.'); },
      delGrp(g) { this.del(S.snd.extra, g, 'Zmazať skupinu „' + g.name + '“?', 'Skupina „' + g.name + '“ je zmazaná.', g.items.length ? 'Spolu so skupinou sa zmaže aj ' + g.items.length + (g.items.length === 1 ? ' hlásenie' : g.items.length < 5 ? ' hlásenia' : ' hlásení') + ' v nej. Zmazanie môžete hneď vrátiť tlačidlom Späť.' : ''); },
      delInfo(x) { this.del(S.snd.info, x, 'Zmazať infohlásenie „' + x.name + '“?', 'Infohlásenie „' + x.name + '“ je zmazané.'); },
      tog(x, what) { if (!canTog()) { A.toast('Zapínať a vypínať hlásenia smie dispečer, editor, moderátor a administrátor.', { kind: 'err' }); return; } (() => { if (!A.save()) return A.fail(what, () => this.tog(x, what)); x.on = x.on === false; S.v++; A.toast(what + ' je ' + (x.on ? 'zapnuté.' : 'vypnuté.'), { undo: () => { x.on = !x.on; S.v++; } }); })(); },
      /* poradie doplnkových hlásení v skupine a skupín */
      mv(arr, i, d, e) { this.w(() => { const j = i + d; if (j < 0 || j >= arr.length) return; const x = arr.splice(i, 1)[0]; arr.splice(j, 0, x); S.v++; const cls = e && [...e.currentTarget.classList].find((c) => /^mv-/.test(c)), id = x.id; this.$nextTick(() => { const b = cls && document.querySelector('[data-id="' + id + '"] .' + cls); if (b && !b.disabled) b.focus(); else { const o = document.querySelector('[data-id="' + id + '"] .' + (cls === 'mv-u' ? 'mv-d' : 'mv-u')); o && o.focus(); } }); }); },
      ctl(k) { const f = this.f, i = f.ctl.indexOf(k); if (i >= 0) f.ctl.splice(i, 1); else f.ctl.push(k); if (f.ctl.length === 1 && f.ctl[0] === 'hw') { f.hwShort = 'own'; f.hwLong = f.hwLong === 'off' ? 'off' : 'own'; } }
    },
    template: `
<div class="page wide snd">
  <empty-state v-if="!A.can('view')" icon="lock" title="Nemáte oprávnenie" text="Zvuky a hlásenia môže zobraziť a upravovať len rola s oprávnením na zvuky. Požiadajte administrátora."></empty-state>
  <template v-else>
  <div class="tabs2" role="tablist" aria-label="Časti modulu Zvuky" @keydown="A.tabKeys($event)"><button v-for="t in TABS" :key="t[0]" role="tab" aria-controls="tp-main" :tabindex="tab===t[0]?0:-1" :aria-label="S.listErr?t[1]:t[1]+', '+counts[t[0]]" :aria-selected="tab===t[0]" :class="{on:tab===t[0]}" @click="go(t)">{{ t[1] }}<small v-if="!S.listErr">{{ counts[t[0]] }}</small></button></div>
  <div class="tp" role="tabpanel" id="tp-main" tabindex="-1">
  <p class="muted snd-intro">{{ intro }}</p>
  <div class="snd-now" v-if="S.sndNow" role="status"><ic n="speaker" :s="18"></ic><div class="grow"><b>{{ S.sndNow.what }}</b><span class="snd-now-t">{{ S.sndNow.text }}</span><small>Kanál: {{ chTxt(S.sndNow.ch) }} · hlasitosť {{ S.sndNow.vol }} %<template v-if="S.sndNow.night"> (nočný útlm)</template></small></div><button type="button" class="btn btn-sm btn-white" @click="A.sndStop()"><ic n="stop" :s="16"></ic>Zastaviť</button></div>
  <div class="toolbar snd-bar">
    <div class="search-in"><ic n="search" :s="16"></ic><input class="inp" type="search" v-model="q" :placeholder="tab===''?'Hľadať názov, číslo alebo text':'Hľadať'" :aria-label="tab===''?'Hľadať zvuk podľa názvu, čísla alebo textu':'Hľadať v zozname'"></div>
    <div class="chips" role="radiogroup" aria-label="Zobraziť podľa stavu"><button v-for="i in [['all','Všetky',vfc.all],['active','Aktívne',vfc.active],['inactive','Neaktívne',vfc.inactive]]" :key="i[0]" type="button" class="chip" role="radio" :aria-checked="String(vf===i[0])" :class="{on:vf===i[0]}" :data-vf="i[0]" @click="vf=i[0]">{{ i[1] }}<small v-if="!S.listErr">{{ i[2] }}</small></button></div>
    <label class="fsel" v-if="tab===''"><span>Typ zvuku</span><select class="inp sel sm" v-model="tf" aria-label="Typ zvuku" id="snd-tf"><option value="">Všetky typy</option><option v-for="t in K.TYPES" :key="t[0]" :value="t[0]">{{ t[1] }}</option></select></label>
    <div class="grow"></div>
    <span class="ro-tag" id="snd-ro" v-if="!can" role="status"><ic n="lock" :s="16"></ic>Len na čítanie{{ canTog ? ' – hlásenia môžete zapínať a vypínať' : ' – zvuky a hlásenia upravuje editor, moderátor alebo administrátor' }}</span>
    <button class="btn btn-white btn-lg" v-if="tab==='doplnkove'&&can" id="snd-addg" @click="openGrp()"><ic n="plus" :s="18"></ic>Nová skupina</button>
    <button class="btn btn-green btn-lg" id="snd-add" v-if="can" @click="tab===''?openSnd():tab==='hlasenia'?openAnn():tab==='doplnkove'?openExt():openInfo()"><ic n="plus" :s="18"></ic>{{ {'':'Nový zvuk',hlasenia:'Nové hlásenie',doplnkove:'Nové hlásenie',info:'Nové infohlásenie'}[tab] }}</button>
  </div>
  <div class="snd-cx" v-if="tab==='hlasenia'&&!S.listErr"><span class="fl">Ukážka pre</span><label class="fsel"><span>Linka</span><select class="inp sel sm" id="snd-cx-l" v-model="cx.line" aria-label="Linka pre ukážku"><option v-for="l in K.LINES" :key="l[0]" :value="l[0]">{{ l[0] }} – smer {{ l[1] }}</option></select></label><label class="fsel"><span>Zastávka</span><select class="inp sel sm" id="snd-cx-s" v-model="cx.stop" aria-label="Zastávka pre ukážku"><option v-for="s in route" :key="s">{{ s }}</option></select></label><span class="sm muted" role="status">smer {{ cxi.dest }} · nasledujúca: {{ cxi.next }}</span></div>

  <error-state v-if="S.listErr" title="Zvuky sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Zvuky ani hlásenia sa nezmenili.</error-state>
  <loading-state v-else-if="load||S.listBusy" :n="6" kind="row"></loading-state>
  <empty-state v-else-if="!rows.length&&filtered&&tab!=='doplnkove'" icon="speaker" title="Nič sa nenašlo" :q="q.trim()" text="Tomuto filtru nezodpovedá žiadna položka." @reset="reset"></empty-state>
  <empty-state v-else-if="!all.length&&tab!=='doplnkove'" icon="speaker" :title="{'':'Žiadne zvuky',hlasenia:'Žiadne hlásenia',info:'Žiadne infohlásenia'}[tab]" text="Zatiaľ tu nič nie je." :action="{'':'Nový zvuk',hlasenia:'Nové hlásenie',info:'Nové infohlásenie'}[tab]" @action="tab===''?openSnd():tab==='hlasenia'?openAnn():openInfo()"></empty-state>

  <!-- knižnica zvukov -->
  <template v-else-if="tab===''">
    <div class="table-wrap"><table class="wt sndtab"><colgroup><col style="width:52px"><col style="width:9%"><col style="width:25%"><col><col style="width:22%"><col style="width:168px"></colgroup>
      <thead><tr><th><span class="sr">Prehrať</span></th><th>Číslo</th><th>Názov</th><th>Zdroj</th><th>Stav a platnosť</th><th><span class="sr">Akcie</span></th></tr></thead><tbody>
      <tr v-for="r in pg" :key="r.x.id" :data-id="r.x.id" :class="{rsel:f&&f.id===r.x.id}">
        <td><button class="icon-btn snd-play" :aria-label="'Prehrať zvuk '+r.x.name" title="Prehrať" @click="playSnd(r.x)"><ic n="play" :s="18"></ic></button></td>
        <td class="snd-no">{{ r.x.no }}</td>
        <td><button class="linkbtn snd-nm" :disabled="!can" @click="openSnd(r.x)">{{ r.x.name }}</button><span class="m-s">{{ typeOf(r.x.type)[1] }}<template v-if="r.x.link"> · {{ r.x.type==='line'?'linka ':'zastávka ' }}{{ r.x.link }}</template></span></td>
        <td><span class="snd-src-t" :title="srcTxt(r.x)">{{ srcTxt(r.x) }}</span></td>
        <td><st :k="st(r.s)[0]" :text="st(r.s)[1]"></st><span class="m-d nw">{{ validTxt(r.x) }}</span></td>
        <td><div class="ra"><button class="btn btn-sm btn-ghost snd-use" :aria-label="'Kde sa používa zvuk '+r.x.name+': '+useN(r.x)" title="Kde sa používa" @click="use=r.x"><ic n="link" :s="16"></ic>{{ useN(r.x) }}</button><button v-if="can" class="icon-btn snd-edit" :aria-label="'Upraviť zvuk '+r.x.name" title="Upraviť" @click="openSnd(r.x)"><ic n="edit" :s="18"></ic></button><button v-if="can" class="icon-btn snd-dup" :aria-label="'Duplikovať zvuk '+r.x.name" title="Duplikovať" @click="openSnd(r.x,true)"><ic n="copy" :s="18"></ic></button><button v-if="can" class="icon-btn snd-del" :aria-label="'Zmazať zvuk '+r.x.name" title="Zmazať" @click="delSnd(r.x)"><ic n="trash" :s="18"></ic></button></div></td>
      </tr></tbody></table></div>
    <pager :total="rows.length" v-model:page="page" :per="per"></pager>
    <p class="sm muted snd-foot">Návrh číslovania: Ostatné od 1, Zastávkové od 11, Linkové od 101, Tlačidlo STOP od 201. Nový zvuk dostane prvé voľné číslo.</p>
  </template>

  <!-- hlásenia -->
  <ul class="snd-cards" v-else-if="tab==='hlasenia'" aria-label="Hlásenia pri udalostiach">
    <li v-for="r in rows" :key="r.x.id" class="card snd-card" :data-id="r.x.id">
      <button class="icon-btn snd-play" :aria-label="'Prehrať ukážku hlásenia '+r.x.ev" title="Prehrať ukážku" @click="playAnn(r.x)"><ic n="play" :s="18"></ic></button>
      <div class="snd-cb"><div class="row g8 wrap"><button class="linkbtn snd-nm" :disabled="!can" @click="openAnn(r.x)">{{ r.x.ev }}</button><span class="snd-bdg tl" v-if="apex(r.x)" title="Dá sa prehrať povelom z vysielačky pre nevidiacich">{{ apex(r.x) }}</span><st :k="st(r.s)[0]" :text="st(r.s)[1]"></st></div>
        <ol class="snd-seq" :aria-label="'Poradie zvukov: '+r.x.ev"><li v-for="(p,i) in r.x.seq" :key="i" :class="{ph:part(p).ph,miss:part(p).miss}" :title="part(p).sub||null">{{ part(p).t }}<small v-if="part(p).miss&&part(p).sub"> – {{ part(p).sub }}</small></li></ol>
        <p class="snd-say"><span class="fl">Zaznie</span> <q v-if="annSay(r.x)">{{ annSay(r.x) }}</q><span class="muted" v-else>nič – chýbajú zvuky</span></p>
        <p class="sm muted">{{ chTxt(r.x.ch) }} · {{ tgTxt(r.x.tg) }} · <span class="nw">{{ validTxt(r.x) }}</span></p></div>
      <div class="snd-ca"><label class="switch"><input type="checkbox" role="switch" :disabled="!canTog" :checked="r.x.on!==false" :aria-label="'Hlásenie '+r.x.ev+' zapnuté'" @click.prevent="tog(r.x,'Hlásenie')"><i></i><span><b>{{ r.x.on!==false?'Zapnuté':'Vypnuté' }}</b></span></label><div class="ra"><button v-if="can" class="icon-btn snd-edit" :aria-label="'Upraviť hlásenie '+r.x.ev" title="Upraviť" @click="openAnn(r.x)"><ic n="edit" :s="18"></ic></button><button v-if="can" class="icon-btn snd-del" :aria-label="'Zmazať hlásenie '+r.x.ev" title="Zmazať" @click="delAnn(r.x)"><ic n="trash" :s="18"></ic></button></div></div>
    </li></ul>

  <!-- doplnkové hlásenia v skupinách -->
  <template v-else-if="tab==='doplnkove'">
    <empty-state v-if="!S.snd.extra.length" icon="list" title="Žiadne skupiny" text="Doplnkové hlásenia sú v skupinách. Vytvorte prvú skupinu." action="Nová skupina" @action="openGrp()"></empty-state>
    <empty-state v-else-if="filtered&&!rows.length" icon="speaker" title="Nič sa nenašlo" :q="q.trim()" text="Tomuto filtru nezodpovedá žiadne doplnkové hlásenie." @reset="reset"></empty-state>
    <section v-for="o in groups" v-else :key="o.g.id" class="snd-grp" :data-id="o.g.id" :aria-label="'Skupina '+o.g.name">
      <header class="snd-gh"><h2 class="h3">{{ o.g.name }}</h2><st :k="st(o.s)[0]" :text="st(o.s)[1]"></st><span class="sm muted nw">{{ validTxt(o.g) }}</span><div class="grow"></div>
        <div class="ra"><button v-if="can" class="icon-btn mv-u" :disabled="!o.gi" :aria-label="'Posunúť skupinu '+o.g.name+' vyššie'" title="Posunúť skupinu vyššie" @click="mv(S.snd.extra,o.gi,-1,$event)"><ic n="chu" :s="18"></ic></button><button v-if="can" class="icon-btn mv-d" :disabled="o.gi===S.snd.extra.length-1" :aria-label="'Posunúť skupinu '+o.g.name+' nižšie'" title="Posunúť skupinu nižšie" @click="mv(S.snd.extra,o.gi,1,$event)"><ic n="chd" :s="18"></ic></button><button v-if="can" class="btn btn-sm btn-ghost snd-gadd" @click="openExt(null,o.g)"><ic n="plus" :s="16"></ic>Hlásenie</button><button v-if="can" class="btn btn-sm btn-ghost snd-gedit" @click="openGrp(o.g)"><ic n="edit" :s="16"></ic>Upraviť skupinu</button><button v-if="can" class="icon-btn snd-gdel" :aria-label="'Zmazať skupinu '+o.g.name" title="Zmazať skupinu" @click="delGrp(o.g)"><ic n="trash" :s="18"></ic></button></div></header>
      <p class="sm muted snd-ge" v-if="!o.n">V skupine zatiaľ nie je žiadne hlásenie.</p>
      <div class="table-wrap" v-else-if="o.rows.length"><table class="wt sndtab" :aria-label="'Doplnkové hlásenia: '+o.g.name"><colgroup><col style="width:52px"><col style="width:30%"><col><col style="width:22%"><col style="width:168px"></colgroup>
        <thead><tr><th><span class="sr">Prehrať</span></th><th>Názov</th><th>Zdroj a kde zaznie</th><th>Stav a platnosť</th><th><span class="sr">Akcie</span></th></tr></thead><tbody>
        <tr v-for="r in o.rows" :key="r.x.id" :data-id="r.x.id">
          <td><button class="icon-btn snd-play" :aria-label="'Prehrať doplnkové hlásenie '+r.x.name" title="Prehrať" @click="playExt(r.x)"><ic n="play" :s="18"></ic></button></td>
          <td><button class="linkbtn snd-nm" :disabled="!can" @click="openExt(r.x,o.g)">{{ r.x.name }}</button></td>
          <td><span class="snd-src-t" :title="srcTxt(r.x)">{{ srcTxt(r.x) }}</span><span class="m-s">{{ chTxt(r.x.ch) }} · {{ tgTxt(r.x.tg) }}</span></td>
          <td><st :k="st(r.s)[0]" :text="st(r.s)[1]"></st><span class="m-d nw">{{ validTxt(r.x) }}</span></td>
          <td><div class="ra"><button v-if="can" class="icon-btn mv-u" :disabled="!o.g.items.indexOf(r.x)||filtered" :aria-label="'Posunúť vyššie: '+r.x.name" title="Posunúť vyššie" @click="mv(o.g.items,o.g.items.indexOf(r.x),-1,$event)"><ic n="chu" :s="18"></ic></button><button v-if="can" class="icon-btn mv-d" :disabled="o.g.items.indexOf(r.x)===o.g.items.length-1||filtered" :aria-label="'Posunúť nižšie: '+r.x.name" title="Posunúť nižšie" @click="mv(o.g.items,o.g.items.indexOf(r.x),1,$event)"><ic n="chd" :s="18"></ic></button><button v-if="can" class="icon-btn snd-edit" :aria-label="'Upraviť doplnkové hlásenie '+r.x.name" title="Upraviť" @click="openExt(r.x,o.g)"><ic n="edit" :s="18"></ic></button><button v-if="can" class="icon-btn snd-del" :aria-label="'Zmazať doplnkové hlásenie '+r.x.name" title="Zmazať" @click="delExt(r.x,o.g)"><ic n="trash" :s="18"></ic></button></div></td>
        </tr></tbody></table></div>
    </section>
  </template>

  <!-- infohlásenia APEX / HW -->
  <ul class="snd-cards" v-else aria-label="Infohlásenia">
    <li v-for="r in rows" :key="r.x.id" class="card snd-card snd-info" :data-id="r.x.id">
      <div class="snd-cb"><div class="row g8 wrap"><span class="snd-bdg">{{ r.x.kind==='info'?'Info bod':'Zastávka' }}</span><button class="linkbtn snd-nm" :disabled="!can" @click="openInfo(r.x)">{{ r.x.name }}</button><st :k="st(r.s)[0]" :text="st(r.s)[1]"></st></div>
        <p class="sm muted">Ovládanie: {{ r.x.ctl.map((c)=>c==='apex'?'APEX (vysielačka)':'HW tlačidlo').join(' + ') }} · <span class="nw">{{ validTxt(r.x) }}</span></p>
        <ul class="snd-cmds"><li v-for="c in cmds(r.x)" :key="c.k"><button class="icon-btn snd-play" v-if="c.parts.length" :aria-label="'Prehrať: '+c.l" title="Prehrať" @click="playCmd(r.x,c)"><ic n="play" :s="16"></ic></button><span class="snd-nop" v-else aria-hidden="true">–</span><b>{{ c.l }}</b><ic n="lock" :s="14" v-if="c.lock" title="Dané normou"></ic><span class="snd-cmd-t">{{ c.parts.length ? infoSay(r.x,c) : 'nereaguje' }}</span></li></ul>
        <p class="snd-pls"><ic n="pin" :s="16"></ic><b class="snd-sum">{{ sum(r.x) }}</b></p>
        <p class="sm q4-apl" v-if="r.x.ctl.includes('apex')&&r.x.places.length"><button type="button" class="linkbtn" :title="'Snímka na displeji môže na povely APEX reagovať vlastným textom – nastavíte ho v editore snímky (APEX). Otvorí miesto '+(D.PBY[r.x.places[0]]||{}).name+' – čo na ňom beží.'" @click="A.go('miesta-'+r.x.places[0])">Povely na snímkach miesta ›</button></p></div>
      <div class="snd-ca"><label class="switch"><input type="checkbox" role="switch" :disabled="!canTog" :checked="r.x.on!==false" :aria-label="'Infohlásenie '+r.x.name+' zapnuté'" @click.prevent="tog(r.x,'Infohlásenie')"><i></i><span><b>{{ r.x.on!==false?'Zapnuté':'Vypnuté' }}</b></span></label><div class="ra"><button v-if="can" class="icon-btn snd-edit" :aria-label="'Upraviť infohlásenie '+r.x.name" title="Upraviť" @click="openInfo(r.x)"><ic n="edit" :s="18"></ic></button><button v-if="can" class="icon-btn snd-del" :aria-label="'Zmazať infohlásenie '+r.x.name" title="Zmazať" @click="delInfo(r.x)"><ic n="trash" :s="18"></ic></button></div></div>
    </li></ul>
  </div>

  <!-- formuláre v bočnom paneli -->
  <drawer v-if="f" :title="fTitle" :wide="f.kind==='info'||f.kind==='ann'" @close="f=null">
    <form class="form snd-form" @submit.prevent="save" novalidate>
    <template v-if="f.kind==='snd'">
      <field label="Názov" id="sf-name" req :err="fe.name"><input id="sf-name" class="inp req" v-model="f.name" maxlength="80" data-autofocus></field>
      <div class="snd-2"><field label="Typ zvuku" id="sf-type"><select id="sf-type" class="inp sel" v-model="f.type"><option v-for="t in K.TYPES" :key="t[0]" :value="t[0]">{{ t[1] }}</option></select></field>
        <field label="Číslo" id="sf-no" req :err="fe.no"><input id="sf-no" class="inp req" inputmode="numeric" maxlength="5" :value="f.no" @input="f.no=$event.target.value.replace(/\\D/g,'');$event.target.value=f.no"></field></div>
      <field v-if="f.type==='stop'" label="Zastávka" id="sf-link" req :err="fe.link"><select id="sf-link" class="inp sel req" v-model="f.link"><option value="">Vyberte zastávku</option><option v-for="s in K.STOPS" :key="s">{{ s }}</option></select></field>
      <field v-else-if="f.type==='line'" label="Linka" id="sf-link" req :err="fe.link"><select id="sf-link" class="inp sel req" v-model="f.link"><option value="">Vyberte linku</option><option v-for="l in K.LINES" :key="l[0]" :value="l[0]">Linka {{ l[0] }} – smer {{ l[1] }}</option></select></field>
      <p class="sm muted" v-else>Bez priradenia k zastávke alebo linke – zvuk použijete v hláseniach.</p>
      <snd-src :f="f" :err="fe" pre="sf" @play="playForm"></snd-src>
    </template>
    <template v-else-if="f.kind==='ann'">
      <field label="Kedy zaznie (udalosť)" id="af-ev" req :err="fe.ev"><select id="af-ev" class="inp sel req" v-model="f.ev" data-autofocus><option v-for="e in K.EVT" :key="e" :value="e">{{ e }}{{ usedEv.has(e)?' (už existuje)':'' }}</option></select></field>
      <p class="note" v-if="fLock"><ic n="lock" :s="18"></ic><span>Hlásenie pre nevidiacich (APEX {{ fLock[0] }}) má poradie zvukov aj kanál dané normou. Zmeniť môžete vozidlá a platnosť.</span></p>
      <snd-where :f="f" :err="fe" pre="af" :lock="!!fLock"></snd-where>
      <fieldset class="fs"><legend>Poradie zvukov v hlásení<span class="req" aria-hidden="true"> *</span></legend>
        <snd-parts v-model="f.seq" :lab="part" :opts="annOpts" :lock="!!fLock" pre="af" :err="fe.seq"></snd-parts>
        <p class="snd-say" id="af-say" role="status"><span class="fl">Zaznie (linka {{ cxi.line }}, {{ cxi.stop }})</span> <q v-if="fSay">{{ fSay }}</q><span class="muted" v-else>nič</span></p>
        <button type="button" class="btn btn-white snd-try" @click="playForm"><ic n="play" :s="16"></ic>Vypočuť</button></fieldset>
    </template>
    <template v-else-if="f.kind==='grp'">
      <field label="Názov skupiny" id="gf-name" req :err="fe.name"><input id="gf-name" class="inp req" v-model="f.name" maxlength="60" data-autofocus></field>
    </template>
    <template v-else-if="f.kind==='ext'">
      <field label="Názov" id="xf-name" req :err="fe.name"><input id="xf-name" class="inp req" v-model="f.name" maxlength="80" data-autofocus></field>
      <field label="Skupina" id="xf-grp" req :err="fe.grp"><select id="xf-grp" class="inp sel req" v-model="f.grp"><option v-for="g in S.snd.extra" :key="g.id" :value="g.id">{{ g.name }}</option></select></field>
      <snd-where :f="f" :err="fe" pre="xf"></snd-where>
      <snd-src :f="f" :err="fe" pre="xf" @play="playForm"></snd-src>
    </template>
    <template v-else>
      <field label="Názov" id="if-name" req :err="fe.name"><input id="if-name" class="inp req" v-model="f.name" maxlength="80" data-autofocus></field>
      <fieldset class="fs"><legend>Kde je zariadenie</legend><div class="snd-radios" role="radiogroup" aria-label="Kde je zariadenie"><label class="check"><input type="radio" name="if-kind" value="stop" v-model="f.kind2"><i class="rad"></i>Zastávka</label><label class="check"><input type="radio" name="if-kind" value="info" v-model="f.kind2"><i class="rad"></i>Info bod</label></div></fieldset>
      <fieldset class="fs" :class="{bad:fe.ctl}"><legend>Ovládanie (môžete vybrať oboje)<span class="req" aria-hidden="true"> *</span></legend><div class="snd-radios"><label class="check"><input type="checkbox" id="if-apex" :checked="f.ctl.includes('apex')" @change="ctl('apex')"><i></i><span>APEX <small class="muted">povely z vysielačky pre nevidiacich</small></span></label><label class="check"><input type="checkbox" id="if-hw" :checked="f.ctl.includes('hw')" @change="ctl('hw')"><i></i><span>HW tlačidlo <small class="muted">na zariadení</small></span></label></div><p class="err" v-if="fe.ctl" role="alert"><ic n="alert" :s="14"></ic>{{ fe.ctl }}</p></fieldset>
      <template v-if="f.ctl.includes('apex')"><h3 class="fs-t">Povely APEX</h3>
        <p class="snd-fix"><ic n="lock" :s="16"></ic><span><b>APEX 1 · Orientácia</b> – orientačný tón, názov miesta{{ f.kind2==='info'?'':' a smer alebo nástupište' }}. Dané normou.</span></p>
        <fieldset class="fs"><legend>APEX 2 · Doplňujúca informácia</legend><snd-parts v-model="f.a2" :lab="ipart" :opts="infoOpts" text pre="if-a2"></snd-parts></fieldset>
        <label class="check"><input type="checkbox" id="if-board" v-model="f.board"><i></i><span>Zariadenie má informačnú tabuľu <small class="muted">inak APEX 6 nereaguje</small></span></label>
        <p class="snd-fix"><ic n="lock" :s="16"></ic><span><b>APEX 6 · Informačná tabuľa</b> – {{ f.board ? 'úvodný trilok, odchody z tabule a cvak na konci. Dané normou.' : 'nereaguje, zariadenie nemá tabuľu.' }}</span></p>
        <p class="sm muted">APEX 3 a 4 platia len vo vozidle – nastavíte ich v záložke Hlásenia (Info pre nevidiaceho, Nástup nevidiaceho).</p></template>
      <template v-if="f.ctl.includes('hw')"><h3 class="fs-t">HW tlačidlo na zariadení</h3>
        <field label="Krátke stlačenie" id="if-hs" :err="f.hwShort==='own'?'':fe.hs"><select id="if-hs" class="inp sel" v-model="f.hwShort"><option v-for="o in HWO" :key="o[0]" :value="o[0]" :disabled="!f.ctl.includes('apex')&&o[0]!=='own'&&o[0]!=='off'">{{ o[1] }}</option></select></field>
        <fieldset class="fs" v-if="f.hwShort==='own'"><legend>Vlastné hlásenie – krátke stlačenie</legend><snd-parts v-model="f.hs" :lab="ipart" :opts="infoOpts" text pre="if-hs" :err="fe.hs"></snd-parts></fieldset>
        <field label="Dlhé stlačenie (viac ako 2 s)" id="if-hl"><select id="if-hl" class="inp sel" v-model="f.hwLong"><option v-for="o in HWO" :key="o[0]" :value="o[0]" :disabled="!f.ctl.includes('apex')&&o[0]!=='own'&&o[0]!=='off'">{{ o[1] }}</option></select></field>
        <fieldset class="fs" v-if="f.hwLong==='own'"><legend>Vlastné hlásenie – dlhé stlačenie</legend><snd-parts v-model="f.hl" :lab="ipart" :opts="infoOpts" text pre="if-hl" :err="fe.hl"></snd-parts></fieldset></template>
      <fieldset class="fs snd-pl" :class="{bad:fe.places}"><legend>Miesta<span class="req" aria-hidden="true"> *</span></legend>
        <p class="snd-plsum" role="status"><ic n="pin" :s="16"></ic><b id="if-sum">{{ sum(f) }}</b></p>
        <button type="button" class="btn btn-white btn-pick" id="if-pick" @click="pick=true"><ic n="pin" :s="18"></ic>{{ f.places.length ? 'Zmeniť výber miest' : 'Vybrať miesta' }}</button>
        <p class="err" v-if="fe.places" role="alert"><ic n="alert" :s="14"></ic>{{ fe.places }}</p></fieldset>
    </template>
    <div class="snd-2" v-if="f.from!==undefined"><field label="Platí od" :id="f.kind+'-from'" req :err="fe.from"><dt-pick :id="f.kind+'-from'" date-only v-model="f.from"></dt-pick></field><field label="Platí do" :id="f.kind+'-to'" opt :err="fe.to" hint="Prázdne = bez konca."><dt-pick :id="f.kind+'-to'" date-only v-model="f.to"></dt-pick></field></div>
    <label class="switch snd-on" v-if="f.on!==undefined"><input type="checkbox" role="switch" v-model="f.on" id="f-on"><i></i><span><b>{{ f.on?'Zapnuté':'Vypnuté' }}</b><small>Vypnutá položka sa neprehráva, ostáva v zozname.</small></span></label>
    <div class="row g8 wrap snd-fb"><button class="btn btn-green btn-lg" type="submit" id="snd-save">{{ f.id ? 'Uložiť zmeny' : 'Pridať' }}</button><button class="btn btn-white btn-lg" type="button" @click="f=null">Zrušiť</button></div>
    </form>
  </drawer>
  <drawer v-if="f&&pick" title="Vybrať miesta" sub="Hľadanie, filtre, skupiny a mapa" wide @close="pick=false"><place-picker v-model="f.places"></place-picker><template #foot><span class="why">Vybrané: {{ sum(f) }}</span><div class="grow"></div><button class="btn btn-green" id="if-pick-ok" @click="pick=false">Hotovo</button></template></drawer>

  <!-- kde sa zvuk používa -->
  <drawer v-if="use" title="Kde sa používa" :sub="'Zvuk č. '+use.no+' · '+use.name" @close="use=null">
    <empty-state v-if="!useRows.length" compact icon="link" title="Zvuk sa nikde nepoužíva" text="Nie je v žiadnom hlásení, infohlásení ani na dotykovej ploche."></empty-state>
    <ul class="snd-usel" v-else><li v-for="(u,i) in useRows" :key="i"><span class="snd-bdg">{{ u.k }}</span><a v-if="u.go" class="linkbtn" :href="A.href(u.go)" @click="A.nav($event,()=>{use=null;A.go(u.go)})">{{ u.t }}</a><span v-else>{{ u.t }}</span></li></ul>
  </drawer>
  </template>
</div>`
  };
})();

