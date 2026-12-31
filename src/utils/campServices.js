// The Trederran Camp: carries out the Daily Events, the Dark of Night, the Camp Hazards and the services.
//
// ctx = { heroes() -> active Heroes, get(id), set(id, patchOrFn), camp(), edit(fn) -> saved?, roll(n, sides, label), choose(title, labels) -> index or -1,
//   number(label, opts), grit(id, rolls) -> rolls, drawArtifact(world) -> { artifact } | null, me (Hero id, for services) }
import { FILLET_HELP } from '../data/tableHelp.js';
import { CAMP_DAILY, CAMP_HAZARDS, campLocation } from '../data/trederranCamp.js';
import { addFund, attachHere, attachPlaces, forGood, forNext, has, isTrederran, levelCost, levelOf, moveTrack, nightResult, spaceName, standing } from './camp.js';
import { planCard } from './cardPlan.js';
import { runPlan } from './runPlan.js';
import { ailments, chartResult, inflictPatch, isDead, killPatch, markCondition, maxGritOf, removeCondition, revivePatch, skillOf, skillTest } from './heroConditions.js';
import { appendPermanent, appendTemporary, normalizeConditionsObject } from './mergeConditions.js';
import { mutationsOf } from './conditionList.js';
import { newItem } from './items.js';
import { nextSideBag } from './sideBag.js';

const num = (v) => Number(v) || 0, sum = (l) => l.reduce((a, b) => a + b, 0), idOf = (h) => h.id || h.localId, nameOf = (h) => h.name || h.heroName || h.heroClass;
const uid = () => 'camp_' + (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}_${Math.random()}`);
const d = async (ctx, n, label, sides = 6) => (n > 0 ? (await ctx.roll(n, sides, label)).map(num) : []);
const d3 = async (ctx, label) => Math.ceil((await d(ctx, 1, label))[0] / 2);
const some = async (ctx, title, labels) => { for (let i = 0; i < 20; i++) { const n = await ctx.choose(title, labels); if (n >= 0) return n; } return 0; };
const stay = (patch) => (c) => ({ ...c, stay: { ...c.stay, ...(typeof patch === 'function' ? patch(c.stay) : patch) } });
const flags = (patch) => stay((s) => ({ flags: { ...s.flags, ...patch } }));

/** Reads card wording and does it for these Heroes. */
async function carry(ctx, log, ids, rules) {
  const heroes = ids.map((id) => ctx.get(id)).filter(Boolean);
  if (!heroes.length || !rules.length) return;
  const plan = planCard({ name: 'Trederran Camp', rules: rules.map((r) => 'Each Hero: ' + r) });
  const roll = (n, sides, label) => d(ctx, n, label, sides);
  const out = await runPlan({ plan, heroes, ui: { roll, rollTest: roll, choose: (title, labels) => ctx.choose(title, labels) }, picks: Object.fromEntries(plan.asks.map((a) => [a.id, 'each'])) });
  for (const { id, ...patch } of out.patches) ctx.set(id, patch);
  log.push(...out.lines, ...out.notes, ...out.draws.map((x) => `${x.name}: draw ${x.count} ${x.deck} card${x.count === 1 ? '' : 's'}.`));
}
/** A Skill test where the dice matter. Grit can Re-roll it. */
async function test(ctx, log, id, stat, target) {
  const hero = ctx.get(id), rules = skillTest(hero), n = Math.max(1, rules.dice(Math.max(1, skillOf(hero, stat))));
  let dice = await d(ctx, n, `${nameOf(hero)}: ${stat} ${target}+ test`);
  const hits = () => dice.map((x) => rules.result(x)).filter((x) => x >= target).length;
  if (!hits()) dice = await ctx.grit(id, dice);
  log.push(`${nameOf(hero)}: ${stat} ${target}+, rolled ${dice.join(', ')}. ${hits() ? 'Passed.' : 'Failed.'}`);
  return { dice, hits: hits(), passed: hits() > 0 };
}
const temp = (name, text, more = {}) => ({ id: uid(), name, type: 'Temporary', temporary: true, duration: 'nextAdventure', source: 'Trederran Camp', effects: {}, text, effectText: text, ...more });
const later = (ctx, id, entry) => ctx.set(id, (h) => ({ conditions: appendTemporary(h.conditions, entry) }));
const gain = (ctx, id, patch) => ctx.set(id, (h) => Object.fromEntries(Object.entries(patch).map(([k, n]) => [k, Math.max(0, num(h[k]) + n)])));
const maxUp = (ctx, id, pool, n) => ctx.set(id, (h) => { const max = Math.max(1, num(h['max' + pool] ?? 10) + n); return { ['max' + pool]: max, ['current' + pool]: Math.min(max, num(h['current' + pool] ?? max) + Math.max(0, n)) }; });

/* ---------------- Locations: Damage and Wrecked ---------------- */
const label = (id) => campLocation(id).name;
export async function randomLocation(ctx, not = []) {
  const list = standing(ctx.camp()).filter((id) => !not.includes(id));
  return list.length ? list[Math.floor(Math.random() * list.length)] : null;
}
export async function wreck(ctx, log, id) {
  if (!id) return;
  if (levelOf(ctx.camp(), 'expeditionSupplies') >= 4) {
    const [n] = await d(ctx, 1, `Expedition Supplies Level IV: the ${label(id)} is safe on 4+`);
    if (n >= 4) { log.push(`The ${label(id)} is safe (rolled ${n}).`); return; }
  }
  await ctx.edit((c) => ({ ...c, wrecked: { ...c.wrecked, [id]: Math.max(1, c.stay.n) }, damage: { ...c.damage, [id]: 0 } }));
  log.push(`The ${label(id)} is Wrecked.`);
}
export async function damage(ctx, log, id, n) {
  if (!id || !(n > 0)) return;
  await ctx.edit((c) => ({ ...c, damage: { ...c.damage, [id]: num(c.damage[id]) + n } }));
  const total = num(ctx.camp().damage[id]), [die] = await d(ctx, 1, `${label(id)}: ${total} Damage. Wrecked on ${Math.min(6, total)} or less`);
  log.push(`The ${label(id)} takes ${n} Damage (${total} in all). Rolled ${die}.`);
  if (die <= total) await wreck(ctx, log, id);
}
const shift = async (ctx, log, n) => { await ctx.edit(stay((s) => ({ track: moveTrack(s.track, n) }))); log.push(`The Dark of Night Track moves ${Math.abs(n)} space${Math.abs(n) === 1 ? '' : 's'} ${n < 0 ? 'back' : 'forward'}, to ${spaceName(ctx.camp().stay.track)}.`); };
const over = async (ctx, log) => { await ctx.edit(stay({ phase: 'over', visits: {} })); await ctx.edit((c) => ({ ...c, damage: {} })); log.push('The Camp Stay is over.'); };
/** "Prevent the first 3 Wounds" with the Enhanced Perimeter. */
const guarded = (ctx, n) => Math.max(0, n - (has(ctx.camp(), 'perimeter') ? 3 : 0));
const wounds = async (ctx, log, id, dice, title, guard) => { const n = sum(await d(ctx, dice, title)), left = guard ? guarded(ctx, n) : n; if (left < n) log.push('Enhanced Perimeter: the first 3 Wounds are prevented.'); if (left) await carry(ctx, log, [id], [`Take ${left} Wounds, ignoring Defense.`]); };

/* ---------------- Daily Events ---------------- */
const EVENTS = {
  async burrower(ctx, log, ids) {
    let ones = 0;
    for (const id of ids) {
      const h = ctx.get(id), n = num(h.currentCorruption) + mutationsOf(h).length, dice = await d(ctx, n, `${nameOf(h)}: Corruption Points and Mutations`), bad = dice.filter((x) => x === 1).length;
      ones += bad; log.push(`${nameOf(h)}: ${n ? 'rolled ' + dice.join(', ') : 'no dice to roll'}.`);
      if (bad) await carry(ctx, log, [id], [`Take ${sum(await d(ctx, bad, 'Horror Hits, D6 for each 1'))} Horror Hits that do 2 Sanity Damage each.`]);
    }
    if (ones > ids.length) await wreck(ctx, log, await randomLocation(ctx));
    await over(ctx, log);
  },
  async fire(ctx, log, ids) {
    let sixes = 0;
    for (const id of ids) {
      const h = ctx.get(id), i = await ctx.choose(`${nameOf(h)}: help fight the fire?`, [`Cunning ${skillOf(h, 'Cunning')}`, `Strength ${skillOf(h, 'Strength')}`, 'Stay back']);
      if (i !== 0 && i !== 1) continue;
      const t = await test(ctx, log, id, i ? 'Strength' : 'Cunning', 6), ones = t.dice.filter((x) => x === 1).length;
      sixes += t.hits;
      if (t.hits) { gain(ctx, id, { xp: 10 * t.hits }); log.push(`${nameOf(h)} gains ${10 * t.hits} XP.`); }
      if (ones) await carry(ctx, log, [id], [`Take ${sum((await d(ctx, ones, 'D3 Wounds for each 1')).map((x) => Math.ceil(x / 2)))} Wounds, ignoring Defense and Armor.`]);
    }
    const track = Math.max(0, ctx.camp().stay.track);
    if (sixes > track) { log.push(`${sixes} against ${track}: the fire is put out.`); return; }
    log.push(`${sixes} against ${track}: the fire reaches the ammo storage.`);
    for (const id of ids) {
      const h = ctx.get(id), bag = (h.sidebags?.items || []).flatMap((t) => Array(Math.max(0, num(t.qty ?? 1))).fill(t.name)), dice = await d(ctx, bag.length, `${nameOf(h)}: a D6 for each Side Bag Token`), lost = bag.filter((_, i) => dice[i] <= 2);
      for (const name of lost) ctx.set(id, (x) => ({ sidebags: nextSideBag(x, name, -1) }));
      if (bag.length) log.push(`${nameOf(h)} loses ${lost.length ? lost.join(', ') : 'nothing'}.`);
    }
    await wreck(ctx, log, await randomLocation(ctx));
  },
  async blackout(ctx, log) {
    const there = ctx.camp().built.includes('commandPost');
    await ctx.edit(flags(there ? { shut_commandPost: true } : { noBuild: true }));
    log.push(there ? 'The Command Post is closed for the rest of this Camp Stay.' : 'No Locations may be Unlocked or Leveled up for the rest of this Camp Stay.');
  },
  async auroras(ctx, log, ids) {
    for (const id of ids) for (const a of ailments(ctx.get(id), ['injury', 'madness'])) {
      const [n] = await d(ctx, 1, `${nameOf(ctx.get(id))}: ${a.name}`);
      if (n >= 6) ctx.set(id, (h) => removeCondition(h, a.kind, a) || {});
      log.push(`${nameOf(ctx.get(id))}, ${a.name}: rolled ${n}. ${n >= 6 ? 'Healed!' : 'Not Healed.'}`);
    }
  },
  async mischief(ctx, log, ids, deep) {
    // Each roll is for one Hero, so every result here still does what it says for all of them.
    if (deep) { log.push('More Mischief: already being rolled.'); return; }
    for (const id of ids) {
      if (ctx.camp().stay.phase === 'over') return;
      const roll = await d36(ctx, `${nameOf(ctx.get(id))}: Daily Event`), e = eventAt(roll);
      log.push(`${nameOf(ctx.get(id))} rolled ${roll}: ${e.name}. ${e.effect}`);
      await doEvent(ctx, log, e, id, true);
    }
  },
  async mine(ctx, log, ids) {
    const id = ids[Math.floor(Math.random() * ids.length)], h = ctx.get(id), i = await some(ctx, `${nameOf(h)} is standing on a Land Mine. Choose your test.`, [`Luck ${skillOf(h, 'Luck')}: draw D3 Loot, or an Injury`, `Cunning ${skillOf(h, 'Cunning')}: D6 x 10 XP, or Damage to every Location`]);
    const { passed } = await test(ctx, log, id, i ? 'Cunning' : 'Luck', 6);
    if (passed) await carry(ctx, log, [id], [i ? 'Gain D6 x 10 XP.' : `Draw ${await d3(ctx, 'D3 Loot cards')} Loot cards.`]);
    else if (i) for (const l of standing(ctx.camp())) await damage(ctx, log, l, 1);
    else await carry(ctx, log, [id], ['Roll once on the Injury Chart.']);
  },
  async dreams(ctx, log) {
    const noStone = standing(ctx.camp()).filter((id) => !num(ctx.camp().damage[id]) && levelCost(ctx.camp(), id)?.gold);
    await ctx.edit((c) => noStone.reduce((x, id) => addFund(x, 'level_' + id, { gold: 100 }), { ...c, damage: Object.fromEntries(Object.entries(c.damage).map(([k, n]) => [k, Math.max(0, num(n) - 1)])) }));
    log.push(noStone.length ? `$100 toward the next Level: ${noStone.map(label).join(', ')}.` : 'Every Location removes 1 Damage.');
  },
  async ambush(ctx, log, ids) {
    for (const id of ids) {
      const t = await test(ctx, log, id, 'Cunning', 5);
      if (t.passed) { gain(ctx, id, { xp: 10 * t.hits }); log.push(`${nameOf(ctx.get(id))} gains ${10 * t.hits} XP.`); } else { await wounds(ctx, log, id, 1, 'D6 Wounds, ignoring Defense', true); await damage(ctx, log, await randomLocation(ctx), await d3(ctx, 'D3 Damage to a Random Location')); }
    }
  },
  async patrol(ctx, log, ids) {
    for (const id of ids) {
      if (await ctx.choose(`${nameOf(ctx.get(id))}: search the craters? (Cunning 5+)`, ['Search', 'Stay in Camp']) !== 0) continue;
      const t = await test(ctx, log, id, 'Cunning', 5);
      if (t.hits) { const gold = 25 * sum(await d(ctx, t.hits, 'D6 x $25 for each 5+')); gain(ctx, id, { gold }); log.push(`${nameOf(ctx.get(id))} gains $${gold}.`); }
      if (t.dice.some((x) => x >= 6)) await carry(ctx, log, [id], ['Draw 1 Loot card.']);
      if (t.dice.includes(1)) { if (await some(ctx, `${nameOf(ctx.get(id))} rolled a 1. Choose one.`, ['Take 2D6 Sanity Damage, ignoring Willpower', 'Move the Dark of Night Track forward 1 space'])) await shift(ctx, log, 1); else await carry(ctx, log, [id], ['Take 2D6 Sanity Damage, ignoring Willpower.']); }
    }
  },
  async stranger(ctx, log, ids, deep, roller) {
    const [n] = await d(ctx, 1, 'A Stranger in Camp (no Re-rolls)');
    if (n <= 2) { for (const id of ids) later(ctx, id, temp('Lone Survivor', 'All Enemies have a free Elite ability. Every Hero may draw 1 extra Loot card at the end of each Fight.')); log.push(`Rolled ${n}: Lone Survivor. Next Adventure, all Enemies gain a free Elite ability, and every Hero may draw 1 extra Loot card at the end of each Fight.`); return; }
    if (n <= 5) { for (const id of ids) later(ctx, id, temp('Courier from Command', 'Whenever a Clue is found, add D3 Encounters to the Exploration Token. If the Mission is completed, roll a D6: on 1-3 draw 2 Gear cards, on 4-6 draw an Artifact.')); log.push(`Rolled ${n}: Courier from Command. Whenever a Clue is found next Adventure, add D3 Encounters. If you complete the Mission, each Hero rolls a D6: 1-3 draws 2 Gear cards, 4-6 an Artifact.`); return; }
    const id = roller || ids[await some(ctx, 'Rolled 6: a Shadowy Soldier called Bastos. Which Hero rolled the Daily Event?', ids.map((x) => nameOf(ctx.get(x))))], h = ctx.get(id);
    if (normalizeConditionsObject(h.conditions).permanent.some((c) => c?.id === 'camp_bastos')) { ctx.set(id, killPatch()); log.push(`Bastos has come to collect. ${nameOf(h)} is taken into the night, never to be heard from again.`); return; }
    if (await some(ctx, `${nameOf(h)}: Bastos offers a deal. If you ever roll this again, he takes your Hero away for good.`, ['Take the deal: D6 x 100 XP and D6 x $100', 'Refuse: a Spirit 6+ or Cunning 6+ test']) === 0) {
      await carry(ctx, log, [id], ['Gain D6 x 100 XP.', 'Gain D6 x $100.']);
      const text = 'If this Hero ever rolls Shadowy Soldier again, Bastos takes them away for good.';
      ctx.set(id, (x) => ({ conditions: appendPermanent(x.conditions, { id: 'camp_bastos', name: 'A Deal with Bastos', type: 'Permanent', source: 'Trederran Camp', effects: {}, text, effectText: text }) })); return;
    }
    const i = await some(ctx, `${nameOf(h)}: find a way out of it.`, [`Spirit ${skillOf(h, 'Spirit')}`, `Cunning ${skillOf(h, 'Cunning')}`]);
    await carry(ctx, log, [id], [(await test(ctx, log, id, i ? 'Cunning' : 'Spirit', 6)).passed ? 'Gain 50 XP.' : 'Gain D6+1 Corruption Points, ignoring Willpower.']);
  },
};
const living = (ctx) => ctx.heroes().filter((h) => !isDead(h)).map(idOf);
const eventAt = (roll) => CAMP_DAILY.find((e) => e.roll === num(roll));
const d36 = async (ctx, title) => { const [a, b] = await d(ctx, 2, title + ' (the first die is the 10s, the second the 1s)'); return a * 10 + b; };
async function doEvent(ctx, log, e, roller = null, deep = false) {
  const ids = living(ctx);
  if (e.stay) await ctx.edit(stay((s) => ({ flags: { ...s.flags, ...e.stay, ...(e.stay.surgery && { surgery: num(s.flags.surgery) + e.stay.surgery }), ...(e.stay.exorcise && { exorcise: num(s.flags.exorcise) + e.stay.exorcise }) } })));
  if (e.today) await ctx.edit(stay((s) => ({ today: { ...s.today, ...e.today, ...(e.today.price && { price: num(s.today.price) + e.today.price }) } })));
  if (e.track) await shift(ctx, log, e.track === 'D3' ? await d3(ctx, 'D3 spaces') : e.track);
  if (e.rules) await carry(ctx, log, ids, e.rules);
  if (e.heal) for (const id of ids) await carry(ctx, log, [id], [e.heal === 'Health' ? 'Heal D6 Wounds.' : 'Heal D6 Sanity.']);
  if (e.damageAll) for (const id of standing(ctx.camp())) await damage(ctx, log, id, e.damageAll);
  if (e.damageRandom) { const hit = []; for (let i = 0; i < e.damageRandom[0]; i++) { const id = await randomLocation(ctx, hit); hit.push(id); await damage(ctx, log, id, e.damageRandom[1]); } }
  if (e.run) await EVENTS[e.run](ctx, log, ids, deep, roller);
}
const toxic = (ctx, log, ids) => carry(ctx, log, ids, ['Take 1 Wound, ignoring Defense and Armor.', 'Take 1 Corruption Hit.']);
/** The start of a Day: what is still going on, then the Daily Event. Returns { event, log }. */
export async function runDaily(ctx, given = null) {
  const log = [];
  if (ctx.camp().stay.phase !== 'event') return null;
  if (!await ctx.edit(c => c.stay.phase === 'event' ? stay({ phase: 'visit' })(c) : null)) return null;
  if (ctx.camp().stay.flags.toxic) { log.push('Toxic Storm:'); await toxic(ctx, log, living(ctx)); }
  const event = eventAt(given || await d36(ctx, 'Trederran Camp Daily Event'));
  await ctx.edit(stay({ event: event.roll }));
  await doEvent(ctx, log, event);
  await ctx.edit(stay({ log }));
  return { event, log };
}

/* ---------------- The Dark of Night ---------------- */
async function hazard(ctx, log, n) {
  log.push(`Camp Hazard ${n}: ${CAMP_HAZARDS[n].name}.`);
  const ids = living(ctx);
  if (n === 1) for (const id of ids) {
    if ((await test(ctx, log, id, 'Cunning', 5)).passed) { gain(ctx, id, { xp: 25 }); await wounds(ctx, log, id, 1, `${nameOf(ctx.get(id))} gains 25 XP. D6 Wounds, ignoring Defense`, true); } else await carry(ctx, log, [id], ['Roll once on the Injury Chart.']);
  }
  if (n === 3) for (const id of ids) { const [x] = await d(ctx, 1, `${nameOf(ctx.get(id))}: D6-2 Poison markers`), poison = Math.max(0, x - 2); if (poison) later(ctx, id, temp('Toxic Gas Clouds', `Start with ${poison} Poison markers.`, { start: { poison } })); log.push(`${nameOf(ctx.get(id))} starts the next Adventure with ${poison} Poison markers.`); }
  if (n === 4) for (const id of ids) await carry(ctx, log, [id], ['Take D6 Horror Hits that do 2 Sanity Damage each.']);
  if (n === 5) await shift(ctx, log, 1);
  if (n === 6) { for (const id of ids.filter((x) => isTrederran(ctx.get(x)))) later(ctx, id, temp('National Pride', '+1 Max Strike.', { effects: { 'Max Strike': 1 } })); log.push('During the next Adventure, all Trederran Heroes are +1 Max Strike.'); }
  return n <= 2;
}
/** The end of a Day. Returns { dice, over, log }. */
export async function runNight(ctx) {
  const log = [], c = ctx.camp(), still = c.stay.today.noMove, track = still ? c.stay.track : moveTrack(c.stay.track, 1), n = Math.max(0, track);
  if (still) log.push('A good watch: the Track does not move today.');
  if (c.stay.phase !== 'visit') return null;
  if (!await ctx.edit(current => current.stay.phase === 'visit' ? stay({ track, phase: 'night' })(current) : null)) return null;
  const dice = await d(ctx, n, `The Dark of Night: space ${spaceName(track)}`);
  log.push(n ? `Space ${n}: rolled ${dice.join(', ')}.` : `Space ${spaceName(track)}: no dice to roll.`);
  const night = nightResult(ctx.camp(), dice);
  log.push(...night.notes);
  if (Object.keys(night.used).length) await ctx.edit(flags(night.used));
  let end = night.over;
  for (const h of night.hazards) end = await hazard(ctx, log, h) || end;
  if (end) { if (night.over) log.push('A 1 was rolled: the Darkness is too close.'); await over(ctx, log); } else await ctx.edit(stay({ phase: 'night' }));
  await ctx.edit(stay({ log }));
  return { dice, over: end, log };
}
/** Circling Grinthor Hounds: a Hero that visits a Location alone. */
export async function hounds(ctx, id) {
  const log = [];
  if (!(await test(ctx, log, id, 'Cunning', 5)).passed) await carry(ctx, log, [id], ['Take 2D6 Hits that do 1 Wound each.']);
  return log;
}

/* ---------------- Services ---------------- */
async function treat(ctx, log, id, pick, { mod, pool, lock }) {
  const [die] = await d(ctx, 1, `${pick.name}: roll on the chart (no Grit)`), total = Math.max(0, die + mod);
  log.push(`Rolled ${die}${mod ? ` ${mod > 0 ? '+' : ''}${mod} = ${total}` : ''}.`);
  if (total === 0) { ctx.set(id, killPatch()); log.push(pool === 'Sanity' ? 'Dead! Your Hero is lost to madness.' : 'Dead! Your Hero dies on the table.'); return; }
  if (total === 1) { maxUp(ctx, id, pool, -1); log.push(`${pick.name} is not Healed, and you lose 1 ${pool} permanently.`); return; }
  if (total <= 3) { log.push(`${pick.name} is not Healed.`); return; }
  ctx.set(id, (h) => removeCondition(h, pick.kind, pick) || {}); log.push(`${pick.name} is Healed!`);
  if (total >= 6) { maxUp(ctx, id, pool, 1); log.push(`Gain +1 ${pool}.`); }
}
const sideBet = (ctx, id, log) => { if (ctx.camp().stay.today.sideBets) { gain(ctx, id, { gold: 100 }); log.push('Side Bets: gain an extra $100.'); } };
/** Asked before anything is paid: returns what was chosen, or null to back out. */
export const ASK = {
  exorcise: (ctx, id) => pickAilment(ctx, id, ['madness'], 'Which Madness?'),
  surgery: (ctx, id) => pickAilment(ctx, id, ['injury', 'mutation'], 'Which Injury or Mutation?'),
  async letter(ctx) { const i = await ctx.choose('Write a Letter Home', ['Heal D6 Sanity', 'Remove 1 Corruption Point on 4+']); return i < 0 ? null : { i }; },
  async watch(ctx) {
    const n = await ctx.choose('Stand Watch: choose a number.', ['1', '2', '3', '4', '5', '6']), max = levelOf(ctx.camp(), 'expeditionSupplies') >= 2 ? 8 : 5;
    if (n < 0) return null;
    const dice = Math.floor(num(await ctx.number(`Roll how many dice? Up to ${max}.`, { min: 0, max, initial: max }))); return dice > 0 ? { n: n + 1, dice: Math.min(max, dice) } : null;
  },
  async fillet(ctx, id) { const gold = num(ctx.get(id).gold), bet = Math.floor(num(await ctx.number(`Bet how much? $25 to $${Math.min(200, gold)}`, { min: 0, max: Math.min(200, gold), step: 25, initial: Math.min(25, gold) }))); return bet >= 25 && bet <= Math.min(200, gold) ? { bet, cost: { gold: bet } } : null; },
  async sellStone(ctx, id) { const have = num(ctx.get(id).darkStone), n = Math.floor(num(await ctx.number(`Sell how many Dark Stone? You have ${have}.`, { min: 0, max: have, initial: have }))); return n > 0 && n <= have ? { n, cost: { darkStone: n } } : null; },
  async resurrect(ctx, id) {
    const dead = ctx.heroes().filter(isDead), i = await ctx.choose(dead.length ? 'Bring back which Hero?' : 'No Hero is dead.', dead.map((h) => `${nameOf(h)}: ${3 * Math.max(1, num(h.level))} Dark Stone`)), h = dead[i];
    return h ? { who: idOf(h), cost: { darkStone: 3 * Math.max(1, num(h.level)) } } : null;
  },
  async load(ctx) { const list = standing(ctx.camp()).filter((l) => levelCost(ctx.camp(), l)?.gold), i = await ctx.choose('Add D3 x $100 toward the next Level of which Location?', list.map(label)); return list[i] ? { at: list[i] } : null; },
  async chain(ctx) { const n = await ctx.number('How many Enemies did you kill during the last Adventure?', { min: 0, max: 99, initial: 0 }); return n == null ? null : { kills: num(n) }; },
  async cleanGun(ctx, id) { const h = ctx.get(id), guns = [...new Map([...Object.values(h.gear || {}), ...(h.inventory || [])].filter((i) => i?.name && [i.slot, ...(i.tags || [])].includes('Gun')).map((i) => [i.id, i])).values()], g = guns[await ctx.choose(guns.length ? 'Which Gun?' : 'You have no Gun.', guns.map((i) => i.name))]; return g ? { gun: g.name } : null; },
  async upgrade(ctx, id, entry) { const list = attachPlaces(ctx.get(id), entry.upgrade), i = await ctx.choose(`${entry.name}: forge it onto which Item? It is there for good.`, list.map((x) => x.name)); return list[i] ? { item: list[i].id, name: list[i].name } : null; },
};
async function pickAilment(ctx, id, kinds, title) {
  const list = ailments(ctx.get(id), kinds).filter((a) => !a.neverRemoved), i = await ctx.choose(list.length ? title : 'You have nothing they can treat here.', list.map((a) => a.name));
  return list[i] ? { pick: list[i] } : null;
}
/** Carries out a service that has been paid for. Returns the log. */
export async function runService(ctx, entry, asked = {}) {
  const id = ctx.me, log = [], c = ctx.camp(), me = () => ctx.get(id);
  switch (entry.run) {
    case 'exorcise': await treat(ctx, log, id, asked.pick, { mod: (levelOf(c, 'campfire') >= 4 ? 1 : 0) + num(c.stay.flags.exorcise), pool: 'Sanity' }); break;
    case 'surgery': await treat(ctx, log, id, asked.pick, { mod: (levelOf(c, 'fieldHospital') >= 4 ? 1 : 0) + num(c.stay.flags.surgery), pool: 'Health' }); break;
    case 'story': {
      const h = me(), rules = skillTest(h), n = Math.max(1, rules.dice(Math.max(1, skillOf(h, 'Lore')))), eight = ailments(h, ['injury', 'madness', 'mutation']).length > 0;
      const score = (l) => l.map((x) => rules.result(x)).reduce((s, x) => s + (x >= 6 ? 10 : x >= 5 ? 5 : 0), 0);
      let dice = await d(ctx, n - (eight ? 1 : 0), 'Lore 5+ test'); const big = eight ? await d(ctx, 1, 'Lore 5+ test: your D8', 8) : [];
      if (!score([...dice, ...big])) dice = await ctx.grit(id, dice);
      const xp = score([...dice, ...big]); gain(ctx, id, { xp: xp || -10 });
      log.push(`Rolled ${[...dice, ...big.map((x) => `${x} (D8)`)].join(', ')}. ${xp ? `Gain ${xp} XP.` : 'Failed: lose 10 XP.'}`); break;
    }
    case 'letter': {
      const h = me(), [n] = await d(ctx, 1, asked.i ? 'Remove 1 Corruption Point on 4+' : 'Heal D6 Sanity'), hurt = num(h.maxSanity ?? 10) - num(h.currentSanity ?? h.maxSanity ?? 10);
      const ok = asked.i ? n >= 4 && num(h.currentCorruption) > 0 : hurt > 0;
      if (ok) ctx.set(id, (x) => (asked.i ? { currentCorruption: Math.max(0, num(x.currentCorruption) - 1), xp: num(x.xp) + 10 } : { currentSanity: num(x.currentSanity ?? x.maxSanity) + Math.min(hurt, n), xp: num(x.xp) + 10 }));
      log.push(`Rolled ${n}. ${ok ? (asked.i ? 'Removed 1 Corruption Point' : `Healed ${Math.min(hurt, n)} Sanity`) + ' and gained 10 XP.' : 'Nothing was Healed or removed.'}`); break;
    }
    case 'hydra': {
      const rolls = []; for (let i = 0; i < 3; i++) { const [a, b] = await d(ctx, 2, `Mutation Chart, roll ${i + 1} of 3 (D66)`); rolls.push(chartResult(me(), 'Mutation', a * 10 + b)?.entry); }
      const list = rolls.filter(Boolean), pick = list[await some(ctx, 'Choose one Mutation to keep. It can never be removed.', list.map((m) => `${m.name}: ${m.effect || ''}`))] || list[0];
      if (!pick) { log.push('Roll 3 times on the Mutation Chart and keep one.'); break; }
      const before = num(me().currentCorruption), owed = me().mutations;
      ctx.set(id, (h) => ({ ...inflictPatch(h, 'Mutation', pick), currentCorruption: before, mutations: owed ?? [] }));
      const mine = ailments(me(), ['mutation']).find((m) => m.name === pick.name);
      if (mine) ctx.set(id, (h) => markCondition(h, 'mutation', mine, { neverRemoved: true, surgeryLocked: true, exorcismLocked: true, neverLocked: true }) || {});
      log.push(`You keep ${pick.name}. ${pick.effect || ''}`); break;
    }
    case 'glory': {
      let dice = await d(ctx, 3, 'Glory Dice'); const first = sum(dice);
      const pays = async (n, why) => { gain(ctx, id, { darkStone: n }); log.push(`${dice.join(' + ')} = ${sum(dice)}. ${why} You win ${n} Dark Stone.`); sideBet(ctx, id, log); };
      if (first === 18) { await pays(sum(await d(ctx, 2, 'Natural 18: 2D6 Dark Stone')), 'A natural 18!'); break; }
      while (sum(dice) < 18) {
        const fool = dice.length >= 7, i = await some(ctx, `${dice.join(' + ')} = ${sum(dice)}. Closest to 18 wins.`, ['Roll another die', `Stop at ${sum(dice)}`, ...(fool ? ['Trench Foot: stop for D6 Dark Stone'] : [])]);
        if (i === 2) { await pays((await d(ctx, 1, 'Trench Foot: D6 Dark Stone'))[0], 'Trench Foot!'); return log; }
        if (i === 1) break;
        dice = [...dice, ...await d(ctx, 1, 'Glory Dice: one more')];
      }
      const n = { 16: 1, 17: 2, 18: 6 }[sum(dice)];
      if (n) await pays(n, sum(dice) === 16 ? 'You break even.' : 'Well played.'); else log.push(`${dice.join(' + ')} = ${sum(dice)}. ${sum(dice) > 18 ? 'Bust!' : 'Too low.'} You lose.`); break;
    }
    case 'fillet':
      if (await some(ctx, `5 Finger Fillet\n\nPlay it now:\n${FILLET_HELP.steps.slice(1, 6).map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\nHow did it go?`, ['I won', 'I lost']) === 0) { gain(ctx, id, { gold: 2 * asked.bet, xp: 10 }); log.push(`You win $${2 * asked.bet} and gain 10 XP.`); sideBet(ctx, id, log); }
      else { log.push(`You lose your Bet of $${asked.bet}.`); await carry(ctx, log, [id], ['Take D3 Wounds, ignoring Defense and Armor.', 'Gain 5 XP.']); } break;
    case 'ukulele': for (const h of living(ctx)) await carry(ctx, log, [h], ['Heal D6 Wounds.']); break;
    case 'watch': {
      const dice = await d(ctx, asked.dice, `Stand Watch: your number is ${asked.n}`); let bad = dice.filter((x) => x === asked.n).length; const good = dice.length - bad;
      log.push(`Your number is ${asked.n}. Rolled ${dice.join(', ')}.`);
      if (good) { gain(ctx, id, { gold: 25 * good }); log.push(`Gain $${25 * good}.`); }
      if (dice.length >= 5 && !bad && levelOf(c, 'expeditionSupplies') >= 2) { await ctx.edit(stay((s) => ({ today: { ...s.today, noMove: true } }))); log.push('A quiet night: the Dark of Night Track does not move today.'); }
      if (bad && has(c, 'vigilant')) { bad--; log.push('Vigilant Watch: the first one is ignored.'); }
      if (bad) await wounds(ctx, log, id, bad, 'D6 Wounds for each', true); break;
    }
    case 'resurrect': { ctx.set(asked.who, (h) => revivePatch(h, num(h.maxHealth) || 1)); if (maxGritOf(ctx.get(asked.who)) > 1) ctx.set(asked.who, (h) => ({ conditions: appendPermanent(h.conditions, { ...forGood(entry), id: uid(), camp: null, name: 'Brought Back', effects: { Grit: -1 }, text: '-1 Max Grit.', effectText: '-1 Max Grit.' }) })); log.push(`${nameOf(ctx.get(asked.who))} is back, with -1 Max Grit (minimum 1).`); break; }
    case 'ancestors': { const [n] = await d(ctx, 1, 'Heal D3 Sanity'), heal = Math.ceil(n / 2); ctx.set(id, (h) => ({ xp: num(h.xp) + 10, currentSanity: Math.min(num(h.maxSanity ?? 10), num(h.currentSanity ?? h.maxSanity) + heal), currentCorruption: Math.max(0, num(h.currentCorruption) - 1) })); log.push(`Gain 10 XP, Heal ${heal} Sanity, and remove 1 Corruption Point.`); break; }
    case 'load': { const n = 100 * await d3(ctx, 'D3 x $100'), was = levelOf(ctx.camp(), asked.at); await ctx.edit((x) => addFund(x, 'level_' + asked.at, { gold: n })); log.push(`$${n} goes toward the ${label(asked.at)}.${levelOf(ctx.camp(), asked.at) > was ? ' It gains a Level!' : ''}`); break; }
    case 'chain': {
      const [n] = await d(ctx, 1, 'Vengeance Chain: D8', 8), ok = n < asked.kills, old = normalizeConditionsObject(me().conditions).permanent.find((x) => x?.camp === entry.id), count = num(old?.trophies) + 1;
      if (ok) ctx.set(id, (h) => { const all = normalizeConditionsObject(h.conditions), text = `${count} Troph${count === 1 ? 'y' : 'ies'}: +${count} Sanity.`; return { conditions: { ...all, permanent: [...all.permanent.filter((x) => x?.camp !== entry.id), { ...forGood(entry), name: 'Vengeance Chain', trophies: count, effects: { Sanity: count }, text, effectText: text }] } }; });
      log.push(`Rolled ${n} against ${asked.kills} kills. ${ok ? `Trophy ${count} is on your Vengeance Chain.` : 'No Trophy.'}`); break;
    }
    case 'tinker': {
      const dice = await d(ctx, Math.min(8, num(me().darkStone)), 'Tinker: a D6 for each Dark Stone'), n = dice.filter((x) => x >= 6).length;
      if (!dice.length) { log.push('You have no Dark Stone.'); break; }
      log.push(`Rolled ${dice.join(', ')}.`); if (n) { gain(ctx, id, { darkStone: -n }); log.push(`Discard ${n} Dark Stone and draw ${n} Scavenge card${n === 1 ? '' : 's'}. Any Darkness, Growing Dread or Depth Event waits for the start of the next Adventure.`); } break;
    }
    case 'briefing': {
      const { passed } = await test(ctx, log, id, 'Cunning', 4), both = levelOf(c, 'commandPost') >= 3;
      if (passed) { const text = `For each Clue found, gain 1 Strike ${both ? 'and' : 'or'} Recover a Grit on the D6 roll of 4+.`; later(ctx, id, forNext(entry, uid(), { text, effectText: text })); log.push('Next Adventure: ' + text); } break;
    }
    case 'cleanGun': { const text = `The first Attack you make with your ${asked.gun} is +1 Damage on all of its Hits.`; later(ctx, id, forNext(entry, uid(), { text, effectText: text })); log.push('Next Adventure: ' + text); break; }
    case 'requisition': {
      const union = ctx.heroes().filter((h) => isTrederran(h) && h.selectedFaction?.name === 'The Union').length >= 2, found = [];
      for (let i = 0; i < (union ? 2 : 1); i++) { const a = (await ctx.drawArtifact('Trederra'))?.artifact; if (a) found.push(a); }
      if (!found.length) { log.push('Draw a Trederran Artifact. It costs double its Gold value, or $100.'); break; }
      const price = (a) => 2 * num(a.value) || 100, i = await ctx.choose(found.map((a) => `${a.name}\n${[].concat(a.effects || []).filter((t) => typeof t === 'string').join(' ')}`).join('\n\n'), [...found.map((a) => `Buy ${a.name}: $${price(a)}`), 'No thanks']), a = found[i];
      log.push(`Drew ${found.map((x) => x.name).join(' and ')}.`);
      if (!a) break;
      if (num(me().gold) < price(a)) { log.push(`You cannot afford $${price(a)}. Another Hero at the Command Post may buy it: the DM can hand it over.`); break; }
      ctx.set(id, (h) => ({ gold: num(h.gold) - price(a), inventory: [...(h.inventory || []), newItem(a)] })); log.push(`You buy ${a.name} for $${price(a)}.`); break;
    }
    case 'sellStone': { const dice = await d(ctx, asked.n, 'D6 x $25 for each shard'), gold = 25 * sum(dice); gain(ctx, id, { gold }); log.push(`Rolled ${dice.join(', ')}. Sold ${asked.n} Dark Stone for $${gold}.`); break; }
    case 'cleanse': ctx.set(id, (h) => ({ currentCorruption: Math.max(0, num(h.currentCorruption) - 1) })); log.push('Remove 1 Corruption Point.'); break;
    default: log.push(entry.text.join(' '));
  }
  return log;
}
/** What a purchase puts on the Hero, for the entries that need no dice. Null for services. */
export function goodsPatch(hero, entry, asked, make) {
  if (entry.token) return { sidebags: nextSideBag(hero, entry.token, 1) };
  if (entry.item) return { inventory: [...(hero.inventory || []), newItem(entry.item)] };
  if (entry.upgrade) return attachHere(hero, entry.upgrade, asked.item);
  return make ? make(hero) : null;
}
