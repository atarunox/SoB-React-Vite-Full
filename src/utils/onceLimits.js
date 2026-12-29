// "Once per turn / Fight / Adventure" on Upgrades, class abilities and gear.
// A use is stored with the turn, Fight or Adventure it belongs to, so it is
// ready again by itself when the next one starts.
import { cardIdOf, equippedItems } from './items.js';
import { activeConditions } from './conditionList.js';

const RE = /\bonce per (turn|fight|adventure|town (?:stay|visit)|travel)\b/i;
export function onceAbilities(hero = {}) {
  const out = [];
  const add = (name, text, key) => { const m = RE.exec(text || ''); if (m) out.push({ key, name, text, scope: m[1].toLowerCase().replace('town visit', 'town stay') }); };
  for (const s of hero.upgradeTree || []) add(s?.name, s?.description, 'skill:' + s?.name);
  for (const [i, a] of [].concat(hero.abilities || []).entries()) typeof a === 'string' ? add(a.split(/:| [–—-] /)[0].trim(), a, 'ability:' + i) : add(a?.name, a?.description || a?.effect, 'ability:' + a?.name);
  const card = hero.selectedClassCard || hero.classCard;
  if (card?.name) add(card.name, [card.description, card.effect].filter((x) => typeof x === 'string').join(' '), 'card:' + card.name);
  for (const { item } of equippedItems(hero.gear || {})) for (const u of item.upgrades || []) if (u?.card?.oneShot) add(u.name, u.card.effects.join(' '), 'upgrade:' + u.id);
  for (const { item } of equippedItems(hero.gear || {})) add(item.name, [].concat(item.effects, item.description, item.effect).filter((x) => typeof x === 'string').join(' '), 'item:' + (item.id ?? cardIdOf(item)));
  // Town training and blessings: "Once per Fight...", "Once during the next Adventure...".
  for (const c of activeConditions(hero)) if (!c.fromChart) add(c.name, String(c.effectText ?? '').replace(/once during the next adventure/i, 'Once per Adventure'), 'condition:' + (c.id ?? c.name));
  return out;
}

/** Name of the current turn, Fight, Adventure or Town Stay, or null outside one. */
export function scopeStamp(scope, { field, adventure, town }) {
  if (scope === 'turn') return field?.groups?.length ? `${field.fightId}:${field.turn.round}` : null;
  if (scope === 'fight') return field?.groups?.length ? String(field.fightId) : null;
  if (scope === 'adventure') return adventure?.active ? String(adventure.mission?.id ?? 'adventure') : null;
  return `${town?.startedAt ?? town?.stayId ?? adventure?.mission?.arrival ?? 'town'}`;
}
export const isUsed = (hero, ability, stamp) => stamp != null && hero.usedOnce?.[ability.key] === stamp;

/** Pay a Bounty Poster once and use it up. Null when it is already gone. */
export function bountyPatch(hero, posterId, kills) {
  const poster = (hero?.inventory || []).find((it) => it?.id === posterId && it.bounty);
  if (!poster) return null;
  const pay = Math.max(0, Math.floor(Number(kills)) || 0) * (Number(poster.bounty.goldOnKill) || 0);
  return { inventory: hero.inventory.filter((it) => it !== poster), ...(pay ? { gold: (Number(hero.gold) || 0) + pay } : {}) };
}
