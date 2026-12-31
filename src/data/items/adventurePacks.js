// Hero pack cards are private to their class, never mixed into the ordinary Gear pile.
const personal = (tag, name, effects, mods = {}, slot = 'Misc', tags = []) => ({
  id:'personal_' + tag.toLowerCase() + '_' + name.toLowerCase().replace(/[^a-z0-9]+/g,'_'),
  name, effects, mods, slot, tags:[tag,'Personal',...tags], personal:true,
});
export const packPersonal = {
  greekchampion: [
    personal('Greek',"Seafarer's Belt",['+1 Move','Move through models and automatically pass Escape tests.'],{Move:1},'Belt',['Clothing']),
    personal('Greek','Bronze Dagger',['Free Attack once per Fight. Deal D3 Wounds to an adjacent Enemy ignoring Defense, Armor and Cover.'],{},'Misc',['Blade']),
    personal('Greek','Serpentine Band',['+1 Max Grit','Recover a Grit when a Clue is found.'],{'Max Grit':1}),
    personal('Greek',"Traveler's Sandals",['Roll two Move dice and choose one.'],{},'Feet',['Clothing']),
    personal('Greek','Faded Mirror',['+2 Sanity','Once per Adventure heal 2D6 Sanity.'],{Sanity:2},'Misc',['Mirror']),
    personal('Greek','Golden Pendant',['+1 Max Favor','+2 Health'],{'Max Favor':1,Health:2}),
  ],
  questingknight: [
    personal('Knight',"Maiden's Ribbon",['+1 Agility','+2 Honor on turns when Hold Back the Darkness fails.'],{Agility:1}),
    personal('Knight','Laurel Wreath',['+1 Max Grit','Once per Fight add 2 Damage to one Hit.'],{'Max Grit':1},'Misc',['Icon']),
    personal('Knight',"The Lady's Blessing",['+1 Move','+1 Corruption Resistance','Quests need one fewer marker, minimum one.'],{Move:1,'Max Corruption':1},'Misc',['Blessing']),
    personal('Knight','Golden Brooch',['Once per Adventure recover Grit and Honor to maximum.'],{},'Misc',['Icon']),
    personal('Knight','Cape of Honor',['+1 Honor','+2 Sanity'],{'Max Honor':1,Sanity:2},'Shoulders',['Clothing']),
    personal('Knight','Holy Relic',['Gain Keyword Holy.','Once per Adventure heal 2D6 Wounds and Sanity in any mix.'],{},'Misc',['Holy','Relic']),
  ],
};

const start = (name, slot, value, effects, mods, tags, extra = {}) => ({
  id:'starter_' + name.toLowerCase().replace(/[^a-z0-9]+/g,'_'),
  name, slot, value, effects, mods, tags:['Gear',...tags], starting:true, weight:1, upgradeSlots:2, ...extra,
});
export const packGear = [
  start('Cuirass','Torso',150,['+2 Health','+1 Sanity'],{Health:2,Sanity:1},['Clothing']),
  start('Greek Helm','Hat',200,['Cancel an incoming Status Effect on a D6 roll of 4+.'],{},['Clothing']),
  start('Aegis Shield','Main Hand',300,['+2 Health','+2 Sanity','Once per turn use 1 Favor to cancel a Hit on you or an adjacent Hero. Limit 1 Shield.'],{Health:2,Sanity:2},['Shield','Myth']),
  start("Hero's Sword",'Hand Weapon',400,['+1 Combat','Melee Critical Hits use D8 Damage and ignore Armor.'],{Combat:1},['Hand Weapon','Blade','Myth']),
  start('Bow of the Hunt','Bow',350,['Range 10, Shots 2. Critical on 5+. +1 Damage against Beast and Myth Enemies.'],{},['Bow','Myth'],{twoHanded:true}),
  start('Platemail Armor','Torso',600,['+4 Health','Armor 5+'],{Health:4,Armor:'5+'},['Clothing']),
  start("Knight's Helm",'Hat',150,['+2 Sanity','Once per turn add 1 to an Armor roll.'],{Sanity:2},['Clothing']),
  start('Chivalric Shield','Main Hand',250,['Once per turn grant yourself or an adjacent Hero Cover 5+ against all Hits just taken. You may spend Honor on adjacent Heroes’ Defense and Cover rolls. Limit 1 Shield.'],{},['Shield']),
  start('Valiant Sword','Hand Weapon',200,['+1 Combat','Once per turn spend 1 Honor for +1 Damage on all your Combat Hits.'],{Combat:1},['Hand Weapon','Blade']),
  start('Dragon Sword','Hand Weapon',350,['+1 Combat','Combat Hits deal +1 Damage, +2 against Large or +3 against XL and bigger.'],{Combat:1},['Hand Weapon','Blade']),
];
