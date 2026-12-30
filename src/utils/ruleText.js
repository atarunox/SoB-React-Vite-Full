// The printed rules of a card as plain lines, for screens that show the card
// (utils/cardPlan.js carries the same rules out).
const WHEN = { pass: 'If passed: ', fail: 'If failed: ' };

export function ruleLines(rules) {
  return [rules || []].flat().flatMap((r) => {
    if (typeof r === 'string') return r.trim() ? [r] : [];
    if (!r || typeof r !== 'object') return [];
    if (r.choices) return r.choices.map((c) => `${c.label}: ${ruleLines(c.rules).join(' ')}`);
    const text = r.plain || r.repeat || r.text || (r.test?.per ? `${r.test.stats?.join(' or ')} test.` : '');
    if (!text) return [];
    return [`${WHEN[r.when?.hero] || ''}${r.action ? `${r.action}: ` : ''}${text}`];
  });
}
