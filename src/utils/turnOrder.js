import { calculateCurrentStats } from './calculateStats';
import { survivors } from './battle.mjs';

export function getHeroInitiative(hero) {
  return Number(calculateCurrentStats(hero).stats?.Initiative ?? hero?.stats?.Initiative ?? hero?.initiative ?? 4);
}

export function parseFearFromGroup(group) {
  const abilities = group.baseStats?.abilities || [];
  for (const a of abilities) {
    const m = String(a).match(/(?:Unspeakable\s+)?(?:Terror|Fear)\s*\((\d+)\)/i);
    if (m) {
      const hits = parseInt(m[1], 10);
      const isUnspeakable = /unspeakable\s+terror/i.test(a);
      const isTerror = /(?<!unspeakable\s)terror\s*\(/i.test(a);
      const range = isUnspeakable ? 'same or adjacent Map Tile'
        : isTerror ? 'same Map Tile'
        : 'adjacent';
      return { hits, range, label: isUnspeakable ? `Unspeakable Terror (${hits})` : isTerror ? `Terror (${hits})` : `Fear (${hits})` };
    }
  }
  return null;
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
      fear: parseFearFromGroup(group),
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
