import { deckPool } from './heroDecks.js';
import { sameSavedValue } from './sameSavedValue.js';

// A saved draw reserves every option until the player keeps their selection.
export function canClaimCards(hero, patch, others) {
  const prior = hero.deckCards || [];
  const available = (deck, id) => deckPool(deck, others).some(c => c.id === id);
  const draw = patch.deckDraw;
  if (draw && !draw.ids.every(id => available(draw.deck, id))) return false;
  return (patch.deckCards || []).every(e => !e.id ||
    prior.some(old => sameSavedValue(e, old)) || available(e.deck, e.id));
}

export function drawStillCurrent(before, latest) {
  return latest && ['heroClass','selectedClassCard','classCard','upgradeTree','teamDue','deckCards','deckDraw']
    .every(key => sameSavedValue(before[key], latest[key]));
}

// Include phones' newly created Heroes even if their roster snapshots haven't
// arrived yet. The index contains IDs only. Ownership lives on the Hero.
export async function reserveCards(tx, index, heroRef, knownIds, id, hero, patch) {
  const saved = (await tx.get(index)).data()?.cardHolders || [];
  const ids = [...new Set([...saved, ...knownIds])].filter(x => x && x !== id);
  const rows = await Promise.all(ids.map(async x => (await tx.get(heroRef(x))).data()));
  if (!canClaimCards(hero, patch, rows.filter(Boolean))) return false;
  const cardHolders = [...ids.filter((_, i) => rows[i]), id].sort();
  if (!sameSavedValue(saved, cardHolders)) tx.set(index, { cardHolders }, { merge: true });
  return true;
}
