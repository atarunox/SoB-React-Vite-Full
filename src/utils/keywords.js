// src/utils/keywords.js
import { getClassKeywords } from '../data/classKeywords.js';
import { equippedItems } from './items.js';
import { deckKeywords } from '../data/heroDecks.js';
import { factionOf } from '../data/factions.js';

export function getKeywords(hero) {
  const list = Array.isArray(hero?.keywords) ? hero.keywords : [];
  // normalize casing consistently
  return [...new Set(list.map(k => String(k).trim()))];
}

/** Keywords from worn items and what is attached to them, such as "You gain Keyword Tribal." They end when the item comes off. */
export function wornKeywords(hero) {
  const found = [];
  for (const { item } of equippedItems(hero?.gear)) for (const line of [item, ...(item.upgrades || []).map((u) => u?.card)].flatMap((c) => c?.effects || [])) {
    if (typeof line !== 'string') continue;
    for (const part of line.split(/[.;\n]\s*/)) {
      const m = /^(?:you )?gains? (?:the )?(?:Keyword )?(Tribal|Holy|Law|Outlaw|Traveler|Frontier|Scout|Magik|Occult|Performer|Showman|Science|Soldier|Medical|Samurai|Stealth|Myth)$/i.exec(part.trim());
      if (m) found.push(m[1][0].toUpperCase() + m[1].slice(1).toLowerCase());
    }
  }
  return [...new Set(found)];
}

/** "Gain Keyword Scout." at the start of an Upgrade. */
const skillKeywords = (hero) => (Array.isArray(hero?.upgradeTree) ? hero.upgradeTree : []).map((s) => /^(?:You )?gain Keyword (\w+)\./i.exec(s?.description || '')?.[1]).filter(Boolean);

/** From a Trederran Faction card, or from being a Vampire, Zombie or Werewolf Hero. */
const cardKeywords = (hero) => [...(factionOf(hero)?.keywords || []), ...deckKeywords(hero), ...skillKeywords(hero), ...((hero?.selectedClassCard || hero?.classCard)?.keywords || []), ...(Array.isArray(hero?.conditions?.curse) ? hero.conditions.curse : []).flatMap((c) => (c && !c.removed && c.keywords) || []),
  ...(Array.isArray(hero?.conditions?.permanent) ? hero.conditions.permanent : []).flatMap((c) => ((c?.honor || c?.camp) && !c.removed && c.keywords) || [])];

/** The Hero's own keywords plus those from worn items. Save only getKeywords(). */
export const activeKeywords = (hero) => [...new Set([...getKeywords(hero), ...wornKeywords(hero), ...cardKeywords(hero)])];

export function hasKeyword(hero, kw) {
  if (!kw) return false;
  const needle = String(kw).toLowerCase();
  return activeKeywords(hero).some(k => String(k).toLowerCase() === needle);
}

export function addKeyword(listOrHero, kw) {
  const list = Array.isArray(listOrHero) ? listOrHero : getKeywords(listOrHero);
  const val = String(kw).trim();
  return list.includes(val) ? list : [...list, val];
}

export function removeKeyword(listOrHero, kw) {
  const list = Array.isArray(listOrHero) ? listOrHero : getKeywords(listOrHero);
  const needle = String(kw).toLowerCase();
  return list.filter(k => String(k).toLowerCase() !== needle);
}

// One-time fill of a Hero's class keywords. Returns a patch, or null when there
// is nothing to do. The flag keeps a keyword that was later lost (Deputized,
// Excommunicated, edited out) from coming back on the next load.
export function classKeywordPatch(hero) {
  if (!hero || hero._classKeywordsFilled) return null;
  const fromClass = getClassKeywords(hero.heroClass);
  if (!fromClass) return null;
  let next = getKeywords(hero);
  for (const kw of fromClass) {
    // Law and Outlaw replace each other, so an earned one wins over the class's.
    const rival = { Law: 'Outlaw', Outlaw: 'Law' }[kw];
    const own = { keywords: getKeywords(hero) }; // A worn item's keyword is only on loan.
    if (hasKeyword(own, kw) || (rival && hasKeyword(own, rival))) continue;
    next = [...next, kw];
  }
  return { keywords: next, _classKeywordsFilled: true };
}
