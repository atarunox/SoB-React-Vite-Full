// Small Enemy decks read off Bryan's scans of 30 December 2026. Same format as spellDecks.js.
// The Tank and the Thunderforged Titan have no Record Sheet in the app yet. Their decks open by themselves when a sheet names them.
const p = (plain) => ({ plain }), act = (action, text) => ({ action, text });

export const LIBRARIAN_CODEX = [
  { id: 'codex_recordkeeper', name: 'Recordkeeper', rules: [p('Memory Key: Librarian Melee To Hit rolls of 6+ also ignore Defense, on top of the bonus for Adaptive Strategy.'), p('Sweeping Strike: it makes its full Combat Attack against the target and every other Hero adjacent to the target.')] },
  { id: 'codex_moderator', name: 'Moderator', rules: [p('Forum Laser: at the start of its Activation each turn, the Librarian makes a free Ranged Attack at every Hero within Line of Sight. Range 12, Shots 1, Damage Peril Die. It uses the D8 To Hit. To Hit rolls of 8+ also ignore Defense, on top of the bonus for Adaptive Strategy.')] },
  { id: 'codex_adjutant', name: 'Adjutant', rules: [p('Recording: whenever a Hold Back the Darkness roll is failed, add an Archive marker to the Depth Track.'), p('Codex Holo Pad: at the start of each turn, roll a D6. It lasts until the end of the turn.'),
    p('1-2 Drone Storm: all Heroes are -1 Combat and -1 Shot (minimum 1).'), p('3-5 Shifting Floor: all Heroes are -3 Move (minimum 1).'), p('6 Summon: add a Low Threat to the Fight from Ambush.')] },
];
export const TITANIC_DEVASTATION = [
  { id: 'titan_thunder_quake', name: 'Thunder Quake', rules: ['Each Hero: Strength 6+. If failed, take D6 Hits that do 2 Damage each.', p('Each Hero who failed is also Bounced D3 times, like a Bomb.')] },
  { id: 'titan_lightning_strike', name: 'Lightning Strike', rules: [act('Each Hero', 'Take D3 Hits that do Damage equal to your Hero Level, ignoring Armor.'), p('Each Hero takes 1 extra Hit for every other Hero within 2 spaces of them.')] },
  { id: 'titan_soul_crush', name: 'Soul Crush', rules: ['Each Hero: Spirit 6+.', p('If failed, discard D6 Ability Tokens or Grit, in any mix. The Titan Heals that many Wounds in all.')] },
  { id: 'titan_hammer_smash', name: 'Hammer Smash', rules: ['Random Hero: Agility 6+. If failed, take D6 Hits that do Damage equal to your Hero Level.', p('Only a Hero within 6 spaces can be chosen.')] },
  { id: 'titan_underworld_vengeance', name: 'Underworld Vengeance', rules: ['Each Hero: Take D8 Horror Hits.', p('For each Sanity Damage taken from these Hits, also take 1 Corruption Hit.')] },
  { id: 'titan_god_slayer', name: 'God Slayer', rules: [p('Targets the highest Level Hero within 6 spaces (the highest XP total if tied). Roll 1 Melee To Hit.'), p('The Hit does Damage equal to the Wounds now on the Titan. With fewer than 10 Wounds on it, it does 2D6 x 10 Damage instead.')] },
];
const tank = (id, name, kind, rules, brutal) => ({ id: 'tank_' + id, name, text: 'Tank Weapons of War: ' + kind, rules: rules.map(p), ...(brutal && { mastery: brutal }) });
export const TANK_MAIN = [
  tank('apocalypse', 'Apocalypse Cannon', 'Main Gun', ['Range 100 (minimum 3). Cooldown. Roll once To Hit. If missed, it Bounces like a Bomb, D6 spaces in a single direction.', 'All models in the blast take Wounds, ignoring Defense. Final target space: 2 Peril Dice. Adjacent: 2D6. 2 spaces away: D6.']),
  tank('kraken', 'M5 Kraken Field Mortar', 'Main Gun', ['Range 6 Map Tiles. Cooldown. Fires at the Map Tile in the Front Arc with the most Heroes on it and not the Tank. It does not need Line of Sight.', 'No To Hit roll. All models on that Map Tile take Hits equal to 2D6 minus their Initiative, for D6 Damage.', 'If ready to fire with no targets, move the Darkness 1 space forward.']),
  tank('laser', 'Dark Stone Laser Annihilator', 'Main Gun', ['Cooldown. Fires in a straight line, 2 spaces wide, out from the Tank in the Front Arc, up to its Line of Sight.', 'Every Hero in a space targeted must pass an Agility 5+ test or take D3 Hits for 2D6 Damage.'], 'Agility 6+ instead.'),
];
export const TANK_SPONSONS = [
  tank('banshee', 'XT Banshee Shockwave Blasters', 'Sponsons', ['Range 10, Damage 2. Roll once To Hit. If missed, it Bounces D3+1 times like a Bomb.', 'All Heroes in the same and adjacent spaces to where it lands are Hit D8 times. Any Hero wounded also gains a Stunned marker.'], 'Damage 4.'),
  tank('dragon', 'K3 Dragon Firethrowers', 'Sponsons', ['Range 4 (Template), Fire. No To Hit roll: all Heroes touched by the Flame Template are Hit for Peril Die Damage, ignoring Defense, Armor and Cover.', 'The Hero may make an Agility 4+ test. Each 4+ prevents 1 Wound from the Hit.'], 'Damage 2D6.'),
];
export const TANK_SUPPORT = [
  tank('tornado', 'Tornado Gatling Guns', 'Support', ['Range 10, Shots 3D6, Damage 1. Fires at every Hero within the Tank’s Side Arc.', 'Roll the number of Shots once per Attack for each Arc, and use it for each Hero targeted. Heroes are +1 to any Armor rolls for these Hits.'], 'Shots 3 Peril Dice and Damage 2.'),
  tank('maximus', 'Maximus Machine Guns', 'Support', ['Range 16, Shots 4, Damage 2. Fires at every Hero within the Tank’s Side Arc.', 'Only Hits on rolls of 5+. To Hit rolls of 6+ do 3 Hits each.'], 'Shots 6 and Damage 3.'),
];
const nation = (id, name, ...rules) => ({ id: 'tank_faction_' + id, name, rules: rules.map(p) });
export const TANK_FACTIONS = [
  nation('union', 'The Union', 'Repairs: Heals D6-3 Wounds at the start of each turn.'),
  nation('monarchy', 'Trederran Monarchy', 'Stalwart Crew: immune to the effects of the Crew Shaken Weak Point.', 'Grinding Treads: Heroes are -1 on their Defense rolls for Overrun Hits.', '+5 XP.'),
  nation('foundry', 'Royal Foundry', 'Dark Stone Radiation (1): any Hero starting their Activation adjacent to the Tank takes 1 Corruption Hit.', 'Extra Gun Mountings: Support Weapons now fire in all Arcs of the Tank, targeting each Hero once in all.'),
  nation('liberation', 'Liberation Army', 'Corroded Metal: -5 Health.', 'Toxic Plume: at the start of each turn, every Hero on the same Map Tile takes D3 Hits that do 1 Damage each, ignoring Armor and Cover.'),
  nation('republic', 'Republic of Tar-Kon', 'Sounds of War: Horror Hits caused by the Tank now do 2 Sanity Damage each.'),
  nation('core', 'Shintaro Core', 'Angled Armor Plating: once per Attack, the Tank Re-rolls its first failed Armor roll.'),
  nation('konfederacy', 'Kharkarus Konfederacy', 'Endurance (4): it does not take more than 4 Wounds from any single Hit.'),
];
const TANK = /scout tank|tank weapons? of war/i;
export const PACK_DECKS = [
  { id: 'codex', name: 'Librarian Codex', draw: 'Draw a Codex card', cards: LIBRARIAN_CODEX, uses: /codex card/i },
  { id: 'titan', name: 'Titanic Devastation', draw: 'Draw a Titanic Devastation', cards: TITANIC_DEVASTATION, uses: /titanic devastation/i },
  { id: 'tankMain', name: 'Tank: Main Gun', draw: 'Draw the Main Gun', cards: TANK_MAIN, uses: TANK, brutal: true, word: 'Brutal' },
  { id: 'tankSponsons', name: 'Tank: Sponsons', draw: 'Draw the Sponsons', cards: TANK_SPONSONS, uses: TANK, brutal: true, word: 'Brutal' },
  { id: 'tankSupport', name: 'Tank: Support', draw: 'Draw the Support Weapon', cards: TANK_SUPPORT, uses: TANK, brutal: true, word: 'Brutal' },
  { id: 'tankFaction', name: 'Tank: Trederran Faction', draw: 'Draw a Trederran Faction', cards: TANK_FACTIONS, uses: TANK },
];
