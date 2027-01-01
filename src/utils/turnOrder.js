import { liveStats } from './eliteStats.js';
import {isDead} from './heroConditions.js';
import { calculateCurrentStats } from './calculateStats.js';
import { getConditionRules } from './conditionRules.js';
import { survivors } from './battle.mjs';
import { activationHorror } from './enemyMechanics.js';

export function getHeroInitiative(hero, round) {
  const roundBonus = round === 1 ? getConditionRules(hero).firstRoundInitiativeDelta : 0;
  const initiative = Number(calculateCurrentStats(hero).stats?.Initiative ?? hero?.stats?.Initiative ?? hero?.initiative ?? 4);
  // Official errata: a Quickdraw Gunslinger is Initiative 10 on the first turn of a Fight.
  const quick = round === 1 && (hero?.selectedClassCard || hero?.classCard)?.name === 'Quickdraw' ? 10 : 0;
  return Math.max(quick, roundBonus ? Math.max(1, initiative + roundBonus) : initiative);
}

// Dice that come out the same on every phone and after a reload: they depend
// only on the Enemy group and the round, so nothing extra has to be saved.
function sharedDice(seed, count) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return Array.from({ length: count }, () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return 1 + ((t ^ (t >>> 14)) >>> 0) % 6;
  });
}
const PERIL = [3, 3, 4, 4, 5, 6];

/** Enemies whose sheet rolls for Initiative: [{ value, heals }], highest first, or null. */
export function rolledInitiative(group, round = 1, level = 1) {
  if (group.baseStats?.initiative != null) return null;
  const text = [...(group.baseStats?.abilities || []), ...(group.eliteAbilityList || []).map(a => a?.text ?? a)].join(' ');
  const bonus = Number(liveStats(group).initiative) || 0;
  const seed = group.id + ':' + round;
  if (/Initiative is equal to the Hero Party Level/.test(text)) return [{ value: level + bonus }];
  // The Dragon King: 1 to 3 Peril Dice added up. An Elite ability replaces the number.
  const dragon = /Initiative is now (\d) Peril Dice/.exec(text) || /Initiative – (\d) Peril Dice/.exec(text);
  if (dragon) return [{ value: sharedDice(seed, Number(dragon[1])).reduce((n, d) => n + PERIL[d - 1], 0) + bonus }];
  if (/Initiative – Peril Die/.test(text)) return [{ value: PERIL[sharedDice(seed, 1)[0] - 1] + bonus }];
  if (/Initiative – D6/.test(text)) return [{ value: sharedDice(seed, 1)[0] + bonus }];
  const several = /roll (\d) dice for Initiative/i.exec(text);
  if (!several) return null;
  const dice = sharedDice(seed, /Now rolls 4 dice for Initiative/.test(text) ? 4 : Number(several[1]));
  return [...new Set(dice)].sort((a, b) => b - a).map(v => ({ value: v + bonus, heals: v * (dice.filter(d => d === v).length - 1) }));
}

export function buildTurnOrder(posse, combatGroups, excluded, round) {
  const entries = [], level = Math.max(1, ...posse.map((h) => Number(h.level) || 1));

  for (const hero of posse) {
    const id = hero.id || hero.localId;
    if (excluded[id] || isDead(hero) || hero.currentHealth === 0 || hero.currentSanity === 0) continue;
    entries.push({
      type: 'hero',
      id,
      name: hero.name || 'Unknown Hero',
      initiative: getHeroInitiative(hero, round),
      hero,
    });
  }

  for (const group of combatGroups) {
    const living = survivors(group).length;
    if (!living || excluded[group.id]) continue;
    const rolled = rolledInitiative(group, round, level);
    if (rolled) {
      const healed = rolled.reduce((n, r) => n + (r.heals || 0), 0);
      rolled.forEach((r, i) => entries.push({
        type: 'enemy', id: group.id + (i ? ':again' + i : ''), group, initiative: r.value, fear: activationHorror(group),
        name: `${group.name} (×${living})${i ? ' · again' : healed ? ` · doubles: Heals ${healed}, Cover 3+` : ''}`,
      }));
      continue;
    }
    const init = liveStats(group).initiative ?? group.baseStats?.initiative ?? 0;
    entries.push({
      type: 'enemy',
      id: group.id,
      name: `${group.name} (×${living})`,
      initiative: Number(init),
      group,
      fear: activationHorror(group),
    });
    if (group.baseStats?.arenaTraining) {
      const entry = entries.at(-1);
      entries.push({...entry, id:group.id + ':arena', name:entry.name + ' · Arena Training',
        initiative:entry.initiative - 3});
    }
  }

  entries.sort((a, b) => b.initiative - a.initiative);
  return entries;
}
