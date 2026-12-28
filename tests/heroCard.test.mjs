import test from 'node:test';
import assert from 'node:assert/strict';
import { CLASSIC_HEROES, OLD_BASE } from '../src/data/classicHeroes.js';
import { ADVENTURE_HEROES } from '../src/data/adventureHeroes.js';
import { HERO_CLASS_CARDS } from '../src/data/heroClassCards.js';
import { cardCorrection, newHeroBase } from '../src/utils/heroCard.js';
import { sanitizeHero } from '../src/utils/sanitizeHero.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { getAttackOptions } from '../src/utils/attackOptions.js';
import { STARTING_CARDS } from '../src/data/items/startingGear.js';
import { eagleEye, scavenged } from '../src/utils/tileCards.js';

const SKILLS = ['Agility', 'Cunning', 'Spirit', 'Strength', 'Lore', 'Luck', 'Initiative'];
const marks = (s) => [s['Ranged To-Hit'], s['Melee To-Hit'], s.Defense, s.Willpower];
const upgrade = (cls, id) => HERO_CLASS_CARDS[cls].classCards.find((c) => c.id === id);
const make = (name, card, extra) => sanitizeHero({ ...newHeroBase({ ...CLASSIC_HEROES, ...ADVENTURE_HEROES }[name], card), selectedClassCard: card || null, heroClass: name, name, gear: {}, ...extra });

test('a new Hero has every number printed on its sheet', () => {
  for (const [name, c] of Object.entries({ ...CLASSIC_HEROES, ...ADVENTURE_HEROES })) {
    const h = make(name), s = calculateCurrentStats(h).stats;
    assert.deepEqual(SKILLS.map((k) => s[k]), SKILLS.map((k) => c.stats[k]), name);
    assert.deepEqual([...marks(s), s.Combat, s.Grit, h.maxHealth, h.maxSanity, s.Move], [c.toHit.ranged, c.toHit.melee, c.defense, c.willpower, c.combat, c.maxGrit, c.health, c.sanity, c.move || 0], name);
  }
});
test('the starting Upgrade counts for Move, Max Grit and To Hit', () => {
  const s = (...a) => calculateCurrentStats(make(...a)).stats;
  assert.equal(s('Cowboy', upgrade('Cowboy', 'daredevil')).Move, 2);
  assert.equal(s('Dark Stone Shaman', upgrade('DarkStoneShaman', 'spirit_shaper')).Grit, 3);
  assert.equal(s('Jargono Native', upgrade('Jargono Native', 'treetop_hunter'))['Ranged To-Hit'], '4+');
  assert.equal(s('Bandida', upgrade('Bandido', 'swindler')).Combat, 3);
});
// How the app used to make and save a Hero.
const before = (name, card, extra) => {
  const o = OLD_BASE[name], e = card?.effects || {};
  return sanitizeHero({ stats: { ...Object.fromEntries(SKILLS.map((k, i) => [k, o[i] + (Number(e[k]) || 0)])), Combat: o[7], Defense: '4+', Willpower: '5+' }, health: o[8], sanity: o[9], maxGrit: o[10], special: o[11],
    toHit: { ranged: o[12], melee: o[13] }, abilities: ['Old: text'], selectedClassCard: card || null, heroClass: name, name, gear: {}, ...extra });
};
test('an older Hero is corrected to its sheet, once', () => {
  for (const name of Object.keys(OLD_BASE)) {
    const h = before(name), fixed = sanitizeHero({ ...h, ...cardCorrection(h).patch }), want = calculateCurrentStats(make(name)).stats, got = calculateCurrentStats(fixed).stats;
    assert.deepEqual(got, want, name);
    assert.equal(cardCorrection(fixed), null, name);
  }
  assert.equal(cardCorrection(make('Gunslinger')), null);
});
test('level-ups, Wounds and changes made by hand stay', () => {
  const h = before('Gunslinger', null, { maxHealth: 17, currentHealth: 9, currentSanity: 10 });
  h.stats.Luck = 5; h.stats.Defense = '3+'; h.stats.Initiative = 6;
  const { rows, patch } = cardCorrection(h);
  assert.equal(patch.stats.Luck, 6); // 3 +2, now 4 +2
  assert.deepEqual([patch.maxHealth, patch.currentHealth], [15, 7]); // still 8 Wounds
  assert.equal(patch.stats.Defense, '3+'); // not the old 4+, so it was set by hand
  assert.ok(!rows.some((r) => r.stat === 'Initiative')); // already right
  assert.equal(cardCorrection({ ...h, cardRev: 2 }), null);
  assert.equal(cardCorrection({ heroClass: 'Homebrew', stats: {} }), null);
});
test('a KO\'d Hero stays KO\'d', () => {
  const { patch } = cardCorrection(before('Bandida', null, { currentHealth: 0 }));
  assert.deepEqual([patch.maxHealth, patch.currentHealth], [16, 0]);
});
test('the Trusty Pistol fires as many Shots as your Agility', () => {
  const gun = { ...STARTING_CARDS.find((c) => c.id === 'trusty_pistol') };
  const shot = (card) => getAttackOptions(make('Drifter', card, { gear: { 'Main Hand': gun } })).find((o) => o.type === 'ranged').parts[0].dice;
  assert.deepEqual([shot(), shot(upgrade('Drifter', 'no_name'))], [2, 3]);
});
test('Eagle Eye allows one more Scavenge on each tile', () => {
  const s = { mission: { tiles: [{ key: 'cross_passage', world: 'Mines' }], encounters: [] } }, posse = [{ selectedClassCard: upgrade('Prospector', 'eagle_eye') }, {}];
  assert.deepEqual([scavenged(s, 1, 2, eagleEye(posse)).max, scavenged(s, 1, 2, eagleEye([{}])).max], [2, 1]);
});
