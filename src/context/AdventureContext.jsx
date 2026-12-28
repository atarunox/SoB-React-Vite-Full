import { arriveFromAdventure } from '../utils/townState';
import { newMission } from '../utils/mission.mjs';
import { saveWithHistory, TRACK, validSave } from '../utils/saveHistory.mjs';
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { db } from '../firebase/firebaseConfig';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';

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

function loadLocal() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    const saved = JSON.parse(raw);
    return validSave(TRACK, saved) ? { ...DEFAULT_STATE, ...saved } : { ...DEFAULT_STATE };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function AdventureProvider({ children }) {
  const [state, setState] = useState(loadLocal);
  const [syncError, setSyncError] = useState('');
  const [storageError, setStorageError] = useState('');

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
      if (localStorage.getItem('sob_last_arrival') === id) return;
      // Load first so saving the stay and clearing the previous rolls happen
      // together. Ignore an obsolete arrival if the mission changed meanwhile.
      const { clearEventsForNewStay } = await import('../utils/locationEventsEngine');
      if (cancelled || current.current.active || current.current.mission?.arrival !== id) return;
      arriveFromAdventure(id);
      clearEventsForNewStay(id);
      localStorage.setItem('sob_last_arrival', id);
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
      if (snap.metadata?.fromCache && !hasRemote.current) return;
      if (snap.exists()) {
        const data = { ...DEFAULT_STATE, ...snap.data() };
        current.current = data;
        hasRemote.current = true;
        setState(data);
        setSyncError('');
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
    if (!isLocal && !hasRemote.current && !replace && patch && typeof patch === 'object' &&
        Object.keys(patch).some(k=>k.startsWith('at:') || k.startsWith('link:') || k.startsWith('fit:'))) {
      setSyncError('Wait for the shared map to load, then move again.');
      return;
    }
    const prev = current.current;
    const next = typeof patch === 'function' ? patch(prev) : { ...prev, ...patch };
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

  const advanceDepth = useCallback(() => {
    updateAdventure(prev => ({
      ...prev,
      depth: Math.min(prev.trackLength, prev.depth + 1),
    }));
  }, [updateAdventure]);

  const retreatDepth = useCallback(() => {
    updateAdventure(prev => ({
      ...prev,
      depth: Math.max(0, prev.depth - 1),
    }));
  }, [updateAdventure]);

  const advanceDarkness = useCallback((spaces = 1) => {
    updateAdventure(prev => ({
      ...prev,
      darkness: Math.max(0, prev.darkness - spaces),
    }));
  }, [updateAdventure]);

  const retreatDarkness = useCallback((spaces = 1) => {
    updateAdventure(prev => ({
      ...prev,
      darkness: Math.min(prev.trackLength, prev.darkness + spaces),
    }));
  }, [updateAdventure]);

  const rollHBtD = useCallback((rolledBy = 'DM', diceOverride = null, manualDice = null) => {
    const d6 = () => Math.floor(Math.random() * 6) + 1;
    let roll;
    if (manualDice) {
      roll = manualDice[0] + manualDice[1];
    } else if (diceOverride === 'peril') {
      const perilTable = [3, 3, 4, 4, 5, 6];
      roll = perilTable[Math.floor(Math.random() * 6)] + perilTable[Math.floor(Math.random() * 6)];
    } else {
      roll = d6() + d6();
    }

    updateAdventure(prev => {
      const success = roll >= prev.hbtdThreshold;
      const nextDarkness = success ? prev.darkness : Math.max(0, prev.darkness - 1);
      const landedSpace = nextDarkness;
      const next = {
        ...prev,
        darkness: nextDarkness,
        turn: prev.turn + 1,
        lastRoll: {
          roll,
          threshold: prev.hbtdThreshold,
          success,
          rolledBy,
          diceType: diceOverride || '2d6',
          timestamp: Date.now(),
          landedOnGD: !success && prev.growingDreadSpaces.includes(landedSpace),
          landedOnBS: !success && prev.bloodSpatterSpaces.includes(landedSpace),
        },
      };
      return next;
    });

    return roll;
  }, [updateAdventure]);

  const resetAdventure = useCallback((config = {}) => {
    const next = {
      ...DEFAULT_STATE,
      trackLength: config.trackLength ?? DEFAULT_STATE.trackLength,
      growingDreadSpaces: config.growingDreadSpaces ?? DEFAULT_STATE.growingDreadSpaces,
      bloodSpatterSpaces: config.bloodSpatterSpaces ?? DEFAULT_STATE.bloodSpatterSpaces,
      hbtdThreshold: config.hbtdThreshold ?? DEFAULT_STATE.hbtdThreshold,
      darkness: config.trackLength ?? DEFAULT_STATE.trackLength,
      modifiers: config.modifiers ?? DEFAULT_STATE.modifiers,
      active: true,
      lanternBearerId: config.lanternBearerId ?? null,
      mission: newMission(config),
      // Persist the shared chart policy in the same write as the new track.
      playerCharts: current.current.playerCharts === true,
      conditionCharts: current.current.conditionCharts || null,
      crossWorldHeroes: current.current.crossWorldHeroes !== false,
      heroWorld: current.current.heroWorld || 'Western',
    };
    updateAdventure(next, true);
  }, [updateAdventure]);

  const endAdventure = useCallback(() => {
    updateAdventure({ active: false });
  }, [updateAdventure]);

  return (
    <AdventureContext.Provider value={{
      state,
      updateAdventure,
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
