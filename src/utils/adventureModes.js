// The optional pack modes during an Adventure. Their state lives on the shared
// mission as `modes`, so every phone sees the same Roles, tokens and cards.
import { officialEnemies } from '../data/enemyCards/officialEnemies.js';
import { BIG_SCORE_ROLES, COMPLICATIONS, MODES, PERSONAL_STAKES, WARRANTS, modeById } from '../data/adventureModes.js';
import { OTHER_TRAITS, traitDeckFor } from '../data/enemies/enemyTraits.js';
import { missionById } from '../data/missions.js';
import { printedThreats } from '../data/enemies/printedThreats.js';
import { hasKeyword } from './keywords.js';
import { addTrait, ON_THE_RUN, rollTrait } from './enemyTraitCards.js';

const idOf = (h) => h.id || h.localId;
const shuffled = (list, random) => list.map((v) => [random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
const dieFor = (random, manual, label) => manual ? manual(label) : 1 + Math.floor(random() * 6);
const LEVELS = ['low', 'medium', 'high', 'epic'];

/** A mode needs at least one Hero with one of its Keywords. */
export const modeAllowed = (mode, heroes) => !mode.needs.length || mode.needs.some((k) => heroes.some((h) => hasKeyword(h, k)));
export const modesOf = (mission) => MODES.filter((m) => mission?.modes?.[m.id]);

/** The starting state for the modes picked at setup, or null when none are on. */
export function startModes(ids, heroes, random = Math.random, missionCard = null) {
  const own = missionById(missionCard)?.mode;
  const on = MODES.filter((m) => (m.id === own || (ids || []).includes(m.id)) && modeAllowed(m, heroes));
  if (!on.length) return null;
  const modes = {};
  for (const { id } of on) modes[id] = id === 'bigScore'
    // One more Role than there are Heroes, so the last Hero still has a choice.
    ? { roles: shuffled(BIG_SCORE_ROLES, random).slice(0, heroes.length + 1).map((r) => r.id), picks: {}, tokens: {}, complications: [] }
    : id === 'warrants' ? { card: null, markers: 0 } : id === 'heroic' ? { on: true, hands: {}, discard: [] } : { on: true };
  return modes;
}

export const drawWarrant = (random = Math.random) => WARRANTS[Math.floor(random() * WARRANTS.length)].id;
const active = (mission, id) => !!mission?.modes?.bigScore?.complications.includes(id);

/** What the modes change when a Threat is drawn. */
export const threatChanges = (mission) => ({ elite: active(mission, 'high_alert') ? 1 : 0, up: active(mission, 'extra_guards') ? 1 : 0 });
export const raiseLevel = (level, by) => LEVELS[Math.min(LEVELS.length - 1, Math.max(0, LEVELS.indexOf(level)) + by)];
export const fewerDice = (mission) => (active(mission, 'uninvited_guests') ? 1 : 0);

// Most cards say "on 1-3". The Fortress ones say "on 3+".
const encounterRoll = (m, die) => (m.from ? die >= m.from : die <= m.chance);
/** The pack Encounter decks that add a card to this draw. Some only do on a D6 roll. */
export const extraDecks = (mission, random = Math.random, manual) => modesOf(mission).filter((m) => m.deck && (!m.chance || encounterRoll(m, dieFor(random, manual, m.name + ' encounter')))).map((m) => ({ deck: m.deck, name: m.deckName }));

/** Which pack Gear is in the Gear deck for this Mission. */
export const packGear = (mission) => [...new Set(modesOf(mission).map((m) => m.gear).filter(Boolean))];

/** Can this D6 result be used? One already in play is rolled again. */
export const freshComplication = (score, die) => { const c = COMPLICATIONS[die - 1]; return !!c && (c.again || !score.complications.includes(c.id)); };

/** A Clue was found: the new Complication, and what it does to the tokens. */
export function addComplication(score, die, heroes) {
  const card = COMPLICATIONS[die - 1];
  const tokens = card.id === 'moved_loot' ? Object.fromEntries(heroes.map((h) => [idOf(h), Math.max(0, (score.tokens[idOf(h)] || 0) - 1)])) : score.tokens;
  return { card, score: { ...score, tokens, complications: score.complications.includes(card.id) ? score.complications : [...score.complications, card.id], last: card.id } };
}
export const changeTokens = (score, id, by) => ({ ...score, tokens: { ...score.tokens, [id]: Math.max(0, (score.tokens[id] || 0) + by) } });
/** Each Role goes to one Hero. Picking the one you hold puts it back. */
export function pickRole(score, heroId, role) {
  const picks = Object.fromEntries(Object.entries(score.picks).filter(([id, r]) => id !== heroId && r !== role));
  if (score.picks[heroId] !== role) picks[heroId] = role;
  return { ...score, picks };
}

/** A Matter of Justice: roll for each new Enemy Group. rolls = one D6 for each, or null to roll here. */
export function outlawGroups(groups, mission, random = Math.random, manual) {
  if (!mission?.modes?.justice) return groups;
  return groups.map((g) => {
    const outlaw = (g.baseStats?.keywords || []).some((k) => /^outlaw$/i.test(k));
    const die = outlaw ? null : dieFor(random,manual,g.name + ' · On the Run');
    if (!outlaw && die < 4) return { ...g, threatNotes: [...(g.threatNotes || []), `On the Run roll: ${die}, no.`] };
    const note = outlaw ? 'Outlaw Enemy' : `Rolled ${die}`;
    return addTrait(g, { ...ON_THE_RUN, name: 'On the Run', text: ON_THE_RUN.text + '\n' + PERSONAL_STAKES }, note);
  });
}

const TAKOBAKE = /^Takobake|^Fallen Sorcerer|^The Fallen Shogun|^Komuso/;
/** Common Enemies: the themed Threat that replaces this draw, or null. One roll for each theme that is on. */
const sheetHas = (name, word) => !!officialEnemies.find((e) => e.name === name)?.keywords?.includes(word);
/** A Mission's own Threat roll, before the optional modes. */
export function missionThreat(mission, level, random = Math.random, manual) {
  const m = missionById(mission?.card);
  if (m?.threatsFrom) return { notes: [`${m.name}: ${m.threatsFrom} Threats.`], world: m.threatsFrom, done: true };
  if (level === 'epic') {
    const cards = m?.epicWith ? printedThreats.filter((c) => c.level === 'epic' && c.enemies.some((e) => e.name === m.epicWith) && (!m.epicCard || c.name === m.epicCard)) : [];
    if (cards.length) return { notes: [`This Mission's Epic Threat includes a ${m.epicWith}.`], pool: { world: cards[0].world, cards }, done: true };
    // The villain's own Epic card is not in the app: start with the villain alone.
    return m?.epicWith ? { notes: [`This Mission's Epic Threat includes ${m.epicWith}. That Epic card is not in the app yet. If yours adds other Enemies, add them too.`], done: true,
      pool: { world: 'Forbidden Fortress', cards: [{ name: m.epicWith, world: 'Forbidden Fortress', level, enemies: [{ heroes: 'all', name: m.epicWith, quantity: '1' }] }] } } : null;
  }
  if (m?.onlyKeyword) {
    const cards = printedThreats.filter((c) => c.world === 'Forbidden Fortress' && c.level === level && c.enemies.some((e) => sheetHas(e.sheet || e.name, m.onlyKeyword)));
    if (cards.length) return { notes: [`${m.name}: only Threats with ${m.onlyKeyword} Enemies.`], pool: { world: 'Forbidden Fortress', cards }, done: true };
  }
  if (m?.common) {
    const die = dieFor(random, manual, `Common Enemies: ${m.common.name}`), notes = [`Common Enemies roll: ${die}.`];
    if (die < m.common.from) return { notes };
    return { notes, done: true, pool: { world: m.common.world, cards: [{ name: m.common.name, world: m.common.world, level, enemies: m.common.enemies.map(([heroes, name, quantity]) => ({ heroes, name, quantity })) }] } };
  }
  if (m?.armies) {
    const die = dieFor(random, manual, 'Armies of Cynder'), notes = [`Armies of Cynder roll: ${die}.`];
    if (die > 4) return { notes, done: true };
    if (die > 2) return { notes: [...notes, 'A Cynder Threat.'], world: 'Caverns of Cynder', done: true };
    const { leader, ...card } = MODES.find((x) => x.id === 'hellfire').threat;
    return { notes, done: true, pool: { world: 'Mines', cards: [{ ...card, level }] } };
  }
  return null;
}

const ofLevel = (level, wanted) => printedThreats.filter((c) => c.level === level && c.enemies.some((e) => wanted(e.name)));
export function themeThreat(mission, level, random = Math.random, manual) {
  const notes = [];
  const pick = (cards) => ({ ...cards[Math.floor(random() * cards.length)] });
  const queen = level === 'epic' && modesOf(mission).find((m) => m.epicWith);
  if (queen) { const cards = ofLevel(level, (n) => n === queen.epicWith); if (cards.length) return { notes: [`${queen.name}: an Epic Threat that includes the ${queen.epicWith}.`], card: pick(cards) }; }
  for (const mode of modesOf(mission).filter((m) => m.threatWith)) {
    const die = dieFor(random, manual, mode.name + ' · Threat');
    notes.push(`${mode.name} roll: ${die}.`);
    const cards = die >= 4 ? ofLevel(level, (n) => TAKOBAKE.test(n)) : [];
    if (cards.length) return { notes, card: pick(cards) };
  }
  for (const mode of modesOf(mission).filter((m) => m.threat)) {
    const die = dieFor(random,manual,mode.name + ' · Threat');
    notes.push(`${mode.name} roll: ${die}.`);
    if (die > 3) continue;
    const { leader, ...card } = mode.threat;
    return { notes, card: { ...card, level, enemies: [...card.enemies, ...(leader && die === 1 ? [{ name: leader, quantity: '1', sheet: null }] : [])] } };
  }
  return { notes, card: null };
}
const wordsOf = (g) => [...(g.modifiedStats?.keywords || g.baseStats?.keywords || g.keywords || []), g.baseStats?.name || g.name].map((k) => String(k).toLowerCase());
/** "All Demon Enemies are +1 Combat": change = { any: [Keywords], not, card, big } where `big` replaces the card for Extra Large or bigger Enemies. */
function changeFor(g, { any, not, card, big, varies, trait }) {
  const words = wordsOf(g), has = (list) => list.some((k) => words.includes(k.toLowerCase()) || words.at(-1).startsWith(k.toLowerCase()));
  if ((any && !has(any)) || (not && has(not))) return g;
  if (trait) { const found = OTHER_TRAITS.find((t) => t.name.startsWith(trait)); return found ? addTrait(g, { ...found, name: trait }) : g; }
  // "10 +5 each": the bonus is for each Hero.
  if (varies && /\d\s*\+/.test(String(g.baseStats?.xp ?? ''))) return addTrait(g, { ...card, text: card.text + ' for each Hero', stats: varies(Math.max(1, Number(g.baseStats?.heroes) || 1)) });
  return addTrait(g, big && /extra large|xx?l\b/i.test(g.baseStats?.size || g.size || '') ? big : card);
}

/** The Threat card already gave it a Trait: the limit is 1. */
const hasOwnTrait = (g, name) => (g.traits || []).some((t) => traitDeckFor(name).trait?.cards.some((c) => c.name === t.name));
/** Changes the modes make to every Enemy Group that enters a Fight. */
export function themeGroups(groups, mission, random = Math.random, manual) {
  let next = groups;
  for (const mode of modesOf(mission)) {
    if (mode.enemyTrait) next = next.map((g) => addTrait(g, mode.enemyTrait));
    for (const change of mode.enemyChanges || []) next = next.map((g) => changeFor(g, change));
    if (!mode.threat) continue;
    const name = mode.threat.enemies[0].name, mine = (g) => (g.baseStats?.name === name || g.name === name || g.name === mode.threat.leader || (name === 'The Lost Army' && /^Lost Army/.test(g.name)));
    if (!next.some(mine)) continue;
    const die = mode.traitAlways ? 1 : dieFor(random,manual,mode.name + ' · Trait'), { card } = die <= 3 ? rollTrait(name, 1, random) : {};
    next = next.map((g) => (!mine(g) || hasOwnTrait(g, name) ? g : card ? addTrait(g, card, mode.traitAlways ? mode.name : `Rolled ${die}`) : { ...g, threatNotes: [...(g.threatNotes || []), `Trait roll: ${die}, no.`] }));
  }
  return next;
}
export { modeById };
