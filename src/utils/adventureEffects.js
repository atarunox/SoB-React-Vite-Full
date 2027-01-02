// What changes on a hero when an Adventure starts and ends.
import { passingMarkers } from './statusMarkers.js';
import { stripOneShot } from './oneShotStrip.js';
import { endAllies } from './allies.js';
import { normalizeConditionsObject } from './mergeConditions.js';
import { factionOf } from '../data/factions.js';
import { changeBack, curseOf } from './transformCurses.js';
import { calculateCurrentStats } from './calculateStats.js';
import { isStrikeHero, TEAM_DECK } from '../data/strikeTeam.js';
import { teamDeckOf } from '../data/teamHeroes.js';
import { deckOf } from './heroDecks.js';
import { fillForAdventure, heroPool } from './heroPools.js';
import { activeConditions, applyConditionMax } from './heroConditions.js';

const has = (hero, name) => activeConditions(hero).some((c) => c.fromChart && c.name === name);
const skill = (hero, name) => (hero.upgradeTree || []).some((s) => s?.name === name);
const signed = (n) => (n > 0 ? '+' : '') + n;
const keep = (conditions, drop) => Object.fromEntries(Object.entries(normalizeConditionsObject(conditions))
  .map(([k, list]) => [k, Array.isArray(list) ? list.filter((c) => !drop(c)) : list]));

/** Printed "until..." text of a chart result, or ''. */
const text = (c) => String(c?.effectText ?? c?.effect ?? c?.text ?? '');
const untilNext = (c) => c?.duration === 'townStay' || /until (the start of your next|next) (adventure|mission)/i.test(text(c));
const untilEnd = (c) => c?.adventure === true || c?.adventuresLeft === 1 || /until the end of the adventure/i.test(text(c));

/** Add Max Health and Sanity changes to a patch that is saved without updateHero. */
export function withPools(hero, patch) {
  const next = applyConditionMax(hero, { ...hero, ...patch });
  const out = { ...patch };
  for (const k of ['maxHealth', 'currentHealth', 'maxSanity', 'currentSanity', 'gearPools', 'sidebags'])
    if (next[k] !== undefined && next[k] !== hero[k]) out[k] = next[k];
  return out;
}

/** Returns { patch, log, remind }. `log` was applied. `remind` is for the player. */
export function startAdventure(hero, { gritToMax = false } = {}, id = String(Date.now())) {
  const log = [], remind = [];
  const buffs = hero.adventureBuffs || {}, debuffs = hero.adventureDebuffs || {};
  const effects = {};
  const add = (stat, n) => { if (n) effects[stat] = (effects[stat] || 0) + Number(n); };
  add('Spirit', buffs.Spirit); add('Lore', buffs.bonusLore);
  add('Health', debuffs.alienVirusHealthPenalty); add('Grit', debuffs.alienVirusGritPenalty);
  if (buffs.spiritArmor) effects['Spirit Armor'] = buffs.spiritArmor;

  // Results that lasted "until your next Adventure" are over.
  const conditions = keep(hero.conditions, untilNext);
  conditions.temporary = conditions.temporary.map((c) => ([c?.duration, c?.expires].includes('nextAdventure') ? { ...c, adventure: true } : c));
  if (Object.keys(effects).length || buffs.firstKONoInjuryMadness) {
    const notes = [Object.entries(effects).map(([k, v]) => `${k} ${typeof v === 'number' ? signed(v) : v}`).join(', '),
      buffs.firstKONoInjuryMadness && 'Your first KO causes no Injury or Madness.'].filter(Boolean).join('. ');
    conditions.temporary.push({ id: 'adventure_' + id, type: 'Temporary', name: buffs.source || 'Town effects', temporary: true,
      active: true, adventure: true, pools: true, effects, effectText: notes + ' (this Adventure)' });
    log.push(notes);
  }

  const left = {};
  if (debuffs.locationEventMod) left.locationEventMod = debuffs.locationEventMod;
  let patch = withPools(hero, { conditions, adventureBuffs: {}, adventureDebuffs: left });
  Object.assign(patch, fillForAdventure(hero));
  const next = { ...hero, ...patch };

  const max = Math.max(0, Number(calculateCurrentStats(next).stats.Grit) || 0);
  const noName = (hero.selectedClassCard || hero.classCard)?.effects?.startWithMaxGrit;
  let grit = gritToMax || buffs.startWithMaxGrit || noName ? max : 1;
  if (noName) log.push('No Name: starts with Max Grit');
  if (buffs.startWithMaxGrit) log.push('Starts with Max Grit');
  for (const name of ['Hushed Whispers', 'Renown', 'Pure of Heart', 'Hero of Legend', 'Guiding Visions']) if (skill(hero, name) || (hero.selectedClassCard || hero.classCard)?.name === name) { grit++; log.push(name + ': +1 Grit'); }
  if (debuffs.minusGrit) { grit -= Number(debuffs.minusGrit); log.push(`Dark Tidings: -${debuffs.minusGrit} Grit`); }
  if (debuffs.noGrit) { grit = 0; log.push('Starts with no Grit'); }
  // The Trederran Camp and what was done there: extra Grit, Strike or Poison markers.
  const gifts = [...conditions.permanent, ...conditions.temporary].filter((c) => c?.start && !c.removed);
  for (const { name, start } of gifts) {
    if (start.grit) { grit += start.grit; log.push(`${name}: ${signed(start.grit)} Grit`); }
    if (start.revive) { patch.fortuneReviveToken = true; log.push(`${name}: a Revive token only you can use`); }
    for (const [key, token] of [['rage', 'Rage'], ['ambition', 'Ambition']]) {
      const p = start[key] && heroPool(next), field = 'current' + token;
      if (p?.name === token) { patch[field] = Math.max(0, Math.min(p.max, (Number(patch[field]) || 0) + start[key])); log.push(`${name}: ${signed(start[key])} ${token}`); }
    }
    if (start.gritOn5) { const n = 1 + Math.floor(Math.random() * 6); if (n >= 5) grit++; log.push(`${name} rolled ${n}: ${n >= 5 ? '+1 Grit' : 'no Grit'}`); }
    if (start.poison) { patch.markers = { ...hero.markers, ...patch.markers, poison: (Number((patch.markers || hero.markers)?.poison) || 0) + start.poison }; log.push(`${name}: ${start.poison} Poison markers`); }
    const pool = start.strike && heroPool(next);
    if (pool?.name === 'Strike') { patch.currentStrike = Math.min(pool.max, (Number(patch.currentStrike) || 0) + start.strike); log.push(`${name}: +${start.strike} Strike`); }
  }
  patch.currentGrit = Math.max(0, Math.min(max, grit));

  if (factionOf(hero)?.revive) { patch.fortuneReviveToken = true; log.push(`${hero.selectedFaction.name}: a Revive token only you can use`); }
  if (/^greek ?champion$/i.test(hero.heroClass || '')) {
    const n = 1 + Math.floor(Math.random() * 6), revived = n >= (skill(hero, 'Hidden Support') ? 3 : 4);
    if (revived) patch.fortuneReviveToken = true;
    log.push(`${patch.currentFavor} Favor. Divine Blood rolled ${n}: ${revived ? 'a Revive token only you can use' : 'no Revive token'}`);
  }
  if (isStrikeHero(hero)) {
    // Unused Team Ability cards are discarded, and 1 new card is drawn: 1-3 Standard, 4-6 from the Hero's Faction.
    const die = 1 + Math.floor(Math.random() * 6), own = TEAM_DECK[hero.selectedFaction?.name];
    Object.assign(patch, { deckCards: [], deckDraw: null, teamDue: 1, teamFrom: die > 3 && own ? own : 'team' });
    log.push(`Team Ability rolled ${die}: a ${die > 3 && own ? hero.selectedFaction.name : 'Standard'} card. Draw it on your Hero page`);
    if (/Weapon of War/.test((hero.selectedClassCard || hero.classCard)?.description || '')) remind.push('Choose your Weapon of War on your Hero page.');
    if (Object.values(hero.gear || {}).some((i) => i?.name === 'Pathfinder Harness')) remind.push('Pathfinder Harness: gain any 2 Side Bag Tokens (Whiskey, Bandages or Shatter).');
  }
  const teamDeck = teamDeckOf(hero);
  if (teamDeck) {
    const due = (hero.selectedClassCard || hero.classCard)?.name === 'Expedition Leader' ? 2 : 1;
    Object.assign(patch, { deckCards: [], deckDraw: null, teamDue: due, teamFrom: teamDeck });
    log.push(`${due} Team Ability card${due > 1 ? 's' : ''}. Draw ${due > 1 ? 'them' : 'it'} on your Hero page`);
    if (patch.currentAmbition) log.push(`${patch.currentAmbition} Ambition`);
  }
  for (const c of deckOf(hero)) if (c.passive && /at the start of each Adventure/i.test(c.text)) remind.push(`${c.name}: ${c.text}`);
  if (curseOf(hero)?.name === 'Zombie Hero') remind.push('Rotting Body: roll a D6 (no Grit). On 1 or 2, lose 1 Sanity permanently. On 3, lose 1 Health permanently.');

  const maxHealth = Number(next.maxHealth ?? next.health ?? 10);
  let health = Number(next.currentHealth ?? maxHealth);
  if (hero.fortuneTellerPath === 'fortune') { health = Math.min(health, Math.ceil(maxHealth / 2)); log.push('Path of Fortune: starts at half Health'); }
  if (has(hero, 'Flagellant') && Number(hero.currentCorruption)) { health = Math.max(0, health - Number(hero.currentCorruption)); log.push(`Flagellant: ${hero.currentCorruption} Wounds`); }
  if (health !== Number(next.currentHealth ?? maxHealth)) patch.currentHealth = health;

  for (const name of ['Addiction', 'Alcoholism']) {
    const c = activeConditions(hero).find((x) => x.name === name);
    if (c) remind.push(`${name}: ${c.effectText}`);
  }
  for (const c of conditions.temporary) if (c?.remind) remind.push(`${c.name}: ${c.effectText}`);
  for (const s of hero.upgradeTree || []) if (/(at the start of|start|starts?) (every|each|all) Adventure/i.test(s?.description || '') && !/^(Hushed Whispers|Renown|Pure of Heart|A Watchful Eye|Vested Interest|Champion of Olympus)$/.test(s.name))
    remind.push(`${s.name}: ${s.description}`);
  const card = hero.selectedClassCard || hero.classCard;
  if (/start every Adventure with/i.test(card?.description || '') && !/Max Grit/i.test(card.description)) remind.push(`${card.name}: ${card.description}`);
  for (const a2 of [].concat(hero.abilities || [])) if (typeof a2 === 'string' && /at the start of every Adventure/i.test(a2)) remind.push(a2);
  // A Bounty Poster is for one Adventure. An older one is marked as over, never thrown away: it may still be owed.
  if ((hero.inventory || []).some((it) => it?.bounty)) patch.inventory = hero.inventory
    .map((it) => (it?.bounty ? { ...it, bounty: { ...it.bounty, ...(it.bounty.active ? { over: true } : { active: true }) } } : it));

  // Max Health and Sanity are already in this patch, so updateHero must not add them again.
  patch.poolsDone = true;
  if (!hero.startingBagChoice) {
    const existing = hero.sidebags?.items?.find(t=>t.id?.startsWith?.('starting-'));
    if (existing) patch.startingBagChoice = existing.name;
    else patch.startingBagDue = id;
  }
  return { patch, log, remind };
}

/** Results and Town effects that end with the Adventure. */
const DEPUTY = 'deputized_cunning_plus1';
/** success: true when the Mission was completed, 'failed' when it was lost, false when it was only stopped. */
export function endAdventure(hero, random = Math.random, success = false) {
  // Liberation Army Strike Team: +1 Sanity after a win, 2 lost after a failure.
  const mind = factionOf(hero)?.endSanity?.[success === true ? 'success' : success];
  if (mind) {
    const maxSanity = Math.max(1, Number(hero.maxSanity || 10) + mind), before = { maxSanity, currentSanity: mind > 0 ? Number(hero.currentSanity ?? maxSanity) + mind : Math.min(maxSanity, Number(hero.currentSanity ?? maxSanity)) };
    const { patch, log } = settle({ ...hero, ...before }, random, success);
    return { patch: { ...before, ...patch }, log: [...log, `Will to Fight: ${mind > 0 ? '+' : ''}${mind} Sanity`] };
  }
  const calm = changeBack(hero), gain = factionOf(hero)?.endHealth?.[success === true ? 'success' : success];
  if (calm || gain) {
    const next = { ...hero, ...calm }, max = Math.max(1, Number(next.maxHealth || 10) + (gain || 0));
    const before = { ...calm, ...(gain ? { maxHealth: max, currentHealth: gain > 0 ? Number(next.currentHealth ?? max) + gain : Math.min(max, Number(next.currentHealth ?? max)) } : {}) };
    const { patch, log } = settle({ ...hero, ...before }, random, success);
    return { patch: { ...before, ...patch }, log: [...log, ...(calm ? [`No longer a ${curseOf(hero).name}`] : []), ...(gain ? [`Reason to Fight: ${gain > 0 ? '+' : ''}${gain} Health`] : [])] };
  }
  return settle(hero, random, success);
}
function settle(hero, random, success) {
  const ended = Object.values(normalizeConditionsObject(hero.conditions)).flat().filter((c) => c && !c.removed && untilEnd(c));
  const patch = { ...stripOneShot(hero) };
  Object.assign(patch, endAllies({ ...hero, ...patch }, success === true));
  // Heroic Efforts: a Hero that failed the last Mission may draw a card at the start of the next.
  if (success === 'failed') patch.failedLast = true; else if (success === true && hero.failedLast) patch.failedLast = false;
  Object.assign(patch, passingMarkers(hero));
  if (ended.length) Object.assign(patch, withPools(hero, { conditions: keep(hero.conditions, untilEnd) }));
  // "For the next 2 Adventures": one fewer left.
  const left = normalizeConditionsObject(patch.conditions ?? hero.conditions);
  if (left.temporary.some((c) => c?.adventuresLeft > 1)) patch.conditions = { ...left, temporary: left.temporary.map((c) => (c?.adventuresLeft > 1 ? { ...c, adventuresLeft: c.adventuresLeft - 1 } : c)) };
  if (isStrikeHero(hero) || teamDeckOf(hero)) Object.assign(patch, { deckCards: [], deckDraw: null, teamDue: 0 });
  if (hero.fortuneReviveToken && (factionOf(hero)?.revive || /^greek ?champion$/i.test(hero.heroClass || ''))) patch.fortuneReviveToken = false;
  if (hero.fortuneTellerPath) Object.assign(patch, { fortuneTellerPath: null, fortuneReviveToken: false });
  const log = ended.map((c) => c.name);
  // Deputized: roll a D6 at the end of each Adventure. On 1 to 3 the badge is gone.
  if (Object.values(normalizeConditionsObject(hero.conditions)).flat().some((c) => c?.id === DEPUTY)) {
    const die = 1 + Math.floor(random() * 6);
    if (die <= 3) {
      patch.conditions = keep(patch.conditions ?? hero.conditions, (c) => c?.id === DEPUTY);
      patch.keywords = (hero.keywords || []).filter((k) => k !== 'Law');
    }
    log.push(`Deputized: rolled ${die}, ${die <= 3 ? 'you are no longer a Deputy' : 'you stay a Deputy'}`);
  }
  return { patch, log };
}

/** One patch per hero that has something ending, for battle.commit or updateHero. */
export const endPatches = (posse) => posse.map((h) => ({ id: h.id || h.localId, ...endAdventure(h).patch }))
  .filter((p) => Object.keys(p).length > 1);
