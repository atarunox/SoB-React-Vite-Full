import { THREAT_LEADERS, applyLeader } from '../data/enemies/threatLeaders.js';
// Only apply unconditional changes here. Board position, targets, time of day
// and turn triggers stay visible with the group for the DM.
export function applyThreatEffects(stats, line, heroes) {
  const rules = line.rules || '';
  const name = line.name;
  if (line.arena) stats.arenaTraining = true;
  if (rules.includes('Arena Training') && (heroes >= 5 || (heroes >= 3 && line.count === 1)))
    stats.arenaTraining = true;
  if (/Always (?:Attacks from Ambush|starts in Ambush|Ambushes)/i.test(rules))
    stats.ambush = true;
  const leader = /^Leader - (.*?) has/.exec(rules)?.[1];
  const isLeader = leader && name.includes(leader);
  if (isLeader || (/Very Ancient/.test(rules) && name === 'Ancient Horror') ||
      (/Heavy Brute/.test(rules) && name === 'Dark Stone Brutes')) stats.health *= 2;
  if (/^Onmorake with -12 Health/.test(rules)) stats.health = Math.max(1, Number(stats.health) - 12);
  if (name === 'Soul Hunters' && heroes >= 5) stats.health = Number(stats.health) + 2;
  if (/lose the Endless Horde ability/.test(rules)) stats.abilities = (stats.abilities || []).filter((a) => !/^Endless Horde/.test(a?.text ?? a));
  if (/Depleted Cores/.test(rules) && !(/With 1-2 Heroes/.test(rules) && heroes > 2)) stats.health = Math.max(1, Number(stats.health) - 4);
  if (/These Enemies have double their base Health/.test(rules)) stats.health = Number(stats.health) + Number(stats.baseHealth ?? stats.health);
  if (/Super Brute/.test(rules) && name === 'Dark Stone Brutes') stats.health *= 3;
  if (isLeader && rules.includes('+2 Combat')) stats.combat += 2;
  const shots = isLeader && /\+(\d+) Shot/.exec(rules);
  if (shots && stats.ranged) {
    const base = stats.ranged.shots;
    stats.ranged = {...stats.ranged, shots:base == null ? 'Noise +1' : Number(base) + Number(shots[1])};
  }
  if (/Heavily Mutated/.test(rules) && name === 'Dark Stone Scorpion') {
    stats.combat -= 1;
    stats.health = stats.baseHealth ?? stats.health;
  }
  if (/From Hell - These Enemies have \+3 Health/.test(rules)) stats.health = Number(stats.health) + 3;
  if (/Enraged/.test(rules) && name === 'Dark Stone Scorpion')
    stats.melee = {...stats.melee, toHit:'3+'};

  // Some leaders also have a sheet of their own, which already includes their card.
  if (THREAT_LEADERS[name] && line.sheet !== name && (line.sheet || stats.name !== name)) applyLeader(stats, name, heroes);
  else if (line.sheet && name !== line.sheet) {
    stats.name = name;
    const xp = /\+(\d+) XP|XP: \+(\d+)/.exec(rules);
    if (xp) stats.xp = Number(stats.xp) + Number(xp[1] || xp[2]);
    const keywords = new Set(stats.keywords || []);
    if (name === 'Hell Hounds') keywords.add('Cynder');
    if (name === 'Fire Wolves') {
      keywords.add('Cynder').add('Demon');
      stats.combat += 1;
      stats.damage -= 1;
    }
    if (name === 'Young Swamp Raptor') {
      stats.initiative += 1;
      stats.melee = {...stats.melee, toHit:'4+'};
      stats.health = 25 + 5 * heroes;
    }
    if (/Desert Strangler/.test(name)) stats.initiative += 3;
    if (/Void Runner/.test(name)) keywords.add('Undead').add('Void');
    if (/Elder Wasteland/.test(name)) {
      keywords.add('Ancient');
      stats.health *= 2;
      stats.combat += 4;
    }
    if (/Bone Scorpion/.test(name)) {
      stats.combat += 2;
      stats.damage -= 1;
    }
    if (/Giant/.test(name)) {
      const bile = name === 'Bile Giant';
      stats.combat += bile ? -1 : 1;
      if (bile) { stats.damage += 1; stats.defense -= 1; }
      keywords.delete('Cynder');
      keywords.add(bile ? 'Belly of the Beast' : 'Blasted Wastes');
      const replace = s => s.replace(/Burning/g,bile ? 'Bleeding' : 'Stunned');
      stats.abilities = stats.abilities.map(replace);
      const replacement = rules.split('replaced with: ')[1];
      const first = bile ? [replacement,replacement] : replacement.split(/ (?=2\) Erupts)/);
      stats.eliteChart = [...first,...stats.eliteChart.slice(2).map(replace)];
    }
    if (stats.melee) stats.melee = {...stats.melee, damage:stats.damage};
    stats.keywords = [...keywords];
  }
  // Changes printed for one line of the card: "The Onmorake is -12 Health", "with +2 Health each".
  if (line.mod) {
    const { baseHealth, doubleHealth, halfHealth, shots: moreShots, ...by } = line.mod;
    if (doubleHealth) stats.health = Number(stats.health) + Number(stats.baseHealth ?? stats.health);
    if (halfHealth) stats.health = Math.ceil(Number(stats.health) / 2);
    if (moreShots && stats.ranged) stats.ranged = { ...stats.ranged, shots: Number(stats.ranged.shots) + moreShots };
    if (baseHealth) stats.health = stats.baseHealth ?? stats.health;
    for (const [key, n] of Object.entries(by)) if (Number.isFinite(Number(stats[key]))) stats[key] = Math.max(key === 'health' ? 1 : 0, Number(stats[key]) + n);
    if (by.combat && stats.melee?.combat != null) stats.melee = {...stats.melee, combat:stats.combat};
  }
  // Forest of the Dead: the Enemies of another World, back from the dead.
  if (line.cursed) {
    stats.keywords = [...new Set([...(stats.keywords || []), 'Undead'])];
    stats.abilities = [...(stats.abilities || []), 'Fear (1) – A Hero starting their Activation adjacent takes 1 Horror Hit.'];
    if (line.cursed === 'rotting') {
      stats.xp = typeof stats.xp === 'number' ? stats.xp + 5 : String(stats.xp ?? '').replace(/^\d+/, n => Number(n) + 5);
      stats.defense = Math.max(Number(stats.defense), Math.min(5, Number(stats.defense) + 1));
      if (Number.isFinite(Number(stats.move))) stats.move = Math.max(0, Number(stats.move) - 2);
    }
  }
  stats.heroes = heroes;
  return (line.elite || 0) + Number(/free Elite Ability/i.test(rules) &&
    (!rules.includes('5-6 Heroes') || heroes >= 5));
}
