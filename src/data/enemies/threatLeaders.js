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
  stats.health = health + (l.double ? Number(stats.baseHealth ?? health) : 0) + (l.health || 0) + (l.perHero || 0) * Math.max(1, heroes);
  // A Combat of "*" depends on the target, so the sheet's own rule stays.
  if (Number.isFinite(combat)) {
    stats.combat = combat * (l.double === 'both' ? 2 : 1) + (l.combat || 0);
    if (stats.melee?.combat != null) stats.melee = { ...stats.melee, combat: stats.combat };
  }
  stats.defense = Number(stats.defense) + (l.defense || 0);
  stats.initiative = Number(stats.initiative) + (l.initiative || 0);
  if (l.killXp) [stats.xp, stats.xpEach] = l.killXp;
  if (l.xpMore) stats.xp = Number(stats.xp) + l.xpMore;
  if (l.ranged) stats.ranged = { ...stats.ranged, ...l.ranged };
  stats.abilities = [...(stats.abilities || []).filter((a) => !l.loses || !String(a).startsWith(l.loses)), ...l.abilities, ...(l.xp ? [`XP – ${l.xp} on the leader's card. Check it when you award XP.`] : [])];
  return stats;
}
