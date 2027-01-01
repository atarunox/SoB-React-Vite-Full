import {campaignStorage} from '../../utils/campaignStorage.js';
import React, { useState, useEffect } from "react";
import { usePosse } from "../../context/PosseContext";

import { calculateCurrentStats } from '../../utils/calculateStats';
import { activeConditions, isDead, owedRolls } from '../../utils/heroConditions';
import DMChartPanel from './DMChartPanel';
import HeroCount from './HeroCount';
import './Players.css';

const getId = h => h.id ?? h.localId;
function PlayerCard({ hero, onRemove }) {
  const { stats } = calculateCurrentStats(hero);
  const conditions = activeConditions(hero);
  const pending = owedRolls(hero);
  const name = hero.name || 'Unnamed hero';
  const [open, setOpen] = useState(false);
  // Older saves can have a pool maximum outside the stats map.
  const health = stats.Health || hero.maxHealth || hero.health;
  const sanity = stats.Sanity || hero.maxSanity || hero.sanity;
  const resources = [
    ['Health', hero.currentHealth ?? health, health],
    ['Sanity', hero.currentSanity ?? sanity, sanity],
    ['Grit', stats.CurrentGrit, stats.Grit],
    ['Corruption', hero.currentCorruption ?? 0, stats['Max Corruption']],
  ];
  return <li className="dm-player">
    <button className="player-overview" aria-expanded={open} onClick={()=>setOpen(!open)}>
      <span className="player-name">{name}</span>
      <span>Level {hero.level || 1} · {hero.heroClass || hero.class || 'Hero'}</span>
      {isDead(hero) && <strong className="player-alert">Dead</strong>}
      <span className="player-values">
        {resources.map(([label, value, max])=>
          <span key={label} className={(label==='Corruption' ? value>0 : value===0) ? 'player-alert' : ''}>
            {label}<b>{value ?? '–'}{max>0 && <small> / {max}</small>}</b>
          </span>)}
      </span>
      {pending.length>0 && <strong className="player-alert">Roll due · {pending.map(r=>r.type).join(', ')}</strong>}
      <span className="player-more">Conditions &amp; charts{conditions.length>0 && ' · '+conditions.length+' active'}</span>
    </button>
    <div className="player-details" hidden={!open}>
      {conditions.length ? conditions.map((c,i)=><p key={i}><strong>{c.name}</strong> {c.effectText}</p>) : <p>No active conditions.</p>}
      <DMChartPanel hero={hero}/>
      {onRemove && getId(hero)!=null && <details>
        <summary>Roster actions</summary>
        <button className="btn player-alert" onClick={()=>onRemove(getId(hero),name)}>Delete {name} permanently</button>
      </details>}
    </div>
  </li>;
}

const POSSE_BUFFS_KEY = "sob:posseBuffs";
const POSSE_ITEMS_KEY = "sob:posseItems";

function loadArrayFromStorage(key) {
  try {
    const raw = campaignStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function DMPlayerList({ posse = [] }) {
  const { removeHero } = usePosse() || {};
  const handleRemoveHero = (id, name) => {
    if (!removeHero || id == null) return;
    if (!window.confirm(`Remove "${name || 'this hero'}" from the posse?\n\nThis permanently deletes the hero.`)) return;
    removeHero(id);
  };
  // optional: dedupe by id to avoid duplicate rows if the same hero appears twice
  const posseDedupe = React.useMemo(() => {
    const seen = new Set();
    const out = [];
    for (const h of Array.isArray(posse) ? posse : []) {
      // Only active heroes play — benched / retired (Hall of Fame) are managed on the Posse tab.
      if ((h?.rosterStatus || "active") !== "active") continue;
      const id = getId(h) ?? `noid:${h?.name ?? ""}`;
      if (seen.has(id)) continue;
      seen.add(id);
      out.push(h);
    }
    return out;
  }, [posse]);

  // Read posse buffs & items from campaignStorage (same source as PosseTab)
  const [posseBuffs, setPosseBuffs] = useState(() => loadArrayFromStorage(POSSE_BUFFS_KEY));
  const [posseItems, setPosseItems] = useState(() => loadArrayFromStorage(POSSE_ITEMS_KEY));
  const [showPosseExtras, setShowPosseExtras] = useState(false);

  // Re-sync whenever this component gains visibility (tab switch)
  useEffect(() => {
    const onFocus = () => {
      setPosseBuffs(loadArrayFromStorage(POSSE_BUFFS_KEY));
      setPosseItems(loadArrayFromStorage(POSSE_ITEMS_KEY));
    };
    window.addEventListener("focus", onFocus);
    // Also sync on an interval for tab-switch detection within the SPA
    const iv = setInterval(onFocus, 3000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(iv);
    };
  }, []);

  const activeBuffs = posseBuffs.filter((b) => !b.used);
  const usedBuffs = posseBuffs.filter((b) => b.used);
  const totalExtras = posseBuffs.length + posseItems.length;

  return (
    <div className="dm-players">
      <h2>Active heroes · {posseDedupe.length}</h2>
      <HeroCount />
      {!posseDedupe.length && <p>No active heroes. Add or activate a hero in Posse.</p>}
      <ul>
        {posseDedupe.map(hero=><PlayerCard key={getId(hero) ?? hero.name} hero={hero}
          onRemove={removeHero && handleRemoveHero}/>)}
      </ul>

      {/* Posse Buffs & Items (read-only DM view) */}
      {totalExtras > 0 && (
        <div className="border-t pt-3 mt-2">
          <button
            type="button"
            className="w-full flex items-center justify-between text-sm font-semibold text-gray-700"
            onClick={() => setShowPosseExtras((v) => !v)}
          >
            <span>
              Posse Buffs & Items{" "}
              <span className="text-xs font-normal text-gray-500">
                ({activeBuffs.length} active buff{activeBuffs.length !== 1 ? "s" : ""}
                {usedBuffs.length > 0 ? `, ${usedBuffs.length} used` : ""}
                {posseItems.length > 0
                  ? `, ${posseItems.length} item${posseItems.length !== 1 ? "s" : ""}`
                  : ""})
              </span>
            </span>
            <span className="text-xs">{showPosseExtras ? "▲ Hide" : "▼ Show"}</span>
          </button>

          {showPosseExtras && (
            <div className="mt-3 space-y-3">
              {/* Active Buffs */}
              {activeBuffs.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-green-700 mb-1">Active Buffs</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeBuffs.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-lg border border-green-300 bg-green-50 px-3 py-2"
                      >
                        <div className="font-semibold text-sm text-green-900">{b.name}</div>
                        {b.source && (
                          <div className="text-[11px] text-green-700">Source: {b.source}</div>
                        )}
                        {b.notes && (
                          <div className="text-xs text-green-800 mt-0.5">{b.notes}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Used / Expired Buffs */}
              {usedBuffs.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-gray-500 mb-1">
                    Used / Expired Buffs
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {usedBuffs.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 opacity-60"
                      >
                        <div className="font-semibold text-sm text-gray-700 line-through">
                          {b.name}
                        </div>
                        {b.source && (
                          <div className="text-[11px] text-gray-500">Source: {b.source}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Posse Items */}
              {posseItems.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-blue-700 mb-1">Shared Items</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {posseItems.map((it) => (
                      <div
                        key={it.id}
                        className="rounded-lg border border-blue-300 bg-blue-50 px-3 py-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm text-blue-900">{it.name}</span>
                          <span className="text-xs text-blue-700 font-medium">
                            x{it.qty ?? 1}
                          </span>
                        </div>
                        {it.notes && (
                          <div className="text-xs text-blue-800 mt-0.5">{it.notes}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-[11px] text-gray-400 italic">
                Read-only view — players manage these in the Posse tab.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
