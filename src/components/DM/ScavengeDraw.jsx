import React, { useState } from 'react';
import CardActions from './CardActions';
import { SCAVENGE_CARDS } from '../../data/scavengeCards';

/** Draw one of the 12 Scavenge cards for a Hero whose Scavenge test rolled a 6. The deck is shuffled every time. */
export default function ScavengeDraw() {
  const [drawn, setDrawn] = useState(null);
  const draw = () => setDrawn({ card: SCAVENGE_CARDS[Math.floor(Math.random() * SCAVENGE_CARDS.length)], stamp: Date.now() });
  return <>
    <button type="button" className="btn" onClick={draw}>{drawn ? 'Draw another Scavenge card' : 'Draw a Scavenge card'}</button>
    {drawn && <section className="rounded border-2 border-amber-700 bg-amber-50 p-3 space-y-2 text-sm text-stone-900" style={{ flexBasis: '100%' }} aria-label="Scavenge card">
      <h4 className="font-bold">Scavenge · {drawn.card.name}</h4>
      <p className="italic">{drawn.card.flavor}</p>
      <p>{drawn.card.effect}</p>
      <CardActions key={drawn.stamp} card={drawn.card} />
      <button type="button" className="btn" onClick={() => setDrawn(null)}>Done</button>
    </section>}
  </>;
}
