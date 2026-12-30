// New heroes may have only the printed base values. Derive a view without
// adding synthetic fields to a saved hero or to the transaction patch.
export function withVitals(hero) {
  const maxHealth = hero.maxHealth ?? hero.health ?? hero.stats?.Health ?? hero.stats?.health ?? hero.Health ?? 10;
  const maxSanity = hero.maxSanity ?? hero.sanity ?? hero.stats?.Sanity ?? hero.stats?.sanity ?? hero.Sanity ?? 10;
  return {...hero, maxHealth, maxSanity,
    currentHealth:hero.currentHealth ?? maxHealth,
    currentSanity:hero.currentSanity ?? maxSanity};
}
