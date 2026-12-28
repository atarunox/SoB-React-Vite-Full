// Allies are saved on the Hero who hired them:
//   allies: [{ uid, card, kind: 'basic' | 'advanced', name, health, sanity, corruption, grit, xp,
//     upgrades: [1-6], mutations: [1-6], items, darkStone, tokens, free, veteran, dead, over, own }]
// `over`: his Adventure is done, and he stays only if he is paid again.
import { ALLIES } from '../data/charts/henchmanChart.js';
import { ALLY_CARDS, ALLY_WEAPONS } from '../data/allies.js';
import { cardIdOf } from './items.js';
import { calculateCurrentStats } from './calculateStats.js';
import { bagOf } from './itemCatalog.js';
import { nextSideBag } from './sideBag.js';

const idOf = (h) => h?.id || h?.localId;
const num = (v) => Number(v) || 0;
const uid = () => 'al' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const toFive = (n) => Math.ceil(n / 5) * 5;
export const ADVANCED = 'advanced';
export const active = (posse) => posse.filter((h) => (h.rosterStatus || 'active') === 'active');
export const alliesOf = (hero) => hero?.allies || [];
export const allyNamed = (ally) => ally.name || ALLY_CARDS[ally.card]?.name || 'Ally';
const here = (a) => !a.dead && !a.over;

/** The card he is on: a scanned one, or `own`, typed in from the table. */
export function sideOf(ally) {
  const card = ALLY_CARDS[ally.card], side = ally.own || card?.[ally.kind] || {};
  const rules = side.rules || ALLIES.find((a) => a.name === card?.name)?.rules || [];
  return { ...side, rules, type: card?.type || 'Ally', keywords: card?.keywords || [], chart: card?.upgrades, warps: card?.mutations };
}
const ownedUpgrades = (a) => (a.upgrades || []).map((n) => ALLY_CARDS[a.card]?.upgrades?.chart[n - 1]).filter(Boolean);
const ownedMutations = (a) => (a.mutations || []).map((n) => ALLY_CARDS[a.card]?.mutations?.chart[n - 1]).filter(Boolean);
export const traitsOf = (a) => [...ownedUpgrades(a).map((t) => ({ ...t, from: 'Upgrade' })), ...ownedMutations(a).map((t) => ({ ...t, from: 'Mutation' }))];

/** His numbers now, with Upgrades, Mutations, and what Heroes in the Posse give every Ally. */
export function allyNumbers(ally, posse = []) {
  const side = sideOf(ally), traits = traitsOf(ally), n = (ally.upgrades || []).length, up = side.chart || {}, times = ally.veteran ? 2 : 1;
  const aura = active(posse).reduce((sum, h) => sum + ((h.upgradeTree || []).some((s) => s?.name === 'Inspiring Figure') ? 1 : 0)
    + (Object.values(h.gear || {}).some((g) => g?.name === 'Impressive Helmet') ? 1 : 0), 0);
  const stats = { ...side.stats };
  for (const t of traits) for (const [k, v] of Object.entries(t.stats || {})) stats[k] = num(stats[k]) + v;
  for (const t of traits) for (const [k, v] of Object.entries(t.perMutation || {})) stats[k] = num(stats[k]) + v * (ally.mutations || []).length;
  return { stats, health: num(side.health) * times + n * num(up.health) + aura, sanity: num(side.sanity) * times + n * num(up.sanity) + aura,
    resistance: num(side.resistance), grit: traits.reduce((s, t) => s + num(t.grit), 0), crits: traits.some((t) => t.crits),
    weapon: traits.some((t) => t.noWeapon) ? null : side.weapon,
    carry: { weight: 0, darkStone: 0, tokens: 0, ...side.carry, ...(traits.some((t) => t.noItems) && { weight: 0 }) } };
}

/* ---------------- Hiring ---------------- */
export function hirePrice(ally, hero) {
  const base = num(sideOf(ally).cost) * (ally.veteran ? 2 : 1);
  return (hero?.upgradeTree || []).some((s) => s?.name === 'Standing Army') ? toFive(base / 2) : base;
}
/** Why the rules do not allow one more, or ''. */
export function hireProblem(posse, card, kind) {
  const all = active(posse).flatMap(alliesOf).filter(here), limit = ALLY_CARDS[card]?.[kind]?.limit;
  if (limit && all.filter((a) => a.card === card && a.kind === kind).length >= limit) return `Limit ${limit} ${kind === ADVANCED ? 'Advanced' : 'Basic'} ${ALLY_CARDS[card].name} per Posse.`;
  if (kind === ADVANCED && active(posse).length + all.filter((a) => a.kind === ADVANCED).length >= 8) return 'The Posse can have 8 models at most, Heroes and Allies together.';
  return '';
}
/** spec: { card, kind, veteran, free, own, name }. price is what is really paid. */
export function hire(hero, spec, price, posse, id = uid()) {
  if (!hero || !(price >= 0) || num(hero.gold) < price) return null;
  const ally = { uid: id, card: spec.card || null, kind: spec.kind, name: String(spec.name || '').trim().slice(0, 40), xp: 0, corruption: 0, upgrades: [], mutations: [], items: [], darkStone: 0, tokens: [],
    ...(spec.own && { own: spec.own }), ...(spec.free && { free: true }), ...(spec.veteran && { veteran: true }) };
  return { gold: num(hero.gold) - price, allies: [...alliesOf(hero), ready(ally, posse)] };
}
const ready = (ally, posse) => { const n = allyNumbers(ally, posse); return { ...ally, health: n.health, sanity: n.sanity, grit: n.grit }; };

/** Change one Ally. Null when he is not there, or the change is not allowed any more. */
export function changeAlly(hero, id, change) {
  const ally = alliesOf(hero).find((a) => a.uid === id), next = ally && change(ally);
  return next ? { allies: alliesOf(hero).map((a) => (a.uid === id ? next : a)) } : null;
}

/* ---------------- Hits, wear and Mutations ---------------- */
const MINE = { currentHealth: 'health', currentSanity: 'sanity', currentCorruption: 'corruption', currentGrit: 'grit', darkStone: 'darkStone', attackUses: 'attackUses', markers: 'markers' };
/** What the attack and Defense rolls changed. No Health or Sanity left kills him: Allies are not knocked out. */
export function wear(ally, patch) {
  const next = { ...ally };
  for (const [k, v] of Object.entries(patch)) if (MINE[k] && v !== undefined) next[MINE[k]] = v;
  return next.health <= 0 || next.sanity <= 0 ? { ...next, health: Math.max(0, next.health), sanity: Math.max(0, next.sanity), dead: true } : next;
}
export const mutationDue = (ally, n) => ally.kind === ADVANCED && !ally.dead && n.resistance > 0 && num(ally.corruption) >= n.resistance;
/** The same Mutation twice turns him into a pile of goo. */
export function mutate(ally, die) {
  const had = (ally.mutations || []).includes(die), was = allyNumbers(ally).grit;
  const next = { ...ally, corruption: 0, mutations: had ? ally.mutations : [...(ally.mutations || []), die] };
  return had ? { ...next, health: 0, dead: true } : { ...next, grit: num(ally.grit) + allyNumbers(next).grit - was };
}
export function levelUp(ally, die) {
  const up = sideOf(ally).chart;
  if (!up || num(ally.xp) < up.xp || (ally.upgrades || []).includes(die) || !up.chart[die - 1]) return null;
  const was = allyNumbers(ally).grit, next = { ...ally, xp: ally.xp - up.xp, upgrades: [...(ally.upgrades || []), die], health: num(ally.health) + up.health, sanity: num(ally.sanity) + up.sanity };
  return { ...next, grit: num(ally.grit) + allyNumbers(next).grit - was };
}

/* ---------------- What he carries ---------------- */
const weigh = (it) => num(it?.weight);
export const carried = (ally) => ({ weight: (ally.items || []).reduce((s, i) => s + weigh(i), 0), darkStone: num(ally.darkStone), tokens: (ally.tokens || []).length });
export const canCarry = (ally, n, item) => carried(ally).weight + weigh(item) <= n.carry.weight && n.carry.weight > 0;
export function handItem(hero, id, itemId) {
  const item = (hero.inventory || []).find((i) => i?.id === itemId);
  const patch = item && changeAlly(hero, id, (a) => (!a.dead && canCarry(a, allyNumbers(a), item) ? { ...a, items: [...(a.items || []), item] } : null));
  return patch && { ...patch, inventory: hero.inventory.filter((i) => i !== item) };
}
export function takeItem(hero, id, itemId) {
  let item = null;
  const patch = changeAlly(hero, id, (a) => { item = (a.items || []).find((i) => i.id === itemId); return item ? { ...a, items: a.items.filter((i) => i !== item) } : null; });
  return patch && { ...patch, inventory: [...(hero.inventory || []), item] };
}
export function moveStone(hero, id, n) {
  const patch = changeAlly(hero, id, (a) => { const to = num(a.darkStone) + n; return to >= 0 && (n < 0 || (!a.dead && to <= allyNumbers(a).carry.darkStone)) ? { ...a, darkStone: to } : null; });
  return patch && num(hero.darkStone) >= n ? { ...patch, darkStone: num(hero.darkStone) - n } : null;
}
const bag = (hero, name, n) => ({ sidebags: nextSideBag(hero, name, n), sideBag: null, sideBagTokens: null });
export function handToken(hero, id, name) {
  if (!bagOf(hero).items.some((t) => t.name === name)) return null;
  const patch = changeAlly(hero, id, (a) => (!a.dead && carried(a).tokens < allyNumbers(a).carry.tokens ? { ...a, tokens: [...(a.tokens || []), name] } : null));
  return patch && { ...patch, ...bag(hero, name, -1) };
}
export function takeToken(hero, id, at, used) {
  let name = null;
  const patch = changeAlly(hero, id, (a) => { name = a.tokens?.[at]; return name ? { ...a, tokens: a.tokens.filter((_, i) => i !== at) } : null; });
  return patch && { ...patch, ...(!used && bag(hero, name, 1)) };
}
/** He goes. What he carried goes back to the Hero. */
export function dismiss(hero, id) {
  const ally = alliesOf(hero).find((a) => a.uid === id);
  if (!ally) return null;
  let next = hero;
  for (const name of ally.tokens || []) next = { ...next, ...bag(next, name, 1) };
  return { allies: hero.allies.filter((a) => a !== ally), ...(ally.items?.length && { inventory: [...(hero.inventory || []), ...ally.items] }),
    ...(ally.darkStone && { darkStone: num(hero.darkStone) + num(ally.darkStone) }), ...(ally.tokens?.length && { sidebags: next.sidebags, sideBag: null, sideBagTokens: null }) };
}

/* ---------------- Between Adventures ---------------- */
/** A free Advanced Ally can be kept for half price. A dead one costs his price again, and $200 for each Upgrade. */
export function keepPrice(ally, hero) {
  const price = hirePrice(ally, hero);
  if (ally.dead) return price + 200 * (ally.upgrades || []).length;
  return ally.free && !sideOf(ally).each ? toFive(price / 2) : price;
}
export function keepOn(hero, id, posse, price = null) {
  const ally = alliesOf(hero).find((a) => a.uid === id), cost = ally && (price ?? keepPrice(ally, hero));
  if (!ally || here(ally) || !(cost >= 0) || num(hero.gold) < cost) return null;
  const { free, dead, over, ...rest } = ally;
  return { gold: num(hero.gold) - cost, ...changeAlly(hero, id, () => (dead ? { ...ready(rest, posse), corruption: 0 } : { ...rest, grit: allyNumbers(rest).grit })) };
}
/** End of an Adventure: 1 Ally XP for an Advanced Ally who lived through a successful one. Basic Allies are done. */
export function endAllies(hero, success) {
  if (!alliesOf(hero).length) return null;
  const basic = hero.allies.filter((a) => a.kind !== ADVANCED);
  return { allies: hero.allies.filter((a) => !basic.includes(a)).map((a) => {
    if (!here(a)) return a;
    const { attackUses, markers, used, ...rest } = a;
    return { ...rest, grit: allyNumbers(rest).grit, xp: num(a.xp) + (success ? 1 : 0), ...((a.free || sideOf(a).each) && { over: true }) };
  }) };
}

/* ---------------- In a Fight ---------------- */
export const fighterId = (ally) => 'ally:' + ally.uid;
export const isAllyId = (id) => String(id || '').startsWith('ally:');
/** The Ally as the attack and Defense code sees him: a small Hero with his own weapon and what he carries. */
export function fighter(ally, posse = []) {
  const n = allyNumbers(ally, posse), side = sideOf(ally), weapon = ALLY_WEAPONS.find((w) => w.id === n.weapon), gear = {};
  if (weapon) gear['Main Hand'] = gear['Off Hand'] = { ...weapon, id: `${weapon.id}::${ally.uid}`, cardId: weapon.id };
  (ally.items || []).forEach((it, i) => { const slot = ['Gun', 'Hand Weapon'].includes(it.slot) && !gear[it.slot] ? it.slot : `Carried ${i + 1}`; gear[slot] = it; });
  const base = { id: fighterId(ally), name: allyNamed(ally), heroClass: 'Ally', isAlly: true, allyCrits: n.crits, level: 1, keywords: side.keywords, stats: { ...n.stats, Health: n.health, Sanity: n.sanity, Grit: n.grit }, gear, inventory: [],
    maxHealth: n.health, maxSanity: n.sanity, maxGrit: n.grit, Grit: n.grit, maxCorruption: n.resistance, currentHealth: num(ally.health), currentSanity: num(ally.sanity), currentCorruption: num(ally.corruption), currentGrit: num(ally.grit),
    darkStone: num(ally.darkStone), attackUses: ally.attackUses || [], markers: ally.markers || null };
  return { hero: base, stats: calculateCurrentStats(base).stats };
}
/** What Allies let every Hero do in an Attack, in the shape of data/attackEffects.js. */
export function allyHelp(posse = []) {
  const smiths = active(posse).flatMap(alliesOf).filter((a) => here(a) && a.card === 'blacksmith');
  return smiths.flatMap((a) => {
    const source = allyNamed(a), damage = (a.upgrades || []).includes(6) ? 3 : 2, twice = (a.items || []).some((i) => cardIdOf(i) === 'forgesmiths_hammer');
    return [{ id: `ally ${a.uid}:0`, source, item: null, ask: `Use 1 Dark Stone: +${damage} Damage to one Hit`, damage, perHit: true, cost: { darkStone: 1 }, limit: 'turn', ...(twice && { max: 2 }) },
      { id: `ally ${a.uid}:1`, source, item: null, note: 'on his Map Tile, once per turn, Re-roll all To Hit rolls of 1 for an Attack.' }];
  });
}
/** Allies of the active Posse, with who hired them. */
export const posseAllies = (posse) => active(posse).flatMap((h) => alliesOf(h).map((ally) => ({ ally, owner: h, ownerId: idOf(h) })));
