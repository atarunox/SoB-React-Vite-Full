export const objectives = {
  free: 'Open expedition', tiles: 'Explore tiles', encounters: 'Resolve encounters',
  fights: 'Win fights', clues: 'Collect clues',
};

export function newMission({goal, target, title, card, modes, mine, saved, revives, revivesFor, home, tiles}) {
  return {
    id: globalThis.crypto?.randomUUID?.() || String(Date.now()), rev: 0,
    goal: Object.hasOwn(objectives, goal) ? goal : 'free',
    target: Math.max(1, Math.min(99, Math.floor(Number(target)) || 1)),
    title: title?.trim() || '', card: card || null, modes: modes || null, tiles: Array.isArray(tiles) ? tiles : [], encounters: [], clues: 0, fights: 0, pending: null,
    ...(Number.isInteger(revives) ? {revives} : {}),
    ...(revivesFor > 0 ? {revivesFor} : {}),
    // The Threat, Darkness and Growing Dread decks on the table, kept through every Gate.
    ...(home ? {home} : {}),
    // Hexcrawl: the Mine on the Overland Map, and whether its saved map is used.
    ...(mine ? {mine:Number(mine), saved:!!saved} : {}),
  };
}

/** Map Tiles the Heroes found. The ones they started on do not count. */
export const explored = (m) => m.tiles.filter(t => !t.start);
export function progress(m) {
  return { tiles:explored(m).length, encounters:m.encounters.filter(e => e.world !== 'Complication').length, fights:m.fights, clues:m.clues }[m.goal] ?? 0;
}

export function journeyChange({state, updateAdventure}, changes, track = {}) {
  const mission = {...state.mission, ...changes, rev:state.mission.rev + 1};
  return {state, updateAdventure, patch:{...track, mission}};
}

// Keep the discard cycle in shared history, even after changing worlds.
export function drawCard(deck, history, world) {
  const seen = history.filter(row => row.world === world);
  let cycle = seen.at(-1)?.cycle ?? 0;
  const used = new Map();
  for (const row of seen) if (row.cycle === cycle) used.set(row.key, (used.get(row.key) || 0) + 1);
  const key = c => String(c.id || c.name);
  // A card the printed deck holds twice can come up twice before the reshuffle.
  let pool = deck.flatMap(c => Array(Math.max(0, (c.copies || 1) - (used.get(key(c)) || 0))).fill(c));
  if (!pool.length) {
    pool = deck.flatMap(c => Array(c.copies || 1).fill(c));
    cycle++;
  }
  const card = pool[Math.floor(Math.random() * pool.length)];
  return { card, entry:{key:key(card), name:card.name, world, cycle} };
}

export function skillTest(card) {
  const t = card.test;
  const text = typeof t === 'string' ? t : t?.stat + ' ' + t?.target;
  const match = /^(Spirit|Luck|Cunning|Agility|Strength|Lore) ([2-6])\+$/i.exec(text);
  return match && {stat:match[1], target:Number(match[2])};
}

export function rollCheck(card, dice) {
  const {target} = skillTest(card);
  const successes = dice.filter(d => d >= target).length;
  const effects = card.test[successes ? 'success' : 'fail'] || [];
  const manual = [];
  let xp = 0, attack = false;
  if (successes && typeof card.test === 'string') {
    const gain = /^If successful, gain (\d+) XP\b/i.exec(card.effect);
    if (gain) xp = Number(gain[1]);
  }
  for (const text of effects) {
    const gain = /^Gain (\d+) XP(?: (per success|for each [2-6]\+))?\.?$/i.exec(text);
    if (gain) xp += Number(gain[1]) * (gain[2] ? successes : 1);
    else if (/^(?:Ambush )?Attack! Draw a Threat card\.?$/i.test(text)) attack = true;
    else if (text === 'Draw a Growing Dread card and Attack! Draw a Threat card') {
      attack = true;
      manual.push('Draw a Growing Dread card');
    } else manual.push(text);
  }
  if (card.id === 'hell_pit' && !successes) attack = true;
  return {dice, successes, xp, attack, manual};
}


export function tableResult(card, die) {
  const rows = card.rollTable?.results || card.followUp?.table || {};
  for (const [range, value] of Object.entries(rows)) {
    const [lo, hi = lo] = range.split(/[-–]/).map(Number);
    if (die >= lo && die <= hi) return typeof value === 'string' ? {effect:value} : value;
  }
  return {effect:'No listed effect'};
}
