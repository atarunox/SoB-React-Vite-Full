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
