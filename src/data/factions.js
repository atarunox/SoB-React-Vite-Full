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
// The Strike Team's Faction cards share the names, not the rules. Their ids start with "strike_".
const STRIKE_FACTIONS = {
  'Royal Foundry': { mods: { 'Max Corruption': -2 }, strikePerMutation: 1 },
  'Shintaro Core': { mods: { Armor: '5+' } },
  'Kharkarus Konfederacy': { mods: { 'Max Strike': -1 } },
  'Liberation Army': { keywords: ['Fanatic'], endSanity: { success: 1, failed: -2 } },
  'Republic of Tar-Kon': {},
  'The Union': {},
};
export const isStrikeFaction = (f) => /^strike_/.test(f?.id || '');
export const factionOf = (hero) => (isStrikeFaction(hero?.selectedFaction) ? STRIKE_FACTIONS : FACTIONS)[hero?.selectedFaction?.name] || null;
