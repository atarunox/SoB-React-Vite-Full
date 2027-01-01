// Turn an enemy's To Hit dice into separate Hits, each with what the card adds.
// Used by resolveFullEnemyAttack. Damage, saves and saving are done there.
import { rollPeril } from './diceHelpers.js';
import { MARKER_TYPES } from './statusMarkers.js';

const SPEC = /^(\d*)\s*(Peril|D(\d+))(?:\s*Di(?:e|ce))?(?:\s*([+-]\s*\d+))?$/i;
/** 'D8', '2D6', 'Peril', '2 Peril', 'Peril+3'. A plain number is not dice. */
export const isDice = (v) => typeof v === 'string' && SPEC.test(v.trim());

/** Roll a number or dice text. Returns { total, rolls }. */
export async function rollSpec(ui, spec, label) {
  if (!isDice(spec)) return { total: Math.max(0, Math.floor(Number(spec) || 0)), rolls: [] };
  const [, count, die, sides, plus] = spec.trim().match(SPEC);
  const rolls = [];
  for (let i = 0; i < (Number(count) || 1); i++) {
    rolls.push(/peril/i.test(die) ? await (ui.peril ?? rollPeril)(label) : [await ui.roll(1, Number(sides), label)].flat()[0]);
  }
  return { total: Math.max(0, rolls.reduce((a, b) => a + b, 0) + (Number(plus?.replace(/\s/g, '')) || 0)), rolls };
}

const forType = (type) => (e) => e.attack === 'any' || e.attack === type;
const title = (text) => text.replace(/^\*/, '').split(/\s+[–—-]+\s|: /)[0];

/**
 * landed: To Hit results that hit, best kept in rolled order.
 * Returns { hits, log, horror, corruption }. Each hit: { roll, multiplier, bonus,
 *   dice[], damageDie, ignoresDefense, ignoresArmor, defensePenalty, extraWounds[],
 *   markers[] } where a marker is { type, count, needsWound, evenIfBlocked, test, once }.
 * horror: [{ hits, asDamage }] and corruption: [n] are Hits of their own, so they
 * happen when the attack hits, before Defense, and are saved with Willpower.
 */
export async function enemyHits({ ui, landed, type, mechanics, doubleOn }) {
  const rules = mechanics.rolls.filter(forType(type));
  const always = mechanics.ignores.filter(forType(type));
  const onHit = mechanics.onHit.filter(forType(type));
  const log = [], hits = [], horror = [], corruption = [], reminders = new Set();
  const ignored = new Set(always.flatMap((a) => a.ignores));
  for (const a of always) log.push(`${title(a.text)}: Hits ignore ${a.ignores.join(' and ')}.`);

  for (const roll of landed) {
    const active = rules.filter((r) => roll >= r.on);
    const ignores = new Set([...ignored, ...active.flatMap((r) => r.ignores ?? [])]);
    const hit = {
      roll,
      multiplier: active.some((r) => r.double) || roll >= doubleOn ? 2 : 1,
      bonus: active.reduce((n, r) => n + (Number(r.damage) || 0), 0),
      dice: active.map((r) => r.damageDice).filter(Boolean),
      damageDie: active.find((r) => r.damageDie)?.damageDie,
      ignoresDefense: ignores.has('defense'), ignoresArmor: ignores.has('armor'),
      defensePenalty: active.reduce((n, r) => n - (r.heroDefense ?? 0), 0),
      extraWounds: active.map((r) => r.extraWounds).filter(Boolean),
      markers: [],
    };
    for (const r of active) {
      log.push(`${title(r.text)}: triggered by a ${roll}.`);
      if (r.marker) hit.markers.push({ ...r.marker, needsWound: r.needsWound, evenIfBlocked: r.evenIfBlocked });
      if (r.corruptionHits) corruption.push((await rollSpec(ui, r.corruptionHits, 'Corruption Hits')).total || r.corruptionHits);
      if (r.horrorHits) horror.push({ hits: (await rollSpec(ui, r.horrorHits, 'Horror Hits')).total });
      if (r.heal) reminders.add(`Heal ${r.heal} Wounds from the attacker (${title(r.text)}).`);
      if (r.alsoRead) reminders.add(r.text);
    }
    for (const e of onHit) {
      if (e.marker) hit.markers.push({ ...e.marker, needsWound: e.needsWound, test: e.test, once: e.oncePerTurn && e.text });
      if (e.corruptionHits) hit.corruptionOnWound = e.corruptionHits;
      if (e.horrorHits && e.needsWound) hit.horrorOnWound = e.horrorHits;
      else if (e.horrorHits) horror.push({ hits: (await rollSpec(ui, e.horrorHits, 'Horror Hits')).total });
      if (e.alsoRead) reminders.add(e.text);
    }
    // Several "counts as N Hits" abilities: an Elite one raises the printed one.
    let copies = 1;
    for (const r of active) if (r.hits) copies = Math.max(copies, (await rollSpec(ui, r.hits, 'Hits')).total);
    if (active.some((r) => r.asHorror)) { horror.push({ hits: copies, asDamage: true }); continue; }
    hits.push(hit);
    for (let i = 1; i < copies; i++) hits.push({ ...hit, markers: [], extraWounds: [], horrorOnWound: undefined });
    if (copies > 1) log.push(`Counts as ${copies} Hits.`);
  }
  if (hits.length && doubleOn && hits.some((h) => h.roll >= doubleOn)) log.push('Death Blow doubles damage on qualifying hits.');
  for (const r of reminders) log.push('Also: ' + r);
  return { hits, log, horror, corruption };
}

/** Markers from hits already saved against ({ blocked, wounds }). Returns { markers, log } or null. */
export async function hitMarkers({ ui, hits, hero, getStat }) {
  const markers = { ...hero.markers };
  const log = [], given = new Set();
  for (const hit of hits) for (const m of hit.markers) {
    if (hit.blocked && !m.evenIfBlocked) continue;
    if (m.needsWound && !hit.wounds) continue;
    if (m.once && given.has(m.once)) continue;
    const name = MARKER_TYPES[m.type]?.name ?? m.type;
    if (m.test) {
      const dice = Math.max(1, Number(getStat?.(hero, m.test.stat)) || 1);
      const rolls = [await ui.roll(dice, 6, `${m.test.stat} ${m.test.target}+ to avoid ${name}`)].flat();
      log.push(`${m.test.stat} ${m.test.target}+: [${rolls.join(', ')}]`);
      if (rolls.some((r) => r >= m.test.target)) continue;
    }
    const { total } = await rollSpec(ui, m.count, name + ' markers');
    markers[m.type] = (Number(markers[m.type]) || 0) + total;
    if (m.once) given.add(m.once);
    log.push(`Gained ${total} ${name} marker${total === 1 ? '' : 's'}.`);
  }
  return log.length ? { markers, log } : null;
}

export function specialDamage(abilities=[]) {
  const has = pattern => abilities.some(a=>pattern.test(a?.text ?? a));
  if (has(/Vicious Weapons.*Damage value equal to the To Hit roll/i)) return 'To Hit roll';
  if (has(/Tentacle Mouths.*Kraken Attack marker/i)) return 'Kraken marker';
  return '';
}

/** "The base Damage of each Shadow Lurker Combat Hit is multiplied by the target's Hero Level." */
export function feastDamage(damage,abilities=[],level=1) {
  const has = pattern => abilities.some(a=>pattern.test(a?.text ?? a));
  if (isDice(damage) || !Number.isFinite(Number(damage)) || !has(/^Feast of Shadows\b/i)) return damage;
  return Math.max(Number(damage),has(/now have a base Damage of 3/i)?3:0)*Math.max(1,Number(level)||1);
}

/** "To Hit rolls of 6+ do +X Damage, where X is ... Corruption and Mutations the target currently has." */
export function darkDamage(hits,abilities=[],hero={}) {
  if (!abilities.some(a=>/^Feeds on Darkness\b/i.test(a?.text ?? a))) return 0;
  const more=(Number(hero.currentCorruption)||0)+(hero.mutations?.length||0);
  for (const h of hits) if (h.roll>=6) h.bonus=(h.bonus||0)+more;
  return more;
}

export async function applyHitDamage(hits, rule, ui, log) {
  for (const [index,hit] of hits.entries()) {
    if (rule==='To Hit roll') {
      hit.damageDie=hit.roll;
      hit.ignoresArmor=true;
    } else if (rule==='Kraken marker') {
      const marker=await ui.krakenMarker?.(index+1,hits.length);
      if (!marker) throw new DOMException('Cancelled','AbortError');
      if (marker==='Bite') hit.damageDie='Peril';
      else if (marker==='Smash') {hit.damageDie='D6';hit.ignoresDefense=true;}
      else if (marker==='Spit Acid') {
        hit.damageDie='D8';hit.ignoresArmor=true;
        log.push('Spit Acid: check each equipped Armor item at the table and discard on a 1.');
      } else if (marker==='Entangle' || marker==='Already entangled') {
        hit.ignoresDefense=true;
        if (marker==='Entangle') {
          hit.damageDie=0;hit.bonus=0;hit.dice=[];
          log.push('Track Entangle on the board until the Hero moves away. Apply −1 to Defense rolls.');
        } else hit.damageDie='2D6';
      } else throw Error('Unknown Kraken marker');
      log.push('Hit '+(index+1)+' · '+marker);
    }
  }
  if (hits.length && rule==='To Hit roll') log.push('Vicious Weapons: Damage equals each To Hit roll, ignoring Armor.');
}

export function combatPool(base,abilities,partySize,level,spirit) {
  if (base!=='*') return base;
  for(const a of abilities || []) {
    const text=a?.text ?? a;
    const feast=/Ghostly Feast.*Spirit skill \+(\d+)/i.exec(text);
    if (feast && Number.isFinite(Number(spirit))) return Number(spirit)+Number(feast[1]);
    const flail=/Flailing Tentacles.*Rolls a (\d+) Combat Attack/i.exec(text);
    if (flail) return Number(flail[1]);
    if (/Vengeful Rage.*total number of Heroes/i.test(text)) return partySize;
    if (/Ferocious Attack.*Target's Hero Level/i.test(text)) return Number(level)||1;
  }
  return base;
}

export const blindMaster = abilities => abilities?.some(a=>/Blind Master.*To Hit dice in secret/i.test(a?.text ?? a));

export async function removeNamedDice(rolls,ui,abilities=[]) {
  const limit=abilities.some(a=>/Killer Instinct.*not choose more than 3 numbers/i.test(a?.text ?? a))?3:Infinity;
  let left=rolls;
  for(let i=0;left.length && i<limit;i++){
    const face=await ui.nameFace?.(left.length);
    if (!face) throw new DOMException('Cancelled','AbortError');
    const next=left.filter(die=>die!==face);
    if (next.length===left.length)break;
    left=next;
  }
  return left;
}
