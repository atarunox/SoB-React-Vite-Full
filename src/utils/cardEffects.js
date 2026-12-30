import {withVitals} from './heroVitals.js';
// Buttons for card text: "Every Hero takes 3 Horror Hits" → { kind:'horror', amount:'3' }.
// Nothing is applied until the DM taps it, because who is hit and "for each..."
// depend on the table.
import { getConditionRules } from './conditionRules.js';
import { rollSpec } from './enemyAttack.js';
import { resolveCorruptionHits, resolveDefensePerHitThenArmorPerWound, resolveWillpowerPerHitThenSpiritArmorPerWound } from './combatResolution.js';
import { calculateCurrentStats } from './calculateStats.js';
import { maxGritOf, skillTest, willpowerOf } from './heroConditions.js';

export const KINDS = {
  hits: 'Hits', horror: 'Horror Hits', corruption: 'Corruption Hits', wounds: 'Wounds (no Defense)',
  sanity: 'Sanity Damage (no Willpower)', corruptionPoint: 'Corruption Points (no Willpower)', heal: 'Heal Wounds', healSanity: 'Heal Sanity',
  removeCorruption: 'Remove Corruption', grit: 'Recover Grit', loseGrit: 'Lose Grit', xp: 'XP', gold: 'Gold', darkStone: 'Dark Stone', loseDarkStone: 'Lose Dark Stone', unwantedAttention: 'Unwanted Attention',
};
const N = '(\\d*D\\d+|\\d+|an?|one)';
const amountOf = (t) => (/^(an?|one)$/i.test(t) ? '1' : t.toUpperCase());

const PATTERNS = [
  ['horror', new RegExp(`(?:takes?|and|causes?) ${N} Horror Hits?`, 'gi')],
  ['corruption', new RegExp(`(?:takes?|and|gains?) ${N} Corruption Hits?`, 'gi')],
  ['corruptionPoint', new RegExp(`(?:takes?|and|gains?) ${N} Corruption Points?,? ignoring Willpower`, 'gi')],
  ['removeCorruption', new RegExp(`(?:remove|discard) (?:up to )?${N} Corruption(?! Hit)`, 'gi')],
  ['wounds', new RegExp(`(?:takes?|and) ${N} Wounds?,?(?: \\(| with no| )?(?:ignoring|no)? ?Defense`, 'gi')],
  ['sanity', new RegExp(`(?:takes?|loses?|and) ${N} Sanity(?: Damage)?,? \\(?ignoring Willpower`, 'gi')],
  ['hits', new RegExp(`takes? ${N} Hits?\\b`, 'gi')],
  ['healSanity', new RegExp(`heals? (?:up to )?${N} Sanity`, 'gi')],
  ['heal', new RegExp(`heals? (?:up to )?${N} (?:Wounds?|Health)`, 'gi')],
  ['grit', new RegExp(`recovers? ${N} Grit`, 'gi')],
  ['loseGrit', new RegExp(`(?:discards?|loses?) ${N} Grit`, 'gi')],
  ['xp', new RegExp(`(?:gains?|for) (\\d+) ?XP`, 'gi')],
  ['gold', new RegExp('(?:gains?|collects?) \\$(\\d+)', 'gi')],
  ['darkStone', new RegExp(`gains? ${N} Dark Stone`, 'gi')],
  ['loseDarkStone', new RegExp(`(?:loses?|discards?) ${N} Dark Stone`, 'gi')],
];

/** Text of any card shape used in the app. */
export function cardText(card) {
  if (!card) return '';
  if (typeof card === 'string') return card;
  const list = [card.effect, card.effectText, ...(Array.isArray(card.effects) ? card.effects : [])];
  const t = card.test;
  if (typeof t === 'string') list.push(t + ' test');
  else if (t) list.push(`${t.stat} ${t.target} test`, ...[t.success, t.fail].flat());
  for (const c of card.choices || []) list.push(c.label, c.effect, ...[c.effects, c.success, c.fail].flat());
  const rows = [card.rollTable, card.followUp].flatMap((r) => Object.values(r?.table || r?.results || r?.entries || {}));
  for (const r of rows) list.push(typeof r === 'string' ? r : r?.effect);
  return list.filter((x) => typeof x === 'string').join('. ');
}

export function parseCard(card) {
  const text = cardText(card).replace(/[’]/g, "'");
  const tests = [...text.matchAll(/\b(Agility|Cunning|Spirit|Strength|Lore|Luck) ([2-6])\+/g)].map((m) => ({ stat: m[1], target: Number(m[2]) }));
  const actions = [];
  for (const [kind, re] of PATTERNS) for (const m of text.matchAll(re)) {
    const amount = amountOf(m[1]);
    const each = ['hits', 'horror'].includes(kind) ? Number(text.slice(m.index).match(/^[^.]*?(?:do(?:es|ing)? |\()(\d) (?:Sanity )?Damage/i)?.[1]
      // "Take D6 Hits for 2 Damage each". A rolled amount such as "for 2D6 Damage" stays manual.
      ?? text.slice(m.index).match(/^[^.]*?Hits? for (\d) (?:Wounds?|(?:Sanity )?Damage)\b/i)?.[1]
      ?? (kind === 'horror' && text.slice(m.index).match(/These Horror Hits do (\d) Sanity Damage/i)?.[1]) ?? 1) || 1 : undefined;
    actions.push({ kind, amount, ...(each > 1 ? { each } : {}), at: m.index });
  }
  const move = text.match(/(?:moves?|move the) (?:the )?(?:Darkness )?(\d|D3) (?:steps?|spaces?) forward/i);
  const unique = (list) => [...new Map(list.map((x) => [JSON.stringify({ ...x, at: 0 }), x])).values()];
  return { darkness: move && /darkness/i.test(text) ? move[1].toUpperCase() : null, tests: unique(tests), actions: unique(actions).sort((a, b) => a.at - b.at).map(({ at, ...a }) => a) };
}

export const actionLabel = ({ kind, amount, each }) => (kind === 'gold' ? `$${amount}` : `${amount} ${KINDS[kind]}`) + (each > 1 ? `, ${each} Damage each` : '');

export async function rollTest({ hero, test, ui }) {
  const skill = skillTest(hero);
  const dice = skill.dice(Math.max(1, Number(calculateCurrentStats(hero).stats[test.stat]) || 1));
  const rolls = [await ui.roll(dice, 6, `${hero.name}: ${test.stat} ${test.target}+`)].flat();
  return { rolls, successes: rolls.filter((r) => skill.result(r) >= test.target).length };
}

/** Returns { patch, log } for one hero. `times` covers "for each..." text. */
export async function applyAction({ hero, action, times = 1, ui }) {
  hero = withVitals(hero);
  const id = hero.id || hero.localId;
  const { total, rolls } = await rollSpec(ui, /^\d+$/.test(action.amount) ? Number(action.amount) : action.amount, KINDS[action.kind]);
  const n = total * Math.max(1, Math.floor(Number(times) || 1));
  const log = [`${hero.name}: ${n} ${KINDS[action.kind]}${rolls.length ? ` (rolled ${rolls.join(', ')})` : ''}`];
  const patch = {};
  const stats = calculateCurrentStats(hero).stats;
  const save = { ui, hero: { ...hero }, heroId: id, hits: n, getStat: (_, k) => (k === 'Willpower' && action.kind === 'corruption' ? willpowerOf(hero) : stats[k]),
    updateHero: (_, change) => Object.assign(patch, change) };
  const num = (key, fallback) => Number(hero[key] ?? fallback) || 0;
  const health = num('currentHealth', hero.maxHealth), sanity = num('currentSanity', hero.maxSanity);
  // "Ignoring Defense" still leaves Armor, and "ignoring Willpower" leaves Spirit Armor.
  if (action.armor && !action.noArmor && ['wounds', 'sanity'].includes(action.kind) && n > 0) {
    const name = action.kind === 'wounds' ? 'Armor' : 'Spirit Armor';
    const target = Number(String(stats[name] ?? '').match(/\d+/)?.[0]);
    let left = n;
    if (target) {
      const dice = [await ui.roll(n, 6, `${hero.name}: ${name} ${target}+`)].flat();
      left = dice.filter((d) => d < target).length;
      log.push(`${name} ${target}+: rolled [${dice.join(', ')}], ignored ${n - left}.`);
    }
    if (action.kind === 'wounds') patch.currentHealth = Math.max(0, health - left);
    else patch.currentSanity = Math.max(0, sanity - left);
  } else if (action.kind === 'hits') {
    const r = await resolveDefensePerHitThenArmorPerWound({ ...save, woundsPerHit: action.each || 1,
      ...(action.noArmor ? { getStat: (h, k) => (k === 'Armor' ? null : save.getStat(h, k)), hero: { ...hero, armor: null } } : {}) });
    log.push(...r.log); patch.currentHealth = Math.max(0, health - r.wounds);
  } else if (action.kind === 'horror') {
    const r = await resolveWillpowerPerHitThenSpiritArmorPerWound({ ...save, woundsPerHit: action.each || 1 });
    log.push(...r.log); patch.currentSanity = Math.max(0, sanity - r.wounds);
  } else if (action.kind === 'corruption') log.push(...(await resolveCorruptionHits(save)).log);
  else if (action.kind === 'wounds') patch.currentHealth = Math.max(0, health - n);
  else if (action.kind === 'sanity') patch.currentSanity = Math.max(0, sanity - n);
  else if (action.kind === 'corruptionPoint' && getConditionRules(hero).immuneToCorruption) log.push('Immune to Corruption: no effect.');
  else if (action.kind === 'corruptionPoint') patch.currentCorruption = num('currentCorruption') + n;
  else if (action.kind === 'removeCorruption') patch.currentCorruption = Math.max(0, num('currentCorruption') - n);
  else if (action.kind === 'heal') patch.currentHealth = Math.min(num('maxHealth', 10), health + n);
  else if (action.kind === 'healSanity') patch.currentSanity = Math.min(num('maxSanity', 10), sanity + n);
  else if (action.kind === 'grit') patch.currentGrit = Math.min(maxGritOf(hero), num('currentGrit', maxGritOf(hero)) + n);
  else if (action.kind === 'loseGrit') patch.currentGrit = Math.max(0, num('currentGrit', maxGritOf(hero)) - n);
  else if (action.kind === 'loseDarkStone') patch.darkStone = Math.max(0, num('darkStone') - n);
  else patch[action.kind] = num(action.kind) + n;
  return { patch, log };
}
