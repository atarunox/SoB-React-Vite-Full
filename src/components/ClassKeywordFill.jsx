// Gives each Hero in the posse their class keywords, and corrected card text for
// the items they own, once. Renders nothing.
import { useEffect } from 'react';
import { usePosse } from '../context/PosseContext';
import { classKeywordPatch } from '../utils/keywords';
import { packUpgrade } from '../utils/packUpgrade';
import { ownedItemsPatch } from '../utils/ownedItems';

export default function ClassKeywordFill() {
  const { posse, ready, updateHero } = usePosse();
  useEffect(() => {
    if (!ready) return;
    // The snapshot only schedules a candidate. Recheck the latest hero
    // inside the write so another device's fill or edit always wins.
    const t = setTimeout(() => {
      for (const hero of posse || []) {
        const id = hero?.id || hero?.localId;
        if (id && classKeywordPatch(hero)) updateHero(id, classKeywordPatch, { atomic: true });
        if (id && packUpgrade(hero)) updateHero(id, packUpgrade, { atomic: true });
        if (id && ownedItemsPatch(hero)) updateHero(id, ownedItemsPatch, { atomic: true });
      }
    }, 0);
    return () => clearTimeout(t);
  }, [posse, ready, updateHero]);
  return null;
}
