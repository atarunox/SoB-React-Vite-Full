import { useEffect, useState, useMemo } from 'react';
import { ENEMY_CARDS, buildEnemyCards, staticScannedEnemies } from '../data/enemyCards';
import { subscribeScannedEnemies } from '../firebase/scannedEnemiesStore';

/**
 * Returns the world → enemy-cards map, merged with any cloud-saved scanned cards.
 *
 * While the cloud list is empty (loading, local mode, or none saved) this returns
 * the exact static ENEMY_CARDS object, so behavior is identical to before. Once
 * cloud cards arrive, the map updates and consumers re-render.
 */
export function useEnemyCards() {
  const [cloud, setCloud] = useState([]);

  useEffect(() => subscribeScannedEnemies(setCloud), []);

  return useMemo(() => {
    if (!cloud || cloud.length === 0) return ENEMY_CARDS;
    return buildEnemyCards([...staticScannedEnemies, ...cloud]);
  }, [cloud]);
}

export default useEnemyCards;
