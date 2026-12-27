import { applyConditionMax, maxGritOf } from '../utils/heroConditions.js';

// Re-evaluate eligibility and recovery against the very same hero snapshot.
// A concurrent level or result makes the original chart action a no-op.
export function levelPatch(latest, build) {
  const change=build(latest);
  if (!change) return null;
  const {leveledTo,...patch}=change;
  if (leveledTo) patch.level=leveledTo;
  const next=applyConditionMax(latest,{...latest,...patch});
  const changed=Object.fromEntries(Object.entries(next).filter(([key,value])=>value!==latest[key]));
  if (leveledTo) {
    const grit=maxGritOf(next);
    changed.currentHealth=next.maxHealth ?? next.health ?? 10;
    changed.currentSanity=next.maxSanity ?? next.sanity ?? 10;
    changed.currentGrit=Math.min(grit,Number(next.currentGrit ?? grit)+1);
  }
  return changed;
}
