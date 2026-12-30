import {campaignStorage} from '../utils/campaignStorage.js';
import React, { useState } from 'react';
import { spaceName } from '../utils/depthTrack';
import { usePosse } from '../context/PosseContext';
import { useAdventure } from '../context/AdventureContext';
import { useHero } from '../context/HeroContext';
import { localMode } from '../firebase/campaignDb';
import { historyFor, readRoster, ROSTER, TRACK } from '../utils/saveHistory.mjs';

export default function RecoveryPanel() {
  const { ready, addHero } = usePosse();
  const { setActiveHeroId } = useHero();
  const { state, restoreTrack } = useAdventure();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const rosters = open ? historyFor(ROSTER) : [];
  const tracks = open ? historyFor(TRACK) : [];
  if (open && !ready && readRoster().length) {
    rosters.unshift({ value: readRoster() });
  }

  async function recover(hero) {
    const name = hero.name || hero.heroName || 'Hero';
    if (!window.confirm('Add a recovered copy of ' + name +
      (localMode ? ' to this device?' : ' to the shared cloud roster?'))) return;
    setBusy(true);
    try {
      const id = crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)),
        byte=>byte.toString(16).padStart(2,'0')).join('');
      const copy = { ...hero, id, localId: id, name: name + ' (recovered)', updatedAt: Date.now() };
      campaignStorage.setItem(id, JSON.stringify(copy));
      if (!await addHero(copy, {createOnly:true})) throw new Error('Roster write failed');
      setActiveHeroId(id);
      setMessage('Recovered ' + name + ' as a new hero.');
    } catch {
      setMessage('Recovery failed. Check storage space and cloud access.');
    } finally { setBusy(false); }
  }

  return (
    <details className="my-3 rounded-lg border border-amber-900 bg-amber-50 p-3 text-left text-stone-900"
      onToggle={e => setOpen(e.currentTarget.open)}>
      <summary className="cursor-pointer font-bold">Save history &amp; recovery</summary>
      <p className="my-2 text-sm">Up to three previous rosters and adventure tracks on this device. Clearing site data removes them.</p>
      {open && !rosters.length && !tracks.length && <p>No earlier saves yet.</p>}
      {rosters.map(({ time, value }, index) => (
        <details key={time ?? index} className="border-t py-2">
          <summary className="cursor-pointer">{time ? new Date(time).toLocaleString() : 'Cached roster'} · {value.length} {value.length === 1 ? 'hero' : 'heroes'}</summary>
          {value.map(h => (
            <div className="flex flex-wrap items-center justify-between gap-2 py-1" key={h.id || h.localId}>
              <span>{h.name || h.heroName || 'Hero'} · HP {h.currentHealth ?? '?'} · XP {h.xp ?? 0}</span>
              <button className="btn" disabled={busy} onClick={() => recover(h)}>Restore copy</button>
            </div>
          ))}
        </details>
      ))}
      {tracks.map(({ time, value }) => (
        <div key={time} className="flex flex-wrap items-center justify-between gap-2 border-t py-2">
          <span>{new Date(time).toLocaleString()} · Turn {value.turn} · Posse on {spaceName(value.depth, value.trackLength)} · Darkness on {spaceName(value.darkness, value.trackLength)}</span>
          <button className="btn" disabled={busy} onClick={async () => {
            const question = localMode ? 'Replace your current adventure track?' :
              'Replace the shared adventure track for everyone?';
            const pending = value.mission?.pending;
            const warning = pending?.card
              ? '\n\nThis restores a pending encounter. Hero changes stay in place. Check for effects and XP already applied before resolving again.'
              : '';
            if (!window.confirm(question + warning)) return;
            setBusy(true);
            try {
              setMessage(await restoreTrack(state,value) ? 'Track restored.' :
                'Not restored. Check the latest track and your connection before retrying.');
            } finally { setBusy(false); }
          }}>Restore track</button>
        </div>
      ))}
      <p role="status">{message}</p>
    </details>
  );
}
