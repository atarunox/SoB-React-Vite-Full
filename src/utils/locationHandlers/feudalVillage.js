// The Feudal Village: carries out the Location Events and the services printed on its boards.
//
// ctx = { shopId, getHero(), updateHero(patchOrFn), getOther(id), updateOther(id, patchOrFn), heroesHere() [ids],
//   roll(n, sides, label), promptChoice(title, options) -> index or -1, promptNumber(label, opts), gritReroll(rolls) -> rolls,
//   flags (today, this Location), setFlags(patch), stay(key), setStay(key, value) (the whole Town Stay), size, typeId,
//   close(), destroyRandom(), track(n), skipTownEvent(), hazardMod(n), endVisit(), fleeTown(), drawArtifact(world), drawGear() }
// Services return { used, log }. `used` is false when nothing was paid or rolled.
import { feudalEntry, feudalLocation } from '../../data/townLocations/FeudalVillage/index.js';
import { PACHINKO, VILLAGE_SIZES } from '../../data/townLocations/FeudalVillage/expanded.js';
import { FEUDAL_EVENT_RULES } from './feudalVillageEvents.js';
import { planCard } from '../cardPlan.js';
import { runPlan } from '../runPlan.js';
import { addKeyword, hasKeyword } from '../keywords.js';
import { ailments, killPatch, markCondition, maxGritOf, owePatch, removeCondition, revivePatch, skillOf, skillTest, isDead } from '../heroConditions.js';
import { appendPermanent, appendTemporary, normalizeConditionsObject } from '../mergeConditions.js';
import { calculateCurrentStats } from '../calculateStats.js';
import { equippedItems, newItem } from '../items.js';
import { applyUpgrade, canAcceptUpgrade } from '../upgradeSlots.js';
import { nextSideBag, tokenGrant } from '../sideBag.js';
import { wastesTools } from './blastedWastesServices.js';

const num = (v) => Number(v) || 0;
const sum = (l) => l.reduce((a, b) => a + b, 0);
const stop = (...log) => ({ used: false, log });
const done = (log) => ({ used: true, log });
const PERIL = [3, 3, 4, 4, 5, 6];
const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}_${Math.random()}`;
const levelOf = (h) => Math.max(1, num(h?.level));

/** Today's printed price: "+$100", "-$50 (minimum $25)", half off, and 1 less Dark Stone. Only changes what costs something. */
export function villagePrice(cost, flags = {}, { holy = false, shopId } = {}) {
  if (cost == null || typeof cost === 'string') return cost;
  const was = typeof cost === 'object' ? cost : { gold: cost }, next = { ...was };
  if (num(was.gold) > 0) {
    if (flags.priceAdd) next.gold = Math.max(Math.min(num(was.gold), flags.priceMin ?? 0), num(was.gold) + flags.priceAdd);
    if (flags.half) next.gold = Math.ceil(num(next.gold) / 10) * 5;
  }
  if (flags.stoneLess && num(was.darkStone) > 0) next.darkStone = Math.max(0, num(was.darkStone) - (holy ? 2 : 1));
  if (shopId === 'teaHouse' && flags.half && num(was.darkStone) > 0) next.darkStone = Math.ceil(num(was.darkStone) / 2);
  return typeof cost === 'object' ? next : next.gold;
}

/** Keyword Only entries: null when the Hero may use it, or why not. */
export function onlyBlock(hero, entry) {
  if (entry?.notFor && hasKeyword(hero, entry.notFor)) return `Not available to ${entry.notFor} Heroes.`;
  return entry?.only && !entry.only.some((k) => hasKeyword(hero, k)) ? `${entry.only.join(' or ')} Heroes only.` : null;
}

/** A choice that has to be made: Cancel asks again. */
async function must(ctx, title, options) { for (let i = 0; i < 20; i++) { const n = await ctx.promptChoice(title, options); if (n >= 0) return n; } return 0; }
const temp = (name, text, extra = {}) => ({ id: `fv_${uid()}`, type: 'Temporary', name, text, duration: 'nextAdventure', source: 'Feudal Village', effects: {}, ...extra });
/** The Heroes who are at this Location now. */
const others = (ctx) => [...new Set(ctx.heroesHere?.() || [])];

/** Reads card wording and does it for these Heroes. Returns the rolls by Hero id. */
async function carryOut(ctx, log, rules, ids = null) {
  const me = ctx.getHero(), mine = me.id || me.localId;
  const heroes = (ids || [mine]).map((id) => (id === mine ? ctx.getHero() : ctx.getOther(id))).filter(Boolean);
  const plan = planCard({ name: 'Feudal Village', rules: rules.map((r) => (typeof r === 'string' && ids ? `Each Hero: ${r}` : r)) });
  const roll = async (n, sides, label) => (n > 0 ? (await ctx.roll(n, sides, label)).map(Number) : []);
  const ui = { roll, choose: (title, labels) => ctx.promptChoice(title, labels.map((label) => ({ label }))),
    rollTest: async (n, sides, label) => {
      const dice = await roll(n, sides, label), need = num(/(\d)\+/.exec(label)?.[1]);
      return ctx.gritReroll && !ids && dice.length && !dice.some((d) => d >= need) ? ctx.gritReroll(dice) : dice;
    } };
  const picks = Object.fromEntries(plan.asks.map((a) => [a.id, 'each']));
  const out = await runPlan({ plan, heroes, ui, picks: { ...picks, hero: mine } });
  for (const { id, ...patch } of out.patches) (id === mine ? ctx.updateHero(patch) : ctx.updateOther(id, patch));
  log.push(...out.lines, ...out.notes, ...out.draws.map((d) => `${d.name}: draw ${d.count} ${d.deck} card${d.count === 1 ? '' : 's'}. The DM draws ${d.count === 1 ? 'it' : 'them'} for you.`));
  return out.rolls;
}

const addItem = (ctx, log, item) => { ctx.updateHero((h) => ({ inventory: [...(h.inventory || []), newItem(item)] })); log.push(`You gain ${item.name}. It is in your inventory.`); };
const addTokens = (ctx, log, name, n = 1) => { ctx.updateHero((h) => ({ sidebags: nextSideBag(h, name, n) })); log.push(`Gain ${n} ${name} Token${n === 1 ? '' : 's'}.`); };
const upSkill = (ctx, field, n) => ctx.updateHero((h) => ({ ['max' + field]: num(h['max' + field] ?? 10) + n, ['current' + field]: num(h['current' + field] ?? h['max' + field] ?? 10) + n }));
function fullHeal(ctx, log, which) {
  ctx.updateHero((h) => ({ ...(which !== 'Sanity' && { currentHealth: num(h.maxHealth ?? 10) }), ...(which !== 'Health' && { currentSanity: num(h.maxSanity ?? 10) }) }));
  log.push(which ? `Your ${which} is fully Healed.` : 'Your Health and Sanity are fully Healed.');
}
async function takeArtifact(ctx, log, world = 'Forbidden Fortress') {
  const found = await ctx.drawArtifact?.(world);
  if (!found?.artifact) { log.push(`Draw an Artifact (${world || 'Random World'}).`); return null; }
  addItem(ctx, log, found.artifact);
  if (found.world) log.push(`From: ${found.world}.`);
  return found.artifact;
}
async function takeGear(ctx, log) {
  const item = await ctx.drawGear?.();
  if (!item) { log.push('Draw a Gear card.'); return; }
  // Some cards only give Side Bag Tokens and are then discarded.
  const grant = tokenGrant(item);
  if (grant && (item.effects || []).some((t) => /discard this card/i.test(t))) { log.push(`You drew ${item.name}.`); addTokens(ctx, log, grant.type, grant.amount); }
  else addItem(ctx, log, item);
}
/** Skills the Hero can pick between, with their value. */
const SKILLS = ['Agility', 'Cunning', 'Spirit', 'Strength', 'Lore', 'Luck'];
async function pickSkill(ctx, title) {
  const i = await ctx.promptChoice(title, SKILLS.map((s) => ({ label: `${s} ${skillOf(ctx.getHero(), s)}` })));
  return SKILLS[i] || null;
}
/** A Skill test where every success counts. Returns the dice after Grit. */
async function rollSkill(ctx, log, stat, target, { extra = 0, needed = 1, grit = true, max = 0 } = {}) {
  const hero = ctx.getHero(), rules = skillTest(hero);
  let n = Math.max(1, rules.dice(Math.max(1, skillOf(hero, stat) + extra)));
  if (max) n = Math.min(max, n);
  let dice = (await ctx.roll(n, 6, `${stat} ${target}+ test`)).map(Number);
  const good = () => dice.map((d) => rules.result(d)).filter((d) => d >= target).length;
  if (grit && ctx.gritReroll && good() < needed) dice = await ctx.gritReroll(dice);
  const hits = good();
  log.push(`${stat} ${target}+: rolled ${dice.join(', ')}. ${hits >= needed ? 'Passed' : 'Failed'}${hits > 1 ? ` with ${hits} successes` : ''}.`);
  return { dice, hits, passed: hits >= needed };
}

/* ------------------------------ Location Events ------------------------------ */

async function initiativeFight(ctx, log, { dice, need, win, lose }) {
  const init = num(calculateCurrentStats(ctx.getHero()).stats.Initiative), rolls = (await ctx.roll(dice, 6, 'Roll against your Initiative')).map(Number), total = sum(rolls);
  const ok = !(dice === 1 && total === 6) && (need === 'under' ? total < init : total <= init);
  log.push(`Rolled ${rolls.join(' + ')}${dice > 1 ? ` = ${total}` : ''} against Initiative ${init}. ${ok ? 'You win!' : 'You lose.'}`);
  await carryOut(ctx, log, ok ? win : lose);
}

async function sale(ctx, log, kind) {
  const list = [];
  if (kind === 'spoils') { const [d] = await ctx.roll(1, 6, 'Expedition Spoils: D3 Artifacts'); for (let i = 0; i < Math.ceil(d / 2); i++) list.push(await ctx.drawArtifact(null, true)); }
  else list.push(await ctx.drawArtifact(kind === 'fortressStone' ? 'Forbidden Fortress' : null));
  const found = list.filter((x) => x?.artifact);
  if (!found.length) { log.push('Draw the Artifact from the DM’s deck. Its price is on the event.'); return; }
  let stone = false, price = (a) => num(a.value);
  if (kind === 'half') price = (a) => Math.ceil(num(a.value) / 2);
  if (kind === 'spoils') price = (a) => num(a.value) + 100;
  if (kind === '2D6x100') { const d = (await ctx.roll(2, 6, 'Price: 2D6 x $100')).map(Number); log.push(`Price: ${d.join(' + ')} x $100.`); price = () => sum(d) * 100; }
  if (kind === 'fortressStone') { const [d] = await ctx.roll(1, 6, 'Price: D6+1 Dark Stone'); stone = true; price = () => num(d) + 1; }
  const label = (n) => (stone ? `${n} Dark Stone` : `$${n}`), have = num(ctx.getHero()[stone ? 'darkStone' : 'gold']);
  const text = found.map(({ artifact: a, world }) => `${a.name}${world ? ` (${world})` : ''} · ${label(price(a))}\n${[].concat(a.effects || []).filter((t) => typeof t === 'string').join(' ')}`).join('\n\n');
  const i = await ctx.promptChoice(`${text}\n\nYou have ${label(have)}. Buy one?`, [...found.map(({ artifact: a }) => ({ label: `Buy ${a.name} · ${label(price(a))}` })), { label: 'No thanks' }]);
  const item = found[i]?.artifact;
  if (!item) { log.push('Nothing was bought.'); return; }
  if (have < price(item)) { log.push(`You cannot afford ${item.name} (${label(price(item))}).`); return; }
  ctx.updateHero((h) => (stone ? { darkStone: num(h.darkStone) - price(item) } : { gold: num(h.gold) - price(item) }));
  log.push(`Paid ${label(price(item))}.`);
  addItem(ctx, log, item);
}

/** Attaches a rune or Emblem to an Item the Hero owns: from the inventory or worn. */
async function attach(ctx, log, card, title) {
  const hero = ctx.getHero(), has = (it) => card.tags?.includes('Emblem') && (it.upgrades || []).some((u) => u?.tags?.includes('Emblem'));
  const bag = (hero.inventory || []).map((it, i) => ({ it, i })).filter(({ it }) => it && it.upgradeSlots && canAcceptUpgrade(it, card) && !has(it));
  const worn = equippedItems(hero.gear).filter(({ item }) => item.upgradeSlots && canAcceptUpgrade(item, card) && !has(item));
  const list = [...worn.map((w) => ({ name: w.item.name, worn: w.item })), ...bag.map((b) => ({ name: b.it.name, bag: b.it }))];
  if (!list.length) { log.push(`None of your Items has ${card.slotsNeeded} empty Upgrade slot${card.slotsNeeded === 1 ? '' : 's'}. ${card.name} is in your inventory to attach later.`); addItem(ctx, log, card); return; }
  const pick = list[await ctx.promptChoice(title, list.map((l) => ({ label: `${l.name}${l.worn ? ' (worn)' : ''}` })))] || list[0];
  const target = pick.worn || pick.bag, put = (it) => (it === target || (it?.uid && it.uid === target.uid) ? applyUpgrade(it, card) : it);
  ctx.updateHero((h) => ({ inventory: (h.inventory || []).map(put), gear: Object.fromEntries(Object.entries(h.gear || {}).map(([k, v]) => [k, Array.isArray(v) ? v.map(put) : put(v)])) }));
  log.push(`${card.name} is attached to ${target.name}.`);
}

export const EMBLEMS = {
  imperial: { id: 'fv_imperial_emblem', name: 'Imperial Emblem', type: 'upgrade', tags: ['Upgrade', 'Emblem'], slotsNeeded: 1, attachTo: ['Any'], effects: ['Once per Adventure, Re-roll one of the dice for a Hold Back the Darkness roll.'] },
  war: { id: 'fv_war_emblem', name: 'War Emblem', type: 'upgrade', tags: ['Upgrade', 'Emblem'], slotsNeeded: 1, attachTo: ['Any'], effects: ['Once per Adventure, Re-roll one of your To Hit rolls, even if already Re-rolled.'] },
  peace: { id: 'fv_peace_emblem', name: 'Peace Emblem', type: 'upgrade', tags: ['Upgrade', 'Emblem'], slotsNeeded: 1, attachTo: ['Any'], effects: ['Once per Adventure, Re-roll one of your Defense rolls, even if already Re-rolled.'] },
  death: { id: 'fv_death_emblem', name: 'Death Emblem', type: 'upgrade', tags: ['Upgrade', 'Emblem'], slotsNeeded: 2, attachTo: ['Any'], effects: ['Once per Adventure, when you kill an Enemy, Heal D8 Wounds.'] },
};
const UNIQUE_FORGING = { id: 'fv_unique_forging', name: 'Unique Forging', type: 'upgrade', slotsNeeded: 1, attachTo: ['Any'], effects: ['Free Attack (Once per Adventure): do D6 Damage to every adjacent Enemy, ignoring Defense.'] };

const canTrain = (kind) => (e) => e.group === kind;
/** "Choose any Blessed Aura to gain for free." */
async function freeBoost(ctx, log, group) {
  const list = feudalLocation(ctx.shopId).tabs.flatMap((t) => t.entries).filter(canTrain(group)).filter((e) => !onlyBlock(ctx.getHero(), e));
  const e = list[await ctx.promptChoice('Choose one to gain for free.', list.map((x) => ({ label: `${x.name}: ${[].concat(x.rules.text).join(' ')}` })))];
  if (!e) { log.push('Nothing was chosen.'); return; }
  await giveBoost(ctx, log, e);
  if (group !== 'aura') ctx.setStay(`group_${group}`, e.name);
}
async function giveBoost(ctx, log, e) {
  if (e.id === 'fv_tea_purity') return purity(ctx, log);
  ctx.updateHero((h) => {
    const c = normalizeConditionsObject(h.conditions);
    const base = e.group === 'aura' ? { ...h.conditions, temporary: (c.temporary || []).filter((x) => x.group !== 'aura') } : h.conditions;
    return { conditions: appendTemporary(base, temp(e.name, [].concat(e.rules.text).join(' '), { group: e.group, ...(e.mods && { mods: e.mods }) })) };
  });
  log.push(`${e.name}: ${[].concat(e.rules.text).join(' ')}`);
  if (e.id === 'fv_tea_dragon') log.push('Your Hero starts the next Adventure with Max Grit.');
}
async function purity(ctx, log) {
  const n = num(ctx.getHero().currentCorruption);
  if (!n) { log.push('You have no Corruption Points.'); return; }
  const dice = (await ctx.roll(n, 6, 'Ceremony of Purity')).map(Number), off = dice.filter((d) => d >= 5).length;
  ctx.updateHero((h) => ({ currentCorruption: Math.max(0, num(h.currentCorruption) - off) }));
  log.push(`Rolled ${dice.join(', ')}. Removed ${off} Corruption Point${off === 1 ? '' : 's'}.`);
}

async function pachinkoPrize(ctx, log, given = null) {
  const dice = given || (await ctx.roll(2, 6, 'Dark Stone Pachinko prize')).map(Number), total = sum(dice), prize = PACHINKO[total], { gain, roll } = wastesTools(ctx);
  log.push(`Prize: ${dice.join(' + ')} = ${total}. ${prize}!`);
  if (total === 4) await takeArtifact(ctx, log);
  else if (total === 10) await takeArtifact(ctx, log, null);
  else if (total === 5 || total === 9) await takeGear(ctx, log);
  else if (total === 6) { const [d] = await roll(1, 'D6 Dark Stone'); gain('darkStone', d); log.push(`Gain ${d} Dark Stone.`); }
  else if (total === 7 || total === 8) { const d = await roll(total === 7 ? 1 : 2, prize); gain('gold', sum(d) * 100); log.push(`Gain $${sum(d) * 100}.`); }
  else if (total === 12) addTokens(ctx, log, await ctx.promptChoice('Choose your Elixir.', [{ label: 'Fortitude Elixir' }, { label: 'Vitality Elixir' }]) === 1 ? 'Elixir of Vitality' : 'Elixir of Fortitude');
  else addTokens(ctx, log, { 2: 'Elixir of Purity', 3: 'Amulet of Light', 11: 'Elixir of Vitality' }[total]);
}

const SPECIAL = {
  gear: (ctx, log) => takeGear(ctx, log),
  async protector(ctx, log) {
    for (const a of ailments(ctx.getHero(), ['injury', 'mutation', 'parasite'])) {
      if (await ctx.promptChoice(`Roll to Heal ${a.name}? On 3+ it is removed. A 1 gives a Corruption Point.`, [{ label: 'Roll a D6' }, { label: 'Leave it' }]) !== 0) continue;
      const [d] = await ctx.roll(1, 6, a.name);
      if (d >= 3) ctx.updateHero((h) => removeCondition(h, a.kind, a) || {});
      log.push(`${a.name}: rolled ${d}. ${d >= 3 ? 'Removed.' : 'Not removed.'}`);
      if (num(d) === 1) await carryOut(ctx, log, ['Take 1 Corruption Point, ignoring Willpower.']);
    }
  },
  async assassin(ctx, log) {
    const lvl = levelOf(ctx.getHero()), needed = lvl >= 5 ? 3 : lvl >= 3 ? 2 : 1;
    if ((await rollSkill(ctx, log, 'Cunning', 5, { needed })).passed) { ctx.updateHero((h) => ({ xp: num(h.xp) + 25 })); log.push('Gain 25 XP.'); }
    else { ctx.updateHero((h) => owePatch(h, 'Injury', 'Assassination Attempt')); log.push('Roll once on the Injury Chart, with a single D8 instead of 2D6.'); }
  },
  async possession(ctx, log) {
    const before = num(ctx.getHero().currentSanity ?? ctx.getHero().maxSanity);
    await carryOut(ctx, log, ['Take 3 Horror Hits.']);
    const lost = Math.max(0, before - num(ctx.getHero().currentSanity));
    if (lost) { ctx.updateHero((h) => ({ maxSanity: Math.max(1, num(h.maxSanity ?? 10) - lost) })); log.push(`That Sanity is lost permanently: -${lost} Max Sanity.`); }
  },
  recognition(ctx, log) {
    if (hasKeyword(ctx.getHero(), 'Soldier')) { upSkill(ctx, 'Health', 2); log.push('You already have the Keyword Soldier. Gain +2 Health.'); }
    else { ctx.updateHero((h) => ({ keywords: addKeyword(h, 'Soldier') })); log.push('You gain the Keyword Soldier.'); }
  },
  async poison(ctx, log) {
    const d = (await ctx.roll(2, 6, '2D6 Wounds, ignoring Defense and Armor')).map(Number), left = num(ctx.getHero().currentHealth ?? ctx.getHero().maxHealth) - sum(d);
    log.push(`You take ${sum(d)} Wounds (rolled ${d.join(', ')}), ignoring Defense and Armor.`);
    ctx.updateHero(left > 0 ? { currentHealth: left } : killPatch());
    if (left <= 0) log.push('You are Knocked Out by the poison. Your Hero is killed.');
  },
  emblem: (ctx, log) => attach(ctx, log, EMBLEMS.imperial, 'Imperial Emblem: attach it to which Item?'),
  async corrupted(ctx, log) {
    const d = (await ctx.roll(4, 6, 'Corrupted Advisors (no Grit)')).map(Number), n = d.filter((x) => x === 1).length;
    log.push(`Rolled ${d.join(', ')}.`);
    if (n) { ctx.updateHero((h) => ({ conditions: appendTemporary(h.conditions, temp('Corrupted Advisors', `The first Threat card drawn this Adventure has ${n} extra Elite abilit${n === 1 ? 'y' : 'ies'}.`)) })); log.push(`The first Threat card next Adventure has ${n} extra Elite abilities.`); }
    else log.push('No 1s. Nothing happens.');
  },
  async yamabushi(ctx, log) {
    const monk = /traveling monk/i.test(ctx.getHero().heroClass || ctx.getHero().class || ctx.getHero().className || ''), list = [];
    for (let i = 0; i < (monk ? 3 : 1); i++) { const f = await ctx.drawArtifact('Forbidden Fortress'); if (f?.artifact) list.push(f.artifact); }
    const item = list.length > 1 ? list[await ctx.promptChoice('Choose 1 Artifact to keep.', list.map((a) => ({ label: a.name })))] || list[0] : list[0];
    if (item) addItem(ctx, log, item); else log.push('Draw a Fortress Artifact.');
    await warAid(ctx, log, 1);
  },
  async freeToken(ctx, log) {
    const list = feudalLocation(ctx.shopId).tabs.flatMap((t) => t.entries).filter((e) => e.grantsToken);
    for (const id of others(ctx)) {
      const hero = ctx.getOther(id), e = list[await ctx.promptChoice(`${hero?.name || 'Hero'}: choose a free Token.`, list.map((x) => ({ label: x.name })))];
      if (e) { ctx.updateOther(id, (h) => ({ sidebags: nextSideBag(h, e.grantsToken.type, 1) })); log.push(`${hero?.name}: gained 1 ${e.name}.`); }
    }
  },
  pachinkoPrize: (ctx, log) => pachinkoPrize(ctx, log),
  async tengu(ctx, log) {
    const d = (await ctx.roll(8, 6, 'Shadows in the Sky')).map(Number), w = sum(d.filter((x) => x <= 3)), xp = d.filter((x) => x >= 4).length * 5;
    log.push(`Rolled ${d.join(', ')}.`);
    await carryOut(ctx, log, [...(w ? [`Take ${w} Wounds, ignoring Defense.`] : []), ...(xp ? [`Gain ${xp} XP.`] : [])]);
  },
  async kitsune(ctx, log) {
    const stat = await pickSkill(ctx, 'Choose a Skill for a 6+ test. Each 6+ gives +1 Sanity (at most +3).') || 'Spirit', n = Math.min(3, (await rollSkill(ctx, log, stat, 6)).hits);
    if (n) { upSkill(ctx, 'Sanity', n); log.push(`Gain +${n} Sanity.`); }
  },
  async stallion(ctx, log) {
    const [d] = await ctx.roll(1, 6, 'Wild Stallion');
    const hit = ctx.destroyNext?.(d <= 3 ? -1 : 1);
    log.push(`Rolled ${d}: the Location one spot ${d <= 3 ? 'lower' : 'higher'} on the Town Map is Destroyed${hit ? ` (${hit})` : ''}. Heroes there finish their Visit, then take 2D6 Wounds, ignoring Defense.`);
  },
};

/** Carries out the Location Event for a 2D6 roll. Returns the log. */
export async function runVillageEvent(ctx, roll) {
  const loc = feudalLocation(ctx.shopId), at = loc.printed.find((e) => roll >= e.from && roll <= e.to), rules = FEUDAL_EVENT_RULES[ctx.shopId]?.[at.from];
  const log = [];
  if (!rules) return log.concat(at.effect);
  let spec = rules;
  if (rules.pick) {
    const i = await must(ctx, `${at.name}\n\n${at.effect}`, rules.pick.map((o) => ({ label: o.label })));
    const chosen = rules.pick[i] || rules.pick[0];
    log.push(`You chose: ${chosen.label}.`);
    if (chosen.cost) {
      if (num(ctx.getHero().gold) < chosen.cost) return [...log, `You do not have $${chosen.cost}.`];
      ctx.updateHero((h) => ({ gold: num(h.gold) - chosen.cost }));
    }
    spec = { ...rules, ...chosen };
  }
  const me = ctx.getHero(), mine = me.id || me.localId, here = spec.all ? [...new Set([mine, ...others(ctx)])] : null;
  let passed = null;
  if (spec.rules) { const r = (await carryOut(ctx, log, spec.rules, here))[mine]; if (r) passed = r.successes > 0; }
  if (spec.gritOr) for (const id of here || [mine]) {
    const hero = id === mine ? ctx.getHero() : ctx.getOther(id), set = (p) => (id === mine ? ctx.updateHero(p) : ctx.updateOther(id, p));
    if (num(hero?.currentGrit) > 0) { set((h) => ({ currentGrit: Math.max(0, num(h.currentGrit) - 1) })); log.push(`${hero.name}: discarded 1 Grit.`); }
    else await carryOut(ctx, log, spec.gritOr, [id]);
  }
  const on = (v) => v === true || (v === 'pass' && passed === true) || (v === 'fail' && passed === false);
  if (spec.initiative) await initiativeFight(ctx, log, spec.initiative);
  if (spec.levelWounds && on(spec.levelWounds)) {
    const [d] = await ctx.roll(1, 6, 'D6 x Hero Level Wounds');
    await carryOut(ctx, log, [`Take ${d * levelOf(ctx.getHero())} Wounds, ignoring Defense.`]);
  }
  if (spec.fullHeal) fullHeal(ctx, log, spec.fullHeal === true ? null : spec.fullHeal);
  for (const [name, n] of Object.entries(spec.tokens || {})) addTokens(ctx, log, name, n === 'D3' ? Math.ceil((await ctx.roll(1, 6, `D3 ${name} Tokens`))[0] / 2) : n);
  if (on(spec.artifact)) await takeArtifact(ctx, log);
  if (spec.sale) await sale(ctx, log, spec.sale);
  if (spec.give === 'fv_unique_forging') await attach(ctx, log, UNIQUE_FORGING, 'Unique Forging: choose one of your Items.');
  else if (spec.give) addItem(ctx, log, feudalEntry(spec.give));
  if (spec.boost) await giveBoost(ctx, log, feudalEntry(spec.boost));
  if (spec.freeGroup) await freeBoost(ctx, log, spec.freeGroup);
  if (spec.next && (!spec.next.on || on(spec.next.on))) { ctx.updateHero((h) => ({ conditions: appendTemporary(h.conditions, temp(spec.next.name, spec.next.text)) })); log.push(`Next Adventure: ${spec.next.text}`); }
  if (spec.once) {
    if ((normalizeConditionsObject(ctx.getHero().conditions).permanent || []).some((c) => c.name === spec.once.name)) log.push('You already have this. Limit 1 per Hero.');
    else { ctx.updateHero((h) => ({ conditions: appendPermanent(h.conditions, { id: `fv_${uid()}`, name: spec.once.name, text: spec.once.text, source: 'Feudal Village' }) })); log.push(spec.once.text); }
  }
  for (const [key, run] of Object.entries(SPECIAL)) if (spec[key]) await run(ctx, log);
  if (spec.flags && (!spec.flagsOn || on(spec.flagsOn))) { ctx.setFlags(spec.flags); if (!spec.rules && !spec.tokens) log.push(at.effect); }
  for (const [k, v] of Object.entries(spec.stay || {})) { ctx.setStay(k, v); if (!spec.note) log.push(at.effect); }
  if (spec.note && spec.give !== 'fv_unique_forging') log.push(spec.note);
  if (spec.track) { ctx.track?.(spec.track); log.push('The Darkness marker moves 1 space forward on the Town Event Track.'); }
  if (spec.hazardMod) { ctx.hazardMod?.(spec.hazardMod); log.push(at.effect); }
  if (spec.skipTownEvent) { ctx.skipTownEvent?.(); log.push('No Town Event roll at the end of today.'); }
  if (on(spec.destroyRandom)) { const name = ctx.destroyRandom?.(); if (name) log.push(`${name} is destroyed.`); }
  let gone = on(spec.closed);
  if (spec.closed === 'D6') { const [d] = await ctx.roll(1, 6, `Closed on 1 or 2`); gone = d <= 2; log.push(`Closing roll: ${d}.`); }
  if (gone) { ctx.close?.(); log.push(`The ${loc.name} is closed for the rest of this Town Stay.`); }
  if (on(spec.flee)) { ctx.fleeTown?.(); log.push('Your Town Stay is over.'); } else if (on(spec.leave)) { ctx.endVisit?.(here); log.push('Your Location Visit is over.'); }
  return log.length ? log : [at.effect];
}

/* ------------------------------ Services ------------------------------ */

/** War Aid: choose `n` different bonuses for the next Adventure. */
const WAR_AID = ['All Heroes start with a free Bandages or Sake Token.', 'One Hero borrows a Fortress Artifact, just for this Adventure.', 'At the start of the first Fight, each Enemy takes D6 Wounds, ignoring Defense.', 'D3 Ashigaru Allies join your Hero Party for free.'];
async function warAid(ctx, log, n) {
  const left = WAR_AID.filter((t) => !(normalizeConditionsObject(ctx.getHero().conditions).temporary || []).some((c) => c.warAid && c.text === t));
  for (let i = 0; i < Math.min(n, 4) && left.length; i++) {
    const text = left.splice(Math.max(0, await ctx.promptChoice(`War Aid ${i + 1} of ${n}: choose a bonus for the next Adventure.`, left.map((label) => ({ label })))), 1)[0];
    ctx.updateHero((h) => ({ conditions: appendTemporary(h.conditions, temp('War Aid', text, { warAid: true })) }));
    log.push(`War Aid: ${text}`);
  }
}

/** Surgery, Exorcism and the two Camp Site tents. */
async function treat(ctx, log, { kinds, minus, mod = 0, floor = 0, lockKey, dead, gain, soft }) {
  const list = ailments(ctx.getHero(), kinds).filter((a) => !a[lockKey]);
  if (!list.length) return stop('You have nothing they can treat here.');
  const c = list[await ctx.promptChoice('What do you want removed?', [...list.map((a) => ({ label: a.name })), { label: 'Cancel' }])];
  if (!c) return stop('Cancelled. Nothing was paid.');
  let paid = soft?.cost;
  if (!paid) { const [d] = await ctx.roll(1, 6, 'Cost: D6 x $50'); paid = d * 50; log.push(`Cost: D6 x $50 = $${paid}.`); }
  if (num(ctx.getHero().gold) < paid) return stop(...log, `You cannot afford $${paid}. Nothing was paid.`);
  ctx.updateHero((h) => ({ gold: num(h.gold) - paid }));
  const [die] = await ctx.roll(1, 6, 'Roll on the chart'), total = Math.max(floor, die + mod - (minus && c.kind === minus ? 1 : 0));
  log.push(`Rolled ${die}${total !== die ? ` = ${total}` : ''}.`);
  const refund = Math.floor(paid / 2);
  if (total <= 0) { ctx.updateHero(killPatch()); log.push(`Dead! ${dead}`); }
  else if (total === 1 && soft) { const [d] = await ctx.roll(1, 6, `Lose D6 ${gain} permanently`); ctx.updateHero((h) => { const max = Math.max(1, num(h['max' + gain] ?? 10) - d); return { ['max' + gain]: max, ['current' + gain]: Math.min(max, num(h['current' + gain] ?? max)) }; }); log.push(`${c.name} is not Healed, and you lose ${d} ${gain} permanently.`); }
  else if (total === 1) { ctx.updateHero((h) => markCondition(h, c.kind, c, { [lockKey]: true }) || {}); log.push(`${c.name} can never be Healed this way again.`); }
  else if (total <= 3) { log.push(`Failed. ${c.name} is not Healed.`); if (!soft) { ctx.updateHero((h) => ({ gold: num(h.gold) + refund })); log.push(`Half your money is refunded: $${refund}.`); } }
  else {
    ctx.updateHero((h) => removeCondition(h, c.kind, c) || {}); log.push(`Success! ${c.name} is Healed.`);
    if (total >= 6 && !soft) { upSkill(ctx, gain, 2); log.push(`You gain +2 ${gain}.`); }
  }
  return done(log);
}

async function sellStone(ctx, log, sells, flags) {
  const have = num(ctx.getHero().darkStone);
  if (!have) return stop('You have no Dark Stone to sell.');
  const each = flags.stoneEach || sells.each;
  const n = Math.floor(await ctx.promptNumber(`Sell how many Dark Stone? You have ${have}.`, { min: 0, max: have, initial: have }));
  if (!(n > 0)) return stop('Nothing was sold.');
  let gold = n * num(sells.flat);
  if (!sells.flat) { const d = (await ctx.roll(n, 6, `Dark Stone: ${sells.die === 'P' ? 'Peril Die' : 'D6'} x $${each} for each shard`)).map((x) => (sells.die === 'P' ? PERIL[x - 1] : num(x))); gold = sum(d) * each; log.push(`Rolled ${d.join(', ')} x $${each}.`); }
  ctx.updateHero((h) => ({ darkStone: num(h.darkStone) - n, gold: num(h.gold) + gold }));
  return done([...log, `Sold ${n} Dark Stone for $${gold}.`]);
}

async function pachinko(ctx, log) {
  const [first] = await ctx.roll(1, 6, 'Peril Die: the first Current Value');
  const dice = [PERIL[first - 1]];
  for (let i = 0; i < 12; i++) {
    const now = dice.at(-1), guess = await must(ctx, `Dice so far: ${dice.join(', ')}\nCurrent Value: ${now}. You win with 3 of the same number.\nThe next D6 will be…`, [{ label: `Higher than ${now}` }, { label: `Lower than ${now}` }]);
    const [d] = (await ctx.roll(1, 6, 'Dark Stone Pachinko')).map(Number);
    dice.push(d);
    if (dice.filter((x) => x === d).length < 3 && d === now) {
      if (!num(ctx.getHero().darkStone) || await ctx.promptChoice(`Rolled ${d}: the same. Pay 1 more Dark Stone to keep playing?`, [{ label: 'Pay 1 Dark Stone' }, { label: 'Stop and lose' }]) !== 0) { log.push(`Dice: ${dice.join(', ')}. The same number, and you stop. You lose.`); return done(log); }
      ctx.updateHero((h) => ({ darkStone: num(h.darkStone) - 1 })); log.push('Paid 1 more Dark Stone.');
    } else if (d !== now && (guess === 1 ? d > now : d < now)) { log.push(`Dice: ${dice.join(', ')}. Wrong guess. You lose.`); return done(log); }
    if (dice.filter((x) => x === d).length >= 3) { log.push(`Dice: ${dice.join(', ')}. Three ${d}s, you win!`); await pachinkoPrize(ctx, log); return done(log); }
  }
  log.push(`Dice: ${dice.join(', ')}. The board is full.`); await pachinkoPrize(ctx, log);
  return done(log);
}

/** Money from Gambling, and the marker for leaving with Gold. */
function winnings(ctx, log, n, flags) {
  if (!n) return;
  const total = flags.doubleGambling ? n * 2 : n;
  ctx.updateHero((h) => ({ gold: num(h.gold) + total }));
  log.push(`You win $${total}${flags.doubleGambling ? ' (doubled: Hero of the People)' : ''}.`);
  goldSeen(ctx, log);
}
function goldSeen(ctx, log) {
  if (!['tavern', 'gamblingParlor'].includes(ctx.shopId) || ctx.flags?.[`gold_${ctx.getHero().id}`]) return;
  ctx.setFlags({ [`gold_${ctx.getHero().id}`]: true });
  ctx.updateHero((h) => ({ unwantedAttention: num(h.unwantedAttention) + 1 }));
  log.push('You leave with Gold: gain 1 Unwanted Attention marker.');
}

async function bonesGame(ctx, log, flags) {
  const gold = num(ctx.getHero().gold);
  if (gold < 25) return stop(`The smallest Bet is $25. You have $${gold}.`);
  const bet = await ctx.promptNumber(`Bet how much? ($25 to $${Math.min(200, gold)})`, { min: 0, max: Math.min(200, gold), step: 25, initial: 25 });
  if (bet < 25) return stop('Cancelled. The smallest Bet is $25.');
  ctx.updateHero((h) => ({ gold: num(h.gold) - bet })); log.push(`Bet $${bet}.`);
  const stacks = {};
  for (let left = 6, turn = 1; left > 0 && turn < 20; turn++) {
    const d = (await ctx.roll(left, 6, `Stacking Bones: ${left} dice`)).map(Number), n = (v) => d.filter((x) => x === v).length;
    const place = [...new Set(d)].filter((v) => stacks[v] || n(v) > 1);
    log.push(`Rolled ${d.join(', ')}.${place.length ? '' : ' Nothing to stack. The game is over.'}`);
    if (!place.length) break;
    for (const v of place) { stacks[v] = num(stacks[v]) + n(v); left -= n(v); }
    log.push(`Stacks: ${Object.entries(stacks).map(([v, c]) => `${c} x ${v}`).join(', ')}.`);
  }
  const best = Object.entries(stacks).filter(([, c]) => c >= 4)[0];
  if (best) winnings(ctx, log, bet * (best[0] === '6' ? 3 : 2), flags); else log.push('No stack of 4. Your Bet is lost.');
  return done(log);
}

async function choHan(ctx, log, flags) {
  const gold = num(ctx.getHero().gold);
  if (gold < 25) return stop(`The smallest Bet is $25. You have $${gold}.`);
  const bet = await ctx.promptNumber(`Bet how much? ($25 to $${Math.min(250, gold)})`, { min: 0, max: Math.min(250, gold), step: 25, initial: 25 });
  if (bet < 25) return stop('Cancelled. The smallest Bet is $25.');
  const call = await ctx.promptChoice('Call it.', [{ label: 'Chō (Even) · pays double' }, { label: 'Han (Odd) · pays double' }, { label: 'Ryū (Dragon) · pays triple' }, { label: 'Cancel' }]);
  if (call < 0 || call > 2) return stop('Cancelled. Nothing was paid.');
  ctx.updateHero((h) => ({ gold: num(h.gold) - bet }));
  const [a, b, red] = (await ctx.roll(3, 6, 'White, white, red')).map(Number), won = red > a && red > b ? 2 : (a + b) % 2;
  log.push(`Bet $${bet}. White ${a} and ${b}, red ${red}: ${['Chō (Even)', 'Han (Odd)', 'Ryū (Dragon)'][won]} wins.`);
  if (won === call) winnings(ctx, log, bet * (won === 2 ? 3 : 2), flags); else log.push('Your Bet is lost.');
  return done(log);
}

/** Spends markers for one of these: [cost, label, run]. */
async function spend(ctx, log, field, name, list) {
  const have = num(ctx.getHero()[field]), can = list.filter(([n]) => n <= have);
  if (!can.length) return stop(`You have ${have} ${name} marker${have === 1 ? '' : 's'}. That is not enough for anything yet.`);
  const pick = can[await ctx.promptChoice(`You have ${have} ${name} markers.`, [...can.map(([n, label]) => ({ label: `${n}: ${label}` })), { label: 'Cancel' }])];
  if (!pick) return stop('Cancelled.');
  const ok = await pick[2]();
  if (ok === false) return stop(...log, 'Nothing was spent.');
  ctx.updateHero((h) => ({ [field]: num(h[field]) - pick[0] }));
  return done([...log, `Spent ${pick[0]} ${name} marker${pick[0] === 1 ? '' : 's'}. You have ${have - pick[0]} left.`]);
}
const permanentText = (ctx, log, name, text, extra = {}) => { ctx.updateHero((h) => ({ conditions: appendPermanent(h.conditions, { id: `fv_${uid()}`, name, text, source: 'Feudal Village', ...extra }) })); log.push(text); };
const hasPermanent = (ctx, name) => (normalizeConditionsObject(ctx.getHero().conditions).permanent || []).some((c) => c.name === name);
async function healOne(ctx, log, kinds) {
  const list = ailments(ctx.getHero(), kinds);
  if (!list.length) { log.push('You have nothing to remove.'); return false; }
  const c = list[await ctx.promptChoice('Remove which one?', list.map((a) => ({ label: a.name })))];
  if (!c) return false;
  ctx.updateHero((h) => removeCondition(h, c.kind, c) || {}); log.push(`${c.name} is removed.`);
  return true;
}

const TRIALS = ['initiate', 'monkey', 'serpent', 'dragon'];
async function trial(ctx, log, kind) {
  const hero = ctx.getHero(), did = hero.templeTrials || [], before = TRIALS[TRIALS.indexOf(kind) - 1];
  if (did.includes(kind)) return stop('You have already passed this Trial.');
  if (before && !did.includes(before)) return stop(`You must pass the ${before[0].toUpperCase() + before.slice(1)} Trial first.`);
  const marks = num(hero.brotherhoodTraining), cost = num(priceNow(ctx, feudalEntry('fv_trial_' + kind)).gold);
  if (kind === 'initiate' && marks < 1) return stop('This also costs 1 Brotherhood Training marker. Train first.');
  if (num(hero.gold) < cost) return stop(`This costs $${cost}. You have $${num(hero.gold)}.`);
  let use = 0;
  if (kind !== 'initiate' && marks) use = Math.floor(await ctx.promptNumber(`Spend how many Training markers for 2 extra dice each? You have ${marks}.`, { min: 0, max: marks, initial: 0 }));
  ctx.updateHero((h) => ({ gold: num(h.gold) - cost, brotherhoodTraining: marks - (kind === 'initiate' ? 1 : use) })); log.push(`Paid $${cost}.`);
  let passed;
  if (kind === 'initiate') { passed = (await rollSkill(ctx, log, 'Lore', 5)).passed; if (passed) { ctx.updateHero((h) => ({ xp: num(h.xp) + 50 })); log.push('Gain 50 XP.'); } }
  else if (kind === 'dragon') {
    const left = [...SKILLS]; passed = true;
    let extra = use * 2;
    for (let i = 0; i < 3; i++) {
      const stat = left.splice(Math.max(0, await ctx.promptChoice(`Dragon Trial: Skill ${i + 1} of 3 (6+ test)${extra ? `. ${extra} extra dice left` : ''}`, left.map((s) => ({ label: `${s} ${skillOf(ctx.getHero(), s)}` })))), 1)[0];
      const add = extra ? Math.floor((await ctx.promptNumber(`Add how many extra dice to ${stat}?`, { min: 0, max: extra, step: 2, initial: extra })) / 2) * 2 : 0; extra -= add;
      if (!(await rollSkill(ctx, log, stat, 6, { extra: add })).passed) passed = false;
    }
  } else {
    const stats = calculateCurrentStats(hero).stats, melee = kind === 'monkey';
    const base = await ctx.promptNumber(`How many ${melee ? 'Combat dice' : 'Shots'} do you roll with your equipped Items?${melee ? '' : ' The Training Bow has 2.'}`, { min: 1, max: 30, initial: melee ? Math.max(1, num(stats.Combat)) : 2 });
    const target = num(String(stats[melee ? 'Melee To-Hit' : 'Ranged To-Hit'] ?? '4+').match(/\d/)?.[0]) || 4;
    let d = (await ctx.roll(base + use * 2, 6, `${melee ? 'Melee' : 'Ranged'} Attack: ${target}+`)).map(Number); const hits = () => d.filter((x) => x >= target).length;
    if (hits() < 5 && ctx.gritReroll) d = await ctx.gritReroll(d);
    passed = hits() >= 5; log.push(`Rolled ${d.join(', ')}: ${hits()} Hits on ${target}+. 5 are needed.`);
  }
  log.push(passed ? 'You pass the Trial!' : 'You did not pass the Trial.');
  if (passed) {
    ctx.updateHero((h) => ({ templeTrials: [...(h.templeTrials || []), kind] }));
    const what = { monkey: 'missed To Hit rolls for a Melee Attack', serpent: 'missed To Hit rolls for a Ranged Attack', dragon: 'missed Defense rolls just made' }[kind];
    if (what) permanentText(ctx, log, `${kind[0].toUpperCase() + kind.slice(1)} Trial`, `Once per Adventure, you may Re-roll all of your ${what} (even if already Re-rolled).`);
  }
  return done(log);
}

const priceNow = (ctx, entry) => (ctx.price ? ctx.price(entry.cost, entry) : villagePrice(entry.cost, ctx.flags, { holy: hasKeyword(ctx.getHero(), 'Holy'), shopId: ctx.shopId })) || {};
/** The printed cost, taken from the Hero. Returns false when they cannot pay. */
function pay(ctx, log, entry) {
  const hero = ctx.getHero(), cost = priceNow(ctx, entry);
  const gold = num(cost.gold), stone = num(cost.darkStone);
  if (num(hero.gold) < gold || num(hero.darkStone) < stone) { log.push(`This costs ${[gold && `$${gold}`, stone && `${stone} Dark Stone`].filter(Boolean).join(' and ')}. You have $${num(hero.gold)} and ${num(hero.darkStone)} Dark Stone.`); return false; }
  if (gold || stone) { ctx.updateHero((h) => ({ gold: num(h.gold) - gold, darkStone: num(h.darkStone) - stone })); log.push(`Paid ${[gold && `$${gold}`, stone && `${stone} Dark Stone`].filter(Boolean).join(' and ')}.`); }
  return true;
}

const S = {
  /* Village Market */
  async bath_house(ctx, log) {
    const [r] = await ctx.roll(1, 6, 'Peril Die: Heal Wounds/Sanity'); await carryOut(ctx, log, [`Heal ${PERIL[r - 1]} Wounds/Sanity (any mix).`, 'Gain 10 XP.']);
    const bugs = ailments(ctx.getHero(), ['parasite']);
    if (bugs.length && num(ctx.getHero().currentGrit) && await ctx.promptChoice('Spend 1 Grit to roll 2D6 for each Parasite? On 10+ it is removed.', [{ label: 'Spend 1 Grit' }, { label: 'No' }]) === 0) {
      ctx.updateHero((h) => ({ currentGrit: num(h.currentGrit) - 1 }));
      for (const b of bugs) { const d = (await ctx.roll(2, 6, b.name)).map(Number); if (sum(d) >= 10) ctx.updateHero((h) => removeCondition(h, 'parasite', b) || {}); log.push(`${b.name}: rolled ${sum(d)}. ${sum(d) >= 10 ? 'Removed.' : 'Not removed.'}`); }
    }
  },
  async theater(ctx, log) {
    if (ctx.flags.troupe) { if (num(ctx.getHero().gold) >= 50) { ctx.updateHero((h) => ({ gold: num(h.gold) - 50 })); log.push('The famous troupe costs an extra $50.'); } else log.push('You owe $50 more for the famous troupe.'); }
    const { dice, hits } = await rollSkill(ctx, log, 'Lore', 4);
    if (hits) await carryOut(ctx, log, [`Gain ${hits * (ctx.flags.troupe ? 15 : 5)} XP.`]);
    if (ctx.flags.troupe || dice.some((d) => d >= 6)) await carryOut(ctx, log, ['Recover 1 Grit.']);
  },
  async arcane_research(ctx, log) {
    const { dice, passed } = await rollSkill(ctx, log, 'Lore', 5);
    if (!passed) return;
    const n = 1 + (ctx.flags.windsOfMagik && dice.some((d) => d >= 6) ? 1 : 0);
    ctx.updateHero((h) => ({ xp: num(h.xp) + 15, arcaneResearch: num(h.arcaneResearch) + n })); log.push(`Gain 15 XP and ${n} Arcane Research marker${n === 1 ? '' : 's'}. You have ${num(ctx.getHero().arcaneResearch)}.`);
  },
  arcane_spend: (ctx, log) => spend(ctx, log, 'arcaneResearch', 'Arcane Research', [
    [1, 'Remove 1 Corruption Point', () => carryOut(ctx, log, ['Remove 1 Corruption Point.'])], [3, '+1 Sanity', () => { upSkill(ctx, 'Sanity', 1); }], [4, '+1 Health', () => { upSkill(ctx, 'Health', 1); }],
    [9, 'A new Elemental Magik Spell', () => { log.push('Draw a new Elemental Magik Spell on your Hero’s own deck.'); }],
    [12, '+1 Spirit, Lore or Cunning', async () => {
      const list = ['Spirit', 'Lore', 'Cunning'].filter((s) => num(ctx.getHero().stats?.[s]) < 6), s = list[await ctx.promptChoice('Which Skill gains +1? (maximum 6)', list.map((label) => ({ label })))];
      if (!s) return false;
      ctx.updateHero((h) => ({ stats: { ...h.stats, [s]: num(h.stats?.[s]) + 1 } })); log.push(`+1 ${s}.`); return true;
    }]]),
  /* House of Healing */
  surgery(ctx, log) { return ctx.stay('noMedical') ? stop('No Medical Attention for the rest of this Town Stay.') : treat(ctx, log, { kinds: ['injury', 'mutation'], mod: num(ctx.flags.surgeryMod), floor: 0, lockKey: 'surgeryLocked', dead: 'Your Hero dies on the table.', gain: 'Health' }); },
  async blood_letting(ctx, log) {
    const n = Math.floor(await ctx.promptNumber('Roll how many dice? (1 to 3)', { min: 1, max: 3, initial: 1 })), d = (await ctx.roll(n, 6, 'Blood Letting')).map(Number), four = ctx.flags.lettingFour;
    const w = sum(d.filter((x) => x <= 3)) + (four === 'wounds' ? 4 * d.filter((x) => x === 4).length : 0), off = d.filter((x) => x >= 5 || (x === 4 && four === 'corruption')).length;
    log.push(`Rolled ${d.join(', ')}.`);
    await carryOut(ctx, log, [...(w ? [`Take ${w} Wounds, ignoring Defense.`] : []), ...(off ? [`Remove ${off} Corruption Points.`] : [])]);
  },
  async sell_specimen(ctx, log) {
    const jar = (ctx.getHero().inventory || []).findIndex((i) => /specimen jar/i.test(i?.name || ''));
    if (jar < 0) return stop('You have no Specimen Jar.');
    if (await ctx.promptChoice('Is your Specimen Jar filled? (You gave up a Move in an OtherWorld and passed Cunning 5+.)', [{ label: 'Yes, sell it' }, { label: 'No' }]) !== 0) return stop('An empty jar is worth nothing here.');
    const [d] = await ctx.roll(1, 6, 'D6 x $100'); ctx.updateHero((h) => ({ gold: num(h.gold) + d * 100, inventory: h.inventory.filter((_, i) => i !== jar) })); log.push(`Sold the filled jar for $${d * 100}.`);
    return done(log);
  },
  /* Tavern */
  async karuta(ctx, log) { const { hits } = await rollSkill(ctx, log, 'Luck', 5, { extra: ctx.flags.mighty ? 2 : 0 }); winnings(ctx, log, hits * 50, ctx.flags); if (!hits) log.push('You win nothing.'); },
  async test_might(ctx, log) {
    let n = Math.max(1, skillOf(ctx.getHero(), 'Strength') + (ctx.flags.mighty ? 2 : 0)), gold = 0;
    while (n > 0) {
      const d = (await ctx.roll(n, 6, 'Test Your Might')).map(Number), c = (v) => d.filter((x) => x === v).length; log.push(`Rolled ${d.join(', ')}.`);
      for (let i = 0; i < c(1); i++) await carryOut(ctx, log, ['Take D6 Wounds, ignoring Defense.']);
      if (c(2)) await carryOut(ctx, log, [`Take ${2 * c(2)} Wounds, ignoring Defense.`]);
      gold += c(5) * 50 + c(6) * 200 + (ctx.flags.mighty ? c(4) * 25 : 0); n = 0;
      if (c(6) && num(ctx.getHero().currentHealth) > 0 && await ctx.promptChoice(`You have $${gold}. Push your luck and roll another 2 dice?`, [{ label: 'Roll 2 more' }, { label: 'Stop' }]) === 0) n = 2;
    }
    if (gold) { ctx.updateHero((h) => ({ gold: num(h.gold) + gold })); log.push(`Gain $${gold}.`); goldSeen(ctx, log); }
  },
  cho_han: (ctx, log) => choHan(ctx, log, ctx.flags),
  async drink_stupor(ctx, log) {
    const [c] = await ctx.roll(1, 6, 'Cost: D6 x $10'); if (num(ctx.getHero().gold) < c * 10) return stop(`This costs $${c * 10}. You cannot afford it.`);
    ctx.updateHero((h) => ({ gold: num(h.gold) - c * 10 })); const d = (await ctx.roll(2, 6, 'Drink Yourself into a Stupor')).map(Number); log.push(`Paid $${c * 10}. Rolled ${d.join(' and ')}.`);
    await carryOut(ctx, log, [`Heal ${sum(d)} Sanity.`]);
    if (d[0] === d[1]) {
      await healOne(ctx, log, d[0] === 6 ? ['madness', 'parasite'] : ['madness']);
      if (d[0] === 1) await carryOut(ctx, log, ['Lose D3 Sanity permanently.']);
    }
    return done(log);
  },
  async tattoo(ctx, log) {
    const slots = ['Hat', 'Face', 'Shoulders', 'Coat', 'Torso', 'Gloves', 'Belt', 'Pants', 'Feet'].filter((s) => !(ctx.getHero().feudalTattoos || []).includes(s));
    const s = slots[await ctx.promptChoice('Which Tattoo Slot? It works while no Equipped Clothing covers it.', slots.map((label) => ({ label })))]; if (!s) return stop('Cancelled.');
    if (!pay(ctx, log, feudalEntry('fv_tattoo'))) return stop(...log);
    ctx.updateHero((h) => ({ feudalTattoos: [...(h.feudalTattoos || []), s] })); permanentText(ctx, log, `Tattoo (${s})`, `+2 Health while no Equipped Clothing covers your ${s} slot.`, { tattooSlot: s });
    return done(log);
  },
  assassination(ctx, log) { log.push(...[].concat(feudalEntry('fv_assassination').rules.text), 'The DM draws the Threat card and notes your Target.'); },
  /* Shrine */
  exorcism(ctx, log) { if (!ritual(ctx, log)) return stop(...log); return treat(ctx, log, { kinds: ['madness'], floor: 0, lockKey: 'exorcismLocked', dead: 'A demon consumes your Hero from within.', gain: 'Sanity' }); },
  async banish(ctx, log) {
    if (!ritual(ctx, log)) return stop(...log);
    if (!pay(ctx, log, feudalEntry('fv_banish'))) return stop(...log);
    const [d] = await ctx.roll(1, 6, 'D6-2 Corruption Points'), off = Math.min(num(ctx.getHero().currentCorruption), Math.max(0, d - 2)); log.push(`Rolled ${d}.`);
    await carryOut(ctx, log, [off ? `Remove ${off} Corruption Points.` : 'Take D6 Sanity Damage, ignoring Willpower.']);
    return done(log);
  },
  async resurrection(ctx, log) {
    const dead = (ctx.posse?.() || []).filter(isDead); if (!dead.length) return stop('No Hero in the Posse is dead.');
    const h = dead[await ctx.promptChoice('Bring back which Hero?', dead.map((x) => ({ label: `${x.name} · $${500 * levelOf(x)}` })))]; if (!h) return stop('Cancelled.');
    const cost = 500 * levelOf(h); if (num(ctx.getHero().gold) < cost) return stop(`This costs $${cost}.`);
    if (!ritual(ctx, log)) return stop(...log);
    ctx.updateHero((x) => ({ gold: num(x.gold) - cost }));
    ctx.updateOther(h.id || h.localId, (x) => ({ ...revivePatch(x, num(x.maxHealth) || 10), Grit: Math.max(1, num(x.Grit ?? 2) - 1) })); log.push(`Paid $${cost}. ${h.name} lives again, with 1 less Max Grit.`);
    return done(log);
  },
  async folklore(ctx, log) { const { hits } = await rollSkill(ctx, log, 'Lore', 6); if (hits) next(ctx, log, 'Folklore Tales', `${hits} time${hits === 1 ? '' : 's'} this Adventure, you may add an extra die to one of your Skill tests.`); },
  async old_texts(ctx, log) {
    const { dice, hits } = await rollSkill(ctx, log, 'Lore', 5);
    if (hits) next(ctx, log, 'Old Texts', `Choose ${hits} Enemy Type${hits === 1 ? '' : 's'}. This Adventure you are +1 Damage on all of your Attacks against ${hits === 1 ? 'it' : 'them'}.`);
    if (dice.some((d) => d >= 6)) next(ctx, log, 'Old Texts: Threat Deck', 'Once this Adventure, when drawing a Threat card, you may search that Threat Deck and choose a card instead.');
  },
  /* Guard House */
  async train_soldiers(ctx, log) { await carryOut(ctx, log, ['Gain D6 x 25 XP.']); },
  async rob_vault(ctx, log) {
    const { dice, hits } = await rollSkill(ctx, log, 'Agility', 5);
    if (dice.filter((d) => d >= 6).length >= 2 && await ctx.promptChoice('Two 6s! Take the Gold, or an Artifact from a Random World?', [{ label: 'Gold' }, { label: 'Artifact' }]) === 1) await takeArtifact(ctx, log, null);
    else for (let i = 0; i < hits; i++) await carryOut(ctx, log, ['Gain D6 x $50.']);
    for (let i = 0; i < dice.filter((d) => d === 1).length; i++) await carryOut(ctx, log, ['Take D6 Hits.']);
    if (!hits) {
      log.push('Caught! You are thrown in jail.');
      if ((await rollSkill(ctx, log, 'Cunning', 3)).passed) { ctx.updateHero((h) => ({ xp: num(h.xp) + 20 })); ctx.fleeTown?.(); log.push('You escape. Gain 20 XP and flee Town.'); }
      else { ctx.updateHero(killPatch()); log.push('You are executed. Your Hero is killed.'); }
    }
  },
  async night_watch(ctx, log) {
    const v = await ctx.promptNumber('Choose a number from 1 to 6.', { min: 1, max: 6, initial: 1 }), n = Math.floor(await ctx.promptNumber('Roll how many dice? (1 to 8)', { min: 1, max: 8, initial: 4 })), d = (await ctx.roll(n, 6, 'Night Watch (no Grit)')).map(Number), bad = d.filter((x) => x === v).length;
    ctx.updateHero((h) => ({ gold: num(h.gold) + (n - bad) * 50 })); log.push(`Your number: ${v}. Rolled ${d.join(', ')}. Gain $${(n - bad) * 50}.`);
    for (let i = 0; i < bad; i++) await carryOut(ctx, log, ['Take D6 Wounds, ignoring Defense.']);
  },
  /* Tea House */
  tea_purity: (ctx, log) => purity(ctx, log),
  async tea_green(ctx, log) { await carryOut(ctx, log, ['Heal D6 Wounds/Sanity (any mix).']); },
  async create_emblem(ctx, log) {
    if (ctx.flags.noEmblem) return stop('You may not Create an Emblem today (Blood Ink).');
    const owned = [...equippedItems(ctx.getHero().gear).map((x) => x.item), ...(ctx.getHero().inventory || [])].flatMap((i) => (i?.upgrades || []).map((u) => u?.card?.id));
    const list = ['war', 'peace', 'death'].map((k) => EMBLEMS[k]).filter((e) => !owned.includes(e.id)), e = list[await ctx.promptChoice('Which Emblem?', list.map((x) => ({ label: `${x.name}: ${x.effects[0]}` })))]; if (!e) return stop('Cancelled.');
    if (!pay(ctx, log, feudalEntry('fv_create_emblem'))) return stop(...log);
    if ((await rollSkill(ctx, log, 'Lore', 6)).passed) { ctx.updateHero((h) => ({ xp: num(h.xp) + 20 })); log.push('Gain 20 XP.'); await attach(ctx, log, e, `${e.name}: attach it to which Item?`); }
    else { await carryOut(ctx, log, ['Take D3 Corruption Hits.']); const [d] = await ctx.roll(1, 6, 'D3+1 Dark Stone back'), back = Math.min(4, Math.ceil(d / 2) + 1); ctx.updateHero((h) => ({ darkStone: num(h.darkStone) + back })); log.push(`You get back ${back} Dark Stone.`); }
    return done(log);
  },
  async performance(ctx, log) {
    const s = ['Agility', 'Strength'][await ctx.promptChoice('Test which Skill?', ['Agility', 'Strength'].map((x) => ({ label: `${x} ${skillOf(ctx.getHero(), x)}` })))] || 'Agility', each = VILLAGE_SIZES[ctx.size]?.gold ?? 50, { hits } = await rollSkill(ctx, log, s, 4);
    ctx.updateHero((h) => ({ gold: num(h.gold) + hits * each })); log.push(`Gain $${hits * each} ($${each} for each success in a ${VILLAGE_SIZES[ctx.size]?.name || 'Medium Village'}).`);
  },
  /* Samurai Lord */
  tribute(ctx, log) { log.push('Once during this Town Stay, you may Re-roll a single Chart roll.'); },
  async assassinate(ctx, log) {
    await carryOut(ctx, log, ['Take D6 Corruption Hits.']);
    const needed = VILLAGE_SIZES[ctx.size]?.needed ?? 2, extra = -(ctx.flags.veteranSamurai ? 1 : 0) + num(ctx.flags.audienceDice);
    if ((await rollSkill(ctx, log, 'Agility', 6, { needed, extra })).passed) {
      const d = (await ctx.roll(2, 6, '2D6 x $100')).map(Number); ctx.updateHero((h) => ({ gold: num(h.gold) + sum(d) * 100 })); log.push(`Gain $${sum(d) * 100}, and draw ${sum(d)} Fortress Artifacts.`);
      for (let i = 0; i < sum(d); i++) await takeArtifact(ctx, log);
    } else if (!(await rollSkill(ctx, log, 'Cunning', 6, { extra: num(ctx.flags.audienceDice) })).passed) { ctx.updateHero(killPatch()); log.push('You are caught. Your Hero is killed.'); } else log.push('You escape.');
    for (const h of ctx.posse?.() || [ctx.getHero()]) ctx.updateOther(h.id || h.localId, (x) => { const c = normalizeConditionsObject(x.conditions); return { conditions: { ...c, temporary: (c.temporary || []).filter((t) => !t.warAid) } }; });
    ctx.close?.(); log.push('The Samurai Lord is closed for the rest of this Town Stay, and any War Aid is canceled.');
  },
  async war_aid(ctx, log) {
    if (ctx.typeId === 'takobakeVillage') return stop('In a Takobake Village, Heroes cannot Ask for War Aid.');
    const { hits } = await rollSkill(ctx, log, 'Lore', 6, { extra: num(ctx.flags.warAidDice) + num(ctx.flags.audienceDice) });
    if (hits) await warAid(ctx, log, hits); else next(ctx, log, 'War Aid Refused', 'All Enemies this Adventure gain 1 free Elite ability.');
    return done(log);
  },
  async advisors(ctx, log) {
    const [c] = await ctx.roll(1, 6, 'Cost: D6 x $25'); if (num(ctx.getHero().gold) < c * 25) return stop(`This costs $${c * 25}. You cannot afford it.`);
    ctx.updateHero((h) => ({ gold: num(h.gold) - c * 25 })); log.push(`Paid $${c * 25}.`);
    const { hits } = await rollSkill(ctx, log, 'Spirit', 5, { extra: (ctx.flags.veteranSamurai ? 1 : 0) + num(ctx.flags.audienceDice) });
    if (hits) log.push(`Draw ${hits} Scavenge card${hits === 1 ? '' : 's'} (the DM draws them). With 2 or more Nothing Here, you may cancel the first Depth Event of the next Adventure. Darkness and Growing Dread cards wait until the next Adventure starts.`);
    return done(log);
  },
  bounty(ctx, log) { log.push(...[].concat(feudalEntry('fv_bounty').rules.text), ...(ctx.flags.escalating ? ['Escalating Conflict: you may add a second Low Threat card.'] : [])); next(ctx, log, "Warlord's Bounty", 'Enemies on the Bounty card are worth Gold when killed: their fixed XP to the killer, or 10 x base XP to every Hero if their XP varies.'); },
  refine_tactics(ctx, log) { log.push('Discard one of your Samurai Battle Tactics, then use “Draw 2, keep 1” on your Hero’s own deck.'); },
  async march_to_war(ctx, log) {
    const esc = ctx.flags.escalating, { dice, hits } = await rollSkill(ctx, log, 'Cunning', 4, { extra: (esc ? skillOf(ctx.getHero(), 'Cunning') : 0) + (ctx.flags.veteranSamurai ? 1 : 0) });
    const six = dice.filter((d) => d >= 6).length;
    if (hits) await carryOut(ctx, log, [`Gain ${hits * 10} XP.`]);
    if (six) log.push(`Draw ${six} Loot card${six === 1 ? '' : 's'}. The DM draws ${six === 1 ? 'it' : 'them'} for you.`);
    if (!hits || (esc && dice.filter((d) => d <= 3).length > dice.length / 2)) { ctx.updateHero((h) => owePatch(h, 'Injury', 'March to War')); log.push('Roll once on the Injury Chart.'); }
    ctx.endVisit?.(); log.push('Your Location Visit is over.');
  },
  /* Gambling Parlor */
  pachinko, stacking_bones: (ctx, log) => bonesGame(ctx, log, ctx.flags),
  async cutthroat_karuta(ctx, log) {
    const { dice, hits } = await rollSkill(ctx, log, 'Luck', 4, { grit: !ctx.flags.noRerolls }), bad = dice.length - hits, gold = dice.filter((d) => d === 4 || d === 5).length * 50 + dice.filter((d) => d >= 6).length * 100;
    if (bad) { ctx.updateHero((h) => ({ currentHealth: Math.max(0, num(h.currentHealth ?? h.maxHealth) - bad) })); log.push(`Take ${bad} Wound${bad === 1 ? '' : 's'}, ignoring Defense and Armor.`); }
    winnings(ctx, log, gold, ctx.flags);
  },
  /* Sacred Garden */
  async meditation(ctx, log) { if ((await rollSkill(ctx, log, 'Spirit', 6, { extra: num(ctx.flags.meditationDice) })).passed) next(ctx, log, 'Meditation', 'You have Spirit Armor 3+ until you take any Sanity Damage. Remove this when you do.', { mods: { 'Spirit Armor': '3+' } }); },
  async commune(ctx, log) {
    const n = levelOf(ctx.getHero()), cost = villagePrice({ darkStone: n }, ctx.flags, { holy: hasKeyword(ctx.getHero(), 'Holy') }).darkStone; if (num(ctx.getHero().darkStone) < cost) return stop(`This costs ${cost} Dark Stone.`);
    ctx.updateHero((h) => ({ darkStone: num(h.darkStone) - cost })); const d = (await ctx.roll(n, 6, 'Commune with Ancestors')).map(Number), good = d.filter((x) => x >= 4).length; log.push(`Paid ${cost} Dark Stone. Rolled ${d.join(', ')}.`);
    if (good) await carryOut(ctx, log, [`Gain ${good * 10} XP.`]);
    if (d.includes(6)) { const s = await pickSkill(ctx, 'A 6! Choose a Skill that is +1 during the next Adventure.'); if (s) next(ctx, log, 'Wisdom of the Ancestors', `+1 ${s} during this Adventure.`, { mods: { [s]: 1 } }); }
    return done(log);
  },
  async holy_spring(ctx, log) {
    const list = ailments(ctx.getHero(), ['mutation', 'curse']); if (!list.length) return stop('You have no Mutation or Curse.');
    const c = list[await ctx.promptChoice('Which one? A Curse needs two or more 6+.', [...list.map((a) => ({ label: a.name })), { label: 'Cancel' }])]; if (!c) return stop('Cancelled.');
    if (!pay(ctx, log, feudalEntry('fv_holy_spring'))) return stop(...log);
    if ((await rollSkill(ctx, log, 'Lore', 6, { needed: c.kind === 'curse' ? 2 : 1 })).passed) { ctx.updateHero((h) => removeCondition(h, c.kind, c) || {}); log.push(`${c.name} is removed.`); }
    else { const [d] = await ctx.roll(1, 6, 'D6 Wounds'); ctx.updateHero((h) => ({ currentHealth: Math.max(0, num(h.currentHealth ?? h.maxHealth) - d) })); log.push(`Take ${d} Wounds, ignoring Defense and Armor.`); }
    return done(log);
  },
  async confront(ctx, log) {
    const n = Math.floor(await ctx.promptNumber('Roll how many dice? (1 to 4)', { min: 1, max: 4, initial: 2 })); let d = (await ctx.roll(n, 6, 'Confront the Darkness (no Grit)')).map(Number);
    if (ctx.flags.shadowsCall && await ctx.promptChoice(`Rolled ${d.join(', ')}. Shadow’s Call: Re-roll every die of 4 or less once?`, [{ label: 'Re-roll them' }, { label: 'Keep' }]) === 0) { const low = d.filter((x) => x <= 4).length; d = [...d.filter((x) => x > 4), ...(low ? (await ctx.roll(low, 6, 'Shadow’s Call')).map(Number) : [])]; }
    const ok = d.filter((x) => x >= 5).length, bad = d.filter((x) => x <= 2).length; log.push(`Rolled ${d.join(', ')}.`);
    if (ok) next(ctx, log, 'Confront the Darkness', `Cancel the next ${ok} Darkness card${ok === 1 ? '' : 's'} drawn this Adventure.${d.includes(6) ? ' Also cancel the first Growing Dread card drawn.' : ''}`);
    if (bad) await carryOut(ctx, log, [`Take ${bad} Corruption Hits.`]);
  },
  /* Brotherhood Temple */
  async training(ctx, log) {
    if (ctx.flags.noTraining) return stop('Training is not available today.');
    if (!(await rollSkill(ctx, log, 'Agility', 5)).passed) return done(log);
    let n = 1; if (ctx.stay('veteranMaster')) n = Math.ceil((await ctx.roll(1, 6, 'D3 Training markers'))[0] / 2);
    if (ctx.typeToday?.('Training Hard')) n += 1;
    ctx.updateHero((h) => ({ xp: num(h.xp) + 10, brotherhoodTraining: num(h.brotherhoodTraining) + n })); log.push(`Gain 10 XP and ${n} Training marker${n === 1 ? '' : 's'}. You have ${num(ctx.getHero().brotherhoodTraining)}.`);
    return done(log);
  },
  spend_training(ctx, log) {
    const t = (ctx.getHero().templeTrials || []).length, dmg = (name, vs) => () => { permanentText(ctx, log, name, `Your Attacks are +1 Damage against ${vs}.`); };
    return spend(ctx, log, 'brotherhoodTraining', 'Training', [
      [1, 'Critical Hits +1 Damage next Adventure', () => { next(ctx, log, 'Brotherhood Training', 'Your Critical Hits are +1 Damage during this Adventure.'); }], [3, 'Remove a Madness or Injury', () => healOne(ctx, log, ['madness', 'injury'])],
      [5, '+1 Health and +1 Sanity', () => { upSkill(ctx, 'Health', 1); upSkill(ctx, 'Sanity', 1); }],
      ...(!hasPermanent(ctx, 'Second Starting Upgrade') ? [[11, 'A second Starting Upgrade', () => { permanentText(ctx, log, 'Second Starting Upgrade', 'Choose another Starting Upgrade for your Hero Class. Use 2 Grit at any time during an Adventure to swap to it, or back.'); }]] : []),
      ...(t >= 2 && !hasPermanent(ctx, 'Dragon Army Training') ? [[2, '+1 Damage against Dragon Army', dmg('Dragon Army Training', 'Dragon Army Enemies')]] : []),
      ...(t >= 3 && !hasPermanent(ctx, 'Demon Training') ? [[3, '+1 Damage against Demons', dmg('Demon Training', 'Demons')]] : []),
      ...(t >= 4 && !hasPermanent(ctx, 'Master Training') ? [[5, '+1 Damage against all Enemies', dmg('Master Training', 'all Enemies')]] : [])]);
  },
  ...Object.fromEntries(TRIALS.map((k) => ['trial_' + k, (ctx, log) => (ctx.flags.noTraining ? stop('Trials are not available today.') : trial(ctx, log, k))])),
  /* Western Trading Post */
  async trade_card(ctx, log) {
    const list = (ctx.getHero().inventory || []).filter((i) => i && num(i.value ?? i.cost?.gold) > 0 && !i.cursed); if (!list.length) return stop('Nothing in your inventory has a printed value. Take an Item off to sell it.');
    const item = list[await ctx.promptChoice('Sell which card?', [...list.map((i) => ({ label: `${i.name} · $${num(i.value ?? i.cost?.gold)}` })), { label: 'Cancel' }])]; if (!item) return stop('Nothing was sold.');
    const base = num(item.value ?? item.cost?.gold), [d] = (await ctx.roll(1, 6, 'Trade')).map(Number); let total = base;
    if (d === 1) total = Math.max(Math.min(25, base), base - 50); else if (d === 4) total += 100; else if (d === 5) total += 200;
    else if (d === 6) { const [p] = await ctx.roll(1, 6, 'A Steal: Peril Die x $100'); total += PERIL[p - 1] * 100; }
    ctx.updateHero((h) => { const at = h.inventory.findIndex((i) => (item.uid ? i?.uid === item.uid : i === item || i?.name === item.name)); return { gold: num(h.gold) + total, inventory: h.inventory.filter((_, i) => i !== at) }; });
    log.push(`Rolled ${d}: ${['Loss', 'Break Even', 'Break Even', 'Profit', 'Good Profit', 'A Steal!'][d - 1]}. Sold ${item.name} for $${total}.`);
    return done(log);
  },
  conversion(ctx, log) {
    ctx.updateHero((h) => ({ gear: { ...(h.gear || {}), Blessing: newItem({ id: 'ch_conversion', name: 'Conversion', slot: 'Blessing', type: 'Blessing', effects: ['+1 Spirit', 'You gain Keyword Holy.', 'Any time you visit a Town Location that includes Gambling, roll a D6. On 1, you lose this bonus.'], mods: { Spirit: 1 } }) }, keywords: addKeyword(h, 'Holy') })); log.push('You gain +1 Spirit and the Keyword Holy.');
  },
  /* Camp Site */
  camp_surgery: (ctx, log) => treat(ctx, log, { kinds: ['injury', 'mutation', 'parasite'], minus: 'parasite', mod: num(ctx.flags.tentMod), lockKey: 'neverLocked', dead: 'Your Hero dies on the table.', gain: 'Health', soft: { cost: 250 } }),
  camp_exorcism: (ctx, log) => treat(ctx, log, { kinds: ['madness', 'curse'], minus: 'curse', mod: num(ctx.flags.tentMod), lockKey: 'neverLocked', dead: 'A demon consumes your Hero.', gain: 'Sanity', soft: { cost: 250 } }),
  resurrection_camp: (ctx, log) => S.resurrection(ctx, log),
  /* Outlaw Haven */
  async stone_tattoo(ctx, log) {
    if (hasPermanent(ctx, 'Dark Stone Tattoo')) return stop('Limit 1.');
    const h = ctx.getHero(), max = Math.min(10, num(h.darkStone)); if (num(h.gold) < 500 || !max) return stop('This costs $500 and at least 1 Dark Stone.');
    const n = Math.floor(await ctx.promptNumber(`Spend how many Dark Stone? Each is +1 Health. (1 to ${max})`, { min: 0, max, initial: max })); if (!n) return stop('Cancelled.');
    ctx.updateHero((x) => ({ gold: num(x.gold) - 500, darkStone: num(x.darkStone) - n })); upSkill(ctx, 'Health', n); permanentText(ctx, log, 'Dark Stone Tattoo', `+1 Max Grit and +${n} Health. Counts as 3 Dark Stone icons.`, { mods: { 'Max Grit': 1 } });
    return done(log);
  },
};
function next(ctx, log, name, text, extra) { ctx.updateHero((h) => ({ conditions: appendTemporary(h.conditions, temp(name, text, extra)) })); log.push(`Next Adventure: ${text}`); }
/** The Dark Stone Altar event adds 1 Dark Stone to every Ritual. */
function ritual(ctx, log) {
  if (!ctx.stay('ritualStone')) return true;
  if (num(ctx.getHero().darkStone) < 1) { log.push('Dark Stone Altar: Rituals also cost 1 Dark Stone. You have none.'); return false; }
  ctx.updateHero((h) => ({ darkStone: num(h.darkStone) - 1 })); log.push('Paid 1 Dark Stone (Dark Stone Altar).');
  return true;
}
/** These take their own payment, or ask something first. */
const OWN_PAY = ['tattoo', 'banish', 'create_emblem', 'holy_spring', 'trial_initiate', 'trial_monkey', 'trial_serpent', 'trial_dragon', 'stone_tattoo', 'camp_surgery', 'camp_exorcism'];

export async function performVillageService(id, given) {
  const entry = feudalEntry(id);
  if (!entry) return null;
  const key = id.slice(3), log = [];
  // Object.create keeps `flags` live: it is read again each time.
  const ctx = Object.assign(Object.create(null), Object.fromEntries(Object.entries(given).filter(([k]) => k !== 'flags')), { stay: given.stay || (() => null), setStay: given.setStay || (() => {}), setFlags: given.setFlags || (() => {}) });
  Object.defineProperty(ctx, 'flags', { get: () => given.flags || {}, enumerable: true });
  if (entry.villageType && entry.villageType !== ctx.typeId) return stop('Only in an Outlaw Haven.');
  if (ctx.flags.shutToday) return stop('This Location is closed for the rest of today.');
  const no = !given.allowed && onlyBlock(ctx.getHero(), entry);
  if (no) return stop(no);
  const taken = entry.group && entry.group !== 'aura' && ctx.stay(`group_${entry.group}`);
  if (taken) return stop(`Limit One per Town Stay. You already used ${taken}.`);
  if (ctx.shopId === 'sacredGarden' && entry.spring && ctx.flags.voidCorruption) await carryOut(ctx, log, ['Take D3 Corruption Hits.']);
  if (ctx.shopId === 'samuraiLord' && ctx.typeId === 'outlawHaven') await carryOut(ctx, log, ['Take 1 Corruption Hit.']);
  if (entry.sells) return sellStone(ctx, log, entry.sells, ctx.flags);
  if (ctx.shopId === 'shrine' && entry.ritual && !S[key]) return stop('Not available.');
  if (typeof entry.cost !== 'string' && !OWN_PAY.includes(key) && !entry.ritual && !pay(ctx, log, entry)) return stop(...log);
  const res = S[key] ? await S[key](ctx, log) : entry.boost ? await giveBoost(ctx, log, entry) : (log.push(...[].concat(entry.rules?.text || [])), null);
  const out = res?.log ? res : done(log);
  if (out.used && entry.group && entry.group !== 'aura') ctx.setStay(`group_${entry.group}`, entry.name);
  return out;
}
export const villageServiceReady = (id) => !!(S[String(id).slice(3)] || feudalEntry(id)?.boost || feudalEntry(id)?.sells);
