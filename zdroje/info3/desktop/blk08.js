
/* Obsah: tabuľka v štýle wertyz-vue (Playlisty / Snímky / Vzory) + Galéria (obrázky, videá, zvuky). */
(function () {
  const VIEWS = (window.VIEWS = window.VIEWS || {});
  const hs = PV.hs;
  /* ---------- údaje galérie (podľa originálu Media.dc.html) ---------- */
  const SC = { Leto: 'sc8', Bus: 'sc1', Mesto: 'sc3', Hory: 'sc2', Park: 'sc4', Hal: 'sc7', Tram: 'sc5', Plagat: 'sc6' };
  const BASE = [
    ['leto', 'leto-akcia.jpg', 'img', 'Reklamy', 'Leto', null, [['Typ', 'Obrázok JPG'], ['Rozmer', '1080 × 864 px'], ['Veľkosť', '420 kB'], ['Nahral', 'M. Heglas, 14.10.2026']], 2, 0.4],
    ['bus', 'autobus.jpg', 'img', 'Reklamy', 'Bus', null, [['Typ', 'Obrázok JPG'], ['Rozmer', '1920 × 1280 px'], ['Veľkosť', '610 kB'], ['Nahral', 'M. Heglas, 02.10.2026']], 1, 0.6],
    ['mesto', 'namestie.jpg', 'img', 'Oznamy', 'Mesto', null, [['Typ', 'Obrázok JPG'], ['Rozmer', '1600 × 1200 px'], ['Veľkosť', '540 kB'], ['Nahral', 'J. Kováč, 28.09.2026']], 0, 0.5],
    ['hory', 'mala-fatra.jpg', 'img', 'Sezónne', 'Hory', null, [['Typ', 'Obrázok JPG'], ['Rozmer', '2048 × 1365 px'], ['Veľkosť', '880 kB'], ['Nahral', 'J. Kováč, 20.09.2026']], 1, 0.9],
    ['park', 'park.jpg', 'img', 'Sezónne', 'Park', null, [['Typ', 'Obrázok JPG'], ['Rozmer', '1600 × 1067 px'], ['Veľkosť', '470 kB'], ['Nahral', 'J. Kováč, 20.09.2026']], 0, 0.5],
    ['hal', 'halloween.png', 'img', 'Sezónne', 'Hal', null, [['Typ', 'Obrázok PNG'], ['Rozmer', '1080 × 1920 px'], ['Veľkosť', '1,2 MB'], ['Nahral', 'M. Heglas, 19.10.2026']], 1, 1.2],
    ['tram', 'spot-tram.mp4', 'vid', 'Reklamy', 'Tram', '0:20', [['Typ', 'Video MP4 · H.264'], ['Rozlíšenie', '1920 × 1080 px'], ['Dĺžka', '0:20'], ['Veľkosť', '14 MB'], ['Zvuk', 'áno']], 2, 14],
    ['lapse', 'mesto-timelapse.mp4', 'vid', 'Oznamy', 'Mesto', '0:45', [['Typ', 'Video MP4 · H.264'], ['Rozlíšenie', '1080 × 1920 px'], ['Dĺžka', '0:45'], ['Veľkosť', '38 MB'], ['Zvuk', 'nie']], 0, 38],
    ['gong', 'gong-hlasenie.mp3', 'aud', 'Zvukové hlásenia', null, '0:03', [['Typ', 'Zvuk MP3'], ['Dĺžka', '0:03'], ['Veľkosť', '48 kB'], ['Hlasitosť', 'zjednotená']], 4, 0.05],
    ['vyluka', 'vyluka-linka-5.mp3', 'aud', 'Zvukové hlásenia', null, '0:18', [['Typ', 'Zvuk MP3'], ['Dĺžka', '0:18'], ['Veľkosť', '290 kB'], ['Hlasitosť', 'zjednotená']], 1, 0.3],
    ['znelka', 'znelka-leto.mp3', 'aud', 'Reklamy', null, '0:12', [['Typ', 'Zvuk MP3'], ['Dĺžka', '0:12'], ['Veľkosť', '190 kB'], ['Hlasitosť', 'pôvodná']], 0, 0.2]
  ];
  const mkMedia = () => BASE.map(([id, name, t, f, sc, dur, props, nu, mb], k) => ({ id, name, t, f, sc, dur, props: props.map((x) => x.slice()), mb, uses: Array.from({ length: nu }, (_, i) => 1 + ((hs(id + i) + k * 37) % 409)), isNew: false, thumb: '' }));
  /* 14Q7: súbory partnera (m.by = meno účtu) – partner vidí v Galérii len svoje */
  const mk0 = mkMedia(); mk0.forEach((m) => { if (m.id === 'mesto' || m.id === 'lapse') m.by = 'Mesto Riečany'; });
  S.media = { items: mk0, folders: ['Reklamy', 'Oznamy', 'Sezónne', 'Zvukové hlásenia'] };
  A.sndSec = (id) => { const m = S.media.items.find((x) => x.id === id); const d = ((m && m.dur) || '0:10').split(':'); return +d[0] * 60 + +d[1]; };
  A.sndDur = (id) => { const s = A.sndSec(id); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  A.mediaBg = (id) => { const m = S.media.items.find((x) => x.id === id); if (!m) return PV.scene('sc1'); return m.thumb ? `url('${m.thumb}')` : PV.scene(SC[m.sc] || 'sc6'); };
  A.fmtMB = (mb) => (mb >= 1024 ? String(Math.round(mb / 1024 * 10) / 10).replace('.', ',') + ' GB' : mb >= 1 ? String(Math.round(mb * 10) / 10).replace('.', ',') + ' MB' : Math.round(mb * 1000) + ' kB');
  A.mediaUsed = () => S.media.items.reduce((a, m) => a + m.mb, 0);
  A.mediaOf = (t) => S.media.items.filter((m) => m.t === t);
  const TL = { img: 'Obrázok', vid: 'Video', aud: 'Zvuk' };
  const wave = (id) => { let s = ''; for (let i = 0; i < 40; i++) { const h = 8 + (hs(id + i) % 40); s += `<rect x="${i * 5 + 1}" y="${25 - h / 2}" width="3" height="${h}" rx="1.500" fill="#B58BE0"/>`; } return `<svg viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`; };

  window.COMPS.MediaThumb = {
    props: { m: Object },
    computed: { bg() { const m = this.m; return m.thumb ? `url('${m.thumb}')` : m.sc ? PV.scene(SC[m.sc] || 'sc1') : ''; }, w() { return wave(this.m.id); } },
    template: `<div class="mthumb" :class="'mtype-'+m.t"><div class="mt-img" v-if="m.t!=='aud'" :style="{backgroundImage:bg}"></div><div class="mt-wave" v-else v-html="w"></div><span class="mt-badge" :class="'b-'+m.t">{{ m.isNew?'NOVÉ':{img:'Obrázok',vid:'Video',aud:'Zvuk'}[m.t] }}</span><span class="mt-dur" v-if="m.dur">{{ m.dur }}</span><span class="mt-play" v-if="m.t==='vid'" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5l12 7-12 7z" fill="#fff"/></svg></span></div>`
  };

  VIEWS['v-library'] = {
    data() {
      const c = S.ctx.lib || {};
      return { seg: A.LIBSEG.includes(S.r.arg) ? S.r.arg : (A.LIBSEG.includes(c.seg) ? c.seg : 'playlisty'), hl: null, size: 'all', st: 'all', type: 'all', pt: 'all', use: c.use || 'all', sortK: 'name', sortD: 1, q: c.q || '', page: 1, per: 25, sel: null, simOn: false, load: false, delc: false,
        gf: 'all', gt: 'all', gunused: false, gsort: 'new', gsel: null, gdel: false, play: false, pos: 0, up: false, upq: [], upFolder: 'all', upDone: false, upOpt: { shrink: true, volume: true }, send: null, newF: '', newFErr: '', addF: false, drag: false };
    },
    created() { const sd = (S.ctx.lib || {}).send; delete S.ctx.lib; S.libSeg = this.seg; this.fixHash(); this.consumeSaved(); if (sd && A.isPartner() && S.slides[sd - 1]) this.$nextTick(() => this.sendOpen(S.slides[sd - 1], 'slide')); }, /* 14Q7: z editora snímky partnera – rovno dialóg Poslať na schválenie */
    beforeUnmount() { clearTimeout(this._hl); },
    computed: {
      usedSizes() { S.v; return A.usedSizes(); },
      routeSeg() { return S.r.name === 'obsah' ? (A.LIBSEG.includes(S.r.arg) ? S.r.arg : 'playlisty') : null; }, /* 14g2 (A07): záložka = adresa (#obsah, #obsah-snimky, …) */
      isG() { return this.seg === 'galeria'; },
      raw() {
        S.v; const nq = A.nrm(this.q); let a;
        if (this.seg === 'playlisty') {
          a = this.plBase; if (this.pt !== 'all') a = a.filter((p) => !!p.touch === (this.pt === 'touch')); /* 14O1 (rozh. 70): typ playlistu */
        } else if (this.seg === 'snimky') {
          a = S.slides.filter((p) => !p.del && A.slOk(p));
          if (this.size !== 'all') a = a.filter((p) => A.szHas(p, this.size));
          if (this.type !== 'all') { const ts = (D.MENU.find((t) => t.id === this.type) || {}).of || [this.type]; a = a.filter((p) => Object.values(p.sections).some((s) => s && ts.includes(s.type))); } /* 14N3: Cestovné poriadky = odchody, poriadky aj detail linky */
          if (this.use === 'unused') a = a.filter((p) => !A.slideUse(p.id).length);
          if (this.use === 'tpl') a = a.filter((p) => p.template);
          if (this.use === 'touch') a = a.filter((p) => p.touch);
        } else if (this.seg === 'vzory') {
          a = S.patterns.filter((p) => !p.del);
          if (this.use === 'unused') a = a.filter((p) => !A.patUse(p.id).length);
          if (this.use === 'touch') a = a.filter((p) => p.touch);
        } else a = [];
        return nq ? A.find(a, this.q, 2000) : a;
      },
      /* 14O1: playlisty po filtroch veľkosti, stavu a použitia (bez typu) – základ pre počty pri filtri Typ */
      plBase() {
        S.v; let a = S.playlists.filter((p) => !p.del && A.plOk(p));
        if (this.size !== 'all') a = a.filter((p) => A.szHas(p, this.size));
        if (this.st !== 'all') a = a.filter((p) => A.plState(p) === this.st);
        if (this.use === 'unused') a = a.filter((p) => !p.def && !A.plAssigns(p.id).length);
        if (this.use === 'expiring') a = a.filter((p) => A.plAssigns(p.id).some((x) => x.to && x.to > Date.now() && x.to - Date.now() < 7 * 864e5));
        return a;
      },
      /* počty pri voľbách Typ = koľko riadkov by tabuľka ukázala pri tej voľbe (s ostatnými filtrami aj hľadaním) */
      ptc() { const a = A.nrm(this.q) ? A.find(this.plBase, this.q, 2000) : this.plBase; const t = a.filter((p) => p.touch).length; return { all: a.length, touch: t, static: a.length - t }; },
      cols() {
        const s = this.seg;
        if (s === 'playlisty') return [['th', '', 0], ['name', 'Názov', 1], ['size', 'Displej', 1], ['typ', 'Typ', 1], ['n', 'Snímok', 1], ['dur', 'Slučka', 1], ['st', 'Stav', 1], ['pl', 'Miest', 1]];
        if (s === 'snimky') return [['th', '', 0], ['name', 'Názov', 1], ['pat', 'Rozloženie', 1], ['size', 'Displej', 1], ['sec', 'Sekcie', 0], ['use', 'Použitie', 1], ['upd', 'Upravené', 1]];
        return [['th', '', 0], ['name', 'Názov', 1], ['zones', 'Zón', 1], ['touch', 'Typ', 1], ['use', 'Používa', 1]];
      },
      val() {
        const s = this.seg, k = this.sortK;
        return (x) => {
          if (k === 'name') return x.name.toLowerCase();
          if (s === 'playlisty') return { size: x.size, typ: x.touch ? 'Dotykový' : 'Nedotykový', n: A.plItems(x).length, dur: A.plSecs(x), st: A.plState(x), pl: A.plAssigns(x.id).length }[k];
          if (s === 'snimky') return { pat: S.patterns[x.patternId - 1].name, size: x.size, use: A.slideUse(x.id).length, upd: x.updated }[k];
          return { zones: x.zones.length, touch: x.touch ? 1 : 0, use: A.patUse(x.id).length }[k];
        };
      },
      items() { const v = this.val, d = this.sortD; const a = this.raw.slice(); if (A.nrm(this.q) && this.sortK === 'name' && this.sortD === 1 && !this._manual) return a; return a.sort((x, y) => { const p = v(x), q = v(y); return (typeof p === 'string' ? p.localeCompare(q, 'sk') : p - q) * d; }); },
      pg() { return this.items.slice((this.page - 1) * this.per, this.page * this.per); },
      counts() { S.v; return { playlisty: S.playlists.filter((x) => !x.del && A.plOk(x)).length, snimky: S.slides.filter((x) => !x.del && A.slOk(x)).length, vzory: S.patterns.filter((x) => !x.del).length, galeria: this.gItems.length }; },
      /* 14Q7: záložky, akcie a súbory podľa účtu */
      tabs() { return [['playlisty', 'Playlisty'], ['snimky', 'Snímky'], ['vzory', 'Rozloženia'], ['galeria', 'Galéria']].filter((t) => A.hashOk(A.libHash(t[0]))); },
      gItems() { S.v; return A.isPartner() ? S.media.items.filter((m) => m.by === S.me.name) : S.media.items; },
      canNew() { return this.isG ? A.can('media') : A.hashOk({ playlisty: 'studio-new', snimky: 'snimka-new', vzory: 'vzor-new' }[this.seg]); },
      newWhy() { return this.canNew ? '' : { playlisty: 'Nový playlist smie vytvoriť moderátor alebo administrátor.', snimky: 'Novú snímku smie vytvoriť editor, moderátor alebo administrátor.', vzory: 'Rozloženia upravuje editor, moderátor alebo administrátor.', galeria: 'Súbory smie nahrávať editor, moderátor alebo administrátor.' }[this.seg]; },
      canEdit() { return !!this.cur && A.hashOk({ playlisty: 'studio-', snimky: 'snimka-', vzory: 'vzor-' }[this.seg] + this.cur.id); },
      /* zmazanie by zasiahlo obsah, ktorý účet nevidí (priradenia na cudzích miestach, cudzie playlisty) → zablokované s vysvetlením, nič sa potichu neodstráni */
      delWhy() { const c = this.cur; if (!c || !A.scoped()) return ''; if (this.seg === 'playlisty' && S.assignments.some((a) => a.pl === c.id && !A.placeOk(a.place))) return 'Playlist beží aj na miestach, ktoré nemáte pridelené. Zmazať ho môže administrátor.'; if (this.seg === 'snimky' && S.playlists.some((p) => !p.del && !A.plOk(p) && p.slides.some((x) => x.slide === c.id))) return 'Snímka je aj v playlistoch, ktoré nevidíte. Zmazať ju môže administrátor.'; return ''; },
      sendAreas() { S.v; return A.isPartner() ? A.partInfo().areas : []; },
      sendWhy() { const s = this.send; if (!s) return []; const a = this.sendAreas.find((x) => x.k === s.k); if (!a) return []; const o = A.qLim(Object.assign({ g: a.id }, s.q)); const n = S.share.q.filter((q) => q.g === a.id).length; if (n >= a.limits.n) o.push('na schválenie už čaká ' + n + ' z najviac ' + a.limits.n + ' snímok'); return o; },
      newLabel() { return { playlisty: 'Nový playlist', snimky: 'Nová snímka', vzory: 'Nové rozloženie', galeria: 'Nahrať súbory' }[this.seg]; },
      useOpts() { return this.seg === 'playlisty' ? [['all', 'Všetky'], ['unused', 'Nepoužité'], ['expiring', 'Expiruje do 7 dní']] : this.seg === 'snimky' ? [['all', 'Všetky'], ['unused', 'Nepoužité'], ['tpl', 'Na kopírovanie'], ['touch', 'Dotykové']] : [['all', 'Všetky'], ['unused', 'Nepoužité'], ['touch', 'Dotykové']]; },
      cur() { return this.sel ? (this.seg === 'playlisty' ? S.playlists[this.sel - 1] : this.seg === 'snimky' ? S.slides[this.sel - 1] : S.patterns[this.sel - 1]) : null; },
      shUse() { S.v; return this.seg === 'vzory' && this.cur ? A.patShares(this.cur.id) : []; }, /* 14S4 (rozh. 122): rozloženie používa zdieľanie – zmazanie je zablokované */
      use2() { S.v; if (!this.cur) return []; return this.seg === 'playlisty' ? [...new Set(A.plAssigns(this.cur.id).map((a) => a.place))].map((id) => D.PBY[id]) : this.seg === 'snimky' ? A.slideUse(this.cur.id) : A.patUse(this.cur.id); },
      /* galéria */
      gall() { const nq = A.nrm(this.q); let a = this.gItems.filter((m) => (this.gf === 'all' || m.f === this.gf) ); const byT = a; a = a.filter((m) => (this.gt === 'all' || m.t === this.gt) && (!this.gunused || !m.uses.length) && (!nq || A.nrm(m.name + ' ' + m.f).includes(nq))); const s = this.gsort; return a.slice().sort((x, y) => s === 'name' ? x.name.localeCompare(y.name, 'sk') : s === 'size' ? y.mb - x.mb : s === 'used' ? y.uses.length - x.uses.length : (y.isNew ? 1 : 0) - (x.isNew ? 1 : 0)); },
      gtc() { const a = this.gItems.filter((m) => this.gf === 'all' || m.f === this.gf); return { all: a.length, img: a.filter((m) => m.t === 'img').length, vid: a.filter((m) => m.t === 'vid').length, aud: a.filter((m) => m.t === 'aud').length }; },
      gcur() { return this.gsel ? S.media.items.find((m) => m.id === this.gsel) : null; },
      cloud() { const sz = S.cfg.cloud.sz, used = A.mediaUsed(); return { sz, used, pct: Math.min(100, Math.max(1, Math.round(used / sz * 100))), over: used / sz > 0.8 }; },
      upBad() { return this.upq.some((x) => !x.ok); }
    },
    /* 14f2 (B F1): dialóg Nahrať súbory: pasca fokusu (Tab ostáva vnútri), fokus na výber súborov, Esc zatvorí, fokus sa vráti na tlačidlo, z ktorého sa otvoril */
    unmounted() { this._ut && this._ut(); },
    watch: { routeSeg(v) { if (v && v !== this.seg) this.seg = v; }, up(v) { if (v) this.$nextTick(() => { const b = this.$refs.upbox; if (!b) return; this._ut = A.trap(b, () => { this.up = false; }, A.lastOut); const f = b.querySelector('.drop input'); f && f.focus(); }); else if (this._ut) { this._ut(); this._ut = null; } }, seg() { S.libSeg = this.seg; this.flash(); this.page = 1; this.sel = null; this.gsel = null; this.st = 'all'; this.type = 'all'; this.use = 'all'; this.size = 'all'; this.q = ''; this.sortK = 'name'; this.sortD = 1; }, size() { this.page = 1; }, q() { this.page = 1; }, st() { this.page = 1; }, type() { this.page = 1; }, use() { this.page = 1; }, per() { this.page = 1; } },
    methods: {
      /* 14g2 (A07): adresa zodpovedá záložke (aj keď sa sem prišlo cez S.ctx.lib bez argumentu) */
      fixHash() { const want = A.libHash(this.seg), arg = want.slice(6); if (S.r.name === 'obsah' && S.r.arg !== arg && !(S.r.arg === 'playlisty' && !arg)) { try { history.replaceState(null, '', '#' + want); } catch (e) { /* bez adresy */ } S.r = { name: 'obsah', arg }; } },
      /* 14g2 (A11/A02): po uložení v editore (S.justSaved = { kind: 'pl', id }) sa riadok nájde na svojej strane, zvýrazní a po chvíli zhasne */
      consumeSaved() { const j = S.justSaved; if (!j) return; S.justSaved = null; if (({ pl: 'playlisty', sn: 'snimky', vz: 'vzory' })[j.kind] !== this.seg) return; const i = this.items.findIndex((x) => x.id === j.id); if (i < 0) return; this.page = Math.floor(i / this.per) + 1; this.hl = j.id; setTimeout(() => { const e = this.$el && this.$el.querySelector && this.$el.querySelector('tr.just'); if (e && e.scrollIntoView) e.scrollIntoView({ block: 'center' }); }, 140); /* až po A.go → toTop (60 ms) */ this._hl = setTimeout(() => { this.hl = null; }, 4500); },
      flash() { this.load = true; clearTimeout(this._f); this._f = setTimeout(() => (this.load = false), 300); },
      sortBy(k) { this._manual = true; if (this.sortK === k) this.sortD = -this.sortD; else { this.sortK = k; this.sortD = 1; } this.page = 1; },
      ariaSort(k) { return this.sortK === k ? (this.sortD === 1 ? 'ascending' : 'descending') : 'none'; },
      open(x) { this.sel = x.id; this.delc = false; },
      usage(x) { return this.seg === 'playlisty' ? A.plAssigns(x.id).length : this.seg === 'snimky' ? A.slideUse(x.id).length : A.patUse(x.id).length; },
      edit() { A.go({ playlisty: 'studio-', snimky: 'snimka-', vzory: 'vzor-' }[this.seg] + this.cur.id); },
      dup() { if (!A.save()) return A.fail('Kópiu', () => this.dup()); const c = this.cur; const arr = this.seg === 'playlisty' ? S.playlists : this.seg === 'snimky' ? S.slides : S.patterns; const n = Object.assign(A.clone(c), { id: arr.length + 1, name: c.name + ' (kópia)', def: false, del: false }); arr.push(n); S.v++; A.toast('Vytvorila sa kópia „' + c.name.slice(0, 40) + '“.'); this.sel = n.id; },
      def() { const c = this.cur; const old = S.playlists.find((p) => p.def); S.playlists.forEach((p) => (p.def = false)); c.def = true; S.v++; A.toast('Predvolený playlist je teraz „' + c.name.slice(0, 40) + '“.', { undo: () => { c.def = false; old.def = true; S.v++; } }); },
      del() { const c = this.cur; if ((this.seg === 'vzory' && (this.use2.length || this.shUse.length)) || this.delWhy) return; if (!A.save()) { this.delc = false; return A.fail('Zmazanie', () => { this.delc = true; this.del(); }); } c.del = true; let gone = []; const hit = []; if (this.seg === 'playlisty') { gone = S.assignments.filter((a) => a.pl === c.id); gone.forEach((a) => S.assignments.splice(S.assignments.indexOf(a), 1)); } if (this.seg === 'snimky') S.playlists.forEach((p) => [p.slides].concat(Object.values(p.dsl || {})).forEach((a) => { const i = a.findIndex((x) => x.slide === c.id); if (i >= 0) hit.push([a, a.splice(i, 1)[0], i]); })); /* 14Q5: aj snímky ďalších displejov */ S.v++; this.sel = null; this.delc = false; A.toast('Zmazané: „' + c.name.slice(0, 40) + '“.', { undo: () => { c.del = false; gone.forEach((a) => S.assignments.push(a)); hit.forEach(([a, x, i]) => a.splice(i, 0, x)); S.v++; } }); },
      /* 14Q7 – účet partnera: Poslať na schválenie (súbor Galérie alebo snímka) → Zdieľanie › Na schválenie */
      sendOpen(x, kind) { const m = kind === 'media'; const dur = m ? (x.t === 'img' ? 0 : this.dsec(x)) : 15; this.send = { k: (this.sendAreas[0] || {}).k || '', title: x.name, q: { title: x.name, type: m ? (x.t === 'vid' ? 'video ' + x.dur : x.t === 'aud' ? 'zvuk ' + x.dur : 'obrázok ' + ((x.props.find((p) => p[0] === 'Rozmer') || [])[1] || '')) : 'snímka 0:15', dur, snd: m && x.t === 'aud', txt: x.name, ref: (m ? 'm:' : 's:') + x.id, kinds: m ? undefined : [...new Set(Object.values(x.sections || {}).filter((q) => q && q.type !== 'header' && q.type !== 'footer').map((q) => (q.type === 'video' ? 'vid' : q.type === 'text' ? 'text' : 'img')))] } }; }, /* 14S4: druhy sekcií snímky pre limity zdieľania */
      sendGo() { const s = this.send, a = this.sendAreas.find((x) => x.k === s.k); if (!a) return; if (!A.save()) return A.fail('Poslať na schválenie', () => this.sendGo()); const q = A.partSend(Object.assign({ g: a.id }, s.q)); this.send = null; A.toast(a.appr ? 'Obsah „' + q.title + '“ je poslaný na schválenie. Správca dostane upozornenie.' : 'Obsah „' + q.title + '“ je poslaný a zobrazí sa vo vašej ploche.', a.appr ? { undo: () => { const i = S.share.q.indexOf(q); if (i >= 0) S.share.q.splice(i, 1); S.v++; }, label: 'Vziať späť' } : {}); },
      newItem() { if (!this.canNew) return; if (this.isG) { this.openUp(); return; } A.go({ playlisty: 'studio-new', snimky: 'snimka-new', vzory: 'vzor-new' }[this.seg]); },
      useOn() { if (this.seg === 'playlisty') A.wizStart({ pl: this.cur.id }); else A.wizStart({ slide: this.cur.id }); },
      /* 14h1: snímky playlistu bez zobrazenia pre niektorú jeho veľkosť */
      plMiss(p) { return p.slides.filter((x) => A.itSl(x) && S.slides[A.itSl(x) - 1] && A.szMiss(S.slides[A.itSl(x) - 1], p).length).length; },
      secs(s, sub) { return [...new Set(Object.values(s.sections).filter((x) => x && !['header', 'footer'].includes(x.type)).map((x) => { const t = D.TYPE[x.type] || { name: x.type === 'text' ? 'Text' : 'Čas' }; return t.name + (sub && t.sub ? ' (' + t.sub + ')' : ''); }))]; }, /* 14N3: Cestovné poriadky jedným názvom, v detaile s druhom v zátvorke */
      cs(x) { return A.curSlide(x, 0) || null; },
      resetF() { this.q = ''; this.size = 'all'; this.st = 'all'; this.use = 'all'; this.type = 'all'; this.pt = 'all'; },
      /* galéria */
      gopen(m) { this.gsel = m.id; this.play = false; this.pos = 0; this.gdel = false; },
      gUseText(m) { return m.uses.length ? m.uses.length + '× v snímkach' : 'nepoužité'; },
      gMeta(m) { return m.f + ' · ' + (m.props.find((p) => ['Rozmer', 'Rozlíšenie', 'Dĺžka'].includes(p[0])) || ['', ''])[1]; },
      togglePlay() { this.play = !this.play; clearInterval(this._p); if (this.play) { const tot = this.dsec(this.gcur); this._p = setInterval(() => { this.pos += 0.5; if (this.pos >= tot) { this.pos = 0; this.play = false; clearInterval(this._p); } }, 500); } },
      dsec(m) { const d = (m && m.dur || '0:10').split(':'); return +d[0] * 60 + +d[1]; },
      ptxt(s) { return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); },
      gdelete() { if (!A.save()) { this.gdel = false; return A.fail('Zmazanie súboru', () => { this.gdel = true; this.gdelete(); }); } const m = this.gcur; const i = S.media.items.indexOf(m); S.media.items.splice(i, 1); this.gsel = null; this.gdel = false; A.toast('Súbor „' + m.name + '“ je zmazaný.', { undo: () => S.media.items.splice(i, 0, m) }); },
      delText(m) { return (m.uses.length ? 'Súbor je použitý v ' + A.n(m.uses.length, 'snimka') + ' (' + m.uses.slice(0, 3).map((id) => S.slides[id - 1].name).join(', ') + (m.uses.length > 3 ? ' a ďalších' : '') + '). Po zmazaní v nich zostane prázdna sekcia. Zvážte radšej „Nahradiť súbor“.' : 'Súbor nie je použitý v žiadnej snímke. Zmazanie sa nedá vrátiť.') + (A.sndFileNote ? A.sndFileNote(m.id) : ''); /* 14Q2: súbor použitý vo Zvukoch – upozornenie s počtom */ },
      replaceFile(ev) { const f = ev.target.files[0]; ev.target.value = ''; if (!f) return; const m = this.gcur; const k = this.kind(f); if (k !== m.t) { A.toast('Nahradiť sa dá len súbor rovnakého druhu (' + TL[m.t].toLowerCase() + ').', { kind: 'err' }); return; } const v = this.check(f); if (v) { A.toast(v, { kind: 'err' }); return; } m.name = f.name; m.mb = Math.max(0.01, f.size / 1048576); m.props = m.props.map((p) => (p[0] === 'Veľkosť' ? ['Veľkosť', A.fmtMB(m.mb)] : p[0] === 'Nahral' ? ['Nahral', A.meShort() + ', dnes'] : p)); A.toast('Súbor je nahradený. Zostáva použitý v ' + A.n(m.uses.length, 'snimka') + '.'); },
      dl() { A.toast('Prototyp: sťahovanie súborov nie je v ukážke dostupné.', { kind: 'info' }); },
      kind(f) { const n = f.name.toLowerCase(), t = f.type; if (/^image\//.test(t) || /\.(jpe?g|png|webp|pdf)$/.test(n)) return 'img'; if (/^video\//.test(t) || /\.(mp4|webm)$/.test(n)) return 'vid'; if (/^audio\//.test(t) || /\.(mp3|wav|ogg)$/.test(n)) return 'aud'; return ''; },
      check(f) { const k = this.kind(f), mb = f.size / 1048576; if (!k) return 'Tento typ súboru nie je podporovaný. Použite JPG, PNG, WEBP, PDF, MP4, WEBM, MP3, WAV alebo OGG.'; if (k === 'vid' && mb > 200) return 'Súbor je väčší ako 200 MB. Zmenšite ho alebo exportujte vo Full HD.'; if (k !== 'vid' && mb > 20) return 'Súbor je väčší ako 20 MB. Zmenšite ho a skúste znova.'; return ''; },
      openUp() { this.up = true; this.upq = []; this.upDone = false; this.upFolder = this.gf === 'all' ? '' : this.gf; },
      pickFiles(ev) { const fs = [...(ev.target.files || ev.dataTransfer.files || [])]; if (ev.target.value !== undefined) ev.target.value = ''; this.addQ(fs); },
      dropFiles(ev) { this.drag = false; if (!this.up) this.openUp(); this.addQ([...ev.dataTransfer.files]); },
      addQ(fs) { fs.forEach((f) => { const e = this.check(f); this.upq.push({ f, name: f.name, kind: this.kind(f), size: A.fmtMB(f.size / 1048576), ok: !e, msg: e || 'Pripravené na nahratie', done: false }); }); this.upDone = false; },
      async doUpload() {
        if (this.upDone) { this.up = false; return; }
        let n = 0;
        for (const x of this.upq) {
          if (!x.ok || x.done) continue; const f = x.f; let thumb = ''; if (x.kind === 'img' && f.size < 3e6 && /^image\//.test(f.type)) thumb = await new Promise((r) => { const rd = new FileReader(); rd.onload = () => r(rd.result); rd.onerror = () => r(''); rd.readAsDataURL(f); });
          const mb = Math.max(0.01, f.size / 1048576); const id = 'u' + A.uid(); const t = x.kind;
          S.media.items.unshift({ id, name: f.name, t, f: this.upFolder || '', sc: t === 'aud' ? null : 'Plagat', dur: t === 'img' ? null : '0:15', props: [['Typ', TL[t] + ' ' + (f.name.split('.').pop() || '').toUpperCase()], ...(t === 'img' ? [['Rozmer', this.upOpt.shrink ? 'zmenšené na 1080 × 1920 px' : 'pôvodný']] : []), ['Veľkosť', A.fmtMB(mb)], ['Nahral', A.meShort() + ', dnes']], mb, uses: [], isNew: true, thumb, by: A.meName() });
          x.done = true; x.msg = 'Nahrané' + (t === 'img' && this.upOpt.shrink ? ' · zmenšené pre displeje' : '') + (t === 'aud' && this.upOpt.volume ? ' · hlasitosť zjednotená' : ''); n++;
        }
        this.upDone = true; if (n) A.toast('Nahraté súbory: ' + n + '.');
      },
      addFolder() { const n = this.newF.trim(); if (!n || S.media.folders.some((f) => f.toLowerCase() === n.toLowerCase())) { this.newFErr = n ? 'Priečinok s týmto názvom už existuje.' : 'Zadajte názov priečinka.'; this.$nextTick(() => { const i = this.$el.querySelector('.newf input'); i && i.focus(); }); return; } /* 14g2 (B F08): po chybe fokus na pole */ if (!A.save()) return A.fail('Priečinok', () => this.addFolder()); S.media.folders.push(n); this.gf = n; this.newF = ''; this.newFErr = ''; this.addF = false; A.toast('Priečinok „' + n + '“ je vytvorený.'); },
      TL_(t) { return TL[t]; },
      openUse(id) { this.gsel = null; A.go('snimka-' + id); }
    },
    template: `
<div class="lib" @dragover.prevent="isG&&A.can('media')&&(drag=true)" @dragleave.self="drag=false" @drop.prevent="isG&&A.can('media')&&dropFiles($event)">
  <div class="tabs2" role="tablist" aria-label="Druh obsahu" @keydown="A.tabKeys($event)"><button v-for="t in tabs" :key="t[0]" role="tab" aria-controls="tp-main" :tabindex="seg===t[0]?0:-1" :aria-label="S.listErr?t[1]:t[1]+', '+counts[t[0]]" :aria-selected="seg===t[0]" :class="{on:seg===t[0]}" @click="A.go(A.libHash(t[0]))">{{ t[1] }}<small v-if="!S.listErr">{{ counts[t[0]] }}</small></button></div>
  <div class="lib-card" role="tabpanel" id="tp-main">
    <div class="lib-bar">
      <div class="search-in grow-s"><ic n="search" :s="16"></ic><input class="inp" type="search" v-model="q" :placeholder="{playlisty:'Hľadať playlist',snimky:'Hľadať snímku',vzory:'Hľadať rozloženie',galeria:'Hľadať súbor'}[seg]" aria-label="Hľadať v knižnici"></div>
      <div class="grow"></div>
      <span class="why q7-why" id="lib-new-why" v-if="newWhy" role="status">{{ newWhy }}</span><button class="btn btn-green" id="lib-new" :aria-disabled="canNew?null:'true'" :aria-describedby="canNew?null:'lib-new-why'" @click="newItem"><ic :n="isG?'upload':'plus'" :s="18"></ic>{{ newLabel }}</button>
    </div>
    <template v-if="!isG">
    <div class="filterbar" role="group" aria-label="Filtre" v-if="counts[seg]">
      <div class="fgrp" v-if="seg!=='vzory'"><span class="fl" id="fl-s">Veľkosť displeja</span><div class="chips" role="group" aria-labelledby="fl-s"><button v-for="s in ['all',...usedSizes]" :key="s" class="chip sm" :class="{on:size===s}" :aria-pressed="size===s" @click="size=s">{{ s==='all'?'Všetky':s }}</button></div></div>
      <div class="fgrp" v-if="seg==='playlisty'"><span class="fl" id="fl-pt">Typ</span><div class="chips" role="group" aria-labelledby="fl-pt" id="lib-pt"><button v-for="t in [['all','Všetky'],['touch','Dotykové'],['static','Nedotykové']]" :key="t[0]" type="button" class="chip sm" :class="{on:pt===t[0]}" :aria-pressed="String(pt===t[0])" :data-pt="t[0]" @click="pt=t[0]">{{ t[1] }} ({{ A.num(ptc[t[0]]) }})</button></div></div>
      <label class="fgrp" v-if="seg==='playlisty'"><span class="fl">Stav</span><select class="inp sel sm" v-model="st"><option v-for="s in [['all','Všetky stavy'],['run','Beží'],['none','Nepriradené'],['planned','Naplánované'],['expired','Expirované'],['notup','Čaká na zverejnenie']]" :key="s[0]" :value="s[0]">{{ s[1] }}</option></select></label>
      <label class="fgrp" v-if="seg==='snimky'"><span class="fl">Typ sekcie</span><select class="inp sel sm" v-model="type"><option value="all">Všetky typy</option><option v-for="t in D.MENU" :key="t.id" :value="t.id">{{ t.name }}</option></select></label>
      <label class="fgrp"><span class="fl">Použitie</span><select class="inp sel sm" v-model="use"><option v-for="s in useOpts" :key="s[0]" :value="s[0]">{{ s[1] }}</option></select></label>
    </div>
    <div class="res-row" v-if="counts[seg]"><span aria-live="polite" v-if="!S.listErr">Počet výsledkov: <b>{{ A.num(items.length) }}</b></span><span class="ht-row" v-if="seg==='playlisty'"><help-tip :terms="['predvoleny','koncept','nasadit','zverejnit']" label="Pojmy v zozname playlistov"></help-tip></span><span class="ht-row" v-else-if="seg==='vzory'"><help-tip term="vzor"></help-tip></span><div class="grow"></div><label class="sortl" v-if="!S.listErr"><span>Na stranu</span><select class="inp sel sm" v-model.number="per" aria-label="Počet riadkov na stranu"><option :value="10">10</option><option :value="25">25</option><option :value="50">50</option></select></label></div>
    <error-state v-if="S.listErr" title="Obsah sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Vaše playlisty, snímky a rozloženia sa nezmenili.</error-state>
    <loading-state v-else-if="load||S.listBusy" :n="6" kind="row"></loading-state>
    <empty-state v-else-if="!counts[seg]" id="lib-empty0" icon="layers" :title="{playlisty:'Zatiaľ nemáte žiadny playlist',snimky:'Zatiaľ nemáte žiadnu snímku',vzory:'Zatiaľ nemáte žiadne rozloženie'}[seg]" :text="{playlisty:'Playlist je poradie snímok, ktoré sa striedajú na displeji. Vytvorte prvý a zverejnite ho na miestach.',snimky:'Snímka je jedna obrazovka obsahu. Vytvorte prvú a pridajte ju do playlistu.',vzory:'Rozloženie určuje, ako sa displej delí na sekcie. Vytvorte prvé rozloženie.'}[seg]" :action="newLabel" @action="newItem"></empty-state>
    <empty-state v-else-if="!items.length" icon="search" title="Nič sa nenašlo" :q="q.trim()" text="Zmeňte filter alebo hľadaný výraz." @reset="resetF"></empty-state>
    <div class="table-wrap flat" v-else><table class="wt lib-t" :class="'s-'+seg"><thead><tr><th v-for="c in cols" :key="c[0]" :aria-sort="c[2]?ariaSort(c[0]):null"><button v-if="c[2]" class="th-b" @click="sortBy(c[0])">{{ c[1] }}<ic :n="sortK===c[0]?(sortD===1?'chu':'chd'):'chd'" :s="14" :class="{dim:sortK!==c[0]}"></ic></button><template v-else><span :class="{sr:!c[1]}">{{ c[1] || 'Náhľad' }}</span></template></th></tr></thead>
      <tbody><tr v-for="x in pg" :key="x.id" class="rowp" :class="{sel:sel===x.id,just:hl===x.id}" @click="open(x)">
        <td class="td-th"><div class="tthumb" :class="{pat:seg==='vzory','q5-ledth':seg!=='vzory'&&!!A.ledOf(x)}"><pl-thumb v-if="seg==='playlisty'" :pl="x" :slide="cs(x)" :size="x.size"></pl-thumb><div class="dwrap" aria-hidden="true" v-else-if="seg==='snimky'"><disp :slide="x" :size="x.size"></disp></div><span v-else class="pt-th" v-html="PV.patThumb(x)"></span></div></td>
        <td class="ell-td td-n"><button class="linkbtn nm" :title="x.name" @click.stop="open(x)">{{ x.name }}</button><span class="badge-i" v-if="x.def"><ic n="star" :s="12"></ic>Predvolený</span><span class="badge-i dk" v-if="x.touch&&seg!=='playlisty'"><ic n="grid" :s="12"></ic>Dotykový</span><span class="badge-i" v-if="x.template"><ic n="copy" :s="12"></ic>Na kopírovanie</span><span class="badge-i" v-if="seg==='playlisty'&&x.draft"><ic n="edit" :s="12"></ic>Koncept</span></td>
        <template v-if="seg==='playlisty'"><td class="nw">{{ A.szTxt(x) }}<span class="q5-scope" v-if="A.plScope(x)">{{ A.plScope(x) }}</span><span class="q5-led" v-if="A.ledOf(x)">LED</span></td><td class="nw td-typ"><span class="typ-t" :class="{dk:x.touch}"><ic :n="x.touch?'grid':'monitor'" :s="14"></ic>{{ x.touch ? 'Dotykový' : 'Nedotykový' }}</span></td><td class="nw tab">{{ A.plItems(x).length }}</td><td class="nw tab">{{ A.dur(A.plSecs(x)) }}</td><td><st :k="A.plState(x)"></st></td><td class="nw tab">{{ usage(x) }}</td></template>
        <template v-else-if="seg==='snimky'"><td class="ell-td"><span class="ell" :title="S.patterns[x.patternId-1].name">{{ S.patterns[x.patternId-1].name }}</span></td><td class="nw">{{ A.szTxt(x) }}<span class="q5-led" v-if="A.ledOf(x)">LED</span></td><td class="ell-td"><span class="ell" :title="secs(x).join(', ')">{{ secs(x).join(', ') || '–' }}</span></td><td class="nw">{{ usage(x) ? 'v '+A.n(usage(x),'playlist') : 'nepoužitá' }}</td><td class="nw">{{ A.fmtD(x.updated) }}</td></template>
        <template v-else><td class="nw tab">{{ x.zones.length }}</td><td class="nw">{{ x.touch ? 'Dotykový' : 'Nedotykový' }}</td><td class="nw">{{ usage(x) ? A.n(usage(x),'snimka') : 'nepoužitý' }}</td></template>
      </tr></tbody></table></div>
    <div class="tfoot-i" v-if="items.length&&!S.listErr"><span class="sm">Zobrazené {{ A.num((page-1)*per+1) }} až {{ A.num(Math.min(page*per,items.length)) }} z {{ A.num(items.length) }}</span></div>
    <pager v-if="!S.listErr" :total="items.length" v-model:page="page" :per="per"></pager>
    </template>

    <!-- GALÉRIA -->
    <div v-else class="gal">
      <aside class="gal-side">
        <div class="quota"><span class="fl">Využité miesto</span><b>{{ A.fmtMB(cloud.used) }}</b><span class="muted sm"> z {{ A.fmtMB(cloud.sz) }}</span><div class="qbar" role="img" :aria-label="'Využitých '+cloud.pct+' %'"><i :class="{over:cloud.over}" :style="{width:cloud.pct+'%'}"></i></div></div>
        <h2 class="fs-t mt">Priečinky</h2>
        <ul class="folders"><li v-for="f in ['all',...S.media.folders]" :key="f"><button :class="{on:gf===f}" :aria-pressed="gf===f" @click="gf=f"><ic :n="f==='all'?'layers':'box'" :s="16"></ic><span class="grow ell">{{ f==='all'?'Všetky médiá':f }}</span><small>{{ S.media.items.filter(m=>f==='all'||m.f===f).length }}</small></button></li></ul>
        <button class="btn btn-sm btn-ghost" v-if="!addF&&A.can('media')&&!A.isPartner()" @click="addF=true"><ic n="plus" :s="16"></ic>Nový priečinok</button>
        <form v-else-if="addF" class="newf" @submit.prevent="addFolder"><input class="inp sm req" id="nf-in" name="folder" v-model="newF" aria-label="Názov priečinka" placeholder="Názov priečinka" data-autofocus :class="{'is-err':newFErr}" :aria-invalid="newFErr?'true':null" :aria-describedby="newFErr?'nf-err':null"><p class="err" id="nf-err" v-if="newFErr" role="alert"><ic n="alert" :s="14"></ic>{{ newFErr }}</p><div class="row g8"><button class="btn btn-sm btn-green" type="submit">Vytvoriť</button><button class="btn btn-sm btn-ghost" type="button" @click="addF=false;newFErr=''">Zrušiť</button></div></form>
        <p class="muted sm mt">Súbory pretiahnite kamkoľvek na túto stránku. Nahrajú sa do otvoreného priečinka.</p>
      </aside>
      <div class="gal-main">
        <div class="toolbar"><div class="chips gal-kind" role="radiogroup" aria-label="Druh súboru"><button v-for="i in [['all','Všetko',S.listErr?undefined:gtc.all],['img','Obrázky',S.listErr?undefined:gtc.img],['vid','Videá',S.listErr?undefined:gtc.vid],['aud','Zvuky',S.listErr?undefined:gtc.aud]]" :key="i[0]" type="button" class="chip" role="radio" :aria-checked="String(gt===i[0])" :class="{on:gt===i[0]}" @click="gt=i[0]">{{ i[1] }}<small v-if="i[2]!==undefined">{{ i[2] }}</small></button></div><div class="grow"></div><label class="switch"><input type="checkbox" v-model="gunused" role="switch"><i></i><span><b>Len nepoužité</b></span></label><label class="sortl"><span>Zoradiť</span><select class="inp sel sm" v-model="gsort" aria-label="Zoradenie súborov"><option value="new">Najnovšie</option><option value="name">Názov A–Z</option><option value="size">Veľkosť</option><option value="used">Najviac používané</option></select></label></div>
        <p class="res-row"><span aria-live="polite" v-if="!S.listErr">Počet súborov: <b>{{ A.num(gall.length) }}</b><template v-if="gf!=='all'"> v priečinku {{ gf }}</template><template v-if="gunused"> · len nepoužité</template></span></p>
        <error-state v-if="S.listErr" title="Galériu sa nepodarilo načítať" @retry="A.listRetry()">Spojenie so serverom vypadlo. Súbory sa nezmenili.</error-state>
        <loading-state v-else-if="S.listBusy" :n="8"></loading-state>
        <empty-state v-else-if="!gall.length" icon="image" title="V tomto výbere nie sú žiadne súbory" text="Zmeňte filter alebo nahrajte nový súbor." action="Nahrať súbory" @action="openUp"></empty-state>
        <div class="mgrid" v-else><button v-for="m in gall" :key="m.id" class="mcard" :class="{sel:gsel===m.id}" :aria-pressed="gsel===m.id" @click="gopen(m)"><media-thumb :m="m"></media-thumb><b class="ell" :title="m.name">{{ m.name }}</b><span class="sm muted ell" :title="gMeta(m)">{{ gMeta(m) }}</span><span class="sm" :class="m.uses.length?'':'o-t'">{{ gUseText(m) }}</span></button></div>
      </div>
    </div>
  </div>

  <div class="drop-ov" v-if="drag&&isG" aria-hidden="true"><div><ic n="upload" :s="34"></ic><b>Pustite súbory sem</b></div></div>

  <drawer v-if="cur" :title="cur.name" :sub="seg==='playlisty'?'Playlist · '+A.szTxt(cur):seg==='snimky'?'Snímka · '+A.szTxt(cur):'Rozloženie'" @close="sel=null">
    <div class="dr-prev" :class="{pat:seg==='vzory'}"><pl-thumb v-if="seg==='playlisty'" :pl="cur" :key="cur.id"></pl-thumb><div class="dwrap" aria-hidden="true" v-else-if="seg==='snimky'"><disp :slide="cur" :size="cur.size" :key="cur.id"></disp></div><span v-else class="pt-th big" v-html="PV.patThumb(cur,{h:140})"></span></div>
    <div v-if="seg==='playlisty'" class="film" aria-label="Snímky v playliste"><div v-for="(x,i) in cur.slides" :key="i" class="film-i"><div class="film-th" v-if="x.slide"><div class="dwrap" aria-hidden="true"><disp :slide="S.slides[x.slide-1]" :size="cur.size"></disp></div></div><div class="film-th blank" v-else><ic n="plus" :s="16"></ic></div><small>{{ x.sec }} s</small></div><p class="muted sm" v-if="!cur.slides.length">Playlist nemá žiadne snímky.</p></div>
    <p class="note warn" id="lib-szm" role="status" v-if="seg==='playlisty'&&plMiss(cur)"><ic n="alert" :s="16"></ic><span>{{ A.n(plMiss(cur),'snímka') }} {{ plMiss(cur)===1?'nemá':'nemajú' }} zobrazenie pre všetky veľkosti playlistu ({{ A.szTxt(cur) }}). Pridáte ho v editore playlistu.</span></p>
    <dl class="dl">
      <template v-if="seg==='playlisty'"><dt>Stav</dt><dd><st :k="A.plState(cur)"></st></dd><dt>Slučka</dt><dd>{{ A.dur(A.plSecs(cur)) }} ({{ A.n(A.plN(cur),'snímka') }})</dd><dt>Vytvoril</dt><dd>{{ cur.author }}, {{ A.fmt(cur.created) }}</dd></template>
      <template v-else-if="seg==='snimky'"><dt>Rozloženie</dt><dd>{{ S.patterns[cur.patternId-1].name }}</dd><dt>Sekcie</dt><dd>{{ secs(cur, 1).join(', ') || 'žiadne' }}</dd><dt>Veľkosti displeja</dt><dd>{{ A.szTxt(cur) }}</dd><dt>Označenia</dt><dd>{{ cur.tags.join(', ') || '–' }}</dd><dt>Upravené</dt><dd>{{ A.fmt(cur.updated) }}, {{ cur.author }}</dd></template>
      <template v-else><dt>Zóny</dt><dd>{{ cur.zones.length }}{{ cur.touch?' (dotykový, má pätičku)':'' }}</dd></template>
    </dl>
    <h3 class="fs-t">Kde sa používa</h3>
    <ul class="alist" v-if="use2.length"><li v-for="u in use2.slice(0,8)" :key="u.id"><button class="linkbtn ell grow" :title="u.name" @click="seg==='playlisty'?A.go('miesta-'+u.id):A.go((seg==='snimky'?'playlist-':'snimka-')+u.id)">{{ u.name }}</button></li><li v-if="use2.length>8" class="muted sm">…a ďalších {{ use2.length-8 }}</li></ul>
    <p class="muted" v-else-if="!shUse.length">{{ seg==='playlisty'&&cur.def?'Predvolený playlist sa zobrazuje tam, kde nie je priradený iný.':'Zatiaľ sa nikde nepoužíva.' }}</p>
    <ul class="alist s4-lsh" id="s4-lib-sh" v-if="shUse.length" aria-label="Zdieľania, ktoré rozloženie používajú"><li v-for="x in shUse" :key="x.g.id+x.key"><span class="ell grow"><b>Zdieľanie: {{ x.g.name }}</b> · sekcia {{ x.z }}<template v-if="x.where"> · {{ x.where }}</template></span></li></ul><!-- 14S4 -->
    <confirm-dlg v-if="delc" :title="'Zmazať „' + cur.name + '“?'" ok="Zmazať" @ok="del" @cancel="delc=false">
      <p class="sm" v-if="seg==='playlisty'">{{ use2.length ? 'Prestane sa zobrazovať (počet miest: '+use2.length+'). Na týchto miestach sa zobrazí predvolený playlist.' : 'Playlist nikde nebeží.' }} Snímky ostanú v knižnici.</p>
      <p class="sm" v-else-if="seg==='snimky'">{{ use2.length ? 'Odstráni sa z '+A.n(use2.length,'playlist')+': '+use2.slice(0,3).map(p=>p.name).join(', ')+(use2.length>3?' a ďalších':'')+'.' : 'Snímka nie je v žiadnom playliste.' }}</p>
      <p class="sm" v-else>Rozloženie nepoužíva žiadna snímka.</p>
    </confirm-dlg>
    <template #foot>
      <button class="btn btn-white" v-if="canEdit" @click="edit"><ic n="edit" :s="18"></ic>Upraviť</button>
      <button class="btn btn-green" v-if="seg==='snimky'&&A.isPartner()" id="lib-send" @click="sendOpen(cur,'slide')"><ic n="send" :s="18"></ic>Poslať na schválenie</button>
      <button class="btn btn-green" v-if="seg!=='vzory'&&A.can('publish')" id="lib-deploy" @click="useOn"><ic n="pin" :s="18"></ic>Zverejniť na miestach</button>
      <button class="btn btn-white" v-if="seg==='playlisty'&&cur.slides.length" @click="simOn=true"><ic n="play" :s="18"></ic>Prehrať</button>
      <button class="btn btn-white" v-if="canNew" @click="dup"><ic n="copy" :s="18"></ic>Kópia</button>
      <c-menu v-if="seg==='playlisty'&&!cur.def&&A.can('publish')" label="Ďalšie akcie" text="Ďalšie" up btn="btn btn-white" id="lib-more"><button type="button" role="menuitem" id="lib-def" @click="def"><ic n="star" :s="18"></ic>Nastaviť ako predvolený</button></c-menu>
      <button class="btn btn-red" v-if="A.can('del')" :disabled="!!delWhy||(seg==='playlisty'&&cur.def)||(seg==='vzory'&&(use2.length>0||shUse.length>0))" :aria-describedby="seg==='vzory'&&shUse.length&&!use2.length?'s4-lib-shw':null" :title="delWhy?delWhy:seg==='vzory'&&use2.length?'Rozloženie používa '+A.n(use2.length,'snimka')+'. Najprv ich presuňte na iné rozloženie.':seg==='vzory'&&shUse.length?'Rozloženie používa '+A.patShareSum(shUse)+'. Najprv v Zdieľaní zmeňte rozloženie alebo zdieľanie ukončite.':cur.def?'Predvolený playlist sa nedá zmazať.':''" @click="delc=!delc"><ic n="trash" :s="18"></ic>Zmazať</button>
      <p class="sm muted wfull" v-if="seg==='vzory'&&use2.length>0">Rozloženie sa nedá zmazať, používa ho {{ A.n(use2.length,'snimka') }}<template v-if="shUse.length"> a {{ A.patShareSum(shUse) }}</template>.</p>
      <p class="sm muted wfull" id="s4-lib-shw" v-else-if="seg==='vzory'&&shUse.length">Rozloženie sa nedá zmazať, používa ho {{ A.patShareSum(shUse) }}. Najprv v Zdieľaní zmeňte rozloženie alebo zdieľanie ukončite.<template v-if="A.can('share')"> <a class="linkbtn" id="s4-lib-share" :href="A.href('nastavenia-zdielanie')">Zdieľanie ›</a></template></p><!-- 14S4 (rozh. 122) -->
      <p class="sm muted wfull" v-if="seg==='playlisty'&&cur.def">Predvolený playlist sa nedá zmazať. Najprv nastavte ako predvolený iný.</p>
    </template>
  </drawer>
  <sim-overlay v-if="simOn&&cur&&seg==='playlisty'" :pl="cur" where="Obsah" @close="simOn=false"></sim-overlay>

  <drawer v-if="gcur" :title="gcur.name" :sub="TL_(gcur.t)+' · '+gcur.f" @close="gsel=null;play=false">
    <div class="g-prev"><media-thumb :m="gcur" :key="gcur.id"></media-thumb><div class="g-ctl" v-if="gcur.t!=='img'"><button class="btn btn-sm btn-white" @click="togglePlay" :aria-label="play?'Pozastaviť':'Prehrať'"><ic :n="play?'pause':'play'" :s="16"></ic>{{ play?'Pozastaviť':'Prehrať' }}</button><div class="g-bar"><i :style="{width:Math.min(100,pos/Math.max(1,dsec(gcur))*100)+'%'}"></i></div><span class="sm tab">{{ ptxt(pos) }} / {{ gcur.dur }}</span></div></div>
    <dl class="dl"><template v-for="p in gcur.props.concat([['Priečinok', gcur.f||'bez priečinka']])" :key="p[0]"><dt>{{ p[0] }}</dt><dd>{{ p[1] }}</dd></template></dl>
    <h3 class="fs-t">{{ gcur.uses.length ? 'Použité v '+A.n(gcur.uses.length,'snimka') : 'Použitie' }}</h3>
    <ul class="alist" v-if="gcur.uses.length"><li v-for="id in gcur.uses" :key="id"><span class="grow ell" :title="S.slides[id-1].name">{{ S.slides[id-1].name }}</span><button class="btn btn-sm btn-white" @click="openUse(id)">Otvoriť</button></li></ul>
    <p class="muted" v-else>Súbor zatiaľ nie je v žiadnej snímke.</p>
    <p class="sm muted mt">Nahradenie zachová súbor vo všetkých snímkach, kde je použitý.</p>
    <confirm-dlg v-if="gdel" :title="'Zmazať „' + gcur.name + '“?'" ok="Zmazať" @ok="gdelete" @cancel="gdel=false"><p class="sm">{{ delText(gcur) }}</p></confirm-dlg>
    <template #foot>
      <button class="btn btn-green" v-if="A.isPartner()" id="g-send" @click="sendOpen(gcur,'media')"><ic n="send" :s="18"></ic>Poslať na schválenie</button>
      <label class="btn" :class="A.isPartner()?'btn-white':'btn-green'" v-if="A.can('media')"><input type="file" class="sr" accept=".jpg,.jpeg,.png,.webp,.pdf,.mp4,.webm,.mp3,.wav,.ogg" @change="replaceFile"><ic n="refresh" :s="18"></ic>Nahradiť súbor</label>
      <button class="btn btn-white" @click="dl"><ic n="upload" :s="18" style="transform:rotate(180deg)"></ic>Stiahnuť</button>
      <button class="btn btn-red" v-if="A.can('media')" @click="gdel=true"><ic n="trash" :s="18"></ic>Zmazať súbor</button>
    </template>
  </drawer>

  <teleport to=".frame"><transition name="mdl"><div v-if="up" class="confirm-ov" @click.self="up=false"><div class="up-box" ref="upbox" role="dialog" aria-modal="true" aria-label="Nahrať súbory" @keydown.esc.stop="up=false">
    <header><h2>Nahrať súbory</h2><button class="icon-btn" aria-label="Zavrieť" @click="up=false"><ic n="x"></ic></button></header>
    <div class="up-body">
      <label class="drop up-drop" @dragover.prevent @drop.prevent.stop="dropFiles"><input type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf,.mp4,.webm,.mp3,.wav,.ogg" @change="pickFiles"><ic n="upload" :s="28"></ic><b>Pretiahnite súbory sem</b><span>alebo vyberte z počítača</span></label>
      <ul class="fmts"><li><b>Obrázky</b> JPG, PNG, WEBP, PDF · do 20 MB</li><li><b>Videá</b> MP4 (H.264), WEBM · do 200 MB</li><li><b>Zvuky</b> MP3, WAV, OGG · do 20 MB</li></ul>
      <field label="Uložiť do priečinka" id="up-f" opt><select id="up-f" class="inp sel" v-model="upFolder"><option value="">Bez priečinka</option><option v-for="f in S.media.folders" :key="f" :value="f">{{ f }}</option></select></field>
      <label class="check"><input type="checkbox" v-model="upOpt.shrink"><i></i>Zmenšiť obrázky pre displeje</label><label class="check"><input type="checkbox" v-model="upOpt.volume"><i></i>Zjednotiť hlasitosť zvukov</label>
      <ul class="upq" v-if="upq.length"><li v-for="(x,i) in upq" :key="i" :class="{bad:!x.ok}"><span class="uk" :class="'b-'+x.kind">{{ {img:'IMG',vid:'VID',aud:'AUD'}[x.kind]||'?' }}</span><div class="grow"><b class="ell" :title="x.name">{{ x.name }}</b><span class="sm" :class="x.ok?'g-t':'bad-t'">{{ x.size }} · {{ x.msg }}</span></div><button class="icon-btn sq sm" v-if="!x.done" aria-label="Odstrániť zo zoznamu" @click="upq.splice(i,1)"><ic n="x" :s="16"></ic></button></li></ul>
      <p class="sm muted" v-else>Môžete vybrať viac súborov naraz.</p>
    </div>
    <footer><span class="why" id="up-why" v-if="!upq.length||(!upDone&&!upq.some(x=>x.ok))" role="status">{{ !upq.length ? 'Najprv pridajte aspoň jeden súbor.' : 'Žiadny súbor nie je v poriadku. Odstráňte chybné súbory alebo pridajte iné.' }}</span><button class="btn btn-white" @click="up=false">Zrušiť</button><button class="btn btn-green btn-lg" :disabled="!upq.length||(!upDone&&!upq.some(x=>x.ok))" :aria-describedby="(!upq.length||(!upDone&&!upq.some(x=>x.ok)))?'up-why':null" @click="doUpload">{{ upDone ? 'Zavrieť' : 'Nahrať' }}</button></footer>
  </div></div></transition></teleport>
  <sn-dlg v-if="send" title="Poslať na schválenie" @close="send=null">
    <p class="sm muted q7-send-p">Obsah „{{ send.title }}“ sa zobrazí vo vašej ploche{{ sendAreas.some(a=>a.k===send.k&&a.appr) ? ' až po schválení správcom' : '' }}.</p>
    <div class="when-cards one" role="radiogroup" aria-label="Plocha" v-if="sendAreas.length"><button v-for="(a,i) in sendAreas" :key="a.k" type="button" class="wcard" role="radio" :aria-checked="send.k===a.k" :class="{on:send.k===a.k}" :data-autofocus="i===0?'':null" @click="send.k=a.k"><b class="ell">{{ a.name }}</b><small class="muted">{{ a.where }} · {{ a.limits.text }}</small></button></div>
    <p class="note warn q7-lim-w" v-if="sendWhy.length" role="status"><ic n="alert" :s="18"></ic><span><b>Mimo limitov plochy:</b> {{ sendWhy.join('; ') }}. Poslať môžete, správca uvidí obsah označený.</span></p>
    <div class="dlg-b"><span class="why grow" id="q7-send-why" v-if="!sendAreas.length" role="status">Teraz nemáte žiadnu aktívnu plochu.</span><button type="button" class="btn btn-white" @click="send=null">Zrušiť</button><button type="button" class="btn btn-green" id="q7-send" :disabled="!sendAreas.length" :aria-describedby="sendAreas.length?null:'q7-send-why'" @click="sendGo">Poslať na schválenie</button></div>
  </sn-dlg>
</div>`,
  };
})();

