import {withVitals} from './heroVitals.js';
// Carries out a plan from cardPlan.js on copies of the heroes. Nothing is saved
// here: the caller saves every change together, so a cancelled roll changes nothing.
import { applyAction } from './cardEffects.js';
import { rollSpec } from './enemyAttack.js';
import { calculateCurrentStats } from './calculateStats.js';
import { MUTATION_OWED, isDead, owePatch, skillTest, willpowerOf } from './heroConditions.js';
import { activeConditions } from './conditionList.js';
import { darkStoneCarried } from './items.js';
import { MARKER_TYPES } from './statusMarkers.js';

const idOf = (h) => h.id || h.localId;
const num = (v) => Number(v) || 0;
const within = ([lo, hi], n) => n >= lo && n <= hi;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const SAID = {
  grit: (n) => `recovered ${n > 19 ? 'all' : n} Grit`, loseGrit: (n) => `lost ${n > 19 ? 'all' : n} Grit`, removeCorruption: (n) => `removed ${plural(n, 'Corruption Point')}`,
  corruptionPoint: (n) => `took ${plural(n, 'Corruption Point')}`, darkStone: (n) => `gained ${n} Dark Stone`, loseDarkStone: (n) => `lost ${n} Dark Stone`,
  hits: (n) => `took ${plural(n, 'Hit')}`, horror: (n) => `took ${plural(n, 'Horror Hit')}`, corruption: (n) => `took ${plural(n, 'Corruption Hit')}`,
  wounds: (n) => `took ${plural(n, 'Wound')}, no Defense`, sanity: (n) => `took ${n} Sanity Damage, no Willpower`,
};
const SHOWN = [['currentHealth', 'Health', 'maxHealth'], ['currentSanity', 'Sanity', 'maxSanity'], ['maxHealth', 'Max Health'], ['maxSanity', 'Max Sanity'], ['currentCorruption', 'Corruption'], ['currentGrit', 'Grit'], ['xp', 'XP'], ['gold', 'Gold'], ['darkStone', 'Dark Stone'], ['unwantedAttention', 'Unwanted Attention']];

const skillOf = (hero, stat) => Math.max(0, num(calculateCurrentStats(hero).stats[stat]));
const mutationsOf = (hero) => activeConditions(hero).filter((c) => c.type === 'Mutation' && !/Roll Needed/.test(c.name)).length;
/** What one Hero rolls for a test: { count, need, label, wins(dice) }. `less` is the "1 less die" of an optional mode. */
export function testPool(hero, test, less = 0) {
  if (test.save) {
    const need = num(String(willpowerOf(hero)).match(/\d+/)?.[0]) || 5;
    return { need, label: `Willpower ${need}+`, count: test.per ? Math.ceil(num(hero.gold) / test.per) : 1, wins: (dice) => dice.filter((x) => x >= need).length, result: (x) => x };
  }
  const mod = skillTest(hero), skill = (s) => skillOf(hero, s);
  const pool = (t) => { const n = mod.dice(t.best ? Math.max(...t.stats.map(skill)) : t.stats.reduce((a, s) => a + skill(s), 0)) + (t.plus === 'mutations' ? mutationsOf(hero) : num(t.plus)); return less ? Math.max(1, n - less) : n; };
  const chance = (t) => 1 - ((t.target - 1) / 6) ** pool(t);
  const use = test.or && chance(test.or) > chance(test) ? test.or : test;
  return { need: use.target, count: pool(use), result: (x) => mod.result(x), wins: (dice) => dice.filter((x) => mod.result(x) >= use.target).length,
    label: `${use.best ? use.stats.reduce((a, b) => (skill(b) > skill(a) ? b : a)) : use.stats.join(' & ')} ${use.target}+` };
}

/** Picks the Hero for "Random Hero". */
export const pickRandom = (list, random = Math.random) => list[Math.floor(random() * list.length)];

/**
 * picks: { [askId]: heroId | heroId[] | 'each' | 'one' | 'random' } answers to plan.asks.
 *   A Random Hero is rolled unless picks names one.
 * ui.rollTest, when given, rolls the skill tests (dice thrown at the table).
 * given: { heroId: [dice] } rolls already made for the card's first test.
 * ui.choose(title, labels) picks one side of "do this or that".
 * Returns { patches, draws, lines, notes, triggers, tests, xp, darkness, depth, dread, attack }.
 */
export async function runPlan({ plan, heroes, ui, picks = {}, given = {}, givenDie = null, board = {}, random = Math.random }) {
  heroes = heroes.map(withVitals);
  const live = new Map(heroes.map((h) => [idOf(h), { ...h }]));
  const start = new Map(heroes.map((h) => [idOf(h), h]));
  const all = [...live.keys()];
  const draws = [], lines = [], notes = [], tests = {}, xp = {}, dice = {}, last = {};
  const out = { darkness: 0, depth: 0, dread: 0, attack: false };
  const name = (id) => live.get(id)?.name || 'Hero';
  const used = new Map(); // Who a repeated random test last went to.
  const rollTest = ui.rollTest || ui.roll;
  let current = null; // The Hero making a choice, or repeating a test.
  let firstTest = null, sharedDie = givenDie;

  const change = (id, patch) => live.set(id, { ...live.get(id), ...patch });
  const skill = (id, stat) => skillOf(live.get(id), stat);
  const result = (step, id) => tests[step.from]?.rolls[id];
  const testers = (step) => (tests[step.from] ? Object.keys(tests[step.from].rolls) : []);
  const dieOf = (step, id) => dice[step.from]?.[id] ?? sharedDie;

  /** Does the condition hold for this Hero? */
  function heroMatches(when, step, id) {
    if (!when) return true;
    if (when.grit !== undefined) return (num(start.get(id).currentGrit) > 0) === when.grit;
    if (when.die && !within(when.die, dieOf(step, id) ?? 0)) return false;
    if (when.posse) return posseMatches(when, step);
    if (!when.hero && !when.successes) return true;
    const r = result(step, id);
    if (!r) return false;
    if (when.hero === 'pass' && !r.successes) return false;
    if (when.hero === 'fail' && r.successes) return false;
    if (when.stat && (skill(id, when.stat) < (when.min ?? 0) || skill(id, when.stat) > (when.max ?? 99))) return false;
    if (when.rolled && !r.dice.some((d) => within(when.rolled, d))) return false;
    if (when.none && r.dice.some((d) => within(when.none, d))) return false;
    if (when.successes && !within(when.successes, r.successes)) return false;
    if (when.wounded && !last[id]?.wounds) return false;
    return true;
  }
  /** Does it hold for the Posse as a whole? */
  function posseMatches(when, step) {
    if (!when) return true;
    if (when.die && ![...(dice[step.from] ? Object.values(dice[step.from]) : [sharedDie])].some((d) => within(when.die, d ?? 0))) return false;
    const rolls = Object.values(tests[step.from]?.rolls || {});
    const failed = rolls.filter((r) => !r.successes).length;
    if (when.posse) switch (when.posse) {
      case 'anyPass': return rolls.some((r) => r.successes);
      case 'anyFail': return failed > 0;
      case 'noFail': return rolls.length > 0 && !failed;
      case 'allFail': return rolls.length > 0 && failed === rolls.length;
      case 'mostFail': return failed > rolls.length / 2;
      case 'halfFail': return failed > 0 && failed >= rolls.length / 2;
      case 'mostPass': return rolls.length > 0 && failed < rolls.length / 2;
      case 'sum': { const n = rolls.reduce((a, r) => a + r.successes, 0); return when.under ? n < when.under : n >= when.at; }
      case 'notTotal': return rolls.reduce((n, r) => n + r.successes, 0) < all.length;
      case 'total': return rolls.reduce((n, r) => n + r.successes, 0) >= all.length;
      default: return rolls.some((r) => !when.rolled || r.dice.some((d) => within(when.rolled, d)));
    }
    return !(when.hero || when.successes) || testers(step).some((id) => heroMatches(when, step, id));
  }

  /** The Heroes a step is about. */
  function who(step) {
    const chosen = (id) => [picks[id] ?? []].flat().filter((x) => live.has(x));
    switch (step.who) {
      case 'each': return picks.some ? chosen('some') : all;
      case 'others': return all.filter((id) => !testers(step).includes(id));
      case 'chosen': return current ? [current] : [];
      case 'random': {
        const id = step.id || 'random';
        const named = used.has(id) ? [] : chosen(id); // Only the first try: after that it is "another Random Hero".
        const others = [...live.values()].filter((h) => idOf(h) !== used.get(id));
        const hero = named[0] || idOf(pickRandom(others.length ? others : [...live.values()], random));
        if (step.id) used.set(id, hero);
        return [hero];
      }
      case 'one': return chosen(step.id || 'hero').length ? chosen(step.id || 'hero') : chosen('hero');
      case 'some': return chosen('some').length ? chosen('some') : chosen(step.id);
      default: return testers(step);
    }
  }

  async function runTest(step) {
    if (!posseMatches(step.when, step) && step.who !== 'same') return;
    let target = step.who;
    if (target === 'ask') target = ['each', 'random'].includes(picks[step.id]) ? picks[step.id] : 'one';
    let group = who({ ...step, who: target });
    if (step.who === 'same') group = group.filter((id) => heroMatches(step.when, step, id));
    const early = !firstTest && Object.keys(given).length > 0;
    if (early && target !== 'each') group = Object.keys(given).filter((id) => live.has(id));
    const rolls = {};
    for (const id of group) {
      const hero = live.get(id), { test } = step, ask = testPool(hero, test, board.lessDice);
      if (test.save) {
        const { need, count } = ask;
        if (!count) { rolls[id] = { dice: [], successes: 0 }; lines.push(`${name(id)}: carries no Gold, so no saves.`); continue; }
        const d = early && given[id] ? given[id] : [await rollTest(count, 6, `${name(id)}: Willpower ${need}+`)].flat();
        rolls[id] = { dice: d, successes: d.filter((x) => x >= need).length };
        lines.push(`${name(id)}: Willpower ${need}+ [${d.join(', ')}] · ${rolls[id].successes ? 'Passed' : 'Failed'}`);
        continue;
      }
      const { label } = ask;
      const raw = early && given[id] ? given[id] : [await rollTest(ask.count, 6, `${name(id)}: ${label}`)].flat();
      const shown = raw.map((x) => ask.result(x));
      rolls[id] = { raw, dice: shown, successes: shown.filter((x) => x >= ask.need).length, target: ask.need };
      lines.push(`${name(id)}: ${label} [${raw.join(', ')}] · ${rolls[id].successes ? plural(rolls[id].successes, 'success').replace(/sss$/, 'sses') : 'Failed'}`);
    }
    if (step.test.foes) for (const id of Object.keys(rolls)) { // How many attack this Hero. Each success defeats one.
      const foes = (await amount({ amount: step.test.foes }, id)).total, beaten = Math.min(foes, rolls[id].successes);
      Object.assign(rolls[id], { beaten, unbeaten: foes - beaten });
      lines.push(`${name(id)}: attacked by ${foes}, defeated ${beaten}.`);
    }
    tests[step.id] = { rolls };
    firstTest ||= step.id;
  }

  /** How many times an effect happens to this Hero. */
  function times(step, id) {
    const t = step.times, hero = live.get(id);
    if (!t) return 1;
    // "For every 5+ rolled, each Hero..." counts the dice of whoever rolled.
    const r = ['each', 'others', 'random'].includes(step.who) ? { dice: testers(step).flatMap((x) => result(step, x).dice), successes: testers(step).reduce((n, x) => n + result(step, x).successes, 0) } : result(step, id);
    if (t.dice === 'success') return r?.successes || 0;
    if (t.dice) return r ? r.dice.filter((d) => within(t.dice, d)).length : 0;
    if (t.fails) return Math.floor(Object.values(tests[step.from]?.rolls || {}).filter((x) => !x.successes).length / t.fails);
    switch (t.of) {
      case 'corruption': return num(hero.currentCorruption);
      case 'mutations': return mutationsOf(hero);
      case 'darkStone': return Math.floor(darkStoneCarried(hero) / (t.per || 1));
      case 'grit': return num(hero.currentGrit);
      case 'gold': return Math.ceil(num(hero.gold) / t.per);
      case 'wounds': return Math.max(0, num(hero.maxHealth ?? 10) - num(hero.currentHealth ?? hero.maxHealth ?? 10));
      case 'sanityDamage': return Math.max(0, num(hero.maxSanity ?? 10) - num(hero.currentSanity ?? hero.maxSanity ?? 10));
      case 'beaten': case 'unbeaten': return r?.[t.of] || 0;
      case 'healed': return last[id]?.healed || 0;
      case 'unsaved': return last[id]?.unsaved || 0;
      case 'sanityLost': return Math.floor((last[id]?.sanity || 0) / (t.per || 1));
      case 'dread': return num(board.dread) + out.dread;
      case 'passed': return num(board.passed);
      case 'archive': return Math.max(0, num(board.archive) + (out.archive || 0));
      default: return 1;
    }
  }

  async function amount(e, id) {
    const hero = live.get(id);
    if (e.stat) return { total: skill(id, e.stat) * (e.x || 1), text: '' };
    if (e.of) return { total: e.of === 'level' ? Math.max(1, num(hero.level)) : e.of === 'darkness' ? num(board.darkness) : num(hero.currentSanity ?? hero.maxSanity), text: '' };
    const r = await rollSpec(ui, /^\d+$/.test(e.amount) ? Number(e.amount) : e.amount, `${name(id)}: ${e.amount}`);
    let total = r.total * (e.x || 1);
    if (e.minus) total = Math.max(0, total - skill(id, e.minus));
    return { total, text: r.rolls.length ? ` (rolled ${r.rolls.join(', ')})` : '' };
  }

  async function doBoard(step) {
    const { do: e } = step;
    if (e.kind === 'attack') {
      if (!posseMatches(step.when, step)) return;
      const sets = step.times ? testers(step).reduce((n, id) => n + times(step, id), 0) : 1;
      if (!sets) return;
      if (!e.enemies) { out.attack = true; lines.push(`${e.ambush ? 'Ambush Attack' : 'Attack'}! Draw a Threat card.`); return; }
      for (let i = 0; i < sets; i++) {
        let text = e.enemies;
        for (const m of [...text.matchAll(/\b((?:\d+ )?Peril Di(?:e|ce)|\d*D\d+)(\+\d+)?/gi)]) {
          const r = await rollSpec(ui, m[1].replace(/ ?Peril Di(?:e|ce)/i, 'Peril') + (m[2] || ''), 'Enemies');
          text = text.replace(m[0], String(r.total));
        }
        notes.push(sets > 1 ? `${text} (${i + 1} of ${sets})` : text);
      }
      return;
    }
    // Once for each Hero it happened to, or once for the Posse.
    let count = 0;
    if (step.times?.fails) count = posseMatches(step.when, step) ? times(step, all[0]) : 0;
    else if (step.who === 'same' && step.from && (step.when?.hero || step.times)) {
      for (const id of testers(step)) if (heroMatches(step.when, step, id)) count += times(step, id);
    } else if (step.who === 'some' && !step.from) count = e.kind === 'growingDread' ? who(step).length : 1;
    else count = posseMatches(step.when, step) ? 1 : 0;
    let total = 0;
    for (let i = 0; i < count; i++) total += (await rollSpec(ui, /^\d+$/.test(e.amount) ? Number(e.amount) : e.amount, e.kind)).total;
    if (!total) return;
    if (e.kind === 'darknessCard') { notes.push(`Draw ${plural(total, 'Darkness card')}.`); return; }
    if (e.kind === 'growingDread') { out.dread += total; lines.push(`${plural(total, 'Growing Dread card')} added to the stack.`); }
    else if (e.kind === 'swap') { out.swap = true; lines.push('The Hero Party and Darkness markers swap places.'); }
    else if (e.kind === 'archive') {
      out.archive = (out.archive || 0) + (e.back ? -total : total);
      lines.push(`${plural(total, 'Archive marker')} ${e.back ? 'taken off' : 'added to'} the Depth Track.`);
    } else {
      out[e.kind] += e.back ? -total : total;
      lines.push(`${e.kind === 'darkness' ? 'Darkness' : 'Hero Posse'} moves ${plural(total, 'space')} ${e.back ? 'back' : 'forward'}.`);
    }
  }

  async function doHero(step, id) {
    const e = step.do, hero = live.get(id);
    if (step.times?.chance) {
      const [d] = [await ui.roll(1, 6, `${name(id)}: ${step.times.chance[0]}${step.times.chance[1] > step.times.chance[0] ? '+' : ''}`)].flat();
      if (!within(step.times.chance, d)) { lines.push(`${name(id)}: rolled ${d}, nothing.`); return; }
    }
    let n = step.times?.chance ? 1 : times(step, id);
    if (/^corrupt(ion)?Rolls$/.test(step.times?.of)) {
      const pool = num(hero.currentCorruption) + (step.times.of === 'corruptRolls' ? times({ times: { of: 'mutations' } }, id) : 0);
      const d = pool ? [await ui.roll(pool, 6, `${name(id)}: D6 for each Corruption Point and Mutation`)].flat() : [];
      if (d.length) lines.push(`${name(id)}: rolled [${d.join(', ')}]`);
      n = d.filter((x) => x <= 2).length;
    }
    if (!n) return;
    if (e.kind === 'draw') {
      let total = 0;
      for (let i = 0; i < n; i++) total += (await amount(e, id)).total;
      if (!e.gain) draws.push({ id, name: name(id), deck: e.deck, count: total });
      else notes.push(`${name(id)}: gain ${plural(total, e.deck)}.`);
      return;
    }
    if (e.kind === 'chart') {
      change(id, owePatch(hero, e.chart, 'Card') || {});
      lines.push(`${name(id)}: must roll on the ${e.chart} Chart.`);
      return;
    }
    // Dice are rolled again each time ("for every 1 rolled, take D3 Wounds").
    let total = 0, text = '';
    for (let i = 0; i < n; i++) { const a = await amount(e, id); total += a.total; text += a.text; }
    if (step.max) total = Math.min(step.max, total);
    if (e.kind === 'healMix' || e.kind === 'heal' || e.kind === 'healSanity') {
      const hurt = { Health: num(hero.maxHealth ?? 10) - num(hero.currentHealth ?? hero.maxHealth ?? 10), Sanity: num(hero.maxSanity ?? 10) - num(hero.currentSanity ?? hero.maxSanity ?? 10) };
      const got = { Health: 0, Sanity: 0 };
      for (let left = total; left > 0; left--) { // Any mix: always the pool that is hurt more.
        const pool = e.kind === 'heal' ? 'Health' : e.kind === 'healSanity' ? 'Sanity' : hurt.Health - got.Health >= hurt.Sanity - got.Sanity ? 'Health' : 'Sanity';
        if (hurt[pool] - got[pool] <= 0) break;
        got[pool]++;
      }
      last[id] = { ...last[id], healed: got.Health };
      change(id, { ...(got.Health ? { currentHealth: num(hero.currentHealth ?? hero.maxHealth) + got.Health } : {}), ...(got.Sanity ? { currentSanity: num(hero.currentSanity ?? hero.maxSanity) + got.Sanity } : {}) });
      const parts = [got.Health && `${got.Health} Health`, got.Sanity && `${got.Sanity} Sanity`].filter(Boolean);
      lines.push(`${name(id)}: ${parts.length ? 'healed ' + parts.join(' and ') : 'nothing to heal'}${text}.`);
      return;
    }
    if (e.kind === 'upSanity' || e.kind === 'upHealth') {
      const pool = e.kind.slice(2);
      change(id, { ['max' + pool]: num(hero['max' + pool] ?? 10) + total, ['current' + pool]: num(hero['current' + pool] ?? hero['max' + pool] ?? 10) + total });
      lines.push(`${name(id)}: +${total} Max ${pool}${text}.`);
      return;
    }
    if (e.kind === 'permSanity' || e.kind === 'permHealth') {
      const pool = e.kind === 'permSanity' ? 'Sanity' : 'Health';
      const max = Math.max(1, num(hero['max' + pool] ?? 10) - total);
      change(id, { ['max' + pool]: max, ['current' + pool]: Math.min(max, num(hero['current' + pool] ?? max)) });
      lines.push(`${name(id)}: -${total} Max ${pool} permanently${text}.`);
      return;
    }
    if (e.kind === 'marker') {
      if (total) change(id, { markers: { ...(hero.markers || {}), [e.marker]: Math.min(MARKER_TYPES[e.marker].most ?? Infinity, num(hero.markers?.[e.marker]) + total) } });
      lines.push(`${name(id)}: ${plural(total, MARKER_TYPES[e.marker].name + ' marker')}${text}.`);
      return;
    }
    if (e.kind === 'xp') {
      xp[id] = (xp[id] || 0) + total;
      change(id, { xp: num(hero.xp) + total });
      lines.push(`${name(id)}: +${total} XP${text}`);
      return;
    }
    if (e.kind === 'gold' || e.kind === 'loseGold') {
      const next = Math.max(0, num(hero.gold) + (e.kind === 'gold' ? total : -total));
      change(id, { gold: next });
      lines.push(`${name(id)}: ${e.kind === 'gold' ? 'gained' : 'lost'} $${Math.abs(next - num(hero.gold))}${text}`);
      return;
    }
    if (!total) { lines.push(`${name(id)}: none${text}.`); return; }
    const each = e.eachOf === 'level' ? Math.max(1, num(hero.level)) : /D/i.test(e.each || '') ? e.each : Number(e.each) || 1;
    const { patch, log } = await applyAction({ hero, ui, action: { kind: e.kind, amount: String(total), each, armor: true, noArmor: e.noArmor } });
    if (SAID[e.kind]) log[0] = `${name(id)}: ${SAID[e.kind](total)}`;
    if (text) log[0] += text;
    change(id, patch);
    const now = live.get(id);
    const saved = [...log.join('\n').matchAll(/→ (\d+) block\(s\)/g)].at(-1);
    last[id] = { ...last[id], wounds: Math.max(0, num(hero.currentHealth) - num(now.currentHealth)), sanity: Math.max(0, num(hero.currentSanity) - num(now.currentSanity)), unsaved: Math.max(0, total - num(saved?.[1])) };
    lines.push(...log);
    if (e.kind !== 'grit' && now.currentHealth === 0 && num(hero.currentHealth) > 0) lines.push(`${name(id)} is Knocked Out!`);
    if (now.currentSanity === 0 && num(hero.currentSanity) > 0) lines.push(`${name(id)} is Knocked Out by Sanity Damage!`);
  }

  async function run(steps) {
    for (const step of steps) {
      if (step.either) {
        const ids = step.who === 'same' ? who(step).filter((id) => heroMatches(step.when, step, id)) : step.who !== 'posse' && posseMatches(step.when, step) ? who(step) : [];
        if (step.who === 'posse' && posseMatches(step.when, step)) ids.push(null);
        for (const id of ids) {
          const whose = id === null ? 'The Posse' : name(id);
          const pick = await ui.choose?.(`${whose}: choose`, step.either.map((o) => o.label)) ?? 0;
          lines.push(`${whose} chose: ${step.either[pick].label}`);
          const outer = current; current = id;
          await run(step.either[pick].steps);
          current = outer;
        }
      } else if (step.repeat && (step.each || step.single)) {
        const standing = id => !isDead(live.get(id)) && live.get(id).currentHealth > 0;
        const eligible = all.filter(standing);
        for (const id of step.single && eligible.length ? [pickRandom(eligible,random)] : eligible) {
          current = id;
          for (let i = 0; i < 30; i++) {
            await run(step.repeat);
            if (tests[step.repeat[0].id]?.rolls[id]?.successes || !standing(id)) break;
            if (i === 29) throw Error('Too many attempts. Resolve this test manually.');
          }
        }
        current = null;
      } else if (step.repeat) {
        for (let i = 0; i < 30; i++) {
          await run(step.repeat);
          if (Object.values(tests[step.repeat[0].id]?.rolls || {}).some((r) => r.successes)) break;
        }
      } else if (step.test) await runTest(step);
      else if (step.die) {
        const ids = step.when?.hero ? testers(step).filter((id) => heroMatches(step.when, step, id)) : null;
        if (ids ? !ids.length : !posseMatches(step.when, step)) { if (!ids) sharedDie = null; dice[step.from] = {}; continue; }
        if (ids) { dice[step.from] = {}; for (const id of ids) { [dice[step.from][id]] = [await ui.roll(1, 6, `${name(id)}: card D6`)].flat(); lines.push(`${name(id)}: rolled a ${dice[step.from][id]}`); } }
        else { if (givenDie == null) [sharedDie] = [await ui.roll(1, 6, 'Card D6')].flat(); lines.push(`Card roll: ${sharedDie}`); }
      } else if (step.note) {
        const ids = step.when?.hero && !step.when.posse ? testers(step).filter((id) => heroMatches(step.when, step, id)) : null;
        if (ids ? ids.length : posseMatches(step.when, step)) notes.push((ids && all.length > 1 ? ids.map(name).join(', ') + ': ' : '') + step.note);
      } else if (['attack', 'darknessCard', 'growingDread', 'darkness', 'depth', 'archive', 'swap'].includes(step.do.kind)) await doBoard(step);
      else {
        // "Each Hero" follows the Posse's result. Everything else follows the Hero's own.
        const group = step.who === 'same' ? who(step).filter((id) => heroMatches(step.when, step, id)) : posseMatches(step.when, step) ? who(step).filter((id) => step.when?.grit === undefined || heroMatches(step.when, step, id)) : [];
        for (const id of group) await doHero(step, id);
      }
    }
  }
  await run(plan.steps);

  // Reaching Max Corruption costs a Mutation, the same way a normal save counts it.
  for (const id of all) {
    const hero = live.get(id), points = num(hero.currentCorruption);
    const max = Math.max(1, num(calculateCurrentStats(hero).stats['Max Corruption']) || num(hero.maxCorruption) || 5);
    if (points < max || points === num(start.get(id).currentCorruption)) continue;
    const owed = Math.floor(points / max);
    change(id, { currentCorruption: points % max, mutations: [...(hero.mutations || []), ...Array.from({ length: owed }, () => ({ name: MUTATION_OWED, source: 'Corruption Overflow' }))] });
    lines.push(`${name(id)}: reached Max Corruption. Roll ${plural(owed, 'Mutation')}.`);
  }

  const KEYS = ['currentHealth', 'maxHealth', 'currentSanity', 'maxSanity', 'currentCorruption', 'currentGrit', 'xp', 'gold', 'darkStone', 'markers', 'chartRolls', 'mutations', 'unwantedAttention'];
  const patches = all.map((id) => {
    const was = start.get(id), now = live.get(id), patch = {};
    for (const k of KEYS) if (now[k] !== undefined && JSON.stringify(now[k]) !== JSON.stringify(was[k])) patch[k] = now[k];
    return { id, ...patch };
  }).filter((p) => Object.keys(p).length > 1);
  const summary = patches.map((p) => {
    const was = start.get(p.id);
    const parts = SHOWN.filter(([k]) => p[k] !== undefined).map(([k, label, max]) => `${label} ${num(was[k] ?? was[max])} → ${p[k]}`);
    for (const [k, n] of Object.entries(p.markers || {})) if (n !== num(was.markers?.[k])) parts.push(`${MARKER_TYPES[k].name} ${num(was.markers?.[k])} → ${n}`);
    if (p.chartRolls || p.mutations) parts.push('chart roll owed');
    return `${name(p.id)}: ${parts.join(' · ')}`;
  });
  return { ...out, patches, lines, summary, draws, notes: [...new Set(notes)], xp, rolls: tests[firstTest]?.rolls || {},
    triggers: (plan.triggers || []).map((t, i) => (posseMatches(t.when, t) ? i : -1)).filter((i) => i >= 0) };
}
