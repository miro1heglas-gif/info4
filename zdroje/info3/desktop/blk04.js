
/* Výber dátumu (14e, rozhodnutie 7, B F12): pole s ikonou kalendára 20 px vpravo podľa DESIGN.md. Textový zápis DD.MM.RRRR HH:mm (alebo len DD.MM.RRRR) ostáva a validuje ho rodič;
   kalendár je vlastný popover (teleport do .frame, position: fixed, aby ho neorezal overflow okna Kedy ani panela), ovládateľný klávesnicou
   (šípky, Home/End, PageUp/PageDown, Enter, Esc) s pascou fokusu A.trap; fokus sa po zatvorení vráti na pole. Predvoľby sú čipy (Dnes 18:00, Zajtra, O týždeň). */
(function () {
  const C = window.COMPS, pad = (n) => String(n).padStart(2, '0');
  const MON = ['január', 'február', 'marec', 'apríl', 'máj', 'jún', 'júl', 'august', 'september', 'október', 'november', 'december'];
  const MONG = ['januára', 'februára', 'marca', 'apríla', 'mája', 'júna', 'júla', 'augusta', 'septembra', 'októbra', 'novembra', 'decembra'];
  const WD = ['nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'];
  const HEAD = [['Po', 'pondelok'], ['Ut', 'utorok'], ['St', 'streda'], ['Št', 'štvrtok'], ['Pi', 'piatok'], ['So', 'sobota'], ['Ne', 'nedeľa']];
  const key = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const day = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  let uid = 0;
  /* text → { d: Date (polnoc), h, mi } alebo null; dateOnly berie len dátum */
  const parse = (t, dateOnly) => { const m = dateOnly ? /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*$/.exec(t || '') : /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{2})\s*$/.exec(t || ''); if (!m) return null; const d = new Date(+m[3], +m[2] - 1, +m[1]); if (d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[1]) return null; const h = dateOnly ? 0 : +m[4], mi = dateOnly ? 0 : +m[5]; if (h > 23 || mi > 59) return null; return { d, h, mi }; };

  C.DtPick = {
    props: { modelValue: { type: String, default: '' }, id: String, dateOnly: Boolean, lazy: Boolean, sm: Boolean, req: Boolean, disabled: Boolean, placeholder: String, label: String, defTime: { type: String, default: '08:00' }, invalid: Boolean },
    emits: ['update:modelValue'],
    inject: { fld: { default: null } },
    data() { const n = ++uid; return { open: false, vm: { y: 0, m: 0 }, cursor: null, pid: 'dtp' + n, pos: {}, tm: '', inl: false }; },
    computed: {
      cur() { return parse(this.modelValue, this.dateOnly); },
      bad() { return this.invalid || !!(this.fld && this.fld.err); },
      ph() { return this.placeholder || (this.dateOnly ? 'DD.MM.RRRR' : 'DD.MM.RRRR HH:mm'); },
      title() { return MON[this.vm.m] + ' ' + this.vm.y; },
      weeks() {
        const f = new Date(this.vm.y, this.vm.m, 1), s = day(f, -((f.getDay() + 6) % 7)), sel = this.cur ? key(this.cur.d) : '', tk = key(new Date()), ck = this.cursor ? key(this.cursor) : ''; const w = [];
        for (let r = 0; r < 6; r++) { const row = []; for (let c = 0; c < 7; c++) { const d = day(s, r * 7 + c), k = key(d); row.push({ k, d: d.getDate(), out: d.getMonth() !== this.vm.m, sel: k === sel, today: k === tk, cur: k === ck, lbl: d.getDate() + '. ' + MONG[d.getMonth()] + ' ' + d.getFullYear() + ', ' + WD[d.getDay()] }); } w.push(row); }
        return w;
      },
      PRE() { return this.dateOnly ? [['Dnes', 0], ['Zajtra', 1], ['O týždeň', 7]] : [['Dnes 18:00', 0, '18:00'], ['Zajtra', 1], ['O týždeň', 7]]; },
      HEAD() { return HEAD; }
    },
    watch: { open(v) { if (!v) return; this.$nextTick(() => { this._t = A.trap(this.$refs.pop, () => this.close(true)); this.place(); const b = this.$refs.pop && this.$refs.pop.querySelector('.dtp-d[tabindex="0"]'); b && b.focus({ preventScroll: true }); }); } },
    mounted() { this._d = (e) => { if (!this.open) return; const t = e.target; if (this.$refs.pop && this.$refs.pop.contains(t)) return; if (this.$refs.root && this.$refs.root.contains(t)) return; this.close(false); }; document.addEventListener('pointerdown', this._d, true); this._p = () => this.open && this.place(); window.addEventListener('resize', this._p); window.addEventListener('scroll', this._p, true); },
    unmounted() { document.removeEventListener('pointerdown', this._d, true); window.removeEventListener('resize', this._p); window.removeEventListener('scroll', this._p, true); this._t && this._t(); this._t = null; },
    methods: {
      time() { const c = this.cur; if (c) return pad(c.h) + ':' + pad(c.mi); return this.defTime; },
      emit(ts) { this.$emit('update:modelValue', this.dateOnly ? A.fmtD(ts) : A.fmt(ts)); },
      onInput(e) { if (!this.lazy) this.$emit('update:modelValue', e.target.value); },
      onChange(e) { const v = e.target.value, p = parse(v, this.dateOnly); const out = p ? (this.dateOnly ? A.fmtD(p.d.getTime()) : A.fmt(new Date(p.d.getFullYear(), p.d.getMonth(), p.d.getDate(), p.h, p.mi).getTime())) : v; if (out !== e.target.value) e.target.value = out; if (this.lazy || out !== v) this.$emit('update:modelValue', out); },
      toggle() { if (this.disabled) return; if (this.open) this.close(true); else { const i = this.$refs.in; i && i.focus({ preventScroll: true }); this.show(); } },
      show() { if (this.disabled || this.open) return; this.inl = window.innerWidth < 1000; /* 14h2c (N2): v úzkom okne je kalendár blok pod poľom, nezakrýva ďalšie polia */ const c = this.cur ? this.cur.d : new Date(); this.cursor = new Date(c.getFullYear(), c.getMonth(), c.getDate()); this.vm = { y: this.cursor.getFullYear(), m: this.cursor.getMonth() }; this.tm = this.time(); this.open = true; },
      close(back) { if (!this.open) return; this.open = false; const t = this._t; this._t = null; if (t) t(); if (back) this.$nextTick(() => { const i = this.$refs.in; i && i.focus({ preventScroll: true }); }); },
      place() { const i = this.$refs.in, p = this.$refs.pop; if (!i || !p) return; if (this.inl) { const q = i.getBoundingClientRect(); this.pos = { transformOrigin: Math.max(0, Math.round(q.width - 22)) + 'px 0' }; this.$nextTick(() => this.reveal()); return; } const r = i.getBoundingClientRect(), w = p.offsetWidth || 300, h = p.scrollHeight || p.offsetHeight || 380; const am = document.querySelector('.appmain'), lim = am ? am.getBoundingClientRect().right - 8 : window.innerWidth - 8; /* 14h2c (N2): kalendár nepresahuje do pravého menu (flip podľa voľného miesta v .appmain) */ const left = Math.max(8, Math.min(r.left, lim - w)); const ox = Math.round(Math.max(0, Math.min(w, r.right - 22 - left))) + 'px'; const vw = window.innerWidth, vh = window.innerHeight, below = vh - r.bottom - 14, above = r.top - 14;
        /* kalendár nikdy neprekryje vlastné pole: pod ním, nad ním, inak vedľa neho, inak v väčšom priestore so skrolovaním */
        if (h <= below || (h > above && below >= above && !(lim - r.right - 8 >= w || r.left - 16 >= w))) this.pos = { left: left + 'px', top: r.bottom + 6 + 'px', transformOrigin: ox + ' 0', maxHeight: h > below ? below + 'px' : '', overflowY: h > below ? 'auto' : '' };
        else if (h <= above || !(lim - r.right - 8 >= w || r.left - 16 >= w)) this.pos = { left: left + 'px', bottom: vh - r.top + 6 + 'px', top: 'auto', transformOrigin: ox + ' 100%', maxHeight: h > above ? above + 'px' : '', overflowY: h > above ? 'auto' : '' };
        else { const right = lim - r.right - 8 >= w; this.pos = { left: (right ? r.right + 8 : r.left - 8 - w) + 'px', top: Math.max(8, Math.min(r.top + r.height / 2 - h / 2, vh - h - 8)) + 'px', transformOrigin: (right ? '0 ' : '100% ') + '50%' }; } }, /* 14f1: origin animácie pri ikone kalendára; po audite C F1: bez prekrytia poľa */
      /* 14i-int (C2): vložený kalendár – rolovateľný rodič sa posunie tak, aby bolo vidno pole aj celý kalendár (nie len spodok kalendára s orezaným poľom) */
      reveal() { const p = this.$refs.pop, i = this.$refs.in; if (!p || !i) return; let sc = p.parentElement; while (sc && !(/(auto|scroll)/.test(getComputedStyle(sc).overflowY) && sc.scrollHeight > sc.clientHeight)) sc = sc.parentElement; if (!sc) return; const s = sc.getBoundingClientRect(), pr = p.getBoundingClientRect(), f = (i.closest('.field') || i).getBoundingClientRect(); const dB = pr.top + p.offsetHeight - (s.bottom - 8), dT = f.top - (s.top + 8); sc.scrollTop += Math.min(Math.max(0, dB), dT); },
      mv(n) { const m = this.vm.m + n; this.vm = { y: this.vm.y + Math.floor(m / 12), m: ((m % 12) + 12) % 12 }; },
      focusCur() { this.$nextTick(() => { const b = this.$refs.pop && this.$refs.pop.querySelector('.dtp-d[data-k="' + key(this.cursor) + '"]'); b && b.focus({ preventScroll: true }); }); },
      go(d) { this.cursor = d; this.vm = { y: d.getFullYear(), m: d.getMonth() }; this.focusCur(); },
      setDay(d) { const [h, mi] = (this.tm && /^\d{1,2}:\d{2}$/.test(this.tm) ? this.tm : this.time()).split(':').map(Number); this.emit(new Date(d.getFullYear(), d.getMonth(), d.getDate(), this.dateOnly ? 0 : h, this.dateOnly ? 0 : mi).getTime()); },
      pick(c) { const [y, m, d] = c.k.split('-').map(Number); const dd = new Date(y, m - 1, d); this.cursor = dd; this.setDay(dd); if (this.dateOnly) this.close(true); },
      setTime() { const t = this.tm.trim(); const m = /^(\d{1,2}):(\d{2})$/.exec(t); if (!m || +m[1] > 23 || +m[2] > 59) { this.tm = this.time(); return; } this.tm = pad(+m[1]) + ':' + m[2]; const d = this.cur ? this.cur.d : this.cursor; this.emit(new Date(d.getFullYear(), d.getMonth(), d.getDate(), +m[1], +m[2]).getTime()); },
      preset(p) { const d = day(new Date(), p[1]); const t = (p[2] || this.time()).split(':').map(Number); this.emit(new Date(d.getFullYear(), d.getMonth(), d.getDate(), this.dateOnly ? 0 : t[0], this.dateOnly ? 0 : t[1]).getTime()); this.close(true); },
      inKey(e) { if (e.key === 'ArrowDown' || (e.altKey && e.key === 'ArrowUp')) { e.preventDefault(); this.show(); } },
      dayKey(e) {
        const k = e.key, c = this.cursor; if (!c) return; let n = null;
        if (k === 'ArrowLeft') n = day(c, -1); else if (k === 'ArrowRight') n = day(c, 1); else if (k === 'ArrowUp') n = day(c, -7); else if (k === 'ArrowDown') n = day(c, 7);
        else if (k === 'Home') n = day(c, -((c.getDay() + 6) % 7)); else if (k === 'End') n = day(c, 6 - ((c.getDay() + 6) % 7));
        else if (k === 'PageUp' || k === 'PageDown') { const s = k === 'PageUp' ? -1 : 1, mm = e.shiftKey ? 12 * s : s; const t = new Date(c.getFullYear(), c.getMonth() + mm, 1); n = new Date(t.getFullYear(), t.getMonth(), Math.min(c.getDate(), new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate())); }
        if (!n) return; e.preventDefault(); this.go(n);
      }
    },
    template: `<div class="dtp" ref="root" :class="{sm,open,bad,dto:dateOnly}"><input ref="in" class="inp dtp-in" :class="{req,sm,'is-err':bad}" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" :id="id" :value="modelValue" :placeholder="ph" :disabled="disabled" :aria-label="!fld&&label?label:null" :aria-invalid="bad?'true':null" aria-haspopup="dialog" :aria-expanded="open?'true':'false'" :aria-controls="open?pid:null" @input="onInput" @change="onChange" @keydown="inKey"><button type="button" ref="btn" class="dtp-b" :disabled="disabled" :aria-label="'Otvoriť kalendár'+(label?': '+label:'')" aria-haspopup="dialog" :aria-expanded="open?'true':'false'" :aria-controls="open?pid:null" @click="toggle"><ic n="calendar" :s="20"></ic></button>
      <teleport to=".frame" :disabled="inl"><transition name="pop"><div class="dtp-pop" :class="{inl}" v-if="open" ref="pop" :id="pid" role="dialog" aria-label="Výber dátumu" :style="pos">
        <div class="dtp-h"><button type="button" class="icon-btn" aria-label="Predchádzajúci mesiac" @click="mv(-1)"><ic n="chl" :s="18"></ic></button><b class="dtp-t" aria-live="polite">{{ title }}</b><button type="button" class="icon-btn" aria-label="Nasledujúci mesiac" @click="mv(1)"><ic n="chr" :s="18"></ic></button></div>
        <table class="dtp-g" role="grid" :aria-label="title"><thead><tr><th v-for="h in HEAD" :key="h[0]" scope="col" :abbr="h[1]">{{ h[0] }}</th></tr></thead><tbody><tr v-for="(w,i) in weeks" :key="i"><td v-for="c in w" :key="c.k" role="gridcell" :aria-selected="c.sel?'true':'false'"><button type="button" class="dtp-d" :class="{out:c.out,sel:c.sel,today:c.today}" :data-k="c.k" :tabindex="c.cur?0:-1" :aria-label="c.lbl" :aria-current="c.today?'date':null" @click="pick(c)" @keydown="dayKey">{{ c.d }}</button></td></tr></tbody></table>
        <div class="dtp-tm" v-if="!dateOnly"><label :for="pid+'-t'">Čas</label><input :id="pid+'-t'" class="inp sm" v-model="tm" inputmode="numeric" autocomplete="off" placeholder="HH:mm" maxlength="5" @change="setTime" @keydown.enter.prevent="setTime();close(true)"></div>
        <div class="dtp-c" role="group" aria-label="Rýchly výber"><button v-for="p in PRE" :key="p[0]" type="button" class="chip sm" @click="preset(p)">{{ p[0] }}</button></div>
        <div class="dtp-f"><button type="button" class="btn btn-sm btn-white" @click="setTime();close(true)">Zavrieť</button></div>
      </div></transition></teleport></div>`
  };
})();

