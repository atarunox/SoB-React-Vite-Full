// src/components/DM/DMCardLibrary.jsx
// One place to browse every card documented in the app: the built-in decks
// (enemies incl. Scafford Lieutenants, gear, loot, artifacts, darkness, growing
// dread, encounters, maps, Ruinous Nightmares) merged with anything scanned and
// saved to the game. Scanned entries can be deleted here.
import React, { useMemo, useState } from 'react';
import useEnemyCards from '../../hooks/useEnemyCards';
import { gearCards } from '../../data/items/gearCards';
import { mineArtifacts } from '../../data/items/mineArtifacts';
import { otherWorldArtifacts } from '../../data/items/otherWorldArtifacts';
import { DARKNESS_CARDS } from '../../data/darknessCards';
import { GROWING_DREAD_CARDS } from '../../data/growingDreadCards';
import { LOOT_DECKS } from '../../data/lootDecks';
import { mineEncounters } from '../../data/encounters/mineEncounters';
import { blastedWastesEncounters } from '../../data/encounters/wastesEncounters';
import { canyonEncounters } from '../../data/encounters/canyonEncounters';
import { mineCards } from '../../data/maps/mineCards';
import { blastedWastesCards } from '../../data/maps/blastedWastesCards';
import { ruinousNightmares } from '../../data/ruinousNightmares';
import { useScannedCards } from '../../hooks/useScannedCards';
import { deleteScannedCard } from '../../firebase/scannedCardsStore';
import { deleteScannedEnemy } from '../../firebase/scannedEnemiesStore';
import { RichText } from '../../utils/richText.jsx';

const nameOf = (c) => c?.name || c?.title || c?.id || 'Unnamed';
const textOf = (c) => {
  const v = c?.effect ?? c?.text ?? c?.description ?? c?.rules?.text ?? c?.flavor ?? '';
  return Array.isArray(v) ? v.join(' ') : String(v || '');
};
const flatten = (val, world) =>
  (Array.isArray(val) ? val : []).map((c) => ({ ...c, __world: c.__world || world || c._world || '' }));

export default function DMCardLibrary() {
  const enemyMap = useEnemyCards();

  // scanned additions by type
  const sGear = useScannedCards('gear');
  const sLoot = useScannedCards('loot');
  const sArtifact = useScannedCards('artifact');
  const sDark = useScannedCards('darkness');
  const sDread = useScannedCards('growingDread');
  const sEnc = useScannedCards('encounter');
  const sMap = useScannedCards('map');
  const sDepth = useScannedCards('depthEvent');

  const categories = useMemo(() => {
    const enemyStatic = Object.entries(enemyMap || {}).flatMap(([world, arr]) => flatten(arr, world));
    return [
      { id: 'enemy', label: 'Enemies', cards: enemyStatic,
        detail: (c) => [c.__world, (c.keywords || []).join(', ')].filter(Boolean).join(' · ') },
      { id: 'gear', label: 'Gear', cards: [...gearCards, ...sGear],
        detail: (c) => c.slot || '' },
      { id: 'loot', label: 'Loot', cards: [...Object.entries(LOOT_DECKS).flatMap(([w, a]) => flatten(a, w)), ...sLoot],
        detail: (c) => [c.__world, textOf(c)].filter(Boolean).join(' · ') },
      { id: 'artifact', label: 'Artifacts',
        cards: [...flatten(mineArtifacts, 'Mines'), ...flatten(otherWorldArtifacts, 'OtherWorld'), ...sArtifact],
        detail: (c) => (c.tags || []).join(', ') || c.__world },
      { id: 'darkness', label: 'Darkness', cards: [...DARKNESS_CARDS, ...sDark], detail: textOf },
      { id: 'growingDread', label: 'Growing Dread', cards: [...GROWING_DREAD_CARDS, ...sDread], detail: textOf },
      { id: 'encounter', label: 'Encounters',
        cards: [...flatten(mineEncounters, 'Mines'), ...flatten(blastedWastesEncounters, 'Blasted Wastes'), ...flatten(canyonEncounters, 'Canyons'), ...sEnc],
        detail: (c) => [c.__world, textOf(c)].filter(Boolean).join(' · ') },
      { id: 'map', label: 'Maps',
        cards: [...flatten(mineCards, 'Mines'), ...flatten(blastedWastesCards, 'Blasted Wastes'), ...sMap],
        detail: (c) => c.__world || '' },
      { id: 'depthEvent', label: 'Depth Events', cards: [...sDepth], detail: (c) => [String(c.depth ?? 'any'), textOf(c)].filter(Boolean).join(' · ') },
      { id: 'nightmare', label: 'Ruinous Nightmares', cards: [...ruinousNightmares], detail: textOf },
    ];
  }, [enemyMap, sGear, sLoot, sArtifact, sDark, sDread, sEnc, sMap, sDepth]);

  const [active, setActive] = useState('enemy');
  const [q, setQ] = useState('');
  const cat = categories.find((c) => c.id === active) || categories[0];

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = cat.cards || [];
    if (!needle) return list;
    return list.filter((c) => (nameOf(c) + ' ' + textOf(c)).toLowerCase().includes(needle));
  }, [cat, q]);

  const scannedCount = (cat.cards || []).filter((c) => c._docId).length;

  const handleDelete = async (card) => {
    if (!card?._docId) return;
    if (!window.confirm(`Remove scanned card "${nameOf(card)}" from the library?`)) return;
    try {
      if (active === 'enemy') await deleteScannedEnemy(card._docId);
      else await deleteScannedCard(card._docId);
    } catch (e) {
      alert(`Couldn't delete: ${e?.message || e}`);
    }
  };

  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">Card Library</h2>
      <p className="text-xs text-gray-600">
        Everything documented in the app — built-in decks plus anything you've scanned and saved.
        Scanned cards show a ☁ and can be removed.
      </p>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-1">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActive(c.id)}
            className={`px-2.5 py-1 rounded-md border text-xs font-medium ${
              active === c.id ? 'bg-[#5c3a1e] text-white border-[#5c3a1e]' : 'bg-[#f5f0da] text-[#5c3a1e] border-[#5c3a1e]/40'
            }`}
          >
            {c.label} ({(c.cards || []).length})
          </button>
        ))}
      </div>

      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={`Search ${cat.label}…`}
        className="input input-bordered w-full"
      />

      <div className="text-xs text-gray-600">
        {rows.length} shown · {(cat.cards || []).length} total
        {scannedCount > 0 ? ` · ${scannedCount} scanned ☁` : ''}
      </div>

      <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1">
        {rows.length === 0 && <p className="text-sm text-gray-500">No cards.</p>}
        {rows.map((c, i) => (
          <div key={c._docId || c.id || `${nameOf(c)}_${i}`} className="border rounded-lg p-2 bg-base-100">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-semibold text-sm break-words">
                  {nameOf(c)}
                  {c._docId && <span className="ml-1 text-[11px] text-blue-600">☁</span>}
                </div>
                {cat.detail(c) && (
                  <div className="text-[11px] text-gray-600 break-words">
                    <RichText text={cat.detail(c)} />
                  </div>
                )}
              </div>
              {c._docId && (
                <button
                  type="button"
                  onClick={() => handleDelete(c)}
                  className="btn btn-xs btn-danger shrink-0"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
