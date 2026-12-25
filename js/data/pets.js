/* Tigrinya Learn — pets.js. Pets native to Eritrea and the shop items.
   ge: Tigrinya name only where a published source confirms it
       (ELIAS = Harvard ELIAS Tigrinya course/dictionary); otherwise null.
   fact: sourced in CORRECTIONS.md ("Pets"). */
const PETS = [
  {id:'elephant', em:'🐘', en:'African elephant',  ge:'ሓርማዝ', tr:'harmaz', src:'ELIAS dictionary; Wikipedia "Tigrinya grammar"',
   habitat:'savanna', food:'fruit', egg:['#8a8f96','#6b7078'],
   fact:'A small population still roams the Gash-Barka region in western Eritrea.'},
  {id:'camel',    em:'🐪', en:'Dromedary camel',   ge:'ገመል',  tr:'gemel',  src:'ELIAS Tigrinya lesson 29 (Animals)',
   habitat:'desert',  food:'leaves', egg:['#d9b27a','#b88b4f'],
   fact:'Camels carry people and goods across Eritrea\'s hot lowlands and Red Sea coast.'},
  {id:'wilddonkey', em:'🫏', alt:'🐴', en:'African wild donkey', ge:null, tr:null, rel:'a wild relative of the donkey, ኣድጊ (adgi)', src:'ELIAS dictionary (ኣድጊ = donkey)',
   habitat:'desert',  food:'grain', egg:['#c9b8a3','#8f7d68'],
   fact:'One of the rarest animals on Earth: the last wild ones live in the Danakil Desert of Eritrea and Ethiopia.'},
  {id:'baboon',   em:'🐒', en:'Hamadryas baboon',  ge:'ህበይ',  tr:'hibey',  src:'ELIAS Tigrinya lesson 30; Tigrigna–English dictionary (ህበይ = monkey)',
   habitat:'mountain', food:'fruit', egg:['#b7a48c','#7d6a55'],
   fact:'Troops live along Eritrea\'s rocky escarpment between the highlands and the coast.'},
  {id:'ibex',     em:'🐐', en:'Nubian ibex',       ge:null, tr:null, src:null,
   habitat:'mountain', food:'leaves', egg:['#a98b6a','#6e5638'],
   fact:'Eritrea created the Yob Wildlife Reserve in 1959 to protect this mountain goat.'},
  {id:'gazelle',  em:'🦌', en:'Dorcas gazelle',    ge:null, tr:null, src:null,
   habitat:'savanna', food:'grain', egg:['#e0c49c','#b0874f'],
   fact:'Small, fast gazelles found on Eritrea\'s coastal plains and in Gash-Barka.'},
];

/* XP earned after adopting, needed for each stage */
const PET_STAGES = [
  {id:'egg',   label:'Egg',       xp:0},
  {id:'baby',  label:'Baby',      xp:150},
  {id:'young', label:'Young',     xp:600},
  {id:'adult', label:'Grown up',  xp:1500},
];

/* Shop: avatar accessories (worn on the avatar), pet food (used up) and toys (kept) */
const SHOP_ITEMS = [
  {id:'acc-flower', type:'acc',  em:'🌸', en:'Flower',          cost:40},
  {id:'acc-cap',    type:'acc',  em:'🧢', en:'Cap',             cost:60},
  {id:'acc-shades', type:'acc',  em:'🕶️', en:'Sunglasses',      cost:80},
  {id:'acc-head',   type:'acc',  em:'🎧', en:'Headphones',      cost:90},
  {id:'acc-grad',   type:'acc',  em:'🎓', en:'Graduation cap',  cost:150},
  {id:'acc-crown',  type:'acc',  em:'👑', en:'Crown',           cost:250},
  {id:'food-leaves',type:'food', em:'🌿', en:'Fresh leaves',    cost:8,  feeds:'leaves'},
  {id:'food-grain', type:'food', em:'🌾', en:'Grain',           cost:8,  feeds:'grain'},
  {id:'food-fruit', type:'food', em:'🍉', en:'Watermelon',      cost:10, feeds:'fruit'},
  {id:'toy-ball',   type:'toy',  em:'⚽', en:'Ball',            cost:30},
  {id:'toy-drum',   type:'toy',  em:'🥁', en:'Little drum',     cost:45},
  {id:'toy-kite',   type:'toy',  em:'🪁', en:'Kite',            cost:60},
];
