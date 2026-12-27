// Sold at the Church (or Church Tent), from the back of the Vampire Mission booklet and its token cards.
const token = (id, name, price) => ({
  id, name, price, category: 'TokenPurchase', tags: ['Gear', 'Holy', 'Token'],
  grantsToken: { type: name, qty: 1 }, rules: { text: `Gain 1 ${name} Token.` },
});

export default [token('ch_token_holy_water', 'Holy Water', 100), token('ch_token_stake', 'Stake', 50)];
