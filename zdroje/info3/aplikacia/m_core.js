/* Info3 – mobilná aplikácia Info Designer (vychádza z prototypov M1/Info2).
   Celá logika a dáta sú z desktopu B v53 (window.D, S, A, PV, ICONS, COMPS – bloky 0–20 vložené bez zmeny).
   Tu je len mobilné rozhranie: navigácia so zásobníkom obrazoviek po záložkách, panely zdola, dialógy a spoločné prvky. */
(function () {
  const { reactive, nextTick } = Vue;
  Object.assign(ICONS, {
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    swap: '<path d="M7 4L3 8l4 4"/><path d="M3 8h14"/><path d="M17 20l4-4-4-4"/><path d="M21 16H7"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    dots: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    tv: '<rect x="2" y="4" width="20" height="13" rx="1"/><path d="M8 21h8M12 17v4"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    ext: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    wifioff: '<path d="M2 8.5a15 15 0 0 1 6.5-3.7M12.8 4.6A15 15 0 0 1 22 8.5"/><path d="M5 12a10 10 0 0 1 4-2.4M15.5 10a10 10 0 0 1 3.5 2"/><path d="M8.5 15.5a5 5 0 0 1 7 0"/><path d="M12 19h.01"/><path d="M3 3l18 18"/>'
  });

  /* ---------- obrazovky: komponent, nadpis, podnadpis ---------- */
  const SCR = {};
  const reg = (n, c, t, sub) => { SCR[n] = { c, t: typeof t === 'function' ? t : () => t, sub: sub || null }; };
  const TABS = [['home', 'Domov', 'home'], ['obsah', 'Obsah', 'layers'], ['miesta', 'Miesta', 'pin'], ['spravy', 'Správy', 'msg'], ['viac', 'Viac', 'dots']];
  const ROOT = { home: 'home', obsah: 'obsah', miesta: 'miesta', spravy: 'spravy', viac: 'viac' };
  let uid = 0; const ent = (n, p) => ({ k: 'e' + (++uid), n, p: p || {}, sy: 0 });

  const M = reactive({
    tab: 'home', st: Object.fromEntries(TABS.map(([t]) => [t, [ent(ROOT[t])]])),
    sheet: null, cfm: null, search: false, ai: [], apv: [], pend: null, off: false, notif: { apv: true, msg: true, deliv: true }
  });
  window.M = M; window.MSCR = SCR; M.reg = reg; M.TABS = TABS;
  M.I4 = !!window.WZ_I4; /* Info4: Info3 vedľa pôvodnej mobilnej aplikácie, prepínač vo Viac › Nastavenia › Režim aplikácie */
  M.switchApp = (v) => { if (v !== 'info3' && window.WZ_SWITCH) window.WZ_SWITCH(v); };
  M.APP = window.WZ_APP || 'Info3'; M.VERS = window.WZ_VER || 'I3'; M.BUILD = window.WZ_BUILD || '';
  /* Režim aplikácie: 'simple' = Jednoduchý (rozsah pôvodnej mobilnej aplikácie), 'full' = Úplný (všetko ako desktop). Oprávnenia vždy určuje rola, režim len skrýva. */
  const lsg = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  M.mode = lsg('wz_m2_mode') === 'full' ? 'full' : 'simple'; M.modeChosen = !!lsg('wz_m2_mode');
  M.full = () => M.mode === 'full';
  /* Vzhľad: 'light' Svetlý, 'dark' Tmavý, 'auto' Podľa telefónu (prefers-color-scheme); voľba sa pamätá v prehliadači */
  M.theme = ['light', 'dark', 'auto'].includes(lsg((window.WZ_THEME_KEY || 'wz_info3_theme'))) ? lsg((window.WZ_THEME_KEY || 'wz_info3_theme')) : 'auto';
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null; M.sysDark = !!(mq && mq.matches);
  if (mq) { const f = (e) => { M.sysDark = e.matches; }; mq.addEventListener ? mq.addEventListener('change', f) : mq.addListener && mq.addListener(f); }
  M.themeRes = () => (M.theme === 'auto' ? (M.sysDark ? 'dark' : 'light') : M.theme);
  M.setTheme = (t) => { M.theme = t; try { localStorage.setItem((window.WZ_THEME_KEY || 'wz_info3_theme'), t); } catch (e) { } };
  M.tabs = () => (M.full() ? TABS : TABS.filter((t) => t[0] !== 'spravy').map((t) => (t[0] === 'obsah' ? ['obsah', M.isP() ? 'Môj obsah' : 'Playlisty', 'layers'] : t)));
  const main = () => document.getElementById('main');
  const saveY = () => { const t = M.cur(); const m = main(); if (t && m) t.sy = m.scrollTop; };
  const restoreY = () => nextTick(() => { const m = main(); const t = M.cur(); if (m) m.scrollTop = t ? t.sy || 0 : 0; });
  M.cur = () => { const s = M.st[M.tab]; return s[s.length - 1]; };
  let hist = true;
  M.go = (n, p) => { saveY(); M.st[M.tab].push(ent(n, p)); M.sheet = null; restoreY(); if (hist) try { history.pushState({ m: uid }, ''); } catch (e) { hist = false; } };
  M.replace = (n, p) => { const s = M.st[M.tab]; s.splice(s.length - 1, 1, ent(n, p)); restoreY(); };
  const pop = () => { const s = M.st[M.tab]; if (s.length > 1) { s.pop(); restoreY(); return true; } return false; };
  M.back = () => { if (M.st[M.tab].length < 2) return; if (hist) { try { history.back(); return; } catch (e) { hist = false; } } pop(); };
  window.addEventListener('popstate', () => { if (M.cfm) { M.cfm = null; return; } if (M.sheet) { M.sheet = null; return; } if (M.search) { M.search = false; return; } pop(); });
  M.tabGo = (t) => { M.sheet = null; M.cfm = null; M.search = false; if (t === 'viac' && M.tab !== 'viac') { saveY(); M.st.viac.splice(1); M.st.viac[0].sy = 0; M.tab = 'viac'; restoreY(); return; } if (t === M.tab) { const s = M.st[t]; if (s.length > 1) s.splice(1); restoreY(); nextTick(() => { const m = main(); if (m) m.scrollTop = 0; }); return; } saveY(); M.tab = t; restoreY(); };
  M.open = (t, n, p) => { if (t === 'spravy' && !M.full()) { M.cfm = null; M.search = false; if (M.tab === 'spravy') M.tab = 'home'; M.go(n || 'spravy', p); return; } if (t === 'viac' && M.tab !== 'viac') M.st.viac.splice(1); saveY(); M.sheet = null; M.search = false; M.tab = t; const s = M.st[t]; if (n && n !== ROOT[t]) { s.splice(1); s.push(ent(n, p)); if (hist) try { history.pushState({ m: uid }, ''); } catch (e) { hist = false; } } else s.splice(1); restoreY(); };
  M.reset = () => { TABS.forEach(([t]) => { M.st[t] = [ent(ROOT[t])]; }); M.tab = 'home'; M.sheet = null; M.cfm = null; M.search = false; };
  M.sh = (c, p, t, s, big) => { M.sheet = { c, p: p || {}, t: t || '', s: s || '', big: !!big }; };
  M.closeSheet = () => { M.sheet = null; };
  M.confirm = (o) => { M.cfm = Object.assign({ kind: 'o', ok: 'Potvrdiť', cancel: 'Späť', val: '' }, o); };
  M.can = (k) => A.can(k);

  /* ---------- pomocné ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const DOW = ['ne', 'po', 'ut', 'st', 'št', 'pi', 'so'];
  const sod = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  M.sod = sod;
  M.day = (t) => { const d0 = sod(Date.now()), d = sod(t), k = Math.round((d - d0) / 864e5); if (k === 0) return 'Dnes'; if (k === 1) return 'Zajtra'; if (k === -1) return 'Včera'; const x = new Date(t); return DOW[x.getDay()] + ' ' + x.getDate() + '. ' + (x.getMonth() + 1) + '.' + (x.getFullYear() !== new Date().getFullYear() ? ' ' + x.getFullYear() : ''); };
  M.when = (t) => (t ? M.day(t) + ' ' + A.hm(t) : '–');
  M.range = (a, b) => (!b ? 'od ' + M.when(a) + ', bez konca' : M.when(a) + ' – ' + (sod(a) === sod(b) ? A.hm(b) : M.when(b)));
  M.place = (id) => D.PBY[id] || null;
  M.pl = (id) => S.playlists[id - 1] || null;
  M.sl = (id) => S.slides[id - 1] || null;
  M.TYL = A.TYPELABEL;
  M.tyIc = (t) => 'pt_' + (t || 'stop');
  M.nowPl = (pid) => { const i = A.info(pid); if (i.pl) return i.pl; return S.playlists.find((p) => p.def && !p.del) || null; }; /* bez bežiaceho priradenia (aj keď playlist čaká na zverejnenie alebo vypršal) beží predvolený playlist – ako v desktope */
  M.stLab = { run: 'Beží', notup: 'Čaká na zverejnenie', expired: 'Expirovaný', planned: 'Naplánované', none: 'Bez priradenia' };
  M.asLab = { active: 'Beží', notup: 'Čaká na zverejnenie', expired: 'Expirované', planned: 'Naplánované' };
  M.asK = { active: 'run', notup: 'notup', expired: 'expired', planned: 'planned' };
  M.PRI = { info: ['Informácia', 'info', 'Bežné oznámenie bez naliehavosti.'], warn: ['Upozornenie', 'alert', 'Dôležitá zmena, ktorú si cestujúci musí všimnúť.'], alert: ['Mimoriadne', 'ban', 'Výpadok alebo ohrozenie.'] };
  M.POS = { top: ['Horný pás', 'hdr'], bottom: ['Dolný pás', 'ftr'], full: ['Celá obrazovka', 'fs'] };
  M.msgSt = (m) => (m.cancelled ? 'cancelled' : m.ended || m.until < Date.now() ? 'ended' : m.from > Date.now() ? 'planned' : 'active');
  M.msgIds = (m) => { const t = A.msgTgt(m); if (!t) return []; if (t.target === 'places' || t.target === 'device') return t.places || []; if (t.target === 'group') { const g = S.groups.find((x) => x.id === t.group); return g ? g.places : []; } if (t.target === 'pl') return A.plAssigns(t.pl).filter((a) => A.asState(a) === 'active').map((a) => a.place); return t.places || []; };
  M.msgMine = (m) => { if (!A.scoped()) return true; if (m.by === S.me.name) return true; return M.msgIds(m).some((id) => A.placeOk(id)); };
  M.msgCanEnd = (m) => A.can('msg') && (!A.scoped() || m.by === S.me.name || M.msgIds(m).every((id) => A.placeAct(id)));
  M.sizes = () => Object.keys(D.SIZES).concat(['LED 192×64', 'LED 288×48']).filter((s) => D.SIZES[s]);
  M.isLed = (size) => !!(D.SIZES[size] && D.SIZES[size].led);
  M.dim = (size, orient) => A.dimOf(size, orient);
  M.fit = (size, orient, w, h) => { const d = M.dim(size, orient); const r = d.w / d.h; return r > w / h ? { w, h: Math.round(w / r) } : { w: Math.round(h * r), h }; };
  M.pn = (n, f) => A.num(n) + ' ' + (n === 1 ? f[0] : n >= 2 && n <= 4 ? f[1] : f[2]);
  M.first = () => (S.me.name || '').split(' ')[0];
  M.isP = () => A.isPartner();
  M.readFile = (f, max) => new Promise((res) => { if (!f) return res(''); if (!/^image\//.test(f.type)) return res(''); const rd = new FileReader(); rd.onload = () => { const img = new Image(); img.onload = () => { const k = Math.min(1, (max || 1280) / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); try { res(c.toDataURL('image/jpeg', 0.82)); } catch (e) { res(rd.result); } }; img.onerror = () => res(rd.result); img.src = rd.result; }; rd.onerror = () => res(''); rd.readAsDataURL(f); });
  M.addMedia = async (f, folder) => { const t = /^image\//.test(f.type) ? 'img' : /^video\//.test(f.type) ? 'vid' : /^audio\//.test(f.type) ? 'aud' : null; if (!t) { A.toast('Tento typ súboru sa nedá nahrať. Nahrajte obrázok, video alebo zvuk.', { kind: 'err' }); return null; }
    const thumb = t === 'img' ? await M.readFile(f, 1280) : ''; const mb = Math.max(0.01, f.size / 1048576); const TL = { img: 'Obrázok', vid: 'Video', aud: 'Zvuk' };
    const it = { id: 'u' + A.uid(), name: f.name || ('foto-' + Date.now() + '.jpg'), t, f: folder || 'Z telefónu', sc: t === 'aud' ? null : 'Plagat', dur: t === 'img' ? null : '0:15', props: [['Typ', TL[t] + ' ' + ((f.name || '').split('.').pop() || '').toUpperCase()], ['Veľkosť', A.fmtMB(mb)], ['Nahral', A.meShort() + ', dnes']], mb, uses: [], isNew: true, thumb, by: A.meName() };
    if (!S.media.folders.includes(it.f)) S.media.folders.push(it.f); S.media.items.unshift(it); S.v++; return it; };
  M.mediaBg = (m) => (m.thumb ? `url('${m.thumb}')` : m.t === 'aud' ? 'none' : A.mediaBg(m.id));
  M.norm = (s) => D.norm(s || '');
  M.match = (q, ...xs) => { const n = M.norm(q).trim(); if (!n) return true; const h = M.norm(xs.join(' ')); return n.split(/\s+/).every((w) => h.includes(w)); };
  M.uidv = () => A.uid();
  M.plDirty = {}; /* rozpracované úpravy playlistov (plId → koncept) */
  M.setAcc = (id) => { const a = A.accounts().find((x) => x.id === id); if (!a) return; S.me = a; S.wiz = null; S.msgw = null; S.shw = null; A.scopeSync(); M.reset(); M.plDirty = {}; M.ai.splice(0); M.aiForm = null; if (M.aiAtt) M.aiAtt.splice(0); A.toast('Prihlásený účet: ' + a.name + ' (' + A.accLab(a) + ').', { kind: 'info' }); };
  M.bell = () => { if (A.can('share') || A.can('publish')) return (A.can('share') ? S.share.q.length : 0) + (A.can('publish') ? M.apv.filter((x) => x.st === 'wait').length : 0); if (M.isP()) { const gs = S.share.g.filter((g) => g.pid === S.me.partner).map((g) => g.id); return S.share.q.filter((q) => gs.includes(q.g)).length; } if (A.can('plEdit')) return M.apv.filter((x) => x.by === S.me.name && x.st === 'ret').length; return null; };
  M.pubOk = (pid) => A.can('publish') && A.placeAct(pid);
  setInterval(() => { S.tick = Date.now(); }, 15000);
  window.addEventListener('online', () => { M.off = false; }); window.addEventListener('offline', () => { M.off = true; });
  M.guardOff = () => { if (M.off) { A.toast('Ste bez pripojenia. Odoslať sa dá, až keď sa telefón pripojí.', { kind: 'err' }); return true; } return false; };

  /* ---------- spoločné komponenty ---------- */
  const C = {};
  C['m-sl'] = { props: { label: String, cnt: [String, Number], link: String }, emits: ['link'], template: '<h2 class="sl"><span>{{ label }}</span><span class="cnt" v-if="cnt!==undefined&&cnt!==null&&cnt!==\'\'">{{ cnt }}</span><span class="grow"></span><button v-if="link" class="lnk" @click="$emit(\'link\')">{{ link }}</button></h2>' };
  C['m-chips'] = { props: { items: Array, modelValue: null, wrap: Boolean, label: String }, emits: ['update:modelValue'], template: '<div class="chips" :class="{wrap}" role="group" :aria-label="label"><button v-for="c in items" :key="c[0]" type="button" class="chip" :class="{on:modelValue===c[0]}" :aria-pressed="String(modelValue===c[0])" @click="$emit(\'update:modelValue\',c[0])"><ic v-if="c[3]" :n="c[3]" :s="16"></ic>{{ c[1] }}<span class="n" v-if="c[2]!==undefined&&c[2]!==null">{{ A.num(c[2]) }}</span></button></div>' };
  C['m-seg'] = { props: { items: Array, modelValue: null, label: String }, emits: ['update:modelValue'], template: '<div class="seg" role="tablist" :aria-label="label"><button v-for="c in items" :key="c[0]" type="button" role="tab" :aria-selected="String(modelValue===c[0])" :class="{on:modelValue===c[0]}" @click="$emit(\'update:modelValue\',c[0])">{{ c[1] }}</button></div>' };
  C['m-tabs'] = { props: { items: Array, modelValue: null }, emits: ['update:modelValue'], template: '<div class="tabs" role="tablist"><button v-for="c in items" :key="c[0]" type="button" role="tab" :aria-selected="String(modelValue===c[0])" :class="{on:modelValue===c[0]}" @click="$emit(\'update:modelValue\',c[0])">{{ c[1] }}<span v-if="c[2]" class="pill" style="margin-left:6px">{{ c[2] }}</span></button></div>' };
  C['m-srch'] = { props: { modelValue: String, ph: { type: String, default: 'Hľadať' } }, emits: ['update:modelValue'], template: '<div class="srch"><ic n="search" :s="18"></ic><input class="inp" type="search" :value="modelValue" :placeholder="ph" :aria-label="ph" @input="$emit(\'update:modelValue\',$event.target.value)"><button v-if="modelValue" class="ibtn sm clr" aria-label="Vymazať hľadanie" @click="$emit(\'update:modelValue\',\'\')"><ic n="x" :s="18"></ic></button></div>' };
  C['m-sw'] = { props: { modelValue: Boolean, t: String, s: String, dis: Boolean }, emits: ['update:modelValue'], template: '<label class="swrow"><span class="grow"><span class="t" style="display:block">{{ t }}</span><span class="s" v-if="s" style="display:block">{{ s }}</span></span><span class="sw"><input type="checkbox" role="switch" :checked="modelValue" :disabled="dis" @change="$emit(\'update:modelValue\',$event.target.checked)"><i></i></span></label>' };
  C['m-step'] = { props: { modelValue: Number, min: { type: Number, default: 1 }, max: { type: Number, default: 3600 }, step: { type: Number, default: 5 }, suf: { type: String, default: ' s' }, dis: Boolean, label: String }, emits: ['update:modelValue'], template: '<span class="step" role="group" :aria-label="label"><button type="button" :disabled="dis||modelValue<=min" :aria-label="\'Menej: \'+label" @click="$emit(\'update:modelValue\',Math.max(min,modelValue-step))"><ic n="minus" :s="18"></ic></button><b aria-live="polite">{{ modelValue }}{{ suf }}</b><button type="button" :disabled="dis||modelValue>=max" :aria-label="\'Viac: \'+label" @click="$emit(\'update:modelValue\',Math.min(max,modelValue+step))"><ic n="plus" :s="18"></ic></button></span>' };
  C['m-empty'] = { props: { icon: { type: String, default: 'info' }, t: String, s: String }, template: '<div class="empty"><ic :n="icon" :s="40"></ic><p class="h3">{{ t }}</p><p class="sm" v-if="s">{{ s }}</p><div class="mt"><slot></slot></div></div>' };
  /* miniatúra snímky v pomere displeja */
  C['m-thumb'] = { props: { slide: Object, size: String, orient: String, w: { type: Number, default: 54 }, h: { type: Number, default: 96 } },
    computed: { sz() { return this.size || (this.slide && this.slide.size) || '31″'; }, box() { return M.fit(this.sz, this.orient || (this.slide && this.slide.orient), this.w, this.h); } },
    template: '<span class="thb" :style="{width:box.w+\'px\',height:box.h+\'px\'}" aria-hidden="true"><disp v-if="slide" :slide="slide" :size="sz"></disp></span>' };
  C['m-plthumb'] = { props: { pl: Object, w: { type: Number, default: 54 }, h: { type: Number, default: 96 } }, computed: { sl() { return this.pl ? A.plView(this.pl, A.curSlide(this.pl, 0)) : null; } }, template: '<m-thumb :slide="sl" :size="pl&&pl.size" :orient="pl&&pl.orient" :w="w" :h="h"></m-thumb>' };
  /* veľký náhľad s voliteľnou správou navrchu */
  C['m-prev'] = { props: { slide: Object, size: String, orient: String, h: { type: Number, default: 300 }, msg: Object, live: Boolean, edit: Boolean, sel: String }, emits: ['zone'],
    data() { return { W: 340 }; }, mounted() { this.W = Math.max(200, (this.$el.clientWidth || 340) - 0); },
    computed: { sz() { return this.size || (this.slide && this.slide.size) || '31″'; }, box() { return M.fit(this.sz, this.orient || (this.slide && this.slide.orient), this.W, this.h); } },
    template: '<div class="prev" :style="{height:(box.h+16)+\'px\'}"><div class="box" :style="{width:box.w+\'px\',height:box.h+\'px\'}"><disp v-if="slide" :slide="slide" :size="sz" :live="live" :edit="edit" :sel="sel" @zone="$emit(\'zone\',$event)"></disp><div v-else class="thumb-empty"><ic n="layers" :s="26"></ic><span>Bez obsahu</span></div><div v-if="msg&&msg.text" class="msg-ov" :class="[\'p-\'+msg.prio,\'pos-\'+msg.pos]"><ic :n="M.PRI[msg.prio][1]" :s="16"></ic><span>{{ msg.text }}</span></div></div></div>' };
  /* dátum a čas kolieskami (rovnaké na Androide aj iPhone, bez výberu prehliadača) */
  C['m-dt'] = { props: { modelValue: Number, label: String, min: Number, days: { type: Number, default: 90 } }, emits: ['update:modelValue'],
    data() { return { open: false, t: null }; },
    computed: { d0() { return M.sod(Math.min(Date.now(), this.modelValue || Date.now())); }, dl() { const a = []; for (let i = 0; i < this.days; i++) { const t = this.d0 + i * 864e5 + 3600e3 * 3; a.push(M.day(t)); } return a; }, hl() { return Array.from({ length: 24 }, (_, i) => pad(i)); }, ml() { return Array.from({ length: 12 }, (_, i) => pad(i * 5)); },
      ix() { const v = this.modelValue || Date.now(); const d = new Date(v); return [Math.max(0, Math.round((M.sod(v) - this.d0) / 864e5)), d.getHours(), Math.floor(d.getMinutes() / 5)]; } },
    methods: { tog() { this.open = !this.open; if (this.open) nextTick(() => this.sync()); }, sync() { ['c0', 'c1', 'c2'].forEach((r, i) => { const e = this.$refs[r]; if (e) e.scrollTop = this.ix[i] * 44; }); },
      sc(i) { clearTimeout(this.t); this.t = setTimeout(() => { const v = [0, 1, 2].map((k) => { const e = this.$refs['c' + k]; return e ? Math.round(e.scrollTop / 44) : this.ix[k]; }); const dd = new Date(this.d0 + v[0] * 864e5); dd.setHours(0, 0, 0, 0); let ts = dd.getTime() + v[1] * 3600e3 + v[2] * 5 * 60e3; if (this.min && ts < this.min) { ts = this.min; nextTick(() => this.sync()); } if (ts !== this.modelValue) this.$emit('update:modelValue', ts); }, 110); },
      pick(k, i) { const e = this.$refs['c' + k]; if (e) e.scrollTo({ top: i * 44, behavior: 'smooth' }); } },
    template: '<div><button type="button" class="dtb" :aria-expanded="String(open)" @click="tog"><ic n="calendar" :s="20"></ic><span>{{ label }}</span><span class="v">{{ M.when(modelValue) }}</span></button><div class="wheels" v-if="open"><div class="wcol" ref="c0" @scroll="sc(0)" aria-label="Deň"><div v-for="(d,i) in dl" :key="i" :class="{on:i===ix[0]}" @click="pick(0,i)">{{ d }}</div></div><div class="wcol" ref="c1" @scroll="sc(1)" aria-label="Hodina"><div v-for="(h,i) in hl" :key="i" :class="{on:i===ix[1]}" @click="pick(1,i)">{{ h }}</div></div><div class="wcol" ref="c2" @scroll="sc(2)" aria-label="Minúta"><div v-for="(m,i) in ml" :key="i" :class="{on:i===ix[2]}" @click="pick(2,i)">{{ m }}</div></div></div></div>' };
  C['m-opt'] = { props: { on: Boolean, t: String, s: String, multi: Boolean, dis: Boolean }, emits: ['pick'], template: '<button type="button" class="opt" :class="{on,dis}" :role="multi?\'checkbox\':\'radio\'" :aria-checked="String(on)" :aria-disabled="dis?\'true\':null" @click="!dis&&$emit(\'pick\')"><span :class="multi?\'cb\':\'rd\'"><ic v-if="multi&&on" n="check" :s="16"></ic></span><span class="grow"><span class="t" style="display:block">{{ t }}</span><span class="s" v-if="s" style="display:block">{{ s }}</span><slot></slot></span><slot name="r"></slot></button>' };
  C['m-li'] = { props: { t: String, s: String, s2: String, ic: String, icc: String, chev: { type: Boolean, default: true } }, emits: ['click'], template: '<button type="button" class="mli" @click="$emit(\'click\')"><span v-if="ic" class="lic" :class="icc"><ic :n="ic" :s="22"></ic></span><slot name="l"></slot><span class="grow"><span class="t ell2" style="display:block">{{ t }}</span><span class="s" v-if="s" style="display:block">{{ s }}</span><span class="s2" v-if="s2" style="display:block">{{ s2 }}</span><slot></slot></span><slot name="r"></slot><ic v-if="chev" class="chev" n="chr" :s="20"></ic></button>' };

  /* ---------- koreňová aplikácia ---------- */
  const App = {
    computed: {
      top() { S.me; M.mode; const e = M.cur(); const sc = SCR[e.n] || SCR.home; const ok = !M.CAP[e.n] || M.CAP[e.n](e.p); const md = !ok || M.full() || !M.FULLONLY[e.n] || !M.FULLONLY[e.n](e.p); return { k: e.k + (ok ? '' : 'x') + (md ? '' : 'm'), c: !ok ? 's-noperm' : md ? sc.c : 's-modeblock', p: e.p, n: e.n }; },
      title() { M.mode; const e = M.cur(); const sc = SCR[e.n]; try { return sc ? sc.t(e.p) : ''; } catch (x) { return ''; } },
      sub() { const e = M.cur(); const sc = SCR[e.n]; if (M.st[M.tab].length === 1 && M.tab === 'home') return M.APP + ' · ' + A.accLab(); try { return sc && sc.sub ? sc.sub(e.p) : ''; } catch (x) { return ''; } },
      canBack() { return M.st[M.tab].length > 1; },
      bellN() { S.v; return M.bell(); },
      tabBadge() { S.v; return { home: A.redCount(), spravy: 0, viac: (M.bell() || 0) }; }
    },
    methods: { cfmOk() { const c = M.cfm; if (c.input && c.input.req && !String(c.val || '').trim()) { c.err = true; return; } M.cfm = null; c.run && c.run(c.val); }, bell() { M.open('viac', 'apv'); } },
    template: `
<div class="app" :data-theme="M.themeRes()">
  <header class="hd">
    <button v-if="canBack" class="hib" aria-label="Späť" @click="M.back()"><ic n="chl" :s="26"></ic></button>
    <span v-else class="logo" aria-hidden="true">W</span>
    <div class="ttl"><h1 class="t1">{{ title }}</h1><div class="t2" v-if="sub">{{ sub }}</div></div>
    <button class="hib" aria-label="Hľadať" @click="M.search=true"><ic n="search" :s="22"></ic></button>
    <button class="hib ai" :class="{on:M.sheet&&M.sheet.c==='sh-ai'}" aria-label="AI asistent" title="AI asistent" @click="M.openAi()"><ic n="spark" :s="20"></ic><span>AI</span></button>
    <button v-if="bellN!==null" class="hib" :aria-label="'Schvaľovanie'+(bellN?': '+bellN:'')" @click="bell"><ic n="bell" :s="22"></ic><span class="badge" v-if="bellN">{{ bellN }}</span></button>
  </header>
  <div class="off-bar" v-if="M.off" role="alert"><ic n="alert" :s="18"></ic>Ste bez pripojenia. Úpravy ostanú v telefóne, odoslať sa nedajú.</div>
  <main class="main" id="main" tabindex="-1">
    <keep-alive :max="30"><component :is="top.c" :key="top.k" :p="top.p"></component></keep-alive>
  </main>
  <nav class="tabbar" aria-label="Hlavné menu">
    <button v-for="t in M.tabs()" :key="t[0]" type="button" :class="{on:M.tab===t[0]}" :aria-current="M.tab===t[0]?'page':null" @click="M.tabGo(t[0])"><ic :n="t[2]" :s="24"></ic>{{ t[1] }}<span class="badge" v-if="tabBadge[t[0]]">{{ tabBadge[t[0]] }}</span></button>
  </nav>
  <div class="toasts" aria-live="polite"><div class="toast" v-for="t in S.toasts" :key="t.id" :class="'t-'+t.kind" :role="t.kind==='err'?'alert':null"><span>{{ t.msg }}</span><button v-if="t.undo" class="tl" @click="t.undo();A.closeToast(t.id)">{{ t.label }}</button><button class="ibtn" aria-label="Zavrieť oznámenie" @click="A.closeToast(t.id)"><ic n="x" :s="18"></ic></button></div></div>
  <div class="scrim" v-if="M.sheet" @click.self="M.closeSheet()"><div class="sheet" :class="{big:M.sheet.big}" role="dialog" aria-modal="true" :aria-label="M.sheet.t"><div class="sh-h"><h2>{{ M.sheet.t }}<span class="s" v-if="M.sheet.s" style="display:block">{{ M.sheet.s }}</span></h2><button v-if="M.sheet.act&&M.sheet.act.on()" class="btn btn-p btn-sm" style="margin-right:2px" @click="M.sheet.act.fn()"><ic n="plus" :s="16"></ic>{{ M.sheet.act.l }}</button><button class="ibtn" aria-label="Zavrieť" @click="M.closeSheet()"><ic n="x" :s="22"></ic></button></div><component :is="M.sheet.c" :p="M.sheet.p" :key="M.sheet.c+JSON.stringify(Object.keys(M.sheet.p))"></component></div></div>
  <div class="scrim c" v-if="M.cfm" @click.self="M.cfm=null"><div class="dlg" role="alertdialog" aria-modal="true" :aria-label="M.cfm.title"><div class="dh" :class="M.cfm.kind"><ic :n="M.cfm.kind==='t'?'info':'alert'" :s="20"></ic>{{ M.cfm.title }}</div><div class="db"><p v-if="M.cfm.text">{{ M.cfm.text }}</p><label class="fld" v-if="M.cfm.input"><span class="lb" :class="{req:M.cfm.input.req}">{{ M.cfm.input.label }}</span><textarea class="inp" :class="{err:M.cfm.err}" v-model="M.cfm.val" :placeholder="M.cfm.input.ph||''" rows="3"></textarea><span class="err-t" v-if="M.cfm.err">{{ M.cfm.input.err || 'Toto pole je povinné.' }}</span></label></div><div class="df"><button class="btn btn-s" @click="M.cfm=null">{{ M.cfm.cancel }}</button><button class="btn" :class="M.cfm.kind==='r'?'btn-dp':'btn-p'" @click="cfmOk">{{ M.cfm.ok }}</button></div></div></div>
  <m-search v-if="M.search"></m-search>
</div>`
  };
  const tab = (k) => () => A.setTabs().includes(k);
  M.CAP = { pub: () => A.can('publish'), plnew: () => A.can('plCreate'), slnew: () => A.can('slide'), patnew: () => A.can('pattern'), msgform: () => A.can('msg'), partnew: () => M.isP(), snd: () => !M.isP(), groups: () => !M.isP(), group: (p) => !M.isP() && (p.id || A.canGroups()), set: () => true,
    'set-ai': tab('ai'), 'set-src': tab('zdroje'), 'set-zdroje': tab('zdroje'), 'set-cloud': tab('cloud'), 'set-zdielanie': tab('zdielanie'), 'set-opravnenia': () => A.can('perms'), 'set-zariadenia': tab('zariadenia'), 'set-zvuk': tab('zvuk') };
  C['s-noperm'] = { template: '<div class="pg"><m-empty icon="lock" t="Na toto nemáte oprávnenie" :s="\'Vaša rola: \'+A.accLab()+\'. O zmenu požiadajte administrátora.\'"><button class="btn btn-s" @click="M.back()">Späť</button></m-empty></div>' };
  window.MAPP = { App, C };
})();
