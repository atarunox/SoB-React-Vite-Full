import { isCrossing } from './themes.js';
import { sheetStats, drawThreat } from './threatDraw.js';
import { applyThreatEffects } from './threatEffects.js';
import { outlawGroups, raiseLevel, themeGroups, missionThreat, themeThreat, threatChanges } from './adventureModes.js';
import { WARMASTERS, missionWarmaster } from '../data/enemies/threatLeaders.js';
import { ENEMY_DECKS } from '../data/enemies/fortressCards.js';
import { WARBANDS } from '../data/enemies/enemyTraits.js';
import { addTrait, drawEnemyCards } from './enemyTraitCards.js';
import { specialties } from './rivals.js';
import { missionById } from '../data/missions.js';
import { knowledgeRow } from '../data/charts/libraryKnowledge.js';
import { challengeOf, challengeThreats, unleash } from './challenge.js';

// An Elite ability already in play is Re-rolled, unless its own text says it may be taken again.
// So an Enemy stops at its whole chart (six at most): any extra Elite abilities after that are lost.
const REPEATS = /\b(?:multiple times|rolled twice)\b/i;
export function elitePool(eliteChart,active=[]) {
  return eliteChart.map((text,i)=>({roll:i+1,text}))
    .filter(a=>a.text && (REPEATS.test(a.text) || !active.some(r=>(r.text ?? r)===a.text)));
}

export function rollEliteAbilities(eliteChart, count, active=[]) {
  if (!Array.isArray(eliteChart) || eliteChart.length === 0 || count <= 0) return [];
  const results = [];
  for (let n = 0; n < count; n++) {
    const source=elitePool(eliteChart,[...active,...results]);
    if (!source.length) break;
    const pick = source[Math.floor(Math.random() * source.length)];
    results.push({ ...pick });
  }
  return results;
}

// Official SoB Enemy Bonus by Hero Posse Level:
//   Level 1-2: No bonus
//   Level 3:   1 Elite Ability
//   Level 4:   2 Elite Abilities
//   Level 5-6: Brutal (no elite abilities from level alone)
//   Level 7:   Brutal + 1 Elite Ability
//   Level 8+:  Brutal + 2 Elite Abilities
// Drifter in posse: +1 Elite Ability (Danger Magnet)
export function getEliteAndBrutal(posse) {
  const highestLevel = Math.max(
    ...(posse.map(h => Number(h.level || h.Level || 1) || 1)),
    1
  );

  let elite = 0;
  let brutal = false;

  if (highestLevel >= 8)      { elite = 2; brutal = true; }
  else if (highestLevel === 7) { elite = 1; brutal = true; }
  else if (highestLevel >= 5)  { elite = 0; brutal = true; }
  else if (highestLevel === 4) { elite = 2; }
  else if (highestLevel === 3) { elite = 1; }

  if (posse.some(h => /drifter/i.test(h?.class || h?.heroClass || ''))) {
    elite += 1;
  }

  return { elite: Math.max(0, elite), brutal };
}

export function buildThreatGroups(card,world,ENEMY_CARDS,posse,extraElite = 0,warmaster = null) {
  const { elite: eliteCount, brutal: isBrutal } = getEliteAndBrutal(posse);
  if (!Array.isArray(card?.enemies)) return [];
  if (card.extras || card.enemies.some(line => 'quantity' in line) || !card.enemies.length) {
    const region = card.world || world;
    card = drawThreat(region, card.level, ENEMY_CARDS, posse.length, isBrutal,
      Math.random, {world:region, cards:[card]});
    if (!card) return [];
  }
  const names = Object.keys(WARMASTERS), chosen = warmaster || names[Math.floor(Math.random() * names.length)];
  // "=key": a leader and his group share one Random card.
  const shared = {}, same = (k) => { if (k[0] !== '=') return k; const key = k.slice(1), { cards } = ENEMY_DECKS[key]; return (shared[key] ??= `${key}:${cards[Math.floor(Math.random() * cards.length)].name}`); };
  const drawnAt = Date.now();
  const groups = card.enemies.flatMap(splitLine).map((line, i) => {
    const eg = /^(?:Wasteland|Scavenger) Warmaster$/.test(line.name) ? {...line, name:chosen} : line;
    const region = eg.world || world;
    const enemyData = sheetStats(ENEMY_CARDS, region, eg.sheet || eg.name, isBrutal, posse.length);
    if (!enemyData || !Number.isInteger(eg.count) || eg.count <= 0) return null;
    const bonus = applyThreatEffects(enemyData, eg, posse.length);
    const chart = enemyData.eliteChart || [];
    const rolled = rollEliteAbilities(chart, eliteCount + bonus + extraElite);

    return drawEnemyCards({
      id: `${drawnAt}-${card.name}-grp${i}`,
      name: eg.name,
      count: eg.count,
      // Damaged Guardian: Wounds it starts the Fight with.
      ...(eg.wounds && { figures: Object.fromEntries(Array.from({ length: eg.count }, (_, n) => [n, { wounds: eg.wounds }])) }),
      baseStats: { ...enemyData, world:region },
      modifiers: [],
      modifiedStats: { ...enemyData },
      eliteAbilityList: rolled,
      eliteChart: chart,
      manualExtraElite: bonus + extraElite,
      threatNotes: [eg.rules, ...(eg.notes || [])].filter(Boolean),
      traits: [],
      keywords: [...(enemyData.keywords || [])],
      ...(eg.drawIndex && { drawIndex: eg.drawIndex }),
      threatCard: card
    }, eg.cards?.map(same));
  });
  return groups.every(Boolean) ? joinWarband(groups, warmaster) : [];
}

const someOf = (key, n) => ENEMY_DECKS[key].cards.map((c) => [Math.random(), `${key}:${c.name}`]).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, card]) => card);

/** One model, or each of them, gets a card of its own: it is tracked as its own group. */
function splitLine(line) {
  const { split, mutants, ...rest } = line;
  if (mutants && line.count > 0) {
    const drawn = someOf('hideous', Math.min(mutants, line.count));
    return [...drawn.map((card) => ({ ...rest, count: 1, cards: [card] })), ...(line.count > drawn.length ? [{ ...rest, count: line.count - drawn.length }] : [])];
  }
  if (!split || !(line.count > 0)) return [rest];
  const plain = { ...rest, cards: undefined };
  // Rival Specialties: a different card each, for none, half (rounding up) or all of them.
  if (split === 'half') {
    const names = someOf(line.cards[0], specialties(line.count));
    return [...names.map((card) => ({ ...rest, count: 1, cards: [card] })), ...(line.count > names.length ? [{ ...plain, count: line.count - names.length }] : [])];
  }
  if (split === 'ifOne') return [line.count === 1 ? rest : plain];
  if (split === 'one') return [{ ...rest, count: 1 }, ...(line.count > 1 ? [{ ...plain, count: line.count - 1 }] : [])];
  return Array.from({ length: line.count }, () => ({ ...rest, count: 1 }));
}

/** Every Wasteland Scavenger and Warlord in a Fight belongs to one Warband: the Warmaster's, or a Random one. */
export function joinWarband(groups, warmaster = null, random = Math.random) {
  const mine = g => /^Wasteland (?:Scavenger|Warlord)/.test(g.baseStats?.name) || WARMASTERS[g.name] || /^Scavenger (?:Heav|Warlord)/.test(g.name);
  if (!groups.some(mine)) return groups;
  const leader = groups.map(g => WARMASTERS[g.name]).find(Boolean) || WARMASTERS[warmaster];
  const band = leader ? WARBANDS.find(b => b.name === leader.leads) : WARBANDS[Math.floor(random() * WARBANDS.length)];
  return groups.map(g => mine(g) ? addTrait(g, band, 'Warband for this Fight') : g);
}

/** Draws and builds a Threat. `mission` brings in its optional modes and Challenge decks. */
export function startThreat(world, level, sheets, posse, mission = null, rollModeDie, deck) {
  const brutal = getEliteAndBrutal(posse).brutal;
  const { elite, up } = threatChanges(mission);
  const at = raiseLevel(level, up);
  const challenge = challengeOf(mission);
  // A Mission's own boss is never swapped for another Enemy.
  const boss = challenge?.epic && at === 'epic';
  const own = boss ? null : missionThreat(mission, at, Math.random, rollModeDie);
  const theme = boss || own?.done ? { notes: [], card: null } : themeThreat(mission, at, Math.random, rollModeDie);
  if (own) theme.notes = [...own.notes, ...theme.notes];
  if (own?.world) world = own.world;
  // With theme crossover on, the World you are in decides.
  const home = isCrossing() ? undefined : mission?.home;
  const pool = own?.pool || (theme.card ? { world: theme.card.world || 'Mines', cards: [theme.card] } : challengeThreats(challenge, at));
  let card = drawThreat(world, at, sheets, posse.length, brutal, Math.random, pool || undefined, home, deck)
    || (pool && drawThreat(world, at, sheets, posse.length, brutal, Math.random, undefined, home, deck));
  // An Epic deck whose Enemies have no sheet yet would leave the DM with nothing.
  const instead = !card && at === 'epic';
  if (instead) card = drawThreat(world, 'high', sheets, posse.length, brutal, Math.random, undefined, home, deck);
  const warmaster = missionById(mission?.card)?.epicWith === 'Wasteland Warmaster' ? missionWarmaster(mission) : null;
  let groups = card && buildThreatGroups(card, world, sheets, posse, elite, warmaster);
  if (instead && groups?.length) groups[0].threatNotes = ['No Epic card for this World has an enemy sheet in the app, so this is a normal Threat.', ...groups[0].threatNotes];
  if (!groups?.length) return null;
  if (theme.notes.length) groups[0].threatNotes = [...theme.notes, ...groups[0].threatNotes];
  if (up && at !== level) groups[0].threatNotes = [`Extra Guards: drawn one level higher (${at}).`, ...groups[0].threatNotes];
  groups = unleash(themeGroups(outlawGroups(groups, mission, Math.random, rollModeDie), mission, Math.random, rollModeDie), challenge);
  // The Library Knowledge result of this Adventure changes every Targa Enemy.
  const known = mission?.library && knowledgeRow(mission.library);
  if (known?.stats) groups = groups.map((g) => ((g.baseStats?.keywords || []).includes('Targa') ? addTrait(g, known, 'Library Knowledge') : g));
  return {card, groups};
}
