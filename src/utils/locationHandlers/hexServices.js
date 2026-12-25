// src/utils/locationHandlers/hexServices.js
// Central executor for all Hexcrawl (fan expansion) shop services. TownTab's
// handlePerform routes every entry with source:'Hexcrawl' here.
//
// ctx = {
//   hero,                              // hero performing the service (snapshot)
//   posse,                             // every hero in the posse (snapshot)
//   updateHero(id, fn),                // fn gets the LATEST hero; back-to-back calls stack
//   roll(n, sides, label) -> number[], // honours the auto/manual dice setting
//   promptChoice(msg, options) -> index of the chosen option, or -1 if cancelled
//   promptText(msg) -> string | null,
//   stat(name, heroId?) -> number,     // effective skill value (dice to roll)
//   takeToken(id, regex) -> boolean,   // spend 1 matching Side Bag token
//   drawGear() -> gear card | null,
//   ejectFromTown(id),                 // ends that hero's Town Stay
//   setHeroFlag(id, key, value),
// }
//
// Returns { log: string[], used: boolean }. `used` is false when the service was
// cancelled or unavailable, so the caller does not consume its once-per limit.

import { willpowerOf } from '../heroConditions.js';
import { rollPeril } from '../diceHelpers.js';

const notUsed = (...log) => ({ log, used: false });
const done = (log) => ({ log, used: true });
const heroId = (h) => h?.id || h?.localId;
const heroName = (h) => h?.name || 'Hero';
const isActive = (h) => (h?.rosterStatus || 'active') === 'active' && !h?.isDead;

async function rollN(ctx, n, sides, label) {
  const r = await ctx.roll(n, sides, label);
  return (Array.isArray(r) ? r : [r]).map((x) => Number(x) || 1);
}
const roll1 = async (ctx, sides, label) => (await rollN(ctx, 1, sides, label))[0];

const addGold = (ctx, id, amt) => ctx.updateHero(id, (h) => ({ gold: (h.gold || 0) + amt }));
const payGold = (ctx, id, amt) => ctx.updateHero(id, (h) => ({ gold: Math.max(0, (h.gold || 0) - amt) }));
const addXP = (ctx, id, amt) => ctx.updateHero(id, (h) => ({ xp: (h.xp || 0) + amt }));
const addCorruption = (ctx, id, pts) =>
  ctx.updateHero(id, (h) => ({ currentCorruption: (h.currentCorruption ?? 0) + pts }));
const addKeyword = (ctx, id, kw) =>
  ctx.updateHero(id, (h) => ({
    keywords: [...new Set([...(Array.isArray(h.keywords) ? h.keywords : []), kw])],
  }));

// Corruption HITS always allow Willpower saves. (Corruption POINTS that ignore
// Willpower go straight through addCorruption.)
async function corruptionHits(ctx, hero, hits) {
  const wp = willpowerOf(hero);
  const target = Number(wp.match(/\d+/)?.[0]) || 5;
  const rolls = await rollN(ctx, hits, 6, `Willpower ${target}+ saves vs ${hits} Corruption Hits`);
  const blocked = rolls.filter((n) => n >= target).length;
  const taken = Math.max(0, hits - blocked);
  if (taken > 0) addCorruption(ctx, heroId(hero), taken);
  return `${hits} Corruption Hit${hits === 1 ? '' : 's'}: ${blocked} saved with Willpower ${target}+, ${taken} Corruption gained.`;
}

async function skillTest(ctx, statName, target, what, id) {
  const n = Math.max(1, ctx.stat(statName, id) || 1);
  const rolls = await rollN(ctx, n, 6, `${what}: ${statName} ${target}+ (${n}d6)`);
  const successes = rolls.filter((r) => r >= target).length;
  return {
    successes,
    fails: rolls.length - successes,
    anyOne: rolls.includes(1),
    text: `${statName} ${target}+ rolled ${rolls.join(', ')}: ${successes > 0 ? 'passed' : 'failed'}.`,
  };
}

// "Any combination of the skills and target numbers, each used once": let the
// player pair them up. Returns [[skill, target] x3] or null if cancelled.
async function choosePairing(ctx, title, skills, targets) {
  const [a, b, c] = targets;
  const orders = [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]];
  const pick = await ctx.promptChoice(
    `${title}: choose which skill takes which target number.`,
    orders.map((o) => ({ label: skills.map((s, i) => `${s} ${o[i]}+`).join(', ') }))
  );
  return pick < 0 ? null : skills.map((s, i) => [s, orders[pick][i]]);
}

async function askWholeNumber(ctx, msg) {
  const raw = await ctx.promptText(msg);
  if (raw == null || String(raw).trim() === '') return null;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 ? n : null;
}

export async function performHexService(serviceId, ctx) {
  const hero = ctx?.hero;
  const id = heroId(hero);
  if (!id) return notUsed('No active hero.');
  const gold = Number(hero.gold) || 0;
  const posse = Array.isArray(ctx.posse) ? ctx.posse : [hero];
  const log = [];

  switch (serviceId) {
    // ===== Gambling Hall =====
    case 'hx_gh_side_bets': {
      const pred = await ctx.promptChoice('Side Bets: another Hero in Town is making a Skill Test of 4+ or harder. Bet on:', [
        { label: 'They succeed' }, { label: 'They fail' },
      ]);
      if (pred < 0) return notUsed('No bet placed.');
      const passes = await askWholeNumber(ctx, 'After that Hero rolls: how many of their dice PASSED?');
      const fails = passes == null ? null : await askWholeNumber(ctx, 'How many of their dice FAILED?');
      if (fails == null) return notUsed('Bet cancelled.');
      const [good, bad] = pred === 0 ? [passes, fails] : [fails, passes];
      if (good > bad) {
        addGold(ctx, id, good * 25);
        log.push(`You called it. Gain $${good * 25} ($25 x ${good} dice).`);
      } else {
        payGold(ctx, id, bad * 25);
        log.push(`Bad call. Lose $${Math.min(gold, bad * 25)} ($25 x ${bad} dice).`);
      }
      return done(log);
    }
    case 'hx_gh_cheat': {
      const hits = await roll1(ctx, 3, 'Cheat: D3 Corruption Hits');
      log.push(await corruptionHits(ctx, hero, hits));
      ctx.setHeroFlag(id, 'gamblingCheatActive', true);
      log.push('Add or subtract one D6 on a Gambling roll here today, or swap it for one of your dice.');
      log.push('If a manipulated test shows a 1, you are caught: roll on the Injury Chart, gain 2 Unwanted Attention, and the Posse may not return here until the end of your next Adventure.');
      return done(log);
    }

    // ===== Sheriff's Office =====
    case 'hx_sheriff_hangman': {
      addXP(ctx, id, 50);
      log.push('You pull the lever. Gain 50 XP.');
      const t = await skillTest(ctx, 'Luck', 4, 'Hangman');
      log.push(t.text);
      if (t.successes > 0) {
        const amt = (await roll1(ctx, 3, 'Hangman: D3 x $25')) * 25;
        addGold(ctx, id, amt);
        log.push(`A grateful victim gives you $${amt}.`);
      }
      if (t.anyOne) {
        log.push('A 1 was rolled: the man was innocent.');
        log.push(await corruptionHits(ctx, hero, await roll1(ctx, 6, 'Innocent man: D6 Corruption Hits')));
      }
      return done(log);
    }
    case 'hx_sheriff_take_bribe': {
      const amt = rollPeril() * 100;
      addGold(ctx, id, amt);
      addKeyword(ctx, id, 'Corrupt');
      log.push(`Gain $${amt} (Peril Die x $100) and the keyword Corrupt.`);
      log.push(await corruptionHits(ctx, hero, await roll1(ctx, 6, 'Take Bribe: D6 Corruption Hits')));
      const t = await skillTest(ctx, 'Luck', 3, 'Take Bribe');
      log.push(t.text);
      if (t.successes > 0) { addGold(ctx, id, 50); log.push('Gain another $50.'); }
      if (t.anyOne) log.push('A 1 was rolled: the bribery is discovered! Convert this Hero to an Outlaw of the same level (do this by hand).');
      return done(log);
    }

    // ===== Doc's Office =====
    case 'hx_doc_prometheus': {
      const others = posse.filter((h) => heroId(h) !== id);
      if (!others.length) return notUsed('There is no other Hero in the Posse to bring back.');
      const costOf = (h) => 300 * (Number(h.level ?? h.Level) || 1);
      const pick = await ctx.promptChoice('The Prometheus Procedure: which DEAD Hero do you bring back?',
        others.map((h) => ({ label: `${heroName(h)}${h.isDead ? ' (dead)' : ''}: $${costOf(h)}` })).concat({ label: 'Cancel' }));
      if (pick < 0 || pick >= others.length) return notUsed('Procedure cancelled.');
      const target = others[pick];
      const cost = costOf(target);
      if (gold < cost) return notUsed(`This costs $${cost} ($300 x ${heroName(target)}'s level). You have $${gold}.`);
      payGold(ctx, id, cost);
      addKeyword(ctx, heroId(target), 'Undead');
      ctx.updateHero(heroId(target), (h) => ({
        isDead: false, dead: false, rosterStatus: 'active',
        currentHealth: Math.max(1, Number(h.currentHealth) || 0),
        currentSanity: Math.max(1, Number(h.currentSanity) || 0),
        // Move is a modifier (0 = normal) and lives on the hero itself:
        // sanitizeHero drops stats.Move, and calculateStats reads hero.move.
        move: (Number(h.move ?? h.Move) || 0) - 1,
        Move: (Number(h.move ?? h.Move) || 0) - 1,
        stats: { ...(h.stats || {}), Initiative: Math.max(1, (Number(h.stats?.Initiative) || 4) - 1) },
      }));
      log.push(`Paid $${cost}. ${heroName(target)} lives again: gains the keyword Undead, -1 Move and -1 Initiative.`);
      return done(log);
    }

    // ===== Church =====
    case 'hx_church_faith_scripture': {
      if (gold < 500) return notUsed(`Faith in Scripture costs $500. You have $${gold}.`);
      const book = await ctx.promptChoice('Faith in Scripture requires a Holy Book. Does this Hero have one?', [
        { label: 'Yes, pay $500' }, { label: 'No' },
      ]);
      if (book !== 0) return notUsed('You need a Holy Book.');
      payGold(ctx, id, 500);
      log.push('Paid $500.');
      let passed = 0; let ones = false;
      for (let i = 1; i <= 3; i++) {
        const t = await skillTest(ctx, 'Lore', 5, `Faith in Scripture ${i} of 3`);
        log.push(t.text);
        if (t.successes > 0) passed++;
        if (t.anyOne) ones = true;
      }
      if (ones) log.push('A 1 was rolled: the Holy Book is Destroyed. Remove it from this Hero.');
      if (passed === 3) {
        log.push('Success. Take a random Exploration Token without looking at it. On an Adventure you may place it instead of drawing one. If it has a Clue Icon it counts as two; otherwise this Hero is -1 Faith for the rest of that Adventure.');
      } else log.push(`Only ${passed} of 3 tests passed. No token.`);
      return done(log);
    }

    // ===== General Store =====
    case 'hx_gs_hold_up': {
      const pairs = await choosePairing(ctx, 'Hold Up', ['Agility', 'Strength', 'Luck'], [3, 4, 5]);
      if (!pairs) return notUsed('You think better of it.');
      let passed = 0; let ones = false;
      for (const [s, target] of pairs) {
        const t = await skillTest(ctx, s, target, 'Hold Up');
        log.push(t.text);
        if (t.successes > 0) passed++;
        if (t.anyOne) ones = true;
      }
      if (!ones) {
        if (passed === 3) {
          const worth = (await roll1(ctx, 6, 'Hold Up: D6 x $100 of items')) * 100;
          log.push(`Clean getaway. Take any Purchase Items worth up to $${worth} in total (add them by hand).`);
        } else if (passed > 0) {
          let amt = 0;
          for (let i = 0; i < passed; i++) amt += (await roll1(ctx, 3, `Hold Up: D3 x $50 (success ${i + 1} of ${passed})`)) * 50;
          addGold(ctx, id, amt);
          log.push(`Gain $${amt}.`);
        } else log.push('You get nothing.');
        return done(log);
      }
      log.push('A 1 was rolled: you get nothing and are arrested!');
      const [d1, d2] = await rollN(ctx, 2, 6, 'Bribe: 2D6 x $100');
      const bribe = (d1 + d2) * 100;
      const payers = posse.filter((h) => heroId(h) !== id && isActive(h) && (Number(h.gold) || 0) >= bribe);
      const pick = await ctx.promptChoice(`Arrested! Get out of jail how? (The bribe is $${bribe}.)`, [
        { label: 'Make a Cunning 3+ test' },
        ...payers.map((h) => ({ label: `${heroName(h)} pays the $${bribe} bribe` })),
      ]);
      let free = false;
      if (pick >= 1) {
        payGold(ctx, heroId(payers[pick - 1]), bribe);
        log.push(`${heroName(payers[pick - 1])} pays a $${bribe} bribe.`);
        free = true;
      } else {
        const t = await skillTest(ctx, 'Cunning', 3, 'Jailbreak');
        log.push(t.text);
        free = t.successes > 0;
      }
      if (free) {
        addXP(ctx, id, 25);
        ctx.ejectFromTown(id);
        log.push('You are out. Gain 25 XP. Your Town Stay ends.');
      } else log.push('This Hero is sent to a prison labor camp and is out of the game for 20 years (retire them by hand).');
      return done(log);
    }
    case 'hx_gs_shipment': {
      const town = await askWholeNumber(ctx, 'Shipment: roll a D20 on the Town Chart for the destination and enter it (leave blank to cancel). Use this once the 7-day delivery is finished.');
      if (!town) return notUsed('No shipment taken.');
      const card = ctx.drawGear();
      if (!card) return notUsed('No Gear cards available.');
      const res = await ctx.promptChoice(`Shipment to Town #${town}: how did it go?`, [
        { label: 'Delivered within 7 days, nobody looked at the card' },
        { label: 'Failed, or somebody looked at the card' },
      ]);
      if (res < 0) return notUsed('Shipment cancelled.');
      const value = Number(card.value) || 0;
      if (res === 0) {
        const r = await ctx.promptChoice(`Delivered! The card was ${card.name} ($${value}). Choose a reward:`, [
          { label: `Gain $${value}` }, { label: 'Buy from one Location in that Town at half price this Town Stay' },
        ]);
        if (r === 1) log.push(`Delivered ${card.name}. Buy from any one Location there at half price (rounded up) this Town Stay.`);
        else { addGold(ctx, id, value); log.push(`Delivered ${card.name}. Gain $${value}.`); }
        return done(log);
      }
      const pts = await roll1(ctx, 6, 'Failed shipment: D6 Corruption (no Willpower save)');
      addCorruption(ctx, id, pts);
      log.push(`Gain ${pts} Corruption, ignoring Willpower. Prices in Town #${town} are doubled until you complete an Adventure.`);
      const keep = await roll1(ctx, 6, `Keep ${card.name} on a 5 or 6`);
      if (keep >= 5) {
        ctx.updateHero(id, (h) => ({ inventory: [...(Array.isArray(h.inventory) ? h.inventory : []), { ...card }] }));
        log.push(`Rolled ${keep}: you keep the ${card.name}.`);
      } else log.push(`Rolled ${keep}: discard the ${card.name}.`);
      return done(log);
    }

    // ===== Frontier Outpost =====
    case 'hx_fo_prisoner_transport': {
      const hexes = await askWholeNumber(ctx, 'Prisoner Transport: roll a D20 on the Town Chart. How many hexes away is that Town? (Leave blank to cancel.)');
      if (!hexes) return notUsed('No prisoner taken.');
      const days = await askWholeNumber(ctx, 'How many days does the journey take?');
      if (!days || days > 60) return notUsed('Transport cancelled.');
      const rolls = await rollN(ctx, days, 8, `Prisoner Transport: D8 for each of ${days} days (a 1 is an escape)`);
      log.push(`Daily rolls: ${rolls.join(', ')}.`);
      if (rolls.includes(1)) {
        log.push('The prisoner escapes. No reward.');
        log.push(await corruptionHits(ctx, hero, await roll1(ctx, 6, 'Escaped prisoner: D6 Corruption Hits')));
      } else {
        addGold(ctx, id, hexes * 25);
        log.push(`Prisoner delivered. Gain $${hexes * 25} ($25 x ${hexes} hexes).`);
      }
      return done(log);
    }
    case 'hx_fo_enemy_training': {
      if (gold < 300) return notUsed(`Enemy Training costs $300. You have $${gold}.`);
      const keyword = String((await ctx.promptText('Enemy Training: which enemy keyword? (for example Outlaw, Void, Undead)')) || '').trim();
      if (!keyword) return notUsed('Training cancelled.');
      const bonuses = ['+1 to all To Hit rolls', '+1 Damage'];
      const pick = await ctx.promptChoice(`Bonus against ${keyword} Enemies next Adventure:`, bonuses.map((label) => ({ label })));
      if (pick < 0) return notUsed('Training cancelled.');
      payGold(ctx, id, 300);
      ctx.setHeroFlag(id, 'enemyTraining', { keyword, bonus: bonuses[pick] });
      log.push(`Paid $300. Next Adventure: ${bonuses[pick]} against ${keyword} Enemies (apply by hand).`);
      return done(log);
    }

    // ===== Smuggler's Den =====
    case 'hx_smuggle_goods': {
      const crew = posse.filter(isActive);
      const c = await ctx.promptChoice('Smuggle Goods: roll a D20 on the Town Chart for the destination. Who carries the goods?',
        crew.map((h) => ({ label: heroName(h) })).concat({ label: 'Cancel' }));
      if (c < 0 || c >= crew.length) return notUsed('No goods taken.');
      const carrier = crew[c];
      const searched = crew[Math.floor(Math.random() * crew.length)];
      log.push(`On arrival, ${heroName(searched)} is searched at random. ${heroName(carrier)} is carrying the goods.`);
      let safe = heroId(searched) !== heroId(carrier);
      if (!safe) {
        const t = await skillTest(ctx, 'Luck', 6, 'Smuggle Goods', heroId(carrier));
        log.push(t.text);
        safe = t.successes > 0;
      }
      if (safe) {
        const amt = rollPeril() * 100;
        addGold(ctx, id, amt);
        log.push(`Undetected. The Posse gains $${amt} (added to ${heroName(hero)}, share it out).`);
        return done(log);
      }
      log.push(`${heroName(carrier)} is arrested and set to hang in the morning.`);
      const t = await skillTest(ctx, 'Cunning', 3, 'Jailbreak', heroId(carrier));
      log.push(t.text);
      if (t.successes > 0) {
        addXP(ctx, heroId(carrier), 20);
        log.push(`${heroName(carrier)} escapes, gains 20 XP and flees that Town (the Town Stay there ends).`);
      } else log.push(`The Posse may go on a Hanging High Mission [Frontier:2] to free ${heroName(carrier)}. Otherwise that Hero is killed.`);
      return done(log);
    }

    // ===== Mutant Quarter =====
    case 'hx_mutant_amputation': {
      const muts = Array.isArray(hero.mutations) ? hero.mutations : [];
      if (!muts.length) return notUsed('This Hero has no Mutations. Nothing was charged.');
      if (gold < 40) return notUsed(`Amputation costs $40. You have $${gold}.`);
      const pick = await ctx.promptChoice('Amputation ($40): which Mutation do you remove?',
        muts.map((m) => ({ label: m?.name || m?.title || 'Unnamed Mutation' })).concat({ label: 'Cancel' }));
      if (pick < 0 || pick >= muts.length) return notUsed('Cancelled. Nothing was charged.');
      payGold(ctx, id, 40);
      ctx.updateHero(id, (h) => ({ mutations: (h.mutations || []).filter((_, i) => i !== pick) }));
      log.push(`Paid $40. ${muts[pick]?.name || muts[pick]?.title || 'The Mutation'} is Healed. Now roll once on the Injury Chart.`);
      return done(log);
    }

    // ===== Saloon =====
    case 'hx_saloon_rumors': {
      if (gold < 500) return notUsed(`Rumors costs $500 and 1 Whiskey Token. You have $${gold}.`);
      const pairs = await choosePairing(ctx, 'Rumors', ['Cunning', 'Luck', 'Lore'], [4, 5, 6]);
      if (!pairs) return notUsed('You keep to yourself.');
      if (!ctx.takeToken(id, /whiskey/i)) return notUsed('You need a Whiskey Token in your Side Bag. Nothing was charged.');
      payGold(ctx, id, 500);
      log.push('Paid $500 and 1 Whiskey Token.');
      let passed = 0;
      for (const [s, target] of pairs) {
        const t = await skillTest(ctx, s, target, 'Rumors');
        log.push(t.text);
        if (t.successes > 0) passed++;
      }
      log.push(passed === 3
        ? 'Success. Draw a random Exploration Token. If it has a Clue Icon, keep it. In an Adventure you may place it instead of drawing one when a Room is revealed.'
        : `Only ${passed} of 3 tests passed. You learn nothing useful.`);
      return done(log);
    }
    case 'hx_saloon_betting_pool': {
      const position = await askWholeNumber(ctx, 'Betting Pool: which Depth Track space will the Darkness marker end your next Adventure on?');
      const stake = position == null ? null : await askWholeNumber(ctx, `How much do you bet? You have $${gold}.`);
      if (!stake) return notUsed('No bet placed.');
      if (stake > gold) return notUsed(`You only have $${gold}.`);
      payGold(ctx, id, stake);
      ctx.setHeroFlag(id, 'bettingPool', { stake, position });
      log.push(`Bet $${stake} on space ${position}. If you are exactly right, collect $${stake * 2} (add it by hand). Wrong guess or failed Adventure: you win nothing.`);
      return done(log);
    }

    // ===== Indian Trading Post =====
    case 'hx_itp_klutz_bartering': {
      const t = await skillTest(ctx, 'Cunning', 4, 'Klutz Bartering');
      const adj = t.successes * 100 - t.fails * 50;
      log.push(t.text);
      log.push(`Your item's trade value changes by ${adj < 0 ? '-' : '+'}$${Math.abs(adj)}. Trade one Item towards one Purchase Item (do this by hand). No change is given.`);
      return done(log);
    }

    default:
      return notUsed(`Unknown Hexcrawl service: ${serviceId}`);
  }
}

export default performHexService;
