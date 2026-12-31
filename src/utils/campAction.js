import { bonusPatch } from './camp.js';
import { sameSavedValue } from './sameSavedValue.js';
import { applyConditionMax } from './heroConditions.js';

const idOf = h => h.id || h.localId;

// Camp bonuses must be computed after purchases and events, on the same Hero.
export function withCampBonus(hero, patch, camp) {
  const current = patch ? { ...hero, ...patch } : hero;
  const bonus = bonusPatch(current, camp);
  if (!bonus) return patch;
  const after = applyConditionMax(current, { ...current, ...bonus });
  return Object.fromEntries(Object.entries(after).filter(([k,v]) => !sameSavedValue(v,hero[k])));
}

// Resolve prompts and dice once, outside Firestore retries. Publish the complete
// action only if the Camp and Heroes used to calculate it are still current.
export async function planCampAction(ctx, before, action) {
  let camp = before;
  const originals = ctx.heroes(), ids = originals.map(idOf);
  const rows = new Map(originals.map(h => [idOf(h), h]));
  const staged = {
    ...ctx, camp: () => camp, heroes: () => [...rows.values()], get: id => rows.get(id),
    edit(fn) {
      const next = fn(camp);
      if (!next) return false;
      camp = next;
      return true;
    },
    set(id, change) {
      const h = rows.get(id);
      const patch = typeof change === 'function' ? change(h) : change;
      if (patch) rows.set(id, applyConditionMax(h, { ...h, ...patch }));
    },
    grit(id, rolls) { return ctx.grit(id, rolls, staged); }
  };
  await action(staged);
  if (camp === before && originals.every(h => rows.get(idOf(h)) === h)) return null;
  const patches = originals.map(h => {
    const after = rows.get(idOf(h));
    const changes = Object.entries(after).filter(([k,v]) => !sameSavedValue(v,h[k]));
    return changes.length ? Object.fromEntries(changes) : null;
  });
  return { ids, recipe(latest, ...heroes) {
    if (!sameSavedValue(latest, before) || heroes.some((h,i) =>
      !sameSavedValue({ ...h, id: idOf(originals[i]) }, { ...originals[i], id: idOf(originals[i]) }))) return null;
    return { camp, heroes: patches };
  }};
}
