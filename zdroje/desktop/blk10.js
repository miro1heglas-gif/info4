
/* Editor vzoru: geometria (čisté funkcie nad poľom sekcií {id,x,y,w,h,role,m}, súradnice v % plochy displeja).
 * Vzor je vždy úplné pokrytie 100 × 100 % bez medzier a prekryvov. Každá operácia vráti nové pole alebo null. */
(function () {
  const MIN = 5, EPS = 0.06;
  const r2 = (v) => Math.round(v * 100) / 100;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const eq = (a, b) => Math.abs(a - b) < EPS;
  const R = (z) => ({ l: z.x, t: z.y, r: z.x + z.w, b: z.y + z.h });
  const nid = (zs) => 'z' + (zs.reduce((m, z) => Math.max(m, +String(z.id).replace(/\D/g, '') || 0), 0) + 1);
  const order = (zs) => zs.slice().sort((a, b) => (Math.abs(a.y - b.y) > EPS ? a.y - b.y : a.x - b.x));
  const fix = (zs) => { zs.forEach((z) => { z.x = r2(z.x); z.y = r2(z.y); z.w = r2(z.w); z.h = r2(z.h); }); return zs; };

  /* úplné pokrytie, bez prekryvov, žiadna sekcia menšia ako minimum */
  function valid(zs) {
    let area = 0;
    for (const z of zs) {
      if (z.x < -EPS || z.y < -EPS || z.x + z.w > 100 + EPS || z.y + z.h > 100 + EPS || z.w < MIN - 0.2 || z.h < MIN - 0.2) return false;
      area += z.w * z.h;
    }
    if (Math.abs(area - 10000) > 3) return false;
    for (let i = 0; i < zs.length; i++) for (let j = i + 1; j < zs.length; j++) {
      const a = zs[i], b = zs[j];
      if (Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > EPS && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > EPS) return false;
    }
    return true;
  }

  /* posun hranice: strana side ('l','r','t','b') sekcie id sa presunie na newE; posunie sa celá úsečka (všetky sekcie na oboch jej stranách) */
  function lineMove(zs0, id, side, newE) {
    const zs = clone(zs0); const z = zs.find((q) => q.id === id); if (!z) return null;
    const vx = side === 'l' || side === 'r'; const P = vx ? 'x' : 'y', L = vx ? 'w' : 'h', O = vx ? 'y' : 'x', OL = vx ? 'h' : 'w';
    const E = side === 'r' || side === 'b' ? z[P] + z[L] : z[P];
    if (E < EPS || E > 100 - EPS) return null;
    let lo = z[O], hi = z[O] + z[OL]; const A = new Set(), B = new Set();
    let ch = true;
    while (ch) {
      ch = false;
      for (const q of zs) {
        if (Math.min(hi, q[O] + q[OL]) - Math.max(lo, q[O]) < EPS) continue;
        if (eq(q[P] + q[L], E) && !A.has(q.id)) { A.add(q.id); lo = Math.min(lo, q[O]); hi = Math.max(hi, q[O] + q[OL]); ch = true; }
        else if (eq(q[P], E) && !B.has(q.id)) { B.add(q.id); lo = Math.min(lo, q[O]); hi = Math.max(hi, q[O] + q[OL]); ch = true; }
      }
    }
    const as = zs.filter((q) => A.has(q.id)), bs = zs.filter((q) => B.has(q.id));
    const sum = (a) => a.reduce((s, q) => s + q[OL], 0);
    if (!as.length || !bs.length || Math.abs(sum(as) - (hi - lo)) > 0.2 || Math.abs(sum(bs) - (hi - lo)) > 0.2) return null;
    if (as.some((q) => q[O] < lo - EPS || q[O] + q[OL] > hi + EPS) || bs.some((q) => q[O] < lo - EPS || q[O] + q[OL] > hi + EPS)) return null;
    const minE = Math.max(...as.map((q) => q[P] + MIN)), maxE = Math.min(...bs.map((q) => q[P] + q[L] - MIN));
    if (minE > maxE + EPS) return null;
    const e = r2(Math.max(minE, Math.min(maxE, newE)));
    as.forEach((q) => { q[L] = e - q[P]; });
    bs.forEach((q) => { const end = q[P] + q[L]; q[P] = e; q[L] = end - e; });
    fix(zs);
    return valid(zs) ? zs : null;
  }

  /* zmena veľkosti úchytom (h = 'n','s','e','w','ne','nw','se','sw') na absolútnu pozíciu ukazovateľa px, py (v %) */
  function resizeTo(zs0, id, h, px, py) {
    let zs = zs0;
    const z = zs0.find((q) => q.id === id); if (!z) return null;
    let changed = false;
    if (h.includes('e')) { const r = lineMove(zs, id, 'r', px); if (r) { zs = r; changed = true; } }
    if (h.includes('w')) { const r = lineMove(zs, id, 'l', px); if (r) { zs = r; changed = true; } }
    if (h.includes('s')) { const r = lineMove(zs, id, 'b', py); if (r) { zs = r; changed = true; } }
    if (h.includes('n')) { const r = lineMove(zs, id, 't', py); if (r) { zs = r; changed = true; } }
    return changed ? zs : null;
  }

  /* ktoré hrany sekcie sa dajú posúvať (nie sú na okraji displeja a tvoria úplnú úsečku) */
  function movable(zs, id) {
    const o = {}; const z = zs.find((q) => q.id === id); if (!z) return o;
    const e = { l: z.x, r: z.x + z.w, t: z.y, b: z.y + z.h };
    for (const s of ['l', 'r', 't', 'b']) { const E = e[s]; o[s] = E > EPS && E < 100 - EPS && !!lineMove(zs, id, s, E); }
    return o;
  }

  /* delenie sekcie na polovice: 'rows' = vodorovný rez (horný a dolný riadok), 'cols' = zvislý rez */
  function splitZ(zs0, id, dir, at) {
    const zs = clone(zs0); const z = zs.find((q) => q.id === id); if (!z) return null;
    const rows = dir === 'rows'; const len = rows ? z.h : z.w;
    if (len < 2 * MIN - EPS) return null;
    let a = at === undefined ? len / 2 : at - (rows ? z.y : z.x);
    if (a < MIN - EPS || len - a < MIN - EPS) return null;
    const n = { id: nid(zs), x: z.x, y: z.y, w: z.w, h: z.h, role: '', m: z.m ? z.m.slice() : null };
    if (rows) { n.y = r2(z.y + a); n.h = r2(z.h - a); z.h = r2(a); } else { n.x = r2(z.x + a); n.w = r2(z.w - a); z.w = r2(a); }
    zs.push(n); fix(zs);
    return valid(zs) ? { zs, ids: [z.id, n.id] } : null;
  }

  /* zlúčenie viacerých sekcií: musia tvoriť presný obdĺžnik */
  function mergeZ(zs0, ids) {
    if (ids.length < 2) return null;
    const zs = clone(zs0); const sel = zs.filter((q) => ids.includes(q.id)); if (sel.length < 2) return null;
    const l = Math.min(...sel.map((q) => q.x)), t = Math.min(...sel.map((q) => q.y)), r = Math.max(...sel.map((q) => q.x + q.w)), b = Math.max(...sel.map((q) => q.y + q.h));
    if (Math.abs(sel.reduce((s, q) => s + q.w * q.h, 0) - (r - l) * (b - t)) > 1.5) return null;
    const first = order(sel)[0]; const role = (sel.find((q) => q.role) || {}).role || '';
    const out = []; zs.forEach((q) => { if (q.id === first.id) { const o = { id: first.id, x: l, y: t, w: r - l, h: b - t, role, m: first.m || null }; if (first.name) o.name = first.name; if (first.sw) o.sw = true; out.push(o); } else if (!ids.includes(q.id)) out.push(q); });
    fix(out);
    return valid(out) ? { zs: out, id: first.id } : null;
  }

  /* sused, s ktorým sa dá sekcia zlúčiť (zdieľa celú hranu) */
  function neighbor(zs, id) {
    const z = zs.find((q) => q.id === id); if (!z) return null;
    for (const q of order(zs)) {
      if (q.id === id) continue;
      if ((eq(q.x, z.x + z.w) || eq(q.x + q.w, z.x)) && eq(q.y, z.y) && eq(q.h, z.h)) return q;
      if ((eq(q.y, z.y + z.h) || eq(q.y + q.h, z.y)) && eq(q.x, z.x) && eq(q.w, z.w)) return q;
    }
    return null;
  }
  function mergeNeighbor(zs, id) { const q = neighbor(zs, id); return q ? mergeZ(zs, [id, q.id]) : null; }

  /* odstránenie: uvoľnené miesto zaberú susedia na jednej strane, ktorí ho spolu presne pokrývajú */
  function removeZ(zs0, id) {
    if (zs0.length < 2) return null;
    const zs = clone(zs0); const z = zs.find((q) => q.id === id); if (!z) return null;
    const cand = [];
    for (const s of ['r', 'b', 'l', 't']) {
      const hor = s === 'r' || s === 'l';
      const nb = zs.filter((q) => {
        if (q.id === id) return false;
        const touch = s === 'r' ? eq(q.x, z.x + z.w) : s === 'l' ? eq(q.x + q.w, z.x) : s === 'b' ? eq(q.y, z.y + z.h) : eq(q.y + q.h, z.y);
        if (!touch) return false;
        const a0 = hor ? q.y : q.x, a1 = hor ? q.y + q.h : q.x + q.w, z0 = hor ? z.y : z.x, z1 = hor ? z.y + z.h : z.x + z.w;
        return a0 >= z0 - EPS && a1 <= z1 + EPS;
      });
      const len = nb.reduce((sum, q) => sum + (hor ? q.h : q.w), 0);
      if (nb.length && Math.abs(len - (hor ? z.h : z.w)) < 0.3) cand.push({ s, nb });
    }
    if (!cand.length) return null;
    cand.sort((a, b) => a.nb.length - b.nb.length);
    const { s, nb } = cand[0];
    nb.forEach((q) => { if (s === 'r') { q.x = z.x; q.w += z.w; } else if (s === 'l') { q.w += z.w; } else if (s === 'b') { q.y = z.y; q.h += z.h; } else { q.h += z.h; } });
    const out = zs.filter((q) => q.id !== id); fix(out);
    return valid(out) ? out : null;
  }

  /* výrezávač: čiara od p0 k p1 sa dopočíta na rovný vodorovný alebo zvislý rez; sekcia sa rozdelí, ak rez pokrýva aspoň 50 % jej dĺžky v smere rezu */
  function cutZones(zs0, p0, p1, snap) {
    const dx = Math.abs(p1.x - p0.x), dy = Math.abs(p1.y - p0.y); if (dx < 1 && dy < 1) return null;
    const horiz = dx >= dy; const zs = clone(zs0);
    let line = horiz ? (p0.y + p1.y) / 2 : (p0.x + p1.x) / 2; if (snap) line = snap(line); line = r2(line);
    const lo = horiz ? Math.min(p0.x, p1.x) : Math.min(p0.y, p1.y), hi = horiz ? Math.max(p0.x, p1.x) : Math.max(p0.y, p1.y);
    const hit = []; let cur = zs;
    for (const z of zs0) {
      const a0 = horiz ? z.x : z.y, a1 = horiz ? z.x + z.w : z.y + z.h; const c0 = horiz ? z.y : z.x, c1 = horiz ? z.y + z.h : z.x + z.w;
      const cover = (Math.min(hi, a1) - Math.max(lo, a0)) / (a1 - a0);
      if (cover + 1e-9 < 0.5) continue;
      if (line < c0 + MIN - EPS || line > c1 - MIN + EPS) continue;
      hit.push({ id: z.id, at: line });
    }
    const ids = [];
    for (const h of hit) { const r = splitZ(cur, h.id, horiz ? 'rows' : 'cols', h.at); if (r) { cur = r.zs; ids.push(...r.ids); } }
    return ids.length ? { zs: cur, ids, horiz, line, count: hit.length } : null;
  }

  /* 14P2 (rozh. 76): výmena dvoch sekcií – bunky rozloženia ostávajú, sekcie (id, obsah, názov, úloha, okraje) si vymenia miesto; sw = sekcia sa presunula
     (obsah ide s ňou aj bez prekrytia s pôvodnou plochou, pozri remapById); okraje, ktoré by sa do menšej bunky nezmestili, sa pomerne zmenšia */
  function swap(zs0, idA, idB) {
    if (idA === idB) return null;
    const zs = clone(zs0); const a = zs.find((q) => q.id === idA), b = zs.find((q) => q.id === idB); if (!a || !b) return null;
    const k = { x: a.x, y: a.y, w: a.w, h: a.h }; Object.assign(a, { x: b.x, y: b.y, w: b.w, h: b.h }); Object.assign(b, k);
    [a, b].forEach((z) => { z.sw = true; if (z.m) { const m = margins(z), fx = Math.min(1, Math.max(0, z.w - MIN) / ((m[1] + m[3]) || 1)), fy = Math.min(1, Math.max(0, z.h - MIN) / ((m[0] + m[2]) || 1)); const r = [m[0] * fy, m[1] * fx, m[2] * fy, m[3] * fx].map(r2); z.m = r.every((v) => v < 0.005) ? null : r; } });
    return valid(zs) ? zs : null;
  }

  /* vnútorný okraj (margin) sekcie v % plochy displeja [hore, vpravo, dole, vľavo]; predvolene žiadny */
  function margins(z) { const m = z.m || []; return [0, 1, 2, 3].map((i) => Math.max(0, +m[i] || 0)); }
  /* obdĺžnik sekcie vnútri bunky (bunka mínus okraje) */
  function inner(z) { const m = margins(z); return { x: r2(z.x + m[3]), y: r2(z.y + m[0]), w: r2(z.w - m[1] - m[3]), h: r2(z.h - m[0] - m[2]) }; }
  const hasMargin = (z) => margins(z).some((v) => v > 0.005);

  /* zmena veľkosti sekcie úchytom: pohyb dovnútra bunky vytvára okraj, pohyb cez hranu bunky posúva hranicu rozloženia (okraj sa vynuluje) */
  function resizeInner(zs0, id, h, px, py) {
    let zs = zs0; const z0 = zs0.find((q) => q.id === id); if (!z0) return null; let changed = false;
    const sides = { e: 'r', w: 'l', s: 'b', n: 't' };
    for (const ch of h.split('')) {
      const side = sides[ch]; const z = zs.find((q) => q.id === id); const m = margins(z); const mi = { t: 0, r: 1, b: 2, l: 3 }[side];
      const cell = { l: z.x, r: z.x + z.w, t: z.y, b: z.y + z.h }; const p = side === 'l' || side === 'r' ? px : py;
      const iq = inner(z); const lim = side === 'r' ? iq.x + MIN : side === 'l' ? iq.x + iq.w - MIN : side === 'b' ? iq.y + MIN : iq.y + iq.h - MIN;
      const pp = side === 'r' || side === 'b' ? Math.max(p, lim) : Math.min(p, lim);
      const inside = side === 'r' || side === 'b' ? pp <= cell[side] + EPS : pp >= cell[side] - EPS;
      if (inside) { const nz = clone(zs); const q = nz.find((x) => x.id === id); const mm = margins(q); const dd = Math.abs(cell[side] - pp); mm[mi] = dd < 1 ? 0 : r2(dd); q.m = mm.every((v) => v < 0.005) ? null : mm; zs = nz; changed = true; }
      else { const r = lineMove(zs, id, side, pp); const nz = clone(r || zs); const q = nz.find((x) => x.id === id); const mm = margins(q); mm[mi] = 0; q.m = mm.every((v) => v < 0.005) ? null : mm; zs = nz; changed = true; }
    }
    return changed && valid(zs) ? zs : null;
  }

  /* posun sekcie v bunke: dx, dy v % plochy; ak je dostatok miesta, pritiahne sa do stredu */
  function shiftInner(z0, dx, dy, magnet) {
    const m = margins(z0); const tx = m[1] + m[3], ty = m[0] + m[2];
    let l = Math.max(0, Math.min(tx, m[3] + dx)), t = Math.max(0, Math.min(ty, m[0] + dy)); const c = { x: false, y: false };
    if (magnet && tx > 0 && Math.abs(l - tx / 2) < magnet) { l = tx / 2; c.x = true; } if (magnet && ty > 0 && Math.abs(t - ty / 2) < magnet) { t = ty / 2; c.y = true; }
    return { m: [r2(t), r2(tx - l), r2(ty - t), r2(l)], c };
  }

  /* 14M (B): obsah sekcií pri úprave rozloženia ostáva viazaný na sekciu (rovnaké id a prekrytie s pôvodnou plochou); nová časť po rozdelení je prázdna */
  const keeps = (o, z) => !!o && Math.min(o.x + o.w, z.x + z.w) - Math.max(o.x, z.x) > EPS && Math.min(o.y + o.h, z.y + z.h) - Math.max(o.y, z.y) > EPS;
  /* 14P2: mv = id sekcií presunutých výmenou (predvolene podľa značky sw v newZ) – ich obsah ide so sekciou aj bez prekrytia */
  const remapById = (sec, oldZ, newZ, mv) => { const sw = new Set(mv || newZ.filter((z) => z.sw).map((z) => z.id)); const out = {}; newZ.forEach((z) => { const o = oldZ.find((q) => q.id === z.id); out[z.id] = ((!!o && sw.has(z.id)) || keeps(o, z) ? sec && sec[z.id] : null) || null; }); return out; };
  window.PWG = { remapById, MIN, EPS, r2, clone, nid, order, valid, lineMove, resizeTo, resizeInner, shiftInner, movable, splitZ, mergeZ, mergeNeighbor, neighbor, removeZ, cutZones, swap, margins, inner, hasMargin };
})();

/* Spoločná časť plátna editora vzoru a editora snímky: zoom, prispôsobenie oknu, kóty (zo sekcií m.zs), pomer strán. Komponent dodá m (stav so zs), sel1 a dims. */
(function () {
  const G = window.PWG;
  const ZOOMS = [5, 10, 15, 25, 33, 50, 75, 100, 150, 200];
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  window.PWCV = {
    data() { return { fitOn: true, zoomM: 33, cvW: 700, cvH: 500 }; },
    mounted() { this._ro = new ResizeObserver(() => { const c = this.$refs.cv; if (c) { this.cvW = c.clientWidth; this.cvH = c.clientHeight; } }); this.watchCv(); },
    updated() { this.watchCv(); },
    unmounted() { this._ro && this._ro.disconnect(); },
    computed: {
      sorted() { return G.order(this.m.zs); },
      fit() { return Math.max(0.05, Math.min(2, Math.min((this.cvW - 72 - 64 - 24) / this.dims[0], (this.cvH - 72 - 44 - 24 - 38) / this.dims[1]))); },
      dimTxt() { return A.dimTxt(this.dims, this.m.size); },
      ratio() { const g = gcd(this.dims[0], this.dims[1]); return this.dims[0] / g + ':' + this.dims[1] / g; },
      rulerX() { return this.ruler('x'); }, rulerY() { return this.ruler('y'); },
      zoom() { return this.fitOn ? this.fit : this.zoomM / 100; },
      zoomPct() { return Math.round(this.zoom * 100); },
      dispPx() { return { width: Math.round(this.dims[0] * this.zoom) + 'px', height: Math.round(this.dims[1] * this.zoom) + 'px' }; },
    },
    methods: {
      pxTxt(z) { return A.dimTxt(this.pxOf(z), this.m.size); }, /* 14Q4: LED tabuľa má rozmery v bodoch */
      pxOf(z) { const q = G.inner(z); return [Math.round(q.w * this.dims[0] / 100), Math.round(q.h * this.dims[1] / 100)]; },
      secPos(z) { const q = G.inner(z); return { left: q.x + '%', top: q.y + '%', width: q.w + '%', height: q.h + '%' }; },
      label(z) { return z.name || this.defLabel(z); },
      defLabel(z) { if (z.role === 'hl') return 'Hlavička'; if (z.role === 'pat') return 'Pätička'; return 'Sekcia ' + (this.sorted.filter((q) => !q.role).findIndex((q) => q.id === z.id) + 1); },
      shortLabel(z) { if (z.role === 'hl') return 'H'; if (z.role === 'pat') return 'P'; return String(this.sorted.filter((q) => !q.role).findIndex((q) => q.id === z.id) + 1); },
      watchCv() { const c = this.$refs.cv; if (c && this._cv !== c) { this._cv = c; this._ro.disconnect(); this._ro.observe(c); this.cvW = c.clientWidth; this.cvH = c.clientHeight; } if (!c) this._cv = null; },
      ruler(ax) { const m = this.m, X = ax === 'x'; const br = [0, 100]; m.zs.forEach((z) => { br.push(X ? z.x : z.y, X ? z.x + z.w : z.y + z.h); }); const u = []; br.sort((a, b) => a - b).forEach((v) => { if (!u.length || v - u[u.length - 1] > 0.06) u.push(v); }); const sel = this.sel1; const D = this.dims[X ? 0 : 1]; const lk = A.ledOf(this.m) ? 10 : 1; /* 14Q4: LED = body */ const out = []; for (let i = 1; i < u.length; i++) { const a = u[i - 1], b = u[i]; const on = !!sel && (X ? sel.x : sel.y) <= a + 0.06 && (X ? sel.x + sel.w : sel.y + sel.h) >= b - 0.06; out.push({ a, b, sel: on, px: (b - a) / 100 * D * this.zoom, pct: G.r2(b - a), pxv: Math.round((b - a) / 100 * D / lk), t: (X ? 'Šírka ' : 'Výška ') + G.r2(b - a) + ' % = ' + Math.round((b - a) / 100 * D / lk) + (lk > 1 ? ' bodov' : ' px') }); } return out; },
      zoomTo(d) { const cur = this.zoomPct; const i = d > 0 ? ZOOMS.findIndex((v) => v > cur) : ZOOMS.reduce((a, v, j) => (v < cur ? j : a), -1); if (i < 0) return; this.zoomM = ZOOMS[i]; this.fitOn = false; },
      fitNow() { this.fitOn = true; const c = this.$refs.cv; if (c) { c.scrollLeft = 0; c.scrollTop = 0; } },
    }
  };
})();

