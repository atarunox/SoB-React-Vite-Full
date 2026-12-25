import { useCombatState } from '../../hooks/useCombatState';
import { freshTurn } from '../../hooks/useBattlefield';
import { survivors, activateEnemies, regeneration } from '../../utils/battle.mjs';
import { calculateCurrentStats } from '../../utils/calculateStats';
import { resolveWillpowerPerHitThenSpiritArmorPerWound } from '../../utils/combatResolution';
import React, { useState, useMemo, useCallback } from 'react';
import { resolveActivationMarkers, getAllMarkers } from '../../utils/statusMarkers';
import { rollND } from '../../utils/diceHelpers';



function getHeroInitiative(hero) {
  return Number(calculateCurrentStats(hero).stats?.Initiative ?? hero?.stats?.Initiative ?? hero?.initiative ?? 4);
}

function parseFearFromGroup(group) {
  const abilities = group.baseStats?.abilities || [];
  for (const a of abilities) {
    const m = String(a).match(/(?:Unspeakable\s+)?(?:Terror|Fear)\s*\((\d+)\)/i);
    if (m) {
      const hits = parseInt(m[1], 10);
      const isUnspeakable = /unspeakable\s+terror/i.test(a);
      const isTerror = /(?<!unspeakable\s)terror\s*\(/i.test(a);
      const range = isUnspeakable ? 'same or adjacent Map Tile'
        : isTerror ? 'same Map Tile'
        : 'adjacent';
      return { hits, range, label: isUnspeakable ? `Unspeakable Terror (${hits})` : isTerror ? `Terror (${hits})` : `Fear (${hits})` };
    }
  }
  return null;
}

function buildTurnOrder(posse, combatGroups, excluded) {
  const entries = [];

  for (const hero of posse) {
    const id = hero.id || hero.localId;
    if (excluded[id] || hero.currentHealth === 0 || hero.currentSanity === 0) continue;
    entries.push({
      type: 'hero',
      id,
      name: hero.name || 'Unknown Hero',
      initiative: getHeroInitiative(hero),
      hero,
    });
  }

  for (const group of combatGroups) {
    const living = survivors(group).length;
    if (!living || excluded[group.id]) continue;
    const init = group.modifiedStats?.initiative ?? group.baseStats?.initiative ?? 0;
    entries.push({
      type: 'enemy',
      id: group.id,
      name: `${group.name} (×${living})`,
      initiative: Number(init),
      group,
      fear: parseFearFromGroup(group),
    });
    if (group.baseStats?.arenaTraining) {
      const entry = entries.at(-1);
      entries.push({...entry, id:group.id + ':arena', name:entry.name + ' · Arena Training',
        initiative:entry.initiative - 3});
    }
  }

  entries.sort((a, b) => b.initiative - a.initiative);
  return entries;
}

export default function DMTurnTracker({ posse = [], combatGroups = [] }) {
  const { battle: {field, commit} } = useCombatState();
  const {round, done, resolved, excluded} = field.turn;
  const [busy, setBusy] = useState(false);
  const [inRange, setInRange] = useState({});
  const [showSettings, setShowSettings] = useState(false);
  const [activationLog, setActivationLog] = useState(null);
  const changeTurn = patch => commit(f => ({...f, turn:{...f.turn, ...patch}}));
  const turnOrder = useMemo(
    () => buildTurnOrder(posse, combatGroups, excluded),
    [posse, combatGroups, excluded]
  );

  const currentIdx = turnOrder.findIndex(entry => !done.includes(entry.id));
  const current = turnOrder[currentIdx];
  const activationKey = field.fightId + ':' + round + ':' + current?.id;
  const alreadyResolved = !!resolved[activationKey];

  const toggleExclude = id => changeTurn({excluded:{...excluded, [id]:!excluded[id]}});
  const getActivationEffects = useCallback((entry) => {
    const effects = [];

    if (entry.type === 'hero') {
      const markers = getAllMarkers(entry.hero);
      if (markers.length > 0) {
        effects.push({
          type: 'markers',
          label: `Markers: ${markers.map(m => `${m.count}× ${m.definition.name}`).join(', ')}`,
        });
      }

      for (const group of combatGroups) {
        if (!survivors(group).length || excluded[group.id]) continue;
        const fear = parseFearFromGroup(group);
        if (fear) {
          effects.push({
            type: 'fear',
            label: `${group.name}: ${fear.label} — ${fear.hits} Horror Hit(s) if ${fear.range}`,
            hits: fear.hits,
            groupId: group.id,
            enemyName: group.name,
          });
        }
      }
    }

    return effects;
  }, [combatGroups, excluded]);

  const effects = current ? getActivationEffects(current) : [];
  const horrorHits = effects.reduce((total, effect) =>
    total + (effect.type === 'fear' && inRange[activationKey + effect.groupId] ? effect.hits : 0), 0);
  const hasEffects = current?.type === 'enemy'
    ? regeneration(current.group) || survivors(current.group).some(f => getAllMarkers(f).length)
    : horrorHits || getAllMarkers(current?.hero).some(m => m.definition.applyAtActivation);

  async function finish(resolveOnly = false) {
    if (!current || busy) return;
    setBusy(true);
    let lost = false;
    let groups = combatGroups;
    const patches = [];
    const turn = {...field.turn};
    try {
      if (hasEffects && !alreadyResolved) {
        let log;
        if (current.type === 'enemy') {
          const result = await activateEnemies(current.group, rollND);
          groups = groups.map(g => g.id === current.group.id ? result.group : g);
          log = result.log;
        } else {
          let next = current.hero;
          const result = await resolveActivationMarkers({
            ui: { roll: rollND }, hero: next, heroId: current.id,
            updateHero: (_, change) => { next = change(next); },
          });
          const currentHealth = Math.max(0, Number(next.currentHealth ?? next.maxHealth ?? 10) - result.wounds);
          const patch = { currentHealth };
          if (next.markers) patch.markers = next.markers;
          log = result.log;
          if (horrorHits) {
            const stats = calculateCurrentStats(next).stats;
            const horror = await resolveWillpowerPerHitThenSpiritArmorPerWound({
              hero: { ...next }, heroId: current.id, hits: horrorHits, woundsPerHit: 1,
              getStat: (_, key) => stats[key], ui: { roll: rollND,
                promptChoice: message => window.confirm(message) ? 0 : 1 },
              updateHero: (_, change) => Object.assign(patch, change),
            });
            patch.currentSanity = Math.max(0, (next.currentSanity ?? next.maxSanity ?? 10) - horror.wounds);
            log.push(...horror.log);
          }
          patches.push({id: current.id, ...patch});
          lost = result.lostActivation || currentHealth === 0;
        }
        turn.resolved = {...resolved, [activationKey]:true};
        setActivationLog([current.name, ...log]);
      } else setActivationLog(null);
      if (!resolveOnly || lost) turn.done = [...done, current.id];
      const remaining = buildTurnOrder(posse.map(h => ({...h, ...patches.find(p => p.id === (h.id || h.localId))})), groups, excluded);
      if (!remaining.some(e => !turn.done.includes(e.id))) {
        turn.round++;
        turn.done = [];
      }
      await commit(f => ({...f, groups, turn}), patches);
    } finally { setBusy(false); }
  }

  function prevTurn() {
    setActivationLog(null);
    if (done.length) changeTurn({done:done.slice(0,-1)});
    else if (round > 1) changeTurn({round:round-1, done:turnOrder.slice(0,-1).map(e => e.id)});
  }
  function resetTracker() {
    changeTurn({...freshTurn(), excluded});
    setInRange({});
    setActivationLog(null);
  }
  if (turnOrder.length === 0) {
    return (
      <div className="p-4 bg-white rounded shadow">
        <h2 className="text-xl font-bold mb-2">Initiative Tracker</h2>
        <p className="text-gray-500 text-sm">No heroes or enemies in combat. Add enemies from the Enemies tab and make sure heroes are in the posse.</p>
        <button className="btn btn-sm btn-outline mt-2 min-h-[44px]" onClick={() => setShowSettings(!showSettings)}>
          {showSettings ? 'Hide Settings' : 'Settings'}
        </button>
        {showSettings && (
          <ExcludeSettings posse={posse} combatGroups={combatGroups} excluded={excluded} toggleExclude={toggleExclude} />
        )}
      </div>
    );
  }

  return (
    <div className="p-4 bg-white rounded shadow space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-xl font-bold">Initiative Tracker</h2>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold bg-gray-100 px-3 py-1 rounded">Round {round}</span>
          <button className="btn btn-xs btn-outline min-h-[36px]" onClick={() => setShowSettings(!showSettings)}>
            {showSettings ? 'Hide' : 'Settings'}
          </button>
          <button className="btn btn-xs btn-ghost text-red-500 min-h-[36px]" onClick={resetTracker}>Reset</button>
        </div>
      </div>

      {showSettings && (
        <ExcludeSettings posse={posse} combatGroups={combatGroups} excluded={excluded} toggleExclude={toggleExclude} />
      )}

      {/* Turn order list */}
      <div className="space-y-1">
        {turnOrder.map((entry, idx) => {
          const isCurrent = idx === currentIdx;
          const wasActivated = done.includes(entry.id);
          const isHero = entry.type === 'hero';

          return (
            <div
              key={entry.id}
              className={`flex items-center justify-between px-3 py-2 rounded text-sm transition-colors ${
                isCurrent
                  ? isHero ? 'bg-blue-100 border-2 border-blue-400 font-bold' : 'bg-red-100 border-2 border-red-400 font-bold'
                  : wasActivated ? 'bg-gray-100 text-gray-400' : 'bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`text-xs px-1.5 py-0.5 rounded ${isHero ? 'bg-blue-200 text-blue-800' : 'bg-red-200 text-red-800'}`}>
                  {isHero ? 'H' : 'E'}
                </span>
                <span>{entry.name}</span>
                {entry.fear && (
                  <span className="text-xs px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded">
                    {entry.fear.label}
                  </span>
                )}
              </div>
              <span className="text-xs text-gray-500 font-mono">Init {entry.initiative}</span>
            </div>
          );
        })}
      </div>

      {/* Current activation panel */}
      {!current && <button className="btn" onClick={() => changeTurn({round: round+1, done:[]})}>Start next round</button>}
      {current && (
        <div className={`border-2 rounded-lg p-3 space-y-2 ${current.type === 'hero' ? 'border-blue-300 bg-blue-50' : 'border-red-300 bg-red-50'}`}>
          <div className="flex items-center justify-between">
            <h3 className="font-bold">
              {current.type === 'hero' ? '🎯' : '💀'} {current.name}'s Activation
            </h3>
            <span className="text-xs text-gray-500">Init {current.initiative}</span>
          </div>

          {!!hasEffects && <p className="text-sm">{alreadyResolved ? 'Start effects resolved.' : 'Resolve start effects before acting. Ending the turn also resolves pending effects.'}</p>}
          {/* Activation effects */}
          {effects.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-600 uppercase">Start of Activation:</p>
              {effects.map((eff, i) => (
                <div key={i} className={`text-sm px-2 py-1 rounded ${
                  eff.type === 'fear' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                  eff.type === 'markers' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                  'bg-gray-100'
                }`}>
                  {eff.type === 'fear' ? <label>
                    <input type="checkbox" className="mr-2" disabled={busy || alreadyResolved}
                      checked={!!inRange[activationKey + eff.groupId]}
                      onChange={e => setInRange({ ...inRange, [activationKey + eff.groupId]: e.target.checked })} />
                    In range · {eff.label}
                  </label> : eff.label}
                </div>
              ))}
            </div>
          )}

          {/* Activation log */}
          {activationLog && (
            <div className="text-xs bg-white/80 rounded p-2 border border-gray-200 max-h-32 overflow-y-auto">
              {activationLog.map((line, i) => <p key={i}>{line}</p>)}
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <button className="btn btn-sm btn-outline min-h-[44px]" disabled={busy} onClick={prevTurn}>
              ← Prev
            </button>
            {!!hasEffects && !alreadyResolved && (
              <button
                className="btn btn-sm btn-warning min-h-[44px]"
                disabled={busy} onClick={() => finish(true)}
              >
                Resolve start effects
              </button>
            )}
            <button
              className={`btn btn-sm min-h-[44px] ${current.type === 'hero' ? 'btn-primary' : 'btn-error'}`}
              disabled={busy} onClick={() => finish()}
            >
              End Turn → Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ExcludeSettings({ posse, combatGroups, excluded, toggleExclude }) {
  return (
    <div className="bg-gray-50 rounded p-3 space-y-2 border border-gray-200">
      <p className="text-xs font-bold text-gray-500 uppercase">Include in Tracker:</p>
      <div className="space-y-1">
        {posse.map(hero => {
          const id = hero.id || hero.localId;
          return (
            <label key={id} className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={!excluded[id]}
                onChange={() => toggleExclude(id)}
                className="checkbox checkbox-sm"
              />
              <span className="text-blue-700">{hero.name || 'Unknown Hero'}</span>
              <span className="text-xs text-gray-400">Init {getHeroInitiative(hero)}</span>
            </label>
          );
        })}
        {combatGroups.map(group => (
          <label key={group.id} className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={!excluded[group.id]}
              onChange={() => toggleExclude(group.id)}
              className="checkbox checkbox-sm"
            />
            <span className="text-red-700">{group.name} (×{group.count})</span>
            <span className="text-xs text-gray-400">Init {group.baseStats?.initiative ?? '?'}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
