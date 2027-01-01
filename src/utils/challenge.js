// Challenge Pack decks, used only while their own Mission is being played.
import { CHALLENGES, SHARED_CHALLENGE_DARKNESS } from '../data/challengeDecks.js';
import { addTrait } from './enemyTraitCards.js';

export const challengeOf = (mission) => CHALLENGES[mission?.card] || null;

// "The Challenge cards plus 3 of your own": the same odds as one shuffled deck.
const size = (cards) => cards.reduce((n, c) => n + (c.copies || 1), 0);
const fromPack = (pack, own, random) => pack > 0 && random() < pack / (pack + own);

/** The Challenge Threats to draw from this time, or null for a normal card. */
export function challengeThreats(challenge, level, random = Math.random) {
  if (challenge?.epic && level === 'epic') return { world: 'Mines', cards: challenge.epic };
  const cards = challenge?.threats.filter((c) => c.level === level) || [];
  return fromPack(size(cards), challenge?.ownThreats, random) ? { world: 'Mines', cards } : null;
}
/** A Challenge Darkness card, or null when this draw is one of the players' own. */
export function challengeDarkness(challenge, random = Math.random) {
  const pack = [...(challenge?.darkness || []), ...SHARED_CHALLENGE_DARKNESS];
  if (!challenge || !fromPack(size(pack), challenge.ownDarkness, random)) return null;
  const cards = pack.flatMap((c) => Array(c.copies || 1).fill(c));
  return cards[Math.floor(random() * cards.length)];
}
/** Beast Unleashed: one Trait for every Beast in this Fight, except the boss. Bound by Darkness: every Enemy but the boss. */
export function unleash(groups, challenge, random = Math.random) {
  if (!challenge?.traits.length) return groups;
  if (challenge.traitForAll) return groups.map((g) => (g.name === challenge.boss ? g : addTrait(g, challenge.traits[0], challenge.traits[0].name)));
  const card = challenge.traits[Math.floor(random() * challenge.traits.length)];
  const keyword = (challenge.traitFor || 'Beast').toLowerCase();
  return groups.map((g) => ((g.baseStats?.keywords || []).some((k) => String(k).toLowerCase() === keyword) && g.name !== challenge.boss ? addTrait(g, card, challenge.traitNote || 'Beast Unleashed') : g));
}
