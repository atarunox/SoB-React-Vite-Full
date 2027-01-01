import { knowledgeOf } from '../utils/archive';
import { crossThemesOn, setCombined, setCrossing } from '../utils/themes';
import { setRivalLevel } from '../utils/rivals';
import {campaignStorage} from '../utils/campaignStorage.js';
import {trackTransaction,snapshotStatus} from '../utils/saveStatus';
import { moveDarkness } from '../utils/depthTrack';
import { enterMine, overlandOf } from '../utils/overland';
import { holdBack } from '../utils/holdBack';
import { arriveFromAdventure, loadTownState } from '../utils/townState';
import { sameSavedValue } from '../utils/sameSavedValue';
import { newMission } from '../utils/mission.mjs';
import { saveWithHistory, TRACK, validSave } from '../utils/saveHistory.mjs';
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { doc, db } from '../firebase/campaignDb';
import { setDoc, onSnapshot, runTransaction } from 'firebase/firestore';

const AdventureContext = createContext(null);

const LS_KEY = TRACK;
const FIRESTORE_DOC = 'gameState';
const FIRESTORE_ID = 'adventure';

const DEFAULT_STATE = {
  depth: 0,
  darkness: 12,
  turn: 1,
  lanternBearerId: null,
  trackLength: 12,
  growingDreadSpaces: [3, 6, 9],
  bloodSpatterSpaces: [2, 5, 8, 11],
  hbtdThreshold: 7,
  lastRoll: null,
  active: false,
  // Optional run modifiers chosen at setup (extensible for themed/challenge runs).
  modifiers: {
    nightmare: { enabled: false, level: 1 }, // Ruinous Nightmares: level 1-3
  },
};

/** The Trederran Camp outlasts every Adventure. Leaving on one ends the Camp Stay. */
const leaveCamp = (camp) => (camp?.stay ? { ...camp, damage: {}, stay: { ...camp.stay, phase: 'over', visits: {}, today: {} } } : camp || null);

function loadLocal() {
  try {
    const raw = campaignStorage.getItem(LS_KEY);
    const saved = JSON.parse(raw);
    return validSave(TRACK, saved) ? { ...DEFAULT_STATE, ...saved } : { ...DEFAULT_STATE };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function AdventureProvider({ children }) {
  const [state, setState] = useState(loadLocal);
  // Decks read these outside React. Set before any child renders.
  setCrossing(crossThemesOn(state)); setCombined(state); setRivalLevel(state);
  const [syncError, setSyncError] = useState('');
  const [storageError, setStorageError] = useState('');
  const [connection, setConnection] = useState('Connecting');

  const initialState = useRef(state);
  useEffect(() => {
    if (state === initialState.current) return;
    try {
      saveWithHistory(TRACK, state);
      setStorageError('');
    } catch {
      setStorageError('Adventure or backup could not be saved on this device.');
    }
  }, [state]);
  const current = useRef(state);
  const hasRemote = useRef(false);
  const isLocal = !db || db.localMode;

  const [arrivalError, setArrivalError] = useState('');
  useEffect(() => {
    const id = state.mission?.arrival;
    if (!id || state.active || (!isLocal && !hasRemote.current)) return;
    let cancelled = false;
    async function applyArrival() {
      if (campaignStorage.getItem('sob_last_arrival') === id) return;
      // Load first so saving the stay and clearing the previous rolls happen
      // together. Ignore an obsolete arrival if the mission changed meanwhile.
      const { clearEventsForNewStay } = await import('../utils/locationEventsEngine');
      if (cancelled || current.current.active || current.current.mission?.arrival !== id) return;
      // Another phone may have started this stay, and shops may have been used since.
      if (loadTownState().arrivalId !== id || isLocal) {
        arriveFromAdventure(id);
        clearEventsForNewStay(id);
      } else clearEventsForNewStay(id, true);
      campaignStorage.setItem('sob_last_arrival', id);
      setArrivalError('');
    }
    applyArrival().catch(() => {
      if (!cancelled) setArrivalError('Town arrival could not be completed here. Check the connection and browser storage, then reload.');
    });
    return () => { cancelled = true; };
  }, [state, isLocal]);

  // Firebase real-time listener
  useEffect(() => {
    if (isLocal) return;
    const ref = doc(db, FIRESTORE_DOC, FIRESTORE_ID);
    const unsub = onSnapshot(ref, {includeMetadataChanges:true}, (snap) => {
      setConnection(snapshotStatus(snap.metadata));
      if (snap.metadata?.fromCache && !hasRemote.current) return;
      if (!snap.metadata?.fromCache) hasRemote.current = true;
      if (snap.exists()) {
        const data = { ...DEFAULT_STATE, ...snap.data() };
        current.current = data;
        hasRemote.current = true;
        setState(data);
        setSyncError('');
      } else if (!snap.metadata?.fromCache) {
        current.current = {...DEFAULT_STATE};
        setState(current.current);
      }
    }, (err) => {
      setSyncError('Adventure updates from the cloud are unavailable.');
      console.warn('[Adventure] Firestore listener error:', err.message);
    });
    return unsub;
  }, [isLocal]);

  // Publish only the changed fields so exploring and moving darkness on
  // separate devices do not undo each other. Resets replace the whole track.
  const updateAdventure = useCallback((patch, replace = false) => {
    // A cached map can predate another phone's moves. Never send that whole
    // track as the first write when tapping a position or tile link on reload.
    if (!isLocal && !hasRemote.current && !replace) {
      setSyncError('Wait for the shared adventure to load, then try again.');
      return;
    }
    const prev = current.current;
    const next = typeof patch === 'function' ? patch(prev) : replace ? {...DEFAULT_STATE,...patch} : { ...prev, ...patch };
    current.current = next;
    setState(next);
    if (isLocal) return;
    const changes = replace || !hasRemote.current ? next :
      Object.fromEntries(Object.entries(next).filter(([key, value]) => value !== prev[key]));
    if (!Object.keys(changes).length) return;
    return setDoc(doc(db, FIRESTORE_DOC, FIRESTORE_ID), changes, { merge: !replace })
      .catch(err => {
        setSyncError('The adventure could not be synced to the cloud.');
        console.warn('[Adventure] Firestore write error:', err.message);
      });
  }, [isLocal]);

  // Replace the document, not just its present keys. Newer tiles and doors
  // must not leak into the restored map. Reject a change since confirmation.
  const restoreTrack = useCallback(async (view, saved) => {
    if (!validSave(TRACK, saved)) return false;
    if (isLocal) {
      if (current.current !== view) return false;
      updateAdventure({...saved,minesThreats:view.minesThreats ?? null,overland:view.overland || null,camp:view.camp || null}, true);
      return true;
    }
    if (!hasRemote.current) return false;
    const ref = doc(db, FIRESTORE_DOC, FIRESTORE_ID);
    try {
      return await trackTransaction(runTransaction,db, async tx => {
        const now = {...DEFAULT_STATE, ...(await tx.get(ref)).data()};
        if (!sameSavedValue(now,view)) return false;
        // A backup of the track must not undo what happened on the Overland Map.
        tx.set(ref, {...saved,minesThreats:now.minesThreats ?? null,overland:now.overland || null,townShared:now.townShared || null,camp:now.camp || null});
        return true;
      });
    } catch { return false; }
  }, [isLocal,updateAdventure]);

  // Re-evaluate only relative operations on retries. A change of mission,
  // track length or map layout must never redirect an old tap.
  const editTrack = useCallback(async (view, recipe, map = false) => {
    const patchFor = latest => {
      if (!view.active || !latest.active || latest.mission?.id !== view.mission?.id ||
          latest.trackLength !== view.trackLength || latest.mission?.card !== view.mission?.card)
        throw Error('Adventure changed');
      if (map && (!view.mission?.id || latest.mission.tiles.length !== view.mission.tiles.length))
        throw Error('Map changed');
      return recipe(latest);
    };
    try {
      if (isLocal) updateAdventure(patchFor(current.current));
      else {
        if (!hasRemote.current) throw Error('Loading');
        const ref = doc(db, FIRESTORE_DOC, FIRESTORE_ID);
        await trackTransaction(runTransaction,db, async tx => {
          const patch = patchFor({...DEFAULT_STATE,...(await tx.get(ref)).data()});
          tx.update(ref, patch);
        });
      }
      setSyncError('');
      return true;
    } catch {
      setSyncError((map ? 'Map' : 'Track')+' edit not saved. Check the current adventure and try again.');
      return false;
    }
  }, [isLocal, updateAdventure]);

  // The Overland Map is edited in or between Adventures, always from its latest saved state.
  const editOverland = useCallback(async (recipe, {initialOnly = false, expectedDay} = {}) => {
    const apply = saved => {
      const now = overlandOf(saved);
      if ((initialOnly && saved?.overland) || (expectedDay != null && now.day !== expectedDay))
        throw Error('Map changed');
      const next = recipe(now);
      if (!next) throw Error('Map changed');
      return next;
    };
    try {
      if (isLocal) updateAdventure({overland:apply(current.current)});
      else {
        if (!hasRemote.current) throw Error('Loading');
        const ref = doc(db, FIRESTORE_DOC, FIRESTORE_ID);
        await trackTransaction(runTransaction,db, async tx => {
          const saved = (await tx.get(ref)).data();
          const overland = apply(saved);
          if (saved) tx.update(ref, {overland});
          else tx.set(ref, {...DEFAULT_STATE,overland});
        });
      }
      setSyncError('');
      return true;
    } catch {
      setSyncError('Overland Map not saved. Check the latest map, day and connection before retrying.');
      return false;
    }
  }, [isLocal, updateAdventure]);

  // The Town stay all phones share (components/TownSync.jsx). Merged with its latest saved state.
  // True when it is saved, or when there was nothing new to save.
  const editTown = useCallback(async recipe => {
    if (isLocal || !hasRemote.current) return false;
    const ref = doc(db, FIRESTORE_DOC, FIRESTORE_ID);
    try {
      await trackTransaction(runTransaction,db, async tx => {
        const saved = (await tx.get(ref)).data();
        const townShared = recipe(saved?.townShared || null);
        if (!townShared) return;
        if (saved) tx.update(ref, {townShared});
        else tx.set(ref, {...DEFAULT_STATE,townShared});
      });
      return true;
    } catch {
      setSyncError('Town changes not shared yet. Check the connection.');
      return false;
    }
  }, [isLocal]);

  const editMap = (view, recipe) => editTrack(view, recipe, true);
  const shiftDepth = n => editTrack(state, latest => ({
    depth:Math.max(0,Math.min(latest.trackLength,latest.depth+n))
  }));
  const advanceDepth = () => shiftDepth(1);
  const retreatDepth = () => shiftDepth(-1);
  const advanceDarkness = (spaces = 1) => editTrack(state, latest => ({
    darkness:moveDarkness(latest, spaces)
  }));
  const retreatDarkness = (spaces = 1) => advanceDarkness(-spaces);

  // Roll once outside the transaction. A simultaneous roll must not replace
  // the first result or charge the lantern bearer for a discarded reroll.
  const rollHBtD = useCallback(async (dice, options, payment, saveLocal) => {
    const view = state;
    const {turn,darkness,lastRoll} = holdBack(view,dice,options);
    const patch = {turn,darkness,lastRoll:{...lastRoll,...(payment && {rerolled:true}),...(options.seen && {seen:options.seen})}};
    const unchanged = now => now.active && now.mission?.id === view.mission?.id &&
      now.mission?.card === view.mission?.card &&
      ['turn','lastRoll','depth','darkness','trackLength','lanternBearerId','hbtdThreshold',
       'growingDreadSpaces','bloodSpatterSpaces'].every(k=>sameSavedValue(now[k],view[k]));
    try {
      if (!!options.reroll !== !!payment || (payment && (!view.lastRoll || view.lastRoll.rerolled)))
        throw Error('Invalid reroll');
      const charge = hero => {
        const grit = Number(hero?.currentGrit ?? hero?.Grit ?? 0);
        if (!hero || !sameSavedValue(hero.gear,payment.hero.gear) || !(grit >= payment.cost))
          throw Error('Lantern bearer changed');
        return {currentGrit:grit-payment.cost};
      };
      if (isLocal) {
        if (!unchanged(current.current)) throw Error('Turn changed');
        const cost = payment && charge(payment.hero);
        updateAdventure(patch);
        if (payment) await saveLocal([{id:payment.id,...cost}]);
      } else {
        if (!hasRemote.current) throw Error('Still connecting');
        const ref = doc(db,FIRESTORE_DOC,FIRESTORE_ID);
        await trackTransaction(runTransaction,db,async tx=>{
          const now = {...DEFAULT_STATE,...(await tx.get(ref)).data()};
          if (!unchanged(now)) throw Error('Turn changed');
          if (payment) {
            const bearer = doc(db,'heroes',payment.id);
            const cost = charge((await tx.get(bearer)).data());
            tx.update(bearer,cost);
          }
          tx.update(ref,patch);
        });
      }
      setSyncError('');
      return true;
    } catch {
      setSyncError('Darkness roll not saved. Check the latest turn, lantern bearer and connection.');
      return false;
    }
  }, [state,isLocal,updateAdventure]);

  const resetAdventure = useCallback(async (config = {}, party = [], prepare, saveLocal) => {
    const next = {
      ...DEFAULT_STATE,
      trackLength: config.trackLength ?? DEFAULT_STATE.trackLength,
      growingDreadSpaces: config.growingDreadSpaces ?? DEFAULT_STATE.growingDreadSpaces,
      bloodSpatterSpaces: config.bloodSpatterSpaces ?? DEFAULT_STATE.bloodSpatterSpaces,
      hbtdThreshold: config.hbtdThreshold ?? DEFAULT_STATE.hbtdThreshold,
      depth: config.start?.depth ?? 0,
      darkness: config.start?.darkness ?? config.trackLength ?? DEFAULT_STATE.trackLength,
      modifiers: config.modifiers ?? DEFAULT_STATE.modifiers,
      active: true,
      lanternBearerId: config.lanternBearerId ?? null,
      mission: newMission(config),
      // How the starting Map Tiles join, and the Heroes on the first one.
      ...(config.places || {}),
      // Persist the shared chart policy in the same write as the new track.
      playerCharts: current.current.playerCharts === true,
      recordOnly: current.current.recordOnly === true,
      conditionCharts: current.current.conditionCharts || null,
      crossWorldHeroes: current.current.crossWorldHeroes !== false,
      heroWorld: current.current.heroWorld || 'Western',
      minesThreats: current.current.minesThreats ?? null,
      crossThemes: current.current.crossThemes === true,
      combineJargono: current.current.combineJargono === true,
      combineTarga: current.current.combineTarga === true,
      rivalCards: current.current.rivalCards || null,
      townShared: current.current.townShared || null,
      camp: leaveCamp(current.current.camp),
      libraryKnowledge: knowledgeOf(current.current),
    };
    // The Overland Map outlasts every Adventure.
    const overland = saved => config.mine ? enterMine(overlandOf(saved), config.mine) : saved.overland || null;
    const initial = current.current;
    const changes = heroes => heroes.map(h => {
      const result = prepare(h, next.mission.id);
      // This flag is for updateHero only. This path writes the prepared patch directly.
      const {poolsDone, ...patch} = result.patch;
      return {...result,patch};
    });
    try {
      if (initial.active) throw Error('Already active');
      if (isLocal) {
        const map = overland(initial);
        const updates = changes(party);
        if (updates.length) await saveLocal(updates.map(r => ({id:r.id,...r.patch})));
        updateAdventure({...next,overland:map}, true);
        return updates;
      }
      const ref = doc(db, FIRESTORE_DOC, FIRESTORE_ID);
      const refs = party.map(h => doc(db,'heroes',h.id || h.localId));
      const updates = await trackTransaction(runTransaction,db, async tx => {
        const previous = (await tx.get(ref)).data() || {};
        if (previous.active || previous.mission?.id !== initial.mission?.id) throw Error('Adventure changed');
        const map = overland(previous);
        const heroes = await Promise.all(refs.map(async (r,i) => {
          const h = (await tx.get(r)).data();
          if (!h || (h.rosterStatus && h.rosterStatus !== 'active')) throw Error('Party changed');
          return {...h, id:party[i].id || party[i].localId};
        }));
        const prepared = changes(heroes);
        prepared.forEach(({patch},i) => tx.update(refs[i], JSON.parse(JSON.stringify({...patch,updatedAt:Date.now()}))));
        tx.set(ref, {...next,playerCharts:previous.playerCharts === true,recordOnly:previous.recordOnly === true,conditionCharts:previous.conditionCharts || null,
          rivalCards:previous.rivalCards ?? null,
          crossWorldHeroes:previous.crossWorldHeroes !== false,camp:leaveCamp(previous.camp),libraryKnowledge:knowledgeOf(previous),heroWorld:previous.heroWorld || 'Western',minesThreats:previous.minesThreats ?? null,crossThemes:previous.crossThemes === true,combineJargono:previous.combineJargono === true,combineTarga:previous.combineTarga === true,townShared:previous.townShared || null,overland:map});
        return prepared;
      });
      setSyncError('');
      return updates;
    } catch {
      setSyncError('Adventure not started. Check the current posse, adventure and connection before retrying.');
      return null;
    }
  }, [updateAdventure, isLocal]);

  const endAdventure = useCallback(() => {
    updateAdventure({ active: false });
  }, [updateAdventure]);

  return (
    <AdventureContext.Provider value={{
      state, storageError,
      updateAdventure,
      getLatestState: () => current.current,
      editMap,
      editOverland,
      editTown,
      sharesTown:!isLocal,
      restoreTrack,
      connection:isLocal ? 'Local' : syncError ? 'Check sync' : connection,
      advanceDepth,
      retreatDepth,
      advanceDarkness,
      retreatDarkness,
      rollHBtD,
      resetAdventure,
      endAdventure,
    }}>
      {arrivalError && <p role="alert">{arrivalError}</p>}
      {storageError && <p role="alert">{storageError}</p>}
      {syncError && <p role="alert">{syncError}</p>}
      {children}
    </AdventureContext.Provider>
  );
}

export function useAdventure() {
  return useContext(AdventureContext);
}
