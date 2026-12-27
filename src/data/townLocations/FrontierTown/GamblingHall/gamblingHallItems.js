// src/data/townLocations/gamblingHallItems.js
import { rollD6 } from '../../../../utils/diceHelpers.js';
import { applyAction } from '../../../../utils/cardEffects.js';
import { killPatch, skillOf, skillTest, wantedPatch } from '../../../../utils/heroConditions.js';
import { ejectHero } from '../../../../utils/townState.js';

export default [

  // ===============================
  // Side Bag Tokens
  // ===============================
  {
    id: 'gh_whiskey',
    type: 'item',
    name: 'Whiskey',
    cost: { gold: 50 },
    tags: ['Token', 'Gear', 'Whiskey'],
    weight: 0,
    effects: ['Gain 1 Whiskey Token.'],
  },

  {
    id: 'gh_cigar',
    type: 'item',
    name: 'Fine Cigar',
    cost: { gold: 25 },
    tags: ['Token', 'Gear', 'Cigar'],
    weight: 0,
    effects: ['Gain 1 Fine Cigar Token.'],
  },

  // ===============================
  // Cashier — Sell Dark Stone
  // ===============================
  {
    id: 'gh_cash_ds',
    type: 'service',
    name: 'Cash in Dark Stone',
    tags: ['Service'],
    description: 'Sell any number of Dark Stone shards for $50 each.',
    async exec(hero, posseApi, uiApi) {
      const log = [];
      const actions = {};

      const current = hero.darkStone ?? 0;
      if (current <= 0) {
        return { log: ['You have no Dark Stone to sell.'], actions };
      }

      const amt = await uiApi.promptNumber?.({
        message: `Sell how many Dark Stone? (0–${current})`,
        defaultValue: current,
      });

      const sell = Math.max(0, Math.min(current, Number(amt) || 0));

      if (sell > 0) {
        actions.darkStone = -(sell);
        actions.gold = sell * 50;
        log.push(`Sold ${sell} Dark Stone → +$${sell * 50}`);
      } else {
        log.push('Sold none.');
      }

      return { log, actions };
    },
  },

  // ===============================
  // Rob the Cashier (RAW, but fixed)
  // ===============================
  {
    id: 'gh_rob_cashier',
    type: 'service',
    name: 'Rob the Cashier',
    tags: ['Service', 'OutlawOnly', 'Limit:OncePerTown'],
    description:
      'Cunning 6+ test. Each 6 = D6×$100 +1 UA. Each 1 = D6 Hits. If fail, arrested → Lore 4+ escape or die.',

    async exec(hero, posseApi, uiApi) {
      const id = hero.id || hero.localId;
      const now = () => posseApi.getHero(id) || hero;
      const change = (fn) => posseApi.updateHero(id, fn);
      const log = [];
      const skill = async (stat, target) => {
        const rules = skillTest(now());
        const rolls = await uiApi.roll(rules.dice(Math.max(1, skillOf(now(), stat))), 6, `Rob the Cashier: ${stat} ${target}+`);
        log.push(`${stat} ${target}+: rolled ${rolls.join(', ')}.`);
        return rolls.map((r) => rules.result(r));
      };

      const rolls = await skill('Cunning', 6);
      const sixes = rolls.filter((r) => r >= 6).length;
      const ones = rolls.filter((r) => r === 1).length;
      if (ones) {
        const hit = await applyAction({ hero: now(), action: { kind: 'hits', amount: String((await uiApi.roll(ones, 6, 'Shootout: D6 Hits for each 1')).reduce((a, b) => a + b, 0)) }, ui: uiApi });
        change(() => hit.patch);
        log.push(...hit.log);
      }
      if (sixes) {
        const dice = await uiApi.roll(sixes, 6, 'Payout: D6 x $100 for each 6');
        const payout = dice.reduce((a, b) => a + b, 0) * 100;
        change((h) => ({ gold: (h.gold || 0) + payout, unwantedAttention: (h.unwantedAttention || 0) + sixes }));
        log.push(`You get away with $${payout} (${dice.join(', ')} x $100) and gain ${sixes} Unwanted Attention.`);
        return { log };
      }

      log.push('No 6 rolled. You are arrested.');
      if ((await skill('Lore', 4)).some((r) => r >= 4)) {
        change((h) => ({ xp: (h.xp || 0) + 20, isDone: true, ...wantedPatch(h) }));
        log.push('You escape and flee Town. Gain 20 XP. You are Wanted, and your Town Stay is over.');
      } else {
        change((h) => ({ ...killPatch(true), isDone: true, ...wantedPatch(h) }));
        log.push('You are hanged and your Hero is killed. The Posse may play the Hanging High Town Adventure to rescue you.');
      }
      ejectHero(id);
      return { log };
    },
  },

  // ===============================
  // Gear
  // ===============================

  {
    id: 'gh_devils_own',
    type: 'gear',
    name: "The Devil's Own",
    slot: 'Charm',
    cost: { gold: 600 },
    tags: ['Gear', 'Charm', 'Hell', 'DarkStone', 'NoHoly', 'NoTribal'],
    darkStone: true, // contains a Dark Stone
    weight: 1,
    upgradeSlots: 0,
    restrictions: [
      'No Holy Heroes',
      'No Tribal Heroes',
    ],
    effects: [
      'No Holy or Tribal Heroes.',
      'Once per Adventure/Town Stay, take D3 Corruption Hits (ignore Willpower) to Recover that many Grit.',
    ],
  },

  {
    id: 'gh_cheaters_holdout',
    type: 'gear',
    name: "Cheater's Hold-Out Pistol",
    slot: 'Gun',
    cost: { gold: 1250 },
    weight: 1,
    upgradeSlots: 1,
    tags: ['Gear', 'Gun', 'Light', 'PerformerOnly', 'ShowmanOnly'],
    effects: [
      'Free Attack (Once per Fight).',
      'Range: 4',
      'Shots: 1',
      'Critical Hit on 5 or 6.',
      'This Free Attack may be made at +3 Initiative.',
    ],
  },

  {
    id: 'gh_gamblers_gun',
    type: 'gear',
    name: "Gambler's Gun",
    slot: 'Gun',
    cost: { gold: 1400 },
    weight: 1,
    upgradeSlots: 2,
    tags: ['Gear', 'Gun', 'PerformerOnly', 'ShowmanOnly'],
    effects: [
      'Range: 7',
      'Shots: 2',
      'Once per Turn, you may add D6–3 Damage to a single Hit from this gun.',
    ],
  },

  {
    id: 'gh_ds_poker_chip',
    type: 'gear',
    name: 'Dark Stone Poker Chip',
    slot: 'Charm',
    cost: { gold: 800, darkStone: 1 },
    weight: 1,
    darkStone: true,
    upgradeSlots: 0,
    tags: ['Gear', 'Charm', 'Dark Stone'],
    effects: [
      '+1 Luck',
      'Any time you gain Gold while Gambling, gain an extra +$50. (Limit One)',
    ],
  },

];
