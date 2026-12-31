// Class tokens such as Fury, Ki and Mana: which one a Hero uses, how many they
// can hold, and where the current count is saved.
import { printedHero } from './heroCard.js';
import { CLASSIC_HEROES } from '../data/classicHeroes.js';
import { deckMods } from '../data/heroDecks.js';
import { factionOf } from '../data/factions.js';
import { activeConditions, mutationsOf } from './conditionList.js';
import { progressionEffects } from './progression.js';
import { collectGearMods } from './calculateStats.js';
import { equippedItems } from './items.js';

// These are ready to spend at the start of each turn. The rest are earned, so they start at 0.
const REFILL = ['Mana', 'Faith', 'Magik', 'Honor'];
// The Gambler starts with all of it, but it does not come back each turn.
const STARTS_FULL = [...REFILL, 'Fortune', 'Dead Eye'];
const SIX_SHOOTER = 6; // The Gunslinger's Six Shooter Template: six bullets, loaded for each game.
const PRINTED = /^(?:Max )?(Fury|Ki|Mana|Faith|Rage|Ambition|Favor|Fortune|Honor|Strike) (\d+)\.$/;

export const poolField = (name) => 'current' + name.replace(' ', '');

/** "+1 Faith" printed on a card that has no mods saved for it, such as the Holy Book. */
const printedOnGear = (gear, name, stat) => equippedItems(gear).reduce((sum, { item }) => {
  if (item.mods?.[stat] != null) return sum;
  return sum + [].concat(item.effects || []).reduce((n, line) => {
    const hit = String(line).match(/^\+(\d+) (?:Max )?(\w+)\.?$/);
    return n + (hit?.[2] === name ? Number(hit[1]) : 0);
  }, 0);
}, 0);

/** { name, field, value, max, refills }, or null for a class without tokens. */
export function heroPool(hero) {
  const lines = printedHero(hero?.heroClass)?.abilities || [];
  const printed = lines.map((line) => line.match(PRINTED)).find(Boolean);
  const card = (hero?.selectedClassCard || hero?.classCard)?.effects || {};
  const skills = [].concat(hero?.upgradeTree || []);
  // The Shaman's Magik is a number on the sheet, not a line of text.
  const shaman = printedHero(hero?.heroClass) === CLASSIC_HEROES['Dark Stone Shaman'];
  const gunslinger = printedHero(hero?.heroClass) === CLASSIC_HEROES.Gunslinger;
  const name = printed?.[1] || (gunslinger ? 'Dead Eye' : null) || (shaman ? 'Magik' : null) || (card['Max Mana'] ? 'Mana' : skills.some((s) => s?.name === "Sumo's Fury") ? 'Fury' : null);
  if (!name) return null;
  const stat = shaman ? 'Spirit Magik' : 'Max ' + name;
  const base = shaman ? CLASSIC_HEROES['Dark Stone Shaman'].special : printed ? Number(printed[2]) : gunslinger ? SIX_SHOOTER : name === 'Fury' ? 2 : 0;
  let max = [card, collectGearMods(hero.gear || {}), ...deckMods(hero), factionOf(hero)?.mods, ...progressionEffects(hero)]
    .reduce((sum, e) => sum + (Number(e?.[stat]) || 0), base + printedOnGear(hero.gear || {}, name, stat));
  for (const c of activeConditions(hero)) max += Number(c.effects?.[stat]) || 0;
  if (name === 'Strike') max = Math.max(0, max + (factionOf(hero)?.strikePerMutation || 0) * mutationsOf(hero).length - (Number(hero.strikePenalty) || 0));
  const refills = REFILL.includes(name);
  const saved = hero[poolField(name)];
  const value = Number(saved ?? (STARTS_FULL.includes(name) ? max : 0)) || 0;
  return { name, field: poolField(name), max, refills, value: Math.max(0, Math.min(max, value)) };
}

/** The Six Shooter "starts each game fully loaded". A Greek Champion starts each Adventure with 1 Favor, and more from Upgrades. */
export function fillForAdventure(hero, random = Math.random) {
  const pool = heroPool(hero);
  if (pool?.name === 'Favor') {
    const more = ((hero.selectedClassCard || hero.classCard)?.name === 'Hero of Legend' ? 1 : 0) + ([].concat(hero.upgradeTree || []).some((s) => s?.name === 'A Watchful Eye') ? 1 + Math.floor(random() * 3) : 0);
    return { [pool.field]: Math.min(pool.max, 1 + more) };
  }
  // Conquistadors start each Adventure with 1 Ambition. Vikings earn their Rage.
  if (pool?.name === 'Ambition') return { [pool.field]: Math.min(pool.max, 1) };
  if (pool?.name === 'Rage') return { [pool.field]: 0 };
  if (pool?.name === 'Strike') return { [pool.field]: (hero.selectedClassCard || hero.classCard)?.name === 'Heavy Hitter' ? pool.max : 0 };
  return ['Dead Eye', 'Honor'].includes(pool?.name) ? { [pool.field]: pool.max } : {};
}
