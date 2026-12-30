import {campaignStorage} from '../../utils/campaignStorage.js';
import { withScans } from '../../utils/printedDecks.js';
import React, { useState, useEffect } from 'react';
import DrawerOverlay from './DrawerOverlay';
import TileMap from './TileMap';
import { useAdventure } from '../../context/AdventureContext';
import { explorePatch } from '../../utils/positions';
import { needsPassage, newTileFit, passageBefore, tileImage } from '../../utils/tileLayout';
import DrawnMapTilesRow from './DrawnMapTilesRow';
import { mineCards } from '../../data/maps/mineCards';
import { MAP_DECKS as WORLD_TO_MAP_CARDS } from '../../data/maps';
import { ENCOUNTER_DECKS, advancedEncounter } from '../../data/encounters';
import { useScannedCards } from '../../hooks/useScannedCards';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}


// One entry for each printed copy.
const everyCopy = (cards) => cards.flatMap(c => Array(c.copies || 1).fill(c));

function computeRemainingDeck(allCards, drawn) {
  const left = everyCopy(allCards);
  for (const t of drawn || []) {
    const at = left.findIndex(c => c.name === t.name);
    if (at >= 0) left.splice(at, 1);
  }
  return left;
}

export default function DMMapDrawer({ world = 'Mines', posse = [], diceMode }) {
  const adventure = useAdventure();
  const [places, setPlaces] = useState({}); // Tiles, doors and figures on this map.
  const [deck, setDeck] = useState([]);
  const [drawn, setDrawn] = useState([]);
  const [loaded, setLoaded] = useState('');
  const [enlarged, setEnlarged] = useState(null); // {tile, encounter}

  const encounters = withScans(ENCOUNTER_DECKS[world] || ENCOUNTER_DECKS.Mines, useScannedCards('encounter', world));
  const scanned = useScannedCards('map', world);
  // Older saves for these worlds contained the Mines fallback deck.
  const LS_KEY = `sob_mapDrawerState_${world}${['Caverns of Cynder','Jargono','The Canyons','Derelict Ship','Targa Plateau'].includes(world)?'_printed':''}`;

  // These draws are kept on this phone, newest first. The map has its own places,
  // so moving a figure here never moves it in the mission.
  const board = { lanternBearerId: adventure?.state.lanternBearerId, ...places,
    mission: { id: 'deck', encounters: [], tiles: drawn.slice().reverse().map(tile => ({ ...tile, world })) } };

  // --- Load from storage on mount/world change
  useEffect(() => {
    const stored = campaignStorage.getItem(LS_KEY);
    if (stored) {
      try {
        const { drawn: d = [], deck: k = [], places: p } = JSON.parse(stored) || {};
        setPlaces(p && typeof p === 'object' ? p : {});
        setDrawn(Array.isArray(d) ? d : []);
        setDeck(Array.isArray(k) ? k : []);
      } catch {
        // If parse fails, rebuild a fresh deck (keeping drawn empty)
        const cards = withScans(WORLD_TO_MAP_CARDS[world] || mineCards, scanned);
        setDeck(shuffle(everyCopy(cards)));
        setDrawn([]);
      }
    } else {
      const cards = withScans(WORLD_TO_MAP_CARDS[world] || mineCards, scanned);
      setDeck(shuffle(everyCopy(cards)));
      setDrawn([]);
    }
    setEnlarged(null); // Always close overlay on world/tab switch
    setLoaded(LS_KEY);
  }, [world]);

  // --- Save to storage whenever deck/drawn change
  useEffect(() => {
    if (loaded !== LS_KEY) return; // Never save over a map that has not been read yet.
    campaignStorage.setItem(LS_KEY, JSON.stringify({ drawn, deck, places }));
  }, [drawn, deck, places, loaded, LS_KEY]);

  const drawCard = () => {
    setDeck(prevDeck => {
      if (prevDeck.length === 0) return prevDeck;
      return prevDeck.slice(1);
    });
    setDrawn(prevDrawn => {
      const currentDeck = deck;
      if (currentDeck.length === 0) return prevDrawn;
      return [currentDeck[0], ...prevDrawn];
    });
    if (!deck.length) return;
    const moved = explorePatch(board, posse);
    const next = { ...board, ...moved, mission: { ...board.mission, tiles: [...board.mission.tiles, { ...deck[0], world }] } };
    const fit = newTileFit(next, Math.random() < 0.5 ? 0 : 1);
    setPlaces({ ...places, ...moved, ...fit });
    if (needsPassage({ ...next, ...fit })) addPassage({ ...next, ...fit });
  };

  // Vampire Nest and Altar of the Beast bring a Cross Passage when no other Door is open.
  function addPassage(on = board) {
    const { tiles, patch } = passageBefore(on);
    setDrawn(tiles.slice().reverse());
    setPlaces(prev => ({ ...prev, ...patch }));
    setDeck(prev => { const at = prev.findIndex(c => c.name === 'Cross Passage'); return at < 0 ? prev : prev.filter((_, i) => i !== at); });
  }

  // Shuffle remaining deck ONLY (keep drawn as-is)
  const shuffleRemaining = () => {
    setDeck(prev => shuffle(prev));
  };

  // Rebuild deck from full card list minus already drawn (keep drawn)
  const resetDeck = () => {
    const all = withScans(WORLD_TO_MAP_CARDS[world] || mineCards, scanned);
    const remaining = computeRemainingDeck(all, drawn);
    setDeck(shuffle(remaining));
    // IMPORTANT: do NOT clear drawn here — they persist until explicitly cleared
  };

  // Clear drawn tiles and rebuild a full fresh deck
  const clearMap = () => {
    const all = withScans(WORLD_TO_MAP_CARDS[world] || mineCards, scanned);
    setDrawn([]);
    setPlaces({});
    setDeck(shuffle(everyCopy(all)));
    setEnlarged(null);
    // Only the *clear* action wipes the saved state
    campaignStorage.removeItem(LS_KEY);
  };

  // Attach encounter to each tile (derived; not persisted)
  const drawnWithEncounters = drawn.map(tile => {
    const matchingEncounter = tile.advancedEncounter
      ? advancedEncounter(tile.advancedEncounter.name, encounters)
      : null;
    return { ...tile, image: tileImage({...tile, world}), encounter: matchingEncounter };
  });

  const handleEnlarge = (tile) => {
    setEnlarged({ tile, encounter: tile.encounter });
  };

  return (
    <>
      <div className="p-4 bg-white rounded shadow space-y-4">
        <h2 className="text-xl font-bold">Map Drawer ({world})</h2>

        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={drawCard}>
            Draw Map Card
          </button>
          <button className="btn btn-secondary" onClick={shuffleRemaining}>
            Shuffle Remaining
          </button>
          <button className="btn btn-outline" onClick={resetDeck}>
            Reset Deck (keep drawn)
          </button>
          <button className="btn btn-danger" onClick={clearMap}>
            Clear Map
          </button>
        </div>

        <p>Heroes cannot see this map. To share one with every phone, tap Adventure above and start an Adventure.</p>

        <DrawnMapTilesRow
          tiles={drawnWithEncounters}
          encounters={encounters}
          onEnlarge={handleEnlarge}
        />
        {drawn.length > 0 && <TileMap key={world} posse={posse} manual={diceMode === 'manual'} track={{ state: board,
          addPassage: () => addPassage(), updateAdventure: patch => setPlaces(prev => ({ ...prev, ...patch })) }} />}
      </div>

      {enlarged && (
        <DrawerOverlay
          open={!!enlarged}
          onClose={() => setEnlarged(null)}
          title={enlarged.tile.name}
        >
          <div className="flex flex-col items-center space-y-4 p-2">
            <img
              src={enlarged.tile.image}
              alt={enlarged.tile.name}
              className="w-full max-w-lg rounded shadow"
              style={{ maxHeight: '60vh', objectFit: 'contain' }}
            />
            {enlarged.encounter && (
              <div
                className="w-full max-w-[480px] border-2 border-yellow-300 bg-yellow-100/90 shadow-lg rounded-xl p-4 mb-4"
                style={{
                  backgroundImage:
                    "url(/assets/parchment-texture.png), linear-gradient(180deg,#fffbe6 70%,#f8e9b7 100%)",
                  backgroundBlendMode: "multiply",
                  backgroundSize: "cover",
                  backgroundRepeat: "repeat",
                  borderColor: "#f4d774"
                }}
              >
                <h3 className="text-lg font-bold mb-2 text-yellow-900 drop-shadow">
                  Advanced Encounter: {enlarged.encounter.name}
                </h3>
                {(enlarged.encounter.flavor || enlarged.encounter.flavorText) && (
                  <p className="italic text-gray-700 mb-2 text-sm">{enlarged.encounter.flavor || enlarged.encounter.flavorText}</p>
                )}
                {enlarged.encounter.test && typeof enlarged.encounter.test === 'object' ? (
                  <div className="mb-2 p-2 bg-white/60 rounded border border-gray-200">
                    <p className="font-semibold text-sm">{enlarged.encounter.test.stat} {enlarged.encounter.test.target}</p>
                    {enlarged.encounter.test.success?.length > 0 && (
                      <div className="mt-1">
                        <span className="text-green-700 text-xs font-bold">SUCCESS: </span>
                        {enlarged.encounter.test.success.join('; ')}
                      </div>
                    )}
                    {enlarged.encounter.test.fail?.length > 0 && (
                      <div className="mt-1">
                        <span className="text-red-700 text-xs font-bold">FAIL: </span>
                        {enlarged.encounter.test.fail.join('; ')}
                      </div>
                    )}
                  </div>
                ) : enlarged.encounter.test ? (
                  <div className="mb-2"><strong>Test:</strong> {enlarged.encounter.test}</div>
                ) : null}
                {enlarged.encounter.effect && (
                  <div className="mb-2 text-gray-900">
                    <strong>Effect:</strong> {enlarged.encounter.effect}
                  </div>
                )}
                {enlarged.encounter.effects?.length > 0 && (
                  <ul className="list-disc list-inside text-sm mb-2">
                    {enlarged.encounter.effects.map((e, i) => <li key={i}>{e}</li>)}
                  </ul>
                )}
              </div>
            )}
          </div>
        </DrawerOverlay>
      )}
    </>
  );
}
