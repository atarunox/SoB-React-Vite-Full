import React, { useState } from 'react';
import { useAdventure } from '../../context/AdventureContext';
import { ONE_SHOT_SCAVENGE } from '../../data/oneShot';
import { oneShotOn } from '../../utils/oneShot';
import { usePosse } from '../../context/PosseContext';
import { scavengeHelp } from '../../utils/allies';
import CardActions from './CardActions';
import { SCAVENGE_CARDS } from '../../data/scavengeCards';

/** Draw one of the 12 Scavenge cards for a Hero whose Scavenge test rolled a 6. The deck is shuffled every time. */
export default function ScavengeDraw() {
  const [drawn, setDrawn] = useState(null);
  const deck = oneShotOn(useAdventure()?.state) ? ONE_SHOT_SCAVENGE : SCAVENGE_CARDS;
  const draw = () => setDrawn({ card: deck[Math.floor(Math.random() * deck.length)], stamp: Date.now() });
  const dog = scavengeHelp(usePosse()?.posse || []);
  return <>
    {dog && <p style={{ flexBasis: '100%' }}>{dog.text}</p>}
    <button type="button" className="btn" onClick={draw}>{drawn ? 'Draw another Scavenge card' : 'Draw a Scavenge card'}</button>
    {drawn && <section className="rounded border-2 border-amber-700 bg-amber-50 p-3 space-y-2 text-sm text-stone-900" style={{ flexBasis: '100%' }} aria-label="Scavenge card">
      <h4 className="font-bold">{drawn.card.oneShot && 'One Shot '}Scavenge · {drawn.card.name}</h4>
      {drawn.card.flavor && <p className="italic">{drawn.card.flavor}</p>}
      <p>{drawn.card.effect}</p>
      <CardActions key={drawn.stamp} card={drawn.card} />
      <button type="button" className="btn" onClick={() => setDrawn(null)}>Done</button>
    </section>}
  </>;
}
