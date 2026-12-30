// New heroes may have only the printed base values. Derive a view without
// adding synthetic fields to a saved hero or to the transaction patch.
export function withVitals(hero) {
  const view={...hero};
  for (const [key,stat,alias] of [['health','Health','max_health'],['sanity','Sanity','SanityMax']]) {
    const old=hero[key];
    const nested=old && typeof old==='object';
    const max=hero['max'+stat] ?? hero[alias] ?? (nested ? old.max : old) ??
      hero.stats?.[stat] ?? hero.stats?.[key] ?? hero[stat] ?? 10;
    view['max'+stat]=Number(max);
    view['current'+stat]=Number(hero['current'+stat] ?? (nested ? old.current : undefined) ?? max);
  }
  return view;
}

export function recoverPools(hero, health, sanity) {
  const h = withVitals(hero);
  const up = (now, max, n) => Math.max(Number(now), Math.min(Number(max),
    Number(now) + Math.max(0, Math.floor(Number(n)) || 0)));
  return {currentHealth:up(h.currentHealth,h.maxHealth,health),
    currentSanity:up(h.currentSanity,h.maxSanity,sanity)};
}
