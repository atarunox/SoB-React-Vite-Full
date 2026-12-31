import { threatLabel } from '../../utils/threatThemes';
import { homeDeck } from '../../utils/homeDecks';
import { withModeDice } from './exploreDice';
import React, { useState, useMemo } from 'react';
import { useWorld } from '../../context/WorldContext';
import { useAdventure } from '../../context/AdventureContext';
import { usePosse } from '../../context/PosseContext';
import { useCombatState } from "../../hooks/useCombatState";

import { useEnemyCards } from '../../hooks/useEnemyCards';
import { startThreat, getEliteAndBrutal } from '../../utils/threatGroups';

import DMActiveEnemiesPanel from './DMActiveEnemiesPanel';
import { victory } from '../../utils/battle.mjs';

const THREAT_LEVELS = ['low', 'medium', 'high', 'epic'];

export default function DMEnemyPanel({diceMode}) {
  const ENEMY_CARDS = useEnemyCards();
  const { world } = useWorld();
  const { state } = useAdventure() || {};
  const { posse } = usePosse();
  const { combatGroups, setCombatGroups } = useCombatState();
  const [drawnCard, setDrawnCard] = useState(null);
  const [threatLevel, setThreatLevel] = useState('low');

  // Only active heroes count toward enemy scaling (benched/retired don't).
  const activePosse = useMemo(
    () => (posse || []).filter(h => (h?.rosterStatus || 'active') === 'active'),
    [posse]
  );

  const { elite: eliteCount, brutal: isBrutal } = useMemo(
    () => getEliteAndBrutal(activePosse),
    [activePosse]
  );

  // Draw threat card and generate groups
  const drawThreatCard = async () => {
    if (victory(combatGroups) && !window.confirm('Start a new fight and discard the previous fight results? Unawarded XP will be lost.')) return;
    const fight = withModeDice(diceMode === 'manual', roll => startThreat(world, threatLevel, ENEMY_CARDS, activePosse, state?.active ? state.mission : null, roll, state?.minesThreats));
    if (fight === undefined) return;
    if (!fight) return alert('No playable Threat with complete enemy stats.');
    const { card, groups:newGroups } = fight;
    if (await setCombatGroups(prev => [...(prev || []), ...newGroups])) setDrawnCard(card);
  };

  // Check for Drifter presence for display
  const hasDrifter = posse.some(h => /drifter/i.test(h?.class || h?.heroClass || ''));
  const highestLevel = Math.max(...(posse.map(h => Number(h.level || h.Level || 1) || 1)), 1);

  return (
    <div>
      {/* Elite / Brutal info banner */}
      <div className="mb-3 p-2 rounded-lg bg-amber-900/20 border border-amber-700/40 text-sm">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-bold text-amber-950">Elite Abilities: {eliteCount}</span>
          {isBrutal && <span className="font-bold text-red-900 px-2 py-0.5 rounded bg-red-900/40 border border-red-700/50">BRUTAL</span>}
          <span className="text-xs text-amber-950">
            (Highest Lvl: {highestLevel}{hasDrifter ? ' • Drifter +1' : ''})
          </span>
        </div>
      </div>

      {world==='Mines' && homeDeck(world,state)==='Mines' && threatLevel!=='epic' && threatLabel(state?.minesThreats)!=='Mines' &&
        <p className="text-sm">Threat deck · {threatLabel(state.minesThreats)}</p>}
      {/* THREAT DRAWER */}
      <div className="mb-4 flex flex-col sm:flex-row items-start gap-2">
        <div className="flex gap-2 flex-wrap items-center">
          <select
            aria-label="Threat level"
            className="select select-bordered select-sm"
            value={threatLevel}
            onChange={e => setThreatLevel(e.target.value)}
          >
            {THREAT_LEVELS.map(lvl => (
              <option key={lvl} value={lvl}>{lvl.charAt(0).toUpperCase() + lvl.slice(1)}</option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={drawThreatCard}>
            Draw Threat Card ({world})
          </button>
          {combatGroups.length > 0 && (
            <button
              className="btn btn-sm btn-error btn-outline"
              onClick={async () => {
                if (window.confirm('Clear all enemies and unawarded XP for everyone?') && await setCombatGroups([])) setDrawnCard(null);
              }}
            >
              Clear All
            </button>
          )}
        </div>
        {drawnCard && (
          <div className="mt-2 sm:mt-0">
            <div className="font-bold">{drawnCard.name}</div>
            <div className="text-xs text-gray-500">{drawnCard.effect}</div>
          </div>
        )}
      </div>

      {/* Active enemies display with cycling/show-all view */}
      <DMActiveEnemiesPanel manual={diceMode === 'manual'}
        combatGroups={combatGroups}
        globalModifiers={[]}
        setCombatGroups={setCombatGroups}
        eliteCount={eliteCount}
        isBrutal={isBrutal}
        posse={posse}
      />
    </div>
  );
}
