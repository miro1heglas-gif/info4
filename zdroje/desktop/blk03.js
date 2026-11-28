
/* Jadro: stav, smerovanie, pomocné funkcie, základné komponenty. */
(function () {
  const { reactive, markRaw } = Vue;
  const pad = (n) => String(n).padStart(2, '0');
  const S = reactive({
    v: 0, r: { name: 'home', arg: '' }, places: markRaw(D.places),
    slides: D.slides, playlists: D.playlists, patterns: D.patterns, assignments: D.assignments, dataSources: D.dataSources, messages: D.messages, groups: D.groups, grants: D.grants, members: D.members, drafts: D.drafts,
    toasts: [], tick: Date.now(), rightOpen: window.innerWidth >= 1100, leftOpen: false, bell: false, org: { mh: true, em: true }, newMenu: false,
    wiz: null, pw: null, sn: null, pl: null, tbl: (() => { try { const v = localStorage.getItem('idTbl'); return v === '1' ? true : v === '0' ? false : null; } catch (e) { return null; } })(), msgw: null, palette: false, ai: false, failNext: false, edRet: null, libSeg: 'playlisty', justSaved: null, leave: null, wide: window.innerWidth >= 1100, w: window.innerWidth,
    edits: {}, lastWizard: null, ctx: { perm: 'matica' }, seeded: {}, aiMsgs: [], cfg: { ai: { on: true, sug: true, check: true, tone: false }, cloud: { sz: 1024, auto: true, iv: 60 } }
  });
  const A = {};
  /* 14c: prototypové lešenie („Test: …“ v palete, Ukážkové stavy v pomoci) je skryté; zapne ho #demo alebo ?demo (pamätá si localStorage), #demo-off ho vypne */
  S.demo = (() => { try { return localStorage.getItem('idDemo') === '1' || /[?&]demo\b/.test(location.search); } catch (e) { return false; } })();
  const PLU = { miesto: ['miesto', 'miesta', 'miest'], 'vybrané miesto': ['vybrané miesto', 'vybrané miesta', 'vybraných miest'], snimka: ['snímka', 'snímky', 'snímok'], 'snímka': ['snímka', 'snímky', 'snímok'], playlist: ['playlist', 'playlisty', 'playlistov'], vzor: ['rozloženie', 'rozloženia', 'rozložení'], zariadenie: ['zariadenie', 'zariadenia', 'zariadení'], den: ['deň', 'dni', 'dní'], hodina: ['hodina', 'hodiny', 'hodín'], sekcia: ['sekcia', 'sekcie', 'sekcií'], riadok: ['riadok', 'riadky', 'riadkov'], rs: [D.RS.n, D.RS.np, D.RS.gp], displej: ['displej', 'displeje', 'displejov'] };
  /* 14e (WIG): čísla cez jedno Intl.NumberFormat('sk-SK') (tisícové medzery: 3 197) */
  const NF = new Intl.NumberFormat('sk-SK'); A.num = (n) => NF.format(n);
  A.n = (n, k) => { const a = PLU[k]; return A.num(n) + ' ' + (n === 1 ? a[0] : n >= 2 && n <= 4 ? a[1] : a[2]); };
  A.fmt = (ts) => { if (!ts) return '–'; const d = new Date(ts); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  A.fmtD = (ts) => { if (!ts) return '–'; const d = new Date(ts); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear(); };
  A.hm = (ts) => { const d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  A.parse = (t) => { const m = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{2})\s*$/.exec(t || ''); if (!m || +m[3] < 2000 || +m[3] > 2099) return null; const d = new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]); if (d.getMonth() !== +m[2] - 1 || +m[4] > 23 || +m[5] > 59) return null; return d.getTime(); };
/* audit 22 (B8-08, WCAG 3.3.3): dôvod neplatného dátumu – neexistujúci deň (31. 2.), rok mimo 2000–2099, inak tvar */
A.dateWhy = (t, fmt) => { const m = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t || ''); const gen = 'Zadajte dátum v tvare ' + fmt + '.'; if (!m) return gen; const y = +m[3]; if (y < 2000 || y > 2099) return 'Zadajte rok od 2000 do 2099.'; const d = new Date(y, +m[2] - 1, +m[1]); return d.getMonth() !== +m[2] - 1 || +m[1] < 1 ? 'Tento dátum neexistuje (' + +m[1] + '. ' + +m[2] + '. ' + y + ').' : gen; };
  A.loc = (n) => A.num(n) + (n === 1 ? ' mieste' : ' miestach');
  /* nezalomiteľná medzera (U+00A0) medzi číslom a jednotkou: „30 s“, „2 min“ sa nezalomí */
  A.dur = (s) => { s = Math.round(s); const m = Math.floor(s / 60), r = s % 60; return (m ? m + '\u00A0min ' : '') + (r || !m ? r + '\u00A0s' : '').trim(); };
  A.rel = (ts) => { const d = ts - Date.now(), a = Math.abs(d); const t = a < 36e5 ? Math.max(1, Math.round(a / 6e4)) + '\u00A0min' : a < 864e5 ? Math.round(a / 36e5) + '\u00A0h' : Math.round(a / 864e5) + '\u00A0d'; return d >= 0 ? 'o ' + t : 'pred ' + t; };
  A.esc = PV.esc;
  const plain = (o) => JSON.parse(JSON.stringify(o));
  A.clone = plain;
  A.uid = (() => { let i = 1000; return () => ++i; })();
  /* popisy ikon lišty editorov: voľba sa pamätá (localStorage, bez neho len v relácii) */
  A.setTbl = (v) => { S.tbl = v; try { localStorage.setItem('idTbl', v ? '1' : '0'); } catch (e) { /* bez ukladania */ } };
  /* posledný fokusovaný prvok mimo dialógov: reťazené dialógy sa po zatvorení vrátia sem (nie na main) */
  /* výstup dialógu (14e): komponenty dialógov sa rušia cez v-if a Vue <Transition> vnútri nich pri zániku komponentu odchod neprehrá (BaseTransition.isUnmounting),
     preto sa pred odstránením prekrytia vloží jeho klon (bez id, inert), ktorý za .12 s vyblednie; pri znížení pohybu sa nevkladá (vypnuté animácie by ho nechali stáť) */
  A.ghost = (box) => {
    const ov = box && box.parentElement, fr = ov && ov.closest('.frame'); if (!fr || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const g = ov.cloneNode(true); g.classList.remove('confirm-ov'); g.classList.add('mdl-ghost'); g.setAttribute('aria-hidden', 'true'); g.setAttribute('inert', '');
    g.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id')); g.querySelectorAll('[data-autofocus],[autofocus]').forEach((n) => { n.removeAttribute('data-autofocus'); n.removeAttribute('autofocus'); });
    /* klon nejde do .frame (cudzí uzol medzi uzlami spravovanými Vue rozbije kotvy vkladania), ale do vlastného hostiteľa v body, ktorý kopíruje obdĺžnik .frame */
    let h = document.getElementById('ghost-host'); if (!h) { h = document.createElement('div'); h.id = 'ghost-host'; document.body.appendChild(h); }
    const r = fr.getBoundingClientRect(); Object.assign(h.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    h.appendChild(g); setTimeout(() => g.remove(), 200);
  };
  /* 14f1: výstup drawera (transform + opacity, ~120 ms): klon panelu v hostiteľovi nad #dhost (cudzí uzol v #dhost by rozbil kotvy teleportu), pri znížení pohybu sa nevkladá */
  A.ghostDr = (el) => {
    const p = el && el.parentElement; if (!p || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const g = el.cloneNode(true); g.setAttribute('aria-hidden', 'true'); g.setAttribute('inert', ''); g.removeAttribute('ref'); g.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id')); g.querySelectorAll('[data-autofocus],[autofocus]').forEach((n) => { n.removeAttribute('data-autofocus'); n.removeAttribute('autofocus'); });
    let h = document.getElementById('ghost-host-dr'); if (!h) { h = document.createElement('div'); h.id = 'ghost-host-dr'; document.body.appendChild(h); }
    const r = p.getBoundingClientRect(); Object.assign(h.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    h.appendChild(g); setTimeout(() => g.remove(), 160);
  };
  /* 14f1 (B F13): orezaný text s ellipsis (.ell, .ell2) bez vlastného title dostane automaticky title s celým textom; značka data-at ho pri zmene textu obnoví alebo zruší */
  A.autoTitles = () => { let n = 0; for (const e of document.querySelectorAll('.appmain .ell, .appmain .ell2, .confirm-box .ell, .confirm-box .ell2, .drawer .ell, .drawer .ell2')) { if (++n > 800) break; const own = e.hasAttribute('data-at'); if (e.title && !own) continue; const cut = e.classList.contains('ell2') ? e.scrollHeight > e.clientHeight + 1 : e.scrollWidth > e.clientWidth + 1; if (cut) { const t = e.textContent.replace(/\s+/g, ' ').trim(); if (t && e.title !== t) { e.title = t; e.setAttribute('data-at', ''); } } else if (own) { e.removeAttribute('title'); e.removeAttribute('data-at'); } } };
  A.lastOut = null; document.addEventListener('focusin', (e) => { const t = e.target; if (t && t.closest && !t.closest('.confirm-ov,.pal,.sn-win')) A.lastOut = t; }, true);

  /* ---- smerovanie: #nazov-arg (iba ASCII a pomlčky) ---- */
  const parseHash = () => { const h = (location.hash || '').replace(/^#/, ''); const i = h.indexOf('-'); let name = (i < 0 ? h : h.slice(0, i)) || 'home'; if (name === 'playlist') name = 'studio'; if (name === 'zobrazit') name = 'nasadit'; let arg = i < 0 ? '' : h.slice(i + 1); if (name === 'demo') { S.demo = arg !== 'off'; try { localStorage.setItem('idDemo', S.demo ? '1' : '0'); } catch (e) { /* len v relácii */ } name = 'home'; arg = ''; } return { name, arg }; };
  /* ochrana neuložených zmien: setGuard vráti token, clearGuard zhasne ochranu len ak je stále moja (unmounted starého editora beží po created() nového) */
  let guardFn = null, guardTok = null, guardSpec = null; A.setGuard = (f, d, spec) => { guardFn = f; A._discard = d; guardSpec = spec || null; return (guardTok = {}); };
  A.clearGuard = (tok) => { if (tok && tok === guardTok) { guardFn = null; A._discard = null; guardSpec = null; guardTok = null; } };
  A.guardSpec = () => guardSpec;
  const askLeave = (to) => { const i = guardSpec && guardSpec.info ? guardSpec.info() : { text: '', ok: false, why: 'Tento editor sa odtiaľto nedá uložiť.' }; S.leave = Object.assign({ to }, i); };
  const cur = () => S.r.name + (S.r.arg ? '-' + S.r.arg : '');
  /* 14c: po zmene routy začína stránka hore (A F04) */
  const toTop = () => { const f = () => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; }; f(); Vue.nextTick(f); setTimeout(f, 60); };
  /* 14g2 (A07): záložky Obsahu majú vlastnú adresu (#obsah = Playlisty, #obsah-snimky, -vzory, -galeria); A.go('obsah') so S.ctx.lib.seg (editory) vedie na zodpovedajúcu záložku */
  A.LIBSEG = ['playlisty', 'snimky', 'vzory', 'galeria']; A.libHash = (seg) => 'obsah' + (seg && seg !== 'playlisty' && A.LIBSEG.includes(seg) ? '-' + seg : '');
  A.go = (to, force) => { to = String(to).replace(/^playlist(-|$)/, 'studio$1').replace(/^zobrazit(-|$)/, 'nasadit$1'); if (to === 'obsah' && S.ctx.lib && S.ctx.lib.seg) { to = A.libHash(S.ctx.lib.seg); delete S.ctx.lib.seg; /* spotrebované: do adresy */ } else if (to === 'obsah-playlisty') to = 'obsah'; if (to === cur() && !force) return; if (!force && guardFn && guardFn()) { askLeave(to); return; } S.newMenu = false; S.leave = null; guardFn = null; guardTok = null; guardSpec = null; try { location.hash = to === 'home' ? '' : to; } catch (e) { } S.r = parseHash(); toTop(); window.dispatchEvent(new Event('idroute')); };
  /* 14f1 (B F3, rozhodnutie 16): navigácia ako odkaz <a :href="A.href(...)" @click="A.nav($event, fn)">; Cmd/Ctrl/Shift-klik a stredné tlačidlo nechajú prehliadaču (nová karta), obyčajný klik beží cez A.go (ochrana neuložených zmien) */
  A.href = (to) => '#' + (to === 'home' ? '' : to);
  A.nav = (e, fn) => { if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); fn(); };
  window.addEventListener('hashchange', () => { const n = parseHash(); const nn = n.name + (n.arg ? '-' + n.arg : ''); if (nn === cur()) return; if (guardFn && guardFn()) { askLeave(nn); try { history.replaceState(null, '', '#' + (cur() === 'home' ? '' : cur())); } catch (e) { } return; } guardFn = null; guardTok = null; guardSpec = null; S.r = n; toTop(); });
  S.r = parseHash();
  /* 14e (B F01): zatvorenie karty alebo obnovenie s neuloženými zmenami (aktívny guard editora alebo rozpracovaný formulár) sa najprv opýta prehliadača */
  A.guardFn = () => !!(guardFn && guardFn());
  A.unsaved = () => { const w = S.wiz, m = S.msgw, h = S.shw; return A.guardFn() || !!(w && !w.done && (w.pl || (w.comp && w.comp.length) || (w.places && w.places.length))) || !!(m && !m.done && ((m.text || '').trim() || (m.places && m.places.length))) || !!(h && !h.done && JSON.stringify(h.g) !== h.base); };
  window.addEventListener('beforeunload', (e) => { if (!A.unsaved()) return; e.preventDefault(); e.returnValue = ''; });

  /* ---- toast ---- */
  /* 14e (B F08): chybový toast je trvalý (do zatvorenia, role=alert), ostatné miznú po 4,5 s (s „Vrátiť“ po 12 s) a pri hoveri alebo fokuse sa časovač pozastaví */
  const TT = new Map();
  const arm = (id) => { const x = TT.get(id); if (!x) return; x.t0 = Date.now(); x.tm = setTimeout(() => A.closeToast(id), x.left); };
  /* 14g2 (B F03): po uložení alebo chybe fokus nezostane na BODY (tlačidlo, ktoré zaniklo): po chybe na „Skúsiť znova“ (pás v päte alebo toast), inak na hlavnú plochu; otvorený dialóg alebo panel fokus riadi sám */
  A.settleFocus = (err) => setTimeout(() => { const a = document.activeElement; if ((a && a !== document.body && a.isConnected) || document.querySelector('.confirm-ov, .overlay, .drawer')) return; const t = (err && (document.querySelector('.est-err button, .toast.t-err .tlink'))) || document.getElementById('main'); if (t && t.focus) t.focus({ preventScroll: true }); }, 140);
  /* 14g2 (B F03): počas ukladania je tlačidlo aria-busy (nie disabled): fokus zostane na ňom, klik sa ignoruje; volá sa po každej zmene DOM (app.js) */
  document.addEventListener('focusin', (e) => { A._lf = e.target; }, true);
  A.busyFix = () => { document.querySelectorAll('button:disabled .spin').forEach((sp) => { const b = sp.closest('button'); if (b) { b.disabled = false; b.setAttribute('aria-busy', 'true'); b.setAttribute('aria-disabled', 'true'); b.setAttribute('data-busy', ''); if (document.activeElement === document.body && A._lf === b) b.focus({ preventScroll: true }); /* prehliadač pri disabled fokus zahodí */ } }); document.querySelectorAll('button[data-busy]').forEach((b) => { if (!b.querySelector('.spin')) { b.removeAttribute('aria-busy'); b.removeAttribute('data-busy'); b.removeAttribute('aria-disabled'); } }); };
  /* hneď po zmene atribútu disabled (mikroúloha, pred posunom fokusu prehliadačom) sa busy tlačidlo prepne na aria-busy, aby fokus ostal na ňom */
  new MutationObserver((ms) => { for (const m of ms) { const b = m.target; if (b.tagName === 'BUTTON' && b.disabled && b.querySelector('.spin')) A.busyFix(); } }).observe(document.body, { attributes: true, attributeFilter: ['disabled'], subtree: true });
  /* 14g2 (B F09): každé pole formulára má name (autofill, formulárové čítačky): z id, inak z popisu */
  A.nameFields = () => { document.querySelectorAll('.appmain :is(input, select, textarea):not([name]), .drawer :is(input, select, textarea):not([name]), .confirm-box :is(input, select, textarea):not([name])').forEach((e) => { if (e.type === 'hidden' || e.type === 'radio' || e.type === 'file') return; const k = (e.id || e.getAttribute('aria-label') || e.placeholder || e.className.split(' ')[0] || e.tagName).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); e.setAttribute('name', k || 'pole'); }); };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button[data-busy]'); if (b) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  A.toast = (msg, o = {}) => { const kind = o.kind || 'ok'; const t = { id: A.uid(), msg, undo: o.undo || null, kind, label: o.label || 'Vrátiť', sticky: kind === 'err' }; S.toasts.push(t); if (kind !== 'info') A.settleFocus(kind === 'err'); if (!t.sticky) { TT.set(t.id, { left: o.undo ? 12000 : 4500, tm: 0, t0: 0, hold: new Set() }); arm(t.id); } return t; };
  A.closeToast = (id) => { const x = TT.get(id); if (x) { clearTimeout(x.tm); TT.delete(id); } const i = S.toasts.findIndex((t) => t.id === id); if (i >= 0) S.toasts.splice(i, 1); };
  A.toastHold = (id, why, on) => { const x = TT.get(id); if (!x) return; const was = x.hold.size > 0; if (on) x.hold.add(why); else x.hold.delete(why); const now = x.hold.size > 0; if (!was && now) { clearTimeout(x.tm); x.left = Math.max(2000, x.left - (Date.now() - x.t0)); } else if (was && !now) arm(id); };
  A.proto = (what) => A.toast('Prototyp: otvorí aplikáciu ' + what + '.', { kind: 'info' });
  /* 14Q0 – spoločné rozhranie zjednotenia s kolegom (rozh. 80–95):
     A.voice(text, {lang, rate, ch}) – prečíta text syntetickým hlasom (ak ho prehliadač má) a vždy zapíše do S.voiceLog (testy, headless bez zvuku);
     A.sndPlay(id) – prehrá zvuk z knižnice S.snd.sounds (prototyp: zápis do S.voiceLog + toast);
     S.snd = { sounds: [{ id, no, name, src: 'file'|'gal'|'tts', text, ... }], ann: [], extra: [], info: [], set: {} } – plní modul Zvuky (14Q2);
     S.me a A.can(cap) – prihlásený účet a oprávnenia, pozri blok 14Q7 nižšie. */
  S.voiceLog = S.voiceLog || [];
  S.snd = S.snd || { sounds: [], ann: [], extra: [], info: [], set: {} };
  A.voice = (text, o = {}) => { const t = String(text || '').trim(); if (!t) return false; S.voiceLog.push({ t: Date.now(), kind: 'voice', text: t, lang: o.lang || 'sk-SK', rate: o.rate || 1, ch: o.ch || '', vol: o.vol == null ? 1 : o.vol }); if (S.voiceLog.length > 50) S.voiceLog.shift(); try { const sy = window.speechSynthesis; if (sy && window.SpeechSynthesisUtterance) { const u = new SpeechSynthesisUtterance(t); u.lang = o.lang || 'sk-SK'; u.rate = o.rate || 1; if (o.vol != null) u.volume = Math.max(0, Math.min(1, o.vol)); sy.cancel(); sy.speak(u); } } catch (e) { /* bez hlasu: ostáva zápis v S.voiceLog */ } return true; };
  A.voiceStop = () => { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* nič */ } };
  A.sndPlay = (id) => { const z = (S.snd.sounds || []).find((x) => x.id === id); if (!z) return false; S.voiceLog.push({ t: Date.now(), kind: 'snd', id, text: z.name }); if (z.src === 'tts' && z.text) A.voice(z.text); return true; };

  /* ---- 14Q7: účty a oprávnenia (rozh. 86, 96) – jedno miesto pravdy ----
     S.me = { id, name, role, kind: 'user'|'partner', places: [id…] | null (null = všetky), seeAll, partner } – prihlásený účet.
     A.can(kľúč) číta maticu D.CAPS (stĺpec roly); partner má vlastný zoznam D.PCAPS; administrátor smie všetko (aj kľúč, ktorý matica nepozná), ostatní neznámy kľúč nesmú.
     Rozsah miest: S.places = miesta, ktoré účet vidí (A.myPlaces()); A.placeOk(p) = vidí, A.placeAct(p) = smie spravovať (režim 2: vidí všetko, spravuje vlastné).
     Prepnutie účtu nikdy nemení uložené dáta – filtruje sa len zobrazenie (D.places, S.assignments, S.playlists… ostávajú celé). */
  const CAPIX = {}; D.CAPS.forEach((g) => g[1].forEach((c) => { CAPIX[c[2]] = c[1]; }));
  const ROLE_ID = Object.fromEntries(D.ROLES.map((r) => [r.id, r.name]));
  let VIS = null, ACT = null; const pid = (p) => (p && p.id != null ? p.id : p);
  const partGs = (id) => (S.share ? S.share.g.filter((g) => g.pid === id).map((g) => g.id) : []);
  const partPlaces = (id) => { if (!A.partAreas || !S.devs) return []; const gs = partGs(id); return [...new Set(S.devs.filter((d) => d.place && A.partAreas(D.PBY[d.place]).some((a) => gs.includes(a.id))).map((d) => d.place).concat(A.rsPartAreas ? A.rsPartAreas(gs).flatMap((a) => a.places.ids) : []))]; }; /* 14R2: aj miesta playlistov so zdieľanou vyhradenou snímkou */
  A.accounts = () => D.ACCOUNTS.map((a) => { if (a.pid) { const p = ((S.share || {}).partners || []).find((x) => x.id === a.pid) || { name: 'Partner' }; return { id: a.id, kind: 'partner', name: p.name, role: 'Partner', partner: a.pid, places: partPlaces(a.pid), seeAll: false }; } const m = S.members.find((x) => x.id === a.mid); const all = m.role === 3 || m.scope === 1 || !m.places; return { id: a.id, kind: 'user', name: m.name, role: ROLE_ID[m.role], partner: null, places: all ? null : m.places.slice(), seeAll: !all && m.scope === 2 }; });
  S.me = Object.assign({ id: 'u1', name: D.members[0].name, role: 'Administrátor', kind: 'user', places: null, seeAll: false, partner: null }, S.me);
  A.meName = () => (S.me && S.me.name) || D.members[0].name; A.meShort = () => A.meName().replace(/^(\S)\S*\s+(?=\S)/, '$1. '); /* autor a odosielateľ = prihlásený účet („M. Heglas“ v údajoch súboru) */
  /* Vlastníctvo obsahu: nová snímka, playlist a súbor dostanú pri vzniku owner / by = meno prihláseného účtu (nezávisí od poľa author, ktoré editor pri uložení prepisuje).
     shortcut: editory (edcore.js, v-snimka.js, v-studio.js) zapisujú autora napevno – novému obsahu sa tu autor prepíše na prihlásený účet, pri ďalšom uložení v editore sa vráti; po prechode editorov na A.meName() stačí owner */
  { let n = [D.slides.length, D.playlists.length, -1]; Vue.watch(() => [S.slides.length, S.playlists.length, S.media ? S.media.items.length : -1], (c) => { S.slides.slice(n[0]).concat(S.playlists.slice(n[1])).forEach((x) => { if (!x.owner) { x.owner = A.meName(); if (S.me.id !== 'u1') x.author = A.meName(); } }); if (n[2] >= 0 && c[2] > n[2]) S.media.items.slice(0, c[2] - n[2]).forEach((m) => { if (!m.by) m.by = A.meName(); }); n = c; }, { flush: 'sync' }); }
  A.isPartner = () => (S.me || {}).kind === 'partner';
  /* 14S4 (rozh. 124): popis účtu – pri partnerovi druh (organizácia/osoba mimo vašej organizácie) namiesto roly; S.me.role sa nemení */
  A.accLab = (a = S.me) => { if (!a || a.kind !== 'partner') return a ? a.role : ''; const p = ((S.share || {}).partners || []).find((x) => x.id === a.partner); return 'Partner – ' + (p && p.kind === 'person' ? 'osoba' : 'organizácia'); };
  A.can = (k) => { const me = S.me || {}; if (me.kind === 'partner') return D.PCAPS.includes(k); const i = D.ROLES.findIndex((r) => r.name === me.role); if (i === D.ROLES.length - 1) return true; const row = CAPIX[k]; return !!(row && row[i]); };
  A.canShare = () => A.can('slotCreate'); /* vyhradenú snímku (D.RS) smie vytvoriť a zdieľať moderátor a administrátor (rozh. 52 = ID2 playlist.blank_slot.create) */
  A.placeOk = (p) => !VIS || VIS.has(pid(p)); A.placeAct = (p) => !ACT || ACT.has(pid(p)); A.myPlaces = () => S.places; A.scoped = () => !!VIS;
  A.scopeSync = () => { const me = S.me, own = me.places || null; ACT = own && new Set(own); VIS = own && !me.seeAll ? ACT : null; S.places = markRaw(VIS ? D.places.filter((p) => VIS.has(p.id)) : D.places); S.v++; };
  /* obsah obmedzeného účtu: beží na mojich miestach (aj predvolený playlist) alebo som ho vytvoril; partner len vlastný */
  let okc = { v: -1 }; const okC = () => { if (okc.v !== S.v || okc.me !== S.me.id) okc = { v: S.v, me: S.me.id, sl: null }; return okc; };
  const mine = (x) => x.owner === S.me.name || (!x.owner && x.author === S.me.name);
  A.plOk = (pl) => !pl || (!VIS && !A.isPartner()) || mine(pl) || (!A.isPartner() && (!!pl.def || A.plAssigns(pl.id).some((a) => VIS.has(a.place))));
  A.slOk = (sl) => { if (!sl || (!VIS && !A.isPartner())) return true; if (mine(sl)) return true; if (A.isPartner()) return false; const c = okC(); if (!c.sl) { c.sl = new Set(); S.playlists.forEach((p) => { if (!p.del && A.plOk(p)) A.plItems(p).forEach((x) => x.slide && c.sl.add(x.slide)); }); } return c.sl.has(sl.id); };
  /* skupiny miest: obmedzený účet vidí len skupiny s aspoň jedným svojím miestom a počty len zo svojich miest (kópia na zobrazenie, uložená skupina sa nemení); upravovať skupiny smie, kto zverejňuje a vidí všetky miesta */
  A.myGroups = () => { const a = S.groups.filter((g) => !g.del); return VIS ? a.map((g) => Object.assign({}, g, { places: g.places.filter((id) => VIS.has(id)) })).filter((g) => g.places.length) : a; };
  A.canGroups = () => A.can('publish') && !VIS;
  A.scopeText = (a = S.me) => { if (a.kind === 'partner') { const gs = partGs(a.partner), ar = (a.places || []).length && A.partAreas ? A.partAreas(D.PBY[a.places[0]]).find((x) => gs.includes(x.id)) : null; const n = (a.places || []).length; return 'Plocha „' + (ar ? ar.name : 'partnera') + '“ na ' + n + (n === 1 ? ' mieste' : ' miestach'); } return !a.places ? 'Všetky miesta' : (a.seeAll ? 'Vidí všetky miesta, spravuje pridelené: ' : 'Pridelené miesta: ') + a.places.length; };
  /* účet partnera: jeho zdieľania, plochy (jedna položka na zdieľanie a plochu, s počtom miest), obsah čakajúci na schválenie a vybavený */
  A.partInfo = () => { const gs = partGs(S.me.partner), areas = []; (S.me.places || []).forEach((id) => A.partAreas(D.PBY[id]).forEach((a) => { if (!gs.includes(a.id)) return; const k = a.id + '|' + a.name + '|' + JSON.stringify(a.rect); const e = areas.find((x) => x.k === k); if (e) { e.n++; e.where += ', ' + D.PBY[id].name; } else areas.push(Object.assign({ k, n: 1, where: D.PBY[id].name }, a)); })); if (A.rsPartAreas) areas.push(...A.rsPartAreas(gs)); /* 14R2: vyhradené snímky partnera = jeho plochy (za plochami displeja) */ return { gs, areas, q: S.share.q.filter((q) => gs.includes(q.g)), done: S.share.done.filter((d) => d.from === S.me.name) }; };
  /* Poslať na schválenie: položka v tvare S.share.q (type ako text „obrázok 640 × 1080“ / „video 0:15“ / „text“, dur v s, snd) – kontrolu limitov robí Zdieľanie (qLim, „Mimo limitov“) */
  A.partSend = (o) => { const g = S.share.g.find((x) => x.id === o.g); if (!g) return null; const q = { id: 'q' + A.uid(), g: g.id, title: o.title, type: o.type, at: 'dnes ' + A.hm(Date.now()), h: 0, bg: o.bg || '#2F7A3C', txt: o.txt || o.title, dur: o.dur || 0, snd: !!o.snd, by: S.me.name, ref: o.ref || null };
    if (g.appr) S.share.q.unshift(q); else S.share.done.unshift({ title: q.title, from: g.name, res: 'ok', at: A.fmt(Date.now()), note: 'bez schvaľovania' }); S.v++; return q; };
  /* route → kľúč oprávnenia (jedna mapa pre menu, podzáložky, paletu, skratky aj obrazovku „Nemáte oprávnenie“) */
  const TABCAP = { ai: 'cfgView', zdroje: 'src', cloud: 'cfgView', zdielanie: 'share', opravnenia: 'perms', zariadenia: 'devView', zvuk: 'cfgView' };
  A.setTabs = () => Object.keys(TABCAP).filter((t) => t !== 'opravnenia' && A.can(TABCAP[t]));
  A.routeCap = (name, arg) => { const ex = arg && arg !== 'new';
    if (A.isPartner()) return ({ home: 1, miesta: 1, snimka: 1 }[name] || (name === 'obsah' && (arg === 'snimky' || arg === 'galeria'))) ? 'partner' : 'view';
    return ({ nasadit: 'publish', sprava: 'msg', vzor: 'pattern', zdielanie: 'share', snimka: 'slide', studio: ex ? (A.can('plEdit') ? 'plEdit' : 'slotFill') : 'plCreate' })[name] || (name === 'obsah' && arg === 'vzory' ? 'pattern' : name === 'nastavenia' ? TABCAP[arg || 'zdroje'] || 'cfgView' : 'view'); };
  A.routeOk = (name, arg) => { if (name === undefined) { name = S.r.name; arg = S.r.arg; } if (!A.can(A.routeCap(name, arg))) return false; const id = +arg; if (!id) return true;
    if (name === 'miesta') return !D.PBY[id] || A.placeOk(id); if (name === 'skupiny') return !VIS || A.myGroups().some((g) => g.id === id); if (name === 'studio') return A.plOk(S.playlists[id - 1]); if (name === 'snimka') return A.slOk(S.slides[id - 1]); return true; };
  A.navTo = (id) => { if (/^nastavenia/.test(id)) { const t = A.setTabs(); return 'nastavenia-' + (t.includes('zdroje') || !t.length ? 'zdroje' : t[0]); } return id === 'obsah' && A.isPartner() ? 'obsah-snimky' : id; }; /* položka hlavného menu → prvá dostupná adresa */
  A.hashOk = (h) => { h = String(h).replace(/^#/, ''); const i = h.indexOf('-'); const n = (i < 0 ? h : h.slice(0, i)) || 'home'; return A.routeOk(n === 'playlist' ? 'studio' : n === 'zobrazit' ? 'nasadit' : n, i < 0 ? '' : h.slice(i + 1)); };
  A.setAcc = (id) => { const a = A.accounts().find((x) => x.id === id); if (!a || a.id === S.me.id) return false; if (A.guardFn()) { A.toast('V editore máte neuložené zmeny. Najprv ich uložte alebo zahoďte, potom prepnite účet.', { kind: 'err' }); return false; }
    S.me = a; S.wiz = null; S.msgw = null; S.msgDr = false; S.shw = null; /* rozpracované koncepty patrili predošlému účtu */ A.scopeSync(); S.bell = false; S.palette = false; S.ai = false; if (!A.routeOk()) A.go('home', true); A.toast('Prihlásený účet: ' + a.name + (a.kind === 'partner' ? ' (partner)' : ' · ' + a.role) + '.'); return true; };

  /* ---- priradenia ---- */
  A.asState = (a, now = Date.now()) => (!a.up ? 'notup' : a.to && a.to < now ? 'expired' : a.from > now ? 'planned' : 'active');
  let cache = { v: -1, byPlace: new Map() };
  const index = () => { if (cache.v === S.v) return cache; const m = new Map(); S.assignments.forEach((a) => { if (!m.has(a.place)) m.set(a.place, []); m.get(a.place).push(a); }); cache = { v: S.v, byPlace: m, info: new Map(), byPl: null, stats: null }; return cache; };
  A.assignsOf = (placeId) => (index().byPlace.get(placeId) || []).slice().sort((x, y) => y.from - x.from);
  A.dsDown = (placeId) => S.dataSources.some((d) => d.place === placeId && d.status === 'down');
  /* 14i3: di = displej zariadenia (0, 1…); bez di platí stav celého miesta (aspoň jeden displej beží) */
  A.info = (placeId, di) => {
    const c = index(); let i = di === undefined ? c.info.get(placeId) : null; if (i) return i; const now = Date.now(); const list = A.assignsOf(placeId).filter((a) => di === undefined || (a.disp || 0) === di);
    const active = list.find((a) => A.asState(a, now) === 'active'); const bad = list.find((a) => ['notup', 'expired'].includes(A.asState(a, now))); const plan = list.find((a) => A.asState(a, now) === 'planned');
    const now2 = now; const pend = list.find((a) => !a.up && !(a.to && a.to < now2) && a.from <= now2); const exp = list.find((a) => a.up && a.to && a.to < now2); let state = active ? 'run' : pend ? 'notup' : plan ? 'planned' : exp ? 'expired' : 'none'; const down = A.dsDown(placeId);
    const soon = active && active.to && active.to - now < 7 * 864e5;
    i = { list, active, state, down, soon, plan, bad: pend || exp, pend, problem: state === 'notup' || state === 'expired' || down, pl: active ? S.playlists[active.pl - 1] : null }; if (di === undefined) c.info.set(placeId, i); return i;
  };
  A.plAssigns = (plId) => { const c = index(); if (!c.byPl) { c.byPl = new Map(); S.assignments.forEach((a) => { if (!c.byPl.has(a.pl)) c.byPl.set(a.pl, []); c.byPl.get(a.pl).push(a); }); } const r = c.byPl.get(plId) || []; return VIS ? r.filter((a) => VIS.has(a.place)) : r; /* 14Q7: obmedzený účet vidí len priradenia na svojich miestach */ };
  A.plStats = (plId) => { const r = { active: 0, notup: 0, expired: 0, planned: 0, total: 0 }; const now = Date.now(); A.plAssigns(plId).forEach((a) => { r[A.asState(a, now)]++; r.total++; }); return r; };
  A.plState = (pl) => { const s = A.plStats(pl.id); if (pl.def) return 'default'; if (!s.total) return 'none'; if (s.active) return 'run'; if (s.notup) return 'notup'; if (s.planned) return 'planned'; return 'expired'; };
  /* platnosť položky playlistu (vždy / podľa dátumu / dni a hodiny, aj nočný rozsah cez polnoc) pre čas now; staré from/to platia ako „podľa dátumu“ */
  const tmin = (t) => { const a = String(t || '').split(':'); return (+a[0] || 0) * 60 + (+a[1] || 0); };
  A.slValid = (x, now = Date.now()) => {
    const v = x.valid; if (!v) return (!x.from || now >= x.from) && (!x.to || now <= x.to);
    if (v.mode === 'dates') return (!v.from || now >= v.from) && (!v.to || now <= v.to);
    if (v.mode === 'weekly') { const d = new Date(now); const wd = (d.getDay() + 6) % 7, m = d.getHours() * 60 + d.getMinutes(); return (v.ranges || []).some((r) => { const a = tmin(r.from), b = tmin(r.to); return a < b ? (v.days || []).includes(wd) && m >= a && m < b : (v.days || []).includes(wd) && m >= a || (v.days || []).includes((wd + 6) % 7) && m < b; }); }
    return true;
  };
  /* trvanie okruhu: bez now = všetky položky (knižnica, domov), s now = len položky platné v danom čase; podsnímky a vyhradené snímky bez predvolenej sa nepočítajú (A.curSlide ich preskakuje) */
  A.itSl = (x) => x.slide || x.dflt || 0; /* 14R0 (rozh. 105): položka playlistu → id snímky, ktorá sa prehrá; vyhradená snímka bez obsahu hrá predvolenú (dflt), bez nej sa preskočí (0) */
  /* 14R2 (rozh. 105): vyhradené snímky – jeden pomocník pre editor playlistu aj Zdieľanie. Vyhradená snímka = položka bez vlastnej snímky (slide prázdne) s trvalým id bid
     (zdieľanie naň odkazuje cez g.blank.ids a g.areas[bid]); názov podľa poradia v playliste („Vyhradená snímka 3“), dflt = predvolená snímka (A.itSl). */
  A.rsNew = () => 'b' + A.uid();
  A.rsOf = (pl) => { const o = []; if (!pl || pl.del) return o; (A.plAll(pl) ? [pl.slides, ...Object.values(pl.dsl || {})] : [pl.slides]).forEach((a) => { let n = 0; a.forEach((x) => { if (!x.sub) n++; if (!x.slide && x.bid) o.push({ id: x.bid, it: x, pl: pl.name, plId: pl.id, no: n, name: D.RS.N + ' ' + n, dflt: x.dflt || 0 }); }); }); return o; };
  A.rsAll = () => S.playlists.flatMap(A.rsOf);
  A.plN = (pl) => (pl ? pl.slides.filter((x) => A.itSl(x)).length : 0); /* počet snímok, ktoré sa prehrajú (vyhradená snímka len s predvolenou) – pre zoznamy namiesto slides.length */
  A.rsFind = (id) => A.rsAll().find((b) => b.id === id) || null;
  A.plSecs = (pl, now) => pl.slides.reduce((a, x) => a + (x.sub || !A.itSl(x) || (now !== undefined && !A.slValid(x, now)) ? 0 : x.sec || 0), 0);
  A.slideUse = (id) => S.playlists.filter((p) => A.plItems(p).some((x) => x.slide === id || (!x.slide && x.dflt === id)) && A.plOk(p)); /* 14R2: aj ako predvolená snímka vyhradenej snímky */ /* 14Q7: obmedzený účet vidí len použitie v playlistoch, ktoré vidí; 14Q5: aj snímky ďalších displejov */
  A.patUse = (id) => S.slides.filter((s) => s.patternId === id);
  A.curSlide = (pl, now = Date.now()) => { const ss = pl ? pl.slides.filter((x) => A.itSl(x) && !x.sub && (now === 0 || A.slValid(x, now))) : []; /* now = 0 je náhľad (miniatúra): platnosť sa neposudzuje */ if (!ss.length) return null; const tot = ss.reduce((a, x) => a + x.sec, 0) || 1; let t = (now / 1000) % tot; for (const x of ss) { if (t < x.sec) return S.slides[A.itSl(x) - 1]; t -= x.sec; } return S.slides[A.itSl(ss[0]) - 1]; };
  /* konflikty pri priradení */
  A.conflicts = (placeId, from, to, di) => {
    const now = Date.now(); const out = [];
    A.assignsOf(placeId).forEach((a) => { if (di !== undefined && (a.disp || 0) !== di) return; /* 14i3: konflikt len v rámci rovnakého displeja */ const st = A.asState(a, now); if (st === 'expired') return; const e = a.to || Infinity, nt = to || Infinity; if (a.from < nt && from < e) out.push({ a, pl: S.playlists[a.pl - 1], kind: a.from < from ? 'ends' : 'cancels', st }); });
    return out;
  };
  /* 14i3: disp = číslo displeja (0), pole čísel, alebo funkcia miesto → pole čísel (viac displejov zariadenia); každý (miesto, displej) je samostatné priradenie */
  A.apply = (placeIds, plId, from, to, disp = 0, later = false) => {
    const undo = { ended: [], removed: [], added: [] };
    placeIds.forEach((pid) => {
      [].concat(typeof disp === 'function' ? disp(pid) : disp).forEach((di) => {
        if (!later) A.conflicts(pid, from, to, di).forEach((c) => { if (c.kind === 'ends') { undo.ended.push({ a: c.a, to: c.a.to }); c.a.to = from - 60e3; } else { undo.removed.push(c.a); S.assignments.splice(S.assignments.indexOf(c.a), 1); } });
        const a = { id: A.uid(), place: pid, pl: plId, side: 0, disp: di, from, to: to || 0, up: !later }; S.assignments.push(a); undo.added.push(a);
      });
    });
    S.v++; return undo;
  };
  A.undoApply = (u) => { u.added.forEach((a) => { const i = S.assignments.indexOf(a); if (i >= 0) S.assignments.splice(i, 1); }); u.ended.forEach((e) => { e.a.to = e.to; }); u.removed.forEach((a) => S.assignments.push(a)); S.v++; };
  /* 14i3: zariadenia s viacerými displejmi (stĺp 43″ + 13″, obojstranný A/B). Video stena je jeden obraz cez všetky segmenty, preto jeden displej. */
  const DEVN = { stlp: 'Stĺp', obojstr: 'Obojstranný označník', wall22: 'Video stena 2 × 2', wall44: 'Video stena 4 × 4' };
  A.devName = (p) => (p && p.dev && DEVN[p.dev]) || '';
  /* 14O1 (rozh. 67): nástenka už nie je jeden obraz – každý segment je displej (Displej 1…N); obsah cez viac displejov je spojené plátno (A.span) */
  A.disps = (p) => { const mu = p && p.dev && window.PWDEV && PWDEV.multi(p.dev); return mu && mu.length > 1 ? mu.map((o, i) => { const f = o[0].split(' – ')[0], dsp = / displej/.test(f); return { i, size: o[1], name: dsp ? f + ' ' + o[1] : f + ' (' + o[1] + ')', short: dsp ? f.replace(' displej', '') + ' ' + o[1] : f }; }) : null; };
  A.dispName = (p, di) => { const d = A.disps(p); return d && d[di || 0] ? d[di || 0].short : ''; };
  /* ---- 14O1 (rozh. 67): spojené plátno cez viac displejov jedného zariadenia ----
     span = { dev, d: [indexy displejov] } na playliste, snímke alebo rozložení. Spájať sa dajú len rovnaké displeje mriežky (PWDEV.join), ktoré tvoria obdĺžnik (PWDEV.chk).
     Plátno = súčet displejov (2 × 2 × 3840 × 2160 = 7680 × 4320 px); medzera typu zariadenia (c.gap, mm alebo px) sa kreslí ako čierny pás v mierke, obsah pod ním je mŕtva zóna. */
  A.dRange = (d) => { const a = [...new Set(d)].sort((x, y) => x - y).map((i) => i + 1); return a.length > 2 && a[a.length - 1] - a[0] === a.length - 1 ? a[0] + '–' + a[a.length - 1] : a.length > 1 ? a.slice(0, -1).join(', ') + ' a ' + a[a.length - 1] : String(a[0] || ''); };
  A.dLab = (d) => (d.length > 1 && !/–/.test(A.dRange(d)) ? 'Displeje ' : 'Displej ') + A.dRange(d); /* „Displej 1–4“, „Displeje 1 a 2“ */
  A.gapPx = (c, sw, sh) => { const g = c && c.gap; if (!g) return { x: 0, y: 0, mm: '' }; const m = /(\d+(?:[,.]\d+)?)″(?!.*″)/.exec(c.name || '') || [0, String(c.size || '')]; const inch = parseFloat(String(m[1]).replace(',', '.')) || 0;
    const k = g.u === 'px' ? 1 : inch ? Math.hypot(sw, sh) / (inch * 25.4) : 0; const f = (v) => Math.max(0, Math.round((parseFloat(String(v).replace(',', '.')) || 0) * k));
    return { x: f(g.h), y: f(g.v), mm: (g.h || g.v) ? (g.h || 0) + ' / ' + (g.v || 0) + ' ' + (g.u || 'mm') : '' }; };
  A.span = (sp) => {
    if (!sp || !sp.d || sp.d.length < 2 || !window.PWDEV) return null; const r = PWDEV.chk(sp.dev, sp.d); if (!r.ok || !r.g) return null; const c = PWDEV.byId(sp.dev); const cfg = PWDEV.cfg(c, r.d[0]); const [sw, sh] = PWDEV.dims(c, r.d[0]); const gp = A.gapPx(c, sw, sh);
    return { dev: sp.dev, d: r.d, c0: r.c0, r0: r.r0, cols: r.cols, rows: r.rows, sw, sh, w: sw * r.cols, h: sh * r.rows, gx: r.cols > 1 ? gp.x : 0, gy: r.rows > 1 ? gp.y : 0, gapTxt: gp.mm, size: cfg.size, orient: cfg.orient, n: r.d.length, range: A.dRange(r.d), label: 'Spojené plátno ' + r.cols + ' × ' + r.rows };
  };
  /* platné spojené plátno objektu (playlist, snímka, stav editora): len pri veľkosti a orientácii displeja, pre ktoré bolo vytvorené (zmena ho vypne) */
  A.spanOf = (x) => { const sp = x && x.span ? A.span(x.span) : null; return sp && (!x.size || x.size === sp.size) && (!x.orient || x.orient === sp.orient) ? sp : null; };
  A.dimX = (x) => { const sp = A.spanOf(x); return sp ? { w: sp.w, h: sp.h } : A.dimOf(x.size, x.orient); };
  A.spanHint = (x) => { const sp = A.spanOf(x); return !sp ? '' : sp.gx || sp.gy ? 'Čierne pásy = medzera medzi displejmi (' + sp.gapTxt + '), obsah pod nimi nebude vidieť.' : 'Prerušované čiary = hranice displejov.'; };
  /* mierka plátna editora (ako PWCV.fit vo v-vzor-geo.js); pri spojenom plátne spodná hranica 0,01 namiesto 0,05 – 7680 px by sa inak nezmestilo (inak bez zmeny, test L02) */
  A.cvFit = (vm) => Math.max(A.spanOf(vm.m) ? 0.01 : 0.05, Math.min(2, Math.min((vm.cvW - 72 - 64 - 24) / vm.dims[0], (vm.cvH - 72 - 44 - 24 - 38) / vm.dims[1])));
  A.spanTxt = (x) => { const sp = A.spanOf(x); return sp ? sp.label + ' · ' + sp.w + ' × ' + sp.h + ' px' : ''; };
  /* snímka v kontexte playlistu so spojeným plátnom (miniatúra, prehrávanie, beží teraz) */
  /* 14Q1 (dlh): v nedotykovom playliste sa dotykové plochy nekreslia ani neťukajú */
  A.plView = (pl, sl) => { let v = sl && pl && pl.span && A.spanOf(pl) ? Object.assign({}, sl, { span: pl.span, orient: pl.orient || sl.orient }) : sl; if (v && pl && !pl.touch && (v.hots || []).length) v = Object.assign({}, v, { hots: [] }); return v; };
  /* ---- 14Q5 (rozh. 89): playlist pre všetky displeje zariadenia ----
     pl.all = true pri pl.dev so ≥ 2 displejmi, ktoré sa nespájajú (stĺp, obojstranný označník, označník LED); pl.slides = snímky displeja 0 (doterajší kód – miniatúry,
     počty, prehrávanie – ich číta bez zmeny), pl.dsl = { 1: [položky], 2: [...] } = snímky ďalších displejov (kľúč = index displeja), pl.mirror = strana B obojstranného
     označníka zrkadlí stranu A (dsl[1] sa vtedy nepoužije, ostáva uložená). pl.size/sizes/orient/devDisp = displej 0. Jednodisplejové playlisty nemajú all ani dsl (bez migrácie). */
  A.plAll = (pl) => !!(pl && pl.all && pl.dev && window.PWDEV && (PWDEV.multi(pl.dev) || []).length > 1);
  A.plSl = (pl, di) => (!pl ? [] : !di || !A.plAll(pl) || (pl.mirror && di === 1) ? pl.slides : (pl.dsl || {})[di] || []);
  A.plItems = (pl) => (!pl ? [] : A.plAll(pl) ? pl.slides.concat(...Object.values(pl.dsl || {})) : pl.slides); /* všetky položky (použitie snímok, rozsah účtu) */
  /* displej di playlistu ako samostatný playlist (miniatúra, prehrávanie, beží teraz): snímky, veľkosť a orientácia toho displeja */
  A.plD = (pl, di) => { if (!di || !A.plAll(pl)) return pl; const c = PWDEV.cfg(PWDEV.byId(pl.dev), di); return Object.assign({}, pl, { slides: A.plSl(pl, di), size: c.size, sizes: [c.size], orient: c.orient, devDisp: di, all: false, dsl: undefined, mirror: undefined, of: pl.id }); };
  /* názov displeja do pásu a hlásení: „Horný · LCD 43″“, „Strana B“, „Horná LED · čas a dátum“ */
  A.dLabel = (dev, i) => { const o = ((window.PWDEV && PWDEV.multi(dev)) || [])[i]; if (!o) return 'Displej ' + (i + 1); const [a, b] = o[0].split(' – '); return a.replace(/ displej$/, '') + (b ? ' · ' + b : ''); };
  A.plDisps = (pl) => (A.plAll(pl) ? PWDEV.multi(pl.dev).map((o, i) => ({ i, name: A.dLabel(pl.dev, i), size: o[1], mir: !!(pl.mirror && i === 1), n: A.plSl(pl, i).filter((x) => x.slide).length })) : null);
  /* rozsah playlistu do zoznamov (Obsah): všetky displeje / jeden displej viacdisplejového zariadenia / spojené plátno */
  A.plScope = (pl) => { if (!pl) return ''; const sp = A.spanOf(pl); if (sp) return sp.label; if (A.plAll(pl)) return 'Všetky displeje · ' + PWDEV.multi(pl.dev).length; return pl.dev && window.PWDEV && (PWDEV.multi(pl.dev) || []).length > 1 ? 'Displej: ' + A.dLabel(pl.dev, pl.devDisp || 0) : ''; };
  /* displeje playlistu, ktoré nemajú žiadnu snímku (kontrola pred uložením a zverejnením; zrkadlená strana B má snímky strany A) */
  A.plEmpty = (pl) => (A.plDisps(pl) || []).filter((d) => !d.mir && !d.n);
  /* displeje miesta zoskupené podľa spojeného plátna, ktoré na nich beží (Detail miesta, Teraz): [{ ds, i, name, inf, span }] */
  A.dispRows = (p) => {
    const ds = A.disps(p); if (!ds) return null; const out = []; const used = new Set();
    const shown = (i) => { const f = A.info(p.id, i); const a = f.active || f.pend || f.plan || f.list[0]; return a ? a.pl : 0; };
    /* 14Q5: všetky displeje plní jeden playlist pre všetky displeje zariadenia → jeden riadok (len kým ho ukazujú všetky displeje; neskoršie zverejnenie na jeden displej sadu rozdelí) */
    const a0 = shown(0), pa = a0 && S.playlists[a0 - 1]; const s0 = A.info(p.id, 0).state; if (A.plAll(pa) && pa.dev === p.dev && ds.every((d) => shown(d.i) === a0 && A.info(p.id, d.i).state === s0)) return [{ ds: ds.map((d) => d.i), i: 0, name: 'Všetky displeje (' + ds.length + ') · jeden playlist', short: 'Všetky displeje', inf: A.info(p.id, 0), span: false, all: true }];
    ds.forEach((d) => { if (used.has(d.i)) return; const inf = A.info(p.id, d.i); const a = inf.active || inf.pend || inf.plan || inf.list[0]; const pl = a && S.playlists[a.pl - 1]; const sp = pl && pl.span && pl.span.dev === p.dev && pl.span.d.includes(d.i) ? A.span(pl.span) : null;
      const grp = sp ? sp.d.filter((i) => !used.has(i) && (A.info(p.id, i).list.find((x) => x.pl === pl.id))) : [d.i]; grp.forEach((i) => used.add(i));
      out.push(grp.length > 1 ? { ds: grp, i: grp[0], name: A.dLab(grp) + ' · spojené plátno', short: A.dLab(grp), inf, span: true } : { ds: [d.i], i: d.i, name: d.name, short: d.short, inf, span: false }); });
    return out;
  };
  /* súhrn stavu po displejoch (Teraz sa zobrazuje) so spojeným plátnom ako jedným riadkom */
  A.dispSum = (p) => (A.dispRows(p) || []).map((r) => r.short + (r.span ? ' · spojené plátno' : '') + ': ' + { run: 'beží', notup: 'čaká na zverejnenie', planned: 'naplánované', expired: 'expirované', none: 'nič' }[r.inf.state]).join(' · ');
  A.endAssign = (a) => { const old = a.to; a.to = Date.now() - 60e3; S.v++; return () => { a.to = old; S.v++; }; };
  A.save = () => { if (S.failNext) { S.failNext = false; return false; } return true; };
  /* 14f2 (B F12): jedna cesta pre simulované zlyhanie uloženia aj v Zdieľaní, Zariadeniach, Zdrojoch dát, Skupinách a Knižnici: A.save() → pri chybe trvalý chybový toast (role=alert) so „Skúsiť znova“, formulár ostáva otvorený a údaje nezmenené */
  A.fail = (what, retry) => { A.toast(what + ' sa nepodarilo uložiť, spojenie so serverom vypadlo. Údaje ostali nezmenené.', { kind: 'err', undo: retry, label: 'Skúsiť znova' }); return false; };

  /* 14i3 (audit 18 A F1): jedna definícia „problém“ pre Domov, Miesta aj Teraz: priradenie expirovalo alebo čaká na nasadenie, alebo je nedostupný zdroj dát miesta */
  A.isProblem = (placeId) => A.info(placeId).problem;
  A.stats = () => { const c = index(); if (c.stats) return c.stats; const r = { run: 0, notup: 0, expired: 0, planned: 0, none: 0, soon: 0, tot: 0, prob: 0 }; S.places.forEach((p) => { const i = A.info(p.id); r[i.state]++; r.tot++; if (i.soon) r.soon++; if (i.problem) r.prob++; }); r.wait = r.notup + r.expired; /* 14k2 (F2): „čaká na obsah“ = čaká na nasadenie + expirované */ return (c.stats = r); };
  A.attention = () => {
    const now = Date.now(), st = A.stats(), out = [];
    /* 14k1 (A N1, N2, N11): jedna definícia „problém“ (st.prob) sa rozdelí podľa príčiny; obsahové miesta rieši nasadenie, dátové opravou zdroja (nasadenie ich nevyrieši) */
    const cont = S.places.filter((p) => ['notup', 'expired'].includes(A.info(p.id).state)).map((p) => p.id); const cn = cont.length, dn = st.prob - cn;
    if (cn) out.push({ k: 'r', ic: 'alert', t: A.n(cn, 'miesto') + (cn >= 2 && cn <= 4 ? ' čakajú' : ' čaká') + ' na obsah: priradený playlist ešte nie je zverejnený alebo vypršal.', tip: 'priradenie', b: 'Zobraziť', to: 'miesta', run: () => { S.ctx.places = { st: 'wait' }; A.go('miesta'); }, b2: cn === 1 ? 'Zverejniť obsah na tomto mieste' : 'Zverejniť obsah na týchto ' + A.loc(cn), to2: 'nasadit', run2: () => A.wizStart({ places: S.places.filter((p) => ['notup', 'expired'].includes(A.info(p.id).state)).map((p) => p.id) }) }); /* F7: priama cesta Domov → Nasadiť s miestami, ktoré čakajú na obsah */
    const down = S.dataSources.filter((d) => d.status === 'down' && !d.del).length;
    if (down || dn > 0) out.push({ k: 'r', ic: 'db', t: (dn > 0 ? A.n(dn, 'miesto') + (dn >= 2 && dn <= 4 ? ' nemajú' : ' nemá') + ' aktuálne dáta: zdroj dát nie je dostupný' : down + (down === 1 ? ' zdroj dát nie je dostupný' : ' zdroje dát nie sú dostupné')) + ', odchody sa nemusia aktualizovať', b: 'Opraviť', to: 'nastavenia-zdroje', run: () => { const d = S.dataSources.find((x) => x.status === 'down' && !x.del); S.ctx.srcFocus = d ? { id: d.id } : null; A.go('nastavenia-zdroje'); } });
    if (st.soon) out.push({ k: 'o', ic: 'clock', t: 'Obsah expiruje do 7 dní (' + A.n(st.soon, 'miesto') + ')', b: 'Zobraziť', to: 'miesta', run: () => { S.ctx.places = { st: 'soon' }; A.go('miesta'); } });
    const msg = S.messages.find((m) => !m.ended && m.from <= now && m.until > now);
    if (msg) out.push({ k: 'b', ic: 'msg', t: 'Správa na displejoch končí ' + A.rel(msg.until) + ': „' + msg.text.slice(0, 54) + (msg.text.length > 54 ? '…' : '') + '“', b: 'Zobraziť', to: 'spravy', run: () => A.go('spravy') });
    return out;
  };
  A.redCount = () => A.attention().filter((a) => a.k === 'r').length;
  /* 14f2 (A F08): jedna definícia počtov: odznak v menu = závažné (červené) upozornenia, „Zobraziť všetko (N)“ = všetky upozornenia; popis spája obe čísla */
  A.attLabel = () => { const r = A.redCount(), n = A.attention().length; return r + (r === 1 || (r >= 2 && r <= 4) ? ' závažné' : ' závažných') + ' z ' + n + (n === 1 ? ' upozornenia' : ' upozornení'); };

  /* ---- vyhľadávanie: podreťazec, bez diakritiky, odpustí preklep ---- */
  const lev = (a, b) => { const m = a.length, n = b.length; let prev = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[n]; };
  A.nrm = (t) => D.norm(t).replace(/[^a-z0-9]+/g, ' ').trim();
  const nm = new WeakMap(); A.nn = (o) => { let v = nm.get(o); if (v === undefined) { v = A.nrm(o.snr ? o.name + ' ' + o.snr : o.name); nm.set(o, v); } return v; };
  A.match = (nt, q, nq) => {
    if (!nq) return 1; const i = nt.indexOf(nq); if (i >= 0) return 100 - Math.min(i, 60) + (i === 0 || nt[i - 1] === ' ' ? 20 : 0);
    const toks = nq.split(' ').filter(Boolean); if (toks.length > 1 && toks.every((t) => nt.includes(t))) return 60; return 0;
  };
  /* odpustí preklep: každé slovo hľadaného výrazu musí zodpovedať slovu v texte (začiatok slova, najviac 1 chyba) */
  A.fuzzy = (nt, nq) => { const qt = nq.split(' ').filter(Boolean); if (!qt.length || nq.length < 4) return 0; const tt = nt.split(' '); return qt.every((q) => q.length < 3 ? tt.some((t) => t.startsWith(q)) : tt.some((t) => t.startsWith(q) || lev(q, t.slice(0, q.length)) <= 1 || lev(q, t) <= 1 || lev(q, t.slice(0, q.length + 1)) <= 1)) ? 30 : 0; };
  A.find = (arr, q, limit = 50, key) => { const nq = A.nrm(q); if (!nq) return arr.slice(0, limit); const nt = (o) => (key ? A.nrm(key(o)) : A.nn(o)); const out = []; for (const o of arr) { const s = A.match(nt(o), q, nq); if (s) out.push([s, o]); } out.sort((a, b) => b[0] - a[0]); const r = out.map((x) => x[1]); if (r.length < 3 && nq.length >= 4) { const seen = new Set(r); for (const o of arr) { if (seen.has(o)) continue; if (A.fuzzy(nt(o), nq)) r.push(o); if (r.length >= limit) break; } } return r.slice(0, limit); };

  /* ---- koncepty (draft): úpravy pracujú na kópii, zverejnenie ju prepíše ---- */
  A.edit = (kind, id) => {
    const k = kind + id; if (S.edits[k]) return S.edits[k];
    const src = kind === 'slide' ? S.slides[id - 1] : kind === 'playlist' ? S.playlists[id - 1] : S.patterns[id - 1];
    return (S.edits[k] = { kind, id, data: plain(src), base: JSON.stringify(src), saved: 0, stack: [JSON.stringify(src)], pos: 0, fail: false });
  };
  A.dirty = (ed) => JSON.stringify(ed.data) !== ed.base;

  /* ---- čas pre tabuľu (tick) ---- */
  setInterval(() => { S.tick = Date.now(); }, 5000);
  window.addEventListener('resize', () => { S.w = innerWidth; const w = innerWidth >= 1100; if (w !== S.wide) { S.wide = w; S.rightOpen = w; S.leftOpen = false; } });

  /* ---- základné komponenty ---- */
  const C = (window.COMPS = {});
  C.Ic = { props: { n: String, s: { type: Number, default: 20 } }, computed: { h() { return ICONS[this.n] || ''; } }, template: '<svg class="ic" :width="s" :height="s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="h"></svg>' };
  C.Disp = {
    props: { slide: Object, size: { type: String, default: '31″' }, edit: Boolean, sel: String, now: Number, live: Boolean, touch: Boolean, itemSel: Object }, emits: ['zone'],
    computed: { html() { if (this.live) this.S.tick; return PV.display(this.slide, this.size, { edit: this.edit, sel: this.sel, now: this.now || Date.now(), touch: this.touch, itemSel: this.itemSel }); } },
    methods: { click(e) { if (!this.edit) return; const z = e.target.closest('[data-z]'); if (z) this.$emit('zone', z.getAttribute('data-z')); } },
    template: '<div class="dwrap" v-html="html" @click="click"></div>'
  };
  C.PlThumb = {
    props: { pl: Object, slide: Object, size: String },
    computed: { sl() { return A.plView(this.pl, this.slide || A.curSlide(this.pl, 0)); } }, /* 14O1: snímka v playliste so spojeným plátnom */
    template: '<div class="dwrap" v-if="sl" aria-hidden="true"><disp :slide="sl" :size="size || (pl && pl.size) || sl.size"></disp></div><div class="thumb-empty" v-else><ic n="layers" :s="26"></ic><span>Prázdny playlist</span></div>'
  };
  C.St = { /* stav: ikona + text, nikdy len farba */
    props: { k: String, text: String },
    computed: { m() { return { run: ['check', 'Beží', 'g'], problem: ['alert', 'Problém', 'r'], notup: ['clock', 'Čaká na zverejnenie', 'o'], expired: ['alert', 'Expirovaný', 'r'], planned: ['calendar', 'Naplánované', 'b'], none: ['ban', 'Bez priradenia', 'n'], default: ['star', 'Predvolený', 'o'], ok: ['check', 'V poriadku', 'g'], slow: ['clock', 'Pomalé', 'o'], down: ['alert', 'Nedostupný', 'r'], draft: ['edit', 'Koncept', 'b'], active: ['check', 'Beží', 'g'], ended: ['ban', 'Skončené', 'n'], info: ['info', 'Informácia', 'b'], warn: ['alert', 'Upozornenie', 'o'], alert: ['alert', 'Mimoriadne', 'r'] }[this.k] || ['info', this.k, 'n']; } },
    template: '<span class="st" :class="\'st-\'+m[2]"><ic :n="m[0]" :s="14"></ic>{{ text || m[1] }}</span>'
  };
  /* tablist: šípky, Home/End, roving tabindex (aktívna záložka sa aktivuje pri presune) */
  A.tabKeys = (e) => { if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return; const root = e.currentTarget; const tabs = [...root.querySelectorAll('[role=tab]')]; const i = tabs.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); const j = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length; tabs[j].click(); setTimeout(() => { const t2 = [...root.querySelectorAll('[role=tab]')]; t2[j] && t2[j].focus(); }, 0); };
  /* 14f2 (B F2): roving tabindex pre zoznam tlačidiel s [data-rv]: jedna zastávka Tab, šípky a Home/End presúvajú fokus */
  A.rovingKeys = (e) => { const K = e.key; if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(K)) return; const it = [...e.currentTarget.querySelectorAll('[data-rv]')]; const i = it.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); const j = K === 'Home' ? 0 : K === 'End' ? it.length - 1 : Math.max(0, Math.min(it.length - 1, i + (K === 'ArrowDown' ? 1 : -1))); it[j].focus(); };
  C.Seg = { props: { modelValue: String, items: Array, label: String, panel: String }, emits: ['update:modelValue'], methods: { keys: (e) => A.tabKeys(e) }, template: '<div class="seg" role="tablist" :aria-label="label" @keydown="keys"><button v-for="i in items" :key="i[0]" role="tab" :aria-selected="modelValue===i[0]" :aria-controls="panel||null" :tabindex="modelValue===i[0]?0:-1" :aria-label="i[2]!==undefined?i[1]+\', \'+i[2]:null" :class="{on:modelValue===i[0]}" @click="$emit(\'update:modelValue\',i[0])">{{ i[1] }}<small v-if="i[2]!==undefined">{{ i[2] }}</small></button></div>' };
  C.Empty = { props: { icon: { type: String, default: 'box' }, title: String, text: String }, template: '<div class="empty"><span class="empty-ic"><ic :n="icon" :s="22"></ic></span><div><b>{{ title }}</b><p v-if="text">{{ text }}</p><slot></slot></div></div>' };
  C.Skel = { props: { n: { type: Number, default: 8 }, kind: { type: String, default: 'card' } }, template: '<div class="skel-grid" aria-busy="true" aria-label="Načítavam"><div v-for="i in n" :key="i" class="skel" :class="kind"></div></div>' };
  C.Banner = { props: { kind: { type: String, default: 'err' } }, template: '<div class="banner" :class="\'b-\'+kind" role="alert"><ic :n="kind===\'err\'?\'alert\':\'info\'" :s="18"></ic><div class="grow"><slot></slot></div><button class="btn btn-sm btn-ghost" v-if="$attrs.onRetry" @click="$emit(\'retry\')">Skúsiť znova</button><button class="icon-btn" v-if="$attrs.onClose" aria-label="Zavrieť" @click="$emit(\'close\')"><ic n="x" :s="16"></ic></button></div>' };
  /* 14e (B F04): pole formulára dopĺňa ovládaciemu prvku (input/select/textarea s id poľa) aria-invalid, aria-describedby (chyba alebo nápoveda), aria-required a triedu is-err (červený rám podľa DESIGN.md);
     provide('fld') dostanú vlastné komponenty (výber dátumu). Prvok je obyčajný <input> v slote, preto dopĺňanie robí pole samo a MutationObserver ho drží, keď rodič prekreslí triedy alebo atribúty. */
  C.Field = { props: { label: String, err: String, req: Boolean, opt: Boolean, hint: String, id: String },
    provide() { const t = this; return { fld: { get id() { return t.id; }, get err() { return t.err; }, get req() { return t.req; }, get eid() { return t.eid; }, get hid() { return t.hid; } } }; },
    computed: { k() { return this.id || 'fld' + this.$.uid; }, eid() { return this.k + '-err'; }, hid() { return this.k + '-hint'; } },
    mounted() { this.decorate(); this._mo = new MutationObserver(() => this.decorate()); this._mo.observe(this.$refs.root, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-invalid', 'aria-describedby', 'aria-required'] }); },
    updated() { this.decorate(); }, unmounted() { this._mo && this._mo.disconnect(); },
    methods: {
      ctl() { const r = this.$refs.root; if (!r) return null; if (this.id) { const e = r.querySelector('input[id="' + this.id + '"],select[id="' + this.id + '"],textarea[id="' + this.id + '"]'); if (e) return e; } return r.querySelector('input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea'); },
      decorate() {
        const el = this.ctl(); if (!el) return; const bad = !!this.err, sa = (k, v) => { if (el.getAttribute(k) !== v) el.setAttribute(k, v); }, ra = (k) => { if (el.hasAttribute(k)) el.removeAttribute(k); };
        if (bad) { sa('aria-invalid', 'true'); el.dataset.fldInv = '1'; if (!el.classList.contains('is-err')) el.classList.add('is-err'); } else if (el.dataset.fldInv) { delete el.dataset.fldInv; if (el.getAttribute('aria-invalid') === 'true') ra('aria-invalid'); el.classList.remove('is-err'); }
        const mine = [this.eid, this.hid], cur = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((x) => x && !mine.includes(x)), add = bad ? this.eid : this.hint ? this.hid : ''; const next = (add ? [...cur, add] : cur).join(' '); if (next) sa('aria-describedby', next); else ra('aria-describedby');
        if (this.req) { sa('aria-required', 'true'); el.dataset.fldReq = '1'; } else if (el.dataset.fldReq) { delete el.dataset.fldReq; ra('aria-required'); }
      }
    },
    template: '<div class="field" ref="root" :class="{bad:err}"><label :for="id">{{ label }}<span v-if="req" class="req" aria-hidden="true" title="Povinné pole"> *</span><span v-else-if="opt" class="opt"> (nepovinné)</span></label><slot></slot><p class="hint" :id="hid" v-if="hint && !err">{{ hint }}</p><p class="err" :id="eid" v-if="err" role="alert"><ic n="alert" :s="14"></ic>{{ err }}</p></div>' };
  /* focus trap pre modálne prvky (paleta, potvrdenie, drawer): Tab ostáva vnútri, najvyšší modál reaguje, po zatvorení sa fokus vráti na prvok, z ktorého sa otvoril */
  /* jednotná validácia: po neúspešnom odoslaní sa fokus presunie na prvé chybné pole (v poradí v dokumente) alebo na hlášku; bez argumentu hľadá v paneli, dialógu, tele sprievodcu alebo stránke (14e: aj Nastavenia, Skupiny, Zariadenia) */
  A.focusErr = (root) => { const SEL = '[aria-invalid="true"], .field.bad input, .field.bad select, .field.bad textarea, .wz-err'; const r = (typeof root === 'string' ? document.querySelector(root) : root) || ['.drawer', '.confirm-box', '.wz-body', '#main'].map((s) => document.querySelector(s)).find((x) => x && x.querySelector(SEL)); const e = r && r.querySelector(SEL); if (e) { try { e.scrollIntoView({ block: 'center' }); } catch (x) { } e.focus && e.focus({ preventScroll: true }); } };
  /* 14f2 (B F4): primárne tlačidlo má aria-disabled (zostáva v Tab poradí a čítačka ho nájde); klik alebo Enter pri neplatnom formulári ohlási dôvod (role=alert) a presunie fokus na prvé chybné
     alebo chýbajúce pole (A.focusErr, potom prvý viditeľný prvok zo zoznamu need); bez dôvodu sa nič nestane. Platný formulár zavolá fn. */
  S.alertMsg = '';
  A.focusNeed = (sels) => { for (const s of [].concat(sels || [])) { const e = [...document.querySelectorAll(s)].find((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !x.disabled; }); if (e) { try { e.scrollIntoView({ block: 'center' }); } catch (x) { } e.focus && e.focus({ preventScroll: true }); return true; } } return false; };
  A.act = (e, ok, why, fn, need) => { if (ok) return fn && fn(); if (e && e.preventDefault) e.preventDefault(); S.alertMsg = ''; setTimeout(() => { if (!document.querySelector('[aria-invalid="true"]')) S.alertMsg = why || 'Doplňte chýbajúce údaje.'; }, 40); /* 14g2 (B F08): chybu poľa oznámi samo pole (role=alert), #alert-live len bez označeného poľa */ Vue.nextTick(() => { if (document.querySelector('[aria-invalid="true"], .field.bad input, .field.bad select, .field.bad textarea')) A.focusErr(); else A.focusNeed(need); }); };
  /* pri zmene kroku sprievodcu: plynulý posun na vrch obsahu kroku a fokus na nadpis kroku (bez ďalšieho posunu) */
  A.stepTop = () => { Vue.nextTick(() => { const b = document.querySelector('.wz-body'); const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches; if (b) b.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' }); const m = document.getElementById('main'); if (m) m.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' }); const h = document.querySelector('.wz-body .wz-h'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }); };
  const TRAPS = []; const FOC = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  document.addEventListener('keydown', (e) => { const t = TRAPS[TRAPS.length - 1]; if (!t || !t.root.isConnected) return; if (e.key === 'Escape' && t.onEsc) { e.stopPropagation(); t.onEsc(); return; } if (e.key !== 'Tab') return; const f = [...t.root.querySelectorAll(FOC)].filter((x) => x.offsetParent !== null); if (!f.length) return; const a = document.activeElement; if (!t.root.contains(a)) { e.preventDefault(); f[0].focus(); } else if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }, true);
  /* 14h2ab (B15, WCAG 2.4.3): po zrušení trasového dialógu (Nový playlist, snímka, vzor) fokus na tlačidlo, ktoré ho v Obsahu otvára, inak na nadpis stránky */
  A.focusOpener = (sel) => setTimeout(() => { if (S.r.name !== 'obsah' || document.querySelector('.confirm-ov')) return; /* odchod zablokoval dialóg alebo sa trasa nezmenila */ const b = sel && document.querySelector(sel); const t = b && b.offsetParent ? b : document.querySelector('.appbar h1'); if (!t) return; if (t.tagName === 'H1') t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }, 140);
  A.trap = (root, onEsc, fb) => { let prev = document.activeElement; if ((!prev || prev === document.body || (root && root.contains(prev))) && fb && fb.isConnected) prev = fb; if ((!prev || prev === document.body) && A.lastOut && A.lastOut.isConnected && !(root && root.contains(A.lastOut))) prev = A.lastOut; const t = { root, onEsc }; TRAPS.push(t); return () => { const i = TRAPS.indexOf(t); if (i >= 0) TRAPS.splice(i, 1); setTimeout(() => { if (prev && prev.isConnected && prev.focus && prev !== document.body) prev.focus(); else { const m = document.getElementById('main'); m && m.focus(); } }, 0); }; };
  C.CMenu = { props: { label: String, text: String, up: Boolean, btn: String }, data() { return { open: false }; }, mounted() { this._d = (e) => { if (this.open && !this.$el.contains(e.target)) this.open = false; }; document.addEventListener('click', this._d); }, unmounted() { document.removeEventListener('click', this._d); },
    methods: { toggle() { this.open = !this.open; if (this.open) this.$nextTick(() => { const b = this.$refs.list && this.$refs.list.querySelector('button'); b && b.focus(); }); }, key(e) { if (!this.open) return; const it = [...this.$refs.list.querySelectorAll('button')]; const i = it.indexOf(document.activeElement); if (e.key === 'Escape') { e.stopPropagation(); this.open = false; this.$refs.b.focus(); } else if (e.key === 'ArrowDown') { e.preventDefault(); it[(i + 1) % it.length].focus(); } else if (e.key === 'ArrowUp') { e.preventDefault(); it[(i - 1 + it.length) % it.length].focus(); } else if (e.key === 'Tab') this.open = false; } },
    template: '<span class="menu" @keydown="key"><button ref="b" class="menu-b" :class="btn||\'btn btn-sm btn-ghost\'" aria-haspopup="menu" :aria-expanded="open" :aria-label="label" :title="label" @click="toggle"><ic n="more" :s="18"></ic><span v-if="text">{{ text }}</span></button><div v-if="open" ref="list" class="menu-list" :class="{up}" role="menu" @click="open=false"><slot></slot></div></span>' };
  C.Drawer = { props: { title: String, wide: Boolean, sub: String, flush: Boolean }, emits: ['close'], mounted() { this._k = (e) => { if (e.key === 'Escape' && !this.S.palette) { const all = document.querySelectorAll('#dhost .drawer'); if (all[all.length - 1] === this.$refs.root) this.$emit('close'); } }; window.addEventListener('keydown', this._k); this._t = A.trap(this.$refs.root); this.$nextTick(() => { const r = this.$refs.root; const f = r && (r.querySelector('[data-autofocus]') || r.querySelector('.drawer-x')); f && f.focus(); }); }, beforeUnmount() { A.ghostDr(this.$refs.root); }, unmounted() { window.removeEventListener('keydown', this._k); this._t && this._t(); }, template: '<teleport to="#dhost"><aside class="drawer" ref="root" :class="{wide,flush}" role="dialog" aria-modal="true" :aria-label="title"><header><div class="grow"><h2>{{ title }}</h2><p v-if="sub">{{ sub }}</p></div><button class="icon-btn drawer-x" aria-label="Zavrieť panel" @click="$emit(\'close\')"><ic n="x"></ic></button></header><div class="drawer-body"><slot></slot></div><footer v-if="$slots.foot"><slot name="foot"></slot></footer></aside></teleport>' };
  C.ConfirmDlg = { props: { title: String, ok: String, cancel: { type: String, default: 'Ponechať' } }, emits: ['ok', 'cancel'], mounted() { this._k = (e) => { if (e.key === 'Escape') { e.stopPropagation(); this.$emit('cancel'); } }; window.addEventListener('keydown', this._k, true); this.$nextTick(() => { this._t = A.trap(this.$refs.box); this.$refs.c && this.$refs.c.focus(); }); }, beforeUnmount() { A.ghost(this.$refs.box); }, unmounted() { window.removeEventListener('keydown', this._k, true); this._t && this._t(); }, template: '<teleport to=".frame"><div class="confirm-ov" @click.self="$emit(\'cancel\')"><div class="confirm-box" ref="box" role="alertdialog" aria-modal="true" :aria-label="title"><h2>{{ title }}</h2><button class="mclose" aria-label="Zavrieť" @click="$emit(\'cancel\')"><ic n="x" :s="18"></ic></button><slot></slot><div class="dlg-b"><button ref="c" class="btn btn-white" @click="$emit(\'cancel\')">{{ cancel }}</button><button class="btn btn-red-full" @click="$emit(\'ok\')">{{ ok }}</button></div></div></div></teleport>' };
  C.Pager = { props: { total: Number, page: Number, per: Number }, emits: ['update:page'], computed: { pages() { return Math.max(1, Math.ceil(this.total / this.per)); }, list() { const p = this.page, n = this.pages, r = []; for (let i = 1; i <= n; i++) if (i === 1 || i === n || Math.abs(i - p) <= 2) r.push(i); else if (r[r.length - 1] !== '…') r.push('…'); return r; } }, template: '<nav class="pager" v-if="pages>1" aria-label="Stránkovanie"><button :disabled="page<=1" @click="$emit(\'update:page\',1)" aria-label="Prvá strana">«</button><button :disabled="page<=1" @click="$emit(\'update:page\',page-1)" aria-label="Predchádzajúca strana"><ic n="chl" :s="16"></ic></button><template v-for="(p,i) in list" :key="i"><span v-if="p===\'…\'" class="gap">…</span><button v-else :class="{on:p===page}" :aria-current="p===page?\'page\':null" @click="$emit(\'update:page\',p)">{{ p }}</button></template><button :disabled="page>=pages" @click="$emit(\'update:page\',page+1)" aria-label="Ďalšia strana"><ic n="chr" :s="16"></ic></button><button :disabled="page>=pages" @click="$emit(\'update:page\',pages)" aria-label="Posledná strana">»</button></nav>' };
  C.PlaceIc = { props: { t: String }, computed: { n() { return (A.TYI || {})[this.t] || 'pin'; } }, template: '<ic :n="n" :s="18"></ic>' }; /* 14P3b: ikony typov z ID2 (A.TYI vo v-places.js) */
  /* 14h1 (rozh. 27): vzor, snímka aj playlist majú sizes (≥ 1, vzostupne); size = základná veľkosť (jedna zo sizes; zoznamy, náhľady, triedenie). Staré dáta len so size dostanú [size]. */
  A.szs = (x) => (x && x.sizes && x.sizes.length ? x.sizes : [(x && x.size) || '31″']);
  A.szKey = (s) => { const n = parseFloat(String(s).replace(',', '.')); return Number.isFinite(n) ? n : 1e6; }; /* LED raster („LED 192×64“) nemá palce → za LCD (NaN rozbíjal triedenie) */
  A.szSort = (a) => [...new Set(a)].sort((p, q) => A.szKey(p) - A.szKey(q));
  A.szTxt = (x) => { const sp = A.spanOf(x); return A.szs(x).join(' · ') + (sp ? ' · spojené ' + sp.cols + ' × ' + sp.rows : ''); };
  A.szHas = (x, s) => A.szs(x).includes(s);
  A.szSet = (x, a) => { x.sizes = A.szSort(a); if (!x.sizes.includes(x.size)) x.size = x.sizes[0]; return x; };
  A.szPrim = (prev, a) => (a.includes(prev) ? prev : A.szSort(a)[0]); /* základná veľkosť pri uložení: doterajšia, ak ostala v sade */
  A.szMiss = (sl, pl) => A.szs(pl).filter((s) => !A.szHas(sl, s)); /* veľkosti playlistu, ktoré snímka nepokrýva */
  A.usedSizes = () => A.szSort([...S.playlists, ...S.slides].flatMap(A.szs));
  /* editorový model m: sizes = sada, size = práve zobrazená veľkosť (náhľad, rozmery). Pridaná veľkosť sa hneď zobrazí; posledná sa nedá odobrať.
     shortcut: orientácia je spoločná, pri jedinej nezmeniteľnej veľkosti (13″, 29″…) sa nastaví podľa nej; úpravy len pre jednu veľkosť nie sú. */
  A.szToggle = (m, s, keep) => {
    const has = m.sizes.includes(s); if (has && m.sizes.length === 1) return false;
    m.sizes = A.szSort(has ? m.sizes.filter((x) => x !== s) : [...m.sizes, s]);
    if (!has) m.size = s; else if (!m.sizes.includes(m.size)) m.size = m.sizes[0];
    if (!keep && m.sizes.length === 1 && !D.ORIG.includes(m.size)) m.orient = D.SIZES[m.size].w > D.SIZES[m.size].h ? 'h' : 'v';
    return true;
  };
  /* sekcie užšie/nižšie ako 160 px pri danej veľkosti (hlavička a pätička sú úzke úmyselne) */
  A.szIssues = (zs, size, orient) => { const d = A.dimOf(size, orient); return (zs || []).filter((z) => { if (z.role === 'hl' || z.role === 'pat') return false; const q = window.PWG ? PWG.inner(z) : z; return q.w / 100 * d.w < 160 || q.h / 100 * d.h < 160; }).length; };
  A.edSizes = (cur) => (cur && !D.ORIG.includes(cur) ? [...D.ORIG, cur] : D.ORIG);
  A.dimOf = (size, orient) => { const s = D.SIZES[size] || D.SIZES['31″']; return orient === 'h' && D.ORIG.includes(size) ? { w: s.h, h: s.w } : { w: s.w, h: s.h }; };
  /* 14h1: výber jednej alebo viacerých veľkostí displeja (čipy s aria-pressed, aspoň jedna povinná) */
  C.SizeChips = { props: { sizes: Array, options: Array, lbl: String, aria: String, cls: String, hint: { type: Boolean, default: true } }, emits: ['toggle'],
    template: '<div class="szp"><div class="chips" role="group" :aria-labelledby="lbl||null" :aria-label="lbl?null:aria"><button v-for="s in options" :key="s" type="button" class="chip" :class="[cls,{on:sizes.includes(s)}]" :aria-pressed="String(sizes.includes(s))" :aria-disabled="sizes.length===1&&sizes[0]===s?\'true\':null" :data-s="s" @click="$emit(\'toggle\',s)">{{ s }}</button></div><span class="sm muted szp-h" v-if="hint">Vyberte jednu alebo viac veľkostí{{ sizes.length===1?\' (aspoň jedna musí ostať)\':\'\' }}.</span></div>' };
  /* 14h1: prepínač zobrazenia „Zobrazenie: 13″ | 31″“ pri plátne (len pri viac veľkostiach); warn = upozornenie k aktuálnemu zobrazeniu */
  C.SizeView = { props: { sizes: Array, modelValue: String, warn: String }, emits: ['update:modelValue'],
    template: '<div class="szv" v-if="sizes.length>1"><span class="szv-l" id="szv-l">Zobrazenie</span><div class="seg2" role="group" aria-labelledby="szv-l"><button v-for="s in sizes" :key="s" type="button" :class="{on:modelValue===s}" :aria-pressed="String(modelValue===s)" :data-s="s" @click="$emit(\'update:modelValue\',s)">{{ s }}</button></div><span class="szv-w" v-if="warn" role="status" :title="warn"><ic n="alert" :s="14"></ic><span class="ell">{{ warn }}</span></span></div>' };
  /* 14N2 (rozh. 63): spoločný ovládač nad zoznamom so zaškrtávacími poľami. n = riadky podľa aktuálneho hľadania/filtra (nie skryté), k = koľko z nich je vybraných;
     „Označiť všetky“ je tri-stavové (aria-checked true/false/mixed), pri všetkých vybraných zruší ich označenie. x = ukázať „Zrušiť výber“ (len nájdených, ak f). */
  C.SelAll = { props: { n: Number, k: Number, f: Boolean, x: { type: Boolean, default: true }, what: { type: String, default: 'záznamy' } }, emits: ['all', 'none'],
    computed: { st() { return !this.k ? 'false' : this.k >= this.n ? 'true' : 'mixed'; } },
    template: '<div class="selall" role="group" :aria-label="\'Hromadný výber: \'+what"><button type="button" class="selall-b" role="checkbox" :aria-checked="st" :disabled="!n" @click="st===\'true\'?$emit(\'none\'):$emit(\'all\')"><i class="selall-i" aria-hidden="true"></i><span>Označiť všetky{{ f?\' nájdené\':\'\' }} ({{ A.num(n) }})</span></button><span class="selall-k" v-if="st===\'mixed\'">vybrané {{ A.num(k) }}</span><button type="button" class="linkbtn selall-x" v-if="x" :disabled="!k" @click="$emit(\'none\')">Zrušiť výber{{ f?\' nájdených\':\'\' }}</button></div>' };
  /* 14N2 (rozh. 59): viac termínov naraz a opakovanie. terms = [[od, do]] (ms, do 0 = bez konca); rep = { k: 'none'|'day'|'work'|'week'|'month', days: [0–6, 0 = Ne], tFrom, tTo ('HH:mm' alebo null = celý deň), until ('DD.MM.RRRR' alebo null = bez konca) }.
     Bez opakovania je každý termín samostatné A.apply (nahradí doterajšie priradenia ako doteraz). S opakovaním sa doterajšie priradenia nenahrádzajú, nové ich len prekryje v čase opakovania.
     shortcut: stav (A.asState/A.info) priradenia s opakovaním sa počíta z celého obdobia termínu, nie z jednotlivých opakovaní – rozšíriť A.asState o rep, keď Teraz bude potrebovať presný stav po hodinách. */
  A.applyTerms = (placeIds, plId, terms, rep, disp = 0, later = false) => {
    if (!rep || rep.k === 'none') { const us = terms.map(([f, t]) => A.apply(placeIds, plId, f, t, disp, later)).reverse(); /* späť v opačnom poradí: to isté priradenie môžu skrátiť dva termíny */ return { ended: us.flatMap((u) => u.ended), removed: us.flatMap((u) => u.removed), added: us.flatMap((u) => u.added) }; }
    const undo = { ended: [], removed: [], added: [] }; const u = rep.until ? A.parse(rep.until + ' 23:59') : 0;
    terms.forEach(([f, t]) => placeIds.forEach((pid) => [].concat(typeof disp === 'function' ? disp(pid) : disp).forEach((di) => { const a = { id: A.uid(), place: pid, pl: plId, side: 0, disp: di, from: f, to: (u && (!t || u < t) ? u : t) || 0, up: !later, rep: A.clone(rep) }; S.assignments.push(a); undo.added.push(a); })));
    S.v++; return undo;
  };
  const DN7 = ['Ne', 'Po', 'Ut', 'St', 'Št', 'Pi', 'So'];
  /* opis opakovania, napr. „každý pracovný deň 7:00–9:00 do 31. 12. 2026“; from (ms) = začiatok termínu pre deň v mesiaci */
  A.repTxt = (r, from) => {
    if (!r || r.k === 'none') return ''; const hm = (t) => String(t || '').replace(/^0(\d)/, '$1'); const dd = (s) => { const m = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(s || ''); return m ? +m[1] + '. ' + +m[2] + '. ' + m[3] : s; };
    const k = { day: 'každý deň', work: 'každý pracovný deň', week: 'každý týždeň' + ((r.days || []).length ? ' (' + [1, 2, 3, 4, 5, 6, 0].filter((d) => r.days.includes(d)).map((d) => DN7[d]).join(', ') + ')' : ''), month: 'raz mesačne' + (from ? ' (' + new Date(from).getDate() + '. deň)' : '') }[r.k] || '';
    return k + (r.tFrom != null && r.tTo != null ? ' ' + hm(r.tFrom) + '–' + hm(r.tTo) : '') + (r.until ? ' do ' + dd(r.until) : '');
  };
  A.DN7 = DN7;
  window.S = S; window.A = A;
  A.TYPELABEL = { stop: 'Zastávka', info: 'Info bod', vehicle: 'Vozidlo', parking: 'Parkovisko', charger: 'Nabíjanie' };
})();

