// Firestore transactions can be waiting for the network before snapshots
// report pending writes. Count whole transactions, including internal retries.
let pending=0;
const listeners=new Set();
export function subscribe(listener) {
  listeners.add(listener);
  return ()=>listeners.delete(listener);
}
export const pendingCount=()=>pending;
function change(delta) {
  pending+=delta;
  for (const listener of listeners) listener();
}
export async function trackTransaction(run,...args) {
  change(1);
  try { return await run(...args); }
  finally { change(-1); }
}
export function snapshotStatus(metadata) {
  if (metadata?.fromCache) return metadata.hasPendingWrites ? 'Unsynced' : 'Waiting for server';
  return metadata?.hasPendingWrites ? 'Saving' : 'Live';
}
export function syncLabel(statuses,online,local,count) {
  if (local) return statuses.includes('Check sync') ? 'Check sync' : 'Local';
  if (!online) return 'Offline';
  return ['Check sync','Unsynced','Waiting for server','Connecting','Saving'].find(s=>statuses.includes(s)) ||
    (count ? 'Saving' : 'Live');
}
