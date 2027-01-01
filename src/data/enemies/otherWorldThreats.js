// One definition per printed face per world. Repeated physical copies share it.
const bands = ['1-2','3-4','5-6'];
const small = ['1','D3','3'];
const patrol = ['1','2','3'];
const swarm = ['D3+1','Peril','6'];
function lines(name, amounts, sheet = name) {
  return amounts.flatMap((quantity,i) => quantity ? [{
    name, sheet, quantity, heroes:bands[i], ...(sheet !== name && {keepName:true}),
  }] : []);
}
const card = (name, amounts, rules = '', sheet = name, extras = []) =>
  ({name, rules, enemies:lines(name,amounts,sheet), extras});
const extra = (heroes,name,quantity='1') => ({heroes,name,quantity});
const wandering = () => card('Wandering Enemy', [], 'Draw a standard Threat card.');
const lavaBats = card('LavaBats',['Peril','6','6'],'HellBats with Charred (Health 3) and Sideswipe (a Hero who takes Wounds from their attacks is moved to an adjacent Lava Space, Hero’s choice). 20 XP each. Elite at 5–6 Heroes.','HellBats');
lavaBats.enemies[2].elite = 1;
const cynder = [
  card('Dark Lava Men',small,'Dark Stone Radiation (1) — a Hero ending movement adjacent takes 1 Corruption Hit. Dark Stone Hunger — +1 Damage per Dark Stone or Dark Stone icon carried by the target. XP: +5','Lava Men'),
  card('Harvester Drill Team',patrol),
  card('Hellfire Succubi',swarm),
  card('Fire Wolves',small,'Hell Spawn — Cynder and Demon, +1 Combat, -1 Combat Hit Damage. Burning Form — adjacent attacking Heroes gain a Burning marker for each To Hit 1 after re-rolls.','Fenris Wolves'),
  card('Hell Hounds',small,'Cynder. Invisible at a Distance — assign Hits only if adjacent. The Devil’s Due — +1 Combat per Corruption Point and Mutation on target. XP: +5','Hell Vermin'),
  card('Shadow Lurkers',small,'',null),
  card('Lava Men',small),
  card('Feljeagór Slayers',patrol,'','Feljeagór Slayers',[extra('3-4','Low Threat Card'),extra('5-6','Med Threat Card')]),
  card('Soul Hunters',small,'Temple Dogs with Terror (2) replacing Fear (2). Target lowest current Sanity first. XP: +5. At 5–6 Heroes add 2 Health each.',null),
  card('Magma Fiends',['Peril','D8+4','2 Peril'],'',null),
  card('Scourge Dead',['Peril','6','6'],'',null,[extra('5-6','Med Threat Card')]),
  card('Shikarri Nomad Crusaders',swarm),
  card('Harvesters',patrol),
  wandering(),
  card('Souls of the Damned',['Peril','2 Peril','Peril+6'],'Hungry Dead with Ethereal (no more than 1 Wound from each Hit, and they move through other models) and Vengeful (Health 2, Damage D6). 25 XP each.','Hungry Dead'),
  lavaBats,
  card('Charred Onmorake',['1','1','1'],'Onmorake with -12 Health.','Onmorake',[extra('3-4','Corpse Tokens','D3'),extra('5-6','Corpse Tokens','Peril')]),
];
const shaman = card('Serpentmen Shaman',['1','1','1']);
shaman.enemies.push(...lines('Serpentmen Warriors',[null,'D3+1','Peril']));
const bats = card('BogBats',['Peril','6','6'],'Bog Venom — gain a Poison marker when a Bogbat Combat Hit causes Wounds. 20 XP each. Elite at 5–6 Heroes.');
bats.enemies[2].elite = 1;
const jargono = [
  card('Serpentmen Warriors',swarm),
  card('Harvesters',patrol),
  card('Swamp Slashers',small,'Flitting Tongues — prioritize targets carrying the most Dark Stone. Lunge — Move 8.'),
  bats, wandering(), shaman,
  card('Young Swamp Raptor',['1','1','1'],'Savage Youth — +1 Initiative, Melee To Hit 4+, Health 25 +5 per Hero.','Swamp Raptor'),
];
// Counted from the scans: 17 cards.
const times = (copies, c) => ({ ...c, copies });
const repair = card('Custodian Repair Crew',['D3','3','3'],'','Custodians of Targa');
repair.enemies = [...lines('Custodians of Targa',['D3','3','3']),...lines('Targa Pylons',['1','1','2'])];
const pylons = card('Targa Pylons',['1','2','2']);
pylons.enemies[2].elite = 1;
const damaged = card('Damaged Guardian',['1','1','1'],'The Guardian starts with a number of Wounds already on it, based on the number of Heroes in the Posse: 25 with 1-2 Heroes, 15 with 3-4, 5 with 5-6.','Guardian');
damaged.enemies.forEach((line,i) => { line.wounds = [25,15,5][i]; });
const targa = [
  wandering(),
  times(3,card('Trun Hunters',small)),
  times(3,card('Seeker Drones',swarm)),
  pylons,
  card('Snow Terrors',small,'A Snow Terror is a Night Terror with Thick Fur - Defense 4, and Natural Habitat - Initiative 4.'),
  card('Shikarri Nomad Crusaders',swarm),
  card('Ancient Spiders',['Peril','6','2 Peril'],'An Ancient Spider is a Void Spider with Hunger - Melee To Hit 3+, and Void Bite - To Hit rolls of 5 or 6 do double damage. This card says 25 XP each; the app uses the 20 XP of the Ancient Spiders sheet.'),
  repair,
  times(2,card('Custodians of Targa',['D3','3','3'],'','Custodians of Targa',[extra('5-6','Med Threat Card')])),
  times(2,damaged),
  card('Harvesters',patrol),
];
// Spider pack: one Egg Sack card for each World. Worlds marked `partial` have no Threat deck
// scanned, so their cards join the standard decks instead of replacing them.
const nest = (name, spiders, sacks) => { const c = card(name + ' and Egg Sacks', spiders, '', name); c.enemies = [...lines(name, spiders), ...lines('Egg Sacks', sacks)]; return c; };
const big = ['Peril+3','Peril+6','Peril+9'], sacks = ['2','D3+1','D3+3'];
targa.push(nest('Ancient Spiders',['2 Peril','3 Peril','4 Peril'],['1','D3','D3+2']));
const partial = {
  // The last four were scanned 1 January 2027. They come from Enemy Packs, so Trederra's own deck is still not here.
  Trederra: [nest('Trench Spiders',big,sacks), card('Shikarri Nomad Crusaders',swarm), card('Harvester Drill Team',patrol), card('Shadow Lurkers',small),
    card('Trederran Strike Team',['D3','D3+2','5'])],
  Pharrox: [nest('Crab Spiders',['2 Peril','3 Peril','4 Peril'],sacks), card('Crab Spiders',['Peril','6','2 Peril'])],
};
export const otherWorldThreats = [
  ...Object.entries(partial).flatMap(([world,cards]) => cards.map(c=>({...c,world,level:null,partial:true}))),
  ...targa.map(c=>({...c,world:'Targa Plateau',level:null})),
  ...cynder.map(c=>({...c,world:'Caverns of Cynder',level:null})),
  ...jargono.map(c=>({...c,world:'Swamps of Jargono',level:null})),
];
