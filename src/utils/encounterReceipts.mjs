// The battlefield survives track recovery. Preserve this journal on fight resets.
// Legacy draws have no instance id. Identify them by mission, tile and card.
export function encounterKey(mission) {
  const p = mission.pending;
  return JSON.stringify([mission.id, mission.tiles.length, p?.entry?.key, p?.drawId ?? null]);
}

export function recordEncounter(field, key, change) {
  const journal = field.encounterJournal || {};
  const previous = journal[key] || {};
  return {...field, encounterJournal:{...journal, [key]:{...previous, ...change}}};
}

export function planAwards(rolls, roster, paid = {}) {
  const patches = [], missing = [], payments = {...paid};
  for (const roll of rolls) {
    if (!roll.xp || Object.hasOwn(payments, roll.id)) continue;
    const hero = roster.find(h => (h.id || h.localId) === roll.id);
    if (!hero) { missing.push(roll); continue; }
    patches.push({id:roll.id, xp:Number(hero.xp || 0) + roll.xp});
    payments[roll.id] = roll.xp;
  }
  return {patches, payments, missing};
}
