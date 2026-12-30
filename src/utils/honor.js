// The Dishonored and Gravely Dishonored status cards (Feudal Village).
import { normalizeConditionsObject } from './mergeConditions.js';
import { killPatch } from './heroConditions.js';

export const DISHONORED = 'Dishonored', GRAVELY = 'Gravely Dishonored';
const num = (v) => Number(v) || 0;
const list = (hero) => normalizeConditionsObject(hero?.conditions).permanent || [];
/** 'Dishonored', 'Gravely Dishonored' or null. */
export const honorOf = (hero) => list(hero).find((c) => c.honor && !c.removed)?.name || null;
const withStatus = (hero, status) => {
  const c = normalizeConditionsObject(hero.conditions);
  return { conditions: { ...c, permanent: [...(c.permanent || []).filter((x) => !x.honor), ...(status ? [status] : [])] } };
};
/** Become Dishonored, or Gravely Dishonored when you already are. */
export function dishonorPatch(hero) {
  const now = list(hero).find((c) => c.honor && !c.removed), name = now ? GRAVELY : DISHONORED;
  // -X Health and -X Sanity, X = Hero Level x 2, but never below 5. A second one does not take more.
  const x = Math.max(1, num(hero.level)) * 2, lose = (max) => -Math.max(0, Math.min(x, num(max ?? 10) - 5));
  const effects = now?.effects || { Health: lose(hero.maxHealth), Sanity: lose(hero.maxSanity) };
  return withStatus(hero, { id: `honor_${globalThis.crypto?.randomUUID?.() ?? Date.now()}`, honor: true, pools: true, permanent: true, active: true, type: 'Status', name, source: 'Feudal Village', keywords: [DISHONORED], effects,
    text: `You gain the Keyword Dishonored. ${-effects.Health} less Health and ${-effects.Sanity} less Sanity. After each successful Mission, roll a D6 (no Grit). On 4+ discard this.${name === GRAVELY ? ' If you Fail a Mission, you are killed.' : ''}` });
}
export const restorePatch = (hero) => (honorOf(hero) ? withStatus(hero, null) : null);
/** After a Mission: `die` is only used when it was a success. */
export function honorAfterMission(hero, won, die) {
  const now = honorOf(hero);
  if (!now) return null;
  if (won) return die >= 4 ? restorePatch(hero) : null;
  return now === GRAVELY ? { ...killPatch(), ...withStatus(hero, null) } : null;
}
