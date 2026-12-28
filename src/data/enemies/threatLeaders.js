// Leaders that Threat cards name but that have no enemy sheet of their own. Their
// reference cards change a normal sheet. Typed from Bryan's cards in May 2026
// (cefe18c) and lost in a later cleanup.
//   double: 'health' | 'both' (Health and Combat)   xp: as written on the card
const tough = 'Tough – Immune to Critical Hits.';
export const THREAT_LEADERS = {
  'Feral Kin Pack Master': { sheet: 'Werewolf Feral Kin', double: 'health', defense: 2,
    abilities: [tough, 'Savage Creature – Moves through other models and changes targets each turn. Also, after moving, Attacks all adjacent Heroes.'] },
  'Lost Army Generalisimo': { sheet: 'The Lost Army', double: 'both', xp: '15+5',
    abilities: [tough, 'Leadership – While the Generalisimo is on the board, all Lost Army models are +1 Damage on all of their Attacks.'] },
  'Lost Army Banner Bearer': { sheet: 'The Lost Army', double: 'health', xp: '15+5',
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

export function applyLeader(stats, name) {
  const l = THREAT_LEADERS[name];
  if (!l) return stats;
  const health = Number(stats.health), combat = Number(stats.combat);
  stats.name = name;
  stats.health = health + (l.double ? Number(stats.baseHealth ?? health) : 0) + (l.health || 0);
  // A Combat of "*" depends on the target, so the sheet's own rule stays.
  if (Number.isFinite(combat)) {
    stats.combat = combat * (l.double === 'both' ? 2 : 1) + (l.combat || 0);
    if (stats.melee?.combat != null) stats.melee = { ...stats.melee, combat: stats.combat };
  }
  stats.defense = Number(stats.defense) + (l.defense || 0);
  stats.initiative = Number(stats.initiative) + (l.initiative || 0);
  if (l.killXp) [stats.xp, stats.xpEach] = l.killXp;
  stats.abilities = [...(stats.abilities || []), ...l.abilities, ...(l.xp ? [`XP – ${l.xp} on the leader's card. Check it when you award XP.`] : [])];
  return stats;
}
