// The Trederran Camp: what is saved, what things cost, and who may use them. Nothing here rolls dice or saves.
// adventure.camp = { size, levels, built, upgrades, wrecked, damage, funds, store, stay }. It outlasts every Adventure.
//   stay = { n, phase: 'event' | 'visit' | 'night' | 'over', day, track, event, flags, today, used, visits, leveled, log }
import { ALLY_FACTIONS, CAMP_ENTRIES, CAMP_LOCATIONS, campEntry, campLocation } from '../data/trederranCamp.js';
import { MISSIONS } from '../data/missions.js';
import { appendPermanent, normalizeConditionsObject } from './mergeConditions.js';
import { sameSavedValue } from './sameSavedValue.js';
import { applyUpgrade, canAttach } from './upgradeSlots.js';
import { cardIdOf, isRealItem, newItem } from './items.js';

const num = (v) => Number(v) || 0;
export const ROMAN = ['', 'I', 'II', 'III', 'IV'];
export const RESOURCES = ['gold', 'darkStone', 'grit'];
export const isTrederran = (hero) => /^trederran/i.test(String(hero?.heroClass || '').trim());
const roleOf = (hero) => /^trederran\s*-\s*(sergeant|engineer|legionnaire|specialist)$/i.exec(String(hero?.heroClass || '').trim())?.[1].toLowerCase() || null;
const idOf = (h) => h?.id || h?.localId;

export function campOf(adventure) {
  // Preview stays used the Overland Map. Read that form only until the first
  // shared Camp write. An old visit or Daily Event must not be taken twice.
  const old = adventure?.overland?.camp;
  let c = adventure?.camp;
  if (!c && old) {
    const visits = {};
    for (const [id,name] of Object.entries(old.visits || {})) {
      const location=CAMP_LOCATIONS.find(l=>l.name===name);
      if(location) visits[id]=location.id;
    }
    c={stay:{n:1,phase:old.ended?'over':old.event?'visit':'event',
      day:1+(old.night||0),track:moveTrack(0,old.night||0),event:old.event||null,visits}};
  }
  c ||= {};
  return { size: 4, levels: {}, built: [], upgrades: [], wrecked: {}, damage: {}, funds: {}, ...c, store: { gold: 0, darkStone: 0, items: [], ...c.store },
    stay: { n: 0, phase: 'over', day: 0, track: 0, event: null, flags: {}, today: {}, used: {}, visits: {}, leveled: [], log: [], ...c.stay } };
}
export const levelOf = (camp, id) => num(camp.levels[id]) || 1;
export const has = (camp, id) => camp.upgrades.includes('camp_' + id);
export const unlocked = (camp, id) => !campLocation(id)?.locked || camp.built.includes(id);
/** Unlocked and not Wrecked: what a Random Camp Location can be. */
export const standing = (camp) => CAMP_LOCATIONS.map((l) => l.id).filter((id) => unlocked(camp, id) && !camp.wrecked[id]);
/** Why a Location cannot be visited, or null. */
export function closed(camp, id) {
  if (!unlocked(camp, id)) return 'Locked. Build it at the Expedition Supplies.';
  if (camp.wrecked[id]) return 'Wrecked. Repair it at the start of a later Camp Stay.';
  return camp.stay.flags['shut_' + id] ? 'Closed for the rest of this Camp Stay.' : null;
}

/* ---------------- What the Camp gives every Hero ---------------- */
export const BONUS_ID = 'trederran_camp';
export function campBonus(camp, hero) {
  const effects = {}, start = {}, own = isTrederran(hero), at = (id, n) => levelOf(camp, id) >= n;
  const add = (to, k, n) => { to[k] = (to[k] || 0) + n; };
  if (at('fieldHospital', 2)) { add(effects, 'Health', 1); add(effects, 'Sanity', 1); }
  if (at('fieldHospital', 3)) add(effects, 'Health', 2);
  if (at('fieldHospital', 4)) add(effects, 'Max Corruption', 1);
  if (at('warDepot', 2)) add(effects, 'Max Corruption', 1);
  if (at('warDepot', 3)) add(effects, 'Health', 2);
  if (at('warDepot', 4)) add(effects, 'Grit', 1);
  if (at('commandPost', 2)) { add(start, 'strike', 1); if (own) add(effects, 'Sanity', 1); }
  if (at('commandPost', 3) && own) add(effects, 'Max Strike', 1);
  if (at('commandPost', 4)) { add(start, 'grit', 1); if (own) add(effects, 'Grit', 1); }
  if (at('expeditionSupplies', 3)) start.gritOn5 = true;
  if (has(camp, 'growing')) add(effects, 'Sanity', 2);
  if (has(camp, 'thriving')) add(effects, 'Health', 2);
  if (has(camp, 'legendary')) { add(effects, 'Grit', 1); add(start, 'grit', 1); }
  if (has(camp, 'belt_clips')) add(effects, 'Side Bag', 1);
  const text = [...Object.entries(effects).map(([k, n]) => `+${n} ${{ Grit: 'Max Grit', 'Max Corruption': 'Corruption Resistance', 'Side Bag': 'Side Bag Capacity' }[k] || k}`),
    start.strike && `Start each Adventure with ${start.strike} extra Strike`, start.grit && `Start each Adventure and Camp Stay with ${start.grit} extra Grit`, start.gritOn5 && 'Recover a Grit on 5+ at the start of each Adventure',
    at('campfire', 4) && 'Ignore the first failed Hold Back the Darkness roll in each Adventure', own && has(camp, 'reclamation') && 'Nothing Here Scavenge cards: 1 Dark Stone on 4+'].filter(Boolean);
  return text.length ? { effects, start, text: text.join('. ') + '.' } : null;
}
/** The Hero's own copy of the Camp bonuses, or null when it is already right. */
export function bonusPatch(hero, camp) {
  const bonus = campBonus(camp, hero), all = normalizeConditionsObject(hero.conditions), old = all.permanent.find((c) => c?.id === BONUS_ID);
  const next = bonus && { id: BONUS_ID, name: 'Trederran Camp', type: 'Permanent', source: 'Trederran Camp', pools: true, effects: bonus.effects, start: bonus.start, text: bonus.text, effectText: bonus.text };
  if (!old && !next) return null;
  if (old && next && sameSavedValue(old, next)) return null;
  return { conditions: { ...all, permanent: [...all.permanent.filter((c) => c?.id !== BONUS_ID), ...(next ? [next] : [])] } };
}

/* ---------------- Prices, Levels and Camp Upgrades ---------------- */
const times = (cost, n) => Object.fromEntries(RESOURCES.filter((k) => cost?.[k]).map((k) => [k, cost[k] * n]));
export function priceOf(entry, camp) {
  const cost = times(entry.cost, entry.cost?.each ? camp.size : 1), today = camp.stay.today;
  if (!cost.gold) return cost;
  if (entry.token === 'Whiskey' && has(camp, 'distillery')) cost.gold = 25;
  if (entry.token && entry.at === 'expeditionSupplies' && levelOf(camp, entry.at) >= 3) cost.gold = Math.max(0, cost.gold - 10);
  if (today.price > 0) cost.gold += today.price;
  if (today.price < 0) cost.gold = Math.max(Math.min(25, cost.gold), cost.gold + today.price);
  if (today.depot && entry.at === 'warDepot' && entry.upgrade) cost.gold = Math.max(0, cost.gold + today.depot);
  return cost;
}
export const costText = (cost) => (cost?.rolled ? cost.rolled : [cost?.gold > 0 && '$' + cost.gold.toLocaleString('en-US'), cost?.darkStone > 0 && `${cost.darkStone} Dark Stone`, cost?.grit > 0 && `${cost.grit} Grit`].filter(Boolean).join(' + ') || 'Free');
/** What the next Level of a Location costs, or null at Level IV. */
export function levelCost(camp, id) {
  const next = levelOf(camp, id) + 1, cost = campLocation(id)?.levels[next];
  if (!cost) return null;
  return times(cost.gold && id !== 'expeditionSupplies' && levelOf(camp, 'expeditionSupplies') >= 4 ? { gold: cost.gold - 150 } : cost, camp.size);
}
export const FIELD = { gold: 'gold', darkStone: 'darkStone', grit: 'currentGrit' };
const paidUp = (fund, cost) => RESOURCES.every((k) => num(fund?.[k]) >= num(cost[k]));
/** Levels up every Location that is paid for: once per Camp Stay each. */
export function settle(camp) {
  let next = camp;
  for (const { id } of CAMP_LOCATIONS) {
    const cost = levelCost(next, id), key = 'level_' + id;
    if (!cost || !next.funds[key] || !paidUp(next.funds[key], cost) || next.stay.leveled.includes(id) || next.stay.flags.noBuild || !unlocked(next, id)) continue;
    const left = Object.fromEntries(RESOURCES.map((k) => [k, num(next.funds[key][k]) - num(cost[k])]).filter(([, n]) => n > 0));
    next = { ...next, levels: { ...next.levels, [id]: levelOf(next, id) + 1 }, funds: { ...next.funds, [key]: left }, stay: { ...next.stay, leveled: [...next.stay.leveled, id] } };
  }
  return next;
}
export const addFund = (camp, key, patch) => settle({ ...camp, funds: { ...camp.funds, [key]: Object.fromEntries(RESOURCES.map((k) => [k, num(camp.funds[key]?.[k]) + num(patch[k])]).filter(([, n]) => n > 0)) } });
/** One Hero pays toward a Level or a Camp Upgrade. Null when it cannot be done. */
export function payInto(hero, camp, key, amount) {
  const entry = campEntry(key), id = key.replace('level_', ''), cost = entry ? priceOf(entry, camp) : levelCost(camp, id);
  if (!cost || (entry ? campBlock(entry, camp) : camp.stay.flags.noBuild && 'closed')) return null;
  const kind = RESOURCES.find((k) => cost[k]), due = kind ? cost[kind] - num(camp.funds[key]?.[kind]) : 0, pay = Math.min(due, Math.floor(num(amount)));
  if (kind && (!(pay > 0) || num(hero[FIELD[kind]]) < pay)) return null;
  const next = kind ? addFund(camp, key, { [kind]: pay }) : camp;
  return { hero: kind ? { [FIELD[kind]]: num(hero[FIELD[kind]]) - pay } : {}, camp: entry && paidUp(next.funds[key], cost) ? finish(next, entry) : next };
}
const finish = (camp, entry) => ({ ...camp, funds: Object.fromEntries(Object.entries(camp.funds).filter(([k]) => k !== entry.id)), upgrades: [...camp.upgrades, entry.id], ...(entry.unlocks && { built: [...camp.built, entry.unlocks] }) });
function campBlock(entry, camp) {
  if (camp.upgrades.includes(entry.id)) return 'Done.';
  if (entry.unlocks && camp.stay.flags.noBuild) return 'Comms Blackout: nothing can be Unlocked this Camp Stay.';
  if (levelOf(camp, entry.at) < (entry.level || 1)) return `Needs ${campLocation(entry.at).name} Level ${ROMAN[entry.level]}.`;
  if (!entry.needsLevel) return null;
  const [who, n] = entry.needsLevel, fits = CAMP_LOCATIONS.map(({ id }) => unlocked(camp, id) && levelOf(camp, id) >= n);
  return (who === 'any' ? fits.some(Boolean) : fits.every(Boolean)) ? null : `Needs ${who === 'any' ? 'one Location' : 'every Location'} at Level ${ROMAN[n]} or higher.`;
}

/* ---------------- What a Hero may use ---------------- */
const permanents = (hero) => normalizeConditionsObject(hero?.conditions).permanent;
export const knows = (hero, id) => permanents(hero).some((c) => c?.camp === 'camp_' + id && !c.removed);
export const alliesHired = (hero) => permanents(hero).filter((c) => c?.campAlly && !c.removed);
export const honorOf = (hero) => permanents(hero).find((c) => c?.campHonor && !c.removed) || null;
const owned = (hero) => [...Object.values(hero?.gear || {}), ...(hero?.inventory || [])].filter(isRealItem);
export function useKey(entry, heroId, camp) {
  return [entry.group || entry.id, entry.shared ? 'all' : heroId, entry.limit === 'day' && 'day' + camp.stay.day].filter(Boolean).join(':');
}
export function limitOf(entry, hero, camp) {
  if (!entry.limit || (entry.run === 'surgery' && levelOf(camp, 'fieldHospital') >= 3)) return Infinity;
  if (entry.group === 'cult' && knows(hero, 'gear_head')) return levelOf(camp, 'commandPost');
  return Number.isInteger(entry.limit) ? entry.limit : 1;
}
/** Hiring costs $100 less for a Kharkarus Konfederacy Hero. */
export function heroPrice(entry, hero, camp) {
  const cost = priceOf(entry, camp);
  return entry.kind === 'ally' && hero?.selectedFaction?.name === 'Kharkarus Konfederacy' ? { ...cost, gold: Math.max(0, cost.gold - 100) } : cost;
}
/** Why this Hero cannot use an entry now, or null. */
export function blocked(entry, hero, camp) {
  if (entry.kind === 'camp') return campBlock(entry, camp);
  if (levelOf(camp, entry.at) < (entry.level || 1)) return `Needs ${campLocation(entry.at).name} Level ${ROMAN[entry.level]}.`;
  if (entry.only && !(isTrederran(hero) && entry.only.includes(hero.selectedFaction?.name))) return `${entry.only.join(' or ')} only.`;
  if (entry.role && roleOf(hero) !== entry.role.toLowerCase()) return `Trederran - ${entry.role} only.`;
  if (entry.tab === 'Strategic Support' && camp.stay.flags.noSupport) return 'Stay Quiet: not during this Camp Stay.';
  if (entry.kind === 'ability' && (entry.weapon ? (hero.warUnlocked || []).includes(entry.weapon) : knows(hero, entry.id.slice(5))) && !entry.removable) return 'You have this.';
  if (entry.kind === 'honor' && honorOf(hero)) return honorOf(hero).camp === entry.id ? 'You have this.' : 'Limit 1 Campaign Honor.';
  if (entry.kind === 'ally') {
    if (!isTrederran(hero)) return 'Only a Trederran Hero can hire them.';
    if (alliesHired(hero).length >= (hero.selectedFaction?.name === 'Kharkarus Konfederacy' ? 4 : 3)) return 'You have the most Allies you may hire.';
  }
  if (entry.unique && owned(hero).some((i) => cardIdOf(i) === (entry.item || entry.upgrade).id || (i.upgrades || []).some((u) => cardIdOf(u.card || u) === entry.upgrade?.id))) return 'Limit 1.';
  if (entry.needs && !owned(hero).some((i) => i.name === entry.needs)) return `You need a ${entry.needs}.`;
  if (num(camp.stay.used[useKey(entry, idOf(hero), camp)]) >= limitOf(entry, hero, camp)) return entry.limit === 'day' ? 'Used today.' : 'Used this Camp Stay.';
  if (entry.upgrade && !attachPlaces(hero, entry.upgrade).length) return 'You have no Item with room for it.';
  if (entry.run === 'cleanse' && !num(hero.currentCorruption)) return 'You have no Corruption Points.';
  return null;
}
export const canPay = (hero, cost) => RESOURCES.every((k) => num(hero?.[FIELD[k]]) >= num(cost?.[k]));

/* ---------------- Buying ---------------- */
/** Items an Upgrade fits on, with the Weapons of War left in Camp. */
export const attachPlaces = (hero, upgrade) => [...new Map([...owned(hero), ...Object.values(hero?.warStore || {}).filter(isRealItem)].map((i) => [i.id, i])).values()].filter((i) => canAttach(upgrade, i, hero));
export function attachHere(hero, card, itemId) {
  const target = attachPlaces(hero, card).find((i) => i.id === itemId);
  if (!target) return null;
  const weapon = [target.slot, ...(target.tags || [])].includes('Hand Weapon');
  const up = newItem(card.id === 'camp_grip' && weapon ? { ...card, mods: { Combat: 1 } } : card), put = (i) => (isRealItem(i) && i.id === itemId ? applyUpgrade(i, up) : i);
  const all = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, i]) => [k, put(i)]));
  return { gear: all(hero.gear), inventory: (hero.inventory || []).map(put), ...(hero.warStore ? { warStore: all(hero.warStore) } : {}) };
}
export const forGood = (entry, extra = {}) => ({ id: entry.id, camp: entry.id, ...(entry.kind === 'honor' && { campHonor: true }), name: entry.name, type: 'Permanent', source: 'Trederran Camp', pools: true, effects: entry.effects || {}, ...(entry.start && { start: entry.start }), text: entry.text.join(' '), effectText: entry.text.join(' '), ...extra });
export const forNext = (entry, uid, extra = {}) => ({ id: uid, camp: entry.id, name: entry.name, type: 'Temporary', temporary: true, duration: 'nextAdventure', source: 'Trederran Camp', effects: entry.effects || {}, ...(entry.start && { start: entry.start }),
  ...(entry.id === 'camp_stimm_foothold' && { rules: { skillDiceDelta: 1 } }), ...(entry.stimm && { stimm: true }), text: entry.text.join(' '), effectText: entry.text.join(' '), ...extra });
export function allyFor(entry, hero, uid) {
  const f = ALLY_FACTIONS[hero.selectedFaction?.name] || {}, note = [f.all, f[entry.name]].filter(Boolean).join(' ');
  return { id: uid, campAlly: entry.name, name: 'Ally: ' + entry.name, type: 'Permanent', source: 'Trederran Camp', effects: {}, text: [entry.text[0], note && `${hero.selectedFaction.name}, if it is an Advanced Ally: ${note}`].filter(Boolean).join(' '), effectText: [entry.text[0], note && `Advanced: ${note}`].filter(Boolean).join(' ') };
}
export const learnPatch = (hero, entry, extra) => (entry.weapon ? { warUnlocked: [...(hero.warUnlocked || []), entry.weapon] } : { conditions: appendPermanent(hero.conditions, forGood(entry, extra)) });
/** Takes the price from the Hero and counts the use. Null when either is not possible any more. */
export function charge(hero, camp, entry, cost = heroPrice(entry, hero, camp)) {
  const at = camp.stay.visits[idOf(hero)];
  if (camp.stay.phase !== 'visit' || at !== entry.at || closed(camp, entry.at) || blocked(entry, hero, camp) || !canPay(hero, cost)) return null;
  const key = useKey(entry, idOf(hero), camp);
  return { hero: Object.fromEntries(RESOURCES.filter((k) => cost[k]).map((k) => [FIELD[k], num(hero[FIELD[k]]) - cost[k]])),
    camp: entry.limit ? { ...camp, stay: { ...camp.stay, used: { ...camp.stay.used, [key]: num(camp.stay.used[key]) + 1 } } } : camp };
}

/* ---------------- The Camp Stay ---------------- */
const SPACES = ['000', '00', '0'];
export const spaceName = (track) => (track <= 0 ? SPACES[Math.max(0, track + 2)] : String(track));
export const moveTrack = (track, n) => Math.max(-2, Math.min(8, track + n));
export function startStay(camp) {
  const fire = levelOf(camp, 'campfire'), stay = { n: camp.stay.n + 1, phase: 'event', day: 1, track: fire >= 3 ? -2 : fire === 2 ? -1 : 0, event: null, flags: {}, today: {}, used: {}, visits: {}, leveled: [], log: [] };
  return settle({ ...camp, damage: {}, stay });
}
export const nextDay = (camp) => ({ ...camp, stay: { ...camp.stay, phase: 'event', day: camp.stay.day + 1, event: null, today: {}, visits: {} } });
/** All Damage goes away. Wrecked Locations stay Wrecked. */
export const endStay = (camp) => ({ ...camp, damage: {}, stay: { ...camp.stay, phase: 'over', visits: {}, today: {} } });
export const repairCost = (camp) => 150 * camp.size;
/** Only at the start of a Camp Stay after the one it was Wrecked in. */
export const canRepair = (camp, id) => !!camp.wrecked[id] && camp.stay.phase === 'event' && camp.stay.day === 1 && camp.wrecked[id] < camp.stay.n;

/** What the dice for the Dark of Night do: { over, hazards, used } */
export function nightResult(camp, dice) {
  const used = {}, left = [...dice], drop = () => { left.splice(left.indexOf(1), 1); }, notes = [];
  if (has(camp, 'legendary') && left.includes(1)) { drop(); notes.push('Legendary Camp: the first 1 is ignored.'); }
  if (has(camp, 'thriving') && left.includes(1) && !camp.stay.flags.oneIgnored) { drop(); used.oneIgnored = true; notes.push('Thriving Camp: a 1 is ignored.'); }
  let hazards = [1, 2, 3, 4, 5, 6].filter((n) => left.filter((d) => d === n).length >= 2);
  if (hazards.length && has(camp, 'growing') && !camp.stay.flags.doublesIgnored) { used.doublesIgnored = true; const first = hazards.find((h) => left.indexOf(h) === Math.min(...hazards.map((x) => left.indexOf(x)))); hazards = hazards.filter((h) => h !== first); notes.push(`Growing Camp: double ${first}s are ignored.`); }
  if (camp.stay.today.haunted && left.includes(1) && !hazards.includes(1)) { hazards.unshift(1); notes.push('Haunted by the Dead: a 1 counts as double 1s.'); }
  return { over: left.includes(1), hazards, used, notes };
}
/** "Every Camp Location takes 2 Damage", from the last Mission when it was lost. */
export function missionDamage(adventure) {
  const m = adventure?.mission;
  if (!m || adventure.active || m.result !== 'Darkness prevailed' || adventure.camp?.paidMission === m.id) return 0;
  const lose = (MISSIONS.find((x) => x.id === m.card)?.lose || []).map((r) => r?.plain || r?.text || r).join(' ');
  return num(/Every Camp Location takes (\d) Damage/i.exec(lose)?.[1]);
}

/* ---------------- Storage: any Gold, 10 Dark Stone and 5 Weight for each Hero ---------------- */
export const storeRoom = (camp) => ({ darkStone: 10 * camp.size - num(camp.store.darkStone), weight: 5 * camp.size - camp.store.items.reduce((n, i) => n + num(i.weight), 0) });
export function moveStore(hero, camp, what, n) {
  const store = camp.store, amount = Math.floor(num(n)), field = FIELD[what];
  if (!['gold', 'darkStone'].includes(what) || !amount || num(hero[field]) - amount < 0 || num(store[what]) + amount < 0 || (what === 'darkStone' && amount > storeRoom(camp).darkStone)) return null;
  return { hero: { [field]: num(hero[field]) - amount }, camp: { ...camp, store: { ...store, [what]: num(store[what]) + amount } } };
}
export function storeItem(hero, camp, id) {
  const item = (hero.inventory || []).find((i) => i?.id === id);
  if (!item || item.starting || num(item.weight) > storeRoom(camp).weight) return null;
  return { hero: { inventory: hero.inventory.filter((i) => i !== item) }, camp: { ...camp, store: { ...camp.store, items: [...camp.store.items, item] } } };
}
export function takeStored(hero, camp, id) {
  const item = camp.store.items.find((i) => i?.id === id);
  return item ? { hero: { inventory: [...(hero.inventory || []), item] }, camp: { ...camp, store: { ...camp.store, items: camp.store.items.filter((i) => i !== item) } } } : null;
}
export const entriesAt = (id) => CAMP_ENTRIES.filter((e) => e.at === id);
