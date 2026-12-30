import { sameSavedValue } from './sameSavedValue.js';
import { cardIdOf } from './items.js';
import { townRules } from './townTypes.js';
import { purchasePatch } from './serviceLimits.js';

export function transferItem([from,to], selected, item = selected) {
  const inv = from.inventory || [];
  const matches = inv.filter(i=>sameSavedValue(i,selected));
  if (matches.length!==1 || !item.id) return null;
  if (Object.values(from.gear || {}).some(i=>i?.id && i.id===selected.id)) return null;
  if ([...(to.inventory || []),...Object.values(to.gear || {})].some(i=>i?.id===item.id)) return null;
  return {heroes:[{inventory:inv.filter(i=>i!==matches[0])},{inventory:[...(to.inventory || []),item]}]};
}

export function sameTown(view, latest) {
  return (view.townType ?? null)===(latest.townType ?? null) &&
    view.mission?.id===latest.mission?.id && !!view.active===!!latest.active &&
    view.townStockDay===latest.townStockDay;
}

export function offerPrice(o, rules) {
  const listed = Number(o.item.value) || 0;
  // Villages: Rare Offerings, the Moving Sale and Cursed Artifacts.
  if (o.kind==='port') return listed + o.die*100;
  if (o.kind==='moving') return listed || 50;
  if (o.kind==='cursed') return Math.ceil(listed/10)*5;
  return (Number(o.item.value)||0) + (o.kind==='supplies' ? rules.supplyExtra :
    o.kind==='market' ? (rules.printedPrice ? 0 : o.die*25) : 100);
}

export function purchaseOffer(hero, state, id, selected, price, item) {
  const offers = state.townOffers || [];
  const offer = offers.find(o=>o.key===selected.key);
  if (!offer || !sameSavedValue(offer,selected) || (offer.hero && offer.hero!==id) ||
      (hero.rosterStatus ?? 'active')!=='active' || offerPrice(offer,townRules(state))!==price) return null;
  const patch = purchasePatch(hero,{gold:price},h=>({inventory:[...(h.inventory || []),item]}));
  return patch && {heroes:[patch],town:{townOffers:offers.filter(o=>o.key!==offer.key)}};
}

export function shopPurchase(hero,state,cost,gain,options={}) {
  const {key,once,unique,allow,visitKey,limit} = options;
  const counts = state.townVisitCounts || {};
  const used = Number(counts[visitKey]) || 0;
  if (visitKey && used >= limit) return null;
  const bought = state.townBought || [];
  if (once && bought.includes(key)) return null;
  if (unique && [...(hero.inventory || []),...Object.values(hero.gear || {})].some(i=>cardIdOf(i)===unique)) return null;
  if (allow && !allow(hero)) return null;
  const patch = purchasePatch(hero,cost,gain);
  if (!patch) return null;
  const town = {};
  if (visitKey) town.townVisitCounts = {...counts,[visitKey]:used+1};
  if (key && !bought.includes(key)) town.townBought = [...bought,key];
  return {heroes:[patch],...(Object.keys(town).length ? {town} : {})};
}
