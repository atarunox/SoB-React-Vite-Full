// Leaders that Threat cards name but that have no enemy sheet of their own. Their
// reference cards change a normal sheet. Typed from Bryan's cards in May 2026
// (cefe18c) and lost in a later cleanup.
//   double: 'health' | 'both' (Health and Combat)   xp: as written on the card
const tough = 'Tough – Immune to Critical Hits.';
export const THREAT_LEADERS = {
  'Feral Kin Pack Master': { sheet: 'Werewolf Feral Kin', double: 'health', defense: 2,
    abilities: [tough, 'Savage Creature – Moves through other models and changes targets each turn. Also, after moving, Attacks all adjacent Heroes.'] },
  'Lost Army Generalisimo': { sheet: 'The Lost Army', double: 'both', killXp: [15, 5],
    abilities: [tough, 'Leadership – While the Generalisimo is on the board, all Lost Army models are +1 Damage on all of their Attacks.'] },
  'Lost Army Banner Bearer': { sheet: 'The Lost Army', double: 'health', killXp: [15, 5],
    abilities: [tough, 'Banner of the Legion – All Lost Army models are +1 Combat, and are Armor 4+ while in Formation (or 3+ instead, if already Armor 4+).'] },
  'Black Fang War Shaman': { sheet: 'Black Fang Tribe', double: 'both', xp: '10+5',
    abilities: [tough, 'War Shaman – Adds an extra Dark Stone to the Pool at the start of the Fight. At the start of his Activation each turn, casts a Random War Chant.'] },
  // Crimson Hand Mission Pack, page 4.
  'Crimson Hand Inquisitor': { sheet: 'Order of the Crimson Hand', xp: '10+5',
    abilities: [tough, 'Inquisitor – Gains double the bonus Health from the Sacred Artifact, and +1 Combat for every $100 of its value.'] },
  Inquisitor: { sheet: 'Order of the Crimson Hand', xp: '10+5',
    abilities: [tough, 'Inquisitor – Gains double the bonus Health from the Sacred Artifact, and +1 Combat for every $100 of its value.'] },
  // Scanned 27 December 2026.
  'Hellfire Witch': { sheet: 'Hellfire Succubi', double: 'both', killXp: [10, 5],
    abilities: [tough, 'Hellfire Witch – Male Heroes on the same Map Tile may not use Grit.', 'Shadow Magik – At the start of her Activation each turn, casts a Random Spell from the Shadow Magik deck.'] },
  'Grand Shaman': { sheet: 'Serpentmen Shaman', health: 12,
    abilities: ['Grand Shaman – All of its Serpent Magik Spells are cast with Mastery.'] },
  // The Cynder Threats scanned 1 January 2027.
  'Souls of the Damned': { sheet: 'Hungry Dead', setHealth: 2, setDamage: 'D6', killXp: [25],
    abilities: ['Endurance (1) – Ethereal. Cannot take more than 1 Wound from any single Hit, and moves through other models.'] },
  LavaBats: { sheet: 'HellBats', setHealth: 3, killXp: [20],
    abilities: ['Sideswipe – Any Hero that takes 1 or more Wounds from a LavaBat Attack is moved to an adjacent Lava Space (Hero\'s choice).'] },
  // Valley of the Serpent Kings, scanned 30 December 2026.
  'Temple Master': { sheet: 'Temple Guard', combat: 2, perHero: 5, initiative: 1, abilities: [tough, 'Sweeping Strike – Rolls his full Combat against every adjacent Hero.'] },
  'High Priest': { sheet: 'Dark Acolytes', combat: 2, perHero: 3, abilities: ["Amulet of Ton'rell – Always casts an Arcane Magik Spell each turn, without needing to roll. All of its Arcane Magik Spells are cast twice when drawn.", "Endurance (3) – Can't take more than 3 Wounds per Hit."] },
  'Children of the Swamp': { sheet: 'Children of the Mountain', loses: ['Curse of the Mountain'], xpUp: 5, abilities: ['Curse of Time – At the start of each Turn, every Hero adjacent to one or more Children of the Swamp takes 1 Hit that does damage equal to the current position of the Darkness on the Depth Track.'] },
  'Centurion Hunters': { sheet: 'Centurions', move: 2, loses: ['Relentless Advance'], abilities: ['Hunter Protocol – Has no Relentless Advance ability, and is +2 Move.'] },
  'Hungry Troll': { sheet: 'Trolls', loses: ['Regeneration'], abilities: ['Regeneration (2) – Heals 2 Wounds at the start of each turn.'] },
  'Lesser Fire Giant': { sheet: 'Fire Giant', setHealth: 12, perHero: 1, abilities: [] },
  'Lesser Frost Giant': { sheet: 'Frost Giant', setHealth: 10, perHero: 2, abilities: [] },
  'Swamp Tentacles': { sheet: 'Tentacles', initiative: 1, abilities: ['Rippling Water – Moves through other models.', 'Beast Beneath the Surface – +1 Combat for each other Swamp Tentacle targeting the same Hero.'] },
  'Lost Explorers': { sheet: 'Drowned Dead', loses: ['Endless Horde'], abilities: ['Deathly Ambition – Each Lost Explorer starts with 1 Ambition. Whenever it would be killed, remove an Ambition from it and it fully Heals instead. +1 Combat for each Ambition it has. Any time the Hold Back the Darkness roll is failed, add 1 Ambition to each Lost Explorer (Max Ambition 2 each).'] },
  'Wild Croxin Beast': { sheet: 'Croxin Beast', combat: 2, half: true, meleeHit: '5+', abilities: ['Uncontrollable Rage – +2 Combat, only Melee To Hit 5+, and half its normal Health (rounding up). Its Spiked Tail ability also has +1 Combat.'] },
  // The 2025 Mission Packs, scanned 31 December 2026.
  'Cobarri Huntmaster': { sheet: 'Cobarri Headhunters', health: 8, brutalHealth: 16, combat: 3, killXp: [10, 5], loses: ['Shield Block'],
    abilities: [tough, "Shield Block – This Enemy prevents the first 3 Wounds it would take during each Hero's Activation.", 'Sweeping Strike – When making a Melee Attack, targets all adjacent Heroes with its full Combat.'] },
  'Defender Primus': { sheet: 'Prometheon Defenders', health: 12, brutalHealth: 24, combat: 2, shots: 1,
    abilities: [tough, 'Sweeping Strike – When making a Melee Attack, uses its full Combat on all adjacent Heroes.'] },
  'Monarchy Guard Captain': { sheet: 'Monarchy Iron Swords', health: 10, brutalHealth: 20, combat: 3, killXp: [15, 5],
    abilities: [tough, 'Sweeping Strike – When making a Melee Attack, uses his full Combat on all adjacent Heroes.'] },
  // A Cynder Threat card: Temple Dogs with the changes printed on it.
  'Soul Hunters': { sheet: 'Temple Dogs', xpUp: 5, loses: ['Fear'], abilities: ['Terror (2) – A Hero starting their Activation on the same Map Tile takes 2 Horror Hits.', 'Hunger for Souls – Targets the Hero with the lowest current Sanity first.'] },
  // The Library, scanned 30 December 2026.
  'Nomadic Yeti': { sheet: 'Hell Bear', initiative: 1, combat: 2, meleeHit: '4+', abilities: [] },
  'Frost Tentacles': { sheet: 'Tentacles', initiative: 1, combat: 1, health: -1, keywords: ['Frozen'], abilities: ['Death Spasm – When killed, a Frost Tentacle immediately makes a free Combat Attack against every adjacent Hero, outside of the normal turn sequence.'] },
  // Forbidden Fortress, scanned 29 December 2026.
  'Master of the Court': { sheet: 'Fallen Sorcerers', health: 8, setDefense: 4, xpUp: 5, shots: 1,
    abilities: ['Master of the Court – All of his Void Magik Spells are cast starting at Spell Level 3.'] },
  'Spirit Warden': { sheet: 'Komuso Summoners', health: 12, xpUp: 5,
    abilities: ['Spirit Warden – In addition to rolling for Spirit Conjuring normally, draws an extra Conjured Spirit card at the end of his Move. This extra Spirit is always Enhanced.', 'Warden Armor – All Summoner Enemies gain Armor 6+.'] },
  'Blood Mistress': { sheet: 'Nure-Onna Vampires', double: 'health', toHit: '3+',
    abilities: [tough, 'Feeding – Heals 1 Wound from herself for each additional Damage done to a Hero from her Drain Hits.'] },
  'Minor Wraith': { sheet: 'Shadow Wraith', loses: ['Relics of Death'], abilities: [] },
  'Harionago Apparition': { sheet: 'Harionago', abilities: [] },
  'Elemental Dragon': { sheet: 'Sho-Riu, the Dragon King', dropKeywords: ['Legendary'], loses: ['Master of Dragons', 'Taunt', 'Ancient Claws', "Dragon's Destiny", 'Tough'], abilities: [] },
  'Stone Lions': { sheet: 'Temple Dogs', keywords: ['Construct'], abilities: ['Stone Skin – Immune to Burning Markers, and any Damage from an Attack using a Fire Item, Spell, or Ability.'] },
  'Shadow Wolves': { sheet: 'Fenris Wolves', xpUp: 5, abilities: ['Wreathed in Shadow – Unless adjacent, Heroes may only assign Hits to this Enemy that are Critical Hits.', 'Savage Bite – Shadow Wolf To Hit rolls of 6+ do +1 Damage for each level of Initiative they are higher than the Target.'] },
  'Parasitic Tentacles': { sheet: 'Acidic Tentacles', xpUp: 5, abilities: ['Infection – For each Smash Hit done to a Hero (Melee To Hit roll of 6+), that Hero also takes 1 Corruption Hit.'] },
  'Devoured Dead': { sheet: 'Dishonored Dead', abilities: ['Black Hunger – Gains +1 Combat for every 2 Dark Stone (including Icons on Items) that their target currently has.', 'Corroded Armor – Reduced to only Armor 6+.'] },
  LungBats: { sheet: 'HellBats', xpUp: 5, abilities: ['Hell Swarm – LungBats gain +1 Combat for each other Enemy model adjacent to their target.'] },
  'Burst Blobs': { sheet: 'Acid Blobs', loses: ['Endurance'], abilities: ['Death Burst – When killed, explodes in a burst of acid! Every Hero within 2 spaces must pass an Agility 6+ test or gain a Bleeding marker.'] },
  'Mucus Gliders': { sheet: 'Swamp Stingers', xpUp: 5, abilities: ['Acid Stingers – The Poison Stinger ability now causes Bleeding markers instead of Potent Poison.', 'Alien Virus – While adjacent to a Mucus Glider, a Hero may not remove Status Effect markers in any way.'] },
  'Void Magus': { sheet: 'Void Sorcerers', initiative: 2, combat: 1, health: 10,
    abilities: ['Void Magus – All Void Magik Spells are cast starting at Spell Level 3.'] },
};

// Wasteland Warmaster cards. Each is a Wasteland Warlord with these changes, and leads one Warband.
//   perHero: extra Health for each Hero.  xpMore: added to the Warlord's XP.  loses: a sheet ability he does not have.
export const WARMASTERS = {
  "Ree'Jek of Marn": { leads: 'Night Runners', xpMore: 5, initiative: 2, combat: 2, loses: 'Tribal Shield',
    abilities: ['Deadly Speed – May move through other models.', 'Twin Blades – Immune to Critical Hits.', "Slash – Any time an adjacent Hero rolls a 1 on a To Hit roll, they immediately take 1 Combat Hit from Ree'Jek."] },
  "Ko'Kon'Tar the Red Destroyer": { leads: 'Death Claw Raiders', perHero: 5, combat: 2, xpMore: 10,
    abilities: ['Unstoppable – Place 3 Grit here at the start of the Fight. When he would take 5 or more Wounds from a single Hit, or a Hit would kill him, remove 1 to cancel all Damage from that Hit.'] },
  "Hy'ra'Jin the Bone King": { leads: 'Flesh Eaters', perHero: 2, xpMore: 5,
    abilities: ['Terror (2) – Heroes on the same Map Tile at the start of their Activation take 2 Horror Hits.', 'Fearmonger – +1 Combat for every Hero in the Posse that currently has 3 or more Sanity Damage.'] },
  "Tar'Rio Gant the Kraken's Chosen": { leads: 'The Kraken-Born', combat: 1, xpMore: 5,
    abilities: ['Chiton Armor – Armor 5+. If he would gain other Armor, this is 4+ instead.'] },
  'Celarrius Drakoth Betrayer of the Empire': { leads: 'The Sons of Drakoth', perHero: 3, xpMore: 10, loses: 'Tribal Shield', ranged: { range: 8, shots: 3, damage: 'D6' },
    abilities: [tough, 'Snap Fire', 'Vento Blaster – Ranged Attack: Range 8, Shots 3, Damage D6', 'Inspiring Leadership – All other Alien Enemies gain +3 Health.'] },
};
for (const [name, l] of Object.entries(WARMASTERS)) THREAT_LEADERS[name] = { sheet: 'Wasteland Warlord', ...l };
/** The Warmaster for a Mission that draws one at the start: the same on every phone. */
export function missionWarmaster(mission) {
  const names = Object.keys(WARMASTERS);
  return names[[...String(mission?.id || '')].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % names.length];
}

export function applyLeader(stats, name, heroes = 1) {
  const l = THREAT_LEADERS[name];
  if (!l) return stats;
  const health = Number(stats.health), combat = Number(stats.combat);
  stats.name = name;
  stats.health = health + (l.double ? Number(stats.baseHealth ?? health) : 0) + (stats.brutal && l.brutalHealth || l.health || 0) + (l.perHero || 0) * Math.max(1, heroes);
  if (l.setHealth) stats.health = l.setHealth + (l.perHero || 0) * Math.max(1, heroes);
  if (l.setDamage) { stats.damage = l.setDamage; if (stats.melee) stats.melee = { ...stats.melee, damage: l.setDamage }; }
  if (l.move) stats.move = Number(stats.move) + l.move;
  if (l.half) stats.health = Math.ceil(health / 2);
  if (l.meleeHit && stats.melee) stats.melee = { ...stats.melee, toHit: l.meleeHit };
  // A Combat of "*" depends on the target, so the sheet's own rule stays.
  if (Number.isFinite(combat)) {
    stats.combat = combat * (l.double === 'both' ? 2 : 1) + (l.combat || 0);
    if (stats.melee?.combat != null) stats.melee = { ...stats.melee, combat: stats.combat };
  }
  stats.defense = l.setDefense ?? Number(stats.defense) + (l.defense || 0);
  if (l.initiative) stats.initiative = Number(stats.initiative) + l.initiative;
  if (l.killXp) [stats.xp, stats.xpEach] = l.killXp;
  if (l.xpMore) stats.xp = Number(stats.xp) + l.xpMore;
  if (l.xpUp) stats.xp = typeof stats.xp === 'number' ? stats.xp + l.xpUp : String(stats.xp ?? '').replace(/^\d+/, (n) => Number(n) + l.xpUp);
  if (l.shots && stats.ranged) stats.ranged = { ...stats.ranged, shots: Number(stats.ranged.shots) + l.shots };
  if (l.toHit) for (const mode of ['melee', 'ranged']) if (stats[mode]) stats[mode] = { ...stats[mode], toHit: l.toHit };
  if (l.keywords || l.dropKeywords) stats.keywords = [...new Set([...(stats.keywords || []).filter((k) => !l.dropKeywords?.includes(k)), ...(l.keywords || [])])];
  if (l.ranged) stats.ranged = { ...stats.ranged, ...l.ranged };
  stats.abilities = [...(stats.abilities || []).filter((a) => ![].concat(l.loses || []).some((n) => String(a).startsWith(n))), ...l.abilities, ...(l.xp ? [`XP – ${l.xp} on the leader's card. Check it when you award XP.`] : [])];
  return stats;
}
