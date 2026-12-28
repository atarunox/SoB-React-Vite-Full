import React, { useState } from 'react';
import CardActions from './CardActions';
import { drawSpell, spellDecksFor } from '../../data/enemies/spellDecks';

const btn = 'btn btn-sm btn-outline min-h-[44px]';

/** Spell and Shot decks for Enemies that use them. The deck is shuffled for every draw, as printed. */
export default function EnemySpells({ group, world, manual }) {
  const decks = spellDecksFor(group);
  const [drawn, setDrawn] = useState(null); // { deck, card, n }
  if (!decks.length) return null;
  const show = (deck, card) => setDrawn((d) => ({ deck: deck.id, card, n: (d?.n || 0) + 1 }));
  const deck = decks.find((d) => d.id === drawn?.deck), card = deck && drawn.card;
  const rules = card && ((deck.mastery && card.masteryRules) || card.rules);
  return <section className="space-y-2 bg-amber-50 p-3 text-sm text-stone-900" aria-label={group.name + ' cards'}>
    {decks.map((d) => <div key={d.id} className="flex flex-wrap gap-2">
      <button type="button" className={btn} onClick={() => show(d, drawSpell(d))}>{d.draw}</button>
      <select className="select select-bordered min-h-[44px] min-w-0 flex-1" aria-label={`Pick the ${d.name} card drawn at the table`} value="" onChange={(e) => show(d, d.cards.find((c) => c.id === e.target.value))}>
        <option value="">Or pick the card</option>{d.cards.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
    </div>)}
    {card && <article className="rounded border border-amber-700 p-2 space-y-2">
      <p><b>{card.name}</b> · {deck.name}{deck.mastery && ' · Mastery'}</p>
      {card.text && <p className="whitespace-pre-line">{card.text}</p>}
      {deck.mastery && card.mastery && <p><b>Mastery.</b> {card.mastery}</p>}
      {rules && <CardActions key={drawn.n} world={world} manual={manual} card={{ name: card.name, effect: '', rules }} />}
      <button type="button" className={btn} onClick={() => setDrawn(null)}>Done</button>
    </article>}
  </section>;
}
