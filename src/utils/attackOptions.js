// What a Hero can attack with right now, worked out from equipped gear,
// abilities, injuries and the target. No UI and no saving: the Attack screen
// shows the options, applies the player's switches, then rolls.
//
//   const options = getAttackOptions(hero, enemyGroup);      // group may be null
//   const ready   = applyChoices(options[0], { [choiceId]: 1 });
//
// An option:
//   id, type ('melee' | 'ranged'), label, limit ('turn' | 'fight'),
//   free: true for a Free Attack. A Hero may make one Free Attack per turn in total.
//   parts: one per weapon rolled. { weaponId, name, hand, dice, toHit, hitDie, critOn,
//     canCrit, range, damageDie, damage, damageDice[], critDamage, critDamageDice[],
//     sixDamage, ignoresDefense, ignoresArmor, ignoresTough, critOnOnes, why[] }
//     why: [{ label, change }] explains each number.
//   choices: switches for the player. { id, label, source, max, cost, limit, perHit, parts (indexes), change }
//   targetDefense: change to the target's Defense (e.g. -1)
//   blocked: reason it cannot be used, or null
//   cost: what must be paid to attack at all
//   notes: reminders the app does not apply
//   warnings: bonuses that may be missing from the Hero's stats
// applyChoices adds oneHit (bonuses the player assigns to a single Hit), adds up cost
// ({ grit, darkStone, corruptionHits, fury, ki, mana, wounds }), and lists rollShots.
import { liveStats } from './eliteStats.js';
import { calculateCurrentStats } from './calculateStats.js';
import { mutationsOf } from './conditionList.js';
import { getConditionRules } from './conditionRules.js';
import { activeKeywords } from './keywords.js';
import { cardIdOf, equippedItems, HANDS } from './items.js';
import { WEAPONS } from '../data/items/weaponProfiles.js';
import { isStrikeFaction } from '../data/factions.js';
import { HERO_DECKS } from '../data/heroDecks.js';
import { ITEM_EFFECTS, UPGRADE_EFFECTS, SKILL_EFFECTS, CLASS_CARD_EFFECTS, DECK_CARD_EFFECTS, LEVEL_EFFECTS, SHEET_EFFECTS } from '../data/attackEffects.js';

const SIZES = ['small', 'medium', 'large', 'extra large', 'xxl', 'massive'];
const threshold = (v) => Number(String(v ?? '').match(/\d+/)?.[0]) || null;
const real = (it) => !!it && typeof it === 'object' && !!it.name && it.name !== 'Empty Slot' && !/^empty-/i.test(String(it.id || ''));
const words = (list) => new Set((list || []).map((k) => String(k).trim().toLowerCase()));
const textOf = (it) => [].concat(Array.isArray(it.effects) ? it.effects : [], it.rules || []).filter((t) => typeof t === 'string').join(' / ');
const signed = (n) => (n > 0 ? `+${n}` : String(n));

// Known weapon, or a best reading of a scanned or custom one.
export function weaponProfile(item) {
  if (!real(item)) return null;
  const known = WEAPONS[cardIdOf(item)];
  if (known) return { ...known, type: known.melee ? 'melee' : 'ranged' };
  const text = textOf(item);
  const range = Number(item.range ?? text.match(/\bRange\W{0,3}(\d+)/i)?.[1]);
  const shots = Number(item.shots ?? text.match(/\bShots?\W{0,3}(\d+)/i)?.[1]);
  const tags = words([...(item.tags || []), item.slot, ...String(item.type || '').split(/\s*-\s*/)]);
  if (range && shots) {
    const kind = ['pistol', 'shotgun', 'rifle', 'bow', 'crossbow'].find((k) => tags.has(k) || new RegExp(`\\b${k}\\b`, 'i').test(item.name)) || 'gun';
    const d8 = /D8 to hit/i.test(text);
    return {
      type: 'ranged', kind, range, shots,
      damage: Number(text.match(/(?:Damage \+(\d+)|\+(\d+) Damage(?=\.?(?: \/|$)))/i)?.slice(1).find(Boolean)) || 0,
      hitDie: d8 ? 8 : 6,
      damageDie: /D8[^/]*damage/i.test(text) ? 8 : /Peril Die for Damage/i.test(text) ? 'Peril' : 6,
      critOn: Number(text.match(/Critical Hits? on (\d)/i)?.[1]) || 6,
      check: 'Read from the item text. Check it against the card.',
    };
  }
  if (item.needsCard && (tags.has('gun') || item.slot === 'Bow')) return { type: 'ranged', kind: 'pistol', shots: 0, unknown: true };
  if (tags.has('hand weapon') || tags.has('hatchet') && item.slot === 'Hand Weapon') return { type: 'melee' };
  return null;
}

function applies(effect, type, kind) {
  if (!effect.on || effect.on === type) return true;
  if (type !== 'ranged') return false;
  return effect.on === kind || (effect.on === 'gun' && !['bow', 'crossbow', 'scroll', 'shuriken'].includes(kind));
}

// Create Hero saves the picked card as selectedClassCard; older heroes use classCard.
const classCardsOf = (hero) => [hero.selectedClassCard || hero.classCard, isStrikeFaction(hero.selectedFaction) ? { name: hero.selectedFaction.name + ' (Strike Team)' } : hero.selectedFaction].filter((c) => c?.name);

function collectEffects(hero, gear) {
  const list = [], trained = (hero.upgradeTree || []).some((s) => s?.name === 'Expert Training');
  const add = (effects, source, item = null, key = source) => (effects || []).forEach((e, i) =>
    list.push({ ...e, ...(e.cost?.strike > 1 && trained ? { cost: { ...e.cost, strike: e.cost.strike - 1 }, ask: `${e.ask} (1 Strike less)` } : {}), source, item, id: `${key}:${i}` }));
  for (const { item } of gear) {
    add(ITEM_EFFECTS[cardIdOf(item)], item.name, item, `item ${item.id}`);
    for (const up of item.upgrades || []) add(UPGRADE_EFFECTS[up?.name], `${up?.name} (${item.name})`, item, `upgrade ${up?.id || up?.name}@${item.id}`);
    // A Camp with its forge at Level IV.
    if (item.upgrades?.length && [].concat(hero.conditions?.permanent || []).some((c) => c?.forged && !c.removed)) add([{ self: true, damage: 1 }], 'Camp forge', item, `forge ${item.id}`);
    // A Mark works the same on another Item.
    for (const up of item.upgrades || []) add(ITEM_EFFECTS[cardIdOf(up?.card || up)], `${up?.name} (${item.name})`, item, `mark ${up?.id || up?.name}@${item.id}`);
  }
  // A Bonus Item works from the inventory too: it is discarded to use it.
  for (const item of hero.inventory || []) if (item?.oneShot === 'yokai_tooth') add(ITEM_EFFECTS[cardIdOf(item)], item.name, item, `item ${item.id}`);
  for (const skill of hero.upgradeTree || []) add(SKILL_EFFECTS[skill?.name], skill?.name, null, `skill ${skill?.name}`);
  for (const e of hero.deckCards || []) add(DECK_CARD_EFFECTS[e?.id], HERO_DECKS[e?.deck]?.cards.find((c) => c.id === e.id)?.name, null, `deck ${e?.id}`);
  const classKey = String(hero.heroClass || '').toLowerCase().replace(/[^a-z]/g, '').replace(/^usmarshall$/, 'usmarshal').replace(/^sorceress$/, 'sorcerer');
  for (const [result, e] of Object.entries(LEVEL_EFFECTS[classKey] || {}))
    if (hero.levelTrack?.[result] || hero.levelBonuses?.[result]) add(e.effects, e.name, null, `level ${e.name}`);
  const sheet = SHEET_EFFECTS[classKey];
  if (sheet) add(sheet.effects, sheet.name, null, `sheet ${sheet.name}`);
  if (getConditionRules(hero).noItems) list.push({ on: 'melee', damage: 2, source: 'Werewolf Hero', item: null, id: 'werewolf:0' });
  // Allies bring their own bonuses from Upgrades, Mutations and Specialties.
  for (const [i, t] of (hero.allyTraits || []).entries()) add(t.effects, t.name, null, `ally trait ${i}`);
  for (const card of classCardsOf(hero)) add(CLASS_CARD_EFFECTS[card.name], card.name, null, `card ${card.name}`);
  return list;
}

// Printed bonuses that may be missing from the Hero's saved stats.
function statWarnings(hero, stats) {
  const out = [];
  for (const s of hero.upgradeTree || []) {
    if (!s || s.applied || Object.keys({ ...(s.effects || {}), ...(s.mods || {}) }).some((k) => /combat|melee|ranged/i.test(k))) continue;
    const text = `${s.bonus || ''} ${s.description || ''}`;
    // Only the "bonus" line is a permanent Combat gain; descriptions are situational.
    const combat = (s.bonus || '').match(/\+\d+ Combat/i)?.[0];
    if (combat) out.push(`${s.name} gives ${combat}. The app does not add this for you, so check your Combat.`);
    const hit = text.match(/(Melee|Ranged?) To Hit (\d)\+/i);
    const stat = hit && (/melee/i.test(hit[1]) ? 'Melee To-Hit' : 'Ranged To-Hit');
    if (hit && threshold(stats[stat]) > Number(hit[2])) out.push(`${s.name} makes your ${stat.replace('To-Hit', 'To Hit')} ${hit[2]}+, but your sheet says ${stats[stat]}.`);
  }
  const card = hero.selectedClassCard || hero.classCard;
  // Cards saved before this was corrected carry the +2 as a permanent stat.
  if (card?.name === 'Rage' && card.effects?.Combat) out.push('Rage added +2 Combat to your stats when this Hero was created. It should only count for one use per Fight, so check your Combat.');
  if (card?.name === 'Reckless' && threshold(stats['Ranged To-Hit']) !== 4) out.push(`Reckless makes your Ranged To Hit 4+, but your sheet says ${stats['Ranged To-Hit']}.`);
  return out;
}

/** help: effects from others in the Posse, such as Allies. */
export function getAttackOptions(hero, target = null, help = []) {
  if (!hero) return [];
  const { stats } = calculateCurrentStats(hero);
  const enemy = { ...(target?.baseStats || target || {}), ...(target?.eliteAbilityList?.length ? liveStats(target) : target?.modifiedStats || {}) };
  const targetWords = words([...(enemy.keywords || []), ...(target?.keywords || [])]);
  const size = SIZES.indexOf(String(enemy.Size || enemy.size || '').toLowerCase());

  // Each equipped item once. A two-handed item fills both hands with one card,
  // but two of the same one-handed gun really are two guns.
  const gear = [];
  for (const { slot, item } of getConditionRules(hero).noItems ? [] : equippedItems(hero.gear)) {
    if (!real(item)) continue;
    const twin = gear.find((g) => g.item.id === item.id);
    if (twin && (item.twoHanded || !HANDS.includes(slot) || !HANDS.includes(twin.slot))) continue;
    gear.push({ slot, item });
  }
  // Free Attacks on boots or a Hold-Out Pistol do not need a hand.
  const held = gear.filter((g) => HANDS.includes(g.slot) || ['Gun', 'Hand Weapon'].includes(g.slot) || WEAPONS[cardIdOf(g.item)]?.free)
    .map((g) => ({ ...g, profile: weaponProfile(g.item) })).filter((g) => g.profile);
  const melee = held.filter((g) => g.profile.type === 'melee');
  const guns = held.filter((g) => g.profile.type === 'ranged')
    .sort((a, b) => (a.slot === 'Off Hand') - (b.slot === 'Off Hand'));

  const conditions = [].concat(...[hero.conditions, hero.injuries, hero.madness, hero.mutations].map((c) =>
    Array.isArray(c) ? c : c && typeof c === 'object' ? Object.values(c).flat() : []));
  const seen = new Set();
  const rules = getConditionRules({ conditions: conditions.filter((c) => {
    const key = c && (c.id || c.name);
    return c && !c.removed && !seen.has(key) && seen.add(key);
  }) });
  const ctx = {
    hero, stats, gear: gear.map((g) => g.item), meleeItems: melee.map((g) => g.item),
    keywords: words(activeKeywords(hero)), target: targetWords,
    targetDefense: Number(enemy.defense) || 0,
    mutations: mutationsOf(hero).length,
    scary: [...[].concat(enemy.abilities || []), ...(target?.eliteAbilityList || [])].some((a) => /\b(?:fear|terror)\s*\(/i.test(a?.text ?? a)),
  };
  const effects = [...collectEffects(hero, gear), ...help];
  const warnings = statWarnings(hero, stats);

  function build({ id, type, label, weapons, profileOverride, extra = {} }) {
    const option = { id, type, label, limit: null, free: false, parts: [], choices: [], targetDefense: 0, blocked: null, cost: {}, notes: [], warnings, ...extra };
    const defenseSources = new Set();
    weapons.forEach((w, index) => {
      const p = { ...(w?.profile || {}), ...(profileOverride || {}) };
      const both = weapons.length > 1;
      const off = both && index === 1;
      const kind = p.kind || null;
      const part = {
        weaponId: w?.item.id ?? null, name: w?.item.name ?? 'Unarmed', hand: w?.slot ?? null,
        dice: type === 'melee' ? p.combat ?? (Number(stats.Combat) || 0) : ['Spirit', 'Agility'].includes(p.shots) ? Number(stats[p.shots]) || 0 : p.shots,
        toHit: threshold(stats[type === 'melee' ? 'Melee To-Hit' : 'Ranged To-Hit']),
        hitDie: p.hitDie || 6, critOn: p.allCrit ? threshold(stats['Ranged To-Hit']) : p.critOn || 6, canCrit: !p.noCrit, range: type === 'ranged' ? p.range : null,
        damageDie: p.damageDie || 6, damage: p.damage || 0, damageDice: [],
        critDamage: Number(rules.critDamageDelta) || 0, critDamageDice: [], sixDamage: 0,
        ignoresDefense: !!p.ignoresDefense, ignoresArmor: !!p.ignoresArmor, ignoresTough: false, critOnOnes: false, ...(p.hitsEach ? { hitsEach: p.hitsEach } : {}),
        why: [type === 'melee'
          ? p.combat ? { label: `${w.item.name} Free Attack`, change: `Combat ${p.combat}` } : { label: 'Your Combat', change: `${Number(stats.Combat) || 0} dice` }
          : { label: w.item.name, change: ['Spirit', 'Agility'].includes(p.shots) ? `${Number(stats[p.shots]) || 0} shots (your ${p.shots})` : `${p.shots} shots` }],
      };
      if (part.damage) part.why.push({ label: part.name, change: `${signed(part.damage)} Damage` });
      if (p.hitPenalty) { part.toHit = Math.min(6, part.toHit + p.hitPenalty); part.why.push({ label: part.name, change: `needs ${p.hitPenalty} higher to hit` }); }
      if (type === 'ranged' && p.bothHands && !gear.some((g) => g !== w && g.slot !== w.slot && HANDS.includes(g.slot))) {
        part.dice += p.bothHands.shots || 0; part.damage += p.bothHands.damage || 0; part.ignoresArmor ||= !!p.bothHands.ignoresArmor;
        part.why.push({ label: `${part.name} in both hands`, change: `${signed(p.bothHands.shots)} shot, ${signed(p.bothHands.damage)} Damage` });
      }
      if (type === 'ranged' && rules.shotsDeltaRanged) {
        part.dice += rules.shotsDeltaRanged; part.why.push({ label: 'Injury', change: `${signed(rules.shotsDeltaRanged)} shot` });
      }
      if (both) {
        // Outlaw's Gun Belt: ignore the penalty for Dual Wielding.
        const belt = gear.some((g) => cardIdOf(g.item) === 'outlaws_gun_belt');
        if (belt) part.why.push({ label: "Outlaw's Gun Belt", change: 'no penalty for two guns' });
        else { part.canCrit = false; part.why.push({ label: 'Firing two guns', change: 'no Critical Hits' }); }
        if (off && !belt && !classCardsOf(hero).some((x) => x.name === 'Twin Guns')) { part.toHit = Math.min(6, part.toHit + 1); part.why.push({ label: 'Off-hand gun', change: 'needs 1 higher to hit' }); }
      }
      if (rules.noCrit.all || rules.noCrit[type]) { part.canCrit = false; part.why.push({ label: 'Injury or Mutation', change: 'no Critical Hits' }); }
      // Allies do not get Critical Hits, unless an Upgrade says so.
      if (hero.isAlly && !(type === 'melee' ? hero.allyCrits : hero.allyRangedCrits) && !w?.item.allyCrit) { part.canCrit = false; part.why.push({ label: 'Ally', change: 'no Critical Hits' }); }
      if (type === 'ranged' && kind !== 'bow' && kind !== 'crossbow' && kind !== 'scroll' && kind !== 'shuriken') {
        const artifact = w.item.isArtifact || w.item.artifact || words(w.item.tags).has('artifact');
        if (rules.noGuns) option.blocked = 'Your injuries or Mutations stop you using guns.';
        else if (rules.noGunsUnlessArtifact && !artifact) option.blocked = 'Your Mutation only lets you use Artifact guns.';
      }
      if (p.note) option.notes.push(`${part.name}: ${p.note}`);
      if (p.check) option.notes.push(`${part.name}: ${p.check}`);
      for (const [k, v] of Object.entries(p.cost || {})) option.cost[k] = (option.cost[k] || 0) + v;
      if (p.free) { option.limit = p.free; option.free = true; }
      if (p.unknown) option.blocked = 'Card stats not entered yet. Use Manual entry.';
      if (p.manual) option.blocked = p.manual;
      if (p.noCrit && !p.critWhen) part.why.push({ label: part.name, change: 'no Critical Hits' });

      const c = { ...ctx, weapon: w?.item };
      for (const e of effects) {
        if (!applies(e, type, kind)) continue;
        // A melee Free Attack uses its own Combat and no other weapon's bonuses.
        if (p.free && type === 'melee' && e.item !== w?.item && (e.dice || melee.some((m) => m.item === e.item))) continue;
        // Upgrades and "with this weapon" rules stay on their own weapon. Melee is
        // one roll with every Hand Weapon you hold, so any held one counts.
        if (e.self && (type === 'melee' ? !melee.some((m) => m.item === e.item) : e.item !== w?.item)) continue;
        if (e.vs && !e.vs.some((k) => targetWords.has(k.toLowerCase()))) continue;
        if (e.size && size < SIZES.indexOf(e.size === 'XL' ? 'extra large' : e.size.toLowerCase())) continue;
        if (e.dual && !both) continue;
        if (e.when && !e.when(c)) continue;
        const value = (v) => (typeof v === 'function' ? v(c) : v) || 0;
        const change = {
          dice: value(e.dice), damage: value(e.damage), critDamage: value(e.critDamage), sixDamage: value(e.sixDamage), range: value(e.range),
          damageDice: e.damageDice || null, critDamageDice: e.critDamageDice || null, diceRoll: e.diceRoll || null,
          damageDie: e.damageDie || null, hitDie: e.hitDie || null, allowCrit: !!e.allowCrit && !(rules.noCrit.all || rules.noCrit[type] || both), critOn: e.critOn || null, ignoreTough: !!e.ignoreTough, ignoresDefense: !!e.ignoresDefense, ignoresArmor: !!e.ignoresArmor, critOnOnes: !!e.critOnOnes, doubleDice: !!e.doubleDice,
        };
        const does = change.dice || change.damage || change.critDamage || change.sixDamage || (change.range && type === 'ranged')
          || change.damageDice || change.critDamageDice || change.diceRoll || change.damageDie || change.hitDie || change.allowCrit || change.critOn || change.ignoreTough || change.critOnOnes || change.doubleDice || change.ignoresArmor || change.ignoresDefense;
        if (e.note) option.notes.push(`${e.source}: ${e.note}`);
        if (e.targetDefense && !defenseSources.has(e.id)) { defenseSources.add(e.id); option.targetDefense += value(e.targetDefense); }
        if (!does) continue;
        if (!e.ask) { change1(part, change, e.source); continue; }
        // Weapon-specific switches are per gun; the rest are asked once for the attack.
        const shared = option.choices.find((x) => x.id === e.id);
        if (shared) { shared.parts.push(index); continue; }
        option.choices.push({ id: e.id, label: e.ask, source: e.source, max: e.max || 1, cost: e.cost || {}, limit: e.limit || null, perHit: !!e.perHit, parts: [index], change, ...(e.discards ? { discards: e.item.id } : {}) });
      }
      option.parts.push(part);
    });
    for (const part of option.parts) part.dice = Math.max(0, part.dice);
    option.notes = [...new Set(option.notes)];
    if (!option.blocked && option.parts.every((p) => p.dice < 1)) option.blocked = 'No attack dice.';
    return option;
  }

  const options = [];
  const free = melee.filter((m) => m.profile.free);
  const normal = melee.filter((m) => !m.profile.free);
  // One Melee Attack uses your whole Combat, whatever you are holding.
  options.push(build({ id: 'melee', type: 'melee', weapons: [normal[0] || null],
    label: normal.map((m) => m.item.name).join(' + ') || 'Unarmed' }));
  options[0].parts[0].name = options[0].label;
  if (normal.some(m => ['starter_hero_s_sword','greek_heros_sword'].includes(cardIdOf(m.item))))
    Object.assign(options[0].parts[0], {critDamageDie:8, critIgnoresArmor:true});
  for (const m of free) options.push(build({ id: `melee:${m.slot}`, type: 'melee', weapons: [m], label: m.item.name }));
  for (const g of guns) {
    const id = `ranged:${g.slot}`;
    if (g.profile.modes) g.profile.modes.forEach((mode) => options.push(build({ id: `${id}:${mode.shots}`, type: 'ranged', weapons: [g], profileOverride: mode, label: `${g.item.name} (${mode.shots} shot${mode.shots === 1 ? '' : 's'})` })));
    else options.push(build({ id, type: 'ranged', weapons: [g], label: g.item.name }));
  }
  // The Sorcerer's free Starting Upgrade is a Ranged Attack paid with Mana.
  if (/^sorcer(er|ess)$/i.test(String(hero.heroClass || ''))) {
    const wrath = (hero.upgradeTree || []).some((s) => s?.name === 'Elemental Wrath');
    options.push(build({ id: 'spell:elemental_blast', type: 'ranged', label: 'Elemental Blast', extra: { limit: 'turn' }, weapons: [{ slot: null, item: { id: 'elemental_blast', name: 'Elemental Blast', tags: ['Magik'] },
      profile: { type: 'ranged', kind: 'scroll', range: 8, shots: 1 + (wrath ? (Number(hero.level) || 1) >= 6 ? 2 : 1 : 0), cost: { mana: wrath ? 1 : 2 }, hitsEach: 'D3',
        note: 'counts as a Spell of your Magik Focus Element. Each Hit counts as D3 Hits.' } }] }));
  }
  const pair = guns.filter((g) => !g.item.twoHanded && !g.profile.modes && !g.profile.free && !['bow', 'crossbow'].includes(g.profile.kind));
  if (pair.length === 2) options.push(build({ id: 'ranged:both', type: 'ranged', weapons: pair,
    label: pair[0].item.name === pair[1].item.name ? `Both ${pair[0].item.name}s` : `${pair[0].item.name} + ${pair[1].item.name}` }));
  return options;
}

function change1(part, c, source, times = 1) {
  const say = (change) => part.why.push({ label: source, change });
  if (c.dice) { part.dice += c.dice * times; say(`${signed(c.dice * times)} ${part.range == null ? 'Combat' : Math.abs(c.dice * times)===1 ? 'shot' : 'shots'}`); }
  if (c.damage) { part.damage += c.damage * times; say(`${signed(c.damage * times)} Damage`); }
  if (c.critDamage) { part.critDamage += c.critDamage; say(`${signed(c.critDamage)} Damage on Critical Hits`); }
  if (c.sixDamage) { part.sixDamage += c.sixDamage; say(`${signed(c.sixDamage)} Damage on 6s to hit`); }
  if (c.range && part.range != null) { part.range += c.range; say(`${signed(c.range)} Range`); }
  if (c.damageDice) { part.damageDice.push(...Array(times).fill(c.damageDice)); say(`+${c.damageDice} Damage`); }
  if (c.critDamageDice) { part.critDamageDice.push(c.critDamageDice); say(`+${c.critDamageDice} Damage on Critical Hits`); }
  if (c.damageDie) { part.damageDie = c.damageDie; say(c.damageDie === 'Peril' ? 'Peril Die for Damage' : `D${c.damageDie} for Damage`); }
  if (c.hitDie) { part.hitDie = c.hitDie; say(`D${c.hitDie} To Hit`); }
  if (c.allowCrit) { part.canCrit = true; say('can get Critical Hits'); }
  if (c.critOn && c.critOn < part.critOn) { part.critOn = c.critOn; say(`Critical Hits on ${c.critOn}+`); }
  if (c.ignoreTough) { part.ignoresTough = true; say('ignores Tough and Endurance'); }
  if (c.ignoresArmor && !part.ignoresArmor) { part.ignoresArmor = true; say('ignores Armor'); }
  if (c.ignoresDefense && !part.ignoresDefense) { part.ignoresDefense = true; say('ignores Defense'); }
  if (c.critOnOnes) { part.critOnOnes = true; say('1s are Critical Hits'); }
}

// picks: { [choiceId]: times }. Returns a new option ready to roll.
// rollShots: [{ die, source, part }] must be rolled and added to that part's dice first.
export function applyChoices(option, picks = {}) {
  const next = { ...option, parts: option.parts.map((p) => ({ ...p, damageDice: [...p.damageDice], critDamageDice: [...p.critDamageDice], why: [...p.why] })),
    cost: { ...option.cost }, oneHit: [], rollShots: [] };
  const doubles = [];
  for (const choice of option.choices) {
    const times = Math.max(0, Math.min(choice.max, Math.floor(Number(picks[choice.id]) || 0)));
    if (!times) continue;
    for (const [k, v] of Object.entries(choice.cost)) next.cost[k] = typeof v === 'number' ? (next.cost[k] || 0) + v * times : v;
    if (choice.perHit) {
      next.oneHit.push({ source: choice.source, damage: choice.change.damage * times,
        damageDice: choice.change.damageDice ? Array(times).fill(choice.change.damageDice) : [], ignoresTough: choice.change.ignoreTough, ignoresDefense: choice.change.ignoresDefense, ignoresArmor: choice.change.ignoresArmor, parts: choice.parts });
      continue;
    }
    for (const i of choice.parts) {
      change1(next.parts[i], choice.change, choice.source, times);
      if (choice.change.diceRoll) next.rollShots.push({ die: choice.change.diceRoll, source: choice.source, part: i });
      if (choice.change.doubleDice) doubles.push([i, choice.source]);
    }
  }
  // Doubling comes after every added shot, on one gun.
  if (doubles.length) { const [i, source] = doubles[0]; const p = next.parts[i]; p.dice *= 2; p.why.push({ label: source, change: 'shots doubled' }); }
  return next;
}
