import {campaignStorage} from '../utils/campaignStorage.js';
import React, { createContext, useContext, useMemo, useCallback, useEffect } from 'react';
import { usePosse } from './PosseContext';
import { sanitizeHero } from '../utils/sanitizeHero';

const HeroContext = createContext(null);

// The live roster owns both the selection and the writes. A second fetch or
// debounced full-document save here can roll back another player's edits.
export function HeroProvider({ children }) {
  const { posse, activeHeroId, setActiveHeroId, updateHero, addHero } = usePosse();
  const selected = posse.find(h => (h.id || h.localId) === activeHeroId);
  const hero = useMemo(() => selected ? sanitizeHero(selected) : null, [selected]);

  useEffect(() => {
    if (!hero?.id) return;
    try { campaignStorage.setItem(hero.id, JSON.stringify(hero)); }
    catch (err) { console.warn('Hero cache unavailable', err); }
  }, [hero]);

  const setHero = useCallback(next => {
    if (!next) return setActiveHeroId('');
    const id = next.id || next.localId;
    if (posse.some(h => (h.id || h.localId) === id)) return setActiveHeroId(id);
    return addHero(next);
  }, [posse, addHero, setActiveHeroId]);

  const value = useMemo(() => ({
    activeHeroId, setActiveHeroId, hero, setHero, updateHero,
  }), [activeHeroId, setActiveHeroId, hero, setHero, updateHero]);
  return <HeroContext.Provider value={value}>{children}</HeroContext.Provider>;
}

export function useHero() {
  const ctx = useContext(HeroContext);
  if (!ctx) throw new Error('useHero must be used inside <HeroProvider>');
  return ctx;
}
