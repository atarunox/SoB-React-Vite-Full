import {withVitals} from './heroVitals.js';
// src/utils/combatResolution.js
//
// Complete combat resolution system for Shadows of Brimstone.
// Handles both hero attacks (vs enemies) and enemy attacks (vs heroes),
// plus post-combat healing.

import {enemyDefense} from './enemyDefense.js';
import {enemyMechanics} from './enemyMechanics.js';
import {equippedItems} from './items.js';
import {getConditionRules} from './conditionRules.js';
import {enemyHits, hitMarkers, isDice, rollSpec, specialDamage, feastDamage, darkDamage, applyHitDamage, blindMaster, removeNamedDice} from './enemyAttack.js';
import { markedDamage } from './statusMarkers.js';
import { d6, d3, rollND } from './diceHelpers.js';

/* ==================== Helpers ==================== */

const MAX_ATTACK_DICE = 8;
export { MAX_ATTACK_DICE, getDamageReduction, getEndurance };
export {resolveHeroAttack} from './equippedAttack.js';

// The synchronous helpers report unconditional defenses only. The attack
// resolver asks about board-dependent effects before applying them.
export function isTough(abilities) {
  return enemyDefense({abilities}).critImmune===true;
}
export function getCover(abilities) {
  return enemyDefense({abilities}).covers.find(c=>c.when==='always' && !c.ranged) ?? null;
}

/** Parse a "4+" threshold string to numeric value. */
export function parsePlusTarget(v) {
  if (v == null) return NaN;
  if (typeof v === 'string') {
    const m = v.match(/\d+/);
    return m ? Number(m[0]) : NaN;
  }
  if (typeof v === 'number') return v;
  return NaN;
}

/** Roll N d6 and return the array. */
function rollDice(count) {
  return Array.from({ length: Math.max(0, count) }, () => d6());
}

/** Extract Endurance(X) value from abilities. Returns null if not present. */
function getEndurance(abilities) {
  if (!Array.isArray(abilities)) return null;
  for (const a of abilities) {
    if (typeof a !== 'string') continue;
    const m = a.match(/endurance\s*\(?(\d+)\)?/i);
    if (m) return Number(m[1]);
  }
  return null;
}

/** An Enforcer's High Pain Threshold: Endurance (4), or 3 or 2 with an Upgrade. */
function highPain(hero) {
  if (!/^enforcer$/i.test(String(hero?.heroClass || '').trim())) return Infinity;
  const has = (name) => (hero.upgradeTree || []).some((s) => s?.name === name);
  return has('Feels No Pain') ? 2 : has('Iron Nerves') ? 3 : 4;
}

/** The most Wounds a Hero can take from one Hit: a Zombie Hero, or a worn Item such as the Vac-Suit. */
export function heroEndurance(hero) {
  const rules = getConditionRules(hero || {});
  const worn = rules.noItems ? null : getEndurance(equippedItems(hero?.gear).flatMap(({ item }) => item.effects || []).filter((e) => /^endurance/i.test(e)));
  return Math.min(rules.endurance ?? Infinity, worn ?? Infinity, highPain(hero));
}

/** Extract "Reduce all damage by X" from abilities. Returns 0 if not present. */
function getDamageReduction(abilities) {
  if (!Array.isArray(abilities)) return 0;
  for (const a of abilities) {
    if (typeof a !== 'string') continue;
    const m = a.match(/reduce\s+all\s+damage\s+(?:taken\s+)?by\s+(\d+)/i);
    if (m) return Number(m[1]);
  }
  return 0;
}

/* ==================== Enemy Hit Generation ==================== */

/**
 * Generate hits from an enemy attack.
 *
 * @param {object} opts
 * @param {object} opts.ui        - UI callbacks
 * @param {object} opts.attack    - { combat|shots, toHit, damage, type: 'melee'|'ranged' }
 * @param {number} opts.count     - Number of enemies attacking (default 1)
 *
 * @returns {object} { hits, damage, rolls, log }
 */
export async function resolveEnemyHitGeneration({ ui, attack, count = 1 }) {
  const log = [];
  const type = attack.type || 'melee';
  const pool = attack.combat ?? attack.shots ?? 1;
  const dice = [];
  for (let i=0;i<count;i++) {
    const value=isDice(pool) ? (await rollSpec(ui,pool,'Combat for enemy '+(i+1))).total : Number(pool);
    if(!Number.isFinite(value)) throw Error('Enter Combat dice from the enemy ability.');
    dice.push(Math.max(0,Math.floor(value)));
  }
  const rule = attack.damage==='*' && specialDamage(attack.abilities);
  const blind=attack.toHit==='*' && blindMaster(attack.abilities);
  const toHit = blind ? 1 : parsePlusTarget(attack.toHit);
  const damagePerHit = rule ? 0 : isDice(attack.damage) ? attack.damage : Math.max(0, Math.floor(attack.damage ?? 1));
  if (!isDice(damagePerHit) && !Number.isFinite(damagePerHit)) throw new Error('Unknown damage value');
  const totalDice = dice.reduce((n,v)=>n+v,0);
  const dicePerEnemy = isDice(pool) ? pool+' ['+dice.join(', ')+']' : dice[0];
  const sides = attack.die === 8 ? 8 : 6;

  if (totalDice <= 0 || !Number.isFinite(toHit)) {
    log.push('Enemy has no attack dice.');
    return { hits: 0, damage: damagePerHit, rolls: [], log };
  }

  log.push(`Enemy ${type} attack: ${count} enem${count === 1 ? 'y' : 'ies'} × ${dicePerEnemy} dice = ${totalDice}d${sides}, To-Hit ${blind?"secret":toHit+"+"}, Damage ${rule || damagePerHit} per hit`);

  const rolls = await ui.roll(totalDice, sides,
    blind ? `Enemy Attack — ${totalDice}d${sides} in secret` : `Enemy Attack — ${totalDice}d${sides} vs ${toHit}+ To-Hit`);
  const raw = Array.isArray(rolls) ? rolls : [rolls];
  const rollArr = blind ? await removeNamedDice(raw,ui,attack.abilities) : raw;
  if(blind)log.push('Blind Master: '+(raw.length-rollArr.length)+' dice removed. Matching dice multiply Damage.');
  const hits = rollArr.filter(r => r >= toHit).length;

  log.push(`Enemy rolled [${rollArr.join(', ')}] → ${hits} hit(s).`);
  await ui.toast?.(`Enemy scored ${hits} hit(s)!`);

  return { hits, damage: damagePerHit, rolls: rollArr, log };
}


/* ==================== Hero Defense vs Enemy Attack ==================== */

/**
 * HP path with Grit reroll support:
 *   - Defense rolls once per Hit (success ignores the entire Hit)
 *   - Grit can reroll all failed Defense dice
 *   - Armor rolls once per resulting Wound (success ignores that wound)
 *   - KO guard: stops if hero health reaches 0
 *
 * @param {object} opts
 * @param {object}   opts.ui           - UI callbacks
 * @param {object}   opts.hero         - Hero object
 * @param {number}   opts.hits         - Incoming hits
 * @param {number}   opts.woundsPerHit - Damage per unblocked hit
 * @param {function} opts.getStat      - (hero, statName) => value
 * @param {function} [opts.updateHero] - (heroId, patch) => void
 * @param {string}   [opts.heroId]     - Hero ID for Grit deduction
 */
export async function resolveDefensePerHitThenArmorPerWound({
  ui, hero, hits, woundsPerHit, getStat, updateHero, heroId, graveShovels = false,
  // Hits that differ (see enemyAttack.js). Each gets `blocked` and `wounds` set.
  list = Array.from({ length: Math.max(0, Math.floor(hits)) }, () => ({})),
}) {
  const log = [];
  const saveable = list.filter(h => !h.ignoresDefense);
  for (const h of list) { h.blocked = false; h.wounds = 0; }
  if (saveable.length < list.length) log.push(`${list.length - saveable.length} hit(s) ignore Defense.`);

  // DEFENSE (per Hit)
  if (saveable.length > 0) {
    const defTargetGuess =
      parsePlusTarget(getStat?.(hero, 'Defense')) ||
      parsePlusTarget(hero?.defense) ||
      NaN;

    const target = Number.isFinite(defTargetGuess)
      ? defTargetGuess
      : (Number(await ui.promptNumber?.({
          title: 'Defense Target',
          message: 'Enter Defense target (e.g., 4 for 4+):',
          min: 2, max: 6, defaultValue: 4,
        })) || 4);
    const targets = saveable.map(h => target + (h.defensePenalty || 0));
    const count = saveable.length;

    // Roll Defense dice
    let rolls = await ui.roll(count, 6,
      `Defense — ${count}d6 vs ${target}+ (1 success ignores 1 hit)`);
    let arr = Array.isArray(rolls) ? rolls : [rolls];
    const blocked = () => arr.filter((n, i) => n >= targets[i]).length;
    let blocks = blocked();
    if (targets.some(t => t !== target)) log.push(`Defense needed for each hit: ${targets.map(t => t > 6 ? 'none' : t + '+').join(', ')}.`);
    log.push(`Defense ${target}+: Rolled [${arr.join(', ')}] → ${blocks} block(s) of ${count} hit(s).`);

    // Grit reroll for failed Defense dice
    if (blocks < count && !graveShovels) {
      const gritResult = await _offerGritRerollForSaves(arr, targets, hero, ui, updateHero, heroId, 'Defense');
      if (gritResult.rerolled) {
        arr = gritResult.rolls;
        blocks = blocked();
        log.push(`Grit reroll: [${arr.join(', ')}] → ${blocks} block(s) total.`);
      }
    }
    saveable.forEach((h, i) => { h.blocked = arr[i] >= targets[i]; });
    await ui.toast?.(`Defense blocked ${blocks} hit(s). Hits getting through: ${list.length - blocks}.`);
  }

  // Convert remaining hits into wounds
  const through = list.filter(h => !h.blocked);
  const oneDie = /^D(\d+)$/.exec(woundsPerHit);
  const plain = through.filter(h => !h.damageDie);
  const pooled = oneDie && plain.length ? [await ui.roll(plain.length, Number(oneDie[1]), woundsPerHit + ' damage')].flat() : null;
  const shown = [], most = heroEndurance(hero);
  for (const h of through) {
    let damage = pooled && !h.damageDie ? pooled[plain.indexOf(h)]
      : (await rollSpec(ui, h.damageDie ?? woundsPerHit, 'Damage')).total;
    damage += h.bonus || 0;
    for (const die of h.dice || []) damage += (await rollSpec(ui, die, 'Extra damage')).total;
    h.wounds = damage * (h.multiplier ?? 1);
    if (h.wounds > most) { log.push(`Endurance (${most}): ${h.wounds} Wounds become ${most}.`); h.wounds = most; }
    shown.push(h.wounds);
  }
  if (shown.length && (isDice(woundsPerHit) || through.some(h => h.multiplier > 1 || h.bonus || h.dice?.length || h.damageDie)))
    log.push(`Damage for each hit: ${shown.join(', ')}.`);
  // Extra Wounds printed as their own effect. Some also ignore Defense.
  for (const h of list) for (const extra of h.extraWounds || []) {
    if (h.blocked && !extra.ignores.includes('defense')) continue;
    if (extra.ignores.includes('armor') || h.ignoresArmor) h.sure = (h.sure || 0) + extra.count;
    else h.wounds += extra.count;
    log.push(`+${extra.count} Wound, ignoring ${extra.ignores.join(' and ')}.`);
  }

  // ARMOR (per wound) — auto-detect
  const armored = graveShovels ? [] : list.filter(h => !h.ignoresArmor && h.wounds > 0);
  const facing = armored.reduce((n, h) => n + h.wounds, 0);
  if (facing > 0) {
    const armorTargetGuess =
      parsePlusTarget(getStat?.(hero, 'Armor')) ||
      parsePlusTarget(hero?.armor) ||
      NaN;

    if (Number.isFinite(armorTargetGuess)) {
      let rolls = await ui.roll(facing, 6,
        `Armor — ${facing}d6 vs ${armorTargetGuess}+`);
      let arr = Array.isArray(rolls) ? rolls : [rolls];
      let ignores = arr.filter(n => n >= armorTargetGuess).length;
      log.push(`Armor ${armorTargetGuess}+: Rolled [${arr.join(', ')}] → ${ignores} save(s) of ${facing} wound(s).`);

      // Grit reroll for failed Armor dice
      if (arr.length > ignores) {
        const gritResult = await _offerGritRerollForSaves(arr, armorTargetGuess, hero, ui, updateHero, heroId, 'Armor');
        if (gritResult.rerolled) {
          arr = gritResult.rolls;
          ignores = arr.filter(n => n >= armorTargetGuess).length;
          log.push(`Grit reroll: [${arr.join(', ')}] → ${ignores} save(s) total.`);
        }
      }
      // Dice are in hit order, so each hit keeps the wounds its own dice failed.
      let at = 0;
      for (const h of armored) {
        const mine = arr.slice(at, at += h.wounds);
        h.wounds = mine.filter(n => n < armorTargetGuess).length;
      }
      await ui.toast?.(`Armor ignored ${ignores} wound(s).`);
    }
  }
  for (const h of list) { h.wounds += h.sure || 0; delete h.sure; }
  let pendingWounds = list.reduce((n, h) => n + h.wounds, 0);

  // KO guard: cap wounds so hero doesn't go below 0
  const currentHP = Number(hero?.currentHealth ?? hero?.health ?? hero?.maxHealth ?? 10);
  if (pendingWounds > currentHP) {
    log.push(`KO: Hero has ${currentHP} HP. Capping wounds at ${currentHP} (knocked out).`);
    pendingWounds = currentHP;
  }

  return { wounds: pendingWounds, log };
}


/**
 * Sanity path with Grit reroll support:
 *   - Willpower rolls once per Hit (success ignores the entire Hit)
 *   - Spirit Armor rolls once per resulting Wound (success ignores that wound)
 *   - KO guard for sanity reaching 0
 */
export async function resolveWillpowerPerHitThenSpiritArmorPerWound({
  ui, hero, hits, woundsPerHit, getStat, updateHero, heroId,
}) {
  const log = [];
  let incomingHits = Math.max(0, Math.floor(hits));

  // WILLPOWER (per Hit)
  if (incomingHits > 0) {
    const wpTargetGuess =
      parsePlusTarget(getStat?.(hero, 'Willpower')) ||
      parsePlusTarget(hero?.willpower) ||
      NaN;

    const target = Number.isFinite(wpTargetGuess)
      ? wpTargetGuess
      : (Number(await ui.promptNumber?.({
          title: 'Willpower Target',
          message: 'Enter Willpower target (e.g., 5 for 5+):',
          min: 2, max: 6, defaultValue: 5,
        })) || 5);

    let rolls = await ui.roll(incomingHits, 6,
      `Willpower — ${incomingHits}d6 vs ${target}+ (1 success ignores 1 hit)`);
    let arr = Array.isArray(rolls) ? rolls : [rolls];
    let blocks = arr.filter(n => n >= target).length;
    log.push(`Willpower ${target}+: Rolled [${arr.join(', ')}] → ${blocks} block(s) of ${incomingHits} hit(s).`);

    // Grit reroll for failed Willpower dice
    const failedCount = arr.length - blocks;
    if (failedCount > 0) {
      const gritResult = await _offerGritRerollForSaves(arr, target, hero, ui, updateHero, heroId, 'Willpower');
      if (gritResult.rerolled) {
        arr = gritResult.rolls;
        blocks = arr.filter(n => n >= target).length;
        log.push(`Grit reroll: [${arr.join(', ')}] → ${blocks} block(s) total.`);
      }
    }

    incomingHits = Math.max(0, incomingHits - blocks);
    await ui.toast?.(`Willpower blocked ${blocks} hit(s). Hits getting through: ${incomingHits}.`);
  }

  // Convert remaining hits into sanity wounds
  let pendingWounds = 0;
  if (isDice(woundsPerHit)) {
    for (let i = 0; i < incomingHits; i++) pendingWounds += (await rollSpec(ui, woundsPerHit, 'Sanity Damage')).total;
    if (incomingHits) log.push(`${woundsPerHit} Sanity Damage for each hit: ${pendingWounds} in total.`);
  } else pendingWounds = incomingHits * Math.max(0, Math.floor(woundsPerHit || 1));

  // SPIRIT ARMOR (per wound) — auto-detect
  if (pendingWounds > 0) {
    const saTargetGuess =
      parsePlusTarget(getStat?.(hero, 'Spirit Armor')) ||
      parsePlusTarget(hero?.spiritArmor) ||
      NaN;

    if (Number.isFinite(saTargetGuess)) {
      let rolls = await ui.roll(pendingWounds, 6,
        `Spirit Armor — ${pendingWounds}d6 vs ${saTargetGuess}+`);
      let arr = Array.isArray(rolls) ? rolls : [rolls];
      let ignores = arr.filter(n => n >= saTargetGuess).length;
      log.push(`Spirit Armor ${saTargetGuess}+: Rolled [${arr.join(', ')}] → ${ignores} save(s) of ${pendingWounds} wound(s).`);

      // Grit reroll for failed Spirit Armor dice
      const failedCount = arr.length - ignores;
      if (failedCount > 0) {
        const gritResult = await _offerGritRerollForSaves(arr, saTargetGuess, hero, ui, updateHero, heroId, 'Spirit Armor');
        if (gritResult.rerolled) {
          arr = gritResult.rolls;
          ignores = arr.filter(n => n >= saTargetGuess).length;
          log.push(`Grit reroll: [${arr.join(', ')}] → ${ignores} save(s) total.`);
        }
      }

      pendingWounds = Math.max(0, pendingWounds - ignores);
      await ui.toast?.(`Spirit Armor ignored ${ignores} wound(s). Final Sanity Wounds: ${pendingWounds}.`);
    }
  }

  // KO guard: cap at current sanity
  const currentSanity = Number(hero?.currentSanity ?? hero?.sanity ?? hero?.maxSanity ?? hero?.SanityMax ?? 0);
  if (pendingWounds > currentSanity) {
    log.push(`Sanity KO: Hero has ${currentSanity} Sanity. Capping at ${currentSanity}.`);
    pendingWounds = currentSanity;
  }

  return { wounds: pendingWounds, log };
}


/* ==================== Full Enemy Attack Resolution ==================== */

/**
 * Complete enemy attack vs a hero: generate hits → Defense → Armor → apply wounds.
 * Handles both physical and horror attacks.
 *
 * @param {object} opts
 * @param {object}   opts.ui
 * @param {object}   opts.hero
 * @param {object}   opts.attack      - { combat|shots, toHit, damage, type, die, doubleOn } plus the
 *   enemy's { name, abilities, brutal, mechanics }, which add the printed effects
 * @param {number}   [opts.count=1]   - Number of enemies attacking
 * @param {function} opts.getStat
 * @param {function} [opts.updateHero]
 * @param {string}   [opts.heroId]
 * @param {object}   [opts.horror]    - If present: { hits, damagePerHit } for horror attack
 *
 * @returns {object} { physicalWounds, sanityWounds, log }
 */
export async function resolveFullEnemyAttack({
  ui, hero, attack, count = 1, getStat, updateHero, heroId, horror = null,
}) {
  const log = [];

  hero = withVitals(hero);
  attack = { ...attack, damage: feastDamage(attack.damage, attack.abilities, hero.level) };
  // Physical attack
  const hitResult = await resolveEnemyHitGeneration({ ui, attack, count });
  log.push(...hitResult.log);

  const mechanics = enemyMechanics(attack);
  const condition = getConditionRules(hero);
  const blind=attack.toHit==='*' && blindMaster(attack.abilities);
  const landed = blind ? hitResult.rolls : hitResult.rolls.filter(n => n >= parsePlusTarget(attack.toHit) || (n === 1 && condition.enemiesHitOnOne));
  if (condition.enemiesHitOnOne && hitResult.rolls.includes(1)) log.push('Glowing Skin: rolls of 1 also hit.');
  const effects = await enemyHits({ ui, landed, type: attack.type || 'melee', mechanics, doubleOn: attack.doubleOn });
  log.push(...effects.log);
  if (blind) for (const h of effects.hits) h.multiplier*=landed.filter(v=>v===h.roll).length;
  if (attack.damage==='*') await applyHitDamage(effects.hits,specialDamage(attack.abilities),ui,log);

  let physicalWounds = 0;
  const horrorHits = [...effects.horror];
  if (effects.hits.length > 0) {
    const marked = markedDamage(hero);
    if (marked) { for (const h of effects.hits) h.bonus = (h.bonus || 0) + marked; log.push(`Webbed or Death Mark: +${marked} Damage from each Hit.`); }
    const dark = attack.type !== 'ranged' && darkDamage(effects.hits, attack.abilities, hero);
    if (dark) log.push(`Feeds on Darkness: To Hit rolls of 6+ do +${dark} Damage.`);
    const graveShovels = attack.type !== 'ranged' &&
      attack.abilities?.some(a => /^Grave Shovels\b/i.test(a?.text ?? a));
    if (graveShovels) log.push('Grave Shovels ignores Armor and prevents Defense rerolls.');
    const defResult = await resolveDefensePerHitThenArmorPerWound({
      ui, hero, list: effects.hits, woundsPerHit: hitResult.damage,
      getStat, updateHero, heroId, graveShovels,
    });
    physicalWounds = defResult.wounds;
    log.push(...defResult.log);
    const gained = await hitMarkers({ ui, hits: effects.hits, hero, getStat });
    if (gained) {
      log.push(...gained.log);
      updateHero?.(heroId, { markers: gained.markers });
    }
    // Once per turn, however many Hits wounded.
    const cursed = effects.hits.find((h) => h.wounds && h.corruptionOnWound);
    if (cursed) effects.corruption.push((await rollSpec(ui, cursed.corruptionOnWound, 'Corruption Hits')).total);
    for (const h of effects.hits) if (h.wounds && h.horrorOnWound)
      horrorHits.push({ hits: (await rollSpec(ui, h.horrorOnWound, 'Horror Hits')).total });
  }

  // Horror Hits. Some do more Sanity Damage, so each amount is saved separately.
  let sanityWounds = 0;
  const bySanity = new Map();
  const addHorror = (hits, sanity) => hits > 0 && bySanity.set(sanity, (bySanity.get(sanity) || 0) + hits);
  if (horror) addHorror(horror.hits, mechanics.horrorSanity > 1 ? mechanics.horrorSanity : horror.damagePerHit || 1);
  for (const h of horrorHits) addHorror(h.hits, h.asDamage ? hitResult.damage : mechanics.horrorSanity);
  const initialSanity = hero.currentSanity;
  for (const [sanity, hits] of bySanity) {
    log.push(`--- Horror Attack: ${hits} Horror Hit(s), ${sanity} Sanity Damage each ---`);
    // Share the remaining Grit across each save within this attack.
    hero.currentSanity = Math.max(0,initialSanity-sanityWounds);
    const horrorResult = await resolveWillpowerPerHitThenSpiritArmorPerWound({
      ui, hero,
      hits, woundsPerHit: sanity, getStat, updateHero, heroId,
    });

    sanityWounds += horrorResult.wounds;
    log.push(...horrorResult.log);
  }

  // Each enemy group's attack is one source.
  if (physicalWounds > 0 && condition.startEachHitExtraWound) { physicalWounds++; log.push('Melty Skin: +1 Wound.'); }
  if (sanityWounds > 0 && condition.extraSanityDamageOnSource) { sanityWounds++; log.push('Tail with a Face: +1 Sanity Damage.'); }

  const corruption = effects.corruption.reduce((a, b) => a + Number(b), 0);
  if (corruption) {
    const result = await resolveCorruptionHits({ ui, hero, hits: corruption, getStat, updateHero, heroId });
    log.push(...result.log);
  }

  log.push(`Final: ${physicalWounds} wound(s), ${sanityWounds} sanity wound(s).`);
  return { physicalWounds, sanityWounds, log };
}


/* ==================== Post-Combat Healing ==================== */

/**
 * After a fight: each hero heals D3 (any mix of Wounds and Sanity).
 *
 * @param {object} opts
 * @param {object}   opts.ui
 * @param {object}   opts.hero
 * @param {function} [opts.updateHero] - (heroId, patch) => void
 * @param {string}   [opts.heroId]
 *
 * @returns {object} { healedWounds, healedSanity, roll, log }
 */
export async function resolvePostCombatHealing({ ui, hero, updateHero, heroId }) {
  hero = withVitals(hero);
  const log = [];
  const roll = ui?.roll ? await ui.roll(1, 3, 'Post-combat healing') : d3();
  const healRoll = Array.isArray(roll) ? roll[0] : roll;
  log.push(`Post-combat healing: Rolled D3 = ${healRoll}`);

  const currentHP = Number(hero?.currentHealth ?? hero?.health ?? 0);
  const maxHP = Number(hero?.maxHealth ?? hero?.max_health ?? 10);
  const missingHP = Math.max(0, maxHP - currentHP);

  const currentSan = Number(hero?.currentSanity ?? hero?.sanity ?? 0);
  const maxSan = Number(hero?.maxSanity ?? hero?.SanityMax ?? 0);
  const missingSan = Math.max(0, maxSan - currentSan);

  let healWounds = 0;
  let healSanity = 0;

  if (healRoll <= 0 || (missingHP === 0 && missingSan === 0)) {
    log.push('No healing needed — hero is at full Health and Sanity.');
    return { healedWounds: 0, healedSanity: 0, roll: healRoll, log };
  }

  // If only one type is missing, auto-assign
  if (missingSan === 0) {
    healWounds = Math.min(healRoll, missingHP);
    log.push(`All ${healWounds} point(s) heal Wounds.`);
  } else if (missingHP === 0) {
    healSanity = Math.min(healRoll, missingSan);
    log.push(`All ${healSanity} point(s) heal Sanity.`);
  } else {
    // Player chooses the split
    const choices = [];
    const usable = Math.min(healRoll, missingHP + missingSan);
    for (let w = Math.max(0, usable - missingSan); w <= Math.min(usable, missingHP); w++) {
      const s = usable - w;
      const wActual = Math.min(w, missingHP);
      const sActual = Math.min(s, missingSan);
      choices.push({
        label: `${wActual} Wound${wActual !== 1 ? 's' : ''}, ${sActual} Sanity`,
        wounds: wActual,
        sanity: sActual,
      });
    }

    const pickIdx = await ui.promptChoice?.(
      `Post-Combat Healing — D3 = ${healRoll}\nMissing: ${missingHP} HP, ${missingSan} Sanity\n\nHow do you split the healing?`,
      choices,
    ) ?? 0;

    const pick = choices[pickIdx] || choices[0];
    healWounds = pick.wounds;
    healSanity = pick.sanity;
    log.push(`Healing: +${healWounds} HP, +${healSanity} Sanity.`);
  }

  // Apply healing
  if (typeof updateHero === 'function' && heroId) {
    const patch = {};
    if (healWounds > 0) patch.currentHealth = Math.min(maxHP, currentHP + healWounds);
    if (healSanity > 0) patch.currentSanity = Math.min(maxSan, currentSan + healSanity);
    if (Object.keys(patch).length > 0) updateHero(heroId, patch);
  }

  return { healedWounds: healWounds, healedSanity: healSanity, roll: healRoll, log };
}


/* ==================== Special Hit Type Resolution ==================== */

/**
 * Resolve Corruption Hits against a hero.
 * Corruption Hits are defended by Willpower (saving throw per hit).
 * Unblocked hits add Corruption points directly (not wounds).
 * Neither Armor nor Spirit Armor prevents Corruption.
 *
 * @param {object} opts
 * @param {object}   opts.ui
 * @param {object}   opts.hero
 * @param {number}   opts.hits         - Number of Corruption Hits
 * @param {number}   [opts.corruptionPerHit=1] - Corruption points per unblocked hit
 * @param {function} opts.getStat
 * @param {function} [opts.updateHero]
 * @param {string}   [opts.heroId]
 *
 * @returns {object} { corruption, log }
 */
export async function resolveCorruptionHits({
  ui, hero, hits, corruptionPerHit = 1, getStat, updateHero, heroId,
}) {
  const log = [];
  let incomingHits = Math.max(0, Math.floor(hits));

  if (incomingHits <= 0) {
    log.push('No Corruption Hits to resolve.');
    return { corruption: 0, log };
  }

  if (getConditionRules(hero).immuneToCorruption) {
    log.push('Immune to Corruption: no effect.');
    return { corruption: 0, log };
  }

  log.push(`--- Corruption Attack: ${incomingHits} Corruption Hit(s) ---`);

  // Willpower saves (per hit)
  const wpTargetGuess =
    parsePlusTarget(getStat?.(hero, 'Willpower')) ||
    parsePlusTarget(hero?.willpower) ||
    NaN;

  if (getConditionRules(hero).noWillpowerVsCorruption) {
    const taken = incomingHits * Math.max(1, Math.floor(corruptionPerHit));
    log.push(`Sociopathy: no Willpower saves. Corruption: ${taken} point(s).`);
    if (typeof updateHero === 'function' && heroId) updateHero(heroId, { currentCorruption: Number(hero?.currentCorruption ?? 0) + taken });
    return { corruption: taken, log };
  }

  const target = Number.isFinite(wpTargetGuess)
    ? wpTargetGuess
    : (Number(await ui.promptNumber?.({
        title: 'Willpower Target',
        message: 'Enter Willpower target (e.g., 5 for 5+):',
        min: 2, max: 6, defaultValue: 5,
      })) || 5);

  let rolls = await ui.roll(incomingHits, 6,
    `Willpower vs Corruption — ${incomingHits}d6 vs ${target}+`);
  let arr = Array.isArray(rolls) ? rolls : [rolls];
  let blocks = arr.filter(n => n >= target).length;
  log.push(`Willpower ${target}+: Rolled [${arr.join(', ')}] → ${blocks} block(s) of ${incomingHits} Corruption Hit(s).`);

  // Grit reroll
  const failedCount = arr.length - blocks;
  if (failedCount > 0) {
    const gritResult = await _offerGritRerollForSaves(arr, target, hero, ui, updateHero, heroId, 'Willpower (Corruption)');
    if (gritResult.rerolled) {
      arr = gritResult.rolls;
      blocks = arr.filter(n => n >= target).length;
      log.push(`Grit reroll: [${arr.join(', ')}] → ${blocks} block(s) total.`);
    }
  }

  const unblocked = Math.max(0, incomingHits - blocks);
  const totalCorruption = unblocked * Math.max(1, Math.floor(corruptionPerHit));

  // No Armor or Spirit Armor saves against Corruption
  log.push(`Corruption: ${unblocked} unblocked hit(s) × ${corruptionPerHit} = ${totalCorruption} Corruption point(s). (No Armor/Spirit Armor saves apply.)`);

  // Apply corruption if we have update access
  if (totalCorruption > 0 && typeof updateHero === 'function' && heroId) {
    const curCorruption = Number(hero?.currentCorruption ?? hero?.corruption ?? 0);
    updateHero(heroId, { currentCorruption: curCorruption + totalCorruption });
  }

  await ui.toast?.(`${totalCorruption} Corruption gained!`);
  return { corruption: totalCorruption, log };
}


/**
 * Resolve Hex Hits against a hero.
 * Hex Hits cause Wounds but are defended by Willpower (not Defense).
 * Armor saves still apply after Willpower.
 *
 * @param {object} opts
 * @param {object}   opts.ui
 * @param {object}   opts.hero
 * @param {number}   opts.hits         - Number of Hex Hits
 * @param {number}   [opts.woundsPerHit=1] - Wounds per unblocked hit
 * @param {function} opts.getStat
 * @param {function} [opts.updateHero]
 * @param {string}   [opts.heroId]
 *
 * @returns {object} { wounds, log }
 */
export async function resolveHexHits({
  ui, hero, hits, woundsPerHit = 1, getStat, updateHero, heroId,
}) {
  const log = [];
  let incomingHits = Math.max(0, Math.floor(hits));

  if (incomingHits <= 0) {
    log.push('No Hex Hits to resolve.');
    return { wounds: 0, log };
  }

  log.push(`--- Hex Attack: ${incomingHits} Hex Hit(s) ---`);

  // Willpower saves (per hit) — Hex uses Willpower instead of Defense
  const wpTargetGuess =
    parsePlusTarget(getStat?.(hero, 'Willpower')) ||
    parsePlusTarget(hero?.willpower) ||
    NaN;

  const target = Number.isFinite(wpTargetGuess)
    ? wpTargetGuess
    : (Number(await ui.promptNumber?.({
        title: 'Willpower Target',
        message: 'Enter Willpower target for Hex defense (e.g., 5 for 5+):',
        min: 2, max: 6, defaultValue: 5,
      })) || 5);

  let rolls = await ui.roll(incomingHits, 6,
    `Willpower vs Hex — ${incomingHits}d6 vs ${target}+`);
  let arr = Array.isArray(rolls) ? rolls : [rolls];
  let blocks = arr.filter(n => n >= target).length;
  log.push(`Willpower ${target}+: Rolled [${arr.join(', ')}] → ${blocks} block(s) of ${incomingHits} Hex Hit(s).`);

  // Grit reroll
  const failedCount = arr.length - blocks;
  if (failedCount > 0) {
    const gritResult = await _offerGritRerollForSaves(arr, target, hero, ui, updateHero, heroId, 'Willpower (Hex)');
    if (gritResult.rerolled) {
      arr = gritResult.rolls;
      blocks = arr.filter(n => n >= target).length;
      log.push(`Grit reroll: [${arr.join(', ')}] → ${blocks} block(s) total.`);
    }
  }

  const unblocked = Math.max(0, incomingHits - blocks);
  let pendingWounds = unblocked * Math.max(1, Math.floor(woundsPerHit));

  // Armor saves DO apply to Hex wounds
  if (pendingWounds > 0) {
    const armorTargetGuess =
      parsePlusTarget(getStat?.(hero, 'Armor')) ||
      parsePlusTarget(hero?.armor) ||
      NaN;

    if (Number.isFinite(armorTargetGuess)) {
      let armorRolls = await ui.roll(pendingWounds, 6,
        `Armor vs Hex Wounds — ${pendingWounds}d6 vs ${armorTargetGuess}+`);
      let armorArr = Array.isArray(armorRolls) ? armorRolls : [armorRolls];
      let ignores = armorArr.filter(n => n >= armorTargetGuess).length;
      log.push(`Armor ${armorTargetGuess}+: Rolled [${armorArr.join(', ')}] → ${ignores} save(s) of ${pendingWounds} wound(s).`);

      const armorFailed = armorArr.length - ignores;
      if (armorFailed > 0) {
        const gritResult = await _offerGritRerollForSaves(armorArr, armorTargetGuess, hero, ui, updateHero, heroId, 'Armor (Hex)');
        if (gritResult.rerolled) {
          armorArr = gritResult.rolls;
          ignores = armorArr.filter(n => n >= armorTargetGuess).length;
          log.push(`Grit reroll: [${armorArr.join(', ')}] → ${ignores} save(s) total.`);
        }
      }

      pendingWounds = Math.max(0, pendingWounds - ignores);
    }
  }

  // KO guard
  const currentHP = Number(hero?.currentHealth ?? hero?.health ?? hero?.maxHealth ?? 10);
  if (pendingWounds > currentHP) {
    log.push(`KO: Hero has ${currentHP} HP. Capping wounds at ${currentHP}.`);
    pendingWounds = currentHP;
  }

  log.push(`Hex attack result: ${pendingWounds} wound(s).`);
  await ui.toast?.(`${pendingWounds} wound(s) from Hex Hits!`);
  return { wounds: pendingWounds, log };
}


/**
 * Resolve Toxin Hits against a hero.
 * Toxin Hits are defended by Defense (like normal hits), but cause
 * Poison tokens instead of wounds.
 *
 * @param {object} opts
 * @param {object}   opts.ui
 * @param {object}   opts.hero
 * @param {number}   opts.hits         - Number of Toxin Hits
 * @param {number}   [opts.poisonPerHit=1] - Poison tokens per unblocked hit
 * @param {function} opts.getStat
 * @param {function} [opts.updateHero]
 * @param {string}   [opts.heroId]
 *
 * @returns {object} { poison, log }
 */
export async function resolveToxinHits({
  ui, hero, hits, poisonPerHit = 1, getStat, updateHero, heroId,
}) {
  const log = [];
  let incomingHits = Math.max(0, Math.floor(hits));

  if (incomingHits <= 0) {
    log.push('No Toxin Hits to resolve.');
    return { poison: 0, log };
  }

  log.push(`--- Toxin Attack: ${incomingHits} Toxin Hit(s) ---`);

  // Defense saves (per hit) — same as normal hits
  const defTargetGuess =
    parsePlusTarget(getStat?.(hero, 'Defense')) ||
    parsePlusTarget(hero?.defense) ||
    NaN;

  const target = Number.isFinite(defTargetGuess)
    ? defTargetGuess
    : (Number(await ui.promptNumber?.({
        title: 'Defense Target',
        message: 'Enter Defense target for Toxin defense (e.g., 4 for 4+):',
        min: 2, max: 6, defaultValue: 4,
      })) || 4);

  let rolls = await ui.roll(incomingHits, 6,
    `Defense vs Toxin — ${incomingHits}d6 vs ${target}+`);
  let arr = Array.isArray(rolls) ? rolls : [rolls];
  let blocks = arr.filter(n => n >= target).length;
  log.push(`Defense ${target}+: Rolled [${arr.join(', ')}] → ${blocks} block(s) of ${incomingHits} Toxin Hit(s).`);

  // Grit reroll
  const failedCount = arr.length - blocks;
  if (failedCount > 0) {
    const gritResult = await _offerGritRerollForSaves(arr, target, hero, ui, updateHero, heroId, 'Defense (Toxin)');
    if (gritResult.rerolled) {
      arr = gritResult.rolls;
      blocks = arr.filter(n => n >= target).length;
      log.push(`Grit reroll: [${arr.join(', ')}] → ${blocks} block(s) total.`);
    }
  }

  const unblocked = Math.max(0, incomingHits - blocks);
  const totalPoison = unblocked * Math.max(1, Math.floor(poisonPerHit));

  log.push(`Toxin: ${unblocked} unblocked hit(s) × ${poisonPerHit} = ${totalPoison} Poison token(s).`);

  // Apply poison markers
  if (totalPoison > 0 && typeof updateHero === 'function' && heroId) {
    const curPoison = Number(hero?.markers?.poison ?? 0);
    updateHero(heroId, (h) => ({
      ...h,
      markers: { ...(h.markers || {}), poison: (Number(h.markers?.poison) || 0) + totalPoison },
    }));
  }

  await ui.toast?.(`${totalPoison} Poison token(s) gained!`);
  return { poison: totalPoison, log };
}


/* ==================== Internal: Grit Reroll for Saves ==================== */

/**
 * Offer Grit reroll for Defense/Armor/Willpower/Spirit Armor saves.
 * Rerolls ALL failed dice at once (per SoB rules).
 */
async function _offerGritRerollForSaves(rolls, target, hero, ui, updateHero, heroId, saveType) {
  if (!rolls || !rolls.length || !hero || typeof ui?.promptChoice !== 'function') {
    return { rolls, rerolled: false };
  }

  const curGrit = Number(hero.currentGrit ?? hero.grit ?? 0);
  if (curGrit <= 0) return { rolls, rerolled: false };

  const need = i => Array.isArray(target) ? target[i] : target;
  const failed = rolls.filter((r, i) => r < need(i));
  if (failed.length === 0) return { rolls, rerolled: false };

  const successes = rolls.length - failed.length;
  const spendIdx = await ui.promptChoice(
    `${hero.name ? `${hero.name} · ` : ''}${saveType}: Rolled [${rolls.join(', ')}] → ${successes} saved, ${failed.length} failed.\n` +
    `Current Grit: ${curGrit}\n\nSpend 1 Grit to reroll the ${failed.length === 1 ? 'failed die' : `${failed.length} failed dice`}?`,
    [{ label: 'Yes, spend 1 Grit' }, { label: 'No, keep this roll' }],
  );

  if (spendIdx !== 0) return { rolls, rerolled: false };

  // Reroll only the failed dice
  const replacements = ui.reroll
    ? await ui.reroll(failed.length, 6, saveType + ' Grit reroll')
    : rollDice(failed.length);
  let next = 0;
  const newRolls = rolls.map((r, i) => r >= need(i) ? r : replacements[next++]);

  // Deduct grit
  const newGrit = Math.max(0, curGrit - 1);
  if (typeof updateHero === 'function' && heroId) {
    updateHero(heroId, { currentGrit: newGrit });
  }
  // Update hero object in-place for subsequent checks
  hero.currentGrit = newGrit;

  return { rolls: newRolls, rerolled: true };
}
