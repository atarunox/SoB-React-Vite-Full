// src/utils/locationHandlers/hexServices.js
// Central executor for all Hexcrawl (fan expansion) shop services across every
// shop. Routed from TownTab.handlePerform for any entry with source:'Hexcrawl',
// so no per-shop perform function needs editing. ctx provides a normalized set
// of helpers (see TownTab where hexCtx is built).
//
// ctx = {
//   hero,                       // active hero object (id, gold, currentCorruption, xp, currentGrit, ...)
//   updateHero(id, fn),         // mutation-style hero updater
//   roll(n, sides, label) -> Promise<number[]>,
//   promptChoice(msg, options) -> Promise<{label}|null>,
//   promptNumber(msg) -> Promise<number|null>,
//   toast(msg),
//   stat(name) -> number,       // effective stat dice-count for skill tests
//   addKeyword(id, kw),         // add a keyword to the hero
//   setHeroFlag(id, key, value) // persist a per-hero town flag (optional)
// }

const d6 = () => Math.floor(Math.random() * 6) + 1;
const d3 = () => Math.ceil(d6() / 2);

async function rollN(ctx, n, sides, label) {
  if (ctx.roll) {
    const r = await ctx.roll(n, sides, label);
    if (Array.isArray(r) && r.length) return r.map((x) => Number(x) || 1);
  }
  return Array.from({ length: Math.max(1, n) }, () => Math.floor(Math.random() * sides) + 1);
}

const addGold = (ctx, id, amt) => amt && ctx.updateHero?.(id, (h) => ({ ...h, gold: (h.gold || 0) + amt }));
const payGold = (ctx, id, amt) => amt && ctx.updateHero?.(id, (h) => ({ ...h, gold: Math.max(0, (h.gold || 0) - amt) }));
const addXP = (ctx, id, amt) => amt && ctx.updateHero?.(id, (h) => ({ ...h, xp: (h.xp || 0) + amt }));
const addUA = (ctx, id, n = 1) => ctx.updateHero?.(id, (h) => ({ ...h, unwantedAttention: (h.unwantedAttention || 0) + n }));

// Corruption Hits with Willpower saves (unless the card says "ignoring Willpower").
async function corruptionHits(ctx, hero, hits, label = 'Corruption Hits', ignoreWillpower = false) {
  const id = hero.id;
  if (ignoreWillpower) {
    ctx.updateHero?.(id, (h) => ({ ...h, currentCorruption: (h.currentCorruption ?? 0) + hits }));
    return { blocks: 0, unblocked: hits };
  }
  const wpStr = String(hero?.willpower ?? hero?.stats?.Willpower ?? '5+');
  const wpTarget = Number(String(wpStr).match(/\d+/)?.[0]) || 5;
  const rolls = await rollN(ctx, hits, 6, `Willpower ${wpTarget}+ saves vs ${hits} ${label}`);
  const blocks = rolls.filter((n) => n >= wpTarget).length;
  const unblocked = Math.max(0, hits - blocks);
  if (unblocked > 0) ctx.updateHero?.(id, (h) => ({ ...h, currentCorruption: (h.currentCorruption ?? 0) + unblocked }));
  return { blocks, unblocked };
}

// Roll a threshold skill test: N dice (= stat) vs target. Returns {successes, rolls, anyOne}.
async function skillTest(ctx, statName, target, label) {
  const n = Math.max(1, ctx.stat?.(statName) || 2);
  const rolls = await rollN(ctx, n, 6, label || `${statName} ${target}+ (${n}d6)`);
  const successes = rolls.filter((r) => r >= target).length;
  const anyOne = rolls.some((r) => r === 1);
  return { successes, rolls, anyOne };
}

export async function performHexService(serviceId, ctx = {}) {
  const hero = ctx.hero;
  if (!hero?.id) return { log: ['[Hexcrawl] No active hero.'] };
  const id = hero.id;
  const log = [];
  const toast = (m) => ctx.toast?.(m);

  switch (serviceId) {
    // ========================= GAMBLING HALL =========================
    case 'hx_gh_side_bets': {
      const pred = await ctx.promptChoice?.('Side Bets — wager on an ally\u2019s 4+ Skill Test. Your prediction?',
        [{ label: 'They will SUCCEED' }, { label: 'They will FAIL' }]);
      if (!pred) return { log: ['Side Bets — no wager placed.'] };
      const outcome = await ctx.promptChoice?.('Resolve the ally\u2019s test — how did the dice land?',
        [{ label: 'More dice PASSED than failed' }, { label: 'More dice FAILED than passed' }, { label: 'Tie' }]);
      if (!outcome) return { log: ['Side Bets — wager cancelled.'] };
      if (/Tie/i.test(outcome.label)) { log.push('Side Bets — a push. No gold changes hands.'); return { log }; }
      const won = /SUCCEED/i.test(pred.label) === /PASSED/i.test(outcome.label);
      const amt = 25 * Math.max(1, d3());
      if (won) { addGold(ctx, id, amt); log.push(`Side Bets — good read! Gain $${amt}.`); toast(`+$${amt}`); }
      else { payGold(ctx, id, amt); log.push(`Side Bets — bad read. Lose $${amt}.`); toast(`-$${amt}`); }
      return { log };
    }
    case 'hx_gh_cheat': {
      const hits = d3();
      const { blocks, unblocked } = await corruptionHits(ctx, hero, hits, 'Corruption Hits (Cheat)');
      ctx.setHeroFlag?.(id, 'gamblingCheatActive', true);
      log.push(`Cheat enabled for this visit. ${hits} Corruption Hit${hits > 1 ? 's' : ''} (${blocks} saved, ${unblocked} applied).`);
      log.push('Manipulate your gambling dice as allowed — roll a 1 on a rigged test and you are caught (Injury Chart + 2 Unwanted Attention).');
      toast('Cheat enabled.');
      return { log };
    }

    // ========================= SHERIFF'S OFFICE =========================
    case 'hx_sheriff_hangman': {
      addXP(ctx, id, 50);
      const { successes, anyOne } = await skillTest(ctx, 'Luck', 4, 'Hangman — Luck 4+');
      log.push('You pull the Hangman\u2019s Lever. Gain 50 XP.');
      if (successes > 0) { const amt = d3() * 25; addGold(ctx, id, amt); log.push(`Justice served — a grateful victim gives you $${amt}.`); }
      if (anyOne) { const h = d6(); await corruptionHits(ctx, hero, h, 'Corruption Hits (innocent man hanged)', true); log.push(`A 1 was rolled — the man was innocent! Take ${h} Corruption Hits (no save).`); }
      toast('Hangman resolved.');
      return { log };
    }
    case 'hx_sheriff_take_bribe': {
      const gold = d6() * 100;
      addGold(ctx, id, gold);
      ctx.addKeyword?.(id, 'Corrupt');
      const h = d6();
      await corruptionHits(ctx, hero, h, 'Corruption Hits (bribe)', true);
      log.push(`Take the bribe: gain $${gold}, the keyword Corrupt, and ${h} Corruption Hits (no save).`);
      const { successes, anyOne } = await skillTest(ctx, 'Luck', 3, 'Take Bribe — Luck 3+');
      if (successes > 0) { addGold(ctx, id, 50); log.push('Smoothly done — gain an extra $50.'); }
      if (anyOne) { log.push('A 1 — the bribery is discovered! Convert this Hero to an Outlaw of the same level as the previous class (DM applies).'); }
      toast('Bribe taken.');
      return { log };
    }

    // ========================= DOC'S OFFICE =========================
    case 'hx_doc_prometheus': {
      const lvl = Number(hero.level ?? hero.Level ?? 1) || 1;
      const cost = 300 * lvl;
      if ((hero.gold || 0) < cost) return { log: [`The Prometheus Procedure costs $${cost} (Hero Level ${lvl}). Not enough gold.`] };
      payGold(ctx, id, cost);
      ctx.addKeyword?.(id, 'Undead');
      ctx.updateHero?.(id, (h) => {
        const st = { ...(h.stats || {}) };
        st.Move = Math.max(1, (Number(st.Move) || 0) - 1);
        st.Initiative = Math.max(1, (Number(st.Initiative) || 4) - 1);
        return { ...h, stats: st };
      });
      log.push(`Paid $${cost}. The Hero is brought back (through Death/Madness/Mutation), gains the keyword Undead, and is now -1 Move and -1 Initiative (min 1).`);
      toast('Prometheus Procedure complete.');
      return { log };
    }

    // ========================= CHURCH =========================
    case 'hx_church_faith_scripture': {
      const cost = 500;
      if ((hero.gold || 0) < cost) return { log: [`Faith in Scripture costs $${cost}. Not enough gold.`] };
      payGold(ctx, id, cost);
      let passes = 0, broke = false;
      for (let i = 1; i <= 3; i++) {
        const { successes, anyOne } = await skillTest(ctx, 'Lore', 5, `Faith in Scripture — Lore 5+ (test ${i}/3)`);
        if (successes > 0) passes++;
        if (anyOne) broke = true;
      }
      log.push(`Paid $${cost}. Made 3 Lore 5+ tests — ${passes}/3 passed.`);
      if (broke) log.push('A 1 was rolled — your Holy Book is damaged beyond repair and is Destroyed.');
      if (passes === 3) log.push('All three passed — draw a random Exploration Token (do NOT look at it) to place on an Adventure for +2 Clue value.');
      else log.push('Not all tests passed — your Hero is -1 Faith for the rest of the Adventure.');
      toast('Faith in Scripture resolved.');
      return { log };
    }

    // ========================= GENERAL STORE =========================
    case 'hx_gs_hold_up': {
      const a = await skillTest(ctx, 'Agility', 3, 'Hold Up — Agility 3+');
      const s = await skillTest(ctx, 'Strength', 4, 'Hold Up — Strength 4+');
      const l = await skillTest(ctx, 'Luck', 5, 'Hold Up — Luck 5+');
      const passed = [a, s, l].filter((t) => t.successes > 0).length;
      const anyOne = [a, s, l].some((t) => t.anyOne);
      if (anyOne) {
        log.push('A 1 was rolled — you are arrested and sent to a prison labor camp for 20 years!');
        const bribe = await ctx.promptChoice?.('Caught! Pay a 2D6\u00d7$100 bribe to bust out (gain 25 XP, end Town Stay)?',
          [{ label: 'Pay the bribe' }, { label: 'Rot in jail (Hero out for 20 years)' }]);
        if (bribe && /Pay/i.test(bribe.label)) { const b = (d6() + d6()) * 100; payGold(ctx, id, b); addXP(ctx, id, 25); log.push(`Paid $${b} bribe, gained 25 XP, and fled Town (Town Stay ends).`); }
        else log.push('Your Hero is out of the game for 20 years (DM applies).');
        return { log };
      }
      if (passed === 3) { const amt = d6() * 100; addGold(ctx, id, amt); log.push(`Clean getaway! Grab Purchase Items up to $${amt} in value (or take the gold).`); }
      else { const amt = passed * (d3() * 50); addGold(ctx, id, amt); log.push(`Partial haul — ${passed}/3 tests passed. Gain $${amt}.`); }
      toast('Hold Up resolved.');
      return { log };
    }
    case 'hx_gs_shipment': {
      const roll = d6() + d6() + d6() + d6() > 10 ? Math.ceil(Math.random() * 20) : Math.ceil(Math.random() * 20);
      log.push(`Roll D20 on the Town Chart: destination #${roll}. You have 1 week (7 days) to deliver the Gear card there.`);
      const done = await ctx.promptChoice?.('Delivered the Gear card in time?',
        [{ label: 'Delivered — take the reward' }, { label: 'Failed / intercepted' }]);
      if (done && /Delivered/i.test(done.label)) {
        const pick = await ctx.promptChoice?.('Choose your reward:',
          [{ label: 'Gain gold equal to the Gear card\u2019s cost' }, { label: 'Buy from any one Location at half price this stay' }]);
        log.push(pick ? `Reward: ${pick.label}.` : 'Reward claimed.');
      } else {
        const h = d6(); await corruptionHits(ctx, hero, h, 'Corruption Points (failed shipment)', true);
        log.push(`Opened/failed the shipment — take ${h} Corruption Points (no save); that Town\u2019s prices doubled until you complete an Adventure.`);
      }
      toast('Shipment resolved.');
      return { log };
    }

    // ========================= FRONTIER OUTPOST =========================
    case 'hx_fo_prisoner_transport': {
      const dist = Math.ceil(Math.random() * 20);
      log.push(`Roll D20 on the Town Chart — deliver the prisoner there. Distance ${dist} hexes → gain $${25 * dist} on delivery.`);
      addGold(ctx, id, 25 * dist);
      const days = d6() > 3 ? (d6() % 8) + 1 : (d6() % 8) + 1;
      const escape = Math.ceil(Math.random() * 8);
      if (escape === 1) { const h = d6(); await corruptionHits(ctx, hero, h, 'Corruption Hits (prisoner escaped)', true); log.push(`Over ${days} days of travel, the prisoner ESCAPED (rolled a 1 on D8). Take ${h} Corruption Hits.`); }
      else log.push(`Prisoner delivered after ${days} days of travel (D8 escape roll: ${escape}).`);
      toast('Prisoner transported.');
      return { log };
    }
    case 'hx_fo_enemy_training': {
      const cost = 300;
      if ((hero.gold || 0) < cost) return { log: [`Enemy Training costs $${cost}. Not enough gold.`] };
      payGold(ctx, id, cost);
      const kw = await ctx.promptNumber?.('Enemy Training — type the keyword to train against (e.g. Outlaw, Void, Undead):');
      const choice = await ctx.promptChoice?.('For the next Adventure, gain which bonus vs that keyword?',
        [{ label: '+1 to all To Hit rolls' }, { label: '+1 Damage' }]);
      ctx.setHeroFlag?.(id, 'enemyTraining', { keyword: kw || 'chosen keyword', bonus: choice?.label || '+1 To Hit' });
      log.push(`Paid $${cost}. Next Adventure: ${choice?.label || '+1 To Hit'} against the chosen keyword.`);
      toast('Enemy Training complete.');
      return { log };
    }

    // ========================= SMUGGLER'S DEN =========================
    case 'hx_smuggle_goods': {
      const dest = Math.ceil(Math.random() * 20);
      log.push(`Smuggle Illicit Goods to another Town — roll D20 on the Town Chart: #${dest}.`);
      const { anyOne, successes } = await skillTest(ctx, 'Luck', 6, 'Smuggle Goods — Luck 6+');
      if (successes > 0) { const amt = d6() * 100; addGold(ctx, id, amt); log.push(`Undetected — the Posse gains $${amt}.`); }
      else {
        log.push('Caught! You are thrown in jail and set to hang in the morning.');
        const esc = await skillTest(ctx, 'Cunning', 3, 'Jail escape — Cunning 3+');
        if (esc.successes > 0) { addXP(ctx, id, 20); log.push('Cunning 3+ passed — gain 20 XP and flee Town (Town Stay ends).'); }
        else log.push('Escape failed — go on a Hanging High Mission [Frontier:2] to free this Hero, or the Hero is killed (DM applies).');
      }
      if (anyOne) addUA(ctx, id, 1);
      toast('Smuggle Goods resolved.');
      return { log };
    }

    // ========================= MUTANT QUARTER =========================
    case 'hx_mutant_amputation': {
      const cost = 40;
      if ((hero.gold || 0) < cost) return { log: [`Amputation costs $${cost}. Not enough gold.`] };
      payGold(ctx, id, cost);
      const muts = Array.isArray(hero.mutations) ? hero.mutations : [];
      if (!muts.length) { log.push('Paid $40, but this Hero has no Mutations to remove.'); return { log }; }
      const choice = await ctx.promptChoice?.('Amputation — remove which Mutation?',
        muts.map((m) => ({ label: m?.name || m?.title || String(m) })));
      if (choice) {
        ctx.updateHero?.(id, (h) => ({ ...h, mutations: (h.mutations || []).filter((m) => (m?.name || m?.title || String(m)) !== choice.label) }));
        log.push(`Paid $40. Removed the Mutation "${choice.label}". Now roll once on the Injury Chart.`);
      } else log.push('Paid $40. No Mutation removed.');
      toast('Amputation resolved.');
      return { log };
    }

    // ========================= SALOON =========================
    case 'hx_saloon_rumors': {
      const cost = 500;
      if ((hero.gold || 0) < cost) return { log: [`Rumors costs $${cost} + 1 Whiskey Token. Not enough gold.`] };
      payGold(ctx, id, cost);
      const tests = [
        await skillTest(ctx, 'Cunning', 4, 'Rumors — Cunning 4+'),
        await skillTest(ctx, 'Luck', 5, 'Rumors — Luck 5+'),
        await skillTest(ctx, 'Lore', 6, 'Rumors — Lore 6+'),
      ];
      const passedAll = tests.every((t) => t.successes > 0);
      log.push(`Paid $${cost} (+1 Whiskey Token). Made Cunning 4+, Luck 5+, Lore 6+ tests — ${tests.filter((t) => t.successes > 0).length}/3 passed.`);
      if (passedAll) log.push('All passed — draw a random Exploration Token. If it has a Clue Icon, keep it to spend later this Adventure.');
      else log.push('Not all tests passed — you pick up nothing useful.');
      toast('Rumors resolved.');
      return { log };
    }
    case 'hx_saloon_betting_pool': {
      const raw = await ctx.promptNumber?.('Betting Pool — how much ($) do you wager on the exact ending position of the Darkness marker on your next Adventure\u2019s Depth Track?');
      const stake = Math.max(0, Number(raw) || 0);
      if (!stake) return { log: ['Betting Pool — no wager placed.'] };
      if ((hero.gold || 0) < stake) return { log: [`Not enough gold to wager $${stake}.`] };
      payGold(ctx, id, stake);
      ctx.setHeroFlag?.(id, 'bettingPool', stake);
      log.push(`Paid $${stake} into the Betting Pool. If the Darkness marker ends your next Adventure exactly where you called it, win double ($${stake * 2}); otherwise win nothing.`);
      toast('Bet placed.');
      return { log };
    }

    // ========================= INDIAN TRADING POST =========================
    case 'hx_itp_klutz_bartering': {
      const { successes, rolls } = await skillTest(ctx, 'Cunning', 4, 'Klutz Bartering — Cunning 4+');
      const fails = rolls.length - successes;
      const adj = successes * 100 - fails * 50;
      log.push(`Klutz Bartering — Cunning 4+: ${successes} success(es), ${fails} fail(s).`);
      log.push(`Net trade-value adjustment: ${adj >= 0 ? '+' : ''}$${adj}. Trade one Item directly toward any one Purchase Item (no change given).`);
      toast('Bartering resolved.');
      return { log };
    }

    default:
      return { log: [`[Hexcrawl] Unknown service: ${serviceId}`] };
  }
}

export default performHexService;
