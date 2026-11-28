/* Info3 – jeden rozsah aplikácie (bez prepínača režimov): kompromis medzi pôvodnou mobilnou aplikáciou (v55) a Info2.
   V telefóne sa prevádzkuje a ľahko upravuje: správy, prepnutie a zverejnenie playlistu, úpravy playlistu a snímok, fotky, schvaľovanie,
   stav doručenia, záznam aktivít, prehľad zdrojov dát a zariadení, zapínanie hlásení.
   V počítači sa tvorí a spravuje: nový playlist od nuly, nové snímky a rozloženia, mazanie, zvuková knižnica, nastavenia systému.
   Čo smie používateľ robiť, vždy určuje jeho rola (desktopová matica oprávnení). */
(function () {
  const { C } = window.MAPP;
  M.mode = 'simple'; M.modeChosen = true;
  M.full = () => false;           /* časti Info2 „len v úplnom režime“ ostávajú v Info3 v počítači */
  M.setMode = () => { };
  M.I3 = true;
  const pc = () => true;
  /* obrazovky, ktoré sú v Info3 len v počítači */
  M.FULLONLY = { plnew: pc, slnew: pc, patnew: pc, pat: pc, 'set-ai': pc, 'set-cloud': pc, 'set-zdielanie': pc, 'set-opravnenia': pc, 'set-zvuk': pc, group: (p) => !p.id, obsah: (p) => p.seg === 'vzory' };
  M.openMode = () => { };
  C['s-modeblock'] = { template: `<div class="pg"><div class="empty"><ic n="monitor" :s="40"></ic><p class="h3">Toto sa robí v počítači</p><p class="sm">Nový playlist od nuly, nové snímky a rozloženia, mazanie obsahu, zvuková knižnica a nastavenia systému sú v desktopovej verzii Info Designer.</p>
  <div class="btns mt" style="justify-content:center"><button class="btn btn-s" @click="M.back()">Späť</button></div></div></div>` };
  C['m-fullhint'] = { props: { t: String }, template: `<p class="note mt2"><ic n="monitor" :s="16"></ic><span>{{ t }}</span></p>` };
  C['m-mode'] = { template: '<span></span>' };
  C['sh-mode'] = { template: '<div class="sh-b"></div>' };
})();
