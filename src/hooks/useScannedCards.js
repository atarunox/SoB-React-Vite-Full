import { useEffect, useState, useMemo } from 'react';
import { subscribeScannedCards } from '../firebase/scannedCardsStore';

// Module-level single subscription shared by every hook instance, so we open one
// Firestore listener regardless of how many components merge scanned cards.
let _all = [];
const _listeners = new Set();
let _unsub = null;

function ensureSubscription() {
  if (_unsub) return;
  _unsub = subscribeScannedCards((list) => {
    _all = Array.isArray(list) ? list : [];
    _listeners.forEach((fn) => fn(_all));
  });
}

/**
 * Returns scanned cards of a given category (optionally filtered to a world).
 * Empty array while loading / local mode / none saved — so consumers merging
 * this behave exactly as before until cloud cards arrive.
 *
 * @param {string} type   category id (gear|loot|artifact|darkness|growingDread|encounter|map|depthEvent)
 * @param {string} [world] when set, only cards whose _world matches (or is blank/'any')
 */
export function useScannedCards(type, world = '') {
  const [all, setAll] = useState(_all);

  useEffect(() => {
    const fn = (list) => setAll(list);
    _listeners.add(fn);
    ensureSubscription();
    fn(_all); // sync current snapshot
    return () => { _listeners.delete(fn); };
  }, []);

  return useMemo(() => {
    if (!all || all.length === 0) return [];
    let rows = all.filter((c) => c._type === type);
    if (world) {
      const w = String(world).toLowerCase();
      rows = rows.filter((c) => {
        const cw = String(c._world || '').toLowerCase();
        return !cw || cw === 'any' || cw === w;
      });
    }
    return rows;
  }, [all, type, world]);
}

export default useScannedCards;
