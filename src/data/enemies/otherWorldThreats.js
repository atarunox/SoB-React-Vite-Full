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
  card('Charred Onmorake',['1','1','1'],'Onmorake with -12 Health.',null,[extra('3-4','Corpse Tokens','D3'),extra('5-6','Corpse Tokens','Peril')]),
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
export const otherWorldThreats = [
  ...cynder.map(c=>({...c,world:'Caverns of Cynder',level:null})),
  ...jargono.map(c=>({...c,world:'Swamps of Jargono',level:null})),
];
