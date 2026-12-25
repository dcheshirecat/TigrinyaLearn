/* ══════════════════════════════════════════════════════════════
   Profile: customizable avatar, display name, level title, stats and
   a 7-day activity chart at the top of the Me tab. Loaded after home.js.
══════════════════════════════════════════════════════════════ */

/* ── Avatar options ── */
const AV_CHARS = ['🦁','🐪','🦅','🐆','🦒','🐢','🦉','🐬','🐝','🌺','🌴','☕','🌙','⭐','🎶','📚','🏔️','🌊'];
const AV_LETTERS = ['ሰ','ላ','ም','ት','ግ','ር','ኛ','ኣ','ደ','ሓ','ብ','ዓ','ፍ','ሮ','ዜ','ጸ','ቐ','ኸ'];
const AV_COLORS = ['#d4572a','#e2b13c','#4f9a6b','#2f6fa8','#7b4fb8','#b8406a','#3a7f86','#5e4a3a'];
const AV_PATTERNS = [
  {id:'none',  label:'Plain'},
  {id:'tilet', label:'Tilet'},     /* woven-border stripes, like traditional dress */
  {id:'rays',  label:'Sun'},
  {id:'dots',  label:'Dots'},
];
/* Frames are unlocked by progress */
const AV_FRAMES = [
  {id:'none',   label:'None',    need:'',                           ok:() => true},
  {id:'bronze', label:'Bronze',  need:'Reach level 3',              ok:s => lv(s.xp) >= 3},
  {id:'silver', label:'Silver',  need:'Reach level 6',              ok:s => lv(s.xp) >= 6},
  {id:'gold',   label:'Gold',    need:'Reach level 10',             ok:s => lv(s.xp) >= 10},
  {id:'flame',  label:'Flame',   need:'Keep a 7-day streak',        ok:s => (s.bestDayStreak || 0) >= 7},
  {id:'fidel',  label:'Fidel',   need:'Explore all alphabet families', ok:s => (s.fidelLearned || 0) >= FIDEL.length},
  {id:'path',   label:'Explorer',need:'Finish 5 path units',        ok:() => PATH_UNITS.filter(unitComplete).length >= 5},
];
const LEVEL_TITLES = [[1,'ጀማሪ','Beginner'],[3,'ተማሃራይ','Student'],[6,'ተዛራቢ','Speaker'],[10,'ክኢላ','Skilled'],[15,'ሊቅ','Scholar']];

function ensureProfile(){
  ensureState();
  S.avatar = Object.assign({kind:'char', v:'🦁', bg:'#d4572a', pat:'tilet', frame:'none'}, S.avatar || {});
  if (!S.since) S.since = todayN();
  S.hist = S.hist || {};
  if ((S.daily.n || 0) > (S.hist[todayN()] || 0)) S.hist[todayN()] = S.daily.n;
  S.bestDayStreak = Math.max(S.bestDayStreak || 0, currentDayStreak());
}
function levelTitle(){ const l = lv(S.xp); let t = LEVEL_TITLES[0]; LEVEL_TITLES.forEach(x => { if (l >= x[0]) t = x; }); return t; }
function avatarHTML(a, size){
  a = a || S.avatar;
  const glyph = a.kind === 'letter' ? '<span class="av-glyph ge">' + esc(a.v) + '</span>' : '<span class="av-glyph">' + esc(a.v) + '</span>';
  return '<span class="av av-' + esc(a.pat) + ' av-frame-' + esc(a.frame) + '" style="--av-bg:' + esc(a.bg) + ';--av-size:' + (size || 64) + 'px">' + glyph + '</span>';
}

/* ── Activity history (answers per day) ── */
const _profLog = logActivity;
logActivity = function(){
  _profLog();
  ensureProfile();
  S.hist[todayN()] = Math.max(S.hist[todayN()] || 0, S.daily.n);
  save();
};

/* ── Avatar editor ── */
let avDraft = null, avTab = 'char';
function openAvatarEditor(){ ensureProfile(); avDraft = Object.assign({}, S.avatar); avTab = 'char'; $id('av-name').value = S.name || ''; renderAvatarEditor(); goNav('avatar'); }
function avSet(k, v){ avDraft[k] = v; renderAvatarEditor(); }
function avSetTab(t){ avTab = t; renderAvatarEditor(); }
function renderAvatarEditor(){
  $id('av-preview').innerHTML = avatarHTML(avDraft, 132);
  document.querySelectorAll('#av-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === avTab));
  let html = '';
  if (avTab === 'char'){
    html = '<div class="av-sub">Characters</div><div class="av-grid">' + AV_CHARS.map(c => '<button class="av-opt' + (avDraft.kind === 'char' && avDraft.v === c ? ' sel' : '') + '" onclick="avDraft.kind=\'char\';avSet(\'v\',\'' + c + '\')">' + c + '</button>').join('') + '</div>' +
           '<div class="av-sub">Fidel letters</div><div class="av-grid">' + AV_LETTERS.map(c => '<button class="av-opt ge' + (avDraft.kind === 'letter' && avDraft.v === c ? ' sel' : '') + '" onclick="avDraft.kind=\'letter\';avSet(\'v\',\'' + c + '\')">' + c + '</button>').join('') + '</div>';
  } else if (avTab === 'color'){
    html = '<div class="av-grid colors">' + AV_COLORS.map(c => '<button class="av-swatch' + (avDraft.bg === c ? ' sel' : '') + '" style="background:' + c + '" aria-label="Colour ' + c + '" onclick="avSet(\'bg\',\'' + c + '\')"></button>').join('') + '</div>';
  } else if (avTab === 'pattern'){
    html = '<div class="av-grid wide">' + AV_PATTERNS.map(p => '<button class="av-card' + (avDraft.pat === p.id ? ' sel' : '') + '" onclick="avSet(\'pat\',\'' + p.id + '\')">' + avatarHTML(Object.assign({}, avDraft, {pat:p.id, frame:'none'}), 56) + '<span>' + p.label + '</span></button>').join('') + '</div>';
  } else {
    html = '<div class="av-grid wide">' + AV_FRAMES.map(f => { const ok = f.ok(S); return '<button class="av-card' + (avDraft.frame === f.id ? ' sel' : '') + (ok ? '' : ' locked') + '" ' + (ok ? 'onclick="avSet(\'frame\',\'' + f.id + '\')"' : 'onclick="toast(\'🔒 ' + f.need + ' to unlock\')"') + '>' + avatarHTML(Object.assign({}, avDraft, {frame:f.id}), 56) + '<span>' + (ok ? '' : '🔒 ') + f.label + '</span>' + (ok ? '' : '<small>' + f.need + '</small>') + '</button>'; }).join('') + '</div>';
  }
  $id('av-options').innerHTML = html;
}
function saveAvatar(){
  S.avatar = avDraft; S.name = ($id('av-name').value || '').trim().slice(0, 24); save();
  toast('✨ Profile saved'); goNav('prog');
}

/* ── Stats ── */
function profileStats(){
  const words = S.wl.filter(k => !k.startsWith('A:')).length;
  const acc = S.tot ? Math.round(S.cor / S.tot * 100) : 0;
  const lessons = PATH_UNITS.reduce((a, u) => a + unitDoneCount(u), 0);
  const ach = ACHS.filter(a => S.wl.includes('A:' + a.id)).length;
  return [
    ['📖', words, 'words learned'],
    ['🎯', acc + '%', 'accuracy'],
    ['🔥', currentDayStreak(), 'day streak'],
    ['🏅', S.bestDayStreak || 0, 'best streak'],
    ['🧭', lessons, 'lessons done'],
    ['🧠', S.reviews || 0, 'reviews'],
    ['⭐', S.xp || 0, 'total XP'],
    ['🏆', ach + '/' + ACHS.length, 'achievements'],
  ];
}
function weekChart(){
  const t = todayN(), days = [], names = ['Su','Mo','Tu','We','Th','Fr','Sa'];
  for (let i = 6; i >= 0; i--){ const d = t - i; days.push({d, n:S.hist[d] || 0, lbl:names[new Date(d * 86400000).getUTCDay()]}); }
  const max = Math.max(S.goal, ...days.map(x => x.n)), total = days.reduce((a, x) => a + x.n, 0);
  const goalPct = S.goal / max * 100;
  return '<div class="wk-head"><b>This week</b><span>' + total + ' answers · goal ' + S.goal + '/day</span></div>' +
    '<div class="wk" role="img" aria-label="Answers per day for the last 7 days: ' + days.map(x => x.lbl + ' ' + x.n).join(', ') + '">' +
    '<div class="wk-goal" style="bottom:calc(' + goalPct + '% * 0.82 + 18px)"><span>goal</span></div>' +
    days.map((x, i) => '<div class="wk-col' + (i === 6 ? ' today' : '') + '"><span class="wk-n">' + (x.n || '') + '</span><div class="wk-bar' + (x.n >= S.goal ? ' met' : '') + '" style="height:' + (x.n / max * 82) + '%"></div><span class="wk-lbl">' + x.lbl + '</span></div>').join('') +
    '</div>';
}

/* ── Me tab: profile header, stats and chart above the rest ── */
const _profRenderProg = renderProg;
renderProg = function(){
  ensureProfile();
  _profRenderProg();
  const list = $id('prog-list'), [, ge, en] = levelTitle(), l = lv(S.xp);
  const since = new Date(S.since * 86400000).toLocaleDateString(undefined, {month:'long', year:'numeric', timeZone:'UTC'});
  const wrap = document.createElement('div'); wrap.className = 'profile';
  wrap.innerHTML =
    '<div class="pf-head"><button class="pf-av" onclick="openAvatarEditor()" aria-label="Edit avatar">' + avatarHTML(S.avatar, 84) + '<span class="pf-edit">✎</span></button>' +
    '<div class="pf-id"><div class="pf-name">' + esc(S.name || 'Learner') + '</div><div class="pf-title"><span class="ge">' + ge + '</span> · ' + en + ' · Level ' + l + '</div><div class="pf-since">Learning since ' + since + '</div></div></div>' +
    '<button class="btn ghost pf-btn" onclick="openAvatarEditor()">Edit profile</button>' +
    '<div class="pf-stats">' + profileStats().map(([i, n, l2]) => '<div class="pf-stat"><span class="pf-i">' + i + '</span><b>' + n + '</b><span>' + l2 + '</span></div>').join('') + '</div>' +
    '<div class="pf-card">' + weekChart() + '</div>';
  list.insertBefore(wrap, list.firstChild);
};

/* ── Small avatar on Home, linking to Me ── */
const _profUpdateHome = updateHome;
updateHome = function(){
  ensureProfile(); _profUpdateHome();
  const slot = $id('h-avatar'); if (slot) slot.innerHTML = avatarHTML(S.avatar, 38);
};
LESSON_SCREENS.add('avatar');
ensureProfile();
