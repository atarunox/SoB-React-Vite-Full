// src/utils/keywords.js
import { getClassKeywords } from '../data/classKeywords.js';

export function getKeywords(hero) {
  const list = Array.isArray(hero?.keywords) ? hero.keywords : [];
  // normalize casing consistently
  return [...new Set(list.map(k => String(k).trim()))];
}

export function hasKeyword(hero, kw) {
  if (!kw) return false;
  const needle = String(kw).toLowerCase();
  return getKeywords(hero).some(k => String(k).toLowerCase() === needle);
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
    if (hasKeyword(hero, kw) || (rival && hasKeyword(hero, rival))) continue;
    next = [...next, kw];
  }
  return { keywords: next, _classKeywordsFilled: true };
}
