/* Info4 – spoločné pre Info2 a Info3: výber režimu aplikácie (Pôvodná, Info2 jednoduchý, Info2 úplný, Info3).
   Zoznam režimov (window.WZ_MODES) a prepnutie (window.WZ_SWITCH) dopĺňa zdroje/build.py, rovnaké sú aj v pôvodnej aplikácii. */
(function () {
  if (!window.WZ_I4) return;
  const { C } = window.MAPP;
  C['m-i4'] = {
    props: { cur: String },
    computed: { W() { return window.WZ_MODES || []; } },
    template: `<div class="list"><m-opt v-for="t in W" :key="t[0]" :on="t[0]===cur" :t="t[1]" :s="t[2]" @pick="t[0]!==cur&&M.switchApp(t[0])"></m-opt></div>`
  };
})();
