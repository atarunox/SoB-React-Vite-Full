import {isDead} from './heroConditions.js';
import { calculateCurrentStats } from './calculateStats.js';
import { getConditionRules } from './conditionRules.js';
import { survivors } from './battle.mjs';
import { activationHorror } from './enemyMechanics.js';

export function getHeroInitiative(hero, round) {
  const roundBonus = round === 1 ? getConditionRules(hero).firstRoundInitiativeDelta : 0;
  const initiative = Number(calculateCurrentStats(hero).stats?.Initiative ?? hero?.stats?.Initiative ?? hero?.initiative ?? 4);
  return roundBonus ? Math.max(1, initiative + roundBonus) : initiative;
}

export function buildTurnOrder(posse, combatGroups, excluded, round) {
  const entries = [];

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
    const init = group.modifiedStats?.initiative ?? group.baseStats?.initiative ?? 0;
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
