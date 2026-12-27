// Only the phone trial build aliases Firestore to this module. Keep transactions,
// batches and listeners on the real SDK. Restrict all reference constructors.
import { doc as documentRef, collection as collectionRef } from 'firebase/firestore';
export {
  initializeFirestore, connectFirestoreEmulator, getDocFromServer,
  setDoc, updateDoc, runTransaction, writeBatch, onSnapshot, deleteDoc,
  getDocs, addDoc, serverTimestamp
} from 'firebase/firestore';

export function scopedRefs(room) {
  if (!/^[a-f0-9]{32}$/.test(room)) throw Error('Missing playtest room');
  const allowed = ['heroes','gameState','shared','scannedCards','scannedEnemies','config'];
  function ref(makeRef,count) {
    return (db,...path)=>{
      if (db?.type!=='firestore' || path.length!==count || !allowed.includes(path[0]) ||
          path.some(part=>typeof part!=='string' || !part || part.includes('/'))) {
        throw Error('Unexpected playtest path');
      }
      return makeRef(db,'playtests',room,...path);
    };
  }
  return {doc:ref(documentRef,2),collection:ref(collectionRef,1)};
}
