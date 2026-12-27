import React from 'react';
import CardActions from './CardActions';
import { depthChart } from '../../data/charts/depthEvents';

/** What a double on Hold Back the Darkness does in this World. */
export default function DepthEventCard({ world, number, stamp }) {
  const event = depthChart(world)?.[number - 1];
  return <section className="rounded border-2 border-amber-700 bg-amber-50 p-3 space-y-2 text-sm text-stone-900" aria-label="Depth Event">
    <h3 className="text-base font-bold">Depth Event {number}{event ? ` · ${event.name}` : ''}</h3>
    {event ? <>
      <p className="italic">{event.flavor}</p>
      <p>{event.effect}</p>
      <CardActions key={world + number + stamp} card={event} world={world} />
    </> : <p>The {world} Depth Event chart is not in the app yet. Look up number {number} on your printed chart.</p>}
  </section>;
}
