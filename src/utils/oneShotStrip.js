/** Bonus Upgrades are discarded at the end of the Adventure. Abilities end by themselves. Returns a patch, empty when there are none. */
export function stripOneShot(hero) {
  let found = false;
  const clean = (item) => {
    if (!item || typeof item !== 'object') return item;
    if (item.oneShot) { found = true; return null; }
    if (!(item.upgrades || []).some((u) => u?.card?.oneShot)) return item;
    found = true;
    return { ...item, upgrades: item.upgrades.filter((u) => !u?.card?.oneShot) };
  };
  const gear = Object.fromEntries(Object.entries(hero.gear || {}).map(([slot, i]) => [slot, clean(i)]).filter(([, i]) => i !== null));
  const inventory = (hero.inventory || []).map(clean).filter((i) => i !== null);
  const allies = (hero.allies || []).map((a) => (a?.items?.length ? { ...a, items: a.items.map(clean).filter((i) => i !== null) } : a));
  return found ? { gear, inventory, ...(hero.allies ? { allies } : {}) } : {};
}
