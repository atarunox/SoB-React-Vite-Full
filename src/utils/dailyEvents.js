// Town Daily Events that change dice or prices for the day. The drawn card is
// saved with the shared adventure, so every phone in Town sees it.
const RULES = {
  'Heavy Rain': { eventDelta: -1 }, 'Wide Open Skies': { eventDelta: 1 }, 'Lurking Evil': { eventDice: 'D8+1' },
  'Market Prices Down': { price: -10 }, 'Market Prices Up': { price: 10 },
};
export const dailyRules = (daily) => RULES[daily?.name] ?? {};
