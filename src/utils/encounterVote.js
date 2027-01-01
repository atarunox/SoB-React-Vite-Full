// What the Heroes are told about the encounter being played, and their votes.
// Votes sit on the shared Adventure as encounterVotes = { key, who: { voter: heroId }, choice: { voter: index } },
// outside the Mission, so a vote never blocks something the DM is saving.
import { cardChoices, planCard } from './cardPlan.js';

const keyOf = (p) => String(p.drawId || p.entry?.name || '');
// Willpower has no number on the card: each Hero uses their own.
const testName = (t) => t.stats.join(' or ') + (t.target ? ` ${t.target}+` : '');
/** The tests a Hero can see coming. One that depends on an earlier result would give that away. */
const openTests = (plan) => plan.steps.map(s => s.repeat?.[0]?.test && !s.when ? {...s.repeat[0], retry:!!(s.each || s.single), who:s.each ? "each" : "random"} : s).filter((s) => s.test && !s.when && !s.from);

/** Phones only keep records: the DM votes for the Heroes, moves them and rolls for the Darkness. */
export const recordOnly = (state) => state?.recordOnly === true;

/**
 * The part of the card that is safe to show. Never put its results in here.
 * who: 'one' (vote), 'each', 'random', 'some', 'dm', or null when nobody is asked for.
 */
export function promptOf(state) {
  const p = state?.active && state.mission?.pending;
  if (!p?.card) return null;
  let card;
  try { card = JSON.parse(p.card); } catch { return null; }
  const labels = cardChoices(card), choice = p.choice ?? null;
  const base = { key: keyOf(p), name: card.name, flavor: card.flavor || card.flavorText || '', tile: p.tile || state.mission.tiles.length, choice };
  if (labels.length && choice == null) return { ...base, who: null, test: null, stats: [], ask: null, spec: null,
    choices: labels.map((label, i) => ({ label, test: openTests(planCard(card, { choice: i })).map((s) => testName(s.test))[0] || null })) };
  const plan = planCard(card, { choice, die: p.die ?? null }), step = openTests(plan)[0];
  const ask = step ? plan.asks.find((a) => a.id === step.id) : plan.asks.find((a) => a.id === 'hero' && !a.random);
  const who = !ask ? (step ? (step.who === 'random' ? 'random' : 'each') : null)
    : ask.type === 'target' ? 'dm' : ask.random ? 'random' : ask.type === 'heroes' ? 'some' : 'one';
  return { ...base, ...(step?.retry && {retry:true}), picked: choice == null ? null : labels[choice], choices: [], test: step ? testName(step.test) : null, stats: step?.test.stats || [], spec: step && !step.retry ? step.test : null,
    weigh: !step && /\broll(?:s)? a D6 for each[^.]*\bweight icon/i.test(JSON.stringify(card)), who, ask: who === 'one' ? ask.id : null };
}

const votesOf = (state, prompt) => (prompt && state?.encounterVotes?.key === prompt.key ? state.encounterVotes : {});
/** The votes on this question: { voter: heroId or choice index }. */
export const ballots = (state, prompt) => votesOf(state, prompt)[prompt?.choices.length ? 'choice' : 'who'] || {};

/** Counts votes from Heroes who are still in the party. `leader` is null on a tie. */
export function tally(state, prompt, ids) {
  const count = {};
  let cast = 0;
  for (const [voter, pick] of Object.entries(ballots(state, prompt))) {
    if (!ids.includes(voter) || (!prompt.choices.length && !ids.includes(pick))) continue;
    count[pick] = (count[pick] || 0) + 1; cast++;
  }
  const order = Object.entries(count).sort((a, b) => b[1] - a[1]);
  return { count, cast, leader: order.length && order[0][1] !== order[1]?.[1] ? order[0][0] : null };
}

/** For editMap: one Hero's vote, on the latest saved state. null takes the vote back. */
export function votePatch(latest, prompt, voter, pick) {
  const now = promptOf(latest);
  // The DM has moved on, so this vote was for another question.
  if (!now || now.key !== prompt.key || now.choice !== prompt.choice) throw Error('Encounter changed');
  const kind = prompt.choices.length ? 'choice' : 'who', { who = {}, choice = {} } = votesOf(latest, prompt);
  const votes = { key: prompt.key, who, choice }, { [voter]: _old, ...rest } = votes[kind];
  return { encounterVotes: { ...votes, [kind]: pick == null ? rest : { ...rest, [voter]: pick } } };
}
