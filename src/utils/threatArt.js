// The same title can occur in several decks, or twice with different rules.
// Never use a deck position as a persistent identifier.
export function threatArtId(card) {
  let variant = '';
  if (card.name === 'Colonel Scafford and...' && card.extras?.[0]?.name.startsWith('Hideous')) variant = 'mutations';
  if (card.name === 'The Undead Gunslinger and...' && card.rules?.includes('Infamous')) variant = 'infamous';
  if (card.name.endsWith('Black Fang Tribe') && card.rules?.includes('War Shaman')) variant = 'shaman';
  return [card.world, card.level || 'scaled', card.name, variant].join('-')
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
}

export function threatImage(id) {
  return typeof id === 'string' && /^[a-z0-9-]+$/.test(id) ? '/assets/images/threats/'+id+'.webp' : null;
}
