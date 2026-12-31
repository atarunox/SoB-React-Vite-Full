import React, { useState } from 'react';
import { useAdventure } from '../../context/AdventureContext';
import { LIBRARY } from '../../utils/themes';
import { archiveOf, knowledgeOf } from '../../utils/archive';

/** The Library's Archive markers. `event` is the time of the Depth Event roll that also adds one. */
export default function ArchiveMarkers({ world, event = null }) {
  const { state, updateAdventure } = useAdventure();
  const [added, setAdded] = useState(null);
  const count = archiveOf(state);
  if (!state.active || (world !== LIBRARY && !count)) return null;
  const change = (n) => updateAdventure({ archive: Math.max(0, count + n) });
  const due = world === LIBRARY && event && added !== event;
  return <div className="rounded border border-sky-700 bg-sky-50 p-3 space-y-2 text-sm text-stone-900" role="group" aria-label="Archive markers">
    <div className="flex items-center justify-between gap-2">
      <span><b>Archive markers: {count}</b><br />Library Knowledge: {knowledgeOf(state)}</span>
      <span className="flex gap-2">
        <button type="button" className="btn min-h-[44px] min-w-[44px]" aria-label="Take off an Archive marker" disabled={!count} onClick={() => change(-1)}>−</button>
        <button type="button" className="btn min-h-[44px] min-w-[44px]" aria-label="Add an Archive marker" onClick={() => change(1)}>+</button>
      </span>
    </div>
    {due && <button type="button" className="btn btn-primary min-h-[44px] w-full" onClick={() => { change(1); setAdded(event); }}>Depth Event: add 1 Archive marker</button>}
    <p>When the Adventure ends, every 5 markers become 1 Library Knowledge. The app does this for you.</p>
  </div>;
}
