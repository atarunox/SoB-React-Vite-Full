import { liveStats } from '../../utils/eliteStats';
import {withVitals} from '../../utils/heroVitals';
import BattleBoard from './BattleBoard';
import {manualRoll} from '../IncomingHits';
import ConditionReminders from './ConditionReminders';
import EnemyAbilities from './EnemyAbilities';
import { useCombatState } from '../../hooks/useCombatState';
import { freshTurn } from '../../hooks/useBattlefield';
import { survivors, activateEnemies, regeneration } from '../../utils/battle.mjs';
import { calculateCurrentStats } from '../../utils/calculateStats';
import { resolveWillpowerPerHitThenSpiritArmorPerWound, resolveDefensePerHitThenArmorPerWound } from '../../utils/combatResolution';
import React, { useState, useMemo, useCallback } from 'react';
import { resolveActivationMarkers, getAllMarkers } from '../../utils/statusMarkers';
import { rollND } from '../../utils/diceHelpers';
import {getHeroInitiative,buildTurnOrder} from '../../utils/turnOrder';
import {heroPool} from '../../utils/heroPools';
import {activationHorror} from '../../utils/enemyMechanics';
import Reinforcements from './Reinforcements';
import { allergyHits, isDead } from '../../utils/heroConditions';
import {createPortal} from 'react-dom';
import HeroSheet from '../HeroSheet';
import { useAsk } from '../AskSheet';
import TileMap from './TileMap';
import {useAdventure} from '../../context/AdventureContext';
import {horrorReach,tileCount,tileRules,spendMatches,voicesFor} from '../../utils/positions';
import {rollVoices} from '../../utils/voices';

export default function DMTurnTracker({ headerActor, undoSlot, posse = [], combatGroups = [], board, diceMode, changeDice, openDrawer }) {
  const { battle: {field, commit} } = useCombatState();
  const { state } = useAdventure();
  const [showTiles, setShowTiles] = useState(false);
  const {round, done, resolved, excluded} = field.turn;
  const [busy, setBusy] = useState(false);
  const [ask, question] = useAsk();
  const [inRange, setInRange] = useState({});
  const [showSettings, setShowSettings] = useState(false);
  const [activationLog, setActivationLog] = useState(null);
  const changeTurn = patch => commit(f => ({...f, turn:{...f.turn, ...patch}}));
  const turnOrder = useMemo(
    () => buildTurnOrder(posse, combatGroups, excluded, round),
    [posse, combatGroups, excluded, round]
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

      const stones = allergyHits(entry.hero);
      if (stones) effects.push({ type: 'markers', label: `Dark Stone Allergy: ${stones} Hit${stones === 1 ? '' : 's'}` });

      for (const group of combatGroups) {
        if (!survivors(group).length || excluded[group.id]) continue;
        activationHorror(group).forEach((h, i) => effects.push({
          type: 'fear', reach: horrorReach(state, entry.hero, group, h.range),
          label: `${group.name}: ${h.name} — ${h.hits} Horror Hit(s)${h.sanity === 1 ? '' : `, ${h.sanity} Sanity each,`} if ${h.where}`,
          hits: h.hits, sanity: h.sanity, id: group.id + ':' + i,
        }));
      }
      const voices = voicesFor(state, entry.hero, posse, combatGroups);
      if (voices) effects.push({ type: 'fear', voices: true, reach: 'yes', id: 'voices', hits: voices.hits, sanity: 1,
        label: `Voices in the Dark — ${voices.hits} Horror Hits, ${voices.why}` });
      for (const r of tileRules(state, entry.hero)) effects.push({ type: 'tile', label: `Tile ${r.tile} · ${r.name}: ${r.text}` });
    }

    return effects;
  }, [combatGroups, excluded, state, posse]);

  const effects = current ? getActivationEffects(current) : [];
  // The tiles give the answer. A tick by the DM always wins.
  const isInRange = e => inRange[activationKey + e.id] ?? e.reach === 'yes';
  const horror = effects.filter(e => e.type === 'fear' && isInRange(e));
  // Arena Training activates a group twice in a round. It only heals once.
  const heals = current?.id === current?.group?.id;
  const hasEffects = current?.type === 'enemy'
    ? (heals && regeneration(current.group)) || survivors(current.group).some(f => getAllMarkers(f).length)
    : horror.length || allergyHits(current?.hero) || getAllMarkers(current?.hero).some(m => m.definition.applyAtActivation);

  const roll=diceMode==='manual' ? manualRoll : rollND;
  const unassigned=current?.type==='hero' && field.attacks?.[current.id];
  async function finish(resolveOnly = false) {
    if (!current || busy || (unassigned && !resolveOnly)) return;
    setBusy(true);
    let lost = false;
    let groups = combatGroups;
    const patches = [];
    const turn = {...field.turn};
    try {
      if (hasEffects && !alreadyResolved) {
        let log;
        if (current.type === 'enemy') {
          const result = await activateEnemies(current.group, roll, {heroes:posse.filter(h => !isDead(h) && (h.currentHealth ?? 1) > 0 && (h.currentSanity ?? 1) > 0).length, heals});
          groups = groups.map(g => g.id === current.group.id ? result.group : g);
          log = result.log;
        } else {
          let next = withVitals(current.hero);
          const result = await resolveActivationMarkers({
            ui: { roll, reroll:roll }, hero: next, heroId: current.id,
            updateHero: (_, change) => { next = change(next); },
          });
          let currentHealth = Math.max(0, Number(next.currentHealth ?? next.maxHealth ?? 10) - result.wounds);
          const patch = { currentHealth };
          if (next.markers) patch.markers = next.markers;
          log = result.log;
          const stones = allergyHits(next);
          if (stones && currentHealth > 0) {
            const stats = calculateCurrentStats(next).stats;
            const hurt = await resolveDefensePerHitThenArmorPerWound({
              hero: { ...next, ...patch }, heroId: current.id, hits: stones, woundsPerHit: 1,
              getStat: (_, key) => stats[key], ui: { roll, reroll:roll,
                promptChoice: async (message, choices) => await ask({ title: 'Spend Grit?', text: message, options: choices.map(c => c.label) }) === 0 ? 0 : 1 },
              updateHero: (_, change) => Object.assign(patch, change),
            });
            currentHealth = Math.max(0, currentHealth - hurt.wounds);
            patch.currentHealth = currentHealth;
            log.push('Dark Stone Allergy', ...hurt.log);
          }
          const taken = [];
          for (const h of horror) {
            if (!h.voices) { taken.push(h); continue; }
            const matches = spendMatches({ ...next, ...patch });
            if (matches && window.confirm(`${current.name} has Matches. Discard them to ignore Voices in the Dark?`)) {
              Object.assign(patch, matches);
              log.push('Matches discarded: Voices in the Dark ignored.');
              continue;
            }
            const heard = await rollVoices(h.hits, roll);
            log.push(`Voices in the Dark: ${heard} Horror Hit${heard === 1 ? '' : 's'}.`);
            taken.push({ ...h, hits: heard });
          }
          // Hits that do the same Sanity Damage are saved together.
          for (const sanity of new Set(taken.map(h => h.sanity))) {
            const stats = calculateCurrentStats(next).stats;
            const hits = taken.reduce((n, h) => n + (h.sanity === sanity ? h.hits : 0), 0);
            const result = await resolveWillpowerPerHitThenSpiritArmorPerWound({
              hero: { ...next, ...patch }, heroId: current.id, hits, woundsPerHit: sanity,
              getStat: (_, key) => stats[key], ui: { roll, reroll:roll,
                promptChoice: async (message, choices) => await ask({ title: 'Spend Grit?', text: message, options: choices.map(c => c.label) }) === 0 ? 0 : 1 },
              updateHero: (_, change) => Object.assign(patch, change),
            });
            patch.currentSanity = Math.max(0, (patch.currentSanity ?? next.currentSanity ?? next.maxSanity ?? 10) - result.wounds);
            log.push(...result.log);
          }
          patches.push({id: current.id, ...patch});
          lost = result.lostActivation || currentHealth === 0 || patch.currentSanity === 0;
        }
        turn.resolved = {...resolved, [activationKey]:true};
        setActivationLog([current.name, ...log]);
      } else setActivationLog(null);
      if (!resolveOnly || lost) turn.done = [...done, current.id];
      const remaining = buildTurnOrder(posse.map(h => ({...h, ...patches.find(p => p.id === (h.id || h.localId))})), groups, excluded, round);
      if (!remaining.some(e => !turn.done.includes(e.id))) {
        turn.round++;
        turn.done = [];
        // A new turn: Mana, Faith and Magik come back without anyone tapping for it.
        for (const h of posse) {
          const id = h.id || h.localId, mine = patches.find(p => p.id === id), pool = heroPool({...h, ...mine});
          if (!pool?.refills || pool.value >= pool.max || isDead(h)) continue;
          if (mine) mine[pool.field] = pool.max; else patches.push({id, [pool.field]: pool.max});
        }
      }
      await commit(f => ({...f, groups, turn}), patches);
    } catch (error) {
      setActivationLog([error.name==='AbortError'?'Roll cancelled. No changes applied.':error.message]);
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
  const enemyStart = current?.type==='enemy' ? [
    ...(heals && regeneration(current.group) ? ['Regeneration · surviving wounded figures'] : []),
    ...survivors(current.group).flatMap(f=>getAllMarkers(f).map(m=>'#'+(f.index+1)+' · '+m.count+'× '+m.definition.name))
  ] : [];
  const startCue = horror.length ? 'Horror · Willpower' :
    effects.some(e=>e.type==='fear' && e.reach==='ask') ? 'Check Fear / Terror range' :
    current?.type==='enemy' && heals && regeneration(current.group) ? 'Regeneration' : 'Check start effects';
  const effectPanel=<>
          {enemyStart.map((text,i)=><p key={i}>{text}</p>)}
          {!!horror.length && !alreadyResolved && <p className="font-semibold">Resolve includes Willpower saves and applicable Spirit Armor.</p>}
          {/* Activation effects */}
          {effects.length > 0 && (
            <div className="space-y-1">
              {!board && <p className="text-xs font-bold text-gray-600 uppercase">Start of Activation</p>}
              {effects.map((eff, i) => (
                <div key={i} className={`text-sm px-2 py-1 rounded ${
                  eff.type === 'fear' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                  eff.type === 'markers' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                  'bg-gray-100'
                }`}>
                  {eff.type === 'fear' ? <label>
                    <input type="checkbox" className="mr-2" disabled={busy || alreadyResolved}
                      checked={isInRange(eff)}
                      onChange={e => setInRange({ ...inRange, [activationKey + eff.id]: e.target.checked })} />
                    {eff.voices ? '' : {yes:'In range · ',no:'Not in range · ',ask:'Next to it? · '}[isInRange(eff) ? 'yes' : eff.reach]}{eff.label}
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


          {!board && current?.type==='hero' && tileCount(state)>0 && <button type="button" className="btn min-h-[44px]" onClick={()=>setShowTiles(true)}>Tiles: move someone</button>}
          {showTiles && <HeroSheet title="Who is where" close={()=>setShowTiles(false)}><TileMap posse={posse} manual={diceMode==='manual'} /></HeroSheet>}
  </>;
  const needsCheck = !resolved['check:'+activationKey] &&
    effects.some(e=>e.type==='tile' || (e.type==='fear' && e.reach==='ask'));
  if (headerActor) {
    if (current?.type!==headerActor.type || current.id!==headerActor.id) return null;
    const check = !alreadyResolved && (hasEffects || needsCheck);
    const enemy = current.type==='enemy';
    const pending = field.attacks?.[current.id];
    return <button type="button" disabled={busy || !!pending || !!check}
      title={pending?'Finish assigning hits':check?'DM must check start effects':current.name}
      onClick={()=>finish()}>{pending?'Roll damage':check?(enemy?'Start effects':'DM check'):'End turn'}</button>;
  }
  if (board) return <>{question}<BattleBoard {...{current,turnOrder,undoSlot,round,done,prevTurn,finish,busy,alreadyResolved,
    effectPanel,hasEffects,startCue,diceMode,changeDice,openDrawer}} posse={posse.filter(h=>!isDead(h))} key={field.fightId}
    needsCheck={needsCheck} confirmCheck={()=>changeTurn({resolved:{...resolved,['check:'+activationKey]:true}})} tiles={tileCount(state)>0} nextRound={()=>changeTurn({round:round+1,done:[]})}/></>;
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
      {question}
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

      <Reinforcements heroes={posse.length} />
      {current?.type === 'hero' && <ConditionReminders heroes={[current.hero]} when="turn" />}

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
                {entry.fear?.map((h, i) => (
                  <span key={i} className="text-xs px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded">
                    {h.name}
                  </span>
                ))}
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

          {current.type==='enemy' && <EnemyAbilities key={current.id} group={current.group} compact />}
          {!!hasEffects && <p className="text-sm">{alreadyResolved ? 'Start effects resolved.' : 'Resolve start effects before acting. Ending the turn also resolves pending effects.'}</p>}
          {effectPanel}
          <div className="flex flex-wrap gap-2 pt-1">
            {undoSlot && createPortal(<button disabled={busy || (!done.length && round===1)}
              title="Undo turn advance only" onClick={prevTurn}>↶ Undo</button>,undoSlot)}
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
              disabled={busy || !!unassigned} onClick={() => finish()}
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
            <span className="text-xs text-gray-400">Init {liveStats(group).initiative ?? '?'}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
