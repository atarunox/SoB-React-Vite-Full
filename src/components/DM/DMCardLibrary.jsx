import { labelsFor } from '../../data/maps/tileLabels';
import TileLabel from './TileLabel';
// src/components/DM/DMCardLibrary.jsx
// One place to browse every card documented in the app: the built-in decks
// (enemies incl. Scafford Lieutenants, gear, loot, artifacts, darkness, growing
// dread, encounters, maps, Ruinous Nightmares) merged with anything scanned and
// saved to the game. Scanned entries can be deleted here.
import PackPages from '../PackPages';
import React, { useMemo, useState } from 'react';
import useEnemyCards from '../../hooks/useEnemyCards';
import { gearCards } from '../../data/items/gearCards';
import { mineArtifacts } from '../../data/items/mineArtifacts';
import { otherWorldArtifacts } from '../../data/items/otherWorldArtifacts';
import { DARKNESS_CARDS } from '../../data/darknessCards';
import { SPANISH_DARKNESS, SPANISH_DREAD } from '../../data/spanishDarkness';
import { NORSE_DARKNESS, NORSE_DREAD } from '../../data/norseDarkness';
import { FORTRESS_DARKNESS, FORTRESS_DREAD } from '../../data/fortressDarkness';
import { villageDailyEvents } from '../../data/townLocations/FeudalVillage/villageDaily';
import { MISSIONS, MISSION_RULES } from '../../data/missions';
import { GROWING_DREAD_CARDS } from '../../data/growingDreadCards';
import { LOOT_DECKS } from '../../data/lootDecks';
import { ENCOUNTER_DECKS } from '../../data/encounters';
import { MAP_DECKS } from '../../data/maps';
import { ruinousNightmares } from '../../data/ruinousNightmares';
import { useScannedCards } from '../../hooks/useScannedCards';
import { deleteScannedCard, updateScannedCard } from '../../firebase/scannedCardsStore';
import { deleteScannedEnemy, updateScannedEnemy } from '../../firebase/scannedEnemiesStore';
import { RichText } from '../../utils/richText.jsx';
import { useHouseRules } from '../../utils/houseRules';
import { ruleLines } from '../../utils/ruleText';

const nameOf = (c) => c?.name || c?.title || c?.id || 'Unnamed';
const textOf = (c) => {
  const v = c?.effect ?? c?.text ?? c?.description ?? c?.rules?.text ?? (ruleLines(c?.rules).join(' ') || c?.flavor || '');
  return Array.isArray(v) ? v.join(' ') : String(v || '');
};
const flatten = (val, world) =>
  (Array.isArray(val) ? val : []).map((c) => ({ ...c, __world: c.__world || world || c._world || '' }));

const SKIP_EDIT = new Set(['_docId', '_type', '_createdAt', 'id', '__world']);

const fieldLabel = key => key.replace(/^_+/, '').replace(/([a-z])([A-Z])/g, '$1 $2').replaceAll('_',' ');
function CardValue({ value }) {
  if (Array.isArray(value)) {
    if (!value.some(v => v && typeof v==='object')) return <RichText text={value.join(', ')}/>;
    return <ul className="card-parts">{value.map((v,i)=><li key={i}><CardValue value={v}/></li>)}</ul>;
  }
  if (value && typeof value==='object') {
    return <dl>{Object.entries(value).map(([key,v])=>
      <div key={key}><dt>{fieldLabel(key)}</dt><dd><CardValue value={v}/></dd></div>)}</dl>;
  }
  return <RichText text={typeof value==='boolean' ? (value?'Yes':'No') : String(value ?? '')}/>;
}

function CardDetailModal({ card, catId, onClose }) {
  const dialog = React.useRef(null);
  React.useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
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

  const tile = !scanned && catId==='map' && card.image?.startsWith?.('/assets/images/maps/');
  const entries = Object.entries(editing ? form : card).filter(([k,v]) => {
    if (k==='_docId' || k==='_createdAt') return false;
    if (editing) return true;
    if (['name','id','noDraw'].includes(k) || (tile && k==='image')) return false;
    return v!=null && v!=='' && (!Array.isArray(v) || v.length>0);
  });

  const renderValue = (k, v) => {
    if (!editing || SKIP_EDIT.has(k)) {
      return <CardValue value={v}/>;
    }
    if (Array.isArray(v) && !v.some(part=>part && typeof part==="object")) {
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
    <dialog ref={dialog} aria-label={nameOf(card)} className="tool-card-dialog" onCancel={onClose}
      onClick={e=>{if(e.target===dialog.current) onClose()}}>
      <div className="p-4">
        <div className="card-dialog-head">
          <h3 className="text-lg font-bold break-words">
            {card.name || card.title || 'Card'}
            {scanned && <span className="ml-1 text-xs text-blue-600">☁</span>}
          </h3>
          <button className="btn btn-xs shrink-0" onClick={onClose}>Close</button>
        </div>
        {tile && <TileLabel image={card.image} detail />}
        {tile && <img src={card.image} alt={nameOf(card)+' map tile'} className="library-tile"/>}
        <div className="space-y-2">
          {entries.map(([k, v]) => (
            <div key={k}>
              <div className="text-[11px] font-semibold text-gray-500 uppercase">{fieldLabel(k)}</div>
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
    </dialog>
  );
}

// The whole Mission as text, so search finds words inside its rules.
const missionCards = MISSIONS.map((m) => ({ name: m.name, id: m.id, effect: [m.pack, 'Goal: ' + m.goal, 'Set up: ' + m.setup, ...[...m.rules, ...m.steps].map((r) => r.join(': ')),
  'Reward: ' + m.win.map((r) => r.plain || (r.action ? r.action + ': ' + r.text : r)).join(' '), 'Failure: ' + m.lose.map((r) => r.plain || (r.action ? r.action + ': ' + r.text : r)).join(' ')].join('\n') }));

const once = (cards) => cards.filter((c, n) => cards.findIndex((x) => x.name === c.name) === n);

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
      { id: 'fortressDarkness', label: 'Fortress Darkness', cards: once(FORTRESS_DARKNESS), detail: textOf },
      { id: 'fortressDread', label: 'Fortress Growing Dread', cards: once(FORTRESS_DREAD), detail: textOf },
      { id: 'spanishDarkness', label: 'Spanish Fort Darkness', cards: once(SPANISH_DARKNESS), detail: textOf },
      { id: 'norseDarkness', label: 'Norse Darkness', cards: once(NORSE_DARKNESS), detail: textOf },
      { id: 'norseDread', label: 'Norse Growing Dread', cards: once(NORSE_DREAD), detail: textOf },
      { id: 'spanishDread', label: 'Spanish Fort Growing Dread', cards: once(SPANISH_DREAD), detail: textOf },
      { id: 'villageDaily', label: 'Village Daily Events', cards: once(villageDailyEvents), detail: textOf },
      { id: 'encounter', label: 'Encounters',
        cards: [...Object.entries(ENCOUNTER_DECKS).flatMap(([w, a]) => flatten(a, w)), ...sEnc],
        detail: (c) => [c.__world, textOf(c)].filter(Boolean).join(' · ') },
      { id: 'map', label: 'Maps',
        cards: [...Object.entries(MAP_DECKS).flatMap(([w, a]) => flatten(a, w)), ...sMap],
        detail: (c) => [c.__world, ...labelsFor(c.image).map(x=>x.code)].filter(Boolean).join(' · ') },
      { id: 'depthEvent', label: 'Depth Events', cards: [...sDepth], detail: (c) => [String(c.depth ?? 'any'), textOf(c)].filter(Boolean).join(' · ') },
      { id: 'mission', label: 'Missions', cards: missionCards, detail: textOf },
      { id: 'missionRule', label: 'Mission rules', cards: MISSION_RULES, detail: textOf },
      { id: 'nightmare', label: 'Ruinous Nightmares', cards: [...ruinousNightmares], detail: textOf },
    ].map(cat => ({ ...cat, cards: cat.cards.filter(c => c._docId || !c.noDraw || c.townOnly || c.pack || c.feudal || c.gearHome) }));
  }, [enemyMap, sGear, sLoot, sArtifact, sDark, sDread, sEnc, sMap, sDepth, hexOn]);

  const [limit,setLimit] = useState(24);
  const [active, setActive] = useState('enemy');
  const [q, setQ] = useState('');
  const [scansOnly, setScansOnly] = useState(false);
  const [detail, setDetail] = useState(null);
  const cat = categories.find((c) => c.id === active) || categories[0];

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (cat.id === 'map' && !scansOnly && /^[a-z]+[0-9]+$/.test(needle)) {
      const matches = cat.cards.filter(c=>labelsFor(c.image).some(x=>x.code.toLowerCase()===needle));
      if (matches.length) return matches;
    }
    return cat.cards.filter(c => (!scansOnly || c._docId) &&
      [nameOf(c), textOf(c), cat.detail(c), c.world, c._world, c.townOnly, c.note, c.effects]
        .join(' ').toLowerCase().includes(needle));
  }, [cat, q, scansOnly]);

  React.useEffect(()=>setLimit(24),[active,q,scansOnly]);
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
    <div className="dm-tool library-tool">
      <h2>Card Library</h2>
      <PackPages/>
      <section className="tool-box">
        <label>Deck
          <select value={active} onChange={e=>setActive(e.target.value)}>
            {categories.map(c=><option key={c.id} value={c.id}>{c.label} ({c.cards.length})</option>)}
          </select>
        </label>
        <input type="search" aria-label="Search cards" value={q} onChange={e=>setQ(e.target.value)}
          placeholder="Search name, world or effect" />
        <div className="tool-row">
          <label><input type="checkbox" checked={scansOnly} onChange={e=>setScansOnly(e.target.checked)}/> Scanned only ({scannedCount})</label>
          <span role="status">{rows.length} of {cat.cards.length}</span>
        </div>
      </section>
      <div className="library-list">
        {!rows.length && <p>No matching cards. <button onClick={()=>{setQ('');setScansOnly(false)}}>Clear filters</button></p>}
        {rows.slice(0,limit).map((c,i)=><div className="library-row" key={c._docId || active+'-'+i}>
          <button className="library-open" onClick={()=>setDetail({card:c,catId:active})}>
            <strong>{nameOf(c)}</strong>
            {c._docId && <span>Scanned</span>}
            {c.townOnly && <span>{c.townOnly} only</span>}
            {c.copies>1 && <span>{c.copies} copies</span>}
            <small>{[cat.detail(c),c.note].filter(Boolean).join(' · ')}</small>
          </button>
          {c._docId && <button aria-label={'Delete '+nameOf(c)} onClick={()=>handleDelete(c)}>Delete</button>}
        </div>)}
      </div>

      {rows.length>limit && <button onClick={()=>setLimit(n=>n+24)}>
        Show more cards · {limit} of {rows.length}
      </button>}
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
