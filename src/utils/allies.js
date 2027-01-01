// Allies are saved on the Hero who hired them:
//   (specialty: a Specialty card id. startRoll: 'weak' or 'sharp', what a Mutant Blacksmith or Artisan rolled. once: { sidekick, lucky } used this Adventure.)
//   allies: [{ uid, card, kind: 'basic' | 'advanced', name, health, sanity, corruption, grit, xp,
//     upgrades: [1-6], mutations: [1-6], items, darkStone, tokens, free, veteran, dead, over, own }]
// `over`: his Adventure is done, and he stays only if he is paid again.
import { ALLIES } from '../data/charts/henchmanChart.js';
import { ALLY_CARDS, ALLY_SPECIALTIES, ALLY_WEAPONS } from '../data/allies.js';
import { cardIdOf } from './items.js';
import { calculateCurrentStats } from './calculateStats.js';
import { bagOf } from './itemCatalog.js';
import { hasKeyword } from './keywords.js';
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
export const specialtyOf = (a) => ALLY_SPECIALTIES.find((s) => s.id === a?.specialty && s.card === a.card) || null;
export const specialtiesFor = (card) => ALLY_SPECIALTIES.filter((s) => s.card === card);
const START = { weak: { name: 'Hideous Mutations', text: 'He is -5 Health.', health: -5 }, ronin: { name: 'Hideous Mutations', text: 'He is Defense 4+, with +3 Health.', health: 3, set: { Defense: '4+' } }, sharp: { name: 'Master Craftsman', text: 'He is Melee To Hit 4+.', set: { 'Melee To-Hit': '4+' } } };
const ownedUpgrades = (a) => (a.upgrades || []).map((n) => ALLY_CARDS[a.card]?.upgrades?.chart[n - 1]).filter(Boolean);
const ownedMutations = (a) => (a.mutations || []).map((n) => ALLY_CARDS[a.card]?.mutations?.chart[n - 1]).filter(Boolean);
export const traitsOf = (a) => [...(specialtyOf(a) ? [{ ...specialtyOf(a), from: 'Specialty' }] : []), ...(START[a.startRoll] ? [{ ...START[a.startRoll], from: 'Specialty' }] : []), ...ownedUpgrades(a).map((t) => ({ ...t, from: 'Upgrade' })), ...ownedMutations(a).map((t) => ({ ...t, from: 'Mutation' }))];

/** His numbers now, with Upgrades, Mutations, and what Heroes in the Posse give every Ally. */
export function allyNumbers(ally, posse = []) {
  const side = sideOf(ally), camp = active(posse).flatMap((h) => h.conditions?.permanent || []).find((c) => c?.allies?.[ally.card] && !c.removed), traits = [...traitsOf(ally), ...(camp ? [{ name: 'Elite Allies', ...camp.allies[ally.card], from: 'Camp' }] : [])], n = (ally.upgrades || []).length - num(ally.freeUpgrades), up = side.chart || {}, times = ally.veteran ? 2 : 1;
  const aura = active(posse).reduce((sum, h) => sum + ((h.upgradeTree || []).some((s) => s?.name === 'Inspiring Figure') ? 1 : 0)
    + (Object.values(h.gear || {}).some((g) => g?.name === 'Impressive Helmet') ? 1 : 0), 0);
  const stats = { ...side.stats };
  for (const t of traits) Object.assign(stats, t.set);
  for (const t of traits) for (const [k, v] of Object.entries(t.stats || {})) stats[k] = num(stats[k]) + v;
  for (const t of traits) for (const [k, v] of Object.entries(t.perMutation || {})) stats[k] = num(stats[k]) + v * (ally.mutations || []).length;
  const twisted = traits.reduce((s, t) => s + num(t.healthPerMutation), 0) * (ally.mutations || []).length;
  for (const t of traits) if (t.last) Object.assign(stats, t.set);
  if (Number.isFinite(Number(stats.Move))) stats.Move = Math.max(0, stats.Move);
  const plus = (k) => traits.reduce((s, t) => s + num(t[k]), 0), load = { weight: 0, darkStone: 0, tokens: 0, ...side.carry };
  for (const t of traits) for (const [k, v] of Object.entries(t.carry || {})) load[k] += v;
  const special = traits.find((t) => t.from === 'Specialty' && t.weapons), dropped = traits.map((t) => t.dropWeapon), basic = traits.some((t) => t.noWeapon) ? [] : special ? special.weapons : side.weapons || [ally.swapped && side.swap ? side.swap : side.weapon].filter(Boolean);
  const weapons = [...basic.filter((w) => !dropped.includes(w)), ...traits.map((t) => t.addWeapon).filter(Boolean)];
  return { stats, health: Math.max(1, num(side.health) * times + n * num(up.health) + plus('health') + twisted + aura), sanity: Math.max(1, num(side.sanity) * times + n * num(up.sanity) + plus('sanity') + aura),
    resistance: Math.max(num(side.resistance) && 1, num(side.resistance) + plus('resistance')), grit: traits.reduce((s, t) => s + num(t.grit), 0), crits: traits.some((t) => t.crits),
    rangedCrits: traits.some((t) => t.rangedCrits), weapons, weapon: weapons[0] || null, keywords: [...new Set([...side.keywords, ...traits.flatMap((t) => t.keywords || [])])],
    scavenge: Math.max(num(side.scavenge), ...traits.map((t) => num(t.scavenge))), kick: traits.some((t) => t.noKick) ? 0 : Math.max(num(side.kick), ...traits.map((t) => num(t.kick))), kicks: Math.max(1, ...traits.map((t) => num(t.kicks))), lazy: plus('lazy'),
    checks: !!side.checks && !traits.some((t) => t.noCheck),
    carry: { ...load, ...(traits.some((t) => t.noItems) && { weight: 0 }) } };
}

/* ---------------- Hiring ---------------- */
export function hirePrice(ally, hero) {
  const base = num(sideOf(ally).cost) * (ally.veteran ? 2 : 1) + num(specialtyOf(ally)?.cost);
  return (hero?.upgradeTree || []).some((s) => s?.name === 'Standing Army') ? toFive(base / 2) : base;
}
/** Why the rules do not allow one more, or ''. */
export function hireProblem(posse, card, kind, { hero = null, specialty = null } = {}) {
  const all = active(posse).flatMap(alliesOf).filter(here), limit = ALLY_CARDS[card]?.[kind]?.limit;
  const per = ALLY_CARDS[card]?.[kind]?.per || 'Posse', near = per === 'Hero' ? alliesOf(hero).filter(here) : all;
  if (limit && near.filter((a) => a.card === card && a.kind === kind).length >= limit) return `Limit ${limit} ${kind === ADVANCED ? 'Advanced' : 'Basic'} ${ALLY_CARDS[card].name} per ${per}.`;
  const only = ALLY_CARDS[card]?.only, total = ALLY_CARDS[card]?.[kind]?.total;
  if (only && hero && !only.some((k) => hasKeyword(hero, k) || new RegExp(k, 'i').test(`${hero.heroClass} ${hero.selectedFaction?.name || ''}`))) return `Only for ${only.join(' or ')} Heroes.`;
  if (total && all.filter((a) => a.card === card && a.kind === kind).length >= total) return `Limit ${total} Basic ${ALLY_CARDS[card].name} in the Hero Party.`;
  const extra = kind === ADVANCED && specialtyOf({ card, specialty });
  if (extra?.needs && !active(posse).some((h) => hasKeyword(h, extra.needs))) return `${extra.name} needs ${extra.needs === 'Outlaw' ? 'an' : 'a'} ${extra.needs} Hero in the Posse.`;
  if (extra?.limit && all.filter((a) => a.specialty === specialty).length >= extra.limit) return `Limit ${extra.limit} ${extra.name} per Posse.`;
  if (kind === ADVANCED && active(posse).length + all.filter((a) => a.kind === ADVANCED).length >= 8) return 'The Posse can have 8 models at most, Heroes and Allies together.';
  return '';
}
/** spec: { card, kind, veteran, free, own, name }. price is what is really paid. */
export function hire(hero, spec, price, posse, id = uid()) {
  if (!hero || !(price >= 0) || num(hero.gold) < price) return null;
  const ally = { uid: id, card: spec.card || null, kind: spec.kind, name: String(spec.name || '').trim().slice(0, 40), xp: 0, corruption: 0, upgrades: [], mutations: [], items: [], darkStone: 0, tokens: [],
    ...(spec.own && { own: spec.own }), ...(spec.free && { free: true }), ...(spec.veteran && { veteran: true }), ...(spec.specialty && spec.kind === ADVANCED && { specialty: spec.specialty, tokens: [...(specialtyOf(spec)?.tokens || [])] }) };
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
  // Immune to Sanity Damage.
  if (sideOf(ally).noSanity || traitsOf(ally).some((t) => t.noSanity)) next.sanity = ally.sanity;
  return next.health <= 0 || next.sanity <= 0 ? { ...next, health: Math.max(0, next.health), sanity: Math.max(0, next.sanity), dead: true } : next;
}
export const mutationDue = (ally, n) => ally.kind === ADVANCED && !ally.dead && n.resistance > 0 && num(ally.corruption) >= n.resistance;
/** More Health or Sanity raises what he has now too. Less only lowers it to the new top. */
function grown(before, after) {
  const was = allyNumbers(before), now = allyNumbers(after), pool = (k) => { const top = now[k], more = top - was[k]; return Math.min(top, num(after[k]) + Math.max(0, more)); };
  return { ...after, health: pool('health'), sanity: pool('sanity') };
}
/** The first roll of a Mutant Blacksmith or Mutant Ronin (D6-2), or Dark Stone Artisan (D6+2). */
export function startRoll(ally, die) {
  const kind = specialtyOf(ally)?.start;
  if (!kind || ally.started) return null;
  const at = kind === 'mutation' ? die - 2 : die + 2, base = { ...ally, started: true };
  if (kind === 'mutation') return at < 1 ? grown(ally, { ...base, startRoll: ally.card === 'ronin' ? 'ronin' : 'weak' }) : { ...mutate(base, at), corruption: num(ally.corruption) };
  if (at > 6) return { ...base, startRoll: 'sharp' };
  const next = { ...base, upgrades: [...(ally.upgrades || []), at], freeUpgrades: num(ally.freeUpgrades) + 1 };
  return { ...next, grit: num(ally.grit) + allyNumbers(next).grit - allyNumbers(ally).grit };
}
/** A Stray Dog or Wild Monkey spends Ally XP and is a normal one. */
export function growUp(ally) {
  const cost = specialtyOf(ally)?.grows;
  if (!cost || ally.dead || num(ally.xp) < cost) return null;
  const { specialty, ...rest } = ally;
  return grown(ally, { ...rest, xp: ally.xp - cost });
}
/** Sidekick: his own Revive Token. */
export function reviveSelf(ally) {
  if (!traitsOf(ally).some((t) => t.sidekick) || ally.once?.sidekick) return null;
  const { dead, ...rest } = ally, n = allyNumbers(ally);
  return { ...rest, health: n.health, sanity: n.sanity, once: { ...ally.once, sidekick: true } };
}
/** Fused with Load: one D6 for each Item, then each Token, then each Dark Stone. 1 or 2 discards it. */
export const loadCount = (a) => (a.items || []).length + (a.tokens || []).length + num(a.darkStone);
export function fuse(ally, dice) {
  if (dice.length !== loadCount(ally)) return null;
  const kept = [...dice].map((d) => d > 2), take = (list) => list.filter(() => kept.shift());
  const items = take(ally.items || []), tokens = take(ally.tokens || []);
  return { ...ally, items, tokens, darkStone: kept.filter(Boolean).length };
}
/** The same Mutation twice turns him into a pile of goo. */
export function mutate(ally, die) {
  const had = (ally.mutations || []).includes(die), was = allyNumbers(ally).grit;
  const swap = sideOf(ally).warps?.chart[die - 1]?.replaces;
  const next = { ...ally, corruption: 0, mutations: had ? ally.mutations : [...(ally.mutations || []).filter((m) => m !== swap), die] };
  // A Trench Soldier with two Mutations turns into a Trench Mutant.
  const turns = ALLY_CARDS[ally.card]?.becomes;
  if (!had && turns && next.mutations.length >= turns.mutations) next.card = turns.card;
  return had ? { ...next, health: 0, dead: true } : grown(ally, { ...next, grit: num(ally.grit) + allyNumbers(next).grit - was });
}
export function levelUp(ally, die) {
  const up = sideOf(ally).chart;
  if (!up || num(ally.xp) < up.xp || (ally.upgrades || []).includes(die) || !up.chart[die - 1]) return null;
  const was = allyNumbers(ally).grit, next = { ...ally, xp: ally.xp - up.xp, upgrades: [...(ally.upgrades || []), die], health: num(ally.health), sanity: num(ally.sanity) };
  return grown(ally, { ...next, grit: num(ally.grit) + allyNumbers(next).grit - was });
}

/* ---------------- What he carries ---------------- */
const weigh = (it) => num(it?.weight);
export const carried = (ally) => ({ weight: (ally.items || []).reduce((s, i) => s + weigh(i), 0), darkStone: num(ally.darkStone), tokens: (ally.tokens || []).length });
/** Tokens from his Specialty may not be exchanged. */
export const fixedToken = (ally, name) => (ally.tokens || []).filter((t) => t === name).length <= (specialtyOf(ally)?.tokens || []).filter((t) => t === name).length;
const gun = (item) => item?.slot === 'Gun' || (item?.tags || []).includes('Gun');
export const canCarry = (ally, n, item) => !(n.carry.one && (ally.items || []).length + (ally.tokens || []).length) && !(gun(item) && traitsOf(ally).some((t) => t.noGuns)) && carried(ally).weight + weigh(item) <= n.carry.weight && n.carry.weight > 0;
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
  const patch = changeAlly(hero, id, (a) => (!a.dead && carried(a).tokens < allyNumbers(a).carry.tokens && !(allyNumbers(a).carry.one && (a.items || []).length) ? { ...a, tokens: [...(a.tokens || []), name] } : null));
  return patch && { ...patch, ...bag(hero, name, -1) };
}
export function takeToken(hero, id, at, used) {
  let name = null;
  const patch = changeAlly(hero, id, (a) => { name = a.tokens?.[at]; return name && (used || !fixedToken(a, name)) ? { ...a, tokens: a.tokens.filter((_, i) => i !== at) } : null; });
  return patch && { ...patch, ...(!used && bag(hero, name, 1)) };
}
/** He goes. What he carried goes back to the Hero. */
export function dismiss(hero, id) {
  const ally = alliesOf(hero).find((a) => a.uid === id);
  if (!ally) return null;
  let next = hero;
  const mine = [...(specialtyOf(ally)?.tokens || [])], back = (ally.tokens || []).filter((t) => { const i = mine.indexOf(t); if (i < 0) return true; mine.splice(i, 1); return false; });
  for (const name of back) next = { ...next, ...bag(next, name, 1) };
  return { allies: hero.allies.filter((a) => a !== ally), ...(ally.items?.length && { inventory: [...(hero.inventory || []), ...ally.items] }),
    ...(ally.darkStone && { darkStone: num(hero.darkStone) + num(ally.darkStone) }), ...(back.length && { sidebags: next.sidebags, sideBag: null, sideBagTokens: null }) };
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
  const { free, dead, over, once, ...rest } = ally;
  if (specialtyOf(ally)?.tokens) rest.tokens = [...specialtyOf(ally).tokens, ...(ally.tokens || []).filter((t) => !specialtyOf(ally).tokens.includes(t))];
  return { gold: num(hero.gold) - cost, ...changeAlly(hero, id, () => (dead ? { ...ready(rest, posse), corruption: 0 } : { ...rest, grit: allyNumbers(rest).grit })) };
}
/** End of an Adventure: 1 Ally XP for an Advanced Ally who lived through a successful one. Basic Allies are done. */
export function endAllies(hero, success) {
  if (!alliesOf(hero).length) return null;
  // What a Basic Pack Mule carries goes back to the Hero before it leaves.
  let now = hero;
  for (const a of hero.allies) if (a.kind !== ADVANCED) now = { ...now, ...dismiss(now, a.uid) };
  const back = Object.fromEntries(['inventory', 'darkStone', 'sidebags', 'sideBag', 'sideBagTokens'].filter((k) => now[k] !== hero[k]).map((k) => [k, now[k]]));
  return { ...back, allies: now.allies.map((a) => {
    if (!here(a)) return a;
    const { attackUses, markers, used, once, ...rest } = a;
    return { ...rest, grit: allyNumbers(rest).grit, xp: num(a.xp) + (success ? 1 : 0), ...((a.free || sideOf(a).each) && { over: true }) };
  }) };
}

/* ---------------- In a Fight ---------------- */
export const fighterId = (ally) => 'ally:' + ally.uid;
export const isAllyId = (id) => String(id || '').startsWith('ally:');
/** The Ally as the attack and Defense code sees him: a small Hero with his own weapon and what he carries. */
export function fighter(ally, posse = []) {
  const n = allyNumbers(ally, posse), side = sideOf(ally), weapons = n.weapons.map((id) => ALLY_WEAPONS.find((w) => w.id === id)).filter(Boolean), gear = {};
  weapons.forEach((w, i) => { gear[i ? 'Off Hand' : 'Main Hand'] = { ...w, id: `${w.id}::${ally.uid}${i || ''}`, cardId: w.id }; });
  if (weapons.length === 1 && weapons[0].twoHanded) gear['Off Hand'] = gear['Main Hand'];
  // Animals carry Items but do not use them.
  if (!side.onlyCarries) (ally.items || []).forEach((it, i) => { const slot = ['Gun', 'Hand Weapon'].includes(it.slot) && !gear[it.slot] ? it.slot : `Carried ${i + 1}`; gear[slot] = it; });
  const base = { id: fighterId(ally), name: allyNamed(ally), heroClass: 'Ally', isAlly: true, allyCrits: n.crits, allyRangedCrits: n.rangedCrits, allyTraits: traitsOf(ally).filter((t) => t.effects), level: 1, keywords: n.keywords, stats: { ...n.stats, Health: n.health, Sanity: n.sanity, Grit: n.grit }, gear, inventory: [],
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
/** Extra Scavenge dice from the best Faithful Dog, or null: { dice, text }. */
export function scavengeHelp(posse = []) {
  const dogs = active(posse).flatMap(alliesOf).filter((a) => here(a) && allyNumbers(a).scavenge);
  if (!dogs.length) return null;
  const best = dogs.sort((a, b) => allyNumbers(b).scavenge - allyNumbers(a).scavenge)[0], dice = allyNumbers(best).scavenge;
  return { dice, text: `${allyNamed(best)}: roll ${dice} extra ${dice === 1 ? 'die' : 'dice'} to Scavenge${best.kind !== ADVANCED ? '' : dice > 1 ? ' on the same Map Tile, or 1 on an adjacent one' : ' on the same or an adjacent Map Tile'}.` };
}
/** An Ashigaru Conscript may trade his Spear for a Rifle, and back. */
export const swapWeapon = (ally) => (sideOf(ally).swap ? { ...ally, swapped: !ally.swapped } : null);
/** Henchmen who can Check it Out, for the DM. */
export const scouts = (posse) => posseAllies(posse).filter(({ ally }) => here(ally) && allyNumbers(ally).checks);
/** His Exploration Chart roll: a Second Head rolls 3 dice and drops the lowest, Caution adds 1. */
export function checkRoll(ally, dice) {
  const traits = traitsOf(ally), kept = [...dice].sort((a, b) => b - a).slice(0, 2), bonus = traits.reduce((n, t) => n + num(t.checkBonus), 0);
  return { total: Math.min(12, kept[0] + kept[1] + bonus), bonus, dropped: dice.length - 2 };
}
export const checkDice = (ally) => 2 + (traitsOf(ally).some((t) => t.extraDie) ? 1 : 0);
/** Allies of the active Posse, with who hired them. */
export const posseAllies = (posse) => active(posse).flatMap((h) => alliesOf(h).map((ally) => ({ ally, owner: h, ownerId: idOf(h) })));
