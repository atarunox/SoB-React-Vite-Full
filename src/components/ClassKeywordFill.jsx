// Gives each Hero in the posse their class keywords, once. Renders nothing.
import { useEffect } from 'react';
import { usePosse } from '../context/PosseContext';
import { classKeywordPatch } from '../utils/keywords';

export default function ClassKeywordFill() {
  const { posse, updateHero } = usePosse();
  useEffect(() => {
    // Wait a tick: child effects run before PosseProvider's own effect refreshes
    // the list updateHero looks heroes up in, so calling it now finds no hero.
    const t = setTimeout(() => {
      for (const hero of posse || []) {
        const id = hero?.id || hero?.localId;
        if (id && classKeywordPatch(hero)) updateHero(id, (h) => classKeywordPatch(h));
      }
    }, 0);
    return () => clearTimeout(t);
  }, [posse, updateHero]);
  return null;
}
