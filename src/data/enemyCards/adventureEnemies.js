// December 31 sheets. Preserve the normal face at top level for the library.
function sheet(name, world, Size, keywords, move, normal, brutal) {
  const {initiative, escape, toHit, abilities, eliteAbilities} = normal;
  return { name, world, Size, keywords, move, initiative, escape, toHit, abilities, eliteAbilities,
    stats:{normal, brutal} };
}
const terror = n => 'Unspeakable Terror ('+n+') – Heroes starting their Activation on this or an adjacent Map Tile take '+n+' Horror Hits.';
const tank = b => ({
  initiative:2, escape:'Automatic', toHit:{melee:null,ranged:b?'3+':'4+'},
  combat:0, damage:0, defense:b?4:3, health:b?'45 +10 per Hero':'25 +10 per Hero', xp:b?'15+5':'10+5',
  abilities:[
    'Tank Movement, Overrun, Heavy Rumble – 2 × 4 footprint. Use the printed arcs and movement rules.',
    terror(b?3:2),
    'Thick Armor Plating – Armor 3+ (5+ against Explosives or from the rear arc).',
    'Weak Points – Critical Hits do not ignore Defense. Once per Attack, redirect one Critical Hit to a Weak Point. Each point can be used once per turn across all Heroes.'+(b?' Roll D6 against its resistance. A failure bounces off and leaves the point available.':''),
    'Dark Stone Engine '+(b?'(5+) ':'')+'– Ignore Armor. Every Hero within 2 spaces takes D3 Corruption Hits.',
    'Treads '+(b?'(4+) ':'')+'– Ignore Defense and give the Tank −2 Move next Activation.',
    'Crew Shaken '+(b?'(3+) ':'')+'– Normal damage and −1 on all Tank To Hit rolls next Activation.',
    'Exhaust Hose '+(b?'(5+) ':'')+'– Replace damage with an Overheat marker. At the start of each turn with 3+ markers, take 2D6 Wounds ignoring Defense and Armor, then remove each marker on 4+.',
    'Array of Weapons – Draw Tank Weapons of War cards for Main Gun, Sponsons and Support. Main targets a random Hero in front. Each side targets a random Hero with its Sponson and every Hero with Support. Measure side weapons from the center point.'
  ],
  eliteAbilities:[
    'Cooling Vents – +10 Health. With no Main Gun target, remove one Overheat marker. The gun loses Cooldown.',
    b?'Veteran Crew – Crew Shaken cannot be selected. +2 Damage on all Attacks.':'Hardened Crew – +10 Health. Crew Shaken cannot be selected.',
    'Razormark Treads – +'+(b?15:10)+' Health and +2 Damage on Overrun Hits.',
    'Electrified Hull – At the end of its Move each adjacent Hero takes D6 basic Hits. +1 Damage on Overrun Hits.',
    b?'Scout Tank Ace – Armor cannot be ignored. Add 1 to Move Orders.':'Veteran Tank Commander – Ranged To Hit 3+. Add 1 to Move Orders.',
    b?'Deadly Refined Dark Stone – +2 Move and +2 Damage on all Attacks. All Attacks ignore Armor.':'Refined Dark Stone – +2 Move and +2 Damage on all Attacks.'
  ]
});
const titan = b => ({
  initiative:b?3:2, escape:b?'3+':'2+', toHit:{melee:'4+',ranged:b?'4+':'5+'},
  combat:b?6:4, damage:b?8:6, defense:3, health:b?'70 +15 per Hero':'40 +15 per Hero', xp:b?'15+5':'10+5',
  abilities:[
    'Thunderforged – Armor 4+.',
    'Bound Lightning (Tough) – Immune to Critical Hits. Each Critical Hit assigned by an adjacent Hero deals D3 Wounds to that Hero ignoring Defense.',
    terror(b?3:2),
    'Titanic Stride – 3 × 3 footprint. Moves through models and changes targets each turn.',
    'Hammer of the Underworld – Melee reach 6. Each basic Melee Hit also causes 1 Combat Hit to every other Hero '+(b?'on the same Map Tile.':'adjacent to the target.')+' Melee To Hit rolls of 6+ are −1 Defense.',
    'Titanic Devastation – Draw and resolve at the start of its Activation and after any Attack causing 5+ Wounds. Shuffle the full deck each time.',
    'Fiery Eruption – On a failed Hold Back the Darkness roll, place an Eruption on each of '+(b?'D3+1':'D3')+' random Heroes. Bounce each 3 times like a Bomb. Heroes on or adjacent to its final space take D6 Wounds ignoring Defense.',
    'Elite – Add '+(b?15:10)+' Health per Elite ability.'
  ],
  eliteAbilities:[
    b?'Hateful Eyes – Melee and Ranged To Hit 3+.':'Steel Grip – Melee To Hit 3+.',
    b?'Underworld Lightning – Free Ranged Attack at every Hero within D6 spaces at the start of its Activation. Shots 4, Damage D6 ignoring Armor.':'Underworld Runes – +2 Combat and +2 Damage.',
    'Forged for the End Times – When a Hero is KO’d move Darkness forward 1 space.',
    'Fires of Muspelheim – Fiery Eruption selects D6−2 random Heroes instead.',
    'World Breaker – Uses D8 for Melee To Hit rolls.',
    'The World’s End – Roll D6 whenever Titanic Devastation cards are drawn. On 4+ draw one extra.'
  ]
});
const team = b => ({
  initiative:b?7:6, escape:'4+', toHit:{melee:b?'3+':'4+',ranged:'3+'},
  combat:b?6:4, damage:3, defense:5, health:b?11:7, xp:b?'30+5':'20+5',
  ranged:{toHit:'3+',shots:b?3:2,damage:'D6',range:8},
  abilities:[
    'Black-Ops – Immune to Status Effect markers.',
    'Dark Stone Guns – Free Ranged Attack at the end of the Move against a random Hero. Range 8, Shots '+(b?3:2)+', Damage D6.',
    'Strike Tactics – Roll D6 at the start of the group Activation. 1 Strike Accuracy: Team To Hit rolls of 5+ ignore Defense. 2–3 Shatter Grenades: each member throws one at a random Hero within 4 spaces. 4 Deadly Weapons: +2 Damage. 5 Jammers: Heroes cannot use Grit until the start of the next Team Activation. 6 Shield Generator: if rolled, gain Cover on 3+ until then.'
  ],
  eliteAbilities:[
    'Veteran Special Forces – +1 Initiative and Tough (Immune to Critical Hits).',
    'Explosive Shots – Each Dark Stone Guns Hit also deals 1 Hit to each adjacent Hero.',
    b?'Wet Works – +3 Health and +2 Damage on all Attacks.':'Trench Gear – +2 Health and +2 Combat.',
    'Dark Stone Radiation – A Hero ending their Move adjacent takes '+(b?2:1)+' Corruption Hits.',
    'Highly Trained – Roll twice on Strike Tactics each turn, re-rolling duplicates.',
    b?'Butchers of Mora-Teb – A Hero taking any Wounds from Team Combat Hits in a turn gains Bleeding.':'Veterans of the Varden Push – +3 Health and Melee To Hit 3+.'
  ]
});
const hunters = b => ({
  initiative:8, escape:'4+', toHit:{melee:'3+',ranged:'4+'},
  combat:b?4:2, damage:b?3:2, defense:3, health:b?10:6, xp:b?45:25,
  abilities:['Slither – Moves through other models.', 'Shield Block – Prevent the first 2 Wounds during each Hero’s Activation.',
    'Cobarri Macua Blades – Melee To Hit rolls of 5+ do an extra D6 Damage. On 6+ also ignore Armor.'],
  eliteAbilities:[
    'Mercenaries – Discard $5 per Wound suffered from their Melee Attacks.',
    'Cobarri Strike – +2 Initiative and always enter as an Ambush.',
    b?'Trained to Ignore Pain – +5 Health.':'Stone Scale Scarring – +4 Health.',
    b?'Spitting Venom – Heroes starting their Activation adjacent must pass Agility 5+ or gain D3 Poison markers.':'Trained Swordsplay – +2 Combat.',
    'Death Swing – Use D8 for one Fight Die each Melee Attack.',
    'De’Ka Masters – Activate again at Initiative 3. Heroes cannot act before them at tied Initiative.'
  ]
});
const defenders = b => ({
  initiative:4, escape:'3+', toHit:{melee:'3+',ranged:'4+'},
  combat:b?8:4, damage:3, defense:4, health:b?15:12, xp:b?'20+5':'15+5',
  ranged:{toHit:'4+',shots:b?3:1,damage:'Peril',range:10},
  abilities:[
    'Prometheus Staff – At the start of its Activation make a free Ranged Attack against a random Hero. Range 10, Shots '+(b?3:1)+', Damage Peril Die. Uses D8 for Ranged To Hit rolls. On 7+ hit the target and every adjacent Hero at −1 Defense.',
    'Hardened Shell – Critical Hits only reduce Defense to 2 instead of 0.',
    'Control Systems – At half Health or less, increase required To Hit rolls by 1.'
  ],
  eliteAbilities:[
    'Ornate Craftsmanship – +2 Health and Tough (Immune to Critical Hits).',
    'Dark Stone Explosion – When destroyed every Hero within 2 spaces takes D3 Corruption Hits and 2 Hits of 2 Damage each.',
    b?'Ancient Power Core – All Attacks do +2 Damage.':'Energized Staff Weapons – +2 Shots with the Prometheus Staff.',
    'Targeting Matrix – +1 To Hit against Heroes who were not adjacent at the start of its Move.',
    b?'Built to Last – +5 Health.':'Independent Arm Actuators – +4 Combat.',
    'Multi-Fist Smash – Melee To Hit rolls of 6+ do double Damage.'
  ]
});
const swords = b => ({
  initiative:b?6:5, escape:'4+', toHit:{melee:'3+',ranged:'4+'},
  combat:b?5:3, damage:b?3:2, defense:3, health:b?7:5, xp:b?50:35,
  abilities:[b?'Ornate Armor – Armor 4+. Immune to Critical Hits.':'Royal Armor – Armor 5+. Elite Iron Swords also gain Tough.',
    'Ironmark Blades – Melee To Hit rolls of 5+ count as two Combat Hits. On 6+ also add 1 Damage and ignore Armor.'],
  eliteAbilities:[
    b?'Gilded Armor – When Armor would be ignored, reduce it to 5+ instead.':'Ornate Armor – Armor 4+.',
    'Biding Their Time – −2 Initiative. +2 Damage against Heroes who have already activated this turn.',
    'Tre’Kar Tactics – Defense 4 and Ranged To Hit 3+.',
    b?'Finely-Honed Edge – Combat Hits do +1 Damage.':'Cold Warriors – +2 Combat and +2 Health.',
    'Kharkadon Pistols – Free Ranged Attack at a random Hero when activating. Range 8, Shots 2, Damage D8. With the matching Trait, use 4 Shots.',
    'The Queen’s Chosen – Use D8 for all To Hit rolls.'
  ].map(text => b ? text : text+' Tough (Immune to Critical Hits).')
});
export const adventureEnemies = [
  sheet('Monarchy Iron Swords','Trederra','Medium',['Alien','Soldier','Monarchy','Trederran'],5,swords(false),swords(true)),
  sheet('MkIIs Scout Tank','Trederra','XXL',['Trederran','Massive','Construct'],4,tank(false),tank(true)),
  sheet('Thunderforged Titan','Caverns of Cynder','XXL',['Thunderforged','Massive','Myth','Construct'],4,titan(false),titan(true)),
  sheet('Trederran Strike Team','Trederra','Medium',['Alien','Soldier','Trederran'],6,team(false),team(true)),
  sheet('Cobarri Headhunters','Swamps of Jargono','Medium',['Serpentmen','Tribal','Jargono'],8,hunters(false),hunters(true)),
  sheet('Prometheon Defenders','Targa Plateau','Large',['Robot','Targa'],5,defenders(false),defenders(true))
];
