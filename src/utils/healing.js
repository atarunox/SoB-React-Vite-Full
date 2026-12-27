// Everything a Hero carries or knows that heals, with the printed text.
import { equippedItems, isRealItem } from './items.js';
import { activeConditions } from './conditionList.js';
import { flattenTokens } from '../data/SidebagLibrary.js';

const HEALS = /\bheal(s|ed|ing)?\b/i;
const BLOCKED = /\b(can ?not|can't|may not|no longer|never) (be )?heal/i;
const lines = (...parts) => parts.flat().filter((x) => typeof x === 'string' && x.trim()).join(' ');
const plain = (s) => String(s || '').trim().toLowerCase();

/** "Heal D6 Wounds and D6 Sanity Damage" → what to roll. Null when the text needs a person to read it. */
export function parseHeal(text = '') {
  const amount = '(Peril Die|\\d*D\\d+(?:\\+\\d+)?|\\d+)';
  const mix = new RegExp(`heals? ${amount} (?:Wounds|Health|Sanity)\\s*(?:\\/|or)\\s*(?:Wounds|Health|Sanity)`, 'i').exec(text);
  if (mix) return { mix: mix[1] };
  const either = new RegExp(`heals? ${amount} (?:Wounds?|Health) or \\1 Sanity`, 'i').exec(text);
  if (either) return { mix: either[1] };
  const both = new RegExp(`heals? ${amount} (?:Wounds?|Health) and ${amount} Sanity`, 'i').exec(text);
  if (both) return { Health: both[1], Sanity: both[2] };
  const one = new RegExp(`heals? ${amount} (Wounds?|Health|Sanity)`, 'i').exec(text);
  return one ? { [/sanity/i.test(one[2]) ? 'Sanity' : 'Health']: one[1] } : null;
}

/** Roll "2D6", "D3+1", "Peril Die" or "3". */
export function rollAmount(spec, d = (sides) => 1 + Math.floor(Math.random() * sides)) {
  if (/peril/i.test(spec)) return [3, 3, 4, 4, 5, 6][d(6) - 1];
  const m = /^(\d*)D(\d+)(?:\+(\d+))?$/i.exec(spec);
  if (!m) return Number(spec) || 0;
  let total = Number(m[3]) || 0;
  for (let i = 0; i < (Number(m[1]) || 1); i++) total += d(Number(m[2]));
  return total;
}

export function healingSources(hero = {}) {
  const out = [];
  const add = (key, name, from, text, extra = {}) => {
    if (!name || !HEALS.test(text) || BLOCKED.test(text)) return;
    const grit = /\b(?:use|spend) (\d+) Grit\b/i.exec(text);
    out.push({ key, name, from, text, heal: parseHeal(text), grit: grit ? Number(grit[1]) : 0, ...extra });
  };
  const known = flattenTokens();
  const bag = Array.isArray(hero.sidebags?.items) ? hero.sidebags.items : [];
  bag.forEach((t, i) => {
    const qty = Math.max(1, Number(t?.qty) || 1);
    const printed = known.find((k) => plain(k.name) === plain(t?.name));
    add('token:' + (t?.id || i), t?.name, 'Side Bag', printed?.description || lines(t?.description, t?.effects), { qty, token: i });
  });
  for (const { item, slot } of equippedItems(hero.gear)) add('gear:' + (item.id || slot), item.name, 'Equipped', lines(item.effects, item.description, item.effect));
  for (const [i, it] of (hero.inventory || []).entries()) if (isRealItem(it))
    add('item:' + (it.id || i), it.name, 'Inventory', lines(it.effects, it.description, it.effect), { packed: true });
  const card = hero.selectedClassCard || hero.classCard;
  add('card', card?.name, 'Class card', lines(card?.description, card?.effect));
  for (const [i, a] of [].concat(hero.abilities || []).entries()) {
    const text = typeof a === 'string' ? a : lines(a?.description, a?.effect, a?.text);
    add('ability:' + i, typeof a === 'string' ? a.split(/:| [–—-] /)[0].trim() : a?.name, 'Hero ability', text);
  }
  for (const s of hero.upgradeTree || []) add('skill:' + s?.name, s?.name, 'Upgrade', lines(s?.description));
  for (const [i, c] of activeConditions(hero).entries()) if (!c.fromChart) add('cond:' + i, c.name, 'Active effect', lines(c.effectText, c.description, c.note));
  return out;
}

/** Heal, and pay for it: one token, or the printed Grit. */
export function healPatch(hero, source, { health = 0, sanity = 0 }) {
  const up = (now, max, n) => Math.min(Math.max(Number(now) || 0, Number(max) || 0), (Number(now) || 0) + Math.max(0, Math.floor(Number(n)) || 0));
  if (source.grit > (Number(hero.currentGrit) || 0)) return null;
  const patch = { currentHealth: up(hero.currentHealth, hero.maxHealth, health), currentSanity: up(hero.currentSanity, hero.maxSanity, sanity) };
  if (source.grit) patch.currentGrit = Number(hero.currentGrit) - source.grit;
  if (source.token != null) {
    const items = hero.sidebags?.items || [];
    const token = items[source.token];
    if (!token || plain(token.name) !== plain(source.name)) return null;
    const left = (Number(token.qty) || 1) - 1;
    patch.sidebags = { ...hero.sidebags, items: left > 0 ? items.map((t, i) => (i === source.token ? { ...t, qty: left } : t)) : items.filter((_, i) => i !== source.token) };
  }
  return patch;
}
