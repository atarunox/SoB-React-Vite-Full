// Puts a Trait card on an Enemy group in the fight, and takes it off again.
import { OTHER_TRAITS, traitDeckFor } from '../data/enemies/enemyTraits.js';
import { ENEMY_DECKS } from '../data/enemies/fortressCards.js';
import { traitReward } from '../data/enemies/traitStats.js';

const signed = (n) => (n > 0 ? `+${n}` : String(n));
const isNum = (v) => v !== '' && v != null && Number.isFinite(Number(v));
const side = (v, brutal) => (Array.isArray(v) ? v[brutal ? 1 : 0] : v);

export const ON_THE_RUN = OTHER_TRAITS.find((c) => c.name.startsWith('On the Run'));

/** Card text as ability lines, each with a name, so the fight can read them. */
export function traitLines(card) {
  // A line that is only a number change is already in the stats.
  const lines = card.text.split('\n').map((l) => l.trim()).filter((l) => l && !/^The \w+ has (?:double|triple) its base Health\.$|^[-+]\d \w+(?:, [-+]\d \w+)*\.?$|^Defense \d\+$/.test(l));
  return lines.map((l) => (/^\*?[^.]{2,45}(?: - | – |: )/.test(l) ? l.replace(/ - |: /, ' – ') : `${card.name} – ${l}`));
}

/** What applying the card changes: { stats, done: ['+2 Health'], todo: [...] }. */
export function traitChange(stats, card) {
  const s = card.stats || {}, next = { ...stats }, done = [], todo = [];
  const add = (key, n, label) => {
    if (!n) return;
    if (isNum(next[key])) { next[key] = Math.max(0, Number(next[key]) + n); done.push(`${signed(n)} ${label}`); } else todo.push(`${signed(n)} ${label}`);
  };
  const weapon = (mode, key, n, label) => {
    if (!next[mode]) return false;
    if (!isNum(next[mode][key])) { todo.push(`${signed(n)} ${label}`); return false; }
    next[mode] = { ...next[mode], [key]: Number(next[mode][key]) + n };
    return true;
  };
  if (s.double) {
    const base = s.double === 'all' ? Number(next.health) : Number(next.baseHealth ?? next.health) * (s.double - 1);
    if (isNum(base) && base) { next.health = Number(next.health) + base; done.push(s.double === 3 ? 'Triple base Health' : s.double === 'all' ? 'Double Health' : 'Double base Health'); } else todo.push('Double base Health');
  }
  if (s.doubleCombat && isNum(next.combat)) { next.combat = Number(next.combat) * 2; done.push('Double base Combat'); }
  add('health', s.health, 'Health'); add('combat', s.combat, 'Combat'); add('defense', s.defense, 'Defense');
  add('initiative', s.initiative, 'Initiative'); add('move', s.move, 'Move');
  const melee = s.damage || s.meleeDamage;
  if (melee && weapon('melee', 'damage', melee, 'Damage')) { if (isNum(next.damage)) next.damage = Number(next.damage) + melee; done.push(`${signed(melee)} Melee Damage`); }
  if (s.damage && weapon('ranged', 'damage', s.damage, 'Ranged Damage')) done.push(`${signed(s.damage)} Ranged Damage`);
  if (s.shots && weapon('ranged', 'shots', s.shots, 'Shots')) done.push(`${signed(s.shots)} Shots`);
  const to = s.set || {}, brutal = !!stats.brutal;
  if (to.health !== undefined) { next.health = side(to.health, brutal); done.push(`Health ${next.health}`); }
  if (to.combat !== undefined) { next.combat = to.combat; if (next.melee?.combat != null) next.melee = { ...next.melee, combat: to.combat }; done.push(`Combat ${to.combat}`); }
  if (to.defense !== undefined) { next.defense = to.defense; done.push(`Defense ${to.defense}`); }
  const swap = (mode, key, value, label) => {
    if (value === undefined) return;
    if (!next[mode]) { todo.push(`${label} ${side(value, brutal)}`); return; }
    next[mode] = { ...next[mode], [key]: side(value, brutal) }; done.push(`${label} ${side(value, brutal)}`);
  };
  swap('melee', 'toHit', to.meleeToHit, 'Melee To Hit'); swap('ranged', 'toHit', to.rangedToHit, 'Ranged To Hit');
  swap('melee', 'damage', to.meleeDamage, 'Melee Damage'); if (to.meleeDamage !== undefined) next.damage = to.meleeDamage;
  if (to.size) { next.size = next.Size = to.size; done.push(`${to.size} Size`); }
  if (to.xp) { [next.xp, next.xpEach] = to.xp; done.push(`${to.xp[0]} XP, +${to.xp[1]} each`); }
  swap('ranged', 'range', to.range, 'Range'); swap('ranged', 'shots', to.shots, 'Shots'); swap('ranged', 'damage', to.rangedDamage, 'Ranged Damage');
  if (s.rangedAim && next.ranged) { const to4 = String(next.ranged.toHit).startsWith('4') ? '3+' : '4+'; next.ranged = { ...next.ranged, toHit: to4 }; done.push(`Ranged To Hit ${to4}`); }
  if (s.perHero) { const n = s.perHero * Math.max(1, Number(stats.heroes) || 1); add('health', n, 'Health'); }
  if (card.ranged) { next.ranged = { toHit: next.toHit?.ranged ?? next.ranged?.toHit, ...card.ranged }; done.push(`Ranged Attack: Range ${card.ranged.range}, Shots ${card.ranged.shots}, Damage ${card.ranged.damage}`); }
  if (s.keywords) { next.keywords = [...new Set([...(next.keywords || []), ...s.keywords])]; done.push(...s.keywords.map((k) => `Keyword ${k}`)); }
  if (s.ambush) { next.ambush = true; done.push('Ambush'); }
  if (s.xp) {
    const m = String(next.xp ?? '').trim().match(/^(\d+)(.*)$/);
    if (m) { next.xp = typeof next.xp === 'number' ? next.xp + s.xp : `${Number(m[1]) + s.xp}${m[2]}`; done.push(`+${s.xp} XP`); } else todo.push(`+${s.xp} XP`);
  }
  // `loses`: abilities on the sheet that this card takes away.
  const gone = (a) => (card.loses || []).some((n) => String(a?.text ?? a).startsWith(n));
  // Losing the ability that is its gun loses the Ranged Attack too.
  if (!card.ranged && [].concat(stats.abilities || []).some((a) => gone(a) && /Ranged Attack/.test(a?.text ?? a))) next.ranged = null;
  next.abilities = [...[].concat(stats.abilities || []).filter((a) => !gone(a)), ...traitLines(card)];
  if (card.loses) done.push('Loses ' + card.loses.join(' and '));
  return { stats: next, done, todo };
}

/** { each } to the killer, or { all } to every Hero. */
function bountyOf({ stats: s }, enemy) {
  if (!s?.bounty) return null;
  return s.bountyLarge && /large/i.test(enemy.size || enemy.Size || '') ? { all: s.bountyLarge } : { each: s.bounty };
}
const named = (group) => (group.traits || []).filter((t) => t && typeof t === 'object');

/** The group with one more Trait card on it. The same card is never added twice. */
export function addTrait(group, card, note = '') {
  if (named(group).some((t) => t.name === card.name)) return group;
  const { stats, done, todo } = traitChange(group.modifiedStats || group.baseStats, card);
  const printed = traitChange(group.baseStats || {}, card).stats;
  return { ...group, baseStats: printed, modifiedStats: stats, keywords: [...(stats.keywords || group.keywords || [])],
    traits: [...named(group), { name: card.name, text: card.text, reward: traitReward(card), bounty: bountyOf(card, stats), stats: card.stats || null, ...(card.loses && { loses: card.loses }), ...(card.ranged && { ranged: card.ranged }), done, todo, note }],
    beforeTraits: group.beforeTraits || { baseStats: group.baseStats, modifiedStats: group.modifiedStats || null } };
}

/** Takes one card off and works the rest out again from the printed sheet. */
export function removeTrait(group, name) {
  const { beforeTraits, ...rest } = group;
  if (!beforeTraits) return group;
  const clean = { ...rest, baseStats: beforeTraits.baseStats, modifiedStats: beforeTraits.modifiedStats || undefined, traits: [], keywords: [...(beforeTraits.baseStats?.keywords || [])] };
  if (!clean.modifiedStats) delete clean.modifiedStats;
  return named(group).filter((t) => t.name !== name).reduce((g, t) => addTrait(g, t, t.note), clean);
}

/** Every Trait card that can go on this group: its own decks first, then the ones for any Enemy. */
export function traitChoices(name, extra = []) {
  const { trait, pack } = traitDeckFor(name);
  return [...(trait?.cards || []).map((card) => ({ card, deck: 'Trait' })), ...(pack?.cards || []).map((card) => ({ card, deck: pack.label })),
    ...extra.map((card) => ({ card, deck: 'This Mission' })), ...OTHER_TRAITS.map((card) => ({ card, deck: 'Any Enemy' })), ...ENEMY_DECKS.hideous.cards.map((card) => ({ card, deck: ENEMY_DECKS.hideous.name }))];
}

/**
 * Roll a D6 for the group. 1-3 draws from its Trait deck, 4-6 from its Pack deck.
 * An "Infamous" group always draws a Pack card. Returns { die, card, deck }.
 */
export function rollTrait(name, die, random = Math.random) {
  const { trait, pack, always, high } = traitDeckFor(name);
  const deck = always ? pack : high ? (die >= 4 ? trait : null) : die >= 4 ? pack : trait;
  if (!deck) return { die, card: null, deck: null };
  const cards = deck.cards.flatMap((c) => Array(c.copies || 1).fill(c));
  return { die, card: cards[Math.floor(random() * cards.length)], deck: deck === pack ? pack.label : 'Trait' };
}

/** Cards a Threat card or the sheet itself tells you to draw, such as a Raijin Storm Lord or a Wraith Relic. */
export function drawEnemyCards(group, wanted = [], random = Math.random) {
  let next = group;
  const notes = [], draw = (list) => list[Math.floor(random() * list.length)];
  // "Draw 2 Trait cards" never gives the same one twice.
  const fresh = (cards) => { const left = cards.filter((c) => !named(next).some((t) => t.name === c.name)); return left.length ? left : cards; };
  const give = (deck, card) => {
    if (!card || named(next).some((t) => t.name === card.name)) return;
    next = addTrait(next, card, deck);
    for (const more of card.with || []) (typeof more === 'string' ? give(ENEMY_DECKS[more].name, draw(ENEMY_DECKS[more].cards)) : give(card.name, more));
  };
  for (const w of wanted) {
    const [key, name] = w.replace('?', '').split(':'), deck = ENEMY_DECKS[key];
    if (w.includes('?')) { // Death Memory: only on a D6 roll of 4+
      const die = 1 + Math.floor(random() * 6);
      notes.push(`${deck.name} roll: ${die}${die >= 4 ? '.' : ', no card.'}`);
      if (die < 4) continue;
    }
    give(deck.name, name ? deck.cards.find((c) => c.name === name) : draw(fresh(deck.cards)));
  }
  // The sheet's own rule. Legendary Spectres lose it, and a Minor Wraith never had it.
  for (const deck of Object.values(ENEMY_DECKS)) if (deck.auto && [].concat((next.modifiedStats || next.baseStats)?.abilities || []).some((a) => deck.auto.test(a?.text ?? a))) give(deck.name, draw(deck.cards));
  return notes.length ? { ...next, threatNotes: [...(next.threatNotes || []), ...notes] } : next;
}
