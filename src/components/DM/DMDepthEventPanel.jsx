// Depth Events: the printed 1-6 chart for each World, plus any Depth Event cards
// the players scanned themselves.
import React, { useState } from 'react';
import { useWorld } from '../../context/WorldContext';
import { useScannedCards } from '../../hooks/useScannedCards';
import { DEPTH_EVENTS, depthChart } from '../../data/charts/depthEvents';
import DepthEventCard from './DepthEventCard';

export default function DMDepthEventPanel() {
  const { world: here } = useWorld();
  const [picked, setPicked] = useState(null);
  const [event, setEvent] = useState(null);
  const home = !here || here === 'City of the Ancients' ? 'Mines' : here;
  const world = picked || home;
  const names = [...new Set([home, ...Object.keys(DEPTH_EVENTS)])];
  const chart = depthChart(world);
  const scanned = useScannedCards('depthEvent', world);
  const show = (number) => setEvent({ number, stamp: Date.now() });

  return (
    <div className="space-y-4 text-sm">
      <h2 className="text-xl font-bold">Depth Events</h2>
      <p>Doubles on Hold Back the Darkness cause one of these instead of moving the Darkness. The Explore page shows it for you. Use Town during Town Adventures.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Depth Event chart">
        {names.map((n) => <button key={n} type="button" aria-pressed={world === n} className={'btn min-h-[44px]' + (world === n ? ' btn-primary' : '')}
          onClick={() => { setPicked(n); setEvent(null); }}>{world === n ? '✓ ' : ''}{n}</button>)}
      </div>
      {chart ? <div className="space-y-2">
        <button type="button" className="btn btn-primary min-h-[44px] w-full" onClick={() => show(1 + Math.floor(Math.random() * 6))}>Roll a Depth Event</button>
        {event && <DepthEventCard key={world} world={world} number={event.number} stamp={event.stamp} />}
        {chart.map((e) => <button key={e.roll} type="button" className="btn min-h-[44px] w-full text-left" onClick={() => show(e.roll)}>{e.roll} · {e.name}</button>)}
      </div> : <p className="rounded border p-3">The {world} chart is not in the app yet. Use your printed chart.</p>}
      {scanned.length > 0 && <div className="space-y-2">
        <h3 className="font-bold">Your scanned cards</h3>
        {scanned.map((c) => <div key={c.id || c.name} className="rounded border p-3"><b>{c.name || 'Depth Event'}</b>
          <p className="whitespace-pre-line">{c.effect || c.text || c.description || c.rules}</p></div>)}
      </div>}
    </div>
  );
}
