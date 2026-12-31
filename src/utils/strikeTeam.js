// Trederran Strike Team: the Specialist's Weapon of War, and what mixed Factions cost.
import { isStrikeHero, WEAPONS_OF_WAR } from '../data/strikeTeam.js';
import { fitsSlot, HANDS, isRealItem, newItem } from './items.js';

const isWar = (item) => (item?.tags || []).includes('Weapons of War');
export const usesWeaponsOfWar = (hero) => /^trederran-specialist$/i.test(String(hero?.heroClass || '').replace(/\s+/g, ''));
/** The Weapon of War this Hero carries, worn or not. */
export const warWeapon = (hero) => [...Object.values(hero?.gear || {}), ...(hero?.inventory || [])].find((i) => isRealItem(i) && isWar(i)) || null;

/** Bring a different one. The old one goes back to Camp with its Tech Upgrades. Null for one the Hero does not have yet. */
export function bringWeapon(hero, name) {
  const card = WEAPONS_OF_WAR.find((w) => w.name === name), now = warWeapon(hero);
  if (!usesWeaponsOfWar(hero) || !card || now?.name === name || (card.locked && !(hero.warUnlocked || []).includes(name))) return null;
  const gear = Object.fromEntries(Object.entries(hero.gear || {}).filter(([, i]) => !isWar(i))), inventory = (hero.inventory || []).filter((i) => !isWar(i));
  const store = { ...hero.warStore, ...(now ? { [now.name]: now } : {}) }, item = store[name] || newItem(card);
  delete store[name];
  const free = (slot) => !isRealItem(gear[slot]);
  const slot = item.twoHanded ? (HANDS.every(free) ? 'Main Hand' : null) : ['Misc', 'Extra 1', 'Extra 2'].find((s) => fitsSlot(item, s) && free(s));
  if (!slot) inventory.push(item); else for (const s of item.twoHanded ? HANDS : [slot]) gear[s] = item;
  return { gear, inventory, warStore: store };
}
/** Unlocked in Camp. */
export const unlockWeapon = (hero, name) => (WEAPONS_OF_WAR.some((w) => w.name === name && w.locked) && !(hero.warUnlocked || []).includes(name) ? { warUnlocked: [...(hero.warUnlocked || []), name] } : null);

/** 2 Factions in the Hero Party: all Strike Heroes are -1 Max Strike. 3 or more: -2. */
export const strikePenalty = (posse) => Math.min(2, Math.max(0, new Set((posse || []).filter((h) => isStrikeHero(h) && h.selectedFaction?.name).map((h) => h.selectedFaction.name)).size - 1));
