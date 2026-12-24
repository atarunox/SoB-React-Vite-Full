// Starting keywords by Hero Class.
//
// Source: HexCrawl Reference & Trackers v1.0, "Keyword Actions by Class".
// Each action on that page belongs to exactly one keyword, which gives the
// class's keywords. It lists only keywords that have an action.
//
// Not covered by that page, so deliberately left out instead of guessed:
// Wandering Samurai, Cowboy, Frontier Doc, Jargono Native, Dark Stone Shaman,
// Trederran Veteran. Add them from the printed Hero sheets; heroes of those
// classes are then filled in on next load.
const CLASS_KEYWORDS = {
  bandida: ['Outlaw'],
  bandido: ['Outlaw'],
  gunslinger: ['Showman'],
  saloongirl: ['Performer'],
  usmarshal: ['Law', 'Traveler'],
  orphan: ['Youth'],
  prospector: ['Frontier'],
};

/** Keywords for a class name in any spacing/casing, or null if not on file. */
export function getClassKeywords(heroClass) {
  const key = String(heroClass || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  return CLASS_KEYWORDS[key] || null;
}
