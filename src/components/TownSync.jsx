import { useEffect, useRef } from 'react';
import { useAdventure } from '../context/AdventureContext';
import { blankTown, loadTownState, onTownStateChange, saveTownState, townSaved } from '../utils/townState';
import { flattenTown, mergeTown, townChanges, unflattenTown } from '../utils/townShare';

const parse = (json) => { try { return JSON.parse(json); } catch { return null; } };

/** One Town for every phone: the day, the Town Event track, closures, prices and Location Events. */
export default function TownSync() {
  const { state, editTown, sharesTown } = useAdventure();
  const known = useRef(null);      // What this phone last had in common with the others.
  const waiting = useRef([]);      // Changes made here that are not saved yet.
  const sending = useRef(false);
  const engine = useRef(null);
  const applying = useRef(false);
  const retry = useRef(0);
  const api = useRef({});
  const shared = state.townShared;

  api.current.read = () => (engine.current && townSaved() ? flattenTown(loadTownState(), engine.current.exportEvents()) : null);
  api.current.send = async () => {
    if (sending.current) return;
    sending.current = true;
    clearTimeout(retry.current);
    let dropped = false;
    try {
      while (waiting.current.length) {
        const { changes, full, seen } = waiting.current[0];
        const saved = await editTown((now) => {
          const at = now ? { data: parse(now.data), arrival: now.arrival } : null;
          const next = mergeTown(at, changes, full, seen);
          dropped = !next && 'startedAt' in changes;
          return next && { data: JSON.stringify(next.data), arrival: next.arrival };
        });
        if (!saved) { retry.current = setTimeout(() => api.current.send(), 3000); break; }
        waiting.current.shift();
      }
    } finally { sending.current = false; }
    // Another phone had already started this stay: use that one.
    if (dropped && api.current.shared) api.current.receive(api.current.shared);
  };
  api.current.noticed = () => {
    if (applying.current) return;
    const now = api.current.read();
    if (!now) return;
    const seen = known.current || {};
    const changes = townChanges(seen, now);
    if (!Object.keys(changes).length) return;
    known.current = now;
    waiting.current.push({ changes, full: now, seen });
    api.current.send();
  };
  api.current.receive = (json) => {
    const data = parse(json);
    if (!data || !engine.current) return;
    // Anything changed here and not noticed yet goes out first, not lost.
    if (known.current) api.current.noticed();
    // Changes still on their way stay on this phone's screen.
    let next = { data, arrival: null };
    for (const w of waiting.current) if (!('startedAt' in w.changes)) next = mergeTown(next, w.changes, w.full, w.seen) || next;
    if (waiting.current.some((w) => 'startedAt' in w.changes)) return;
    const now = api.current.read();
    if (now && !Object.keys(townChanges(now, next.data)).length) { known.current = now; return; }
    const { town, events } = unflattenTown(next.data, blankTown());
    applying.current = true;
    try {
      engine.current.importEvents(events);
      saveTownState(town);
    } finally { applying.current = false; }
    known.current = api.current.read();
  };

  useEffect(() => {
    if (!sharesTown) return undefined;
    let stop = () => {}, gone = false;
    import('../utils/locationEventsEngine').then((module) => {
      if (gone) return;
      engine.current = module;
      known.current = null;
      if (api.current.shared) api.current.receive(api.current.shared);
      else known.current = api.current.read() || {};
      stop = onTownStateChange(() => api.current.noticed());
    });
    return () => { gone = true; stop(); clearTimeout(retry.current); };
  }, [sharesTown]);

  api.current.shared = shared?.data;
  useEffect(() => {
    if (!sharesTown || !shared?.data) return;
    api.current.receive(shared.data);
    api.current.send();
  }, [shared?.data, sharesTown]);
  return null;
}
