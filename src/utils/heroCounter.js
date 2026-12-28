// Recompute the tap on the transaction's current hero. Only the successful
// attempt supplies the Undo snapshot. Missing token fields use printed defaults.
export function counterStep(hero, key, fallback, delta, maximum = Infinity, refill = false) {
  const value = Number(hero[key] ?? fallback);
  const cap = Math.max(0, Number(maximum));
  const current = Math.min(value, cap);
  if (!Number.isFinite(current)) throw Error('Invalid resource');
  const next = refill ? cap : Math.max(0, Math.min(cap, current + delta));
  if (current === next) return null;
  const before = {[key]:current};
  const after = {[key]:next};
  if (key === 'currentCorruption' && next >= cap && delta > 0) {
    before.mutations = hero.mutations ?? [];
    after.currentCorruption = 0;
    after.mutations = [...before.mutations, {name:'Mutation — Roll Needed'}];
  }
  return {before,after};
}
