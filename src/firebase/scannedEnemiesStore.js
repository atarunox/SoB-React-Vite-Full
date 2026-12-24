// Cloud store for scanned enemy cards.
//
// Scanning + categorizing a card writes it here; the game reads it back (via
// useEnemyCards) so new enemies appear without editing source or redeploying.
// Safe in local mode (no Firestore configured): subscribe yields [] and save throws
// a clear error the UI can show.

import { db, localMode } from './firebaseConfig';
import { collection, onSnapshot, getDocs, addDoc, deleteDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';

const COLLECTION = 'scannedEnemies';

/** Subscribe to the cloud scanned-enemy list. Returns an unsubscribe fn. */
export function subscribeScannedEnemies(onData) {
  if (localMode || !db) { onData([]); return () => {}; }
  try {
    return onSnapshot(
      collection(db, COLLECTION),
      (snap) => onData(snap.docs.map(d => ({ _docId: d.id, ...d.data() }))),
      (err) => { console.warn('[scannedEnemies] subscribe failed:', err); onData([]); },
    );
  } catch (err) {
    console.warn('[scannedEnemies] subscribe threw:', err);
    onData([]);
    return () => {};
  }
}

/** One-shot fetch of the cloud scanned-enemy list. */
export async function fetchScannedEnemies() {
  if (localMode || !db) return [];
  const snap = await getDocs(collection(db, COLLECTION));
  return snap.docs.map(d => ({ _docId: d.id, ...d.data() }));
}

/** Save one scanned enemy. `enemy` should already be in enemy-card shape and carry a `world`. */
export async function saveScannedEnemy(enemy) {
  if (localMode || !db) throw new Error('Cloud saving is unavailable — no Firebase is configured (local mode).');
  const ref = await addDoc(collection(db, COLLECTION), { ...enemy, _createdAt: serverTimestamp() });
  return ref.id;
}

/** Remove a cloud scanned enemy by its document id. */
export async function deleteScannedEnemy(docId) {
  if (localMode || !db || !docId) return;
  await deleteDoc(doc(db, COLLECTION, docId));
}

/** Update fields on a cloud scanned enemy by its document id. */
export async function updateScannedEnemy(docId, fields) {
  if (localMode || !db || !docId || !fields) return;
  await updateDoc(doc(db, COLLECTION, docId), fields);
}
