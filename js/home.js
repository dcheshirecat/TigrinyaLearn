/* ══════════════════════════════════════════════════════════════
   First-time setup (welcome flow), the Practice tab, and the "Me" tab
   (progress + card collection). Loaded after path.js.
══════════════════════════════════════════════════════════════ */

/* ── Welcome flow: 3 quick questions, then straight into Unit 1 ── */
const WELCOME_Q = [
  {key:'reason', title:'Why are you learning Tigrinya?', sub:'This helps us pick examples that matter to you.',
   opts:[['heritage','👨‍👩‍👧','Family & heritage','Talk with relatives, reconnect with roots'],
         ['travel','✈️','Travel','Visit Eritrea or Tigray'],
         ['people','❤️','Partner or friends','Speak with someone close to you'],
         ['work','💼','Work or study',''],
         ['curious','🌍','Just curious','']]},
  {key:'scriptLevel', title:'Can you read the Ge\'ez script?', sub:'Tigrinya is written in fidel: ሀ ለ ሐ መ …',
   opts:[[0,'🌱','Not yet','The letters are new to me'],
         [1,'📖','A little','I know some letters'],
         [2,'✍️','Yes','I can read words']]},
  {key:'goal', title:'Pick a daily goal', sub:'Answers per day. You can change it later in Me.',
   opts:[[10,'☕','Casual','10 a day · about 5 minutes'],
         [20,'🚶','Regular','20 a day · about 10 minutes'],
         [30,'🏃','Serious','30 a day · about 15 minutes'],
         [50,'🔥','Intense','50 a day · about 25 minutes']]},
];
let wlStep = 0;
function needsWelcome(){
  ensureState();
  if (S.onboarded) return false;
  if ((S.xp || 0) > 0 || Object.keys(S.srs).length){ S.onboarded = true; save(); return false; }   // existing learner
  return true;
}
function showWelcome(){ wlStep = 0; renderWelcome(); goNav('welcome'); }
function renderWelcome(){
  const body = $id('wl-body'), n = WELCOME_Q.length;
  const dots = '<div class="wl-dots">' + Array.from({length:n + 1}, (_, i) => '<i class="' + (i <= wlStep ? 'on' : '') + '"></i>').join('') + '</div>';
  const back = wlStep > 0 ? '<button class="back" onclick="wlStep--;renderWelcome()" aria-label="Back">←</button>' : '<span style="width:40px"></span>';
  if (wlStep === 0){
    body.innerHTML =
      '<div class="wl-hero"><div class="wl-ge ge">ትግርኛ</div><div class="wl-title">Learn Tigrinya</div>' +
      '<div class="wl-sub">The language of Eritrea and Ethiopia\'s Tigray region, spoken by around 9 million people.</div>' +
      '<div class="wl-letters ge">ሰ ላ ም</div></div>' +
      '<div class="wl-foot"><button class="btn" onclick="wlStep=1;renderWelcome()">Get started</button><div class="wl-small">Three quick questions · 30 seconds</div></div>';
    return;
  }
  if (wlStep <= n){
    const q = WELCOME_Q[wlStep - 1];
    body.innerHTML = '<div class="wl-top">' + back + dots + '<button class="wl-skip" onclick="finishWelcome(false)">Skip</button></div>' +
      '<div class="wl-q">' + esc(q.title) + '</div><div class="wl-qsub ge-mix">' + esc(q.sub) + '</div>' +
      '<div class="wl-opts">' + q.opts.map(([v, ico, label, sub]) =>
        '<button class="choice wl-opt' + (S[q.key] === v ? ' sel' : '') + '" onclick="wlPick(\'' + q.key + '\',' + JSON.stringify(v).replace(/"/g, '&quot;') + ',this)">' +
        '<span class="wl-ico">' + ico + '</span><span><span class="wl-label">' + esc(label) + '</span>' + (sub ? '<span class="c-sub">' + esc(sub) + '</span>' : '') + '</span></button>').join('') + '</div>';
    return;
  }
  const newScript = (S.scriptLevel || 0) === 0;
  body.innerHTML = '<div class="wl-top">' + back + dots + '<span style="width:40px"></span></div>' +
    '<div class="wl-hero" style="padding-top:1rem"><div class="pd-ico">🎉</div><div class="wl-title">You\'re all set</div><div class="wl-sub">Here\'s your plan</div></div>' +
    '<div class="unit-card" style="margin:0"><div class="uc-top"><span class="uc-ico">🤝</span><div><div class="uc-kicker">Unit 1 · <span class="ge">ሰላምታ</span></div><div class="uc-title">Hello!</div></div></div>' +
    '<div class="wl-plan">Greetings, "how are you?", please and goodbye · 5 short lessons</div></div>' +
    '<div class="wl-plan-row">🎯 Daily goal: <b>' + S.goal + ' answers</b></div>' +
    (newScript ? '<div class="wl-plan-row">✍️ New to the script? The <b>Alphabet</b> in Learn shows every letter with its sound.</div>' : '') +
    '<div class="wl-plan-row">🧠 Daily Review brings words back just before you\'d forget them.</div>' +
    '<div class="wl-foot"><button class="btn" onclick="finishWelcome(true)">Start Unit 1 →</button><button class="btn ghost" onclick="finishWelcome(false)">Look around first</button></div>';
}
function wlPick(key, val, el){
  S[key] = val; save();
  document.querySelectorAll('.wl-opt').forEach(b => b.classList.toggle('sel', b === el));
  setTimeout(() => { wlStep++; renderWelcome(); }, 180);
}
function finishWelcome(start){
  S.onboarded = true; save();
  if (start) startStep(0, 0); else goNav('home');
}

/* ── Practice tab ── */
function weakWords(){
  ensureState();
  const errs = S.wordErrors || {};
  return allWords().map(({c, w}) => {
    const x = S.srs[srsKey(c, w)], e = errs[c + ':' + w.t] || 0;
    return {c, w, score:(x ? x.l * 2 + (x.i < 1 ? 1 : 0) : 0) + e};
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score);
}
function startWeak(){
  const list = weakWords().slice(0, 15).map(({c, w}) => ({c, w}));
  if (!list.length){ toast('No mistakes to practise yet — nice work!'); return; }
  rvQ = shuf(list); rvI = 0; rvN = 0; goNav('review'); showRv();
}
function renderPractice(){
  ensureState();
  const due = srsDue().length, weak = weakWords().length;
  $id('pr-review-sub').textContent = due ? due + ' words due now' : 'Nothing due — new words unlock daily';
  $id('pr-weak-sub').textContent = weak ? weak + ' words you\'ve missed' : 'Words you get wrong collect here';
}

/* ── Me tab: card collection entry at the top of Progress ── */
const _homeRenderProg = renderProg;
renderProg = function(){
  _homeRenderProg();
  const list = $id('prog-list');
  const owned = new Set(S.collection || []).size;
  const el = document.createElement('button');
  el.className = 'me-cards';
  el.onclick = () => goNav('cards');
  el.innerHTML = '<span class="me-cards-ico">🃏</span><span class="me-cards-txt"><b>Card collection</b><span>' + owned + ' of ' + ALL_CARDS.length + ' cards · ' + (S.coins || 0) + ' 🪙 to spend</span></span><span class="uc-link">Open ›</span>';
  list.insertBefore(el, list.firstChild);
};

/* ── Navigation: init new tabs, keep "Me" highlighted on the card screens ── */
const _homeGoNav = goNav;
goNav = function(id){
  _homeGoNav(id);
  if (id === 'practice') renderPractice();
  if (id === 'cards'){ const nb = $id('nb-prog'); if (nb) nb.classList.add('active'); }
};
LESSON_SCREENS.add('welcome');

/* ── Home: show the alphabet tip to people who are new to the script ── */
const _homeUpdateHome = updateHome;
updateHome = function(){
  _homeUpdateHome();
  const tip = $id('h-script-tip');
  if (tip) tip.hidden = !((S.scriptLevel === 0) && (S.fidelLearned || 0) < 5);
};

if (needsWelcome()) showWelcome();
