import React, { useState, useMemo } from 'react';
import { useWorld } from '../../context/WorldContext';
import { usePosse } from '../../context/PosseContext';
import { useCombatState } from "../../hooks/useCombatState";

import { useEnemyCards } from '../../hooks/useEnemyCards';
import { THREAT_DECKS, getThreatDeck } from '../../data/enemies/threatDecks';
import { buildThreatGroups, getEliteAndBrutal } from '../../utils/threatGroups';

import DMActiveEnemiesPanel from './DMActiveEnemiesPanel';
import { victory } from '../../utils/battle.mjs';

const THREAT_LEVELS = ['low', 'medium', 'high', 'epic'];

export default function DMEnemyPanel() {
  const ENEMY_CARDS = useEnemyCards();
  const { world } = useWorld();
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
    const deck = getThreatDeck(world, threatLevel);
    if (!Array.isArray(deck) || deck.length === 0) {
      alert(`No threat deck for world "${world}" (${threatLevel}) or deck is empty.`);
      return;
    }
    const idx = Math.floor(Math.random() * deck.length);
    const card = deck[idx];

    if (!card || !Array.isArray(card.enemies)) {
      alert(`Threat card missing or has no enemies array!`);
      return;
    }

    const newGroups = buildThreatGroups(card, world, ENEMY_CARDS, activePosse);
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
          <span className="font-bold text-amber-200">Elite Abilities: {eliteCount}</span>
          {isBrutal && <span className="font-bold text-red-400 px-2 py-0.5 rounded bg-red-900/40 border border-red-700/50">BRUTAL</span>}
          <span className="text-xs text-amber-300/80">
            (Highest Lvl: {highestLevel}{hasDrifter ? ' • Drifter +1' : ''})
          </span>
        </div>
      </div>

      {/* THREAT DRAWER */}
      <div className="mb-4 flex flex-col sm:flex-row items-start gap-2">
        <div className="flex gap-2 items-center">
          <select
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
      <DMActiveEnemiesPanel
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
