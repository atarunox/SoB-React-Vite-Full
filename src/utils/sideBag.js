// Side Bag Tokens: what an item puts in the bag, and the bag after a change.
// What a token item puts in the Side Bag. Shops write this three ways; the
// printed line ("Gain 1 Whiskey Token") names the token for Scavenger Rot Gut.
export function tokenGrant(item) {
  for (const line of [].concat(item?.effects || [], item?.effect || [])) {
    const m = typeof line === 'string' && line.match(/^Gain (\d+) (.+?) Tokens?\b/i);
    if (m) return { type: m[2], amount: Number(m[1]) };
  }
  const g = item?.grantsToken;
  if (g) return typeof g === 'string' ? { type: g, amount: 1 } : { ...g, amount: Number(g.amount ?? g.qty) || 1 };
  return item?.category === 'TokenPurchase' ? { type: item.name || 'Token', amount: 1 } : null;
}

export function nextSideBag(hero, tokenType, addAmount) {
  const sb = hero?.sidebags;
  const base = (sb && typeof sb === 'object' && !Array.isArray(sb))
    ? sb : { capacity: 6, items: [] };
  const capacity = Number.isFinite(base.capacity) ? base.capacity : 6;
  const items = Array.isArray(base.items) ? base.items.map(i => ({ ...i })) : [];
  const delta = Number(addAmount || 0);

  // Also merge from legacy flat sideBag if present and items is empty
  if (items.length === 0) {
    const legacy = hero?.sideBag || hero?.sideBagTokens;
    if (legacy && typeof legacy === 'object' && !Array.isArray(legacy)) {
      for (const [name, count] of Object.entries(legacy)) {
        const qty = Math.max(0, Number(count) || 0);
        if (qty > 0 && name) items.push({ id: `token_${Date.now()}_${name}`, name, qty });
      }
    }
  }

  const idx = items.findIndex(i => (i.name || '').toLowerCase() === (tokenType || '').toLowerCase());
  if (idx >= 0) {
    const newQty = Math.max(0, (items[idx].qty ?? 1) + delta);
    if (newQty <= 0) {
      items.splice(idx, 1);
    } else {
      items[idx] = { ...items[idx], qty: newQty };
    }
  } else if (delta > 0) {
    items.push({ id: `token_${Date.now()}_${tokenType}`, name: tokenType, qty: delta });
  }

  return { capacity, items };
}
