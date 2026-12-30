import {campaignStorage} from '../utils/campaignStorage.js';
import {trackTransaction,snapshotStatus} from '../utils/saveStatus';
import { useEffect, useRef, useState } from 'react';
import { onSnapshot, runTransaction } from 'firebase/firestore';
import { doc, db, localMode } from '../firebase/campaignDb';
import { usePosse } from '../context/PosseContext';
import { survivors } from '../utils/battle.mjs';
import { useAdventure } from '../context/AdventureContext';
import { adventureLog } from '../utils/adventureLog';
import { sameSavedValue } from '../utils/sameSavedValue';

export const freshTurn = () => ({ round:1, done:[], resolved:{}, excluded:{} });
export const emptyField = () => ({ rev:0, groups:[], turn:freshTurn(), loot:[], rewards:null, healed:{} });
const cacheKey = 'sob_field_v1';
function loadLocal() {
  try {
    const saved = JSON.parse(campaignStorage.getItem(cacheKey));
    if (saved) return saved;
    const field = emptyField();
    field.groups = JSON.parse(campaignStorage.getItem('sob_combat_state_v4'))?.combatGroups
      ?? JSON.parse(campaignStorage.getItem('combatGroups')) ?? [];
    field.turn = { ...field.turn, ...JSON.parse(campaignStorage.getItem('sob_turnTracker')) };
    field.loot = JSON.parse(campaignStorage.getItem('sob_lootPool_v1')) || [];
    return field;
  } catch { return emptyField(); }
}
const decode = snap => snap.exists() ? JSON.parse(snap.data().state) : emptyField();
const stale = 'The fight changed on another device. Review the updated state and try again.';

function checkedJourney(now,journey) {
  const { state, patch } = journey;
  if (!now?.active || now.mission?.id !== state.mission?.id ||
      now.mission?.pending?.drawId !== state.mission?.pending?.drawId || now.mission?.rev !== state.mission?.rev ||
      (now.turn ?? 1) !== state.turn || !sameSavedValue(now.lastRoll ?? null,state.lastRoll ?? null) ||
      (now.trackLength ?? 12) !== state.trackLength || now.darkness !== state.darkness ||
      now.depth !== state.depth) throw Error('Adventure changed. Review the current route and retry.');
  // Route edits such as inserting a passage can replace existing tiles.
  // Refuse stale copies if a player edited one during this action.
  for (const key of Object.keys(patch)) {
    if (/^((fit|link|at):|overland$)/.test(key) && !sameSavedValue(now[key] ?? null,state[key] ?? null)) {
      throw Error('Map changed. Review the current route and retry.');
    }
  }
  return patch;
}

export function useBattlefield() {
  const {state,getLatestState} = useAdventure();
  const { posse, saveAwards, getLatestHero } = usePosse();
  const [field, setField] = useState(localMode ? loadLocal : emptyField);
  const latest = useRef(field);
  const [mode, setMode] = useState(localMode ? 'local' : 'connecting');
  const [connection,setConnection] = useState('Connecting');
  const [error, setError] = useState('');
  function accept(next) {
    if (next.rev < latest.current.rev) return;
    latest.current = next;
    setField(next);
  }
  useEffect(() => {
    if (localMode) return;
    return onSnapshot(doc(db,'gameState','battlefield'), {includeMetadataChanges:true}, snap => {
      setConnection(snapshotStatus(snap.metadata));
      try {
        accept(decode(snap));
        setMode('shared');
      } catch { setConnection('Check sync'); setError('Could not read the shared battlefield.'); }
    }, () => {
      setMode('blocked');
      setError('Battlefield sync unavailable. Check Firestore access to gameState/battlefield.');
    });
  }, []);

  // Actions that depend on a particular turn, card or reward require an
  // exact revision. Relative damage edits can rebase on the latest HP.
  async function commit(recipe, patches = [], rebase = false, journey = null) {
    const apply = (before, heroes) => {
      if (!rebase && field.rev !== before.rev) throw Error(stale);
      const next = recipe(before);
      if (!next) throw Error(stale);
      const changes = patches.map(({id, ...values}, i) => {
        const now = heroes[i];
        const original = posse.find(h => (h.id || h.localId) === id);
        if (!original || !now) throw Error('Hero unavailable.');
        for (const key of Object.keys(values)) {
          if (!sameSavedValue(now[key],original[key])) throw Error(stale);
        }
        return {id, ...values};
      });
      // Clearing a fight must never clear payments for restored adventure tracks.
      const journal = next.encounterJournal ?? before.encounterJournal;
      const activity = adventureLog(before,next,changes,heroes,state,journey?.patch?.mission);
      return { next: { ...next, ...(activity && {activity}), ...(journal && {encounterJournal:journal}), rev:before.rev + 1 }, changes };
    };
    try {
      setError('');
      if (mode === 'local') {
        // A manual roll or open sheet can outlive a change in this same tab.
        if (journey) checkedJourney(getLatestState(),journey);
        const {next, changes} = apply(latest.current, patches.map(p => getLatestHero(p.id)));
        campaignStorage.setItem(cacheKey, JSON.stringify(next));
        if (journey && Object.keys(journey.patch).length) journey.updateAdventure(journey.patch);
        accept(next);
        if (changes.length) await saveAwards(changes);
        return next;
      }
      if (mode !== 'shared') throw Error('Waiting for battlefield access. Check Firebase permissions.');
      const ref = doc(db,'gameState','battlefield');
      const next = await trackTransaction(runTransaction,db, async tx => {
        const before = decode(await tx.get(ref));
        const refs = patches.map(p => doc(db,'heroes',p.id));
        const snapshots = await Promise.all(refs.map(r => tx.get(r)));
        const result = apply(before, snapshots.map(s => s.data()));
        if (journey) {
          const adventure = doc(db,'gameState','adventure');
          const now = (await tx.get(adventure)).data();
          const patch = checkedJourney(now,journey);
          if (Object.keys(patch).length) tx.update(adventure, patch);
        }
        tx.set(ref, {rev:result.next.rev, state:JSON.stringify(result.next)});
        result.changes.forEach(({id, ...values}, i) =>
          tx.update(refs[i], JSON.parse(JSON.stringify({...values, updatedAt:Date.now()}))));
        return result.next;
      });
      accept(next);
      return next;
    } catch (e) {
      setError(e.code ? 'Battlefield save failed. Check your connection and retry.' : e.message);
      return null;
    }
  }

  function setCombatGroups(update, rebase = false) {
    const newId = globalThis.crypto?.randomUUID?.() ?? String(Date.now());
    return commit(prev => {
      const groups = typeof update === 'function' ? update(prev.groups) : update;
      const added = groups.filter(g => !prev.groups.some(p => p.id === g.id));
      const start = added.length && !prev.groups.some(g => survivors(g).length);
      if (prev.rewards && groups.length && !start) throw Error('This fight has already awarded XP.');
      if (start || !groups.length) {
        return { ...emptyField(), fightId:newId, loot:prev.loot, groups:start ? added : [] };
      }
      return { ...prev, groups };
    }, [], rebase);
  }
  return { field, commit, setCombatGroups, mode, error, connection, dismiss:() => setError('') };
}
