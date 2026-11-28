/* AI asistent: tlačidlo v hlavičke každej obrazovky, panel zdola s chatom.
   Asistent pozná obrazovku, z ktorej ste ho otvorili (miesto, playlist, snímka, rozpísaná správa…), a podľa nej ponúkne otázky.
   Odpovedá z údajov prototypu (S, A z desktopu); nič neodošle bez potvrdenia – akcie sú tlačidlá. */
(function () {
  const { C } = window.MAPP;
  const TPLK = [[/mesk/, 'Linka 5 mešká približne 10 minút. Ďakujeme za trpezlivosť.', 'warn'], [/odklon/, 'Linka 5 je dnes odklonená. Zastávka je dočasne presunutá.', 'warn'], [/vyluk|rekonstr/, 'Zastávka je mimo prevádzky z dôvodu rekonštrukcie cesty.', 'alert'], [/vypad|porucha/, 'Pre technickú poruchu je premávka obmedzená. Sledujte pokyny personálu.', 'alert'], [/zadarmo|bezplat/, 'Dnes cestujete mestskou dopravou zadarmo.', 'info'], [/nahradn/, 'Namiesto linky premáva náhradná autobusová doprava.', 'warn'], [/nastupist/, 'Spoj dnes odchádza z iného nástupišťa. Sledujte informačné tabule.', 'warn'], [/zatvoren/, 'Zastávka je dočasne zatvorená. Použite najbližšiu zastávku.', 'alert']];
  const vb = (n, f) => (n === 1 ? f[0] : n >= 2 && n <= 4 ? f[1] : f[2]);
  const list = (a, n, f) => a.slice(0, n).map(f).join(', ') + (a.length > n ? ' a ďalšie (' + (a.length - n) + ')' : '');

  /* kontext: z ktorej obrazovky bol asistent otvorený */
  M.aiCtx = () => { const e = M.cur(); const p = e.p || {};
    if (e.n === 'place' && M.place(p.id)) return { k: 'place', id: p.id, l: M.place(p.id).name };
    if (e.n === 'pl' && M.pl(p.id)) return { k: 'pl', id: p.id, l: M.pl(p.id).name };
    if (e.n === 'sl' && p.id && M.sl(p.id)) return { k: 'sl', id: p.id, l: M.sl(p.id).name };
    if (e.n === 'msgform') return { k: 'msgform', l: 'Rozpísaná rýchla správa' };
    if (e.n === 'msg') return { k: 'msg', id: p.id, l: 'Správa' };
    if (e.n === 'spravy') return { k: 'spravy', l: 'Správy' };
    if (e.n === 'apv' || e.n === 'apvd') return { k: 'apv', l: 'Schvaľovanie' };
    if (e.n === 'snd') return { k: 'snd', l: 'Zvuky a hlásenia' };
    if (/^set/.test(e.n)) return { k: 'set', l: 'Nastavenia' };
    if (e.n === 'miesta' || e.n === 'now' || e.n === 'groups' || e.n === 'group') return { k: 'places', l: 'Miesta' };
    if (e.n === 'obsah' || e.n === 'pat' || e.n === 'plnew' || e.n === 'slnew') return { k: 'obsah', l: 'Obsah' };
    if (e.n === 'pub') return { k: 'pub', l: 'Zverejniť obsah' };
    if (e.n === 'partnew') return { k: 'part', l: 'Obsah partnera' };
    return { k: 'home', l: 'Domov' }; };
  M.aiSug = (c) => { const msg = A.can('msg'), P = M.isP(); const s = {
      place: ['Čo sa tu zobrazuje?', 'Má toto miesto problém?'].concat(msg ? ['Pošli sem správu o meškaní'] : []),
      pl: ['Zhrň tento playlist', 'Kde sa prehráva?', 'Kedy expiruje?'],
      sl: ['Kde je táto snímka použitá?', 'Navrhni nadpis snímky'],
      msgform: ['Navrhni text o meškaní', 'Navrhni text o odklone', 'Skontroluj text správy'],
      msg: ['Ktoré správy práve bežia?'], spravy: ['Ktoré správy práve bežia?'].concat(msg ? ['Navrhni text o výluke'] : []),
      apv: ['Čo čaká na schválenie?'], snd: ['Ktoré hlásenia sú vypnuté?'], set: ['Ktoré zdroje dát nefungujú?', 'Ktoré zariadenia sú offline?'],
      places: ['Ktoré miesta majú problém?', 'Ktoré miesta čakajú na obsah?'], obsah: ['Ktoré playlisty expirujú?', 'Ktoré snímky nie sú použité?'],
      pub: ['Ktoré miesta čakajú na obsah?'], part: ['Čo čaká na schválenie?', 'Aké sú limity mojej plochy?'],
      home: P ? ['Čo čaká na schválenie?', 'Aké sú limity mojej plochy?'] : ['Ktoré miesta majú problém?', 'Čo čaká na schválenie?'].concat(msg ? ['Linka 5 mešká'] : ['Ktoré playlisty expirujú?'])
    }; return s[c.k] || s.home; };

  /* odpoveď: { t, acts: [[popis, funkcia]] } */
  const placeAns = (p) => { const i = A.info(p.id), pl = M.nowPl(p.id); const why = []; if (i.down) why.push('zdroj dát nie je dostupný, odchody sa nemusia aktualizovať'); if (i.state === 'expired') why.push('platnosť playlistu „' + M.pl(i.bad.pl).name + '“ skončila ' + M.when(i.bad.to)); if (i.state === 'notup') why.push('playlist „' + M.pl(i.pend.pl).name + '“ čaká na zverejnenie');
    const ms = S.messages.filter((m) => M.msgSt(m) === 'active' && M.msgIds(m).includes(p.id)).length;
    let t = p.name + ': zobrazuje sa ' + (pl ? '„' + pl.name + '“' + (i.state !== 'run' && pl.def ? ' (predvolený playlist)' : '') : 'nič') + '. Stav: ' + M.stLab[i.state].toLowerCase() + '.';
    if (i.soon && i.active) t += '\nPozor, platnosť končí ' + M.when(i.active.to) + '.';
    if (i.plan) t += '\nPotom: „' + M.pl(i.plan.pl).name + '“ od ' + M.when(i.plan.from) + '.';
    t += why.length ? '\nProblém: ' + why.join('; ') + '.' : '\nProblém nemá.'; if (ms) t += '\nPráve tu ' + (ms === 1 ? 'beží 1 správa.' : 'bežia ' + ms + ' správy.');
    const acts = [['Detail miesta', () => M.open('miesta', 'place', { id: p.id })]]; if ((i.state === 'notup' || i.state === 'expired') && M.pubOk(p.id)) acts.push(['Zverejniť obsah', () => M.open('home', 'pub', { places: [p.id] })]); if (i.down && A.can('src')) acts.push(['Opraviť zdroj dát', () => M.open('viac', 'set-src')]); return { t, acts }; };
  const plAns = (pl) => { const s = A.plStats(pl.id), as = A.plAssigns(pl.id); const end = as.filter((a) => A.asState(a) === 'active' && a.to).sort((a, b) => a.to - b.to)[0];
    let t = '„' + pl.name + '“ (' + pl.size + '): ' + A.n(A.plN(pl), 'snimka') + ', slučka ' + A.dur(A.plSecs(pl)) + '.';
    t += s.total ? '\nNa miestach: beží na ' + s.active + ', čaká na zverejnenie ' + s.notup + ', naplánované ' + s.planned + ', expirované ' + s.expired + '.' : pl.def ? '\nJe to predvolený playlist, beží na miestach bez vlastného priradenia.' : '\nNie je zverejnený na žiadnom mieste.';
    t += end ? '\nNajbližšie končí ' + M.when(end.to) + ' na mieste ' + M.place(end.place).name + '.' : s.active ? '\nBeží bez konca platnosti.' : '';
    if (M.plDirty[pl.id]) t += '\nMáte rozpracované neuložené zmeny.'; const pa = M.apv.find((a) => a.pl === pl.id && a.st === 'wait'); if (pa) t += '\nZmeny od ' + pa.by + ' čakajú na schválenie.';
    const acts = [['Otvoriť playlist', () => M.open('obsah', 'pl', { id: pl.id })]]; if (A.can('publish')) acts.push(['Zverejniť na miestach', () => M.open('home', 'pub', { pl: pl.id })]); return { t, acts }; };
  const check = (f) => { if (!S.cfg.ai.check) return { t: 'Kontrola textov je vypnutá v Nastaveniach › AI asistent.', acts: [] }; const x = (f.text || '').trim(); if (!x) return { t: 'Správa zatiaľ nemá text. Napíšte ho alebo si nechajte navrhnúť, napríklad „Navrhni text o meškaní“.', acts: [] };
    const o = []; if (x.length > 120) o.push('Text je dlhý (' + x.length + ' znakov), na displeji bude malým písmom. Skúste ho skrátiť pod 120 znakov.'); if (/ {2,}/.test(x)) o.push('Sú v ňom dvojité medzery.'); if (!/[.!?]$/.test(x)) o.push('Chýba bodka na konci.'); if (x === x.toUpperCase() && /[A-ZÁ-Ž]{4}/.test(x)) o.push('Celý text je veľkými písmenami, čítá sa horšie.'); if (/linka(?! *\d)/i.test(x)) o.push('Pri slove „linka“ chýba číslo linky.'); if (/(mešk|mesk)/i.test(x) && !/\d+ *min/i.test(x)) o.push('Pri meškaní uveďte, o koľko minút.'); if (f.prio === 'info' && /(výluk|výpad|zatvoren|porucha)/i.test(x)) o.push('Pri výluke alebo výpadku zvoľte prioritu Mimoriadne.');
    return { t: o.length ? 'Našiel som ' + o.length + (o.length === 1 ? ' vec:' : o.length < 5 ? ' veci:' : ' vecí:') + '\n• ' + o.join('\n• ') : 'Text je v poriadku: „' + x + '“' + (f.n ? '\nPôjde na ' + A.loc(f.n) + '.' : ''), acts: [] }; };

  M.aiAnswer = (q, c) => {
    const n = M.norm(q), msg = A.can('msg'), form = M.aiForm && c.k === 'msgform' ? M.aiForm : null;
    const tp = TPLK.find((x) => x[0].test(n));
    if (tp && /navrh|text|sprav|pos|mesk|odklon|vyluk|vypad|zadarmo|nahradn|nastupist|zatvoren/.test(n)) {
      if (!msg) return { t: 'Rýchle správy smie posielať dispečer, editor, moderátor a administrátor. Vaša rola: ' + A.accLab() + '.', acts: [] };
      const r = { t: 'Navrhujem text:\n„' + tp[1] + '“\nPriorita: ' + M.PRI[tp[2]][0] + '. Číslo linky a minúty si upravte.', acts: [] };
      if (form) r.acts.push(['Vložiť do správy', () => { form.text = tp[1]; form.prio = tp[2]; if (tp[2] === 'alert') form.pos = 'full'; M.closeSheet(); A.toast('Text je vložený do správy. Skontrolujte ho a pošlite.'); }]);
      else r.acts.push(['Otvoriť v Rýchlej správe', () => M.open('spravy', 'msgform', Object.assign({ text: tp[1], prio: tp[2] }, c.k === 'place' && A.placeAct(c.id) ? { places: [c.id] } : {}))]);
      return r; }
    if (/skontroluj|kontrol|oprav/.test(n)) { if (form) return check(form); return { t: 'Text skontrolujem v Rýchlej správe. Otvorte ju a ťuknite na AI v hlavičke.', acts: msg ? [['Otvoriť Rýchlu správu', () => M.open('spravy', 'msgform', {})]] : [] }; }
    if (c.k === 'place' && /\btu\b|tomto|toto|zobrazuje|bezi|problem|preco|miest/.test(n)) return placeAns(M.place(c.id));
    if (c.k === 'pl' && /zhrn|tento|playlist|kde|prehrava|expir|konci|platnost/.test(n)) return plAns(M.pl(c.id));
    if (c.k === 'sl' && /pouzit|kde/.test(n)) { const s = M.sl(c.id), u = A.slideUse(c.id); return { t: u.length ? '„' + s.name + '“ je v ' + u.length + (u.length === 1 ? ' playliste: ' : ' playlistoch: ') + list(u, 4, (x) => x.name) + '. Zmena snímky sa prejaví vo všetkých.' : '„' + s.name + '“ nie je v žiadnom playliste.', acts: u.slice(0, 2).map((x) => ['Otvoriť „' + x.name.slice(0, 24) + '“', () => M.open('obsah', 'pl', { id: x.id })]) }; }
    if (c.k === 'sl' && /nadpis|navrh/.test(n)) { const s = M.sl(c.id); const base = s.name.split(' – ')[0]; return { t: 'Návrhy nadpisu:\n• ' + base + '\n• ' + base + ' – aktuálne informácie\n• Vitajte – ' + (s.name.split(' – ')[1] || 'informácie') + '\nNadpis zmeníte v sekcii Hlavička alebo Text.', acts: [] }; }
    if (/limit|plocha|plochy/.test(n) && M.isP()) { const a = A.partInfo().areas; return { t: a.length ? a.map((x) => x.name + ' (' + x.size + '): ' + x.limits.text + (x.until ? ', do ' + x.until : '')).join('\n') : 'Nemáte pridelenú žiadnu plochu.', acts: [['Pridať obsah', () => M.open('home', 'partnew', {})]] }; }
    if (/schval/.test(n)) { const k = M.bell() || 0; const w = M.isP() ? [] : S.share.q.slice(0, 2).map((q) => q.title).concat(M.apv.filter((a) => a.st === 'wait').map((a) => 'zmeny „' + a.title + '“')); return { t: k ? 'Na schválenie ' + vb(k, ['čaká', 'čakajú', 'čaká']) + ' ' + M.pn(k, ['položka', 'položky', 'položiek']) + (w.length && (A.can('share') || A.can('publish')) ? ': ' + w.join(', ') + '.' : '.') : 'Nič nečaká na schválenie.', acts: k ? [['Otvoriť schvaľovanie', () => M.open('viac', 'apv')]] : [] }; }
    if (/zdroj|dat/.test(n) && /nefung|nedostup|chyb|nefunguj/.test(n)) { const d = S.dataSources.filter((x) => !x.del && x.status !== 'ok'); return { t: d.length ? vb(d.length, ['Nefunguje alebo je pomalý 1 zdroj', 'Nefungujú alebo sú pomalé ' + d.length + ' zdroje', 'Nefunguje alebo je pomalých ' + d.length + ' zdrojov']) + ': ' + list(d, 3, (x) => x.name + ' (' + (x.status === 'down' ? 'nedostupný' : 'pomalý') + ')') + '.' : 'Všetky zdroje dát fungujú.', acts: A.can('src') || A.can('cfgView') ? [['Zdroje dát', () => M.open('viac', 'set-src')]] : [] }; }
    if (/zariaden/.test(n) && /offline|nefung|vypad/.test(n)) { const d = (S.devs || []).filter((x) => !x.on); return { t: d.length ? 'Offline ' + vb(d.length, ['je', 'sú', 'je']) + ' ' + M.pn(d.length, ['zariadenie', 'zariadenia', 'zariadení']) + ': ' + list(d, 4, (x) => x.name) + '.' : 'Všetky zariadenia sú online.', acts: A.can('devView') ? [['Zariadenia', () => M.open('viac', 'set-zariadenia')]] : [] }; }
    if (/hlasen/.test(n) && /vypn/.test(n)) { const a = S.snd.ann.filter((x) => !x.on).map((x) => x.ev).concat(S.snd.info.filter((x) => !x.on).map((x) => x.name)); return { t: a.length ? 'Vypnuté sú: ' + a.join(', ') + '.' : 'Všetky hlásenia sú zapnuté.', acts: [['Zvuky a hlásenia', () => M.open('viac', 'snd')]] }; }
    if (/sprav/.test(n) && /bezi|aktiv|prave/.test(n)) { const m = S.messages.filter((x) => M.msgSt(x) === 'active' && M.msgMine(x)); return { t: m.length ? 'Práve ' + (m.length === 1 ? 'beží 1 správa' : 'bežia ' + m.length + ' správy') + ':\n• ' + m.slice(0, 4).map((x) => x.text.slice(0, 60) + ' (do ' + M.when(x.until) + ')').join('\n• ') : 'Žiadna správa práve nebeží.', acts: [['Správy', () => M.open('spravy')]] }; }
    if (/nepouzit/.test(n)) { const s = S.slides.filter((x) => !x.del && A.slOk(x) && !A.slideUse(x.id).length); return { t: 'Nepoužitých snímok: ' + s.length + (s.length ? ' (napríklad ' + list(s, 3, (x) => x.name) + ').' : '.'), acts: [['Snímky', () => { S.ctx.lib = { seg: 'snimky' }; M.open('obsah'); }]] }; }
    if (/expir|platnost|konci/.test(n)) { const st = A.stats(); const now = Date.now(); const pls = S.playlists.filter((p) => !p.del && A.plOk(p) && A.plAssigns(p.id).some((a) => A.asState(a) === 'active' && a.to && a.to - now < 7 * 864e5)); return { t: 'Do 7 dní expiruje obsah na ' + A.loc(st.soon) + (pls.length ? ', týka sa playlistov ' + list(pls, 3, (x) => '„' + x.name + '“') : '') + '. Už expirovaný je na ' + A.loc(st.expired) + '.', acts: [['Zobraziť miesta', () => M.goPlaces('soon')]] }; }
    if (/caka|bez obsahu|nezverej/.test(n)) { const ps = S.places.filter((p) => ['notup', 'expired'].includes(A.info(p.id).state)); return { t: ps.length ? 'Na obsah ' + vb(ps.length, ['čaká', 'čakajú', 'čaká']) + ' ' + A.n(ps.length, 'miesto') + ': ' + list(ps, 3, (x) => x.name) + '.' : 'Žiadne miesto nečaká na obsah.', acts: ps.length ? [['Zobraziť miesta', () => M.goPlaces('wait')]].concat(A.can('publish') ? [['Zverejniť na nich obsah', () => M.open('home', 'pub', { places: ps.filter((p) => A.placeAct(p)).map((p) => p.id) })]] : []) : [] }; }
    if (/problem|nefung|offline|hlasen|chyb/.test(n)) { const ps = S.places.filter((p) => A.info(p.id).problem); return { t: ps.length ? 'Problém ' + vb(ps.length, ['má', 'majú', 'má']) + ' ' + A.n(ps.length, 'miesto') + ': ' + list(ps, 3, (x) => x.name) + '.' : 'Žiadne miesto teraz nemá problém.', acts: ps.length ? [['Zobraziť problémy', () => M.goPlaces('problem')]] : [] }; }
    const w = n.split(/\s+/).filter((x) => x.length > 3 && !/bezi|hraje|prehrava|zobrazuje|teraz|mieste|zastavke|playlist|kde|ktore|ake/.test(x));
    if (w.length) { const p = S.places.find((x) => w.every((y) => M.norm(x.name).includes(y))) || S.places.find((x) => w.some((y) => y.length > 4 && M.norm(x.name).includes(y))); if (p) return placeAns(p); const pl = S.playlists.find((x) => !x.del && A.plOk(x) && w.some((y) => y.length > 4 && M.norm(x.name).includes(y))); if (pl) return plAns(pl); }
    return { t: 'Tomuto zatiaľ nerozumiem. Skúste napríklad:\n• ' + M.aiSug(c).join('\n• '), acts: [] };
  };

  /* ---------- prílohy chatu (ako mobil v55: + Odfotiť / Fotky a videá / Súbory; najviac 10 súborov, každý do 100 MB) ---------- */
  const AIMAX = 10, AIMB = 100;
  M.aiAtt = Vue.reactive([]);
  const fsz = (b) => (b >= 1048576 ? String(Math.round(b / 104857.6) / 10).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' kB');
  const kindOf = (f) => { const t = String(f.type || ''); return /^image\//.test(t) ? 'img' : /^video\//.test(t) ? 'vid' : /^audio\//.test(t) ? 'aud' : 'doc'; };
  const KL = { img: 'Fotka', vid: 'Video', aud: 'Zvuk', doc: 'Dokument' }, KI = { img: 'image', vid: 'video', aud: 'speaker', doc: 'file' };
  const revoke = (list) => list.forEach((a) => { if (a && a.url && /^blob:/.test(a.url) && !a.keep) { try { URL.revokeObjectURL(a.url); } catch (x) { } } });
  M.aiAddFiles = (files) => { const fl = [...(files || [])]; if (!fl.length) return; const big = fl.filter((f) => (f.size || 0) > AIMB * 1048576), ok = fl.filter((f) => (f.size || 0) <= AIMB * 1048576); const take = ok.slice(0, Math.max(0, AIMAX - M.aiAtt.length));
    take.forEach((f) => { const k = kindOf(f); let url = ''; if (k === 'img') { try { url = URL.createObjectURL(f); } catch (x) { } } const m = /\.([a-z0-9]+)$/i.exec(f.name || ''); M.aiAtt.push({ id: 'at' + A.uid(), name: f.name || 'subor', size: f.size || 0, sz: fsz(f.size || 0), kind: k, ext: m ? m[1].toUpperCase() : '', url, f: Vue.markRaw(f), up: '' }); });
    if (big.length) A.toast('Súbor „' + big[0].name + '“ je väčší ako ' + AIMB + ' MB a nedá sa priložiť.', { kind: 'err' }); else if (ok.length > take.length) A.toast('Naraz sa dá priložiť najviac ' + AIMAX + ' súborov.', { kind: 'err' }); };
  const media = (att) => att.filter((a) => a.kind === 'img' || a.kind === 'vid'), galable = (att) => att.filter((a) => a.kind !== 'doc'), docs = (att) => att.filter((a) => a.kind === 'doc');
  /* nahratie do galérie (priečinok Z telefónu); súbor nahratý raz sa druhýkrát nenahrá */
  const galPut = async (att) => { const added = [], had = []; for (const a of galable(att)) { if (a.up && S.media.items.some((m) => m.id === a.up && !m.del)) { had.push(a); continue; } const it = await M.addMedia(a.f, 'Z telefónu'); if (it) { a.up = it.id; a.keep = true; added.push(it); } } return { added, had }; };
  const plsFor = (att, c) => { const vid = att.some((a) => a.kind === 'vid'); const ok = (p) => p && !p.del && A.plOk(p) && !M.isLed(p.size) && !M.apv.some((a) => a.pl === p.id && a.st === 'wait'); const out = []; if (c.k === 'pl' && ok(M.pl(c.id))) out.push(M.pl(c.id)); S.playlists.filter((p) => ok(p) && !out.includes(p) && A.plState(p) === 'run').slice(0, 3 - out.length).forEach((p) => out.push(p)); return vid ? out : out; };
  const toPl = async (att, pl) => { await galPut(att); const ids = []; media(att).forEach((a) => { const m = S.media.items.find((x) => x.id === a.up); if (!m) return; let d; if (a.kind === 'img') d = M.photoSlide(pl.size, { mid: m.id }, m.name.replace(/\.[a-z0-9]+$/i, '')); else { d = M.photoSlide(pl.size, { mid: m.id }, m.name.replace(/\.[a-z0-9]+$/i, '')); d.sections.z1 = D.mkSection('video', { mid: m.id, name: m.name, mute: true }); } const sl = A.createSlide(d); m.uses.push(sl.id); ids.push(sl.id); });
    const dr = M.plDirty[pl.id] ? JSON.parse(JSON.stringify(M.plDirty[pl.id])) : M.plSub(pl); ids.forEach((id) => dr.slides.push({ slide: id, sec: 10 })); M.plDirty[pl.id] = dr; S.v++; return ids.length; };
  /* odpoveď na prílohy (s textom alebo bez neho) */
  M.aiAttAnswer = (q, att, c) => { const n = M.norm(q), med = media(att), gal = galable(att), dc = docs(att); const r = { t: '', acts: [] };
    const canGal = A.can('media'), canPl = A.can('plScreens') && A.can('slide'), pls = med.length && canPl ? plsFor(att, c) : [];
    const doGal = () => { r.t = 'Nahrávam do galérie…'; r.run = async (msg) => { const x = await galPut(att); msg.t = x.added.length ? 'Nahral som do galérie (priečinok Z telefónu): ' + x.added.map((m) => m.name).join(', ') + '.' + (x.had.length ? ' ' + M.pn(x.had.length, ['súbor už', 'súbory už', 'súborov už']) + ' v galérii ' + (x.had.length === 1 ? 'bol' : 'boli') + '.' : '') : 'Tieto súbory už v galérii sú.'; msg.acts = [['Otvoriť galériu', () => M.open('obsah', 'obsah', { seg: 'galeria' })]].concat(M.isP() && x.added.concat([]).some((m) => m.t !== 'aud') ? [['Poslať na schválenie do plochy', () => M.open('home', 'partnew', { mid: (x.added[0] || {}).id })]] : []); }; };
    const plActs = () => pls.map((p) => ['Do „' + p.name.slice(0, 26) + (p.name.length > 26 ? '…' : '') + '“', async () => { const k = await toPl(att, p); M.ai.push({ me: false, t: 'Pridal som ' + M.pn(k, ['snímku', 'snímky', 'snímok']) + ' na koniec playlistu „' + p.name + '“ (po 10 s). Zmeny ešte uložte' + (A.can('publish') || !A.plStats(p.id).total ? '.' : ' – pôjdu na schválenie.'), acts: [['Otvoriť playlist', () => M.open('obsah', 'pl', { id: p.id })]] }); }]);
    const docMsg = () => { const nm = M.norm(dc.map((a) => a.name).join(' ').replace(/[-_.]/g, ' ')); const tp = TPLK.find((x) => x[0].test(nm)); const tx = tp ? tp[1] : 'Pozor, zmena v doprave. Podrobnosti nájdete na www.dpmz.sk.'; const pr = tp ? tp[2] : 'info'; const form = M.aiForm && c.k === 'msgform' ? M.aiForm : null;
      r.t = 'Obsah dokumentov prototyp nečíta. Podľa názvu „' + dc[0].name + '“ navrhujem text správy:\n„' + tx + '“'; if (!A.can('msg')) { r.t += '\nRýchle správy však vaša rola posielať nesmie.'; return; }
      r.acts.push(form ? ['Vložiť do správy', () => { form.text = tx; form.prio = pr; M.closeSheet(); A.toast('Text je vložený do správy. Skontrolujte ho a pošlite.'); }] : ['Otvoriť v Rýchlej správe', () => M.open('spravy', 'msgform', Object.assign({ text: tx, prio: pr }, c.k === 'place' && A.placeAct(c.id) ? { places: [c.id] } : {}))]); };
    if (/galer|nahraj|uloz/.test(n)) { if (!gal.length) { r.t = 'Galéria prijíma obrázky, videá a zvuky. Dokumenty do nej nahrať nejde.'; return r; } if (!canGal) { r.t = 'Nahrávať do galérie smie editor, moderátor, administrátor alebo partner. Vaša rola: ' + A.accLab() + '.'; return r; } doGal(); return r; }
    if (/playlist|snimk|pridaj/.test(n)) { if (!med.length) { r.t = 'Do playlistu viem pridať len fotky a videá.'; return r; } if (!canPl) { r.t = M.isP() ? 'Partner pridáva obsah do svojej plochy, nie do playlistov dopravcu.' : 'Skladať playlisty zo snímok smie moderátor a administrátor. Vaša rola: ' + A.accLab() + '.'; if (M.isP() && canGal) r.acts.push(['Poslať na schválenie do plochy', async () => { await galPut(att); M.open('home', 'partnew', { mid: med[0].up }); }]); return r; } if (!pls.length) { r.t = 'Nenašiel som playlist pre displej, kam by sa dali pridať.'; return r; } r.t = 'Do ktorého playlistu mám ' + (med.length === 1 ? 'fotku pridať' : 'súbory pridať') + '? Každá fotka alebo video bude nová snímka na konci playlistu.'; r.acts = plActs(); return r; }
    if (/sprav|oznam|text/.test(n) && dc.length) { docMsg(); return r; }
    r.t = (att.length === 1 ? 'Čo mám s prílohou urobiť?' : 'Čo mám s prílohami urobiť?'); if (gal.length && canGal) r.acts.push(['Nahrať do galérie', () => M.aiSend('Nahraj do galérie', att)]); if (pls.length) r.acts.push(['Pridať do playlistu', () => M.aiSend('Pridaj do playlistu', att)]); if (M.isP() && med.length && canGal) r.acts.push(['Poslať na schválenie do plochy', async () => { await galPut(att); M.open('home', 'partnew', { mid: med[0].up }); }]); if (dc.length) { const keep = r.acts.slice(), t0 = r.t; r.acts = []; docMsg(); r.t = t0 + (gal.length ? '\nGaléria prijíma obrázky, videá a zvuky. ' : '\n') + r.t; r.acts = keep.concat(r.acts); } if (!r.acts.length) r.t += '\nS týmito súbormi vaša rola nemôže nič urobiť.'; return r; };

  C['sh-ai'] = {
    props: { p: Object }, data() { return { t: '', c: this.p.ctx || M.aiCtx(), add: false }; },
    created() { if (!M.ai.length || M.ai[M.ai.length - 1].ctx !== this.c.l) M.ai.push({ me: false, ctx: this.c.l, t: (M.ai.length ? 'Teraz pomáham s: ' + this.c.l + '.' : 'Dobrý deň, som AI asistent aplikácie ' + M.APP + '. Odpovedám z údajov vašej organizácie a nič neodošlem bez vášho potvrdenia.\nPomáham s: ' + this.c.l + '. Tlačidlom + priložíte fotku alebo súbor.'), acts: [] });
      M.aiSend = (q, att) => this.ask(q, att); if (M.sheet) M.sheet.act = { l: 'Nový chat', on: () => M.ai.some((m) => m.me) || M.aiAtt.length > 0, fn: () => this.clear() }; },
    mounted() { this.down(); },
    computed: { on() { return S.cfg.ai.on; }, sug() { if (M.aiAtt.length) { const o = []; if (galable(M.aiAtt).length) o.push('Nahraj do galérie'); if (media(M.aiAtt).length) o.push('Pridaj do playlistu'); if (docs(M.aiAtt).length) o.push('Navrhni text správy z dokumentu'); return o; } return M.aiSug(this.c); }, full() { return M.aiAtt.length >= AIMAX; }, att() { return M.aiAtt; } },
    methods: {
      KL(k) { return KL[k]; }, KI(k) { return KI[k]; },
      down() { this.$nextTick(() => { const b = this.$refs.b; if (b) b.scrollTop = b.scrollHeight; }); },
      files(e) { M.aiAddFiles(e.target.files); try { e.target.value = ''; } catch (x) { } this.add = false; this.down(); },
      rm(a) { revoke([a]); M.aiAtt.splice(M.aiAtt.indexOf(a), 1); },
      ask(q, attIn) { const t = (q || this.t).trim(); const att = attIn || (M.aiAtt.length ? M.aiAtt.slice() : null); if (!t && !att) return; if (M.guardOff()) return; this.t = ''; this.add = false;
        M.ai.push({ me: true, t, att: attIn ? null : att }); if (!attIn && att) M.aiAtt.splice(0); this.down();
        const r = att ? M.aiAttAnswer(t, att, this.c) : M.aiAnswer(t, this.c);
        setTimeout(() => { const msg = Vue.reactive(Object.assign({ me: false }, r)); M.ai.push(msg); this.down(); if (r.run) r.run(M.ai[M.ai.length - 1]).then(() => this.down()); }, 350); },
      clear() { revoke(M.aiAtt.concat(...M.ai.map((m) => m.att || []))); M.aiAtt.splice(0); M.ai.splice(0); this.t = ''; this.add = false; M.ai.push({ me: false, ctx: this.c.l, t: 'Nový chat. Pomáham s: ' + this.c.l + '.', acts: [] }); },
      enable() { S.cfg.ai.on = true; S.v++; A.toast('AI asistent je zapnutý.'); }
    },
    template: `<div class="sh-b" ref="b" style="padding-bottom:8px"><template v-if="on">
  <div class="chat"><div v-for="(m,i) in M.ai" :key="i" class="bub" :class="m.me?'me':'ai'"><div class="att-row in" v-if="m.att&&m.att.length"><span v-for="a in m.att" :key="a.id" class="att" :class="{im:!!a.url}"><img v-if="a.url" :src="a.url" :alt="a.name"><template v-else><ic :n="KI(a.kind)" :s="18"></ic><span class="an">{{ a.name }}</span><span class="as">{{ KL(a.kind) }} · {{ a.sz }}</span></template></span></div><span v-if="m.t">{{ m.t }}</span><span v-else-if="m.me&&m.att">{{ m.att.length===1?'Priložený súbor':'Priložené súbory: '+m.att.length }}</span><div class="btns" v-if="m.acts&&m.acts.length"><button v-for="a in m.acts" :key="a[0]" class="btn btn-p btn-sm" @click="a[1]()">{{ a[0] }}</button></div></div></div>
  <div class="chips wrap mt" aria-label="Návrhy"><button class="chip" v-for="s in sug" :key="s" @click="ask(s)"><ic n="spark" :s="14"></ic>{{ s }}</button></div></template>
  <m-empty v-else icon="spark" t="AI asistent je vypnutý" s="Zapína ho administrátor v Nastaveniach › AI asistent."><button v-if="A.can('cfgEdit')" class="btn btn-p" @click="enable">Zapnúť AI asistenta</button></m-empty></div>
<div class="ai-add" v-if="on&&add" role="menu" aria-label="Pridať do chatu"><p class="sl" style="margin:0 0 6px">Pridať do chatu</p>
  <label class="mli" :class="{dis:full}" role="menuitem"><span class="lic"><ic n="camera" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">Odfotiť</span><span class="s">{{ full?'Priložených je už 10 súborov.':'Otvorí fotoaparát telefónu' }}</span></span><input type="file" accept="image/*" capture="environment" hidden :disabled="full" @change="files"></label>
  <label class="mli" :class="{dis:full}" role="menuitem"><span class="lic"><ic n="image" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">Fotky a videá</span><span class="s">{{ full?'Priložených je už 10 súborov.':'Z fotiek v telefóne' }}</span></span><input type="file" accept="image/*,video/*" multiple hidden :disabled="full" @change="files"></label>
  <label class="mli" :class="{dis:full}" role="menuitem"><span class="lic"><ic n="file" :s="22"></ic></span><span class="grow"><span class="t" style="display:block">Súbory</span><span class="s">{{ full?'Priložených je už 10 súborov.':'Dokument, zvuk alebo iný súbor z telefónu' }}</span></span><input type="file" multiple hidden :disabled="full" @change="files"></label>
  <p class="xs muted" style="padding:6px 2px 0">Najviac 10 súborov, každý do 100 MB.</p></div>
<div class="att-row pend" v-if="on&&att.length" role="list" aria-label="Prílohy"><span v-for="a in att" :key="a.id" class="att" :class="{im:!!a.url}" role="listitem"><img v-if="a.url" :src="a.url" :alt="a.name"><template v-else><ic :n="KI(a.kind)" :s="18"></ic><span class="an">{{ a.name }}</span><span class="as">{{ a.ext||KL(a.kind) }} · {{ a.sz }}</span></template><button class="ax" :aria-label="'Odstrániť prílohu '+a.name" @click="rm(a)"><ic n="x" :s="14"></ic></button></span></div>
<div class="sh-f" v-if="on" style="align-items:flex-end;gap:6px"><button class="ibtn plus" :class="{on:add}" :aria-expanded="String(add)" aria-label="Pridať do chatu: fotka, video alebo súbor" @click="add=!add"><ic :n="add?'x':'plus'" :s="24"></ic></button><textarea class="inp" rows="1" v-model="t" :placeholder="att.length?'Čo s prílohou? (nepovinné)':'Opýtajte sa…'" aria-label="Otázka pre AI asistenta" style="min-height:44px;max-height:110px" @keydown.enter.exact.prevent="ask()"></textarea><button class="btn btn-p" style="flex:none;width:52px;padding:0" aria-label="Odoslať" :aria-disabled="!t.trim()&&!att.length?'true':null" @click="ask()"><ic n="send" :s="20"></ic></button></div>`
  };
  M.openAi = () => { const c = M.aiCtx(); M.search = false; M.sh('sh-ai', { ctx: c }, 'AI asistent', 'Pomáha s: ' + c.l, true); };
})();
