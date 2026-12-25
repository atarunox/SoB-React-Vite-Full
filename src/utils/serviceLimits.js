// Printed limits on Town services: "Limit Once per Visit", "3 times per Visit",
// "Limit Once per Town Stay (All Heroes)".
const WORDS = { once: 1, one: 1, two: 2, twice: 2, three: 3 };

/** { times, scope: 'visit' | 'stay', shared } or null when the service has no limit. */
export function serviceLimit(svc) {
  const text = [svc?.limit, svc?.note, ...(Array.isArray(svc?.tags) ? svc.tags : []), svc?.description, ...[svc?.rules?.text].flat()]
    .filter((x) => typeof x === 'string').join(' | ').replace(/([a-z])([A-Z])/g, '$1 $2');
  const m = text.match(/\b(once|one|two|twice|three|\d+)\b(?: \w+){0,3}? per (?:location )?(visit|town(?: stay)?|stay)\b/i) || text.match(/limit (one) [^|]*? per (visit|town stay)/i);
  if (!m) return null;
  return { times: WORDS[m[1].toLowerCase()] ?? Number(m[1]), scope: /visit/i.test(m[2]) ? 'visit' : 'stay', shared: /\((?:party|all heroes)\)|for all heroes/i.test(text) };
}

export const limitKey = (svc, limit, heroId, day = 1) =>
  `limit_${svc.id}${limit.shared ? '' : `_${heroId}`}${limit.scope === 'visit' ? `_day${day}` : ''}`;

/** Take the price from the stored hero and add what was bought. Null when they cannot pay any more. */
export function purchasePatch(hero, cost, gain) {
  const left = {};
  for (const k of ['gold', 'darkStone', 'scrap', 'tech']) {
    const price = Number(cost?.[k]) || 0;
    if (!price) continue;
    left[k] = (Number(hero?.[k]) || 0) - price;
    if (left[k] < 0) return null;
  }
  return { ...left, ...gain(hero) };
}
