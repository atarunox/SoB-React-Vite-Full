// src/components/DM/DMDepthEventPanel.jsx
// Draws a Depth Event for the party's current depth. The deck is built entirely
// from scanned Depth Event cards (Scan Cards → Depth Event → Save to Game), since
// there is no bundled depth-event data. Cards may carry a `depth` ("1", "2",
// "any", ...) and are filtered to the current Depth Track position.
import React, { useState, useMemo } from 'react';
import { useAdventure } from '../../context/AdventureContext';
import { useWorld } from '../../context/WorldContext';
import { useScannedCards } from '../../hooks/useScannedCards';

const matchesDepth = (card, depth) => {
  const d = String(card?.depth ?? '').trim().toLowerCase();
  if (!d || d === 'any') return true;         // no depth / "any" => always eligible
  const n = parseInt(d, 10);
  return Number.isFinite(n) ? n === Number(depth) : true;
};

const effectText = (c) =>
  c?.effect || c?.text || c?.description || c?.rules || '';

export default function DMDepthEventPanel() {
  const { state } = useAdventure();
  const { world } = useWorld();
  const depth = state?.depth ?? 0;

  const all = useScannedCards('depthEvent', world);
  const [drawn, setDrawn] = useState(null);

  const pool = useMemo(() => all.filter((c) => matchesDepth(c, depth)), [all, depth]);

  const draw = () => {
    if (pool.length === 0) { setDrawn(null); return; }
    setDrawn(pool[Math.floor(Math.random() * pool.length)]);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Depth Events</h2>
      <p className="text-xs text-gray-600">
        Current Depth: <b>{depth}</b> · World: <b>{world}</b> · Eligible cards: <b>{pool.length}</b>
        {all.length > pool.length ? ` (${all.length} total saved)` : ''}
      </p>

      {all.length === 0 ? (
        <div className="border rounded-lg p-3 bg-base-100 text-sm text-gray-600">
          No Depth Event cards saved yet. Scan them in <b>Scan Cards → Depth Event</b> and
          press <b>☁ Save to Game</b>; give each a Depth (1, 2, 3, or “any”) so it draws at
          the right point on the Depth Track.
        </div>
      ) : (
        <>
          <button
            type="button"
            className="btn btn-primary"
            onClick={draw}
            disabled={pool.length === 0}
          >
            {pool.length === 0 ? `No cards for Depth ${depth}` : 'Draw Depth Event'}
          </button>

          {drawn && (
            <div className="border rounded-lg p-3 bg-base-100">
              <h3 className="font-bold">{drawn.name || 'Depth Event'}</h3>
              {drawn.flavor && (
                <p className="text-xs italic text-gray-600">{drawn.flavor}</p>
              )}
              {effectText(drawn) && (
                <p className="text-sm text-gray-800 whitespace-pre-wrap mt-1">
                  {effectText(drawn)}
                </p>
              )}
              <p className="text-[11px] text-gray-400 mt-2">
                Depth: {String(drawn.depth ?? 'any') || 'any'}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
