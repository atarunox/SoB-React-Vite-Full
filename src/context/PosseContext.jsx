import { ROSTER, readRoster, saveWithHistory } from '../utils/saveHistory.mjs';
// src/context/PosseContext.jsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { db } from '../firebase/firebaseConfig';
import { applyConditionMax } from '../utils/heroConditions';
import {
  doc,
  setDoc,
  updateDoc,
  runTransaction,
  writeBatch,
  collection,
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
    () => localStorage.getItem('activeHeroId') || ''
  );

  const unsubRef = useRef(null);
  const posseRef = useRef(posse);
  useEffect(() => {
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
        setConnection(snap.metadata.fromCache ? 'Waiting for server' : snap.metadata.hasPendingWrites ? 'Saving' : 'Live');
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
          setPosse(list);
        }
      },
      (err) => {
        setSaveError('Cloud roster unavailable. Check Firebase permissions.');
        console.error('[Posse] Firestore subscription error:', err);
      }
    );

    return () => {
      unsubRef.current?.();
    };
  }, []);

  // Mirror posse to localStorage (handy in localMode/offline)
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

  // Keep activeHeroId in localStorage
  useEffect(() => {
    if (activeHeroId) {
      try {
        localStorage.setItem('activeHeroId', activeHeroId);
      } catch {}
    }
  }, [activeHeroId]);

  // ---------------------- API methods ----------------------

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
        if (createOnly && posseRef.current.some(h => normalizeDocId(h.id || h.localId) === id)) return false;
        setActiveHeroId(id);
        setPosse((prev) => {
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
        });
        return true;
      }

      // Firestore mode
      try {
        const ref = doc(db, 'heroes', id);
        if (createOnly) {
          const created = await runTransaction(db, async tx => {
            if ((await tx.get(ref)).exists()) return false;
            tx.set(ref, strip(merged));
            return true;
          });
          if (!created) return false;
        } else await setDoc(ref, strip(merged), { merge: true });
        setActiveHeroId(id);
        return true;
      } catch (err) {
        console.error('[Posse] addHero Firestore setDoc failed:', err);
        return false;
      }
    },
    []
  );

  const updateHero = useCallback(
    async (idOrUpdates, maybePatch, { atomic = false, expected } = {}) => {
      // Allow both: updateHero(updatesObj) and updateHero(id, patchOrFn)
      let updates = idOrUpdates;

      // Legacy / 2-arg style: updateHero(id, patchOrFn)
      if (typeof idOrUpdates === 'string' || typeof idOrUpdates === 'number') {
        const idNorm = normalizeDocId(idOrUpdates);

        // Opt-in for pure, retryable patch functions. Legacy callbacks may
        // roll dice or trigger UI and must not be replayed by Firestore.
        if (atomic && typeof maybePatch === 'function') {
          if (!db || db.localMode) {
            if (!posseRef.current.some(h => normalizeDocId(h.id || h.localId) === idNorm)) return false;
            setPosse(prev => {
              const index = prev.findIndex(h => normalizeDocId(h.id || h.localId) === idNorm);
              if (index < 0) return prev;
              const patch = maybePatch(prev[index]);
              if (!patch) return prev;
              const next = [...prev];
              next[index] = { ...prev[index], ...patch };
              return next;
            });
            return true;
          }
          try {
            const ref = doc(db, 'heroes', idNorm);
            return await runTransaction(db, async tx => {
              const snap = await tx.get(ref);
              if (!snap.exists()) return false;
              const latest = snap.data();
              // Refuse stale decisions, even on Firestore transaction retries.
              if (expected && Object.keys(expected).some(key =>
                stableStringify(expected[key]) !== stableStringify(latest[key]))) return false;
              const patch = maybePatch(latest);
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

      const merged = current
        ? sanitize({
            ...applyConditionMax(current, { ...current, ...updates }),
            id,
            localId: current.localId || updates.localId || id,
            updatedAt: Date.now(),
          })
        : sanitize({
            ...updates,
            id,
            localId: updates.localId || id,
            updatedAt: Date.now(),
          });

      // Only transmit changed top-level fields. Never resend stale HP when
      // a different client is adjusting gold or gear at the same time.
      const changes = strip(merged);
      if (current) {
        const before = strip(current);
        for (const key of Object.keys(changes)) {
          if (key === 'updatedAt' || stableStringify(before[key]) === stableStringify(changes[key])) {
            delete changes[key];
          }
        }
        if (!Object.keys(changes).length) return;
        changes.updatedAt = merged.updatedAt;
      }

      // Sync posseRef immediately so back-to-back writes in the same
      // tick (e.g. writeHero({gold}) then writeHero({corruption}))
      // each see the previous write's result.
      posseRef.current = posseRef.current.map((h) =>
        normalizeDocId(h.id) === id || normalizeDocId(h.localId) === id
          ? merged
          : h
      );

      // Always update React state immediately for responsive UI
      setPosse((prev) => {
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
      });

      if (db && !db.localMode) {
        // Also persist to Firestore
        const ref = doc(db, 'heroes', id);
        try {
          if (current) await updateDoc(ref, changes);
          else await setDoc(ref, changes, { merge: true });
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
            if (newActive) localStorage.setItem('activeHeroId', newActive);
            else localStorage.removeItem('activeHeroId');
          } catch {}
        }
        return next;
      });

      if (!db || db?.localMode) return;

      try {
        await deleteDoc(doc(db, 'heroes', id));
      } catch (err) {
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
      setPosse(prev => prev.map(h => {
        const change = patches.find(p => p.id === (h.id || h.localId));
        return change ? { ...h, ...change, updatedAt: Date.now() } : h;
      }));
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

  const value = useMemo(
    () => ({
      posse, saveError, ready, connection,
      activeHeroId,
      setActiveHeroId,
      addHero,
      updateHero,
      getLatestHero,
      removeHero,
      saveAwards,
    }),
    [posse, saveError, ready, connection, activeHeroId, addHero, updateHero, removeHero, saveAwards]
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
