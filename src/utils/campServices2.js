// The services of the Viking Camp and the Conquistador Camp. campServices.js hands over its helpers and runs these.
import { campLocation } from '../data/campSets.js';
import { addCampToken, addFund, forGood, forNext, has, levelCost, levelOf, standing, tokenCount, TRAINING } from './camp.js';
import { ailments, isDead, skillOf, skillTest } from './heroConditions.js';
import { appendPermanent, normalizeConditionsObject } from './mergeConditions.js';
import { isRealItem } from './items.js';
import { nextSideBag } from './sideBag.js';
import { hasKeyword } from './keywords.js';

const num = (v) => Number(v) || 0, sum = (l) => l.reduce((a, b) => a + b, 0), idOf = (h) => h.id || h.localId, nameOf = (h) => h.name || h.heroName || h.heroClass;
const SKILLS = ['Agility', 'Cunning', 'Spirit', 'Strength', 'Lore', 'Luck'];
const label = (ctx, id) => campLocation(id, ctx.camp()).name;
const bagQty = (h, name) => num((h.sidebags?.items || []).find((t) => t.name === name)?.qty);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const TATTOO = { Scalp: 'Hat', Chest: 'Torso', Back: 'Torso', 'Right Shoulder': 'Shoulders', 'Left Shoulder': 'Shoulders', 'Right Arm': 'Coat', 'Left Arm': 'Coat', Face: 'Face' };
const tattoosOf = (h) => normalizeConditionsObject(h.conditions).permanent.filter((c) => c?.tattoo && !c.removed);
const tradeable = (h, type) => (h.inventory || []).filter((i) => isRealItem(i) && !i.starting && (type === 'artifact') === (i.type === 'artifact' || (i.tags || []).includes('Artifact')) && i.type !== 'upgrade');

/** Asked before anything is paid. */
export const MORE_ASK = {
  async contest(ctx, id) {
    const gold = num(ctx.get(id).gold), bets = [10, 25, 50].filter((b) => b <= gold), b = bets[await ctx.choose(bets.length ? 'Your Bet' : 'You need $10.', bets.map((x) => `$${x}`))];
    if (!b) return null;
    const i = await ctx.choose('Which contest?', [['Wrestle', 'Strength'], ['Throw Axes', 'Agility'], ['Tell Riddles', 'Cunning']].map(([t, s]) => `${t}: ${s} ${skillOf(ctx.get(id), s)}`)); if (i < 0) return null;
    const n = await ctx.choose('Choose your number.', ['2', '3', '4', '5']);
    return n < 0 ? null : { bet: b, stat: ['Strength', 'Agility', 'Cunning'][i], n: n + 2 };
  },
  async burdens(ctx, id) { const list = ctx.heroes().filter((h) => idOf(h) !== id && !isDead(h)), i = await ctx.choose(list.length ? 'Which Hero?' : 'There is no other Hero.', list.map(nameOf)); return list[i] ? { who: idOf(list[i]) } : null; },
  async sagaEntry(ctx) { const i = await ctx.choose('How did the last Adventure end?', ['Success', 'Failure']); return i < 0 ? null : { won: i === 0 }; },
  async drinking(ctx) { const i = await ctx.choose('Choose the number that puts you under the table.', ['1', '2', '3', '4', '5', '6']); return i < 0 ? null : { n: i + 1 }; },
  async armWrestle(ctx) { const i = await ctx.choose('Your guess, against the D8:', ['Higher', 'Lower']); return i < 0 ? null : { high: i === 0 }; },
  async cook(ctx, id) { const have = bagQty(ctx.get(id), 'Raw Meat'), n = Math.floor(num(await ctx.number(`Cook how many? You have ${have} Raw Meat.`, { min: 0, max: have, initial: have }))); return n > 0 && n <= have ? { n } : null; },
  async hunt(ctx) {
    const level = levelOf(ctx.camp(), 'expeditionSupplies'), list = ['Small Game', ...(level >= 2 ? ['Large Game'] : []), ...(level >= 4 ? ['Dragon Hunt'] : [])], i = list.length > 1 ? await ctx.choose('Which Hunt?', list) : 0;
    return i < 0 ? null : { i };
  },
  async sellPelts(ctx, id) { const have = num(ctx.get(id).pelts), n = Math.floor(num(await ctx.number(`Sell how many Pelts? You have ${have}.`, { min: 0, max: have, initial: have }))); return n > 0 && n <= have ? { n, cost: { pelts: n } } : null; },
  async raid(ctx, id) { const h = ctx.get(id), i = await ctx.choose('Your test for the Raid', [`Strength ${skillOf(h, 'Strength')}`, `Cunning ${skillOf(h, 'Cunning')}`]); return i < 0 ? null : { stat: i ? 'Cunning' : 'Strength' }; },
  async spendTraining(ctx, id) {
    const have = tokenCount(ctx.get(id), TRAINING), list = [[1, 'gain 1 Rage for each Enemy you kill, next Adventure'], [2, 'ignore the first Wound or Sanity each turn, next Adventure'], [5, '+1 Health and +1 Sanity'], [12, '+1 to a basic Skill']].filter(([n]) => n <= have);
    const pick = list[await ctx.choose(`You have ${plural(have, 'Battle Training marker')}.`, list.map(([n, t]) => `${n}: ${t}`))]; if (!pick) return null;
    if (pick[0] !== 12) return { n: pick[0] };
    const h = ctx.get(id), open = SKILLS.filter((s) => skillOf(h, s) < 6), s = open[await ctx.choose('Which Skill? At most 6.', open.map((x) => `${x} ${skillOf(h, x)}`))]; return s ? { n: 12, skill: s } : null;
  },
  async purify(ctx) { const i = await ctx.choose('Roll how many dice?', ['1', '2', '3']); return i < 0 ? null : { n: i + 1 }; },
  async funeral(ctx) {
    const all = ctx.heroes(), dead = all.filter(isDead), h = dead[await ctx.choose(dead.length ? 'Whose funeral? Every living Hero must pay.' : 'No Hero is dead.', dead.map((x) => `${nameOf(x)}: $${100 * Math.max(1, num(x.level))} each`))]; if (!h) return null;
    const each = 100 * Math.max(1, num(h.level)), poor = all.filter((x) => !isDead(x) && num(x.gold) < each);
    if (poor.length) { await ctx.choose(`${poor.map(nameOf).join(' and ')} cannot pay $${each}.`, ['OK']); return null; }
    return { who: idOf(h), each, cost: { gold: each } };
  },
  async tattoo(ctx, id) { const used = tattoosOf(ctx.get(id)).map((c) => c.tattoo), open = Object.keys(TATTOO).filter((s) => !used.includes(s)), s = open[await ctx.choose('Where?', open.map((x) => `${x} (covered by ${TATTOO[x]})`))]; return s ? { slot: s } : null; },
  async chess(ctx, id) { const gold = num(ctx.get(id).gold), max = Math.min(250, gold); if (max < 50) { await ctx.choose('You need $50.', ['OK']); return null; } const bet = Math.floor(num(await ctx.number(`Bet how much? $50 to $${max}`, { min: 0, max, step: 10, initial: 50 }))); return bet >= 50 && bet <= max ? { bet, cost: { gold: bet } } : null; },
  async expeditionMap(ctx) {
    const fixed = await ctx.choose('Was the last Adventure a Fixed Map Mission?', ['No', 'Yes']); if (fixed < 0) return null;
    const cards = fixed ? 0 : num(await ctx.number('How many Map cards were revealed?', { min: 0, max: 40, initial: 0 })), won = await ctx.choose('Was it a success?', ['Yes', 'No']);
    return won < 0 ? null : { xp: fixed ? 40 : 5 * cards, won: won === 0 };
  },
  async planAttack(ctx) { const list = ['Cautious', 'Aggressive', ...(levelOf(ctx.camp(), 'campfire') >= 4 ? ['Tactical, starting Cautious', 'Tactical, starting Aggressive'] : [])], i = await ctx.choose('Which plan?', list); return i < 0 ? null : { bold: i % 2 === 1, swap: i > 1 }; },
  async guide(ctx, id) {
    // The price is rolled once for this Camp Stay, so backing out does not change it.
    let gold = ctx.camp().stay.flags.guidePrice;
    if (!gold) { const [n] = await ctx.roll(1, 6, 'The Local Guide asks for D6 x $50'); gold = 50 * num(n); await ctx.edit((c) => ({ ...c, stay: { ...c.stay, flags: { ...c.stay.flags, guidePrice: gold } } })); }
    if (num(ctx.get(id).gold) < gold) { await ctx.choose(`The Guide asks for $${gold}. You cannot pay that.`, ['OK']); return null; }
    return { cost: { gold } };
  },
  async tradeLocals(ctx, id) {
    const h = ctx.get(id), kinds = (h.sidebags?.items || []).filter((t) => num(t.qty ?? 1) > 0).length, gear = tradeable(h, 'gear'), arts = tradeable(h, 'artifact');
    const list = [['$100 (+0)', num(h.gold) >= 100], ['D6 x $50 (+1)', num(h.gold) >= 300], ['D3 different Side Bag Tokens (+1)', kinds >= 3], ['D3+1 Dark Stone (+2)', num(h.darkStone) >= 4], ['A Gear card (+3)', gear.length], ['An Artifact card (+4)', arts.length]].map(([t, ok], i) => ({ t, ok, i })).filter((x) => x.ok);
    const pick = list[await ctx.choose(list.length ? 'What do you trade away?' : 'You have nothing to trade.', list.map((x) => x.t))]; if (!pick) return null;
    if (pick.i < 4) return { way: pick.i, ...(pick.i === 0 && { cost: { gold: 100 } }) };
    const from = pick.i === 4 ? gear : arts, item = from[await ctx.choose('Which one?', from.map((x) => x.name))]; return item ? { way: pick.i, item: item.id, name: item.name } : null;
  },
  async shipDuties(ctx) { const list = ['Swab the Deck', 'Clear Barnacles from the Hull', ...(ctx.camp().stay.flags.cooked ? [] : ['Help Cook in the Galley'])], i = await ctx.choose('Which duty?', list); return i < 0 ? null : { i }; },
};

/** x: the helpers of campServices.js. */
export function moreServices(x) {
  const { carry, d, d3, flags, gain, later, living, maxUp, shift, some, temp, test } = x;
  /** Rolls a Skill test and returns every die, with Grit offered when it failed. */
  const pool = async (ctx, id, stat, target, { extra = 0, eight = false, noGrit = false, note = '' } = {}) => {
    const h = ctx.get(id), rules = skillTest(h), n = Math.max(1, rules.dice(Math.max(1, skillOf(h, stat) + extra)));
    let dice = await d(ctx, n - (eight ? 1 : 0), `${nameOf(h)}: ${stat} ${target}+ test${note}`); const big = eight ? await d(ctx, 1, `${stat} test: your D8`, 8) : [];
    const read = () => [...dice, ...big].map((v) => rules.result(v));
    if (!noGrit && dice.length && !read().some((v) => v >= target)) dice = await ctx.grit(id, dice);
    return read();
  };
  const ill = (h) => ailments(h, ['injury', 'madness']).length > 0;
  const count = (dice, ok) => dice.filter(ok).length;
  /** Gold won or lost at the Campfire, and Wounds for what cannot be paid. */
  const challenge = async (ctx, log, id, gold) => {
    const total = gold * (has(ctx.camp(), 'rivalries') ? 2 : 1), have = num(ctx.get(id).gold);
    if (total >= 0) { if (total) gain(ctx, id, { gold: total }); log.push(total ? `You win $${total}.` : 'You break even.'); return 0; }
    const paid = Math.min(have, -total); gain(ctx, id, { gold: -paid }); log.push(`You lose $${paid}.`);
    return -total - paid;
  };
  const wound = (ctx, log, id, n, text = 'ignoring Defense and Armor') => (n > 0 ? carry(ctx, log, [id], [`Take ${n} Wounds, ${text}.`]) : null);
  const fund = async (ctx, log, gold, at = null) => {
    const list = at ? [at] : standing(ctx.camp()).filter((l) => levelCost(ctx.camp(), l)?.gold), loc = list[at || list.length < 2 ? 0 : await some(ctx, `Add $${gold} toward the next Level of which Location?`, list.map((l) => label(ctx, l)))];
    if (!loc || !levelCost(ctx.camp(), loc)?.gold) { log.push('No Location can use the Gold.'); return; }
    await ctx.edit((c) => addFund(c, 'level_' + loc, { gold })); log.push(`$${gold} goes toward the ${label(ctx, loc)}.`);
  };
  /** Heal this many points, split by the player. */
  const mix = async (ctx, log, id, n) => {
    const h = ctx.get(id), hurt = Math.max(0, num(h.maxHealth ?? 10) - num(h.currentHealth ?? h.maxHealth ?? 10)), mad = Math.max(0, num(h.maxSanity ?? 10) - num(h.currentSanity ?? h.maxSanity ?? 10));
    const low = Math.max(0, n - mad), high = Math.min(n, hurt), body = high <= low ? high : Math.max(low, Math.min(high, Math.floor(num(await ctx.number(`${nameOf(h)}: Heal ${n}. How many of them Wounds?`, { min: low, max: high, initial: high }))))), mind = Math.min(mad, n - body);
    gain(ctx, id, { currentHealth: body, currentSanity: mind }); log.push(`${nameOf(h)} Heals ${body} Health and ${mind} Sanity.`);
  };
  const bag = (ctx, id, name, n) => ctx.set(id, (h) => ({ sidebags: nextSideBag(h, name, n) }));
  const next = (ctx, id, entry, text, more = {}) => later(ctx, id, forNext(entry, x.uid(), { text, effectText: text, ...more }));
  /** Offers a trade for one of these prices. True when something was paid. */
  const deal = async (ctx, log, id, title, prices) => {
    const h = ctx.get(id), names = { darkStone: 'Dark Stone', pelts: 'Pelts', gold: 'Gold' }, can = prices.filter(([k, n]) => num(h[k]) >= n), say = ([k, n]) => (k === 'gold' ? `$${n}` : `${n} ${names[k]}`);
    if (!can.length) { log.push(`${title} They want ${prices.map(say).join(' or ')}, and you do not have it.`); return false; }
    const p = can[await ctx.choose(title, [...can.map((c) => 'Trade ' + say(c)), 'No thanks'])]; if (!p) { log.push(`${title} You pass.`); return false; }
    gain(ctx, id, { [p[0]]: -p[1] }); log.push(`${title} You pay ${say(p)}.`); return true;
  };
  return {
    async contest(ctx, log, id, _e, { bet, stat, n }) {
      const h = ctx.get(id), dice = await d(ctx, Math.max(1, skillOf(h, stat)), `${stat}: your number is ${n}`), won = count(dice, (v) => v === n) + 2 * count(dice, (v) => v === 6), lost = 2 * count(dice, (v) => v === 1);
      log.push(`Bet $${bet} on ${n}. Rolled ${dice.join(', ')}.`); const short = await challenge(ctx, log, id, bet * (won - lost)); await wound(ctx, log, id, Math.ceil(short / 5));
    },
    async burdens(ctx, log, id, entry, { who }) { next(ctx, who, entry, 'Gain +5 XP for each Loot card and each Scavenge card you draw, and +10 XP for each Skill test you pass (once per turn).'); log.push(`${nameOf(ctx.get(who))} has the Burdens of Leadership for the next Adventure.`); },
    async sagaEntry(ctx, log, id, _e, { won }) { if (won) await fund(ctx, log, 100 * await d3(ctx, 'D3 x $100')); else for (const h of living(ctx)) await carry(ctx, log, [h], ['Gain D6 x 10 XP.']); },
    async drinking(ctx, log, id, _e, { n }) {
      let won = 0; const rolled = [];
      for (let i = 0; i < 12; i++) {
        const [v] = await d(ctx, 1, `Drink ${i + 1} of 12. Not a ${n}!`); rolled.push(v);
        if (v === n) {
          log.push(`Rolled ${rolled.join(', ')}. Your number came up.`);
          if (num(ctx.get(id).gold) >= 100 * (has(ctx.camp(), 'rivalries') ? 2 : 1)) await challenge(ctx, log, id, -100); else await carry(ctx, log, [id], ['Take D3 Wounds, ignoring Defense.']); return;
        }
        won += 25; if (i < 11 && await some(ctx, `Rolled ${v}. You are up $${won}.`, ['Another drink', `Stop with $${won}`]) === 1) break;
      }
      log.push(`Rolled ${rolled.join(', ')}.`); await challenge(ctx, log, id, won);
    },
    async armWrestle(ctx, log, id, _e, { high: first }) {
      let points = 0, hurt = 0, high = first;
      for (let i = 0; i < 40 && points < 5 && hurt < 5; i++) {
        if (i) high = await some(ctx, `${points} of 5 points, ${hurt} of 5 Wounds. Your guess?`, ['Higher', 'Lower']) === 0;
        const [e] = await d(ctx, 1, 'Your rival: D8', 8), dice = await d(ctx, Math.max(1, skillOf(ctx.get(id), 'Strength')), `Strength: ${high ? 'higher' : 'lower'} than ${e}`);
        if (e >= 7) hurt += e - 6; else { points += count(dice, (v) => (high ? v > e : v < e)); hurt += count(dice, (v) => v === e); }
        log.push(`D8: ${e}. You guessed ${high ? 'Higher' : 'Lower'} and rolled ${dice.join(', ')}.`);
      }
      const won = points >= 5; log.push(won ? 'You win! Draw a Loot card.' : 'You lose. Draw a Loot card, gain its XP, and pay the reward on it. If you cannot pay, take 2 times these Wounds again.');
      await wound(ctx, log, id, hurt);
    },
    async epicSaga(ctx, log, id) { const [v] = await d(ctx, 1, 'Remove D6-2 Corruption Points'), n = Math.min(Math.max(0, v - 2), num(ctx.get(id).currentCorruption)); if (n) { gain(ctx, id, { currentCorruption: -n }); log.push(`Rolled ${v}. Removed ${plural(n, 'Corruption Point')}.`); } else { log.push(`Rolled ${v}. No Corruption is removed.`); await carry(ctx, log, [id], ['Take D3 Sanity Damage, ignoring Willpower.']); } },
    async stoke(ctx, log, id) { if ((await test(ctx, log, id, 'Cunning', 5)).passed) await carry(ctx, log, [id], ['Recover 1 Grit.']); },
    async healMix(ctx, log, id) { const [v] = await d(ctx, 1, 'Heal D6 Health/Sanity'); await mix(ctx, log, id, v); },
    async cook(ctx, log, id, _e, { n }) { bag(ctx, id, 'Raw Meat', -n); bag(ctx, id, 'Cooked Meat', n); log.push(`${n} Cooked Meat.`); if (has(ctx.camp(), 'grilling')) { gain(ctx, id, { xp: 5 * n }); log.push(`Gain ${5 * n} XP.`); } },
    async passBoost(ctx, log, id, entry) { if ((await test(ctx, log, id, ...entry.test)).passed) { const text = entry.text.join(' ').replace(/^.*?If passed, /, ''); next(ctx, id, entry, text[0].toUpperCase() + text.slice(1)); log.push('Ready for the next Adventure.'); } },
    async hunt(ctx, log, id, _e, { i }) {
      const extra = num(ctx.camp().stay.today.hunt), two = levelOf(ctx.camp(), 'expeditionSupplies') >= 3 ? 2 : 0; let xp = 0, pelts = 0, meat = 0;
      const take = () => { const all = pelts ? pelts + two : 0; gain(ctx, id, { xp, pelts: all }); if (meat) bag(ctx, id, 'Raw Meat', meat); log.push(`Gain ${xp} XP, ${plural(all, 'Pelt')} and ${meat} Raw Meat.`); };
      if (i < 2) {
        const dice = await pool(ctx, id, i ? 'Cunning' : 'Agility', i ? 5 : 4, { extra }), low = count(dice, (v) => v === 5 || (!i && v === 4)), six = count(dice, (v) => v >= 6);
        log.push(`Rolled ${dice.join(', ')}.`); xp = low * (i ? 10 : 5) + six * (i ? 15 : 10); pelts = low * (i ? 2 : 1); meat = six * (i ? 2 : 1);
        if (low + six) take(); else { log.push('The hunt fails.'); if (i) { const [v] = await d(ctx, 1, 'D6 Wounds, ignoring Defense'); await wound(ctx, log, id, v, 'ignoring Defense'); } } return;
      }
      const lore = await pool(ctx, id, 'Lore', 5, { extra }), cunning = await pool(ctx, id, 'Cunning', 6, { extra }), a = lore.some((v) => v >= 5), b = cunning.some((v) => v >= 6);
      log.push(`Lore 5+: ${lore.join(', ')}. Cunning 6+: ${cunning.join(', ')}.`);
      if (a && b) { xp = 40; pelts = sum(await d(ctx, 2, '2D6 Pelts')); [meat] = await d(ctx, 1, 'D6 Raw Meat'); log.push('You take down a Norse Dragon!'); take(); await carry(ctx, log, [id], ['Draw 1 Loot card.']); }
      else if (b) { xp = 25; pelts = 2 + (await d(ctx, 1, 'D6+2 Pelts'))[0]; log.push('No dragon, but you take down a bear.'); take(); }
      else if (a) { xp = 20; log.push('The dragon is too much for you.'); take(); await wound(ctx, log, id, sum(await d(ctx, 2, '2D6 Wounds, ignoring Defense')), 'ignoring Defense'); }
      else { log.push('The Dragon finds you!'); await carry(ctx, log, [id], ['Roll once on the Injury Chart.']); }
    },
    async sellPelts(ctx, log, id, _e, { n }) { const each = [10, 15, 20, 25][levelOf(ctx.camp(), 'tradeCart') - 1]; gain(ctx, id, { gold: each * n }); log.push(`Sold ${plural(n, 'Pelt')} for $${each * n}.`); },
    async traders(ctx, log, id, entry) {
      const roll = sum(await d(ctx, 2, 'Traveling Traders (2D6)')), die = async (n, s, t) => sum(await d(ctx, n, t, s)); log.push(`Rolled ${roll}.`);
      if (roll === 2) { if (normalizeConditionsObject(ctx.get(id).conditions).permanent.some((c) => c?.camp === 'vike_exotic_pet')) { log.push('An Exotic Pet, but you already have one.'); return; } const s = await die(1, 6, 'D6 Dark Stone'), g = 100 * await die(1, 6, 'D6 x $100'); if (await deal(ctx, log, id, 'An Exotic Pet! Choose what it is, and name it.', [['darkStone', s], ['gold', g]])) { const text = 'Once per Adventure, Recover a Grit.'; ctx.set(id, (h) => ({ conditions: appendPermanent(h.conditions, { ...forGood(entry), id: 'vike_exotic_pet', camp: 'vike_exotic_pet', name: 'Exotic Pet', text, effectText: text }) })); } return; }
      if (roll <= 4 || roll === 10 || roll === 11) {
        const worn = roll <= 4, g = await ctx.drawGear?.(), cost = worn ? Math.ceil(await die(1, 6, 'D3 Dark Stone') / 2) : 3;
        if (!g) { log.push(`Draw a Gear card. You may trade ${cost} Dark Stone for it.`); return; }
        const about = [].concat(g.effects || []).filter((t) => typeof t === 'string').join(' ');
        if (await deal(ctx, log, id, `${worn ? 'Worn ' : ''}${g.name}. ${about}`, [['darkStone', cost]])) x.hand(ctx, id, worn ? { ...g, worn: true, name: g.name, effects: [...[].concat(g.effects || []), 'Worn: at the end of each Adventure, roll a D6. On 1 or 2, discard this.'] } : g); return;
      }
      if (roll === 12) { const s = await die(1, 8, 'D8 Dark Stone'), p = await die(3, 6, '3D6 Pelts'); if (await deal(ctx, log, id, 'A Rare Find: an Artifact from a Random World.', [['darkStone', s], ['pelts', p]])) await x.artifact(ctx, log, id); return; }
      const [what, p] = roll <= 6 ? ['Potion', 3] : roll === 7 ? ['Exotic Herbs', 4] : ['Herbs', await die(1, 6, 'D6 Pelts')];
      if (await deal(ctx, log, id, `1 ${what === 'Herbs' ? 'Healing Herbs' : what} Token.`, [['darkStone', 1], ['pelts', p]])) bag(ctx, id, what, 1);
    },
    async pillage(ctx, log, id) { await ctx.edit(flags({ pillage: { ...ctx.camp().stay.flags.pillage, [id]: true } })); log.push('You may roll up to 2 extra dice when you Go on a Raid during this Camp Stay.'); },
    async raid(ctx, log, id, _e, { stat }) {
      const c = ctx.camp(), h = ctx.get(id), others = living(ctx).length - 1;
      const party = has(c, 'raiding_party') && others > 0 ? num(await ctx.number('Raiding Party: how many other Heroes Go on a Raid with you today?', { min: 0, max: others, initial: 0 })) : 0;
      await carry(ctx, log, [id], ['Take 2 Corruption Hits.']);
      const dice = await pool(ctx, id, stat, 4, { extra: Math.min(others, party) + (c.stay.flags.pillage?.[id] ? 2 : 0), eight: has(c, 'expert_raiders') }), of = (n) => count(dice, (v) => v === n);
      log.push(`${stat}: rolled ${dice.join(', ')}.`);
      const gold = 10 * of(4) + 25 * of(5), six = count(dice, (v) => v >= 6), values = [...new Set(dice)], sets = values.filter((v) => of(v) >= 2).length, most = (n) => of(n) > 0 && values.every((v) => v === n || of(v) < of(n));
      if (gold || sets) { gain(ctx, id, { gold, darkStone: sets }); log.push(`Gain ${[gold && `$${gold}`, sets && `${sets} Dark Stone`].filter(Boolean).join(' and ')}.`); }
      if (six) await carry(ctx, log, [id], [`Draw ${six} Loot card${six === 1 ? '' : 's'}.`]);
      await wound(ctx, log, id, of(1) * Math.max(1, num(h.level)), 'ignoring Defense');
      if (most(1)) { await carry(ctx, log, [id], ['Roll once on the Injury Chart.']); log.push('Badly wounded: add +1 to this Injury roll.'); }
      if (most(6)) { await carry(ctx, log, [id], ['Roll once on the Madness Chart.']); log.push('Bloodlust: add +1 to this Madness roll.'); }
    },
    async tribute(ctx, log, id) { const dice = await d(ctx, Math.max(1, num(ctx.get(id).level)), 'Tribute: one die for each Level'), n = count(dice, (v) => v >= 4), stone = dice.includes(6) ? 1 : 0; gain(ctx, id, { gold: 50 * n, darkStone: stone }); log.push(`Rolled ${dice.join(', ')}. Gain $${50 * n}${stone ? ' and 1 Dark Stone' : ''}.`); },
    async rumors(ctx, log, id, entry) {
      const dice = await pool(ctx, id, 'Lore', 5, { noGrit: true, note: ' (no Grit)' }), n = count(dice, (v) => v >= 5); log.push(`Rolled ${dice.join(', ')}.`);
      for (let i = 0; i < n; i++) await carry(ctx, log, [id], [await some(ctx, `5+ number ${i + 1} of ${n}:`, ['Gain 10 XP', 'Recover a Grit']) ? 'Recover 1 Grit.' : 'Gain 10 XP.']);
      if (!n) { log.push('Nothing new.'); return; }
      const six = dice.some((v) => v >= 6), text = `Keep any Grit you had left from Camp, instead of starting with 1.${six ? ' You may ignore the first Depth Event.' : ''}`; next(ctx, id, entry, text); log.push('Next Adventure: ' + text);
    },
    async wolves(ctx, log, id, entry) { const dice = await pool(ctx, id, 'Lore', 5), n = count(dice, (v) => v >= 5); log.push(`Rolled ${dice.join(', ')}.`); if (n) { next(ctx, id, entry, `Start with ${n} extra Rage.`, { start: { rage: n } }); log.push(`Start the next Adventure with ${n} extra Rage.`); } },
    async battleTraining(ctx, log, id) { if (!(await test(ctx, log, id, 'Agility', 5)).passed) return; ctx.set(id, (h) => ({ ...addCampToken(h, TRAINING), xp: num(h.xp) + 10 })); log.push(`Gain 10 XP and 1 Battle Training marker. You have ${tokenCount(ctx.get(id), TRAINING)}.`); },
    async spendTraining(ctx, log, id, entry, { n, skill }) {
      if (tokenCount(ctx.get(id), TRAINING) < n) { log.push('You do not have enough markers.'); return; }
      ctx.set(id, (h) => addCampToken(h, TRAINING, -n));
      if (n < 5) { const text = n === 1 ? 'Gain 1 Rage whenever you kill an Enemy.' : 'Each turn, ignore the first Wound or the first Sanity Damage you would take.'; next(ctx, id, entry, text, { name: TRAINING }); log.push('Next Adventure: ' + text); }
      else if (n === 5) { maxUp(ctx, id, 'Health', 1); maxUp(ctx, id, 'Sanity', 1); log.push('+1 Health and +1 Sanity.'); }
      else { const text = `+1 ${skill}`; ctx.set(id, (h) => ({ conditions: appendPermanent(h.conditions, { ...forGood(entry), id: x.uid(), camp: null, name: TRAINING, effects: { [skill]: 1 }, text, effectText: text }) })); log.push(text + '.'); }
    },
    async wrestleBear(ctx, log, id, entry) {
      const dice = await pool(ctx, id, 'Strength', 5), n = count(dice, (v) => v >= 5); log.push(`Rolled ${dice.join(', ')}.`);
      if (n) { next(ctx, id, entry, `+${n} Max Rage.`, { effects: { 'Max Rage': n } }); log.push(`+${n} Max Rage during the next Adventure.`); } await wound(ctx, log, id, sum(dice.filter((v) => v <= 3)), 'ignoring Defense');
    },
    async purify(ctx, log, id, entry, { n }) {
      const dice = await d(ctx, n, 'Purifying Cleanse'), good = Math.min(count(dice, (v) => v >= 5), num(ctx.get(id).currentCorruption)); log.push(`Rolled ${dice.join(', ')}.`);
      if (good) { gain(ctx, id, { currentCorruption: -good }); log.push(`Removed ${plural(good, 'Corruption Point')}.`); } await wound(ctx, log, id, sum(dice.filter((v) => v <= 3)));
      if (new Set(dice).size < dice.length) { next(ctx, id, entry, 'Start with 1 less Grit.', { start: { grit: -1 } }); log.push('Doubles: start the next Adventure with 1 less Grit.'); }
    },
    async funeral(ctx, log, id, entry, { who, each }) {
      const text = '+1 Max Grit, for honoring the dead.';
      for (const h of living(ctx)) { if (h !== id) gain(ctx, h, { gold: -each }); if (!normalizeConditionsObject(ctx.get(h).conditions).permanent.some((c) => c?.camp === entry.id)) ctx.set(h, (y) => ({ conditions: appendPermanent(y.conditions, forGood(entry, { effects: { Grit: 1 }, text, effectText: text })) })); }
      log.push(`${nameOf(ctx.get(who))} is given to the flames. Each living Hero paid $${each} and is +1 Max Grit (only once ever).`);
    },
    async bath(ctx, log, id) { const h = ctx.get(id), up = (k) => (num(h['current' + k] ?? h['max' + k]) < num(h['max' + k] ?? 10) ? 1 : 0); gain(ctx, id, { currentHealth: up('Health'), currentSanity: up('Sanity') }); const [v] = await d(ctx, 1, 'Recover a Grit on 4+'); log.push(`Heal 1 Wound and 1 Sanity. Rolled ${v}.`); if (v >= 4) await carry(ctx, log, [id], ['Recover 1 Grit.']); },
    async tattoo(ctx, log, id, entry, { slot }) { const text = `${entry.text.slice(1).join(' ')} (${slot}: only while no Clothing covers it.)`; ctx.set(id, (h) => ({ conditions: appendPermanent(h.conditions, forGood(entry, { id: x.uid(), name: `${entry.name} Tattoo`, tattoo: slot, covers: TATTOO[slot], text, effectText: text })) })); log.push(`${entry.name} on your ${slot}.`); },

    async warStory(ctx, log, id) { const dice = await pool(ctx, id, 'Lore', 5, { eight: ill(ctx.get(id)) }), n = count(dice, (v) => v >= 5), bad = count(dice, (v) => v <= 2); log.push(`Rolled ${dice.join(', ')}. Gain ${10 * n} XP.`); if (n) gain(ctx, id, { xp: 10 * n }); if (bad) await carry(ctx, log, [id], [`Take ${plural(bad, 'Corruption Hit')}.`]); },
    async aura(ctx, log, id, entry) {
      if (!(await test(ctx, log, id, ...entry.test)).passed) return;
      ctx.set(id, (h) => { const c = normalizeConditionsObject(h.conditions); return { conditions: { ...c, temporary: [...c.temporary.filter((t) => !t?.aura), forNext(entry, x.uid(), { aura: true, text: entry.gives, effectText: entry.gives })] } }; }); log.push(`${entry.name} is upon you. ${entry.gives}`);
    },
    async chess(ctx, log, id, _e, { bet }) {
      let free = 7, bank = [], stage = 0, redo = skillOf(ctx.get(id), 'Cunning') >= 4; const need = [4, 3, 2];
      for (let turn = 0; turn < 60; turn++) {
        let [king] = await d(ctx, 1, 'Your King (D8)', 8), dice = await d(ctx, free, `Opponent ${stage + 1} of 3: bank ${need[stage]} of one number`);
        if (redo) {
          const i = await some(ctx, `King ${king}. Dice ${[...dice].sort().join(' ')}. ${bank.length ? `Banked ${[...bank].sort().join(' ')}. ` : ''}Dice that match the King are taken. Re-roll one die? Once in the game.`, ['Keep them', `Re-roll the King (${king})`, ...[...new Set(dice)].sort().map((v) => `Re-roll a ${v}`)]);
          if (i === 1) { [king] = await d(ctx, 1, 'The King again (D8)', 8); redo = false; } else if (i > 1) { const v = [...new Set(dice)].sort()[i - 2], at = dice.indexOf(v), [again] = await d(ctx, 1, `The ${v} again`); dice = dice.map((y, k) => (k === at ? again : y)); redo = false; }
        }
        const taken = count([...dice, ...bank], (v) => v === king); dice = dice.filter((v) => v !== king); bank = bank.filter((v) => v !== king);
        log.push(`King ${king}: ${taken ? `${plural(taken, 'piece')} taken` : 'nothing taken'}. ${dice.length + bank.length} left.`);
        const top = () => Math.max(0, ...bank.map((v) => count(bank, (y) => y === v)));
        while (dice.length && top() < need[stage]) {
          const kinds = [...new Set(dice)].sort(), i = await some(ctx, `Opponent ${stage + 1} of 3: bank ${need[stage]} of one number.\n\nRolled: ${[...dice].sort().join(' ')}\nBanked: ${[...bank].sort().join(' ') || 'nothing'}`, [...kinds.map((v) => `Bank ${count(dice, (y) => y === v)} x ${v}`), 'Roll the rest again']);
          if (i >= kinds.length) break; bank.push(...dice.filter((v) => v === kinds[i])); dice = dice.filter((v) => v !== kinds[i]);
        }
        const left = dice.length + bank.length;
        if (top() >= need[stage]) { stage++; log.push(`Opponent ${stage} is beaten.`); bank = []; free = left; if (stage === 3) { log.push('You win the game!'); await challenge(ctx, log, id, 3 * bet); await carry(ctx, log, [id], ctx.camp().stay.flags.noHeal ? [] : ['Recover 1 Grit.']); return; } } else free = dice.length;
        if (left < need[stage]) { log.push(`Too few pieces left. You lose your Bet of $${bet}.`); return; }
        if (!free) { free = bank.length; bank = []; }
      }
    },
    async expeditionMap(ctx, log, id, _e, { xp, won }) { gain(ctx, id, { xp }); log.push(`Gain ${xp} XP.`); if (won) await fund(ctx, log, 50 * (await d(ctx, 1, 'D6 x $50'))[0]); },
    async planAttack(ctx, log, id, entry, { bold, swap }) {
      const text = (bold ? 'Aggressive: each Threat card counts as Ambushing on the D6 roll of 4+. Enemies that are already Ambushing get +2 Combat/Shots on their first turn instead. You are +1 Initiative and +1 Move.' : 'Cautious: you may cancel any Depth Event on the D6 roll of 5+ each (no Grit). While not in a Fight, all Heroes are -1 Move (minimum 1).') + (swap ? ` Each time a Clue is found, you may swap to ${bold ? 'Cautious' : 'Aggressive'}${bold ? ' (and lose the +1s)' : ' (+1 Initiative and +1 Move)'}.` : '');
      for (const h of living(ctx)) next(ctx, h, entry, text, { effects: bold ? { Initiative: 1, Move: 1 } : {} }); log.push('Next Adventure, for every Hero. ' + text);
    },
    async guide(ctx, log, id, entry) {
      const h = ctx.get(id), dice = await pool(ctx, id, 'Lore', 4, { extra: -num(h.currentCorruption), note: ', -1 for each Corruption Point' }), n = count(dice, (v) => v >= 4) + count(dice, (v) => v >= 6); log.push(`Rolled ${dice.join(', ')}: ${plural(n, 'success').replace('successs', 'successes')}.`);
      const text = n === 0 ? `Misled: move the Darkness marker ${await d3(ctx, 'Misled: D3 spaces')} spaces forward at the start of the Adventure.` : n === 1 ? 'Shortcut: no Hold Back the Darkness roll in the first turn.' : n <= 3 ? 'Local Supplies: once, at any time, gain a free Rum or Bandages Side Bag Token.' : n === 4 ? 'A Local Eye: +5 XP for each Scavenge card you draw.' : 'Hidden Find: draw a Loot card at the start of the Adventure.';
      for (const who of n < 2 ? [id] : living(ctx)) next(ctx, who, entry, text); log.push('Next Adventure. ' + text);
    },
    async tradeLocals(ctx, log, id, entry, { way, item, name }) {
      if (way === 1) { const gold = 50 * (await d(ctx, 1, 'D6 x $50'))[0]; gain(ctx, id, { gold: -gold }); log.push(`You give $${gold}.`); }
      if (way === 2) { const n = await d3(ctx, 'D3 different Side Bag Tokens'); for (let i = 0, gone = []; i < n; i++) { const list = (ctx.get(id).sidebags?.items || []).filter((t) => num(t.qty ?? 1) > 0 && !gone.includes(t.name)), t = list[await some(ctx, `Give Token ${i + 1} of ${n}.`, list.map((y) => y.name))]; if (!t) break; gone = [...gone, t.name]; bag(ctx, id, t.name, -1); log.push(`You give 1 ${t.name}.`); } }
      if (way === 3) { const n = 1 + await d3(ctx, 'D3+1 Dark Stone'); gain(ctx, id, { darkStone: -n }); log.push(`You give ${n} Dark Stone.`); }
      if (item) { ctx.set(id, (h) => ({ inventory: h.inventory.filter((i) => i?.id !== item) })); log.push(`You give ${name}.`); }
      const plus = [0, 1, 1, 2, 3, 4][way] + (hasKeyword(ctx.get(id), 'Holy') ? 1 : 0), dice = await d(ctx, 2, `Trade (2D6 +${plus})`), n = sum(dice) + plus; log.push(`Rolled ${dice.join(' + ')} + ${plus} = ${n}.`);
      if (n <= 4) log.push('Trinkets: nothing of use.'); else if (n <= 9) await carry(ctx, log, [id], [n <= 7 ? 'Draw 1 Loot card.' : 'Draw 2 Loot cards.']);
      else if (n <= 11) { const text = 'Blessing: at the start of each turn, Recover a Grit on the D6 roll of 5+.'; next(ctx, id, entry, text, { name: 'Blessing' }); log.push('Next Adventure. ' + text); } else await x.artifact(ctx, log, id);
    },
    async cannons(ctx, log, id, entry) { const c = ctx.camp(), text = `While in the Spanish Fort, roll a D6 at the start of each Fight (no Grit). On ${has(c, 'accuracy') ? 4 : 5}+, every Enemy enters play with ${has(c, 'cannon_shot') ? 'Peril Die-2' : 'D6-3'} Wounds on it (roll for each). No XP for this Damage.`; next(ctx, id, entry, text); log.push('Next Adventure. ' + text); },
    async nest(ctx, log, id, entry) {
      const t = await test(ctx, log, id, 'Cunning', 6), level = levelOf(ctx.camp(), 'anchoredShip'), decks = ['Spanish Fort Encounters', 'Spanish Fort Map cards', 'Gear', ...(level >= 2 ? ['Spanish Fort Artifacts'] : []), ...(level >= 3 ? ['Darkness'] : []), ...(level >= 4 ? ['Growing Dread'] : [])]; if (!t.passed) return;
      const text = `At the start, ${plural(t.hits, 'time')}: look at the top 2 cards of one deck, put 1 back on top and discard the other. Decks: ${decks.join(', ')}.`; gain(ctx, id, { xp: 15 }); next(ctx, id, entry, text); log.push('Gain 15 XP. Next Adventure. ' + text);
    },
    async shipDuties(ctx, log, id, _e, { i }) {
      if (i === 0) { const dice = await pool(ctx, id, 'Strength', 4), n = count(dice, (v) => v >= 4), six = count(dice, (v) => v >= 6); gain(ctx, id, { xp: 5 * n }); log.push(`Rolled ${dice.join(', ')}. Gain ${5 * n} XP.`); if (six && !ctx.camp().stay.flags.noHeal) await carry(ctx, log, [id], [`Recover ${six} Grit.`]); return; }
      if (i === 1) {
        const want = 1 + await some(ctx, 'Roll how many dice?', ['1', '2', '3', '4']), dice = await d(ctx, want, 'Clear Barnacles'), good = count(dice, (v) => v >= 5), mad = count(dice, (v) => v === 2); log.push(`Rolled ${dice.join(', ')}.`);
        if (good) await fund(ctx, log, 25 * good * Math.max(1, num(ctx.get(id).level)), 'anchoredShip'); await wound(ctx, log, id, 2 * count(dice, (v) => v === 1)); if (mad) await carry(ctx, log, [id], [`Take ${mad} Sanity Damage, ignoring Willpower.`]); return;
      }
      await ctx.edit(flags({ cooked: true }));
      const dice = await pool(ctx, id, 'Lore', 5); log.push(`Lore 5+: rolled ${dice.join(', ')}.`);
      if (dice.some((v) => v >= 5)) { gain(ctx, id, { xp: 20 }); log.push('A fine meal. Gain 20 XP.'); if (!ctx.camp().stay.flags.noHeal) for (const h of living(ctx)) await mix(ctx, log, h, 2); if (dice.some((v) => v >= 6)) await shift(ctx, log, -1); return; }
      for (const h of living(ctx)) { const [n] = await d(ctx, 1, `${nameOf(ctx.get(h))}: D6 Wounds/Sanity`), body = Math.max(0, Math.min(n, Math.floor(num(await ctx.number(`${nameOf(ctx.get(h))} takes ${n}. How many of them Wounds?`, { min: 0, max: n, initial: n }))))); await wound(ctx, log, h, body); if (n > body) await carry(ctx, log, [h], [`Take ${n - body} Sanity Damage, ignoring Willpower.`]); }
    },
    async targets(ctx, log, id, entry) { const c = ctx.camp(), often = has(c, 'moving_targets') ? 'Once per turn' : has(c, 'enhanced_targets') ? 'Once per Fight' : 'Once', text = `${often}, you may Re-roll one of your Ranged To Hit rolls for a Gun or Bow, even if it was already Re-rolled.`; next(ctx, id, entry, text); log.push('Next Adventure. ' + text); },
  };
}
