// In-memory Firestore adapter, only aliased by the walkthrough Vite server.
const listeners = new Map();
export const doc = (_, ...parts) => parts.join('/');
export const collection = doc;
export const serverTimestamp = Date.now;
const snapshot = (id, value) => ({
  id: id.split('/').pop(), exists: () => !!value, data: () => structuredClone(value),
  metadata: { fromCache: false },
});
function read(key, docs) {
  return key.split('/').length % 2 === 0 ? snapshot(key, docs[key]) : {
    docs: Object.entries(docs).filter(([path]) => path.startsWith(key + '/') && path.split('/').length===key.split('/').length+1).map(([path, value]) => snapshot(path, value)),
    metadata: { fromCache: false },
  };
}
window.notifyStore = (path, docs) => {
  for (const [fn, key] of listeners) {
    if (key === path || path.startsWith(key + '/')) fn(read(key, docs));
  }
};
export function onSnapshot(path, ...args) {
  const fn = args.find(arg => typeof arg === 'function');
  listeners.set(fn, path);
  window.readStore().then(data => { if (listeners.has(fn)) fn(read(path, data)); });
  return () => listeners.delete(fn);
}
export const getDoc = async path => read(path, await window.readStore());
export const getDocs = getDoc;
export async function runTransaction(db, fn) {
  for (let i=0; i<5; i++) {
    const docs = await window.readStore();
    const changes = [];
    const reads = {};
    const result = await fn({
      get: async path => { reads[path] = docs[path] ?? null; return read(path, docs); },
      set: (path, data, options) => changes.push([path, options?.merge ? {...docs[path], ...data} : data]),
      update: (path, patch) => changes.push([path, {...docs[path], ...patch}]),
    });
    if (await window.commitChanges(reads, changes)) return result;
  }
  throw Error('Retry limit');
}
export const setDoc = (path, value, opts) => window.writeStore(path, value, !!opts?.merge);
export const updateDoc = (path, value) => setDoc(path, value, { merge: true });
export function writeBatch() {
  const updates = [];
  return {
    update: (path, value) => updates.push([path, value]),
    commit: () => window.writeAwards(updates),
  };
}
export const deleteDoc = path => setDoc(path, null);
export async function addDoc(path, data) {
  const id = crypto.randomUUID();
  await setDoc(path + '/' + id, data);
  return { id };
}
