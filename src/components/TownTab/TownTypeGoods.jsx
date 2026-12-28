import React from 'react';
import { gearCards } from '../../data/items/gearCards';
import { cardIdOf, newItem } from '../../utils/items';

/** What only this type of Town sells here. Prices are printed on its board and get no discount. */
export default function TownTypeGoods({ hero, rules, shopId, bought = [], buy, canBuy }) {
  const goods = rules.goods(shopId).map((id) => gearCards.find((g) => g.id === id)).filter(Boolean);
  if (!goods.length) return null;
  const id = hero.id || hero.localId, gold = Number(hero.gold) || 0;
  const owned = [...Object.values(hero.gear || {}), ...(hero.inventory || [])].map((it) => it && cardIdOf(it));
  const blocked = (g) => {
    const text = g.restrictions.join(' ');
    if (/per Town Stay/.test(text) && bought.includes(`${id}:${g.id}`)) return 'Already bought this Town Stay';
    if (/^Limit One$/.test(text) && owned.includes(g.id)) return 'You already have one';
    return !canBuy ? 'Visit this Location to buy' : gold < g.value ? 'Not enough Gold' : null;
  };
  return <section aria-label={rules.type.name + ' items'} className="shop-special">
    <h3 className="font-bold">{rules.type.name} items</h3>
    {rules.darkStone && <div>
      <p><strong>Dark Stone shard</strong> · ${rules.darkStone}</p>
      <button type="button" className="btn min-h-[44px]" disabled={!canBuy || gold < rules.darkStone}
        onClick={() => buy(id, { gold: rules.darkStone }, (h) => ({ darkStone: (Number(h.darkStone) || 0) + 1 }))}>Buy 1 Dark Stone</button>
    </div>}
    {goods.map((g) => <div key={g.id}>
      <p><strong>{g.name}</strong> · ${g.value}</p>
      <p className="text-sm">{g.effects.join(' ')}</p>
      <button type="button" className="btn min-h-[44px]" disabled={!!blocked(g)} onClick={() => {
        const { noDraw, ...card } = g;
        const item = newItem(card);
        const text = g.restrictions.join(' ');
        buy(id, { gold: g.value }, h=>({inventory:[...(h.inventory || []),item]}), {
          key:id+':'+g.id, once:/per Town Stay/.test(text), unique:/^Limit One$/.test(text) && g.id
        });
      }}>{blocked(g) || 'Buy ' + g.name}</button>
    </div>)}
  </section>;
}
