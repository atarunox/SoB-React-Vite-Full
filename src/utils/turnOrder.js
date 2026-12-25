import { calculateCurrentStats } from './calculateStats';
import { survivors } from './battle.mjs';
import { activationHorror } from './enemyMechanics.js';

export function getHeroInitiative(hero) {
  return Number(calculateCurrentStats(hero).stats?.Initiative ?? hero?.stats?.Initiative ?? hero?.initiative ?? 4);
}

export function buildTurnOrder(posse, combatGroups, excluded) {
  const entries = [];

  for (const hero of posse) {
    const id = hero.id || hero.localId;
    if (excluded[id] || hero.currentHealth === 0 || hero.currentSanity === 0) continue;
    entries.push({
      type: 'hero',
      id,
      name: hero.name || 'Unknown Hero',
      initiative: getHeroInitiative(hero),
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
