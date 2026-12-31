import { canClaimCards, drawStillCurrent, reserveCards } from '../utils/heroCardClaims';
import {campaignStorage} from '../utils/campaignStorage.js';
import {trackTransaction,snapshotStatus} from '../utils/saveStatus';
import { ROSTER, readRoster, saveWithHistory } from '../utils/saveHistory.mjs';
// src/context/PosseContext.jsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { doc, collection, db } from '../firebase/campaignDb';
import { applyConditionMax } from '../utils/heroConditions';
import {
  setDoc,
  updateDoc,
  runTransaction,
  writeBatch,
  onSnapshot,
  deleteDoc,
} from 'firebase/firestore';

const PosseContext = createContext(null);

// ------------------------- utils -------------------------

function safeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return Math.random().toString(36).slice(2);
}

// Ensure we never write "hero_<id>" as a Firestore doc id
const normalizeDocId = (raw) => {
  const s = String(raw ?? '');
  return s.startsWith('hero_') ? s.slice(5) : s;
};

// Remove values Firestore rejects, and clean nested structures
function sanitize(obj) {
  if (obj == null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sanitize);
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || typeof v === 'function') continue;
    // Extra guard: skip keys with '.' which are illegal in Firestore field names
    if (k.includes('.')) continue;
    out[k] = sanitize(v);
  }
  return out;
}

// Strip transient / derived fields before persisting to Firestore
function strip(obj) {
  if (!obj || typeof obj !== 'object') return obj;

  const {
    // common derived / UI-only fields we never want to persist if they exist
    currentStats,
    calculatedStats,
    detailedStats,
    derivedStats,
    statsBySource,
    statsCache,
    _localOnly,
    _ephemeral,
    // add more here as needed
    ...rest
  } = obj;

  return sanitize(rest);
}

// Stable stringify (sorted keys) to avoid false diffs on key order
function stableStringify(value) {
  const seen = new WeakSet();
  const stringify = (v) => {
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (seen.has(v)) return '"[Circular]"';
    seen.add(v);

    if (Array.isArray(v)) {
      return '[' + v.map(stringify).join(',') + ']';
    }
    const keys = Object.keys(v).sort();
    const kv = keys.map((k) => JSON.stringify(k) + ':' + stringify(v[k]));
    return '{' + kv.join(',') + '}';
  };
  return stringify(value);
}

// Build a deterministic signature of a hero to compare snapshots
function stableHeroSignature(h) {
  if (!h) return '';
  const {
    updatedAt: _ignore, // ignore volatile timestamp
    id,
    localId,
    name,
    gear = {},
    inventory = [],
    extraGearSlots = [],
    sidebags = null,
    ...rest
  } = h;

  // Only include what matters for rendering / logic. Keep ordering stable.
  const sig = {
    id: id ?? localId,
    name: name ?? '',
    gear,
    inventory,
    extraGearSlots,
    sidebags,
    rest,
  };
  return stableStringify(sig);
}

function equalHeroLists(a = [], b = []) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const ida = a[i].id ?? a[i].localId;
    const idb = b[i].id ?? b[i].localId;
    if (ida !== idb) return false;
    if (stableHeroSignature(a[i]) !== stableHeroSignature(b[i])) return false;
  }
  return true;
}

// ---------------------- provider -------------------------

export function PosseProvider({ children }) {
  const [posse, setPosse] = useState(() => db?.localMode ? readRoster() : []);
  const [ready, setReady] = useState(!!db?.localMode);
  const [connection,setConnection] = useState('Connecting');
  const [saveError, setSaveError] = useState('');
  const [activeHeroId, setActiveHeroId] = useState(
    () => campaignStorage.getItem('activeHeroId') || ''
  );

  const unsubRef = useRef(null);
  const posseRef = useRef(posse);
  // Layout effect: a later one could put an older roster back over a save made just after the redraw.
  useLayoutEffect(() => {
    posseRef.current = posse;
  }, [posse]);

  // Load posse (Firestore or local-only)
  useEffect(() => {
    if (db?.localMode) return;

    const colRef = collection(db, 'heroes');
    unsubRef.current = onSnapshot(
      colRef,
      { includeMetadataChanges: true },
      (snap) => {
        setConnection(snapshotStatus(snap.metadata));
        if (!snap.metadata.fromCache) setReady(true);
        const list = snap.docs
          .filter((d) => !String(d.id).startsWith('hero_'))
          .map((d) => ({ id: d.id, ...d.data() }));

        // Deterministic order for comparisons
        list.sort((a, b) =>
          String(a.id ?? a.localId).localeCompare(String(b.id ?? b.localId))
        );

        // Only update state if the effective data changed
        const currentSorted = [...posseRef.current].sort((a, b) =>
          String(a.id ?? a.localId).localeCompare(String(b.id ?? b.localId))
        );
        if (!equalHeroLists(currentSorted, list)) {
          // Compare the next snapshot with this one, even if it lands before the
          // screen redraws. Otherwise the second of two quick saves stays hidden.
          posseRef.current = list;
          setPosse(list);
        }
      },
      (err) => {
        setConnection('Check sync');
        setSaveError('Cloud roster unavailable. Check Firebase permissions.');
        console.error('[Posse] Firestore subscription error:', err);
      }
    );

    return () => {
      unsubRef.current?.();
    };
  }, []);

  // Mirror posse to campaignStorage (handy in localMode/offline)
  useEffect(() => {
    if (!ready) return;
    try {
      if (!posse.length && db?.localMode && !readRoster().length) return;
      saveWithHistory(ROSTER, posse);
      setSaveError('');
    } catch {
      setSaveError('Roster or backup save failed on this device. Export a backup.');
    }
  }, [posse, ready]);

  // Keep activeHeroId in campaignStorage
  useEffect(() => {
    if (activeHeroId) {
      try {
        campaignStorage.setItem('activeHeroId', activeHeroId);
      } catch {}
    }
  }, [activeHeroId]);

  // ---------------------- API methods ----------------------

  const reserve = useCallback((tx, id, before, patch) => reserveCards(
    tx, doc(db, 'shared', 'world'), key => doc(db, 'heroes', key),
    posseRef.current.map(h => normalizeDocId(h.id || h.localId)), id, before, patch
  ), []);

  const addHero = useCallback(
    async (heroLike, {createOnly = false} = {}) => {
      if (!heroLike || typeof heroLike !== 'object') {
        console.warn('[PosseContext] addHero called without a valid hero object', heroLike);
        return;
      }

      const rawId = heroLike.id || heroLike.localId || safeId();
      const id = normalizeDocId(rawId);

      const merged = sanitize({
        ...heroLike,
        id,
        localId: heroLike.localId || id,
        updatedAt: Date.now(),
      });

      if (!db || db?.localMode) {
        // Pure local mode
        if (createOnly && merged.deckCards?.length && !canClaimCards({}, merged, posseRef.current)) return false;
        if (createOnly && posseRef.current.some(h => normalizeDocId(h.id || h.localId) === id)) return false;
        setActiveHeroId(id);
        const insert = prev => {
          const exists = prev.some(
            (h) =>
              normalizeDocId(h.id) === id ||
              normalizeDocId(h.localId) === id
          );
          const next = exists
            ? prev.map((h) =>
                normalizeDocId(h.id) === id ||
                normalizeDocId(h.localId) === id
                  ? merged
                  : h
              )
            : [...prev, merged];

          return next;
        };
        posseRef.current = insert(posseRef.current);
        setPosse(insert);
        return true;
      }

      // Firestore mode
      try {
        const ref = doc(db, 'heroes', id);
        if (createOnly) {
          const created = await trackTransaction(runTransaction,db, async tx => {
            if ((await tx.get(ref)).exists()) return false;
            if (merged.deckCards?.length && !await reserve(tx, id, {}, merged)) return false;
            tx.set(ref, strip(merged));
            return true;
          });
          if (!created) return false;
        } else await setDoc(ref, strip(merged), { merge: true });
        setActiveHeroId(id);
        return true;
      } catch (err) {
        setSaveError('Hero could not be saved to the shared roster.');
        console.error('[Posse] addHero Firestore setDoc failed:', err);
        return false;
      }
    },
    []
  );

  // Prepare the draw once. A transaction retry must never roll a different hand.
  const commitHeroDraw = useCallback(async (before, patch) => {
    if (!patch) return false;
    const id = normalizeDocId(before.id || before.localId);
    if (!db || db.localMode) {
      const latest = posseRef.current.find(h => normalizeDocId(h.id || h.localId) === id);
      if (!drawStillCurrent(before, latest) ||
          !canClaimCards(latest, patch, posseRef.current.filter(h => h !== latest))) return false;
      const merge = rows => rows.map(h => normalizeDocId(h.id || h.localId) === id ? { ...h, ...patch } : h);
      posseRef.current = merge(posseRef.current);
      setPosse(merge);
      return true;
    }
    try {
      const ref = doc(db, 'heroes', id);
      return await trackTransaction(runTransaction, db, async tx => {
        const latest = (await tx.get(ref)).data();
        if (!drawStillCurrent(before, latest) || !await reserve(tx, id, latest, patch)) return false;
        tx.update(ref, strip(patch));
        return true;
      });
    } catch {
      setSaveError('Card draw could not sync. Check your connection.');
      return false;
    }
  }, [reserve]);

  const updateHero = useCallback(
    async (idOrUpdates, maybePatch, { atomic = false, expected, requirePatch = false } = {}) => {
      // Allow both: updateHero(updatesObj) and updateHero(id, patchOrFn)
      let updates = idOrUpdates;

      // Legacy / 2-arg style: updateHero(id, patchOrFn)
      if (typeof idOrUpdates === 'string' || typeof idOrUpdates === 'number') {
        const idNorm = normalizeDocId(idOrUpdates);

        // Opt-in for pure, retryable patch functions. Legacy callbacks may
        // roll dice or trigger UI and must not be replayed by Firestore.
        if (atomic && typeof maybePatch === 'function') {
          if (!db || db.localMode) {
            // Keep same-tick local actions consistent with transactional writes.
            const latest = posseRef.current.find(h => normalizeDocId(h.id || h.localId) === idNorm);
            if (!latest || (expected && Object.keys(expected).some(key =>
              stableStringify(expected[key]) !== stableStringify(latest[key])))) return false;
            const patch = maybePatch(latest);
            if (!patch) return !requirePatch;
            const merge = rows => rows.map(h => normalizeDocId(h.id || h.localId) === idNorm ? {...h,...patch} : h);
            posseRef.current = merge(posseRef.current);
            setPosse(merge);
            return true;
          }
          try {
            const ref = doc(db, 'heroes', idNorm);
            return await trackTransaction(runTransaction,db, async tx => {
              const snap = await tx.get(ref);
              if (!snap.exists()) return false;
              const latest = snap.data();
              // Refuse stale decisions, even on Firestore transaction retries.
              if (expected && Object.keys(expected).some(key =>
                stableStringify(expected[key]) !== stableStringify(latest[key]))) return false;
              const patch = maybePatch(latest);
              if (requirePatch && !patch) return false;
              if (patch) tx.update(ref, strip(patch));
              return true;
            });
          } catch {
            setSaveError('Hero update could not sync. Check your connection and reload.');
            return false;
          }
        }

        const current =
          posseRef.current?.find(
            (h) =>
              normalizeDocId(h.id) === idNorm ||
              normalizeDocId(h.localId) === idNorm
          ) || null;

        if (!current) {
          console.warn('[PosseContext] updateHero: hero not found for id', idOrUpdates);
          return;
        }

        const patch =
          typeof maybePatch === 'function'
            ? maybePatch(current)
            : maybePatch;

        if (!patch || typeof patch !== 'object') {
          // nothing to apply
          return;
        }

        updates = {
          ...current,
          ...patch,
          id: current.id || idNorm,
          localId: current.localId || current.id || idNorm,
        };
      }

      // At this point we expect a proper object
      if (!updates || typeof updates !== 'object') {
        console.warn('[PosseContext] updateHero called without valid updates', updates);
        return;
      }

      const rawId = updates.id || updates.localId || activeHeroId;
      if (!rawId) {
        console.warn('[PosseContext] updateHero called without id/localId/activeHeroId');
        return;
      }
      const id = normalizeDocId(rawId);

      const current = posseRef.current?.find(
        (h) =>
          normalizeDocId(h.id) === id ||
          normalizeDocId(h.localId) === id
      );

      // A delayed action from a closed sheet must never recreate a deleted
      // hero from a partial patch. Only addHero can create a roster entry.
      if (!current) return false;
      const merged = sanitize({
        ...applyConditionMax(current, { ...current, ...updates }),
        id,
        localId: current.localId || updates.localId || id,
        updatedAt: Date.now(),
      });

      // Only transmit changed top-level fields. Never resend stale HP when
      // a different client is adjusting gold or gear at the same time.
      const changes = strip(merged);
      const before = strip(current);
      for (const key of Object.keys(changes)) {
        if (key === 'updatedAt' || stableStringify(before[key]) === stableStringify(changes[key])) {
          delete changes[key];
        }
      }
      if (!Object.keys(changes).length) return;
      changes.updatedAt = merged.updatedAt;

      // Sync posseRef immediately so back-to-back writes in the same
      // tick (e.g. writeHero({gold}) then writeHero({corruption}))
      // each see the previous write's result.
      posseRef.current = posseRef.current.map((h) =>
        normalizeDocId(h.id) === id || normalizeDocId(h.localId) === id
          ? merged
          : h
      );

      // Keep other pending edits and never insert an entry during an update.
      setPosse(prev => prev.map(h =>
        normalizeDocId(h.id) === id || normalizeDocId(h.localId) === id
          ? {...h,...changes}
          : h
      ));

      if (db && !db.localMode) {
        // Also persist to Firestore
        const ref = doc(db, 'heroes', id);
        try {
          await updateDoc(ref, changes);
        } catch (error) {
          setSaveError('Could not sync hero changes. Check your cloud connection.');
          console.error('Hero update failed', error);
        }
      }
    },
    [activeHeroId]
  );

  const removeHero = useCallback(
    async (idOrLocalId) => {
      const id = normalizeDocId(idOrLocalId);

      // Prevent another write in the same tick from finding this deleted hero.
      posseRef.current = posseRef.current.filter(h=>normalizeDocId(h.id ?? h.localId) !== id);
      // Optimistic local update
      setPosse((prev) => {
        const next = prev.filter(
          (h) => normalizeDocId(h.id ?? h.localId) !== id
        );
        if (activeHeroId && normalizeDocId(activeHeroId) === id) {
          const newActive = next.length
            ? normalizeDocId(next[0].id ?? next[0].localId)
            : '';
          setActiveHeroId(newActive);
          try {
            if (newActive) campaignStorage.setItem('activeHeroId', newActive);
            else campaignStorage.removeItem('activeHeroId');
          } catch {}
        }
        return next;
      });

      if (!db || db?.localMode) return;

      try {
        await deleteDoc(doc(db, 'heroes', id));
      } catch (err) {
        setSaveError('Hero removal could not be confirmed. Check the shared roster.');
        console.error('[Posse] Firestore delete failed for heroes/%s:', id, err);
      }
      // Defensive: clean up any legacy "hero_<id>" docs if they exist
      try {
        await deleteDoc(doc(db, 'heroes', `hero_${id}`));
      } catch {}
    },
    [activeHeroId]
  );

  // Move loot in a single commit, with the roster listener supplying the
  // resulting cloud snapshot. Never publish an intermediate inventory.
  const saveAwards = useCallback(async patches => {
    if (db?.localMode) {
      const updatedAt = Date.now();
      const merge = prev => prev.map(h => {
        const change = patches.find(p => p.id === (h.id || h.localId));
        return change ? { ...h, ...change, updatedAt } : h;
      });
      posseRef.current = merge(posseRef.current);
      setPosse(merge);
      return;
    }
    const batch = writeBatch(db);
    for (const { id, ...patch } of patches) {
      batch.update(doc(db, 'heroes', id), strip({ ...patch, updatedAt: Date.now() }));
    }
    await batch.commit();
  }, []);

  // The hero after every write so far, even before React renders again.
  const getLatestHero = useCallback(id => posseRef.current.find(h =>
    [h.id, h.localId].some(x => x && normalizeDocId(x) === normalizeDocId(id))) || null, []);

  // A trade or purchase has one outcome. Re-read all participants on retry.
  // Create item ids and roll prices before calling this pure recipe.
  const commitInventory = useCallback(async (ids, recipe, town = null) => {
    if (new Set(ids).size !== ids.length || ids.some(id=>!id)) return false;
    const plan = (heroes,state) => {
      if (heroes.some(h=>!h)) return null;
      const result = recipe(heroes,state);
      if (!result || result.heroes?.length !== ids.length) return null;
      // Null entries are read-only, e.g. other owners checked for a posse limit.
      return {heroes:result.heroes.map(p=>p && strip({...p,updatedAt:Date.now()})),
        town:result.town && sanitize(result.town)};
    };
    try {
      if (!db || db.localMode) {
        const result = plan(ids.map(getLatestHero),town?.getLatestState());
        if (!result) return false;
        const merge = list => list.map(h=>{
          const i = ids.indexOf(h.id || h.localId);
          return !result.heroes[i] ? h : {...h,...result.heroes[i]};
        });
        if (result.town) town.updateAdventure(result.town);
        if (ids.length) {
          posseRef.current = merge(posseRef.current);
          setPosse(merge);
        }
        return true;
      }
      const refs = ids.map(id=>doc(db,'heroes',normalizeDocId(id)));
      const track = town && doc(db,'gameState','adventure');
      return await trackTransaction(runTransaction,db,async tx=>{
        const heroes = await Promise.all(refs.map(async r=>(await tx.get(r)).data()));
        const snap = track && await tx.get(track);
        const result = plan(heroes,snap?.data() || {});
        if (!result) return false;
        if (result.town) {
          if (snap.exists()) tx.update(track,result.town);
          else tx.set(track,{turn:1,depth:0,darkness:12,...result.town});
        }
        refs.forEach((ref,i)=>{if (result.heroes[i]) tx.update(ref,result.heroes[i]);});
        return true;
      });
    } catch {
      setSaveError('Inventory could not sync. Check the connection and current items before retrying.');
      return false;
    }
  }, [getLatestHero]);

  const value = useMemo(
    () => ({
      posse, saveError, ready, connection,
      activeHeroId,
      setActiveHeroId,
      addHero,
      updateHero,
      getLatestHero,
      commitInventory, commitHeroDraw,
      removeHero,
      saveAwards,
    }),
    [posse, saveError, ready, connection, activeHeroId, addHero, updateHero, removeHero, saveAwards, commitInventory, commitHeroDraw]
  );

  return (
    <PosseContext.Provider value={value}>
      {children}
    </PosseContext.Provider>
  );
}

export function usePosse() {
  return useContext(PosseContext);
}
