// Generic cloud store for scanned cards of ANY category (gear, loot, artifact,
// darkness, growingDread, encounter, map, depthEvent, ...).
//
// Mirrors scannedEnemiesStore but keeps every category in one collection, each
// doc tagged with `_type` (category) and `_world`. The game reads these back via
// useScannedCards(type) and merges them into the relevant deck/catalog, so a
// scanned card enters play without editing source or redeploying.
//
// Safe in local mode (no Firestore): subscribe yields [] and save throws a clear
// error the UI can show. (Enemies keep their own store for back-compat.)

import { db, localMode } from './firebaseConfig';
import { collection, onSnapshot, getDocs, addDoc, deleteDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';

const COLLECTION = 'scannedCards';

/** Subscribe to the whole scanned-cards list. Returns an unsubscribe fn. */
export function subscribeScannedCards(onData) {
  if (localMode || !db) { onData([]); return () => {}; }
  try {
    return onSnapshot(
      collection(db, COLLECTION),
      (snap) => onData(snap.docs.map(d => ({ _docId: d.id, ...d.data() }))),
      (err) => { console.warn('[scannedCards] subscribe failed:', err); onData([]); },
    );
  } catch (err) {
    console.warn('[scannedCards] subscribe threw:', err);
    onData([]);
    return () => {};
  }
}

/** One-shot fetch of the whole scanned-cards list. */
export async function fetchScannedCards() {
  if (localMode || !db) return [];
  const snap = await getDocs(collection(db, COLLECTION));
  return snap.docs.map(d => ({ _docId: d.id, ...d.data() }));
}

/**
 * Save one scanned card.
 * @param {string} type  category id (gear|loot|artifact|darkness|growingDread|encounter|map|depthEvent)
 * @param {object} card  the parsed card data
 * @param {string} [world] world/campaign key, when the category is world-specific
 */
export async function saveScannedCard(type, card, world = '') {
  if (localMode || !db) throw new Error('Cloud saving is unavailable — no Firebase is configured (local mode).');
  if (!type) throw new Error('saveScannedCard: missing card type.');
  const ref = await addDoc(collection(db, COLLECTION), {
    ...card,
    _type: type,
    _world: world || '',
    _createdAt: serverTimestamp(),
  });
  return ref.id;
}

/** Remove a scanned card by its document id. */
export async function deleteScannedCard(docId) {
  if (localMode || !db || !docId) return;
  await deleteDoc(doc(db, COLLECTION, docId));
}

/** Update fields on a scanned card by its document id. */
export async function updateScannedCard(docId, fields) {
  if (localMode || !db || !docId || !fields) return;
  await updateDoc(doc(db, COLLECTION, docId), fields);
}
