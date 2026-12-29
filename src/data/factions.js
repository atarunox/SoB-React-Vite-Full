// What the six Trederran Veteran Faction cards change (scanned 28 December 2026).
// Attacks are in attackEffects.js. The card text is in heroClassCards.js.
const FACTIONS = {
  'Royal Foundry': { mods: { 'Max Corruption': -3 }, healthPerMutation: 2 },
  'Shintaro Core': { mods: { Armor: '5+', Initiative: -1 } },
  'Kharkarus Konfederacy': { levelXp: 100, revive: true },
  'Liberation Army': { keywords: ['Fanatic'], endHealth: { success: 1, failed: -2 } },
  'Republic of Tar-Kon': { noLootXp: true },
  'The Union': { keepsToken: 5 },
};
export const factionOf = (hero) => FACTIONS[hero?.selectedFaction?.name] || null;
