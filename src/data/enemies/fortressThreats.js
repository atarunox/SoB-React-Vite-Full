// The Forbidden Fortress Threat decks, read off Bryan's scans of 29 December 2026.
// One line for each different card; `copies` is how many were on the pages.
//   groups: [name, quantity] or [name, [1-2 Heroes, 3-4, 5-6]]
//   extras: 'Low 2' = two Low Threat cards, 'Threat 1' = one of the Posse's own level
const W = 'Forbidden Fortress', FD = 'Forest of the Dead', BB = 'Belly of the Beast', bands = ['1-2', '3-4', '5-6'];
const SHEET = { 'Harionago Apparition': 'Harionago', 'Blood Mistress': 'Nure-Onna Vampires', 'Minor Wraith': 'Shadow Wraith', 'Stone Lions': 'Temple Dogs', 'Shadow Wolves': 'Fenris Wolves',
  'Parasitic Tentacles': 'Acidic Tentacles', 'Devoured Dead': 'Dishonored Dead', LungBats: 'HellBats', 'Bile Spiders': 'Void Spiders', 'Burst Blobs': 'Acid Blobs', 'Mucus Gliders': 'Swamp Stingers', "Shogun's Enforcers": 'Feudal Bandits', 'Infamous Feudal Bandits': 'Feudal Bandits', 'Charred Onmorake': 'Onmorake', 'Elemental Dragon': 'Sho-Riu, the Dragon King',
  'Master of the Court': 'Fallen Sorcerers', 'Spirit Warden': 'Komuso Summoners', 'Legendary Oni Warlord': 'Oni Warlord', 'Legendary Spectre': 'Shadow Wraith' };
const TIRED = { mod: { health: -6 } };
const line = ([name, quantity, more = {}]) => (Array.isArray(quantity) ? quantity : ['all']).flatMap((q, i) => {
  if (q == null) return [];
  const own = Array.isArray(quantity);
  return [{ heroes: own ? bands[i] : 'all', name, quantity: String(own ? q : quantity), sheet: SHEET[name] || name, ...(SHEET[name] ? { keepName: true } : {}), ...more }];
});
const LEVEL = { Low: 'Low Threat Card', Med: 'Med Threat Card', Threat: 'Threat Card', Elite: 'Elite Threat Card', World: 'World Threat Card', Corpse: 'Corpse Tokens' };
const extra = (s, heroes = 'all') => { const [kind, n] = s.split(' '); return { heroes, name: LEVEL[kind], quantity: n }; };
const make = (level, world = W) => (name, groups = [], extras = [], rules = '', copies = 1) => ({ name, world, level, rules, copies, enemies: groups.flatMap(line),
  extras: extras.flatMap((e) => (Array.isArray(e) ? e.map((s, i) => s && s.split(', ').map((x) => extra(x, bands[i]))).filter(Boolean).flat() : [extra(e)])) });

const MEMORY = 'Death Memory - Roll a D6. On 4+ draw a Haunted Memory card for the Shadow Wraiths.';
const HUNT = 'On the Hunt - When the Red Ronin is reduced to half Health or less, he retreats into the shadows (removed from the Fight).';
const HIT_RUN = 'Hit and Run - When the Tengu Blind Master is reduced to half Health or less, he retreats into the sky (removed from the Fight).';
const CREW = 'Exhausted Crew - The Takobake Cannon is -6 Health.', CHARRED = 'Charred - The Onmorake is -12 Health.';
const WEAK = "Weakened - This Harionago is -1 Combat and has only its base Health (not the extra 'per Hero'). Do not draw a Trait card.";
const lord = (who) => `Storm Lord - ${who}`;
const ONE = lord('If there is only 1 Thunder Warrior, draw a Raijin Storm Lord card for him.'), ONE_OF = lord('Draw a Raijin Storm Lord card for one of these Thunder Warriors.');
const DRAGON = 'Uses the Sho-Riu sheet, without the Abilities listed under the Dragon King heading.\nEnemy Trait - Draw an Enemy Trait card for the Elemental Dragon.';
const DEADLY = 'Deadly Mission - Draw a Deadly Mission card for the Kosugi Ninja Master.', CLAN = (on) => `${DEADLY}\nShadow Clan - Roll a D6. On ${on}, draw a Shadow Clan Leader card for him too.`;
const GANG = 'Draw an Infamous Feudal Bandit Gangs card for this group.', ROAM = 'Draw a Forest of the Dead OtherWorld Threat card for this Fight.';
const CURSED = 'Cursed Dead - Unless already Undead, these Enemies gain Keyword Undead and Fear (1), on top of any other Fear or Terror they have.';
const SPEARS = 'If you do not have Takobake Spearmen, draw 1 Threat card instead of them.';

const low = make('low'), medium = make('medium'), high = make('high'), epic = make('epic'), dead = make('epic', FD);
const LOW = [
  low('D3+1 Akaname', [['Akaname', 'D3+1']], [], '', 2),
  low('D3+1 Flesh Mites', [['Flesh Mites', 'D3+1']]),
  low('1 Takobake Samurai', [['Takobake Samurai', 1]], [], '', 2),
  low('Peril Die+3 Feudal Bandits', [['Feudal Bandits', 'Peril+3']], [], '', 2),
  low('Peril Die+1 Infamous Feudal Bandits', [['Infamous Feudal Bandits', 'Peril+1', { cards: ['gang'] }]], [], GANG),
  low('Peril Die Chochinobake Lanterns', [['Chochinobake Lanterns', 'Peril']], [], '', 2),
  low('D3+1 Takobake Spearmen', [['Takobake Spearmen', 'D3+1']], [], '', 2),
  low('1 Oni', [['Oni', 1]]),
  low('1 Oni and 2 Tengu', [['Oni', 1], ['Tengu', 2]]),
  low('1 Oni and D3+1 Acidic Tentacles', [['Oni', 1], ['Acidic Tentacles', 'D3+1']]),
  low('D3+1 Tengu', [['Tengu', 'D3+1']]),
  low('Peril Die Acidic Tentacles', [['Acidic Tentacles', 'Peril']]),
  low('Peril Die Magma Fiends', [['Magma Fiends', 'Peril']], [], '', 2),
  low('1 Shadow Wraith', [['Shadow Wraith', 1, { cards: ['memory?'] }]], [], MEMORY),
  low('D3+1 Clan Ninja', [['Clan Ninja', 'D3+1']], [], '', 2),
  low('1 Kosugi Ninja Master and 2 Clan Ninja', [['Kosugi Ninja Master', 1], ['Clan Ninja', 2]]),
  low('1 Kosugi Ninja Master on a Deadly Mission', [['Kosugi Ninja Master', 1]], [], DEADLY),
  low('Roaming Dead', [], [], ROAM),
  low('1 Spectral Horde', [['Spectral Horde', 1]]),
  low('1 Goryu', [['Goryu', 1]]),
  low('1 Fallen Sorcerer', [['Fallen Sorcerers', 1]], [], '', 2),
  low('The Red Ronin', [['The Red Ronin', 1]], [], HUNT),
  low('Tengu Blind Master', [['Tengu Blind Master', 1]], [], HIT_RUN),
  low('1 Temple Dog', [['Temple Dogs', 1]], [], '', 2),
  low('D3 Bone Eaters', [['Bone Eaters', 'D3']]),
  low('D3+1 Takobake Riflemen', [['Takobake Riflemen', 'D3+1']], [], '', 2),
  low('1 Takobake Cannon', [['Takobake Cannon', 1, TIRED]], [], CREW),
  low('1 Thunder Warrior', [['Thunder Warriors', 1]], [], '', 2),
  low('1 Charred Onmorake and D3 Corpse Tokens', [['Charred Onmorake', 1, { mod: { health: -12 } }]], ['Corpse D3'], CHARRED),
  low('Peril Die Scourge Dead', [['Scourge Dead', 'Peril']], [], '', 2),
  low('1 Komuso Summoner and 1 Fallen Sorcerer', [['Komuso Summoners', 1], ['Fallen Sorcerers', 1]]),
  low('1 Komuso Summoner and 1 Low Threat Card', [['Komuso Summoners', 1]], ['Low 1']),
  low('D3+1 Dishonored Dead', [['Dishonored Dead', 'D3+1']]),
];
const MEDIUM = [
  medium('Peril Die Flesh Mites', [['Flesh Mites', 'Peril']]),
  medium('D3 Thunder Warriors', [['Thunder Warriors', 'D3', { cards: ['storm'], split: 'ifOne' }]], [], ONE, 2),
  medium('Peril Die Akaname', [['Akaname', 'Peril']], [], '', 2),
  medium('1 Charred Onmorake, D3 Scourge Dead, and D3 Corpse Tokens', [['Charred Onmorake', 1, { mod: { health: -12 } }], ['Scourge Dead', 'D3']], ['Corpse D3'], CHARRED),
  medium('1 Takobake Cannon and 3 Takobake Spearmen', [['Takobake Cannon', 1, TIRED], ['Takobake Spearmen', 3]], [], CREW + '\n' + SPEARS.replace('1 Threat', '1 Low Threat')),
  medium('D3 Goryu', [['Goryu', 'D3']]),
  medium('D3 Spectral Hordes', [['Spectral Horde', 'D3']]),
  medium('Roaming Dead', [], [], ROAM),
  medium('D3+1 Takobake Spearmen and Peril Die Chochinobake', [['Takobake Spearmen', 'D3+1'], ['Chochinobake Lanterns', 'Peril']]),
  medium('2 Peril Dice Chochinobake Lanterns', [['Chochinobake Lanterns', '2 Peril']], [], '', 2),
  medium('Peril Die Takobake Spearmen', [['Takobake Spearmen', 'Peril']], [], '', 2),
  medium('2 Low Threat Cards', [], ['Low 2']),
  medium('1 Kosugi Ninja Master and D3+1 Clan Ninja', [['Kosugi Ninja Master', 1], ['Clan Ninja', 'D3+1']]),
  medium('1 Kosugi Ninja Master on a Deadly Mission', [['Kosugi Ninja Master', 1]], [], CLAN('a 1')),
  medium('Peril Die Clan Ninja', [['Clan Ninja', 'Peril']], [], '', 2),
  medium('1 Harionago Apparition', [['Harionago Apparition', 1, { mod: { baseHealth: true, combat: -1 } }]], [], WEAK),
  medium('1 Oni and D3+1 Dishonored Dead', [['Oni', 1], ['Dishonored Dead', 'D3+1']]),
  medium('6 Acidic Tentacles', [['Acidic Tentacles', 6]]),
  medium('Peril Die Tengu', [['Tengu', 'Peril']]),
  medium('D3 Oni', [['Oni', 'D3']]),
  medium('Peril Die+3 Infamous Feudal Bandits', [['Infamous Feudal Bandits', 'Peril+3', { cards: ['gang'] }]], [], GANG),
  medium('2 Peril Dice Feudal Bandits', [['Feudal Bandits', '2 Peril']], [], '', 2),
  medium('D3 Takobake Samurai', [['Takobake Samurai', 'D3']], [], '', 2),
  medium('D8+4 Magma Fiends', [['Magma Fiends', 'D8+4']], [], '', 2),
  medium('Peril Die Bone Eaters', [['Bone Eaters', 'Peril']]),
  medium('1 Elemental Dragon', [['Elemental Dragon', 1, { mod: { health: -40 }, cards: ['dragon'] }]], [], DRAGON + '\nLesser Dragon - The Elemental Dragon is -40 Health.'),
  medium('Peril Die Dishonored Dead', [['Dishonored Dead', 'Peril']]),
  medium('The Red Ronin', [['The Red Ronin', 1]], [], HUNT),
  medium('Tengu Blind Master', [['Tengu Blind Master', 1]], [], HIT_RUN),
  medium('Peril Die Takobake Riflemen', [['Takobake Riflemen', 'Peril']], [], '', 2),
  medium('1 Undead Daimyo and 1 Low Threat Card', [['Undead Daimyo', 1]], ['Low 1']),
  medium('D3 Temple Dogs', [['Temple Dogs', 'D3']], [], '', 2),
  medium('1 Nobu Taskmaster and 2 Low Threat Cards', [['Nobu Taskmaster', 1]], ['Low 2']),
  medium('1 Takobake Cannon', [['Takobake Cannon', 1]]),
  medium('1 Shadow Wraith', [['Shadow Wraith', 1, { cards: ['memory?'] }]], [], MEMORY),
  medium('D3 Fallen Sorcerers and 1 Low Threat Card', [['Fallen Sorcerers', 'D3']], ['Low 1'], '', 2),
  medium('6 Scourge Dead', [['Scourge Dead', 6]], [], '', 2),
  medium('2 Komuso Summoners and 1 Low Threat Card', [['Komuso Summoners', 2]], ['Low 1']),
  medium('D3 Komuso Summoners and 2 Low Threat Cards', [['Komuso Summoners', 'D3']], ['Low 2']),
];
const HIGH = [
  high('D3 Oni and Peril Die Dishonored Dead', [['Oni', 'D3'], ['Dishonored Dead', 'Peril']]),
  high('6 Tengu', [['Tengu', 6]]),
  high('2 Shadow Wraiths', [['Shadow Wraith', 2, { cards: ['memory?'] }]], [], MEMORY),
  high('1 Harionago Apparition and 1 Medium Threat', [['Harionago Apparition', 1, { mod: { baseHealth: true, combat: -1 } }]], ['Med 1'], WEAK),
  high('6 Acidic Tentacles and 1 Medium Threat', [['Acidic Tentacles', 6]], ['Med 1']),
  high('6 Akaname', [['Akaname', 6]], [], '', 2),
  high('6 Flesh Mites', [['Flesh Mites', 6]]),
  high('6 Dishonored Dead', [['Dishonored Dead', 6]]),
  high('3 Spectral Hordes', [['Spectral Horde', 3, { mod: { health: 6 } }]], [], 'Ghost Swarm - These Spectral Hordes are +6 Health each.'),
  high('12 Chochinobake Lanterns', [['Chochinobake Lanterns', 12]], [], '', 2),
  high('6 Takobake Spearmen', [['Takobake Spearmen', 6]], [], '', 2),
  high('Roaming Dead', [], [], ROAM),
  high('Peril Die Takobake Spearmen and 2 Peril Dice Chochinobake', [['Takobake Spearmen', 'Peril'], ['Chochinobake Lanterns', '2 Peril']]),
  high('3 Oni', [['Oni', 3]]),
  high('2 Med Threat Cards', [], ['Med 2']),
  high('1 Elemental Dragon', [['Elemental Dragon', 1, { mod: { health: -20 }, cards: ['dragon'] }]], [], DRAGON + '\nLesser Dragon - The Elemental Dragon is -20 Health.'),
  high('2 Peril Dice Magma Fiends', [['Magma Fiends', '2 Peril']], [], '', 2),
  high('3 Goryu', [['Goryu', 3]]),
  high('6 Bone Eaters', [['Bone Eaters', 6]]),
  high('1 Kosugi Ninja Master and Peril Die Clan Ninja', [['Kosugi Ninja Master', 1], ['Clan Ninja', 'Peril']]),
  high('6 Clan Ninja', [['Clan Ninja', 6]], [], '', 2),
  high('1 Kosugi Ninja Master on a Deadly Mission', [['Kosugi Ninja Master', 1]], [], CLAN('a 1 or 2')),
  high('3 Takobake Samurai', [['Takobake Samurai', 3]], [], '', 2),
  high('12 Feudal Bandits', [['Feudal Bandits', 12]], [], '', 2),
  high('3 Temple Dogs', [['Temple Dogs', 3]], [], '', 2),
  high('Peril Die+6 Infamous Feudal Bandits', [['Infamous Feudal Bandits', 'Peril+6', { cards: ['gang'] }]], [], GANG),
  high('6 Takobake Riflemen', [['Takobake Riflemen', 6]], [], '', 2),
  high('3 Komuso Summoners and 1 Med Threat Card', [['Komuso Summoners', 3]], ['Med 1']),
  high('The Red Ronin', [['The Red Ronin', 1]]),
  high('Tengu Blind Master', [['Tengu Blind Master', 1]]),
  high('3 Fallen Sorcerers and 1 Med Threat Card', [['Fallen Sorcerers', 3]], ['Med 1'], '', 2),
  high('1 Undead Daimyo and 1 Med Threat Card', [['Undead Daimyo', 1]], ['Med 1'], '', 2),
  high('1 Nobu Taskmaster and 2 Med Threat Cards', [['Nobu Taskmaster', 1]], ['Med 2'], '', 2),
  high('3 Thunder Warriors', [['Thunder Warriors', 3, { cards: ['storm'], split: 'one' }]], [], ONE_OF, 2),
  high('6 Scourge Dead and 1 Med Threat Card', [['Scourge Dead', 6]], ['Med 1'], '', 2),
  high('1 Takobake Cannon and Peril Die Takobake Spearmen', [['Takobake Cannon', 1], ['Takobake Spearmen', 'Peril']], [], SPEARS, 2),
  high('D3 Komuso Summoners and 2 Med Threat Cards', [['Komuso Summoners', 'D3']], ['Med 2']),
  high('1 Charred Onmorake and Peril Die Scourge Dead', [['Charred Onmorake', 1, { mod: { health: -12 } }], ['Scourge Dead', 'Peril']], [], CHARRED),
];
const EPIC = [
  epic('1 Odo Kuro', [['Odo Kuro', 1]]),
  epic('The Fallen Shogun and 2 Takobake Samurai', [['The Fallen Shogun', 1], ['Takobake Samurai', 2, { elite: 2 }]], [], 'Honor Guard - These Takobake Samurai gain 2 free Elite Abilities.'),
  epic('1 Oni Warlord', [['Oni Warlord', 1]]),
  epic('1 Oni Warlord and 1 Threat Card', [['Oni Warlord', 1]], ['Threat 1']),
  epic('1 Legendary Oni Warlord', [['Legendary Oni Warlord', 1, { cards: ['oniLegend'] }]], [], 'Draw a Legendary Oni Warlords card for him.'),
  epic('The Three Sisters', [['Harionago', 'D3', { cards: ['harionago'], split: 'each' }]], [], 'Enemy Trait - Draw an Enemy Trait card for each Harionago.\nScorned - Each Harionago is +1 Combat, or +3 Combat if only 1 Harionago remains.', 2),
  epic('Temple Guardians', [['Living Statue', 2, { cards: ['statue'] }]], [], 'Enemy Trait - Draw an Enemy Trait card for both Living Statues.\nFighting Pair - While either of these Statues has less than 10 Wounds on it, both Statues are +1 Combat.', 2),
  epic('The Fallen Shogun and 6 Takobake Spearmen', [['The Fallen Shogun', 1], ['Takobake Spearmen', 6]]),
  epic('1 Living Statue and 2 Low Threat Cards', [['Living Statue', 1, { cards: ['statue'] }]], ['Low 2'], 'Enemy Trait - Draw an Enemy Trait card for the Living Statue.'),
  epic('1 Living Statue and 1 Threat Card', [['Living Statue', 1, { cards: ['statue'] }]], ['Threat 1'], 'Enemy Trait - Draw an Enemy Trait card for the Living Statue.'),
  epic('3 Oni and 2 Threat Cards', [['Oni', 3]], ['Threat 2']),
  epic('The Fallen Shogun and 1 Threat Card', [['The Fallen Shogun', 1]], ['Threat 1'], '', 2),
  epic('3 Takobake Samurai and 1 Threat Card', [['Takobake Samurai', 3]], ['Threat 1']),
  epic('1 Jorogumo and 1 Threat Card', [['Jorogumo', 1]], ['Threat 1']),
  epic('1 Elemental Dragon', [['Elemental Dragon', 1, { cards: ['dragon'] }]], [], DRAGON, 2),
  epic('1 Kosugi Ninja Master and...', [['Kosugi Ninja Master', 1], ['Clan Ninja', ['D3+1', 'Peril', '6']]], [], 'Shadow Clan Leader - Draw a Shadow Clan Leader card for the Kosugi Ninja Master.', 2),
  epic('1 Jorogumo', [['Jorogumo', 1]], [], 'Into the Lair - The Jorogumo Ambush Attacks on the D6 roll of 3+.'),
  epic('1 Harionago and 1 Threat Card', [['Harionago', 1, { cards: ['harionago'] }]], ['Threat 1'], 'Enemy Trait - Draw an Enemy Trait card for the Harionago.'),
  epic('1 Harionago and 2 Low Threat Cards', [['Harionago', 1, { cards: ['harionago'] }]], ['Low 2'], 'Enemy Trait - Draw an Enemy Trait card for the Harionago.'),
  epic('2 Elite Threat Cards', [], ['Elite 2']),
  epic('1 Undead Daimyo, Peril Die Dishonored Dead, and 1 Threat Card', [['Undead Daimyo', 1], ['Dishonored Dead', 'Peril']], ['Threat 1']),
  epic('The Red Ronin and 1 Threat Card', [['The Red Ronin', 1]], ['Threat 1'], '', 2),
  epic('1 Undead Daimyo and 2 Threat Cards', [['Undead Daimyo', 1]], ['Threat 2']),
  epic('1 Sho-Riu, The Dragon King', [['Sho-Riu, the Dragon King', 1]]),
  epic('1 Nobu Taskmaster and 2 Threat Cards', [['Nobu Taskmaster', 1]], ['Threat 2'], '', 2),
  epic('Tengu Blind Master and 1 Threat Card', [['Tengu Blind Master', 1]], ['Threat 1']),
  epic('Tengu Blind Master and Peril Die Tengu', [['Tengu Blind Master', 1], ['Tengu', 'Peril']]),
  epic('Siege Battery', [['Takobake Cannon', 2]]),
  epic('1 Gastral Tyrant', [['Gastral Tyrant', 1]]),
  epic('3 Thunder Warriors and 1 Threat Card', [['Thunder Warriors', 3, { cards: ['storm'], split: 'one' }]], ['Threat 1'], ONE_OF),
  epic('Fury of the Storm', [['Thunder Warriors', 3, { cards: ['storm'], split: 'each' }]], [], 'Three Storms - Draw a Raijin Storm Lord card for each of these Thunder Warriors.'),
  epic('1 Takobake Cannon and 2 Threat Cards', [['Takobake Cannon', 1]], ['Threat 2']),
  epic('1 Master of the Court and...', [['Master of the Court', 1], ['Fallen Sorcerers', [null, 'D3', 'D3']], ['Komuso Summoners', [null, null, 'D3']]], [['Low 1', 'Med 1', 'Med 1']]),
  epic('1 Spirit Warden and...', [['Spirit Warden', 1], ['Fallen Sorcerers', [null, null, 'D3']], ['Komuso Summoners', [null, null, 'D3']]], [['Low 2', 'Med 2', 'Med 1']]),
  epic('1 Onmorake and 2 Threat Cards', [['Onmorake', 1]], ['Threat 2']),
  // The Forest of the Dead's own Epic cards.
  dead('2 Legendary Spectres', [['Legendary Spectre', 2, { cards: ['spectre'], split: 'each' }]], [], 'Draw a Legendary Spectres card for each of them.'),
  dead('Ghostly Host', [['Shadow Wraith', 1, { cards: ['memory'] }]], [], 'Haunted Memory - Draw a Haunted Memory card for the Shadow Wraith.\nGhostly Host - Roll a D6. On 1-3 D3 Spectral Hordes join, on 4-6 D3 Goryu.'),
  dead('3 Shadow Wraiths', [['Shadow Wraith', 3, { cards: ['memory'] }]], [], 'Death Memory - Draw a Haunted Memory card for the Shadow Wraiths.'),
  dead('1 Onmorake and 6 Scourge Dead', [['Onmorake', 1], ['Scourge Dead', 6]]),
  dead('1 Legendary Spectre and...', [['Legendary Spectre', 1, { cards: ['spectre'] }], ['Spectral Horde', [1, 2, 3]]], [], 'Draw a Legendary Spectres card for him.'),
  dead('1 Odo Kuro', [['Odo Kuro', 1]], [], '', 2),
  dead('1 Legendary Spectre', [['Legendary Spectre', 1, { cards: ['spectre'] }]], [], 'Draw a Legendary Spectres card for him.', 2),
  dead('Nure-Onna Vampire Brood', [['Blood Mistress', [null, 1, 1]], ['Nure-Onna Vampires', ['Peril', 'Peril', 6]]], [], '', 2),
  dead('1 Jorogumo', [['Jorogumo', 1]], [], 'Into the Lair - The Jorogumo Ambush Attacks on the D6 roll of 3+.'),
  dead('Swarm of Lost Souls', [], ['World 1', 'World 1', 'World 1'], CURSED),
  dead('Army of Lost Souls', [], ['World 3'], CURSED),
];
// OtherWorld Threats scale with the number of Heroes instead of having a level.
const small = [1, 'D3', 3], swarm = ['D3+1', 'Peril', 6], pack = ['D3', 'Peril', 6];
const forest = make(null, FD), belly = make(null, BB), beast = make('epic', BB);
const SCORPION = 'A Bone Scorpion is a Dark Stone Scorpion with the following: Rapid Strikes - +2 Combat, but -1 Damage. Retaliate - Whenever a Hero within 3 spaces does 4 or more Damage to a Bone Scorpion from a Hit, that Scorpion immediately makes a free Stinging Tail Attack at that Hero (out of the normal turn sequence). 5-6 Heroes: with 1 free Elite Ability';
const FOREST = [
  forest('Shadow Wraith', [['Shadow Wraith', [1, 1, 2], { cards: ['memory?'] }]], [], MEMORY, 2),
  forest('Roaming Dead', [], ['World 1'], CURSED + '\nRotting Bodies - These Enemies are also +1 Defense (max Defense 5) and -2 Move.', 2),
  forest('Spectral Horde', [['Spectral Horde', [1, 'D3', null]], ['Spectral Horde', [null, null, 3], { mod: { health: 6 } }]], [], '', 2),
  forest('Goryu and Spectral Hordes', [['Goryu', [1, 1, 'D3']], ['Spectral Horde', [1, null, null], { mod: { health: -6 } }], ['Spectral Horde', [null, 1, 2]]]),
  forest('Bone Eaters', [['Bone Eaters', pack]], [], '', 3),
  forest('Goryu', [['Goryu', small]], [], '', 2),
  forest('Lost Souls', [], ['World 1'], CURSED, 2),
  forest('Stone Lions', [['Stone Lions', [1, 'D3', null]], ['Stone Lions', [null, null, 3], { mod: { health: 2 } }]], [], '', 2),
  forest('Scourge Dead', [['Scourge Dead', ['Peril', 6, 6]]], [[null, null, 'Med 1']]),
  forest('Shikarri Nomad Crusaders', [['Shikarri Nomad Crusaders', swarm]]),
  forest('Shadow Troupe', [['Minor Wraith', [1, 1, 1], { mod: { baseHealth: true } }], ['Spectral Horde', [1, 2, 3]]], [], 'A Minor Wraith is a Shadow Wraith with only its Base Health (no extra +2 per Hero), and it does not draw a Wraith Relic card.'),
  forest('Nure-Onna Vampires', [['Nure-Onna Vampires', pack]], [], '', 2),
  forest('Harvesters', [['Harvesters', small]]),
  forest('Harvester Drill Team', [['Harvester Drill Team', [1, 2, 3]]]),
  forest('Bone Scorpions', [['Bone Scorpions', [1, 2, 2], { sheet: null }]], [], SCORPION, 2),
  forest('Trederran Raiders', [['Trederran Raiders', swarm]]),
  forest('Shadow Wolves', [['Shadow Wolves', small]]),
  forest('Shadow Lurkers', [['Shadow Lurkers', small]]),
  forest('Nure-Onna Vampires and Goryu', [['Goryu', [1, 1, 2]], ['Nure-Onna Vampires', pack]]),
  // From the Spider pack.
  forest('Nightshade Spiders and Egg Sacks', [['Nightshade Spiders', ['Peril+3', 'Peril+6', 'Peril+9']], ['Egg Sacks', [2, 'D3+1', 'D3+3']]]),
  forest('Nightshade Spiders', [['Nightshade Spiders', ['Peril', 6, '2 Peril']]]),
];
const BELLY = [
  belly('Parasitic Tentacles', [['Parasitic Tentacles', swarm]], [], '', 2),
  belly('Devoured Dead', [['Devoured Dead', swarm]]),
  belly('Acid Blobs', [['Acid Blobs', [1, 'D3', 'Peril']]], [], '', 3),
  belly('Shikarri Nomad Crusaders', [['Shikarri Nomad Crusaders', swarm]]),
  belly('Trederran Raiders', [['Trederran Raiders', swarm]]),
  belly('Harvesters', [['Harvesters', small]]),
  belly('LungBats', [['LungBats', ['Peril', 6, 'Peril']]], [[null, null, 'Low 1']], '', 2),
  belly('Bile Spiders', [['Bile Spiders', ['Peril', 6, '2 Peril']]], [], '', 2),
  belly('Burst Blobs', [['Burst Blobs', [1, 'D3', 'Peril']]], [], '', 2),
  belly('Wandering Enemy', [], [], 'Draw a standard Threat card.'),
  belly('Skin Crawlers', [['Skin Crawlers', small]], [], '', 3),
  belly('Bone Eaters', [['Bone Eaters', pack]], [], '', 3),
  belly('Akaname', [['Akaname', swarm]], [], '', 2),
  belly('Harvester Drill Team', [['Harvester Drill Team', [1, 2, 3]]]),
  belly('Shadow Lurkers', [['Shadow Lurkers', small]]),
  belly('Mucus Gliders', [['Mucus Gliders', [1, 'D3', null]], ['Mucus Gliders', [null, null, 3], { elite: 1 }]]),
  belly('Flesh Mites', [['Flesh Mites', swarm]], [], '', 3),
  // From the Spider pack.
  belly('Bile Spiders and Egg Sacks', [['Bile Spiders', ['Peril+3', 'Peril+6', 'Peril+9']], ['Egg Sacks', [2, 'D3+1', 'D3+3']]]),
  // 1 Bile Giant is with the older scans in printedThreats.js.
  beast('1 Gastral Tyrant', [['Gastral Tyrant', 1]]),
  beast('1 Gastral Tyrant and 1 Threat Card', [['Gastral Tyrant', 1]], ['Threat 1']),
  beast('3 Skin Crawlers and 2 Threat Cards', [['Skin Crawlers', 3]], ['Threat 2']),
];
// The Odo Kuro pack adds one of its Epic card to the Mines and to Cynder too.
const ODO = [make('epic', 'Mines')('1 Odo Kuro', [['Odo Kuro', 1]]), make('epic', 'Caverns of Cynder')('1 Odo Kuro', [['Odo Kuro', 1]])];
export const fortressThreats = [...LOW, ...MEDIUM, ...HIGH, ...EPIC, ...ODO, ...FOREST, ...BELLY];

// Challenge Pack 3. Used only by its own Mission (see challengeDecks.js), never by the decks above.
const cp3 = (level) => (name, groups, rules = '') => ({ ...make(level)(name, groups, [], rules), id: `cp3_${name}_${level}`.toLowerCase().replace(/[^a-z0-9]+/g, '_') });
const COURT = 'Court Leader - A Fallen Sorcerer may not be targeted while there are any other Enemies within 2 spaces of him.', ERUPTION = 'Void Eruption - Tentacles move through other models and are +2 Initiative.';
const RANK = 'Rank and File - For Set Up, place in every space (not checkerboard). Riflemen Set Up first.', BREAKERS = 'Line Breakers - Spearmen gain +1 Combat for each Takobake Samurai adjacent to their target.';
const QUICK = { mod: { initiative: 2 } }, ENFORCERS = { cards: ["gang:The Shogun's Enforcers"] };
export const TAKOBAKE_THREATS = [
  cp3('low')("The Court's Decree", [['Takobake Riflemen', 'D3+1'], ['Takobake Samurai', 1], ['Fallen Sorcerers', 1]], COURT),
  cp3('low')('Heavy Enforcers', [["Shogun's Enforcers", 'Peril+3', ENFORCERS], ['Takobake Samurai', 1]]),
  cp3('low')('Void Summoning', [['Tentacles', 'Peril+2', QUICK], ['Fallen Sorcerers', 1]], ERUPTION),
  cp3('low')("Shogun's Army", [['Takobake Spearmen', 'Peril'], ['Takobake Riflemen', 'D3+1']], RANK),
  cp3('medium')('Takobake Assault', [['Takobake Spearmen', 6], ['Takobake Samurai', 'D3']], BREAKERS),
  cp3('medium')('Heavy Enforcers', [["Shogun's Enforcers", '2 Peril', ENFORCERS], ['Takobake Cannon', 1]]),
  cp3('medium')('Conjured Horde', [['Spectral Horde', 2], ['Komuso Summoners', 'D3']]),
  cp3('medium')("The Court's Decree", [['Takobake Riflemen', 'Peril'], ['Takobake Samurai', 2], ['Fallen Sorcerers', 1]], COURT),
  cp3('medium')('Void Summoning', [['Tentacles', '2 Peril', QUICK], ['Fallen Sorcerers', 'D3']], ERUPTION),
  cp3('medium')("Shogun's Army", [['Takobake Spearmen', 6], ['Takobake Riflemen', 'Peril']], RANK),
  cp3('high')('Takobake Assault', [['Takobake Spearmen', 6, { elite: 1 }], ['Takobake Samurai', 3]], BREAKERS),
  cp3('high')("The Court's Decree", [['Takobake Riflemen', 6], ['Takobake Samurai', 3], ['Fallen Sorcerers', 'D3']], COURT),
  cp3('high')('Void Summoning', [['Tentacles', 12, QUICK], ['Fallen Sorcerers', 3]], ERUPTION),
  cp3('high')("Shogun's Army", [['Takobake Spearmen', 6, { elite: 1 }], ['Takobake Riflemen', 6, { elite: 1 }]], RANK),
  cp3('high')('Conjured Horde', [['Spectral Horde', 3], ['Komuso Summoners', 3]]),
];
export const TAKOBAKE_EPIC = [{ ...cp3('epic')('Takobake Blade Master and 1 Threat Card', [['Takobake Blade Master', 1]]), extras: [extra('Threat 1')] }];
