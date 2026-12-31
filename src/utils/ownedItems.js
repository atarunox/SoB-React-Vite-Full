// Items a Hero owns are copies of the card. When a card was typed in wrong and
// later corrected, this brings the printed parts of the copies up to date, once.
import { cardIdOf, isRealItem } from './items.js';
import { LEGEND_PERSONAL } from '../data/legendHeroes.js';
import { STARTING_CARDS } from '../data/items/startingGear.js';
import { cardRevOf, CORRECTED } from '../data/items/printedFixes.js';
import '../data/items/gearCards.js';
import '../data/items/mineArtifacts.js';
import '../data/items/otherWorldArtifacts.js';

// Starting cards that had no text when the Hero was made.
const TYPED = new Map(STARTING_CARDS.filter((c) => !c.needsCard).map((c) => [c.id, c]));

function update(item) {
  if (isRealItem(item) && /^personal_(greek|knight)_/.test(cardIdOf(item))) {
    const printed=LEGEND_PERSONAL.find(c=>c.name===item.name);
    if (printed) return {...item,cardId:printed.id};
  }
  // Preview starters used starter_<name>. Preserve the physical copy ID and
  // attached upgrades while using the printed card ID for weapon lookups.
  if (isRealItem(item) && cardIdOf(item) === 'starter_' + item.name.toLowerCase().replace(/[^a-z0-9]+/g,'_')) {
    const found=STARTING_CARDS.find(c=>c.name===item.name && /^(greek|knight|strike)_/.test(c.id));
    if(found) return {...item,...found,id:item.id,cardId:found.id,needsCard:false,
      upgradeSlots:Math.max(found.upgradeSlots||0,item.upgrades?.length||0)};
  }
  const typed = isRealItem(item) && item.needsCard && TYPED.get(cardIdOf(item));
  if (typed) return { ...item, ...typed, id: item.id, needsCard: false };
  if (!isRealItem(item) || item.cardRev >= cardRevOf(item)) return item;
  const change = CORRECTED.get(cardIdOf(item));
  if (!change) return item;
  const next = { ...item, ...change, cardRev: cardRevOf(item) };
  for (const k of Object.keys(change)) if (change[k] === undefined) delete next[k];
  // Never take away a slot that already holds an upgrade.
  const used = item.upgrades?.length || 0;
  if (used > (Number(next.upgradeSlots) || 0)) next.upgradeSlots = used;
  return next;
}

/** { gear, inventory } with corrected cards, or null when nothing changes. */
export function ownedItemsPatch(hero) {
  if (!hero) return null;
  const gear = Object.fromEntries(Object.entries(hero.gear || {}).map(([slot, it]) => [slot, update(it)]));
  const inventory = Array.isArray(hero.inventory) ? hero.inventory.map(update) : hero.inventory;
  const changed = Object.entries(gear).some(([slot, it]) => it !== hero.gear[slot]) || (Array.isArray(inventory) && inventory.some((it, i) => it !== hero.inventory[i]));
  return changed ? { gear, ...(inventory ? { inventory } : {}) } : null;
}
