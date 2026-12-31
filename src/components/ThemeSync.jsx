import './fortress.css';
import { useEffect, useLayoutEffect } from 'react';
import { useAdventure } from '../context/AdventureContext';
import { useDeckRegistry } from '../context/DeckRegistryContext';
import { useWorld } from '../context/WorldContext';
import { FORTRESS, homeDeck } from '../utils/homeDecks';

/** Keeps the Gear deck and the rules outside React on this game's theme, on every phone. */
export default function ThemeSync() {
  const { state } = useAdventure();
  const { world } = useWorld();
  const { setGearHome } = useDeckRegistry();
  const home = homeDeck(world, state), feudal = home === FORTRESS;
  useEffect(() => { setGearHome(home); }, [home, setGearHome]);
  // A Town override changes the scenery only. Decks follow the Mission.
  const village = !state.active && state.townKind;
  const fortress = village ? village === 'feudal' : feudal;
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (fortress) root.dataset.scenery = 'fortress';
    return () => { delete root.dataset.scenery; };
  }, [fortress]);
  return null;
}
