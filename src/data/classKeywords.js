// Starting keywords by Hero Class.
//
// Source: HexCrawl Reference & Trackers v1.0, "Keyword Actions by Class".
// Each action on that page belongs to exactly one keyword, which gives the
// class's keywords. It lists only keywords that have an action.
import { ADVENTURE_HEROES } from './adventureHeroes.js';
import { CLASSIC_HEROES } from './classicHeroes.js';
import { FORTRESS_HEROES } from './fortressHeroes.js';

const keyOf = (name) => String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const CLASS_KEYWORDS = {
  // Printed on the Hero sheets.
  ...Object.fromEntries(Object.entries({ ...CLASSIC_HEROES, ...FORTRESS_HEROES, ...ADVENTURE_HEROES }).map(([name, h]) => [keyOf(name), h.keywords])),
  bandido: ['Outlaw'],
};

/** Keywords for a class name in any spacing/casing, or null if not on file. */
export function getClassKeywords(heroClass) {
  const key = keyOf(heroClass);
  return CLASS_KEYWORDS[key] || null;
}
