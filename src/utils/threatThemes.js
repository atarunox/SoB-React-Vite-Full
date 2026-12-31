import { printedThreats } from '../data/enemies/printedThreats.js';

// Verified on the upper left of the Dec 30 OneDrive collection, Threat/Mine
// Low (2 copies), Med (2), High (3 + 1). The mark belongs to a specific
// printing, not every appearance of an enemy in an OtherWorld or a mission.
const crosses = new Set([
  'low/Peril Die Creeping Shadows',
  'medium/Peril Die+3 Creeping Shadows',
  'high/Peril Die+6 Creeping Shadows',
  'high/3 Shadow Lurkers',
]);
export const isFortCard = c => c.world === 'Mines' && crosses.has(c.level+'/'+c.name);
export const regularMine = c => c.world === 'Mines' && ['low','medium','high'].includes(c.level);
const standard = printedThreats.filter(regularMine);
const enemyKey = e => e.keepName ? e.name : e.sheet;
export const extraEnemies = [...new Set(standard.filter(c=>!isFortCard(c) && c.enemies.every(e=>e.sheet))
  .flatMap(c=>c.enemies.map(enemyKey)))].sort();

export function allowsThreat(card,deck) {
  if (!regularMine(card)) return true;
  if (deck?.mode === 'western') return !isFortCard(card);
  if (deck?.mode !== 'spanish') return true;
  return isFortCard(card) || (card.enemies.length>0 && card.enemies.every(e=>deck.add?.includes(enemyKey(e))));
}
export function threatLabel(deck) {
  if (deck?.mode==='western') return 'Mines · no red cross';
  if (deck?.mode==='spanish') return deck.add?.length ? 'Mines · red cross + extras' : 'Mines · red cross';
  return 'Mines';
}
export function countsFor(deck) {
  return ['low','medium','high'].map(tier=>standard.reduce((total,c)=>
    total+(c.level===tier && allowsThreat(c,deck)?(c.copies||1):0),0));
}
