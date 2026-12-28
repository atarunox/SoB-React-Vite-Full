// Hexcrawl Towns: which Locations each one has, and paying to build new ones.
// A Town in `overland.towns` is { destroyed, type, trait, locations, builds, built, fund }:
//   locations  shop ids, or null while the Town has not been set up
//   builds     new Locations that still need their roll: [{ id, day, due, target, paid }]
//   built      Locations the Posse built, which are cheaper for them
//   fund       Gold given and not spent yet: { <hero id>: { name, gold } }
import { TOWN_LIMITS, TOWNS } from '../data/hexcrawl/overlandMap.js';
import { TOWN_TYPES } from '../data/townTypes.js';
import { overlandOf, siteAt } from './overland.js';

/** The D12 Town Location chart. */
export const LOCATIONS = ['generalStore', 'frontierOutpost', 'church', 'docsOffice', 'saloon', 'blacksmith', 'sheriffsOffice', 'gamblingHall', 'streetMarket', 'smugglersDen', 'mutantQuarter', 'indianTradingPost'];
/** The Town Build chart: what to invest in a Size 4, 6 or 8 Town, and the 2D6 roll that keeps it open. */
export const BUILD_CHART = [[1000, 1500, 2000, 12], [2000, 3000, 4000, 10], [3000, 4500, 6000, 8], [4000, 6000, 8000, 6], [5000, 7500, 10000, 4], [6000, 9000, 12000, 3]];
export const limitsOf = (n) => TOWN_LIMITS[n] || { kind: 'Town', max: 8, always: [] };
export const townState = (ov, n) => ({ destroyed: false, type: null, trait: null, locations: null, builds: [], built: [], fund: {}, ...(ov?.towns?.[n] || {}) });
export const changeTown = (ov, n, patch) => ({ ...ov, towns: { ...ov.towns, [n]: { ...townState(ov, n), ...patch } } });
export const sizeOf = (count) => (count <= 4 ? 4 : count <= 6 ? 6 : 8);
/** Prices for the next Location. One that makes the Town bigger costs what the bigger Town costs. */
export const buildPrices = (town) => { const col = { 4: 0, 6: 1, 8: 2 }[sizeOf((town.locations?.length || 0) + 1)]; return BUILD_CHART.map((row) => ({ price: row[col], target: row[3] })); };

const never = (town) => [...(TOWN_TYPES[town.type]?.never || []), ...(town.trait === 24 ? ['mutantQuarter'] : []), ...(town.trait === 61 ? ['smugglersDen'] : [])];
export const canHave = (town) => LOCATIONS.filter((id) => !never(town).includes(id));
export const canBuild = (n, town) => (town.locations && !town.destroyed && town.locations.length < limitsOf(n).max ? canHave(town).filter((id) => !town.locations.includes(id)) : []);

/** Town Set Up: a D8 for how many Locations, then that many different ones. */
export function rollLocations(n, town, random = Math.random) {
  const { max, always } = limitsOf(n), must = [...new Set([...always, ...(TOWN_TYPES[town.type]?.always || []), ...(town.trait === 33 ? ['church'] : [])])].slice(0, max);
  const count = Math.max(must.length, Math.min(max, 1 + Math.floor(random() * 8))), left = canHave(town).filter((id) => !must.includes(id)), out = [...must];
  while (out.length < count && left.length) out.push(...left.splice(Math.floor(random() * left.length), 1));
  return out;
}

/** Locations gone for good. A Town without any is Destroyed. */
export function loseLocations(ov, n, ids) {
  const t = townState(ov, n), keep = (id) => !ids.includes(id);
  if (!t.locations) return ov;
  const locations = t.locations.filter(keep);
  return changeTown(ov, n, { locations, builds: t.builds.filter((b) => keep(b.id)), built: t.built.filter(keep), destroyed: t.destroyed || !locations.length });
}

/* ---------------- The building fund ---------------- */
export const fundTotal = (town) => Object.values(town.fund).reduce((n, g) => n + g.gold, 0);
/** For commitInventory: the Hero's Gold and the fund change together. A negative amount takes it back. */
export function donation(hero, id, state, n, amount, name) {
  const ov = overlandOf(state), town = townState(ov, n), given = town.fund[id]?.gold || 0, gold = Number(hero?.gold) || 0;
  if (!hero || !id || !Number.isInteger(amount) || !amount || amount > gold || given + amount < 0 || mapTown(state)?.n !== n || town.destroyed) return null;
  const { [id]: _, ...others } = town.fund, left = given + amount;
  return { heroes: [{ gold: gold - amount }], town: { overland: changeTown(ov, n, { fund: left ? { ...others, [id]: { name, gold: left } } : others }) } };
}
/** Spends `price` of the fund on a new Location. What each Hero gave shrinks in proportion. */
export function buildLocation(ov, n, id, price) {
  const town = townState(ov, n), row = buildPrices(town).find((r) => r.price === price), total = fundTotal(town);
  if (!row || total < price || !canBuild(n, town).includes(id)) return null;
  const givers = Object.entries(town.fund).map(([h, g]) => [h, { ...g, gold: Math.floor((g.gold * (total - price)) / total) }]);
  let odd = total - price - givers.reduce((s, [, g]) => s + g.gold, 0);
  for (const [h, g] of givers) if (odd > 0 && g.gold < town.fund[h].gold) { g.gold += 1; odd -= 1; }
  return changeTown(ov, n, { fund: Object.fromEntries(givers.filter(([, g]) => g.gold > 0)), locations: [...town.locations, id], builds: [...town.builds, { id, day: ov.day, due: ov.day + 7, target: row.target, paid: price }] });
}
/** The 2D6 roll after 7 days. Null when it was rolled already. */
export function settleBuild(ov, n, id, roll) {
  const town = townState(ov, n), b = town.builds.find((x) => x.id === id);
  if (!b || ov.day < b.due) return null;
  return roll >= b.target ? changeTown(ov, n, { builds: town.builds.filter((x) => x !== b), built: [...town.built, id] }) : loseLocations(ov, n, [id]);
}
export const dueBuilds = (ov) => TOWNS.flatMap((t) => townState(ov, t.n).builds.filter((b) => ov.day >= b.due).map((b) => ({ ...b, town: t })));

/** The Town on the map the Posse is staying in: { n, name, ... , town }, or null. */
export function mapTown(state) {
  if (!state?.overland?.party || state.overland.off || state.active) return null;
  const site = siteAt(state.overland.party);
  return site?.kind === 'town' ? { ...site, town: townState(state.overland, site.n) } : null;
}
