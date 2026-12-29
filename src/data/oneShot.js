// The One Shot Card Set, 2024 Edition (scanned 28 December 2026). It is for one-off
// games, "not intended for campaign play". It is an optional mode, and none of
// these cards are in the normal Loot, Scavenge, Gear or Upgrade decks.
const loot = (id, name, kind, effect, rest = {}) => ({ id: 'one_shot_loot_' + id, name, effect, tags: ['Loot', kind], xp: 25, oneShot: true, ...rest });
export const ONE_SHOT_LOOT = [
  loot('this_is_handy', 'This is Handy!', 'Gear', 'Draw a Gear card.'),
  loot('helpful_supplies', 'Helpful Supplies', 'Tokens', 'Gain 1 Starting Side Bag Token.', { chooseToken: true }),
  loot('dark_stone_crystal', 'Dark Stone Crystal', 'Dark Stone', '2 Dark Stone.', { pays: { darkStone: 2 } }),
  loot('dark_stone_shard', 'Dark Stone Shard', 'Dark Stone', '1 Dark Stone.', { pays: { darkStone: 1 } }),
  loot('golden_statue', 'Golden Statue', 'Gold', '$50. You may Recover a Grit.', { pays: { gold: 50 }, grit: 1 }),
  loot('gold_nugget', 'Gold Nugget', 'Gold', '$100.', { pays: { gold: 100 } }),
  loot('gold_bar', 'Gold Bar', 'Gold', '$200.', { pays: { gold: 200 } }),
  loot('great_find', 'Great Find!', 'Artifact', 'Draw an Artifact card.'),
];

const who = (text) => ({ action: 'The Hero that Scavenged', text: 'Gain 10 XP.' + (text ? ' ' + text : '') });
const scavenge = (id, name, flavor, effect, rules) => ({ id: 'one_shot_scavenge_' + id, name, flavor, xp: 10, oneShot: true, effect: 'Gain 10 XP. ' + effect, rules });
const NOTHING = ['Nothing Here', 'This area appears to have nothing of value.', 'Nothing to find.', [who('')]];
export const ONE_SHOT_SCAVENGE = [
  scavenge('collapse', 'Collapse!', '', 'All Heroes on your Map Tile take D6 Hits.', [who(''), { action: 'All Heroes on that Map Tile', text: 'Take D6 Hits.' }]),
  scavenge('horrifying_discovery', 'Horrifying Discovery', 'What you find in the shadows chills you to the bone.', 'Take 3 Horror Hits that do 2 Sanity Damage each.', [who('Take 3 Horror Hits that do 2 Sanity Damage each.')]),
  scavenge('nothing_here_1', ...NOTHING), scavenge('nothing_here_2', ...NOTHING),
  scavenge('deadmans_gear', "Deadman's Gear", '', 'Draw a Gear card and take 2 Corruption Hits.', [who('Draw a Gear card. Take 2 Corruption Hits.')]),
  scavenge('gleam_of_light', 'Gleam of Light', '', 'Draw a Loot card.', [who('Draw a Loot card.')]),
  scavenge('dark_stone', 'Dark Stone', '', 'Gain 1 Dark Stone.', [who('Gain 1 Dark Stone.')]),
  scavenge('touched_by_darkness', 'Touched by Darkness', '', 'Draw a Darkness card. You may use 1 Grit to prevent this.', [who(''), { action: 'Use 1 Grit to prevent it', text: 'Lose 1 Grit.' }, { action: 'Not prevented', text: 'Draw a Darkness card.' }]),
];

// kind: 'item' and 'upgrade' go in the inventory. 'ability' lasts for the Adventure.
// limit: [group, how many the whole Party may have]. price: gold, darkStone or glory.
const card = (id, name, kind, tags, price, effects, rest = {}) => ({
  id: 'one_shot_' + id, name, oneShot: id, kind, price, effects, tags: ['One Shot', ...tags], value: 0, weight: 0, upgradeSlots: 0, darkStone: false, noDraw: true, limit: [id, 1],
  ...(kind === 'upgrade' ? { type: 'Upgrade', slot: 'Upgrade', isAttachment: true, attachTo: 'Any', slotsNeeded: 1 } : { slot: 'Misc' }), ...rest,
});
const WEAPONS = ['Gun', 'Bow', 'Hand Weapon'];
/** On the back of the lists: every Hero may buy these. Two of these are one card with two sides. */
export const ONE_SHOT_SHARED = [
  card('heros_resilience', "Hero's Resilience", 'ability', ['Bonus Ability'], { gold: 500 }, ['You are +3 Health.'], { gives: { Health: 3 }, limit: ["Hero's Abilities", 2] }),
  card('heros_resolve', "Hero's Resolve", 'ability', ['Bonus Ability'], { gold: 500 }, ['You are +3 Sanity.'], { gives: { Sanity: 3 }, limit: ["Hero's Abilities", 2] }),
  card('amulet_of_shonar', "Amulet of Sho'nar", 'item', ['Bonus Item', 'Amulet'], { gold: 800 }, ['Free Attack - Discard to do D8 Wounds, ignoring Defense, spread between any number of models on your Map Tile.'], { slot: 'Amulet', darkStone: true, uses: true, limit: ['Amulet', 1] }),
  card('amulet_of_annox', 'Amulet of Annox', 'item', ['Bonus Item', 'Amulet'], { darkStone: 6 }, ["Discard at the start of a Turn to allow a KO'd Hero to Recover (Heal 2D6 any mix) without rolling for Injury or Madness."], { slot: 'Amulet', darkStone: true, limit: ['Amulet', 1] }),
  card('dark_stone_inlay', 'Dark Stone Inlay', 'upgrade', ['Upgrade', 'Dark Stone'], { darkStone: 3 }, ['Attach to any Gun, Bow, or Hand Weapon.', 'Once per Attack with this Weapon, you may Re-roll a single To Hit roll.'], { attachTo: WEAPONS, darkStone: true, limit: ['Inlay / Grip', 3] }),
  card('dark_stone_grip', 'Dark Stone Grip', 'upgrade', ['Upgrade', 'Dark Stone'], { darkStone: 8 }, ['Attach to any Gun, Bow, or Hand Weapon.', 'The Item is now +1 Shot (Gun/Bow) or +1 Combat (Hand Weapon).'], { attachTo: WEAPONS, darkStone: true, slotsNeeded: 2, limit: ['Inlay / Grip', 3] }),
];
export const ONE_SHOT_LISTS = [
  { id: 'west', name: 'Old West', tokens: ['Bandages', 'Whiskey', 'Dynamite', 'Tonic'], cards: [
    card('trusty_lantern', 'Trusty Lantern', 'upgrade', ['Upgrade', 'Light Source'], { gold: 1200 }, ['Attach to the Light Source.', 'Whenever you successfully Hold Back the Darkness, choose 1 Hero to Recover a Grit.'], { attachTo: 'Light Source', slotsNeeded: 0 }),
    card('brimstone_mark', 'Brimstone Mark', 'upgrade', ['Upgrade', 'Mark'], { darkStone: 5 }, ['Attach to any Item.', 'Once per Fight, cancel all damage a Hero would take from a single Hit.'], { darkStone: true })] },
  { id: 'japan', name: 'Japan', tokens: ['Bandages', 'Sake', 'Bomb', 'Tonic'], cards: [
    card('yokai_tooth', 'Yokai Tooth', 'item', ['Bonus Item'], { darkStone: 3 }, ['Discard to add D6 Damage to one of your Hits.'], { uses: true }),
    card('yamabushi_blessing', 'Yamabushi Blessing', 'ability', ['Bonus Ability'], { gold: 1000 }, ['All Heroes are +2 Move and +1 Initiative.'], { gives: { Move: 2, Initiative: 1 }, all: true })] },
  { id: 'norse', name: 'Norse', tokens: ['Bandages', 'Ale', 'Throwing Axe', 'Tonic'], cards: [
    card('odins_ravens', "Odin's Ravens", 'ability', ['Bonus Ability'], { darkStone: 6 }, ['Discard at the end of a Turn to immediately take another Activation.'], { uses: true }),
    card('clan_rune', 'Clan Rune', 'upgrade', ['Upgrade', 'Rune'], { gold: 400 }, ['Attach to any Item.', 'Once per Turn, use 4 Rage to Recover a Grit.'], { darkStone: true })] },
  { id: 'spanish', name: 'Spanish', tokens: ['Bandages', 'Rum', 'Bomb', 'Tonic'], cards: [
    card('trained_strike', 'Trained Strike', 'ability', ['Bonus Ability'], { gold: 1000 }, ['Whenever an Enemy rolls a 1 To Hit against you, it takes 2 Wounds, ignoring Defense and Armor.']),
    card('feather_plume', 'Feather Plume', 'upgrade', ['Upgrade', 'Plume'], { darkStone: 3 }, ['Attach to any Item.', 'Once per Turn, add +1 to one of your Armor/Cover rolls or Re-roll a single Willpower save.'])] },
  { id: 'pulp', name: 'Pulp', tokens: ['Bandages', 'Whiskey', 'Dynamite', 'Tonic'], cards: [
    card('its_all_in_the_reflexes', "It's All In the Reflexes", 'ability', ['Bonus Ability'], { glory: 3 }, ['Once per Turn, when you use Grit to Re-roll dice, add +1 to all of the dice Re-rolled.']),
    card('golden_idol', 'Golden Idol', 'item', ['Bonus Item'], { gold: 600 }, ['Once per Turn, use 1 Glory to force any single die to be Re-rolled.'])] },
];
export const TOKEN_PRICE = { gold: 200, darkStone: 2 };
export const ONE_SHOT_CARDS = [...ONE_SHOT_SHARED, ...ONE_SHOT_LISTS.flatMap((l) => l.cards)];
const LABEL = { gold: (n) => '$' + n.toLocaleString('en-US'), darkStone: (n) => n + ' Dark Stone', glory: (n) => n + ' Glory' };
export const priceText = (price) => Object.entries(price).map(([k, n]) => LABEL[k](n)).join(' or ');
