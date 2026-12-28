// Derive entries from accepted changes only. Never copy pending cards, rolls,
// personal chart results, hero inventories or the contents of a hidden deck.
const fields = { currentHealth:'Health', currentSanity:'Sanity', currentGrit:'Grit',
  currentCorruption:'Corruption', gold:'Gold', xp:'XP', darkStone:'Dark Stone' };

export function adventureLog(before, next, changes, heroes, state, route) {
  const mission = state?.mission;
  if (!state?.active || !mission?.id) return before.activity;
  const lines = [];
  if (route?.tiles?.length > mission.tiles.length) {
    for (const tile of route.tiles.slice(mission.tiles.length)) lines.push('Explored ' + tile.name);
  }
  if (route?.encounters?.length > mission.encounters.length) lines.push('Resolved ' + route.encounters.at(-1).name);
  if (route?.clues > mission.clues) lines.push('Clue found · ' + route.clues);
  if (route?.result && !mission.result) lines.push(route.result);
  for (const group of next.groups) {
    const old = before.groups.find(g => g.id === group.id);
    if (!old) lines.push(group.name + ' ×' + group.count + ' joined the fight');
    else for (let i=0;i<group.count;i++) {
      const delta = (group.figures?.[i]?.wounds || 0) - (old.figures?.[i]?.wounds || 0);
      if (delta) lines.push(group.name + ' #' + (i+1) + ' · ' + (delta>0?'+':'') + delta + ' Wounds');
    }
  }
  if (before.groups.length && !next.groups.length) lines.push('Fight closed');
  changes.forEach((patch,i)=>{
    const hero = heroes[i];
    const effects = [];
    for (const [key,label] of Object.entries(fields)) {
      if (patch[key] == null) continue;
      const delta = Number(patch[key])-Number(hero[key] ?? 0);
      if (delta) effects.push((delta>0?'+':'')+delta+' '+label);
    }
    if (effects.length) lines.push((hero.name || hero.heroName || 'Hero')+' · '+effects.join(', '));
  });
  if (!lines.length) return before.activity;
  const previous = before.activity?.mission === mission.id ? before.activity.entries : [];
  const entry = {turn:state.turn, lines:lines.slice(0,24).map(line=>line.slice(0,150))};
  return {mission:mission.id, entries:[entry,...previous].slice(0,30)};
}
