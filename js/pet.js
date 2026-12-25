/* ══════════════════════════════════════════════════════════════
   Pet (hatch an egg with lesson XP, then feed and play) and the Shop
   (avatar accessories, pet food, toys). Replaces the trading cards.
   Loaded after profile.js.
══════════════════════════════════════════════════════════════ */
const PET_DECAY_PER_DAY = 20;   // hunger/happiness lost per day without care
const PET_PLAY_COOLDOWN = 60 * 60 * 1000;

/* Emoji that some older phones can't draw (🫏 is Unicode 15) fall back to `alt` */
const _emojiOk = {};
function emojiOk(e){
  if (e in _emojiOk) return _emojiOk[e];
  try {
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
    x.textBaseline = 'top'; x.font = '28px sans-serif'; x.fillText(e, 0, 0);
    const d = x.getImageData(0, 0, 32, 32).data; let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
    return (_emojiOk[e] = n > 40);
  } catch (_) { return (_emojiOk[e] = true); }
}
function petEmoji(sp){ return sp.alt && !emojiOk(sp.em) ? sp.alt : sp.em; }
function petSpecies(){ return S.pet ? PETS.find(p => p.id === S.pet.species) : null; }
function petXP(){ return S.pet ? Math.max(0, (S.xp || 0) - S.pet.xp0) : 0; }
function petStage(){ const x = petXP(); let st = PET_STAGES[0]; PET_STAGES.forEach(s => { if (x >= s.xp) st = s; }); return st; }
function petNext(){ const i = PET_STAGES.indexOf(petStage()); return PET_STAGES[i + 1] || null; }

function ensurePet(){
  ensureState();
  S.owned = S.owned || {};          // item id -> count (accessories/toys: 1)
  /* One-time trade-in of the old trading cards for coins */
  if (!S.cardsTraded){
    const n = (S.collection || []).length;
    if (n){ S.coins = (S.coins || 0) + n * 10; S.cardTradeIn = n * 10; }
    S.cardsTraded = true;
  }
  if (S.pet){
    const t = todayN(), days = t - (S.pet.tick || t);
    if (days > 0 && petStage().id !== 'egg'){
      S.pet.food = Math.max(0, S.pet.food - days * PET_DECAY_PER_DAY);
      S.pet.joy  = Math.max(0, S.pet.joy  - days * PET_DECAY_PER_DAY);
    }
    S.pet.tick = t;
  }
  save();
}
function petMood(){
  if (!S.pet || petStage().id === 'egg') return null;
  const {food, joy} = S.pet;
  if (food < 30) return ['😋', 'Hungry — time for a snack!'];
  if (joy < 30)  return ['🥺', 'Bored — play together!'];
  if (food > 70 && joy > 70) return ['😄', 'Very happy'];
  return ['🙂', 'Content'];
}

/* Lessons make the pet happy too (and hatch the egg through XP) */
const _petLog = logActivity;
logActivity = function(){
  _petLog();
  if (S.pet && petStage().id !== 'egg'){ S.pet.joy = Math.min(100, S.pet.joy + 2); }
  const st = S.pet ? petStage().id : null;
  if (S.pet && st !== S.pet.lastStage){
    const sp = petSpecies(), was = S.pet.lastStage; S.pet.lastStage = st;
    if (was === 'egg') setTimeout(() => toast('🐣 Your egg hatched! Meet ' + (S.pet.name || sp.en) + '!'), 500);
    else if (st === 'adult') setTimeout(() => toast('🎉 ' + (S.pet.name || sp.en) + ' is all grown up!'), 500);
  }
  save();
};

/* ── Pet screen ── */
function eggHTML(sp, pct, size){
  const cracks = pct >= 66 ? ' crack2' : pct >= 33 ? ' crack1' : '';
  return '<div class="egg' + cracks + '" style="--egg-a:' + sp.egg[0] + ';--egg-b:' + sp.egg[1] + ';--egg-size:' + (size || 150) + 'px"><i></i><i></i><i></i></div>';
}
function renderPet(){
  ensurePet();
  const box = $id('pet-body');
  if (!S.pet){ renderAdopt(); return; }
  const sp = petSpecies(), st = petStage(), nx = petNext(), x = petXP();
  const pct = nx ? Math.min(100, Math.round((x - st.xp) / (nx.xp - st.xp) * 100)) : 100;
  const mood = petMood();
  const scale = {egg:1, baby:0.7, young:0.85, adult:1}[st.id];
  const visual = st.id === 'egg' ? eggHTML(sp, pct) :
    '<div class="pet-em" style="font-size:' + (7 * scale) + 'rem">' + petEmoji(sp) + '</div>' +
    (S.pet.acc && S.pet.acc.length ? '<div class="pet-acc">' + S.pet.acc.map(id => (SHOP_ITEMS.find(i => i.id === id) || {}).em).join('') + '</div>' : '');
  const name = esc(S.pet.name || sp.en);
  const foods = SHOP_ITEMS.filter(i => i.type === 'food'), toys = SHOP_ITEMS.filter(i => i.type === 'toy');
  box.innerHTML =
    '<div class="habitat hab-' + sp.habitat + '">' + (mood ? '<div class="pet-bubble">' + mood[0] + '</div>' : '') + visual + '</div>' +
    '<div class="pet-id"><div class="pet-name">' + name + '</div>' +
    '<div class="pet-kind">' + esc(sp.en) + (sp.ge ? ' · <span class="ge">' + sp.ge + '</span> <i>' + sp.tr + '</i>' : '') + '</div>' +
    '<span class="pet-stage">' + st.label + '</span></div>' +
    '<div class="pf-card"><div class="wk-head"><b>' + (st.id === 'egg' ? 'Hatching' : nx ? 'Growing up' : 'All grown up') + '</b><span>' + (nx ? (x - st.xp) + ' / ' + (nx.xp - st.xp) + ' XP' : x + ' XP together') + '</span></div>' +
    '<div class="ex-bar"><div style="width:' + pct + '%"></div></div>' +
    '<div class="pet-hint">' + (st.id === 'egg' ? 'Earn XP in lessons to hatch your egg — ' + Math.max(0, nx.xp - x) + ' XP to go.' : nx ? 'Keep learning: ' + (nx.xp - x) + ' more XP until ' + nx.label.toLowerCase() + '.' : esc(sp.fact)) + '</div></div>' +
    (st.id === 'egg' ? '<div class="pf-card pet-fact">💡 ' + esc(sp.fact) + (sp.rel ? '<br><span class="ge-mix">It\'s ' + esc(sp.rel) + '.</span>' : '') + '</div>' :
     '<div class="pf-card"><div class="need"><span>🍽️ Fed</span><div class="ex-bar"><div style="width:' + S.pet.food + '%"></div></div></div>' +
     '<div class="need"><span>💛 Happy</span><div class="ex-bar"><div style="width:' + S.pet.joy + '%"></div></div></div>' +
     '<div class="pet-hint">' + (mood ? mood[1] + ' · ' : '') + 'Favourite food: ' + (SHOP_ITEMS.find(i => i.feeds === sp.food) || {}).em + '</div></div>' +
     '<div class="sec-label" style="margin:0.4rem 0 0">Feed</div><div class="inv">' + foods.map(f => invBtn(f, 'petFeed')).join('') + '</div>' +
     '<div class="sec-label" style="margin:0.4rem 0 0">Play</div><div class="inv">' + toys.map(t => invBtn(t, 'petPlay')).join('') + '</div>') +
    '<button class="btn ghost" onclick="openShop(\'' + (st.id === 'egg' ? 'acc' : 'food') + '\')">🛍️ Shop · ' + (S.coins || 0) + ' 🪙</button>';
}
function invBtn(item, fn){
  const n = S.owned[item.id] || 0;
  return '<button class="inv-item' + (n ? '' : ' none') + '" onclick="' + (n ? fn + '(\'' + item.id + '\')' : 'openShop(\'' + item.type + '\')') + '"><span>' + item.em + '</span><small>' + (item.type === 'toy' ? (n ? 'Play' : 'Buy') : (n ? '×' + n : 'Buy')) + '</small></button>';
}
function petFeed(id){
  const item = SHOP_ITEMS.find(i => i.id === id), sp = petSpecies();
  if (!S.owned[id]) return;
  if (S.pet.food >= 100){ toast((S.pet.name || sp.en) + ' is full!'); return; }
  S.owned[id]--; const fav = item.feeds === sp.food;
  S.pet.food = Math.min(100, S.pet.food + (fav ? 40 : 20)); S.pet.joy = Math.min(100, S.pet.joy + (fav ? 10 : 0));
  save(); toast(fav ? '😋 Favourite food! Yum!' : 'Nom nom!'); renderPet();
}
function petPlay(id){
  const now = Date.now(), last = (S.pet.played || {})[id] || 0;
  if (now - last < PET_PLAY_COOLDOWN){ toast('Tired of that toy — try another, or come back later.'); return; }
  S.pet.played = Object.assign({}, S.pet.played, {[id]:now});
  S.pet.joy = Math.min(100, S.pet.joy + 25); save();
  toast((SHOP_ITEMS.find(i => i.id === id) || {}).em + ' So much fun!'); renderPet();
}

/* ── Choosing an egg ── */
let adoptPick = null;
function renderAdopt(){
  $id('pet-body').innerHTML =
    '<div class="adopt-intro"><div class="wl-q" style="margin-top:0">Choose your egg</div><div class="wl-qsub">Every animal here is native to Eritrea. Earn XP in lessons to hatch it, then feed it and play with it.</div></div>' +
    '<div class="adopt-grid">' + PETS.map(sp => '<button class="adopt' + (adoptPick === sp.id ? ' sel' : '') + '" onclick="adoptPick=\'' + sp.id + '\';renderAdopt()">' + eggHTML(sp, 0, 64) +
      '<b>' + esc(sp.en) + '</b>' + (sp.ge ? '<span class="ge">' + sp.ge + '</span>' : '<span class="muted">&nbsp;</span>') + '</button>').join('') + '</div>' +
    (adoptPick ? (() => { const sp = PETS.find(p => p.id === adoptPick); return '<div class="pf-card pet-fact">' + petEmoji(sp) + ' <b>' + esc(sp.en) + '</b>' + (sp.ge ? ' — <span class="ge">' + sp.ge + '</span> (' + sp.tr + ')' : sp.rel ? ' — ' + esc(sp.rel) : '') + '<br>' + esc(sp.fact) + '</div>' +
      '<label class="av-name-l">Name your pet<input class="av-name" id="pet-name" maxlength="16" placeholder="e.g. Selam, Tesfa, Haben" autocomplete="off"></label>' +
      '<button class="btn" onclick="adoptPet()">Adopt this egg</button>'; })() : '');
}
function adoptPet(){
  const sp = PETS.find(p => p.id === adoptPick); if (!sp) return;
  S.pet = {species:sp.id, name:($id('pet-name').value || '').trim().slice(0, 16), xp0:S.xp || 0, food:80, joy:80, tick:todayN(), lastStage:'egg', acc:[], played:{}};
  save(); checkAch(); toast('🥚 Your egg is ready — earn XP to hatch it!'); renderPet();
}

/* ── Shop ── */
let shopTab = 'acc';
function openShop(tab){ ensurePet(); shopTab = tab || 'acc'; renderShop(); goNav('shop'); }
function renderShop(){
  document.querySelectorAll('#shop-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === shopTab));
  $id('shop-coins').textContent = S.coins || 0;
  const items = SHOP_ITEMS.filter(i => i.type === shopTab);
  const worn = S.avatar.acc || [];
  $id('shop-list').innerHTML = (S.cardTradeIn ? '<div class="notice">🃏 Trading cards are gone — your cards were traded in for <b>' + S.cardTradeIn + ' coins</b>.</div>' : '') +
    (shopTab === 'acc' ? '<div class="shop-preview">' + avatarHTML(Object.assign({}, S.avatar), 96) + '<span>Tap an accessory you own to wear it</span></div>' : '') +
    '<div class="shop-grid">' + items.map(i => {
      const n = S.owned[i.id] || 0, keep = i.type !== 'food', have = keep && n > 0;
      const wearing = i.type === 'acc' && worn.includes(i.id);
      return '<div class="shop-item' + (wearing ? ' sel' : '') + '"><span class="shop-em">' + i.em + '</span><b>' + esc(i.en) + '</b>' +
        (i.feeds ? '<small>' + (PETS.filter(p => p.food === i.feeds).map(p => petEmoji(p)).join(' ') + ' love this') + '</small>' : '') +
        (have ? (i.type === 'acc' ? '<button class="btn ' + (wearing ? 'ghost' : 'ok') + '" onclick="toggleWear(\'' + i.id + '\')">' + (wearing ? 'Take off' : 'Wear') + '</button>' : '<button class="btn ghost" disabled>Owned</button>')
              : '<button class="btn" onclick="buyItem(\'' + i.id + '\')">' + i.cost + ' 🪙' + (n && !keep ? ' · have ' + n : '') + '</button>') + '</div>';
    }).join('') + '</div>' +
    '<div class="notice">Earn coins in every lesson: quizzes, listening, typing, Talk to… and path lessons.</div>';
}
function buyItem(id){
  const i = SHOP_ITEMS.find(x => x.id === id);
  if ((S.coins || 0) < i.cost){ toast('Not enough coins yet — ' + (i.cost - (S.coins || 0)) + ' more to go!'); return; }
  S.coins -= i.cost; S.owned[id] = (S.owned[id] || 0) + 1; S.purchases = (S.purchases || 0) + 1;
  if (i.type === 'acc'){ S.avatar.acc = [id]; }
  save(); checkAch(); updateHome(); toast(i.em + ' ' + i.en + (i.type === 'acc' ? ' — looking good!' : ' added')); renderShop();
}
function toggleWear(id){
  const worn = S.avatar.acc || [];
  S.avatar.acc = worn.includes(id) ? [] : [id];
  save(); updateHome(); renderShop();
}

/* ── Avatar shows the worn accessory ── */
const _petAvatarHTML = avatarHTML;
avatarHTML = function(a, size){
  a = a || S.avatar;
  const base = _petAvatarHTML(a, size);
  const acc = (a.acc || [])[0], item = acc && SHOP_ITEMS.find(i => i.id === acc);
  if (!item) return base;
  return base.replace(/<\/span>$/, '<span class="av-acc av-acc-' + item.id + '">' + item.em + '</span></span>');
};

/* ── Me tab: Pet + Shop tiles; Home: pet card ── */
function petSummary(){
  if (!S.pet) return ['🥚', 'Adopt a pet', 'Hatch an animal native to Eritrea'];
  const sp = petSpecies(), st = petStage(), nx = petNext(), m = petMood();
  if (st.id === 'egg') return ['🥚', (S.pet.name || sp.en) + '\'s egg', Math.max(0, nx.xp - petXP()) + ' XP until it hatches'];
  return [petEmoji(sp), S.pet.name || sp.en, st.label + ' · ' + (m ? m[1] : '')];
}
const _petRenderProg = renderProg;
renderProg = function(){
  ensurePet(); _petRenderProg();
  const old = document.querySelector('#prog-list .me-cards'); if (old) old.remove();
  const [ico, title, sub] = petSummary();
  const row = document.createElement('div'); row.className = 'me-row';
  row.innerHTML = '<button class="me-tile pet-t" onclick="goNav(\'pet\')"><span class="me-cards-ico">' + ico + '</span><span class="me-cards-txt"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></span></button>' +
    '<button class="me-tile shop-t" onclick="openShop(\'acc\')"><span class="me-cards-ico">🛍️</span><span class="me-cards-txt"><b>Shop</b><span>' + (S.coins || 0) + ' 🪙 to spend</span></span></button>';
  const prof = document.querySelector('#prog-list .profile');
  const list = $id('prog-list'); list.insertBefore(row, prof ? prof.nextSibling : list.firstChild);
};
const _petUpdateHome = updateHome;
updateHome = function(){
  ensurePet(); _petUpdateHome();
  const c = $id('h-pet'); if (!c) return;
  const [ico, title, sub] = petSummary();
  c.innerHTML = '<span class="h-pet-ico">' + ico + '</span><span class="tip-txt"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></span><span class="uc-link">›</span>';
};
const _petGoNav = goNav;
goNav = function(id){ _petGoNav(id); if (id === 'pet') renderPet(); };
ensurePet();
