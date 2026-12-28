// Challenge Pack decks, used only while their own Mission is being played.
import { CHALLENGES } from '../data/challengeDecks.js';
import { addTrait } from './enemyTraitCards.js';

export const challengeOf = (mission) => CHALLENGES[mission?.card] || null;

// "The Challenge cards plus 3 of your own": the same odds as one shuffled deck.
const fromPack = (pack, own, random) => pack > 0 && random() < pack / (pack + own);

/** The Challenge Threats to draw from this time, or null for a normal card. */
export function challengeThreats(challenge, level, random = Math.random) {
  const cards = challenge?.threats.filter((c) => c.level === level) || [];
  return fromPack(cards.length, challenge?.ownThreats, random) ? { world: 'Mines', cards } : null;
}
/** A Challenge Darkness card, or null when this draw is one of the players' own. */
export function challengeDarkness(challenge, random = Math.random) {
  if (!challenge || !fromPack(challenge.darkness.length, challenge.ownDarkness, random)) return null;
  return challenge.darkness[Math.floor(random() * challenge.darkness.length)];
}
/** Beast Unleashed: one Trait for every Beast in this Fight, except the boss. */
export function unleash(groups, challenge, random = Math.random) {
  if (!challenge?.traits.length) return groups;
  const card = challenge.traits[Math.floor(random() * challenge.traits.length)];
  return groups.map((g) => ((g.baseStats?.keywords || []).some((k) => /^beast$/i.test(k)) && g.name !== challenge.boss ? addTrait(g, card, 'Beast Unleashed') : g));
}
