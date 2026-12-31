// Pages follow the Dec 30 scan manifest. Only load a page when it is opened.
export const pages = [
  "Divine Nemesis - six cards",
  "Divine Nemesis - Circe, Hermes, Medusa and card list",
  "Gifts of Apollo - includes Apollo Patron and two Burning Arrow copies",
  "Gifts of Athena",
  "Gifts of Hephaestus",
  "Gifts of Poseidon",
  "Gifts of Zeus",
  "Personal Items - six cards",
  "Starting Gear - five cards",
  "Cunning Trickery, Hunter's Calling, Hero of Legend and reminders",
  "Level chart and rules",
  "Upgrade chart",
  "Hero sheet and rules",
  "Alternate hero sheet and rules",
  "Darkness - Shadow and Myth x2, Battles of Legend, Hero's Hubris and Pig Hero curse",
  "Breaking the Curse - Pig Hero reverse",
  "Javelin side bag, Patron and Nemesis reference",
  "Patrons - Poseidon, Hephaestus, Athena and Zeus. See #3 for Apollo",
  "Heraldry - eight cards",
  "Upgrade chart",
  "Level chart and rules",
  "Hero sheet and rules",
  "Alternate hero sheet and rules",
  "Knightly Quests reference and Merlin's Powder",
  "Personal Items - six cards",
  "Dragon Slayer, Guiding Visions, Gallant and references",
  "Starting Gear - five cards",
  "Knightly Quests - six cards",
  "Specialist and Sergeant",
  "Legionnaire and Engineer",
  "Campfire 1",
  "Campfire 2",
  "Command Post 1",
  "Command Post 2",
  "Expedition Supplies 1",
  "Expedition Supplies 2",
  "Field Hospital 1",
  "Field Hospital 2",
  "Trederran Camp map",
  "Trederran Allies",
  "Trederran Camp rules and day track",
  "War Depot 1",
  "War Depot 2",
  "Fenris Wolves and Jaguar/Eagle Warrior assembly",
  "Hell Bears",
  "Draugar Undead Vikings",
  "Hellborn Marauders",
  "Feljeagor Slayers",
  "Gates of the Underworld mission and Archive Guardian",
  "Dread Inquisitors",
  "Shadow Lurkers",
  "Harvester Drill Team",
  "Lumia Vampires",
  "Children of the Mountain",
  "Swamp Stingers",
  "Venom Strike Ballista",
  "Serpent King on Kitarri Beast",
  "Serpent King on Kitarri Beast, Archon of the Serpent Gods and Serpentmen tribes",
  "Hail to the King and Jargono Unleashed missions",
  "Trederran Scout Tank and template weapons",
  "Steel Beast and Intercept missions",
  "Enemy Rivals supplement",
  "Veteran Rivals and group initiative"
]
.map((title,i)=>({number:i+1,title,group:i<18?'Greek Champion':i<28?'Questing Knight':i<30?'Trederran Strike Team':i<43?'Trederran Camp':i<49?'Gates of Valhalla':i<53?'Shadows of Brimstone':i<57?'Valley of the Serpent Kings':'Warlord Pledge'}));

export const patrons = ['Apollo','Athena','Hephaestus','Poseidon','Zeus'];
export const gifts = [
  ['Chariot of the Gods','Healing Spring','Guided Hand','Burning Arrow','Divination','Burning Arrow'],
  ['Learned Wisdom','Strike True','Strike True','Enlightenment','Martial Form','Owl Companion'],
  ['Hammer Strike','Volcanic Eruption','Iron Anvil','Burning Blade','Burning Blade','Forged in Olympus'],
  ['Earthquake','Rising Tide','Rising Tide','Swift Winds',"Water’s Vengeance",'Pull of the Sea'],
  ['Roaring Heavens','Thunderbolt','Thunderbolt','Word of Command','Charging Bull','Divine Wrath'],
];
export const nemeses = ['Aphrodite','Ares','Hades','Hera','Artemis','Dionysus','Circe','Hermes','Medusa'];
export const heraldry = ['Green','Yellow','Red','Purple','Blue',"Queen's",'Orange','Grail'].map(n=>n+' Knight');
export const quests = ['Holy Quest','Relic Quest','Quest of Valor','Quest to New Lands','Quest for Redemption','Crusade'];
export function drawTwo(deck,random=Math.random) {
  const cards=deck.slice();
  return [cards.splice(Math.floor(random()*cards.length),1)[0],cards[Math.floor(random()*cards.length)]];
}
export const packName = name => ({greekchampion:'Greek Champion',questingknight:'Questing Knight'}[name?.replace(/\s/g,'').toLowerCase()] || name);
export const setupFor = name => packName(name) === 'Questing Knight' ? {first:'Heraldry',options:heraldry,second:'Knightly Quest',deck:quests,bag:"Merlin's Powder"}
  : packName(name) === 'Greek Champion' ? {first:'Patron',options:patrons,second:'Divine Nemesis',deck:nemeses,bag:'Javelin'} : null;
export const campClass = name => /^Trederran\s*-\s*(Specialist|Sergeant|Legionnaire|Engineer)$/i.test(name);

// Index physical copies, including duplicate titles. Only a discarded set recycles.
export function changePack(pack,action,roll=0,slots=1) {
  if (!pack) return null;
  const hand=pack.hand || [], used=pack.used || [];
  if (action==='draw') {
    if (hand.length>=slots || !patrons.includes(pack.choice)) return null;
    let pool=[0,1,2,3,4,5].filter(n=>!hand.includes(n));
    const remaining=pool.filter(n=>!used.includes(n));
    if (remaining.length) pool=remaining;
    return {...pack,hand:[...hand,pool[Math.floor(roll*pool.length)]],used:remaining.length?used:[]};
  }
  if (typeof action==='number' && hand.includes(action))
    return {...pack,hand:hand.filter(n=>n!==action),used:[...used,action]};
  if (action==='add' || action==='remove') return {...pack,markers:Math.max(0,(pack.markers||0)+(action==='add'?1:-1))};
  return null;
}

export const giftSlots = hero => hero?.upgradeTree?.some(s=>s?.name==='Vested Interest') ? 2 : 1;

// Some booklets continue on the left of the following spread.
const supplements=[
  [/fenris wol/i,44,45],[/hell bear/i,45,46],[/draugar/i,46,47],[/hellborn marauder/i,47,48],
  [/feljeag/i,48,49],[/archive guardian|archive tower/i,49],[/dread inquisitor/i,50,51],
  [/shadow lurker/i,51,52],[/harvester drill/i,52,53],[/lumia vampire/i,53,54],
  [/children of the mountain/i,54,55],[/swamp stinger/i,55,56],[/venom strike ballista/i,56,57],
  [/serpent king/i,57,58],[/trederran.*tank|scout tank/i,60],
];
export const enemyPages = name=>supplements.find(([pattern])=>pattern.test(name))?.slice(1) || [];
