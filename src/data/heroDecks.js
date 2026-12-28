// The Gambler's, Preacher's and other Heroes' own card decks. Texts and pictures are from the
// printed cards. A deck with no cards has not been scanned: players add theirs by name.
const card = (name, cost, text, extra = {}) => ({ id: name.toLowerCase().replace(/[^a-z]+/g, '-').replace('-s-', 's-'), name, cost, text, ...extra });
const withArt = (deck) => ({ ...deck, cards: deck.cards.map((c) => ({ ...c, image: `/assets/images/heroCards/${c.id}.jpg` })) });
const x = (xp, more) => ({ xp, ...more }), cast = (target, xp, danger) => ({ cast: target, xp, ...(danger ? { danger: true } : {}) });

export const HERO_DECKS = {
  tricks: withArt({ name: 'Gambling Tricks', one: 'Gambling Trick', cards: [
    card("Fortune's Favor", 1, 'Starting Trick. Spend 1 Fortune to reroll a just-rolled die, even if rerolled before. May also force any single die on a Chart roll to be Re-rolled, except a Hero’s level-up chart or another Hero’s Chart roll against their wishes.', { starting: true }),
    card('Ace in the Hole', 1, 'If empty spend 1 Fortune to store a rolled 6 and reroll that die. If occupied spend 1 Fortune and pass Luck 5+ to replace a just-rolled die with the stored 6, removing it.', x(10)),
    card('Tip the Scales', 1, 'Spend 1 Fortune on one just-rolled die. Each Luck 5+ adds or subtracts 1, within the die’s natural range. Cannot target dice excluded from Grit.', x(10)),
    card('Double Down', 1, 'Once per Fight spend 1 Fortune before rolling Damage for a Hit. Double the roll before modifiers. If this would not kill the target, deal no Damage.', { scope: 'fight' }),
    card('Counting Cards', 1, 'After a draw from any deck spend 1 Fortune and pass Cunning 6+ to store that card face down and draw a replacement. Return the previously stored card D3 cards down in its original deck.', x(15)),
    card('Stack the Deck', 1, 'Spend 1 Fortune on a deck with a discard pile. Pass Cunning 6+ to inspect the top three, discard one and return the others in either order.', x(10)),
    card('Bluff', 1, 'Before an Enemy rolls its Attack against you, spend 1 Fortune. Luck 6+ cancels it. Failure gives each Hit against you +1 Damage.', x(20)),
    card('Cheat', 2, 'Spend 2 Fortune and take 1 Corruption Hit. Select any number of just-rolled dice eligible for Grit. Each Cunning 6+ lets you set one selected die to any face as if rolled.', x(25, { corruption: true })),
  ] }),
  blessing: withArt({ name: 'Blessings', one: 'Blessing Sermon', cards: [
    card('Faith Healing', 1, 'Starting Sermon. Heal 1 Wound per Faith spent from yourself or an adjacent Hero. At level 5 heal 2 per Faith.', { starting: true, any: true, ...cast(5, 10) }),
    card('Holy Speed', 2, 'Range 8. Give one Hero +3 Initiative this turn. +4 at level 4, +5 at level 8.', cast(7, 15)),
    card('Shield of Light', 1, 'Give any Hero Armor 5+ and Spirit Armor 5+ this turn. Both 4+ at level 5. Limit 1 Shield per Hero.', cast(9, 20)),
    card('Intervention', 2, 'Cancel Darkness or spend an extra Faith to cancel Growing Dread instead.', { any: true, ...cast(10, 50, true) }),
    card('Cure', 1, 'Range 6. One Hero may remove Poison and heal 2 Sanity. Heal 3, 4 or 5 Sanity at levels 3, 5 or 9 respectively.', cast(9, 20)),
    card('Revitalize', 2, 'Range 8. Heal Wounds split among Heroes in range including yourself. Count each number reached starting at 6, so 10 heals 5.', cast(6, 10, true)),
  ] }),
  judgement: withArt({ name: 'Judgements', one: 'Judgement Sermon', cards: [
    card('Cleansing Fire', 2, 'Range 8. Only if you did not move. Place up to level +1 Hellfire markers in one continuous adjacent chain, one per space. Each deals 1 Hit for 2D6 Damage to anything there.', cast(10, 30, true)),
    card('Righteous Fury', 1, 'One Hero including yourself adds 1 Damage to all Hits this turn. +2 at level 4, +3 at level 9.', cast(8, 25, true)),
    card('Smite', 2, 'Range 12. One model takes D6 Wounds without Defense. D8 at level 3, D8+1 at level 5, D8+2 at level 9.', cast(9, 10, true)),
    card('Shockwave', 2, 'Only if you did not move. Each Enemy within 2 spaces takes 1 Hit. Level 2 gives 2 Hits. At level 4 affect the entire tile. At levels 6 and 8 add 1 and 2 Damage respectively.', cast(9, 25, true)),
    card('Weaken', 1, 'Range 6. One Enemy gets -2 Defense until turn end, only -1 if immune to Critical Hits. Choose 2 at level 3, -3 Defense at level 6, choose 3 at level 9.', cast(7, 20)),
  ] }),
  battle: { name: 'Battle Spells', one: 'Battle Spell', cards: [] },
  protection: { name: 'Protection Spells', one: 'Protection Spell', cards: [] },
  shapeshifting: { name: 'Shapeshifting Spells', one: 'Shapeshifting Spell', cards: [] },
  fire: { name: 'Fire Magik', one: 'Fire Spell', cards: [] },
  wind: { name: 'Wind Magik', one: 'Wind Spell', cards: [] },
  water: { name: 'Water Magik', one: 'Water Spell', cards: [] },
  earth: { name: 'Earth Magik', one: 'Earth Spell', cards: [] },
  warrior: { name: 'Warrior Battle Tactics', one: 'Warrior Battle Tactic', cards: [] },
  wanderer: { name: 'Wanderer Battle Tactics', one: 'Wanderer Battle Tactic', cards: [] },
};
const SPIRIT = ['battle', 'protection', 'shapeshifting'], ELEMENTS = ['fire', 'wind', 'water', 'earth'], TACTICS = ['warrior', 'wanderer'], SERMONS = ['blessing', 'judgement'];
const start = (from, draw = 2, keep = 1) => ({ from, draw, keep });

/** What each class starts with. `fixed` cards are always theirs: [deck, name]. */
export const DECK_CLASSES = {
  gambler: { title: 'Gambling Tricks', decks: ['tricks'], fixed: [['tricks', "Fortune's Favor"]], start: [start(['tricks'])] },
  preacher: { title: 'Sermons', decks: SERMONS, fixed: [['blessing', 'Faith Healing']], start: [start(['blessing']), start(['judgement'])], roll: 'after' },
  darkstoneshaman: { title: 'Spirit Magik', decks: SPIRIT, fixed: [], start: [start(SPIRIT)] },
  sorcerer: { title: 'Elemental Magik', decks: ELEMENTS, fixed: [['', 'Elemental Blast']], start: [start(ELEMENTS), start(ELEMENTS)], roll: 'before' },
  samuraiwarrior: { title: 'Battle Tactics', decks: TACTICS, fixed: [], start: [start(['warrior'], 3, 2)] },
  wanderingsamurai: { title: 'Battle Tactics', decks: TACTICS, fixed: [], start: [start(['wanderer'], 3, 2)] },
  daimyo: { title: 'Battle Tactics', decks: TACTICS, fixed: [], start: [start(TACTICS), start(TACTICS)] },
};
/** Starting Upgrades that add a card, or a deck to a class without one. */
export const DECK_UPGRADES = {
  'Spirit Guardian': { fixed: [['protection', 'Ancestral Shield']] },
  'Spirit Hunter': { fixed: [['battle', "Warrior's Speed"]] },
  'Spirit Shaper': { fixed: [['shapeshifting', 'Bear Form']] },
  'Elemental Spirit': { title: 'Elemental Magik', decks: ELEMENTS, fixed: [], start: [start(ELEMENTS)], roll: 'before' },
};
/** "New Blessing Sermon." on an Upgrade: the decks that card may come from. */
export function newCardDecks(text) {
  const m = /^New (.*?(?:Spell|Sermon|Trick|Tactic))\b/.exec(text || '');
  if (!m) return null;
  if (/Trick/.test(m[1])) return ['tricks'];
  if (/Elemental/.test(m[1])) return ELEMENTS;
  const all = /Tactic/.test(m[1]) ? TACTICS : /Sermon/.test(m[1]) ? SERMONS : SPIRIT;
  const named = all.filter((d) => new RegExp(d, 'i').test(m[1]));
  return named.length ? named : all;
}
