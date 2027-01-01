// Two faces and both charts stay linked to the original scans.
const image = n => '/assets/images/adventure-packs/'+n+'.jpg';
const melee = (id,name) => ({id,name,slot:'Hand Weapon',tags:['Hand Weapon'],effects:[]});
const gun = (id,name) => ({id,name,slot:'Gun',tags:['Gun'],effects:[]});
export const expeditionWeapons = [
  melee('ally_halberd','Iron Halberd'),gun('ally_arquebus','Footman’s Arquebus'),
  melee('ally_sabre','Sabre'),gun('ally_raider_pistol','Raider Pistol'),
  gun('ally_ds_carbine','DS Carbine'),melee('ally_tentacles','Whipping Tentacles'),
  melee('ally_clan_sword','Clan Sword')
];
const chart = rows => rows.map(([name,text,more])=>({name,text,...more}));
const sidekick=['Sidekick','Once per Adventure revive this Ally or cancel all incoming Corruption.',{sidekick:true}];
function ally(name,keywords,requires,cost,perHero,total,basic,advanced,profile,weapon,up,mut,xp=1) {
  const [Initiative,Move,Combat,ranged,close,health,Defense,sanity,Willpower,resistance]=profile;
  const hit=n=>n?n+'+':'–';
  return {name,keywords,type:'Ally · '+keywords.join(' · '),requires,
    basic:{cost,each:true,limit:perHero,per:'Hero',partyLimit:total,image:image(basic)},
    advanced:{cost,health,sanity,resistance,image:image(advanced),weapons:weapon,
      stats:{Initiative,Move,Combat,'Ranged To-Hit':hit(ranged),'Melee To-Hit':hit(close),Defense:hit(Defense),Willpower:hit(Willpower)}},
    upgrades:{image:image(basic),xp,health:0,sanity:0,chart:chart(up)},
    mutations:{image:image(advanced),chart:chart(mut)}};
}
const trench=['Trederran','Soldier'];
const soldier=ally('Trench Soldier',trench,['Trederran'],150,2,6,79,78,[3,4,2,4,5,7,4,5,5,1],['ally_ds_carbine'],[
  ['Stable','+1 Corruption Resistance.',{resistance:1}],
  ['National Pride','Same-faction Trederrans on this tile heal 1 Sanity at the end of the turn.'],
  ['Discipline','To Hit rolls of 6+ can critical.',{crits:true,rangedCrits:true}],
  ['War Worn','+2 Health and Sanity.',{health:2,sanity:2}],
  ['Lucky','Re-roll one To Hit, Damage, Defense or Willpower die per turn.'],
  ['Sacrifice','May die to prevent Explosive damage or up to 2D6 Wounds to another Hero or Ally within 4 spaces.']
],[
  ['Coiling Tentacle Arms','+1 Combat, Ranged To Hit 5+.',{stats:{Combat:1},set:{'Ranged To-Hit':'5+'}}],
  ['Bulging Eyes in a Cracked Mask','−2 Sanity and +2 Health.',{health:2,sanity:-2}],
  ['Shard Spines','End Move: deal 1 Wound ignoring Defense to every adjacent model.'],
  ['Enhance','+1 Combat, −1 Health per Mutation.',{stats:{Combat:1},healthPerMutation:-1}],
  ['Void Arm','Armor 6+.',{set:{Armor:'6+'}}],
  ['The Last March','+1 Damage per two Wounds on this Ally. Killing an Enemy gives it 1 Corruption Hit.']
]);
export const expeditionAllies={
  conquistadorFootman:ally('Conquistador Footman',['Spanish','Soldier'],['Conquistador','Tribal'],150,2,6,73,72,[2,4,2,4,4,4,3,5,4,2],['ally_halberd'],[
    ['Curious','Soldier of Fortune succeeds on 3+, but a natural 1 or 2 kills this Ally.'],
    ['For Spain! For Humanity!','Once per turn use Mercenary without paying Gold.'],
    ['Heavy Armor','Armor 4+.',{set:{Armor:'4+'}}],
    ['Man-at-Arms','+1 Combat.',{stats:{Combat:1}}],
    ['Black Powder','Adds a Footman’s Arquebus.',{weapons:['ally_halberd','ally_arquebus']}],sidekick
  ],[
    ['Tentacle Arms','+1 Combat, −1 Sanity.',{stats:{Combat:1},sanity:-1}],
    ['Greedy Goblin','Pay $5 per turn or lose a random Gear or Artifact and discard the Ally.'],
    ['Shadow Form','Move through models, no longer use weapons, attack all adjacent Enemies.',{noWeapon:true}],
    ['Faceless','+3 Sanity, Melee To Hit 5+.',{sanity:3,set:{'Melee To-Hit':'5+'}}],
    ['Bloated Body','−1 Move, +3 Health.',{stats:{Move:-1},health:3}],
    ['Second Head','Double the cost of Mercenary and Soldier of Fortune.']
  ]),
  trederranRaider:ally('Raider',trench,['Trederran'],200,2,4,74,75,[4,5,2,5,4,4,3,5,4,2],['ally_sabre','ally_raider_pistol'],[
    ['Explorer','May Look Through Doors.'],['Raiding Expert','Roll two Scavenge dice.'],['Dueling','+1 Combat.',{stats:{Combat:1}}],
    ['Fast Shot','Each Ranged Hit counts twice.'],['Battle Scavenge','May Scavenge during a Fight.'],['Strike Team Scout',sidekick[1],{sidekick:true}]
  ],[
    ['Razor Claws','+2 Combat. Lose the Pistol.',{stats:{Combat:2},weapons:['ally_sabre']}],
    ['Wild Madness','Scavenge every turn if able. Nothing Here deals 3 basic Hits to each other Hero on the tile.'],
    ['Shadow Blood','Replace Pistol with Corrosive Drones. Resolve its template by hand.',{weapons:['ally_sabre']}],
    ['Tentacle Face','−1 Sanity and −1 Health.',{sanity:-1,health:-1}],
    ['Wings','Fly through other models.'],['Chest Portal','Hold Back the Darkness 11 or 12: roll D6. On 1–3 Ambush with Low Threat, on 6 draw an Artifact.']
  ]),
  trenchSoldier:soldier,
  trenchMutant:{...soldier,name:'Trench Mutant',keywords:[...trench,'Mutant'],type:'Ally · Trederran · Soldier · Mutant',
    basic:{cost:100,each:true,limit:3,per:'Posse',image:image(76),faction:'Royal Foundry'},
    advanced:{cost:0,transformOnly:true,image:image(77),health:10,sanity:0,resistance:1,weapons:['ally_tentacles'],
      stats:{Initiative:5,Move:'D8',Combat:3,'Melee To-Hit':'5+',Defense:'5+'}}},
  vikingWarrior:ally('Viking Warrior',['Norse','Viking'],['Norse','Traveler'],150,2,6,80,81,[3,5,2,5,4,6,4,6,3,2],['ally_clan_sword'],[
    ['Experienced Raider','Earn $50 for wounding a Large or bigger Enemy.'],['Honor to the Clan','On 3+ survive a fatal For the Clan roll.'],
    ['Long Boat Veteran','+2 Combat in the first turn of a Fight.'],['Hardened Fighter','+3 Health.',{health:3}],
    ['Reinforced Shield','Clan Shield reduces each Hit by 2 Wounds, minimum 1.'],sidekick
  ],[
    ['Tentacle Legs','+2 Move, −1 Sanity.',{stats:{Move:2},sanity:-1}],
    ['Germians Inside','Enemies target this Warrior first. See the card for adjacency effects.'],
    ['Walking Dead','−1 Move, Defense 3+, immune to Sanity Damage. Fear (3) and Undead.',{stats:{Move:-1},set:{Defense:'3+'},sanityImmune:true,keywords:['Undead']}],
    ['Horns','+1 Combat using D8 To Hit.',{stats:{Combat:1}}],
    ['Four Arms','+2 Combat and Melee To Hit 5+.',{stats:{Combat:2},set:{'Melee To-Hit':'5+'}}],
    ['Jotun Flesh','+4 Health, Defense 5+.',{health:4,set:{Defense:'5+'}}]
  ]),
  z4Grenadier:ally('Z-4 Grenadier',trench,['Trederran'],300,1,3,82,83,[2,3,1,5,4,6,3,6,4,2],[],[
    ['Placed Charge','Automatically hit adjacent spaces with Thermal Charges.'],['Accurate Throw','Ranged To Hit 4+.',{set:{'Ranged To-Hit':'4+'}}],
    ['Reinforced Padding','+3 Health.',{health:3}],['Charged Gloves','+1 Combat and D8 Combat Damage.',{stats:{Combat:1}}],
    ['Powered Suit','Endurance (1), +1 Move.',{stats:{Move:1}}],['Tactical Dark Stone Warheads','Charges hit adjacent spaces too. See the card for Corruption.']
  ],[
    ['Three Eye Stalks','+2 Combat and −2 Sanity.',{stats:{Combat:2},sanity:-2}],['Bone Spike Eruption','Adjacent models rolling 1 To Hit take a Wound ignoring Defense.'],
    ['Liquified Body','+4 Health. Lose Endurance. Enemy To Hit rolls of 6+ add 2 Damage.',{health:4}],
    ['Slasher Arms','+3 Combat, +1 Combat Damage. Cannot use Thermal Charges.',{stats:{Combat:3}}],
    ['Trench Crawler Legs','+3 Move, Willpower 5+.',{stats:{Move:3},set:{Willpower:'5+'}}],
    ['Flaming Skull Head','Terror (2) for Heroes. Immune to Sanity Damage.',{sanityImmune:true}]
  ],2)
};
expeditionAllies.conquistadorFootman.advanced.stats.Armor='5+';
// The Basic tokens omit the Advanced model's Trederran restriction.
expeditionAllies.trederranRaider.basic.requires = [];
expeditionAllies.z4Grenadier.basic.requires = [];
