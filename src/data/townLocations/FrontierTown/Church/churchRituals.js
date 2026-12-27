// Church rituals. Each follows the text on its card.
import { loadTownState } from '../../../../utils/townState.js';
import { ailments, isDead, killPatch, markCondition, removeCondition, revivePatch } from '../../../../utils/heroConditions.js';
import { banishCorruption } from '../../../../utils/locationHandlers/blastedWastesServices.js';

const num = (v) => Number(v) || 0;
const stop = (...log) => ({ used: false, log });
const levelOf = (h) => Math.max(1, num(h.level ?? h.Level) || 1);

/** ctx = { getHero, posse, updateHero(patchOrFn), updateOther(id, patchOrFn), roll, promptChoice }. Returns { used, log }. */
export async function applyChurchRitual(ctx, ritualId) {
  // Dark Stone Altar: every ritual costs 1 more Dark Stone this Town Stay.
  const extra = num(loadTownState()?.stayMods?.churchRitualExtraDarkStone);
  if (num(ctx.getHero().darkStone) < extra) return stop(`Dark Stone Altar: this Ritual also costs ${extra} Dark Stone. You have ${num(ctx.getHero().darkStone)}.`);
  const run = { ch_ritual_exorcism_of_madness: exorcism, ch_ritual_banish_corruption: banishCorruption, ch_ritual_resurrection: resurrection }[ritualId];
  if (!run) return stop('Unknown Ritual.');
  const result = await run(ctx);
  if (result.used && extra) {
    ctx.updateHero((h) => ({ darkStone: Math.max(0, num(h.darkStone) - extra) }));
    result.log.unshift(`Paid ${extra} Dark Stone (Dark Stone Altar).`);
  }
  return result;
}

// D6 x $50. 1: that Madness can never be exorcised. 2-3: half back. 4-5: healed. 6: healed and +2 Max Sanity.
async function exorcism(ctx) {
  const list = ailments(ctx.getHero(), ['madness']);
  const open = list.filter((m) => !m.exorcismLocked);
  if (!open.length) return stop(list.length ? 'Every Madness this Hero has is Too Far Gone.' : 'This Hero has no Madness.');
  const pick = await ctx.promptChoice('Exorcism: which Madness?', [...open.map((m) => ({ label: m.name })), { label: 'Cancel' }]);
  const chosen = open[pick];
  if (!chosen) return stop('Cancelled. Nothing was paid.');
  const [die] = await ctx.roll(1, 6, 'Exorcism: cost (D6 x $50)');
  const cost = die * 50;
  if (num(ctx.getHero().gold) < cost) return stop(`The cost is $${cost}. You have $${num(ctx.getHero().gold)}.`);
  ctx.updateHero((h) => ({ gold: num(h.gold) - cost }));
  const [die2] = await ctx.roll(1, 6, 'Exorcism: result (D6)');
  const r = die2 - (chosen.rules?.exorcismHarderMinus1 ? 1 : 0);
  const harder = chosen.rules?.exorcismHarderMinus1 ? 1 : 0;
  const log = [`Paid $${cost}. Rolled ${die2}${harder ? ` - 1 (${chosen.name})` : ''}.`];
  if (r === 0) {
    ctx.updateHero(() => killPatch());
    log.push('Dead! A demon consumes your Hero from within.');
  } else
  if (r === 1) {
    ctx.updateHero((h) => markCondition(h, 'madness', chosen, { exorcismLocked: true }) || {});
    log.push(`${chosen.name} is Too Far Gone. The Church can never remove it.`);
  } else if (r <= 3) {
    ctx.updateHero((h) => ({ gold: num(h.gold) + cost / 2 }));
    log.push(`Failed. You get $${cost / 2} back.`);
  } else {
    ctx.updateHero((h) => ({ ...removeCondition(h, 'madness', chosen),
      ...(r === 6 ? { maxSanity: num(h.maxSanity ?? 10) + 2, currentSanity: num(h.currentSanity ?? h.maxSanity ?? 10) + 2 } : {}) }));
    log.push(`Success! ${chosen.name} is healed.${r === 6 ? ' You also gain +2 Max Sanity.' : ''}`);
  }
  return { used: true, log };
}

// $500 x the dead Hero's level. The visiting Hero pays.
async function resurrection(ctx) {
  const me = ctx.getHero();
  const idOf = (h) => h.id || h.localId;
  const dead = ctx.posse().filter((h) => idOf(h) !== idOf(me) && isDead(h));
  if (!dead.length) return stop('No other Hero in the Posse is dead.');
  const pick = await ctx.promptChoice('Resurrection: which Hero?', [...dead.map((h) => ({ label: `${h.name}: $${500 * levelOf(h)}` })), { label: 'Cancel' }]);
  const target = dead[pick];
  if (!target) return stop('Cancelled. Nothing was paid.');
  const cost = 500 * levelOf(target);
  if (num(me.gold) < cost) return stop(`This costs $${cost}. You have $${num(me.gold)}.`);
  ctx.updateHero((h) => ({ gold: num(h.gold) - cost }));
  ctx.updateOther(idOf(target), (h) => {
    const grit = Math.max(1, num(h.maxGrit ?? h.Grit ?? 2) - 1);
    return { ...revivePatch(h, 1), Grit: grit, ...(h.maxGrit != null ? { maxGrit: grit } : {}) };
  });
  return { used: true, log: [`Paid $${cost}. ${target.name} returns to life with 1 Health and -1 Max Grit (minimum 1).`] };
}

// ----------------------- UI-facing rituals list ----------------------------
// This array is what Church UI renders as a Services tab. TownTab will detect
// the three ritual IDs below and route them through applyChurchRitual.
export const churchRituals = [
  {
    id: 'ch_ritual_exorcism_of_madness',
    name: 'Exorcism of Madness',
    type: 'Ritual',
    cost: 0, // display-only; TownTab shows "D6 × $50"
    limit: 'One Exorcism attempt per Madness',
    resultTable: {
      '1': 'Too Far Gone. It can never be Healed through Exorcism at the Church.',
      '2-3': 'Failed (refund half cost)',
      '4-5': 'Success! Madness healed',
      '6+': 'Remarkable Recovery! Madness healed and +2 Max Sanity',
    },
    rules: {
      ui: { requiresConditionPicker: 'Madness' },
      note: 'Pay D6×$50 up-front; then roll result.',
    },
  },
  {
    id: 'ch_ritual_banish_corruption',
    name: 'Banish Corruption',
    type: 'Ritual',
    cost: 100,
    effect:
      'Remove D6–2 Corruption; if none removed, take D6 Sanity damage (ignores Willpower).',
    rules: {
      ui: { requiresRolls: ['removalD6', 'fallbackDamageD6'] },
    },
  },
  {
    id: 'ch_ritual_resurrection',
    name: 'Resurrection',
    type: 'Ritual',
    cost: 0, // display-only; TownTab shows "$500 × target level"
    effect: 'Pay $500 × target level. Bring any dead Hero back to life. That Hero is now -1 Max Grit (minimum 1).',
    rules: {
      ui: { requiresLevelPrompt: true },
    },
  },
];

export default churchRituals;
