// Knocked Out Heroes: Revive Tokens, being helped up, and recovering (rulebook, Advanced Rules).
import { passingMarkers } from './statusMarkers.js';
import { applyConditionMax, isDead, maxGritOf, owedRolls } from './heroConditions.js';

const idOf = (h) => h?.id || h?.localId;
const poolOf = (h, k) => { const max = Number(h['max' + k] ?? h[k.toLowerCase()] ?? 10); return { max, now: Number(h['current' + k] ?? max) }; };
const KO = 'Knocked out';

/** The charts a KO'd Hero owes: Injury for no Health, Madness for no Sanity. Empty when the Hero is up or dead. */
export function koCharts(hero) {
  if (!hero || isDead(hero)) return [];
  return [['Health', 'Injury'], ['Sanity', 'Madness']].filter(([k]) => poolOf(hero, k).now <= 0).map(([, chart]) => chart);
}
export const isKO = (hero) => koCharts(hero).length > 0;

/** Difficulty Scaling on the Reference Summary. */
export const startingRevives = (heroes) => ({ 1: 2, 2: 1, 3: 1, 5: 1 })[heroes] ?? 0;
export function revivesLeft(state, heroes) {
  if (!state?.active || !state.mission) return 0;
  const { revives, revivesFor } = state.mission;
  // `revivesFor` is the number of Heroes the count was last written for. When one joins or leaves, the table for the
  // new number applies, less what was already used. Nothing is saved, so going back and forth cannot win a token.
  const moved = revivesFor == null ? 0 : startingRevives(heroes) - startingRevives(revivesFor);
  return Math.max(0, (Number(revives ?? startingRevives(heroes)) || 0) + moved);
}
export const setRevives = (state, n, heroes) => ({ mission: { ...state.mission, revives: Math.max(0, Math.min(9, n)), ...(heroes ? { revivesFor: heroes } : {}) } });

/** Full Health and Sanity, 1 Grit, and no Injury or Madness roll. */
export function tokenPatch(hero) {
  if (!isKO(hero)) return null;
  const settled = (hero.chartRolls || []).filter((r) => r.source !== KO);
  return { ...passingMarkers(hero), currentHealth: poolOf(hero, 'Health').max, currentSanity: poolOf(hero, 'Sanity').max,
    currentGrit: Math.max(Number(hero.currentGrit) || 0, Math.min(maxGritOf(hero), (Number(hero.currentGrit) || 0) + 1)),
    ko: null, ...(hero.chartRolls ? { chartRolls: settled } : {}) };
}
/** Spend a Posse token, for commitInventory: the Hero and the Adventure change together or not at all. */
export function useToken(hero, state, heroes) {
  const left = revivesLeft(state, heroes), patch = tokenPatch(hero);
  return patch && left ? { heroes: [patch], town: setRevives(state, left - 1, heroes) } : null;
}
/** The Fortune Teller's token. Only its owner can use it. */
export function ownToken(hero) {
  const patch = hero.fortuneReviveToken && tokenPatch(hero), temporary = hero.conditions?.temporary;
  if (!patch) return null;
  return { ...patch, fortuneReviveToken: false, ...(Array.isArray(temporary) ? { conditions: { ...hero.conditions, temporary: temporary.filter((c) => !/^Revive Token/.test(c?.name)) } } : {}) };
}

/** Begin to recover, alone or helped up. The rolls join the other chart rolls the Hero owes. */
export function beginRecovery(hero, how, by = '') {
  const charts = koCharts(hero);
  if (!charts.length || hero.ko) return null;
  return { ...passingMarkers(hero), ko: { how, by, both: charts.length > 1 }, chartRolls: [...(Array.isArray(hero.chartRolls) ? hero.chartRolls : []), ...charts.map((type) => ({ type, source: KO }))] };
}
export const cancelRecovery = (hero) => (hero.ko ? { ko: null, chartRolls: (hero.chartRolls || []).filter((r) => r.source !== KO) } : null);
/** 'choose' a way up, 'roll' on the charts, then 'heal'. Null when the Hero is not KO'd. */
export function koStage(hero) {
  if (!isKO(hero)) return null;
  if (!hero.ko) return 'choose';
  return owedRolls(hero).some((r) => r.source === KO) ? 'roll' : 'heal';
}

/** How much of one 2D6 may go to Health: both Health and Sanity end at 1 or more. */
export function splitRange(hero, total) {
  const h = poolOf(hero, 'Health'), s = poolOf(hero, 'Sanity');
  return { min: h.now <= 0 ? 1 : 0, max: s.now <= 0 ? total - 1 : total, health: h, sanity: s };
}
/** Heal 2D6 in any mix, or 2D6 of each when both were 0. */
export function healPatch(hero, health, sanity) {
  if (koStage(hero) !== 'heal') return null;
  const up = (k, n) => { const p = poolOf(hero, k); return Math.max(1, Math.min(p.max, Math.max(0, p.now) + Math.max(0, n))); };
  const next = applyConditionMax(hero, { ...hero, currentHealth: up('Health', health), currentSanity: up('Sanity', sanity), ko: null });
  return { currentHealth: next.currentHealth, currentSanity: next.currentSanity, ko: null };
}

/** Optional official bonus: 25 XP for helping up a KO'd Hero in a Fight, once for each Hero in an Adventure. */
export const canEarnHelp = (state, helper) => !!state?.active && !!state.mission && !(state.mission.koHelpers || []).includes(idOf(helper));
export function helpUp(hero, helper, state, bonus) {
  if (!helper || isKO(helper) || isDead(helper)) return null;
  const patch = beginRecovery(hero, 'help', helper.name || 'A Hero');
  if (!patch) return null;
  const pay = bonus && canEarnHelp(state, helper);
  return { heroes: [patch, pay ? { xp: (Number(helper.xp) || 0) + 25 } : null],
    ...(pay ? { town: { mission: { ...state.mission, koHelpers: [...(state.mission.koHelpers || []), idOf(helper)] } } } : {}) };
}
