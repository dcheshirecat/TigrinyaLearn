/* Shows where each word comes from (see docs/VERIFICATION.md) on flashcards and in Daily Review. */
function sourceLine(g){
  const r = (typeof WORD_SOURCES !== 'undefined') && WORD_SOURCES[g];
  if (!r) return '';
  const label = {confirmed:'✓ US Defense Language Institute course', attested:'📗 Published Tigrinya dictionaries', reference:'📘 ' + r.ref, review:'⚠️ Awaiting native-speaker review'}[r.lvl] || '';
  return '<div class="src-line" title="' + esc(r.ref) + '">Source: ' + esc(label) + '</div>';
}
const _srcShowFC = showFC;
showFC = function(){
  _srcShowFC();
  const w = fcDeck[fcIdx], back = document.querySelector('#flashcard .fc-back');
  let el = document.getElementById('fc-src');
  if (!el){ el = document.createElement('div'); el.id = 'fc-src'; back.appendChild(el); }
  el.innerHTML = w ? sourceLine(w.g) : '';
};
const _srcRvReveal = rvReveal;
rvReveal = function(){
  _srcRvReveal();
  const it = rvQ[rvI]; if (it) $id('rv-back').insertAdjacentHTML('beforeend', sourceLine(it.w.g));
};
