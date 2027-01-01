import TileLabel from './TileLabel';
// src/components/DM/DrawnMapTilesRow.jsx

import React, { useState, useCallback } from "react";

import { advancedEncounter } from '../../data/encounters';
import { EncounterCard } from './DMEncounterDrawer';

// Swipe hook: left/right navigation and down-to-close
function useSwipe({ onLeft, onRight, onDown }) {
  const [startX, setStartX] = useState(null);
  const [startY, setStartY] = useState(null);

  const onTouchStart = e => {
    setStartX(e.touches[0].clientX);
    setStartY(e.touches[0].clientY);
  };

  const onTouchEnd = e => {
    if (startX == null || startY == null) return;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    const absDx = Math.abs(dx), absDy = Math.abs(dy);

    if (absDx > 60 && absDx > absDy) {
      dx > 0 ? onRight() : onLeft();
    } else if (absDy > 60 && absDy > absDx) {
      dy > 0 && onDown();
    }

    setStartX(null);
    setStartY(null);
  };

  return { onTouchStart, onTouchEnd };
}


/**
 * Props:
 * - tiles: array of { id, name, image, advancedEncounter?: { name, note? } }
 * - encounters: array of full encounter objects (with name, effect, tags, skillChecks, etc.)
 */
export default function DrawnMapTilesRow({ tiles, encounters, compact = false }) {
  const [enlargedIdx, setEnlargedIdx] = useState(null);

  const goLeft  = useCallback(() => setEnlargedIdx(i => Math.max(i - 1, 0)), []);
  const goRight = useCallback(() => setEnlargedIdx(i => Math.min(i + 1, tiles.length - 1)), [tiles.length]);
  const onDown  = useCallback(() => setEnlargedIdx(null), []);

  const swipeHandlers = useSwipe({ onLeft: goLeft, onRight: goRight, onDown });

  const tile = tiles[enlargedIdx];
  const advanced = tile?.advancedEncounter?.name
    ? advancedEncounter(tile.advancedEncounter.name, encounters || [])
    : null;

  return (
    <div className={compact ? "min-w-0" : "py-2"}>
      {/* Tile row */}
      {!compact && <div className="font-bold text-base mb-1 px-2">Drawn Map Tiles</div>}
      <div className="flex overflow-x-auto gap-3 px-2 pb-2 hide-scrollbar">
        {tiles.map((t, i) => (
          <button type="button"
            key={`${t.id}-${i}`}
            className="flex flex-col items-center shrink-0 cursor-pointer"
            aria-label={'View card ' + t.name}
            onClick={() => setEnlargedIdx(i)}
          >
            <span style={{width:compact ? 76 : 110, height:compact ? 82 : 110}} className="rounded-lg shadow border bg-white overflow-hidden flex items-center justify-center">
              <img src={t.image} alt={t.name} className="object-contain w-full h-full" />
            </span>
            <TileLabel image={t.image} />
            <span className="mt-1 text-sm text-center font-semibold whitespace-normal" style={{width:compact ? '7rem' : 110, overflowWrap:'anywhere'}}>
              {t.name}
            </span>
          </button>
        ))}
      </div>

      {/* ENLARGED BOTTOM DRAWER OVERLAY */}
      {tile && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setEnlargedIdx(null)}
            style={{ touchAction: 'none' }}
          />

          {/* Drawer */}
          <div
  className="fixed left-0 right-0 z-50 bg-white rounded-t-2xl shadow-lg p-4 flex flex-col items-center animate-slideUp"
  style={{
    top: '8vh',               // starts 8% from the top
    bottom: 0,
    minHeight: 280,
    maxHeight: '84vh',        // up to 84% of screen height
    overflowY: 'auto',
    width: '100vw',
    touchAction: 'none',
  }}
  {...swipeHandlers}
  onClick={e => e.stopPropagation()}
>

            {/* Drag handle */}
            <div className="w-12 h-1 bg-gray-300 rounded-full mb-3" />

            {/* Close button */}
            <button
              className="absolute top-4 right-6 text-3xl text-gray-600 hover:text-red-500 z-60"
              onClick={() => setEnlargedIdx(null)}
              aria-label="Close"
              tabIndex={0}
            >
              &times;
            </button>

            {/* Enlarged image */}
            <img
              src={tile.image}
              alt={tile.name}
              className="rounded-lg mb-3"
              style={{
                maxWidth: "92vw",
                maxHeight: "30vh",
                objectFit: "contain",
                boxShadow: "0 4px 16px #2224",
              }}
              draggable={false}
            />

            <div className="font-bold text-lg mb-2">{tile.name}</div>
            <TileLabel image={tile.image} detail />

            {/* Advanced encounter details */}
            {advanced && <details key={tile.id} className="w-full max-w-[480px] text-stone-900 bg-amber-50 p-2">
              <summary className="min-h-[44px] cursor-pointer">Reveal advanced encounter</summary>
              <EncounterCard card={advanced} />
              {tile.advancedEncounter.note && <p>{tile.advancedEncounter.note}</p>}
            </details>}

          </div>
        </>
      )}
    </div>
  );
}
