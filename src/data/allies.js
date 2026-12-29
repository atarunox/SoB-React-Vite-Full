// Allies, read off Bryan's scans. `each` = hired again for every Adventure.
//   Rules shared by all of them: Gates of Valhalla rulebook, "Viking Warrior Allies".
const pic = (name) => `/assets/images/heroCards/ally-${name}.jpg`;
const skills = (n) => ({ Strength: n, Agility: n, Cunning: n, Spirit: n, Lore: n, Luck: n });

/** What an Ally fights with. Stats are in items/weaponProfiles.js. */
export const ALLY_WEAPONS = [
  { id: 'ally_blacksmith_tools', name: 'Blacksmith Tools', slot: 'Hand Weapon', twoHanded: true, tags: ['Hand Weapon'], effects: ['Melee Hits use the Peril Die for Damage.'] },
  { id: 'ally_pick_axe', name: 'Pick Axe', slot: 'Hand Weapon', tags: ['Hand Weapon'], effects: ['+1 Damage on Melee Hits.'] },
  { id: 'ally_pistol', name: 'Pistol', slot: 'Gun', tags: ['Gun', 'Pistol'], effects: ['Range 6, Shots 2.'] },
  { id: 'ally_ranch_rifle', name: 'Ranch Rifle', slot: 'Gun', tags: ['Gun', 'Rifle'], effects: ['Range 10, Shots 1.', '+2 Damage.'] },
  { id: 'ally_tiny_pistol', name: 'Tiny Pistol', slot: 'Gun', tags: ['Gun', 'Pistol'], allyCrit: true, effects: ['Free Attack (Once per Fight): Range 3, Shots 1.', 'Allows a Critical Hit on a To Hit roll of 6.'] },
  { id: 'ally_deputys_shotgun', name: "Deputy's Shotgun", slot: 'Gun', tags: ['Gun', 'Shotgun'], effects: ['Range 4, Shots 2.', 'Uses the D8 To Hit and for Damage.'] },
  { id: 'ally_braves_hatchet', name: "Brave's Hatchet", slot: 'Hand Weapon', tags: ['Hand Weapon'], allyCrit: true, effects: ['Combat Hits are +1 Damage and may get Critical Hits.'] },
  { id: 'ally_ashigaru_spear', name: 'Spear', slot: 'Hand Weapon', twoHanded: true, tags: ['Hand Weapon'], effects: ['Combat Hits may go to Enemies up to 2 spaces away, with +1 Damage against models that are not adjacent.'] },
];

const STRONGMAN = ['Strongman', 'Each Hero on the same Map Tile may, once per turn, Re-roll all of their To Hit rolls of 1 for an Attack.'];
const ENHANCE = ['Dark Stone Enhancement', 'Each Hero may spend 1 Dark Stone, once per turn, to add +2 Damage to one of their Hits.'];

export const ALLY_CARDS = {
  blacksmith: {
    name: 'Blacksmith', type: 'Ally · Frontier', keywords: ['Frontier'],
    basic: { cost: 300, each: true, limit: 1, image: pic('blacksmith-basic'), rules: [STRONGMAN, ENHANCE] },
    advanced: { cost: 600, limit: 2, image: pic('blacksmith-advanced'), health: 10, sanity: 8, resistance: 3, weapon: 'ally_blacksmith_tools',
      carry: { weight: 3, darkStone: 3, tokens: 3 },
      stats: { Initiative: 3, Move: 4, Combat: 3, 'Melee To-Hit': '5+', 'Ranged To-Hit': '5+', Defense: '3+', Willpower: '4+', ...skills(2) },
      rules: [['Skills and Items', 'Has a value of 2 in all Skills and may carry and use up to 3 Weight worth of Items, 3 Dark Stone, and 3 Side Bag Tokens.'], STRONGMAN, ENHANCE] },
    upgrades: { image: pic('blacksmith-upgrades'), xp: 3, health: 2, sanity: 1, chart: [
      { name: 'Hazards of the Job', text: 'The Blacksmith is now +1 Move. He also gains +1 Combat for each Mutation he has.', stats: { Move: 1 }, perMutation: { Combat: 1 } },
      { name: 'Brothers of the Forge', text: 'While the Blacksmith is with your Hero Posse, all Item Upgrades at the Blacksmith Location in Town cost 2 Dark Stone less.' },
      { name: 'Scars and Burns', text: 'The Blacksmith now has 1 Grit to spend per Adventure.', grit: 1 },
      { name: 'Steel Will', text: 'Once per Adventure, the Blacksmith may cancel a Growing Dread card on the D6 roll of 4+.', cancel: 4 },
      { name: 'Dark Stone Hammer', text: 'Blacksmith Melee To Hit rolls of 6 now count as Critical Hits.', crits: true },
      { name: 'Void Smith', text: "Dark Stone Enhancement now adds +3 Damage to a Hero's Hit instead." },
    ] },
    mutations: { image: pic('blacksmith-mutations'), chart: [
      { name: 'Bearded Skull Face', text: 'At the end of each turn, every Hero on the same Map Tile as the Blacksmith takes 1 Horror Hit.' },
      { name: 'The Madness', text: 'At the end of each turn, every Hero adjacent to the Blacksmith takes 1 Wound, ignoring Defense.' },
      { name: 'Tentacle Arm', text: 'The Blacksmith is +1 Combat, but now only has 1 Hand (may no longer use his Blacksmith Tools).', stats: { Combat: 1 }, noWeapon: true },
      { name: 'Fused with Tools', text: 'The Blacksmith may no longer carry any Weight worth of Items.', noItems: true },
      { name: 'Fleshless', text: 'The Blacksmith may now Heal 1 Wound or 1 Sanity Damage at the start of his Activation.' },
      { name: 'Tentacle Beard', text: 'The Blacksmith now has 1 Grit to spend per Adventure.', grit: 1 },
    ] },
  },
  henchman: {
    name: 'Henchman', type: 'Ally · Frontier', keywords: ['Frontier'],
    basic: { cost: 250, each: true, limit: 2, per: 'Hero', image: pic('henchman-basic'), uses: ['skill', 'prevent', 'darkness'],
      rules: [['Check it Out!', 'Discard this Henchman to add +2 dice to a Skill test, or to prevent D6 Wounds or D6 Sanity Damage to a Hero from a single source, or to cancel a Darkness card. If he cancels a Darkness card, roll a D6: on 1, 2, or 3 also roll once on the Henchman Gruesome Fate Chart.']] },
    advanced: { cost: 100, each: true, image: pic('henchman-advanced'), health: 6, sanity: 6, resistance: 2, weapons: ['ally_pick_axe', 'ally_pistol'], checks: true,
      carry: { weight: 2, darkStone: 0, tokens: 2 },
      stats: { Initiative: 2, Move: 4, Combat: 2, 'Melee To-Hit': '4+', 'Ranged To-Hit': '4+', Defense: '4+', Willpower: '4+', ...skills(1) },
      rules: [['Skills and Items', 'Has a value of 1 in all Skills and may carry and use up to 2 Weight worth of Items, as well as up to 2 Side Bag Tokens.'],
        ['Check it Out!', 'Once per turn, a single Henchman may attempt to cancel a Depth Event, or a Growing Dread or Darkness card, as it is played. Roll once on the Henchman Exploration Chart.']] },
    upgrades: { image: pic('henchman-upgrades'), xp: 1, health: 0, sanity: 0, chart: [
      { name: 'Caution', text: 'When this Henchman rolls on the Henchman Exploration Chart, he gains +1 to the roll.', checkBonus: 1 },
      { name: 'I always knew it would end this way!', text: 'When this Henchman rolls for a Gruesome Fate, you may roll twice on the chart and choose which result to use.', fateTwice: true },
      { name: 'Hearty', text: 'The Henchman now has +4 Health.', health: 4 },
      { name: 'Ignorance is Bliss', text: 'The Henchman now has +4 Sanity.', sanity: 4 },
      { name: 'Lucky Bugger', text: 'Once per Adventure, this Henchman may Re-roll his roll on the Henchman Exploration Chart.', reroll: true },
      { name: 'Sidekick', text: 'This Henchman has a Revive Token that only he can use, once per Adventure, to fully Heal Health and Sanity and/or cancel a Gruesome Fate roll.', sidekick: true },
    ] },
    mutations: { image: pic('henchman-mutations'), chart: [
      { name: 'Tentacle Arms', text: 'The Henchman is +2 Combat, but can no longer use his Weapons or any Items.', stats: { Combat: 2 }, noWeapon: true, noItems: true },
      { name: 'Disgusting Troll Body', text: 'The Henchman may now move through other models.' },
      { name: 'Invisible Skin', text: 'Any Hero ending their move adjacent to the Henchman takes 1 Horror Hit. The Henchman is also +2 Health.', health: 2 },
      { name: 'Faceless', text: 'The Henchman is now Range and Melee To Hit 5+. He is also +2 Health.', health: 2, set: { 'Melee To-Hit': '5+', 'Ranged To-Hit': '5+' } },
      { name: 'Bloated Form', text: 'The Henchman is now -1 Move but +4 Health.', health: 4, stats: { Move: -1 } },
      { name: 'Second Head', text: 'When rolling on the Henchman Exploration Chart, the Henchman now rolls an extra die and discards the lowest roll.', extraDie: true },
    ] },
  },
  mule: {
    name: 'Pack Mule', type: 'Ally · Animal', keywords: ['Animal'], it: true,
    basic: { cost: 350, each: true, limit: 1, image: pic('mule-basic'), carry: { weight: 5, darkStone: 5, tokens: 5 }, onlyCarries: true,
      rules: [['Pack Animal', 'May carry up to 5 Weight, 5 Side Bag Tokens, and 5 Dark Stone. Any Hero on your Map Tile may take or leave items from here at the end of any turn.']] },
    advanced: { cost: 1000, limit: 2, image: pic('mule-advanced'), health: 12, sanity: 8, resistance: 5, onlyCarries: true, noAttack: true, kick: 3, size: 'Large',
      carry: { weight: 10, darkStone: 999, tokens: 5 },
      stats: { Initiative: 1, Move: 3, Combat: 0, 'Melee To-Hit': '—', 'Ranged To-Hit': '—', Defense: '3+', Willpower: '4+', ...skills(0) },
      rules: [['Spooked', "May not end its move adjacent to an Enemy model, and passes all of its Escape tests automatically. While its Sanity is at Half or less, its Move is doubled."],
        ['Kick', 'At the start of its Activation, choose an adjacent Enemy to take D3 Wounds, ignoring Defense. You may move that Enemy up to 2 spaces (unless Large or bigger).'],
        ['Carrying Capacity', 'May carry (but not use) up to 10 Weight of Items and up to 5 Side Bag Tokens, and any number of Dark Stone.']] },
    upgrades: { image: pic('mule-upgrades'), xp: 3, health: 0, sanity: 0, chart: [
      { name: 'Pick up the Pace', text: 'The Pack Mule is now +2 Move.', stats: { Move: 2 } },
      { name: 'Whoa, Nelly!', text: 'The Pack Mule is now +4 Sanity.', sanity: 4 },
      { name: 'Tough Hide', text: 'The Pack Mule is now +6 Health.', health: 6 },
      { name: 'Extra Load', text: 'Carrying Capacity is increased by +2 for both Weight and Side Bag Tokens.', carry: { weight: 2, tokens: 2 } },
      { name: 'Iron Kick', text: 'The Kick ability now does D6 Wounds, ignoring Defense.', kick: 6 },
      { name: 'Pack Lanterns', text: 'The Pack Mule is now considered a Light Source, in addition to the Old Lantern (though this does not have any effect on the Hold Back the Darkness roll).' },
    ] },
    mutations: { image: pic('mule-mutations'), chart: [
      { name: 'Second Head', text: 'The Mule adds +D3 to its Move each turn, but if a 1 is rolled on the die, it does not move at all.' },
      { name: 'Spiky Skin', text: 'Any time a Hero takes or leaves an Item, Token, or Dark Stone from the Mule, they also take D3 Wounds, ignoring Defense, from the spikes.' },
      { name: 'Two Tail Ends', text: 'The Mule loses Spooked, and now Kicks up to two adjacent Enemies each turn. (Replaces Two Front Ends)', replaces: 4, kicks: 2 },
      { name: 'Two Front Ends', text: 'The Mule loses its Kick ability, but may now move through other models. (Replaces Two Tail Ends)', replaces: 3, noKick: true },
      { name: 'Tentacle Mouth', text: 'The Mule now Heals D3 Wounds at the start of each turn.' },
      { name: 'Fused with Load', text: 'Roll a D6 for each Item, Dark Stone, and Side Bag Token the Pack Mule is currently carrying. On the roll of 1 or 2, discard it as it fuses with the Mule.', fuse: true },
    ] },
  },
  dog: {
    name: 'Faithful Dog', type: 'Ally · Animal', keywords: ['Animal'], it: true,
    basic: { cost: 400, each: true, limit: 1, image: pic('dog-basic'), scavenge: 1,
      rules: [['Sniff Sniff', 'All Heroes may roll 1 extra die for Scavenge tests.'], ['Bark', "May be assigned to an Enemy at the start of each turn. That Enemy is -1 Damage on all its Attacks as well as -1 Defense. If the Enemy's Defense is now 0, it also takes D3 Wounds."]] },
    advanced: { cost: 1250, image: pic('dog-advanced'), health: 8, sanity: 8, resistance: 4, onlyCarries: true, scavenge: 1, size: 'Small',
      carry: { weight: 99, darkStone: 0, tokens: 1, one: true },
      stats: { Initiative: 5, Move: 8, Combat: 1, 'Melee To-Hit': '4+', 'Ranged To-Hit': '—', Defense: '3+', Willpower: '4+', ...skills(0) },
      rules: [['Sniff Sniff', 'All Heroes on the same and adjacent Map Tiles roll 1 extra die for Scavenge tests.'],
        ['Runs Ahead', 'May move through other models and may look through Doorways to explore the map. Also, once per Adventure, you may discard and re-draw an Exploration Token or Encounter card.'],
        ['Bark', 'All adjacent Enemies do -1 Damage with their attacks (minimum of 1).'], ['Item', 'May carry (but not use) any one Item or Side Bag Token.']] },
    upgrades: { image: pic('dog-upgrades'), xp: 3, health: 1, sanity: 1, chart: [
      { name: 'Sniff Sniff Sniff', text: 'Now all Heroes that are on the same Map Tile as the Faithful Dog roll 2 extra dice for Scavenge instead.', scavenge: 2 },
      { name: 'Hunting Dog', text: 'The Faithful Dog is now +2 Damage on all Attacks against a Beast or Mutant Enemy.', effects: [{ damage: 2, vs: ['Beast', 'Mutant'] }] },
      { name: 'Speedy', text: 'The Faithful Dog is now +1 Initiative and +2 Move.', stats: { Initiative: 1, Move: 2 } },
      { name: 'Well Trained', text: 'The Faithful Dog Heals 1 Health or Sanity at the start of each of its Activations.' },
      { name: 'Attack Dog', text: 'The Faithful Dog is now Melee To Hit 3+.', set: { 'Melee To-Hit': '3+' } },
      { name: 'Vicious Bark', text: 'All adjacent Enemies are now -1 on their To Hit rolls as well (natural 6s still trigger abilities).' },
    ] },
    mutations: { image: pic('dog-mutations'), chart: [
      { name: 'Void Rider', text: '+1 Combat. Any Hero ending his move adjacent to Faithful Dog takes D6 Hits.', stats: { Combat: 1 } },
      { name: 'Noxious Gas', text: "Any time an 11 or 12 is rolled to Hold Back the Darkness, every other Ally and Hero on Faithful Dog's Map Tile takes 1 Corruption Hit." },
      { name: 'Acidic Drool', text: 'Faithful Dog Combat Hits are +1 Damage. Faithful Dog may not make Catch Your Breath rolls.', effects: [{ on: 'melee', damage: 1 }] },
      { name: 'Void Fleas', text: 'Adjacent Heroes may not Recover Grit.' },
      { name: 'Tentacle Tail', text: 'Faithful Dog is -1 Initiative and -1 Move.', stats: { Initiative: -1, Move: -1 } },
      { name: 'Human Speech', text: 'Whenever a Growing Dread card is drawn, roll a D6. On the roll of 6, cancel it. On the roll of 1, draw another Growing Dread card.' },
    ] },
  },
  ashigaru: {
    name: 'Armored Ashigaru', type: 'Ally · Feudal · Soldier', keywords: ['Feudal', 'Soldier'],
    advanced: { cost: 150, each: true, health: 8, sanity: 5, resistance: 2, weapon: 'ally_ashigaru_spear', carry: { weight: 1, darkStone: 0, tokens: 0 },
      stats: { Initiative: 2, Move: 4, Combat: 2, 'Melee To-Hit': '4+', 'Ranged To-Hit': '5+', Defense: '4+', Willpower: '4+', Armor: '5+', ...skills(1) } },
  },
};

/** Specialty cards. One can be bought with an Advanced Ally. cost is added to his price. */
const special = (id, card, name, cost, rules, rest = {}) => ({ id, card, name, cost, rules, text: rules.map(([n, t]) => `${n}: ${t}`).join(' '), image: pic('specialty-' + id), ...rest });
export const ALLY_SPECIALTIES = [
  special('ranch_hand', 'henchman', 'Ranch Hand', 25, [['Equipped for Riding', 'Starts each Adventure with a Bandages Token (may not be exchanged).'], ['Ranch Rifle', 'Basic Weapons are replaced with a Ranch Rifle. Range 10, Shots 1, +2 Damage.']], { weapons: ['ally_ranch_rifle'], tokens: ['Bandages'] }),
  special('hired_gun', 'henchman', 'Hired Gun', 100, [['Rustler', 'Range To Hit 5+. May Dual Wield Ranged Weapons and Pick Axe is replaced by a second Pistol. Gains Keyword Outlaw.'], ['Guns Blazing', 'Ranged To Hit rolls of 6 with his Pistols cause 2 Hits each.']],
    { needs: 'Outlaw', keywords: ['Outlaw'], set: { 'Ranged To-Hit': '5+' }, weapons: ['ally_pistol', 'ally_pistol'], effects: [{ on: 'pistol', note: 'Each To Hit roll of 6 with a Pistol causes 2 Hits. Add the second Hit by hand.' }] }),
  special('tarnished_dove', 'henchman', 'Tarnished Dove', 50, [['Saloon Dancer', 'Initiative 4, Move 5, Defense 3+, but only Health 4. Gains Keyword Performer.'], ['Comforting Touch', 'At the end of each turn, may Heal 1 Wound/Sanity from a single adjacent Hero.'], ['Tiny Pistol', 'Basic Weapons are replaced with a Tiny Pistol. Free Attack (Once per Fight): Range 3, Shots 1. Allows a Critical Hit on a To Hit roll of 6.']],
    { keywords: ['Performer'], set: { Initiative: 4, Move: 5, Defense: '3+' }, health: -2, weapons: ['ally_tiny_pistol'] }),
  special('followers_of_the_faith', 'henchman', 'Followers of the Faith', 25, [['Faithful', 'Loses Pick Axe and Pistol, and may not use Guns. Gains Keyword Holy.'], ['Blessed Waters', '+2 Damage on all Attacks against Undead, Ghost, and Demon Enemies. May give up Attack to Heal D6-3 Wounds from another model on the same Map Tile.']],
    { keywords: ['Holy'], weapons: [], noGuns: true, effects: [{ damage: 2, vs: ['Undead', 'Ghost', 'Demon'] }] }),
  special('frontier_deputy', 'henchman', 'Frontier Deputy', 50, [['Frontier Law', 'Initiative 3 and gains Keyword Law.'], ["Deputy's Shotgun", "Basic Weapons are replaced with a Deputy's Shotgun. Range 4, Shots 2. Uses the D8 To Hit and for Damage."]],
    { needs: 'Law', keywords: ['Law'], set: { Initiative: 3 }, weapons: ['ally_deputys_shotgun'] }),
  special('indian_brave', 'henchman', 'Indian Brave', 100, [['Light Foot', 'Initiative 4, Move 6, may not use Guns, and gains Keyword Tribal.'], ['Warrior Guide', "Basic Weapons are replaced with a Brave's Hatchet (Combat Hits are +1 Damage and may get Critical Hits). Also, may use “Check it Out!” ability to cancel and re-draw Encounter cards."]],
    { keywords: ['Tribal'], set: { Initiative: 4, Move: 6 }, weapons: ['ally_braves_hatchet'], noGuns: true }),
  special('loco', 'henchman', 'Loco', 200, [['Bandido', 'Range To Hit 5+. Loses Pick Axe. Gains Keyword Outlaw.'], ['Boom!', 'Starts each Adventure with 2 Dynamite Tokens (may not be exchanged). Missed To Hit rolls with Dynamite always Bounce 3 spaces. If killed, any remaining Dynamite immediately explode in his space on the D6 roll of 4+ each.']],
    { keywords: ['Outlaw'], set: { 'Ranged To-Hit': '5+' }, weapons: ['ally_pistol'], tokens: ['Dynamite', 'Dynamite'] }),
  special('gunfighter', 'henchman', 'Gunfighter', 150, [['Duelist', 'Initiative 4, Range To Hit 3+, and may get Critical Hits with Ranged Attacks. Gains Keyword Showman.'], ["Doesn't Get His Hands Dirty", 'Loses the Pick Axe and may not use the “Check it Out!” ability.']],
    { keywords: ['Showman'], set: { Initiative: 4, 'Ranged To-Hit': '3+' }, weapons: ['ally_pistol'], rangedCrits: true, noCheck: true }),
  special('mans_best_friend', 'dog', "Man's Best Friend", 1250, [['Loyalty', "+1 Combat. Any time Man's Best Friend kills an Enemy, every Hero on its Map Tile may Recover a Grit on the D6 roll of 4+ each."], ['Guardian', "May drag KO'd Heroes, and help them to Recover, just as though it was a Hero. Also, the Heroes may collectively pay 3 Grit to immediately Revive this Ally if it is killed (just like a Revive Token)."]], { stats: { Combat: 1 }, gritRevive: 3 }),
  special('stray_dog', 'dog', 'Stray Dog', -1200, [['Malnourished', 'The Stray Dog is -3 Health and -3 Sanity. It may spend 1 Ally XP to become a normal Faithful Dog.'], ['Unknown Past', 'If killed, roll a D6. If 0 Health: on 1-3 Void Worms, an Ambush Attack of D3 Tentacles. If 0 Sanity: on 1-3 it goes Rabid, and every Hero on its Map Tile takes D6 Wounds, ignoring Defense. On 4-6 there is no effect.']], { limit: 1, health: -3, sanity: -3, grows: 1 }),
  special('mutant_blacksmith', 'blacksmith', 'Mutant Blacksmith', -300, [['Mutation', 'Starts with one roll on the Blacksmith Mutation Chart, using D6-2. If 0 is rolled, he is -5 Health instead.'], ['Void Sensitivity', 'Any time a Hero uses his Dark Stone Enhancement ability, the Mutant Blacksmith takes 1 Corruption Hit.']], { start: 'mutation' }),
  special('dark_stone_artisan', 'blacksmith', 'Dark Stone Artisan', 1000, [['Veteran', 'Starts with one roll on the Blacksmith Upgrade Chart, using D6+2. If 7 or 8 is rolled, he is instead increased to Melee To Hit 4+.'], ['Dark Stone Mastery', "The Dark Stone Artisan's Combat Hits are +1 Damage for every Dark Stone he is currently carrying (Limit +3)."]], { start: 'upgrade', effects: [{ on: 'melee', damage: (c) => Math.min(3, Number(c.hero.darkStone) || 0) }] }),
  special('old_donkey', 'mule', 'Old Donkey', -400, [['Tired', 'The Old Donkey is -4 Health and -2 Sanity, and has lost the will to kick. Whenever it would use its Kick ability, it must first roll a 4+ on a D6, otherwise ignore it.'], ['Broke Ass', 'May only carry 5 Weight of Items and only 3 Side Bag Tokens.']], { health: -4, sanity: -2, carry: { weight: -5, tokens: -2 }, lazy: 4 }),
  special('iron_mule', 'mule', 'Iron Mule', 1800, [['Tough as Nails', 'Has +8 Health and +4 Sanity, and may now end its move adjacent to Enemies.'], ['Iron Back', 'May carry an extra 10 Weight of Items and an extra 5 Side Bag Tokens.']], { health: 8, sanity: 4, carry: { weight: 10, tokens: 5 } }),
];
