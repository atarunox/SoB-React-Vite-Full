// How many of a card the printed deck holds, counted on Bryan's scan pages. Cards not named here are single.
// Power of the Void: 2 were scanned, and Bryan counts 4 in his deck.
// A sheet scanned again because a card was cut off does not count twice.
const COPIES = {
  Mines: { "Bandits' Lair": 2, 'Buried Loot': 2, 'Flooded Passage': 2, 'Pestilence Flies': 2, 'Sign of the Dark Omen': 2, 'Shootout Massacre': 2 },
  Jargono: { 'Tribal Border': 2, 'Lost Civilizations': 2, 'Suffocating Humidity': 2 },
  'Caverns of Cynder': { 'Flame Geysers': 2, 'Ancient Text': 2 },
  'Derelict Ship': { 'Teleportation Node': 2, 'Repair Drones': 2, 'Damaged Gravity Plating': 2, 'Sealed Bulkhead': 2 },
  'Targa Plateau': { 'Ice Storm': 2, 'Long Abandoned': 2 },
  'Blasted Wastes': { 'Blistering Suns': 3, 'Ion Storm': 2, 'Sand Storm': 2, 'Heat Lightning': 2, 'Hive Town Patrol': 2 },
  'The Canyons': { 'Heavy Rain': 2, 'Circling Above': 2, 'Smoke Signals': 2, 'Watchers on the Ridge': 2 },
  Darkness: { 'Savage Attack': 2, 'Swarm of Rats': 2, 'The Wild West': 2, 'Cold Death': 2, 'Power of the Void': 4, 'Occult Offering': 2, 'Legions of the Damned': 2,
    'Hunted Through the Void': 2, 'Chill of the Grave': 2, 'Eruption of the Dead': 2, "Shadow's Reach": 2, "I've Got My Eye on You!": 2, 'Demonic Force': 2, 'Terror from Beyond': 2, 'Shadow and Myth': 2 },
  'Growing Dread': { 'Terrible Dread': 3, Dread: 3, 'Power of Darkness': 2, 'Shadows Out of Time': 2, 'Spectre of the Forgotten': 2, 'Threshold of the Abyss': 2 },
};
const plain = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

/** One entry for each different card, with `copies` when the deck holds more than one. */
export function withCopies(deck, cards) {
  const count = new Map(Object.entries(COPIES[deck] || {}).map(([name, n]) => [plain(name), n])), seen = new Set();
  return cards.filter((c) => { const k = plain(c.name); if (!count.has(k)) return true; if (seen.has(k)) return false; seen.add(k); return true; })
    .map((c) => (count.has(plain(c.name)) ? { ...c, copies: count.get(plain(c.name)) } : c));
}
/** Every card as it lies in the box, ready to shuffle. */
export const fullDeck = (cards) => cards.flatMap(({ copies, ...c }) => Array.from({ length: copies || 1 }, () => ({ ...c })));
export const printedCopies = COPIES;
