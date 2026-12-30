import {campaignStorage} from '../utils/campaignStorage.js';
export const ROSTER = 'posse';
export const TRACK = 'sob_adventure_state';
const historyKey = key => 'sob:history:' + key;

export function validSave(key, value) {
  if (key === ROSTER) return Array.isArray(value) &&
    value.every(h => h && (h.id || h.localId));
  return key === TRACK && Number.isFinite(value?.turn) &&
    Number.isFinite(value.depth) && Number.isFinite(value.darkness);
}

export function historyFor(key, storage = campaignStorage) {
  try {
    const list = JSON.parse(storage.getItem(historyKey(key)));
    return Array.isArray(list) ? list.filter(entry =>
      Number.isFinite(entry?.time) && validSave(key, entry.value)) : [];
  } catch { return []; }
}

export function readRoster() {
  try {
    const saved = JSON.parse(campaignStorage.getItem(ROSTER));
    if (validSave(ROSTER, saved)) return saved;
  } catch { /* Leave invalid saves intact for manual recovery. */ }
  return [];
}

// Keep the current save first in the storage budget. A failed history write
// must never prevent gameplay or evict an existing valid backup.
export function saveWithHistory(key, value, storage = campaignStorage) {
  if (!validSave(key, value)) throw new Error('Invalid save');
  const next = JSON.stringify(value);
  const raw = storage.getItem(key);
  if (raw === next) return;
  let previous;
  try { previous = JSON.parse(raw); } catch { /* Invalid cache */ }
  storage.setItem(key, next);
  if (!validSave(key, previous) || (key === ROSTER && !previous.length)) return;
  const history = historyFor(key, storage);
  const entry = { time: Date.now(), value: previous };
  // Keep the most recent change and two older checkpoints.
  if (key === ROSTER) {
    const remaining = new Set(value.map(h => h.id || h.localId));
    entry.removal = previous.some(h => !remaining.has(h.id || h.localId));
  }
  const older = history.filter((item, i) =>
    i || item.removal || history.length === 1 || entry.time - history[1].time >= 300000);
  storage.setItem(historyKey(key), JSON.stringify([entry, ...older.slice(0, 2)]));
}
