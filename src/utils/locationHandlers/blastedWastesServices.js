// Blasted Wastes Town services: Desert Marketplace, Temple, Scavenger Doc and Gladiator Arena,
// following the text on each printed service.
//
// ctx = { getHero(), posse(), updateHero(patchOrFn), roll(n, sides, label),
//         promptChoice(title, options) -> index or -1, promptNumber(label, { min, max, initial }),
//         gritReroll(rolls) -> rolls, forced (no way to back out), drawArtifact() -> { artifact, world } | null, endVisit(), flags }
// Returns { used, log }. `used` is false when nothing was paid or rolled.
import { hasKeyword } from '../keywords.js';
import { applyAction } from '../cardEffects.js';
import { ailments, killPatch, maxGritOf, owePatch, removeCondition, skillOf, skillTest } from '../heroConditions.js';
import { appendPermanent, appendTemporary, normalizeConditionsObject } from '../mergeConditions.js';
import { newItem } from '../items.js';
import { performTempleService } from './templeServices.js';

const stop = (...log) => ({ used: false, log });
const num = (v) => Number(v) || 0;
const sum = (list) => list.reduce((a, b) => a + b, 0);

export function wastesTools(ctx) {
  const hero = () => ctx.getHero();
  const roll = async (n, label, sides = 6) => (await ctx.roll(n, sides, label)).map(Number);
  const pay = (gold) => ctx.updateHero((h) => ({ gold: Math.max(0, num(h.gold) - gold) }));
  const gain = (field, n) => ctx.updateHero((h) => ({ [field]: num(h[field]) + n }));
  /** One effect with the right save, such as effect('corruption', 1). */
  const effect = async (log, kind, amount) => {
    const r = await applyAction({ hero: hero(), action: { kind, amount: String(amount) }, ui: { roll: ctx.roll, promptChoice: ctx.promptChoice } });
    ctx.updateHero(r.patch);
    log.push(...r.log);
  };
  const test = async (log, stat, target, needed = 1) => {
    const rules = skillTest(hero());
    let rolls = await roll(rules.dice(Math.max(1, skillOf(hero(), stat))), `${stat} ${target}+ test`);
    const count = () => rolls.filter((r) => rules.result(r) >= target).length;
    if (ctx.gritReroll && count() < needed) rolls = await ctx.gritReroll(rolls);
    const successes = count();
    log.push(`${stat} ${target}+${needed > 1 ? ` (${needed} successes)` : ''}: rolled ${rolls.join(', ')}. ${successes >= needed ? 'Passed' : 'Failed'}.`);
    return successes >= needed ? successes : 0;
  };
  const recoverGrit = (log, n) => {
    const got = Math.min(n, Math.max(0, maxGritOf(hero()) - num(hero().currentGrit)));
    if (got) gain('currentGrit', got);
    log.push(got ? `Recover ${got} Grit.` : 'You already have your Max Grit.');
  };
  return { hero, roll, pay, gain, effect, test, recoverGrit };
}

/** Surgery and Banishment share one printed table. */
async function treat(ctx, { kinds, minus, cost, mod = 0, title }) {
  const { hero, roll, pay } = wastesTools(ctx);
  const LABEL = { injury: 'Injury', mutation: 'Mutation', parasite: 'Parasite', madness: 'Madness', curse: 'Curse' };
  const list = ailments(hero(), kinds).filter((a) => !a.surgeryLocked);
  if (!list.length) return stop(`This Hero has no ${kinds.map((k) => LABEL[k]).join(', ')} to remove.`);
  if (num(hero().gold) < cost) return stop(`This costs $${cost}. You have $${num(hero().gold)}.`);
  const pick = await ctx.promptChoice(`${title}: what do you want removed?`, [...list.map((a) => ({ label: `${LABEL[a.kind]}: ${a.name}` })), { label: 'Cancel' }]);
  const chosen = list[pick];
  if (!chosen) return stop('Cancelled. Nothing was paid.');
  pay(cost);
  const change = mod - (chosen.kind === minus ? 1 : 0);
  const [die] = await roll(1, title);
  const total = Math.max(0, die + change);
  const log = [`Paid $${cost}. Rolled ${die}${change ? ` ${change > 0 ? '+' : '-'} ${Math.abs(change)} = ${total}` : ''}.`];
  if (total <= 0) {
    ctx.updateHero(killPatch());
    log.push('Dead! Your Hero is killed.');
  } else if (total === 1) {
    const [lost] = await roll(1, 'Health and Sanity lost permanently (D6)');
    const health = Math.max(0, Math.min(lost, await ctx.promptNumber(`Lose ${lost} Health/Sanity permanently, any mix.\nHow many from Max Health? The rest comes from Max Sanity.`, { min: 0, max: lost, initial: Math.ceil(lost / 2) })));
    ctx.updateHero((h) => {
      const maxHealth = Math.max(1, num(h.maxHealth ?? 10) - health), maxSanity = Math.max(1, num(h.maxSanity ?? 10) - (lost - health));
      return { maxHealth, maxSanity, currentHealth: Math.min(maxHealth, num(h.currentHealth ?? maxHealth)), currentSanity: Math.min(maxSanity, num(h.currentSanity ?? maxSanity)) };
    });
    log.push(`${chosen.name} is not Healed. You lose ${health} Max Health and ${lost - health} Max Sanity permanently.`);
  } else if (total <= 3) log.push(`Failed. ${chosen.name} is not Healed.`);
  else {
    ctx.updateHero((h) => removeCondition(h, chosen.kind, chosen) || {});
    log.push(`Success! ${chosen.name} is Healed.`);
  }
  return { used: true, log };
}

/** D6-2 Corruption removed, or D6 Sanity Damage. Church and Temple both use this. */
export async function banishCorruption(ctx, name = 'Banish Corruption') {
  const { hero, roll, pay, effect } = wastesTools(ctx);
  if (num(hero().gold) < 100) return stop(`This costs $100. You have $${num(hero().gold)}.`);
  pay(100);
  const [die] = await roll(1, `${name}: D6-2 Corruption`);
  const removed = Math.min(num(hero().currentCorruption), Math.max(0, die - 2));
  const log = [`Paid $100. Rolled ${die}: D6-2 = ${Math.max(0, die - 2)}.`];
  if (removed) {
    ctx.updateHero((h) => ({ currentCorruption: Math.max(0, num(h.currentCorruption) - removed) }));
    log.push(`Removed ${removed} Corruption.`);
  } else {
    log.push('No Corruption was removed.');
    await effect(log, 'sanity', 'D6');
  }
  return { used: true, log };
}

const BETS = [
  ['Setting Suns: lower than both Suns', (w, [a, b]) => w < a],
  ['Lost in the Desert: between both Suns', (w, [a, b]) => w > a && w < b],
  ['Fire in the Sky: higher than both Suns', (w, [a, b]) => w > b],
  ['Dust and Bones: matches either Sun', (w, [a, b]) => w === a || w === b],
  ['Escape to Freedom: matches both Suns (pays 5x)', (w, [a, b]) => a === b && w === a],
];

/** Wins on one Wanderer die: Suns are sorted low to high. */
export const wandererWins = (bet, wanderer, suns) => BETS[bet][1](wanderer, [...suns].sort((a, b) => a - b));

async function eanarriDice(ctx) {
  const { hero, roll, pay, gain } = wastesTools(ctx);
  const gold = num(hero().gold);
  if (gold < 25) return stop(`The smallest bet is $25. You have $${gold}.`);
  const bet = await ctx.promptNumber(`Bet how much? ($25 to $${Math.min(100, gold)})`, { min: 0, max: Math.min(100, gold), initial: 25 });
  if (!(bet >= 25)) return stop('Cancelled. The smallest bet is $25.');
  const suns = await roll(2, 'Desert Suns (2 dice)');
  const pick = await ctx.promptChoice(`Desert Suns: ${suns.join(' and ')}. You bet $${bet}.\nWhere will the Wanderer land?`, BETS.map(([label]) => ({ label })));
  pay(bet);
  const log = [`Bet $${bet}. Desert Suns: ${suns.join(' and ')}.`];
  const choice = BETS[pick] ? pick : 0;
  log.push(`You chose ${BETS[choice][0]}.`);
  let total = 0;
  for (let i = 1; i <= 4; i++) {
    let die = await roll(1, `Wanderer die ${i}`);
    if (ctx.gritReroll && !wandererWins(choice, die[0], suns)) die = await ctx.gritReroll(die);
    if (!wandererWins(choice, die[0], suns)) { log.push(`Wanderer ${i}: ${die[0]}. No match. Your bet is lost.`); return { used: true, log }; }
    total = i === 1 ? bet * (choice === 4 ? 5 : 2) : total * 2;
    log.push(`Wanderer ${i}: ${die[0]}. A match! You have $${total}.`);
    if (i < 4 && await ctx.promptChoice(`The Wanderer matched. You have $${total}.\nPush your luck for $${total * 2}? A miss loses everything.`, [{ label: `Take the $${total}` }, { label: 'Roll another Wanderer' }]) !== 1) break;
  }
  gain('gold', total);
  log.push(`You collect $${total}.`);
  return { used: true, log };
}

async function slotPot(ctx) {
  const { hero, roll, pay, gain, effect } = wastesTools(ctx);
  if (num(hero().gold) < 25) return stop(`This costs $25. You have $${num(hero().gold)}.`);
  const pick = Math.round(await ctx.promptNumber('Slot-Pot: choose a number from 1 to 6.', { min: 0, max: 6, initial: 6 }));
  if (!(pick >= 1)) return stop('Cancelled. Nothing was paid.');
  pay(25);
  let dice = await roll(3, `Slot-Pot: you need ${pick}s`);
  if (ctx.gritReroll && dice.some((d) => d !== pick)) dice = await ctx.gritReroll(dice);
  const hits = dice.filter((d) => d === pick).length;
  const log = [`Paid $25 and chose ${pick}. Rolled ${dice.join(', ')}.`];
  if (hits) { gain('gold', hits * 100); log.push(`${hits} match${hits > 1 ? 'es' : ''}: gain $${hits * 100}.`); }
  if (hits === 3) {
    const drawn = ctx.drawArtifact?.();
    if (drawn) { ctx.updateHero((h) => ({ inventory: [...(h.inventory || []), newItem(drawn.artifact)] })); log.push(`Full Pot! You draw an Artifact: ${drawn.artifact.name} (${drawn.world}).`); }
    else log.push('Full Pot! Draw an Artifact card.');
  }
  if (!hits) {
    log.push('You fumbled the Pot-Bot.');
    await effect(log, 'corruption', 1);
    if (num(hero().gold) >= 25) { pay(25); log.push('Paid an extra $25.'); }
    else { ctx.updateHero((h) => owePatch(h, 'injury', 'Slot-Pot')); log.push('You cannot pay the extra $25. Roll once on the Injury chart in the Conditions tab.'); }
  }
  return { used: true, log };
}

const RESEARCH = {
  scav_research_fungus: { field: 'fungus', name: 'Fungus Research', target: 5, xp: 10,
    text: (n) => (n >= 2 ? 'When you use a Plant or Fungus item, roll a D6. On 5 or 6 you keep it.' : 'When you use a Plant or Fungus item, roll a D6. On 6 you keep it.') },
  scav_research_alien: { field: 'alien', name: 'Alien Research', target: 6, xp: 25,
    text: (n) => ['+1 Lore in the Blasted Wastes OtherWorld.', n >= 3 && '+1 Damage against Alien Enemies.'].filter(Boolean).join(' ') },
};
async function research(ctx, id) {
  const { hero, gain, test } = wastesTools(ctx);
  const r = RESEARCH[id];
  const medical = hasKeyword(hero(), 'Medical');
  if (!medical && skillOf(hero(), 'Cunning') < 4) return stop('Medical Heroes, or Heroes with Cunning 4 or higher, only.');
  const log = [];
  if (await test(log, 'Cunning', r.target)) {
    gain('xp', r.xp);
    ctx.updateHero((h) => {
      const markers = num(h.researchMarkers?.[r.field]) + 1;
      const cur = normalizeConditionsObject(h.conditions);
      const permanent = cur.permanent.filter((c) => c?.id !== id);
      return { researchMarkers: { ...(h.researchMarkers || {}), [r.field]: markers },
        conditions: appendPermanent({ ...cur, permanent }, { id, name: r.name, effectText: `${markers} marker${markers > 1 ? 's' : ''}. ${r.text(markers)}`, source: 'Scavenger Doc' }) };
    });
    const n = hero().researchMarkers[r.field];
    log.push(`Gain ${r.xp} XP and 1 ${r.name} marker. You have ${n}. ${r.text(n)}`);
  }
  log.push('Your Location Visit is over.');
  ctx.endVisit?.();
  return { used: true, log };
}

/** Who wins a Match: 'larger', 'smaller', or null when it is tied and nobody rolled a 3. */
export function matchWinner(dice) {
  const n = (face) => dice.filter((d) => d === face).length;
  const smaller = n(1) * 2 + n(2);
  const larger = n(4) + n(5) + n(6) * 2;
  if (larger !== smaller) return larger > smaller ? 'larger' : 'smaller';
  return n(3) ? 'larger' : null;
}

async function betOnMatch(ctx) {
  const { hero, roll, pay, gain, recoverGrit } = wastesTools(ctx);
  const flags = ctx.flags || {};
  const max = Math.min(150, num(hero().gold));
  if (max < 10) return stop(`The smallest bet is $10. You have $${num(hero().gold)}.`);
  const bet = Math.floor(await ctx.promptNumber(`Bet how much? ($10 to $${max})`, { min: 0, max, initial: Math.min(50, max) }));
  if (!(bet >= 10)) return stop('Cancelled. The smallest bet is $10.');
  const pick = await ctx.promptChoice(`You bet $${bet}. On which fighter?`, [{ label: 'Larger Fighter (pays 2x)' }, { label: 'Smaller Scrappy One (pays 3x)' }, { label: 'Cancel' }]);
  if (pick !== 0 && pick !== 1) return stop('Cancelled. Nothing was paid.');
  const mine = pick === 0 ? 'larger' : 'smaller';
  const NAME = { larger: 'the Larger Fighter', smaller: 'the Smaller Scrappy One' };
  pay(bet);
  const dice = await roll(5 + num(flags.extraBetDice), 'Bet on a Match: watch the battle');
  const log = [`Bet $${bet} on ${NAME[mine]}. Rolled ${dice.join(', ')}.`];
  if (num(hero().currentGrit) > 0) {
    const leader = matchWinner(dice);
    const cheer = await ctx.promptChoice(`Rolled ${dice.join(', ')}. ${leader ? `${NAME[leader].replace('the', 'The')} is winning` : 'It is a tie'}.\nUse 1 Grit to Cheer and re-roll one die?`, [{ label: 'No' }, ...dice.map((d) => ({ label: `Re-roll the ${d}` }))]);
    if (cheer > 0) {
      ctx.updateHero((h) => ({ currentGrit: Math.max(0, num(h.currentGrit) - 1) }));
      const was = dice[cheer - 1];
      [dice[cheer - 1]] = await roll(1, `Cheer: re-roll the ${was}`);
      log.push(`You Cheer (1 Grit): the ${was} becomes a ${dice[cheer - 1]}.`);
    }
  }
  if (flags.carnage && dice.filter((d) => d === 3).length >= 2) {
    log.push('Carnage! The fighters tear each other apart. All bets are lost.');
    recoverGrit(log, 1);
    return { used: true, log };
  }
  const winner = matchWinner(dice);
  if (!winner) {
    gain('gold', bet);
    log.push(`A dead tie with no 3s. The card does not cover this, so you get your $${bet} back.`);
  } else if (winner !== mine) log.push(`${NAME[winner].replace('the', 'The')} wins. You lose your bet.`);
  else {
    const bonus = num(flags.bonusPerSixOrOne) * dice.filter((d) => d === (mine === 'larger' ? 6 : 1)).length;
    const won = bet * (mine === 'larger' ? 2 : 3) + bonus;
    gain('gold', won);
    log.push(`${NAME[winner].replace('the', 'The')} wins! You collect $${won}${bonus ? `, with a $${bonus} bonus` : ''}.`);
  }
  return { used: true, log };
}

const SKILLS = ['Agility', 'Cunning', 'Spirit', 'Strength', 'Lore', 'Luck'];
const FIGHT = [['A', 6, 1], ['B', 5, 1], ['C', 5, 2]];
async function fightInArena(ctx) {
  const { hero, gain, test } = wastesTools(ctx);
  const flags = ctx.flags || {};
  const chosen = [];
  for (const [name, target, needed] of FIGHT) {
    // Black Smoke and Spinning Wheels: Luck must be one of the three.
    const mustLuck = flags.fightRequiresLuck && chosen.length === 2 && !chosen.includes('Luck');
    const open = mustLuck ? ['Luck'] : SKILLS.filter((s) => !chosen.includes(s));
    const options = open.map((s) => ({ label: `${s} (${Math.max(1, skillOf(hero(), s))} dice)` }));
    if (!ctx.forced) options.push({ label: 'Cancel' });
    const note = flags.fightRequiresLuck && !chosen.includes('Luck') ? '\nLuck must be one of your 3 Skills today.' : '';
    let pick = -1;
    do pick = await ctx.promptChoice(`Fight in the Arena, Skill ${name}: ${target}+ test${needed > 1 ? ` with at least ${needed} successes` : ''}.\nWhich Skill?${note}`, options);
    while (ctx.forced && !open[pick]);
    if (!open[pick]) return stop('You stay in the stands.');
    chosen.push(open[pick]);
  }
  const log = [];
  let passed = 0;
  for (const [i, [, target, needed]] of FIGHT.entries()) if (await test(log, chosen[i], target, needed)) passed++;
  if (!passed) {
    ctx.updateHero(killPatch());
    log.push('All 3 tests failed. You are killed in the arena.');
    return { used: true, log };
  }
  gain('xp', passed * 20);
  gain('gold', passed * 300);
  log.push(`${passed} passed: gain ${passed * 20} XP and $${passed * 300}.`);
  let injuries = 3 - passed;
  if (injuries && flags.ignoreFirstInjury) { injuries--; log.push('Singing and Chanting: you ignore the first Injury roll.'); }
  for (let i = 0; i < injuries; i++) ctx.updateHero((h) => owePatch(h, 'injury', 'Fight in the Arena'));
  if (injuries) log.push(`Roll ${injuries === 1 ? 'once' : 'twice'} on the Injury chart in the Conditions tab.`);
  if (passed === 3) {
    gain('xp', 40);
    const drawn = ctx.drawArtifact?.();
    if (drawn) ctx.updateHero((h) => ({ inventory: [...(h.inventory || []), newItem(drawn.artifact)] }));
    log.push(`Champion! Gain an extra 40 XP. ${drawn ? `You take an Artifact from your opponent: ${drawn.artifact.name} (${drawn.world}).` : 'Draw a World card, then an Artifact from that World.'}`);
  }
  return { used: true, log };
}

async function pitDoc(ctx) {
  const { hero, roll, pay } = wastesTools(ctx);
  const list = ailments(hero(), ['injury']).filter((a) => !a.surgeryLocked);
  if (!list.length) return stop('This Hero has no Injury to remove.');
  if (num(hero().gold) < 350) return stop(`This costs $350. You have $${num(hero().gold)}.`);
  const chosen = list[await ctx.promptChoice('Pit Doc: which Injury?', [...list.map((a) => ({ label: a.name })), { label: 'Cancel' }])];
  if (!chosen) return stop('Cancelled. Nothing was paid.');
  pay(350);
  const [die] = await roll(1, 'Pit Doc Surgery');
  const log = [`Paid $350. Rolled ${die}.`];
  if (die <= 2) log.push(`Failed. ${chosen.name} is not Healed.`);
  else {
    ctx.updateHero((h) => removeCondition(h, 'injury', chosen) || {});
    if (die === 3) ctx.updateHero((h) => {
      const maxHealth = Math.max(1, num(h.maxHealth ?? 10) - 1);
      return { maxHealth, currentHealth: Math.min(maxHealth, num(h.currentHealth ?? maxHealth)) };
    });
    log.push(die === 3 ? `Not quite good as new. ${chosen.name} is Healed, but you have -1 Max Health permanently.` : `Success! ${chosen.name} is Healed.`);
  }
  return { used: true, log };
}

export const ARENA_TRICKS = [
  { id: 'arena_diving_roll', name: 'Diving Roll', effectText: 'Once per Adventure, you may ignore all Damage you would take from a single Hit and immediately shift one space in any direction.' },
  { id: 'arena_dirty_trick', name: 'Dirty Trick', effectText: "Once per Fight, take 1 Corruption Hit to ignore a target's Defense for a single Combat Hit." },
  { id: 'arena_reflexes', name: "Gladiator's Reflexes", effectText: 'You are +2 Initiative in the first turn of a Fight.', rules: { firstRoundInitiativeDelta: 2 } },
];
async function trainWithVeteran(ctx) {
  const { hero, roll, pay, gain, recoverGrit } = wastesTools(ctx);
  if (num(hero().gold) < 200) return stop(`This costs $200. You have $${num(hero().gold)}.`);
  const grit = Math.min(num(hero().currentGrit), maxGritOf(hero()));
  const mod = num(ctx.flags?.trainModifier);
  const spend = grit ? await ctx.promptChoice(`Train with Arena Veteran ($200)${mod ? `. Today: ${mod > 0 ? '+' : ''}${mod} to the result` : ''}.\nSpend Grit first for +1 each?`,
    [...Array.from({ length: grit + 1 }, (_, i) => ({ label: i ? `Spend ${i} Grit` : 'Spend no Grit' })), { label: 'Cancel' }]) : 0;
  if (spend < 0 || spend > grit) return stop('Cancelled. Nothing was paid.');
  pay(200);
  if (spend) ctx.updateHero((h) => ({ currentGrit: Math.max(0, num(h.currentGrit) - spend) }));
  const dice = await roll(2, 'Train with Arena Veteran (2D6)');
  const total = Math.max(0, sum(dice) + spend + mod);
  const log = [`Paid $200. Rolled ${dice.join(' + ')}${spend ? ` + ${spend} Grit` : ''}${mod ? ` ${mod > 0 ? '+' : '-'} ${Math.abs(mod)} trainer` : ''} = ${total}.`];
  if (total <= 3) log.push('Poor Training. No Effect.');
  else if (total <= 5) {
    gain('xp', 25);
    log.push('Getting Better. Gain 25 XP.');
    const [d] = await roll(1, 'Recover D3 Grit (1-2 = 1, 3-4 = 2, 5-6 = 3)');
    recoverGrit(log, Math.ceil(d / 2));
  } else if (total <= 10) {
    gain('xp', 10);
    ctx.updateHero((h) => ({ conditions: appendTemporary(h.conditions, { id: `arena_training_${Date.now()}`, name: 'Something to Work On', duration: 'nextAdventure', source: 'Gladiator Arena',
      effectText: 'Once during the next Adventure, you may ignore all Damage you would take from a single Hit.' }) }));
    log.push('Something to Work On. Gain 10 XP. Once during the next Adventure, you may ignore all Damage from a single Hit.');
  } else {
    const known = normalizeConditionsObject(hero().conditions).permanent.map((c) => c?.id);
    const open = ARENA_TRICKS.filter((t) => !known.includes(t.id));
    if (!open.length) log.push('New Trick! You already know all three.');
    else {
      const trick = open[await ctx.promptChoice('New Trick! Choose one to gain permanently.', open.map((t) => ({ label: `${t.name}: ${t.effectText}` })))] || open[0];
      ctx.updateHero((h) => ({ conditions: appendPermanent(h.conditions, { ...trick, source: 'Gladiator Arena' }) }));
      log.push(`New Trick! You learn ${trick.name}. ${trick.effectText}`);
    }
  }
  return { used: true, log };
}

export async function performWastesService(id, ctx) {
  const { hero, roll, pay, gain, effect, test, recoverGrit } = wastesTools(ctx);
  const gold = num(hero().gold);
  const short = (cost) => stop(`This costs $${cost}. You have $${gold}.`);
  const flags = ctx.flags || {};
  const log = [];
  if (String(id).startsWith('temple_')) {
    const res = await performTempleService(id, ctx, { hero, roll, gain, effect });
    if (res) return res;
  }
  switch (id) {
    case 'dm_sell_dark_stone': {
      const have = num(hero().darkStone);
      if (!have) return stop('You have no Dark Stone to sell.');
      const n = Math.max(0, Math.min(have, Math.floor(await ctx.promptNumber(`Sell how many Dark Stone? (0 to ${have})`, { min: 0, max: have, initial: have }))));
      if (!n) return stop('Nothing was sold.');
      const dice = (await roll(n, 'Dark Stone: Peril Die x $20 for each shard (1-2 is 3, 3-4 is 4)')).map((d) => [3, 3, 4, 4, 5, 6][d - 1]);
      ctx.updateHero((h) => ({ darkStone: Math.max(0, num(h.darkStone) - n), gold: num(h.gold) + sum(dice) * 20 }));
      return { used: true, log: [`Sold ${n} Dark Stone. Rolled ${dice.join(', ')} x $20 = $${sum(dice) * 20}.`] };
    }
    case 'dm_get_a_drink':
      if (gold < 10) return short(10);
      pay(10); log.push('Paid $10.');
      await effect(log, 'healSanity', 'D6');
      gain('xp', 5); log.push('Gain 5 XP.');
      return { used: true, log };
    case 'dm_alien_dancer':
      if (gold < 20) return short(20);
      pay(20); gain('xp', 10); log.push('Paid $20. Gain 10 XP.');
      if (await test(log, 'Lore', 5)) recoverGrit(log, 1);
      else await effect(log, 'corruption', 1);
      return { used: true, log };
    case 'arena_bet': return betOnMatch(ctx);
    case 'arena_fight': return fightInArena(ctx);
    case 'arena_pit_doc': return pitDoc(ctx);
    case 'arena_train': return trainWithVeteran(ctx);
    case 'dm_slot_pot': return slotPot(ctx);
    case 'dm_eanarri_dice': return eanarriDice(ctx);
    case 'temple_banishment_of_madness': return treat(ctx, { kinds: ['madness', 'curse'], minus: 'curse', cost: 250, title: 'Banishment of Madness' });
    case 'temple_cleansing_torment': return banishCorruption(ctx, 'The Cleansing Torment');
    case 'scav_doc_surgery':
      if (flags.surgeryDisabled) return stop('No Surgery at the Scavenger Doc during this Town Stay.');
      return treat(ctx, { kinds: ['injury', 'mutation', 'parasite'], minus: 'parasite', cost: 250, mod: num(flags.surgeryMod), title: 'Scavenger Doc Surgery' });
    case 'scav_doc_xanthar_leech': {
      const max = Math.min(5, Math.floor(gold / 50));
      if (!max) return short(50);
      const n = Math.max(0, Math.min(max, Math.floor(await ctx.promptNumber(`How many Xanthar Leeches? $50 each. (0 to ${max})`, { min: 0, max, initial: 1 }))));
      if (!n) return stop('Cancelled. Nothing was paid.');
      pay(n * 50);
      const dice = await roll(n, 'Xanthar Leeches: 5 or 6 removes 1 Corruption');
      const removed = Math.min(num(hero().currentCorruption), dice.filter((d) => d >= 5).length);
      const bites = dice.filter((d) => d <= (num(flags.leechWoundThreshold) || 1)).length;
      if (removed) ctx.updateHero((h) => ({ currentCorruption: Math.max(0, num(h.currentCorruption) - removed) }));
      log.push(`Paid $${n * 50}. Rolled ${dice.join(', ')}. Removed ${removed} Corruption.`);
      for (let i = 0; i < bites; i++) await effect(log, 'wounds', 'D6');
      return { used: true, log };
    }
    case 'scav_research_fungus': case 'scav_research_alien': return research(ctx, id);
    default: return null;
  }
}
