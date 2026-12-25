import { normalizeEnemyData } from './enemyUtils';

// Roll N unique abilities from an elite chart (D6 table, indices 0-5).
// If the chart has fewer entries than needed, allow repeats.
function rollEliteAbilities(eliteChart, count) {
  if (!Array.isArray(eliteChart) || eliteChart.length === 0 || count <= 0) return [];
  const results = [];
  const available = eliteChart.map((text, i) => ({ roll: i + 1, text }));

  for (let n = 0; n < count; n++) {
    // Pick from remaining if possible, otherwise allow repeats
    const pool = available.filter(a => !results.some(r => r.text === a.text));
    const source = pool.length > 0 ? pool : available;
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

export function buildThreatGroups(card,world,ENEMY_CARDS,posse) {
  const { elite: eliteCount, brutal: isBrutal } = getEliteAndBrutal(posse);
  return card.enemies.map((eg, i) => {
    // Mine threats can bring in enemies from other worlds, so look there too.
    const named = e => e.name === eg.name;
    const rawEnemyData = ENEMY_CARDS[world]?.find(named) || Object.values(ENEMY_CARDS).flat().find(named) || {};
    const enemyData = normalizeEnemyData(rawEnemyData, isBrutal, posse.length);
    const chart = enemyData.eliteChart || [];
    const rolled = rollEliteAbilities(chart, eliteCount);

    return {
      id: `${Date.now()}-${card.name}-grp${i}`,
      name: eg.name,
      count: eg.count,
      baseStats: { ...enemyData, world },
      modifiers: [],
      modifiedStats: { ...enemyData },
      eliteAbilityList: rolled,
      eliteChart: chart,
      manualExtraElite: 0,
      traits: [],
      keywords: [...(enemyData.keywords || [])],
      threatCard: card
    };
  });
}
