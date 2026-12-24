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
import { deleteScannedCard, updateScannedCard } from '../../firebase/scannedCardsStore';
import { deleteScannedEnemy, updateScannedEnemy } from '../../firebase/scannedEnemiesStore';
import { RichText } from '../../utils/richText.jsx';
import { useHouseRules } from '../../utils/houseRules';

const nameOf = (c) => c?.name || c?.title || c?.id || 'Unnamed';
const textOf = (c) => {
  const v = c?.effect ?? c?.text ?? c?.description ?? c?.rules?.text ?? c?.flavor ?? '';
  return Array.isArray(v) ? v.join(' ') : String(v || '');
};
const flatten = (val, world) =>
  (Array.isArray(val) ? val : []).map((c) => ({ ...c, __world: c.__world || world || c._world || '' }));

const SKIP_EDIT = new Set(['_docId', '_type', '_createdAt', 'id', '__world']);

function CardDetailModal({ card, catId, onClose }) {
  const scanned = !!card._docId;
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => ({ ...card }));
  const [saving, setSaving] = useState(false);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      const updates = {};
      Object.keys(form).forEach((k) => {
        if (k === '_docId' || k === '_type' || k === '_createdAt') return;
        updates[k] = form[k];
      });
      if (catId === 'enemy') await updateScannedEnemy(card._docId, updates);
      else await updateScannedCard(card._docId, updates);
      onClose();
    } catch (e) {
      alert(`Couldn't save: ${e?.message || e}`);
    } finally {
      setSaving(false);
    }
  };

  const entries = Object.entries(editing ? form : card).filter(
    ([k]) => k !== '_docId' && k !== '_createdAt'
  );

  const renderValue = (k, v) => {
    if (!editing || SKIP_EDIT.has(k)) {
      const text = Array.isArray(v)
        ? v.join(', ')
        : typeof v === 'object' && v
        ? JSON.stringify(v)
        : String(v ?? '');
      return <div className="text-sm break-words"><RichText text={text} /></div>;
    }
    if (Array.isArray(v)) {
      return (
        <input className="input input-bordered input-sm w-full" value={v.join(', ')}
          onChange={(e) => setField(k, e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} />
      );
    }
    if (typeof v === 'boolean') {
      return <input type="checkbox" checked={v} onChange={(e) => setField(k, e.target.checked)} />;
    }
    if (typeof v === 'object' && v) {
      return (
        <textarea className="textarea textarea-bordered textarea-sm w-full font-mono text-xs"
          value={JSON.stringify(v, null, 2)}
          onChange={(e) => { try { setField(k, JSON.parse(e.target.value)); } catch { /* keep typing */ } }} />
      );
    }
    const long = String(v ?? '').length > 60;
    return long
      ? <textarea className="textarea textarea-bordered textarea-sm w-full" value={String(v ?? '')} onChange={(e) => setField(k, e.target.value)} />
      : <input className="input input-bordered input-sm w-full" value={String(v ?? '')} onChange={(e) => setField(k, e.target.value)} />;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-2" onClick={onClose}>
      <div className="bg-[#fdf6e3] rounded-xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-4 border-2 border-[#5c3a1e]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-bold break-words">
            {card.name || card.title || 'Card'}
            {scanned && <span className="ml-1 text-xs text-blue-600">☁</span>}
          </h3>
          <button className="btn btn-xs shrink-0" onClick={onClose}>Close</button>
        </div>
        <div className="space-y-2">
          {entries.map(([k, v]) => (
            <div key={k}>
              <div className="text-[11px] font-semibold text-gray-500 uppercase">{k}</div>
              {renderValue(k, v)}
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-3">
          {scanned && !editing && <button className="btn btn-sm btn-info" onClick={() => { setForm({ ...card }); setEditing(true); }}>Edit</button>}
          {scanned && editing && (
            <>
              <button className="btn btn-sm btn-success" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
              <button className="btn btn-sm" onClick={() => setEditing(false)}>Cancel</button>
            </>
          )}
          {!scanned && <span className="text-xs text-gray-500 self-center">Built-in card (read-only)</span>}
        </div>
      </div>
    </div>
  );
}

export default function DMCardLibrary() {
  const enemyMap = useEnemyCards();
  const hexOn = useHouseRules().hexEnabled;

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
    const enemyStatic = Object.entries(enemyMap || {})
      .filter(([world]) => hexOn || world !== 'Hexcrawl')
      .flatMap(([world, arr]) => flatten(arr, world));
    const gearList = hexOn ? gearCards : gearCards.filter((c) => c.source !== 'Hexcrawl');
    return [
      { id: 'enemy', label: 'Enemies', cards: enemyStatic,
        detail: (c) => [c.__world, (c.keywords || []).join(', ')].filter(Boolean).join(' · ') },
      { id: 'gear', label: 'Gear', cards: [...gearList, ...sGear],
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
  }, [enemyMap, sGear, sLoot, sArtifact, sDark, sDread, sEnc, sMap, sDepth, hexOn]);

  const [active, setActive] = useState('enemy');
  const [q, setQ] = useState('');
  const [detail, setDetail] = useState(null);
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
          <div
            key={c._docId || c.id || `${nameOf(c)}_${i}`}
            className="border rounded-lg p-2 bg-base-100 cursor-pointer hover:bg-amber-50"
            onClick={() => setDetail({ card: c, catId: active })}
          >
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
                  onClick={(e) => { e.stopPropagation(); handleDelete(c); }}
                  className="btn btn-xs btn-danger shrink-0"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {detail && (
        <CardDetailModal
          card={detail.card}
          catId={detail.catId}
          onClose={() => setDetail(null)}
        />
      )}
    </div>
  );
}
