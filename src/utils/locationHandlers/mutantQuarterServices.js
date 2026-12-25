// src/utils/locationHandlers/mutantQuarterServices.js
import { ailments, removeCondition, skillOf, skillTest } from '../heroConditions.js';
import { withConditionAppended } from '../mergeConditions.js';
import { applyAction } from '../cardEffects.js';
import { d6, d3 } from '../../utils/diceHelpers';

const safeNum = (v, def = 0) => (Number.isFinite(+v) ? +v : def);

// Merge patch into the hero via caller’s updateHero({ id, ...patch })
const mergePatch = (hero, patch) => {
  const id = hero?.id || hero?.localId;
  return id ? { id, ...patch } : null;
};

// Common UI roll that respects your TownTab promptRoll
async function roll1d6(ui, label) {
  if (ui?.roll) {
    const arr = await ui.roll(1, 6, label);
    if (Array.isArray(arr) && Number.isFinite(arr[0])) {
      // clamp to 1–6
      const v = Math.max(1, Math.min(6, Math.floor(arr[0])));
      return v;
    }
  }
  return d6();
}

// ---------- Condition Notes helpers (for ConditionsTab) ----------
function pushMaxChangeNote(prevNotes, { stat, delta, newMax, source }) {
  const next = Array.isArray(prevNotes) ? prevNotes.slice() : [];
  next.push({
    id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    kind: 'MaxChange',
    stat,                 // 'Max Health' | 'Max Sanity'
    delta,                // +/- number
    newMax,               // resulting max
    source,               // 'Mutant Surgeon – Butchered' / 'Mutant Surgeon – Painful Success'
    ts: Date.now(),
  });
  return next;
}

// Remove ONE Mutation from hero (nested and legacy shapes supported)
function removeOneMutation(hero, pick) {
  const patch = removeCondition(hero, 'mutation', pick);
  return { removed: !!patch, patch: patch || {} };
}

// Count total mutations on a list of heroes
function countMutationsOnHeroes(list) {
  const total = (list || []).reduce((n, h) => n + ailments(h, ['mutation']).length, 0);
  return total;
}

/* -------------------------------------------------------------------------- */
/*                       Mutant Quarter – Community APIs                       */
/* -------------------------------------------------------------------------- */

/**
 * performMqSurgeon
 * Table:
 * 1–2  Butchered           → NOT removed; −1 Max Health (note)
 * 3    Painful Success     → removed;   −1 Max Sanity (note)
 * 4    Success… Mostly     → removed;   +D3 Corruption (ignores WP)
 * 5–6  Well Done!          → removed cleanly
 */
export async function performMqSurgeon({ hero, ui }) {
  const log = [];
  const note = (m) => { log.push(String(m)); try { ui?.toast?.(m); } catch {} };

  // ask which Mutation to operate on (reuse your Doc picker if provided)
  const pick = await ui?.promptInjuryOrMutation?.(hero);
  if (!pick || String(pick.kind).toLowerCase() !== 'mutation') {
    note('Surgery canceled — select a Mutation to proceed.');
    return { log, ui: { title: 'Mutant Surgeon', outcome: log } };
  }

  const roll = await roll1d6(ui, 'Mutant Surgeon – Outcome (1d6)');
  note(`Surgery roll: ${roll}`);

  const patch = {};
  let desc = '';

  if (roll <= 2) {
    // Butchered: not removed; −1 Max Health
    const newMax = Math.max(0, safeNum(hero?.maxHealth ?? hero?.health?.max, 0) - 1);
    patch.maxHealth = newMax;
    patch.currentHealth = Math.min(newMax, safeNum(hero?.currentHealth, newMax));
    patch.conditionNotes = pushMaxChangeNote(hero?.conditionNotes, {
      stat: 'Max Health',
      delta: -1,
      newMax,
      source: 'Mutant Surgeon – Butchered',
    });
    desc = 'Butchered — Mutation NOT removed. −1 Max Health.';
  } else if (roll === 3) {
    // Painful Success: removed; −1 Max Sanity
    const { removed, patch: rm } = removeOneMutation(hero, pick);
    Object.assign(patch, rm);
    const curMax = safeNum(hero?.maxSanity ?? hero?.sanity?.max, 0);
    const newMax = Math.max(0, curMax - 1);
    patch.maxSanity = newMax;
    patch.currentSanity = Math.min(newMax, safeNum(hero?.currentSanity, newMax));
    patch.conditionNotes = pushMaxChangeNote(hero?.conditionNotes, {
      stat: 'Max Sanity',
      delta: -1,
      newMax,
      source: 'Mutant Surgeon – Painful Success',
    });
    desc = removed
      ? 'Painful Success — Mutation removed; −1 Max Sanity.'
      : 'Painful Success — (no mutation found to remove); −1 Max Sanity.';
  } else if (roll === 4) {
    // Success… Mostly: removed; +D3 Corruption (ignores WP)
    const { removed, patch: rm } = removeOneMutation(hero, pick);
    Object.assign(patch, rm);
    const add = d3();
    const cur = safeNum(hero?.currentCorruption ?? hero?.corruption, 0);
    patch.currentCorruption = cur + add;
    desc = removed
      ? `Success… Mostly — Mutation removed; +${add} Corruption.`
      : `Success… Mostly — (no mutation found to remove); +${add} Corruption.`;
  } else {
    // 5–6 Well Done!: removed cleanly
    const { removed, patch: rm } = removeOneMutation(hero, pick);
    Object.assign(patch, rm);
    desc = removed ? 'Well Done! — Mutation removed cleanly.' : 'Well Done! — nothing removed.';
  }

  note(desc);
  return {
    log,
    patch: mergePatch(hero, patch),
    ui: { title: 'Mutant Surgeon', outcome: log },
  };
}

/**
 * performMqProphet
 * Cost: D6×$10
 * Test: Spirit 5+
 * Pass: 10 XP per 5+ and a one-time D6 heal next Adventure. Fail: D6 Horror Hits.
 */
export async function performMqProphet({ hero, ui, posseApi }) {
  const log = [];
  const note = (m) => { log.push(String(m)); try { ui?.toast?.(m); } catch {} };

  // Cost
  const priceRoll = await roll1d6(ui, 'Prophet – Price (1d6 × $10)');
  const price = priceRoll * 10;
  note(`Price roll: ${priceRoll} → $${price}`);

  if ((Number(hero.gold) || 0) < price) {
    note(`You have $${Number(hero.gold) || 0}. The Prophet cannot help you.`);
    return { used: false, log, ui: { title: 'Mutant Prophet', outcome: log } };
  }
  const id = hero.id || hero.localId;
  posseApi.updateHero(id, (h) => ({ gold: Math.max(0, (Number(h.gold) || 0) - price) }));

  const rules = skillTest(hero);
  const dice = rules.dice(Math.max(1, skillOf(hero, 'Spirit')));
  const rolls = await ui.roll(dice, 6, `Spirit 5+ Test (${dice}d6)`);
  const successes = rolls.filter((r) => rules.result(r) >= 5).length;
  note(`Paid $${price}. Spirit 5+: rolled ${rolls.join(', ')}. ${successes ? 'Passed' : 'Failed'}.`);
  if (successes) {
    posseApi.updateHero(id, (h) => ({
      xp: (Number(h.xp) || 0) + successes * 10,
      conditions: withConditionAppended(h.conditions, 'temporary', {
        id: `mq_prophetic_blessing_${Date.now()}`, name: 'Prophetic Blessing', type: 'Temporary', temporary: true, active: true,
        effectText: 'Once during the next Adventure, Heal D6 Health/Sanity (any mix).', duration: 'nextAdventure', source: 'Mutant Prophet',
      }),
    }));
    note(`Gain ${successes * 10} XP. Once during the next Adventure you may Heal D6 Health/Sanity (any mix).`);
  } else {
    const hit = await applyAction({ hero: posseApi.getHero(id) || hero, action: { kind: 'horror', amount: 'D6' }, ui });
    posseApi.updateHero(id, () => hit.patch);
    log.push(...hit.log);
  }
  return { log, ui: { title: 'Mutant Prophet', outcome: log } };
}

/**
 * performMqAid / performMqRevolutionaries
 * Gate: requires ≥3 total Mutations among ALL heroes currently visiting Mutant Quarter.
 * Grants 2 readable temporary “items” (party flags) on the acting hero.
 */
export async function performMqAid({ hero, ui, posseApi, shopId = 'mutantQuarter' }) {
  const log = [];
  const note = (m) => { log.push(String(m)); try { ui?.toast?.(m); } catch {} };

  // compute total mutations among all heroes at this shop
  let total = 0;
  if (posseApi?.getHeroesAtShop && posseApi?.getHero) {
    const ids = posseApi.getHeroesAtShop(shopId) || [];
    const heroes = ids.map((id) => posseApi.getHero(id)).filter(Boolean);
    total = countMutationsOnHeroes(heroes);
  } else {
    // fallback: current hero only
    total = countMutationsOnHeroes([hero]);
  }

  if (total < 3) {
    note(`Requires at least 3 total Mutations among heroes here. Found: ${total}.`);
    return { log, ui: { title: 'Mutant Revolutionaries', outcome: log } };
  }

  const favor = (id, name, effectText, duration) => ({
    id: `${id}_${Date.now()}`, name, type: 'Temporary', temporary: true, active: true, effectText, duration, source: 'Mutant Revolutionaries',
  });
  let conditions = withConditionAppended(hero.conditions, 'temporary',
    favor('mq_favor_town', 'Revolutionaries: Town favor', 'Once this Town Stay, cancel and re-draw a Daily Event.', 'townStay'));
  conditions = withConditionAppended(conditions, 'temporary',
    favor('mq_favor_darkness', 'Revolutionaries: Darkness favor', 'Cancel the first Darkness card drawn in the next Adventure.', 'nextAdventure'));

  note('Granted: Cancel & Re-draw a Town Event (Mutant Quarter).');
  note('Granted: Cancel first Darkness card next Adventure (Mutant Quarter).');

  return {
    log,
    patch: mergePatch(hero, { conditions }),
    ui: { title: 'Mutant Revolutionaries', outcome: log },
  };
}

// Backward/alias export to satisfy both import styles
export const performMqRevolutionaries = performMqAid;

export default {
  performMqSurgeon,
  performMqProphet,
  performMqAid,
  performMqRevolutionaries,
};
