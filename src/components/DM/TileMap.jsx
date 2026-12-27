import './TileMap.css';
import React, { useState } from 'react';
import { useAdventure } from '../../context/AdventureContext';
import { useCombatState } from '../../hooks/useCombatState';
import { usePosse } from '../../context/PosseContext';
import { figures, survivors } from '../../utils/battle.mjs';
import { isDead } from '../../utils/heroConditions';
import { rollND } from '../../utils/diceHelpers';
import { figurePlace, gatherPatch, joined, lanternHolder, linkKey, linksOf, movePatch, neighbours, placeKey, placeOf, tileCount, spendMatches, voicesFor } from '../../utils/positions';
import { hearVoices } from '../../utils/voices';
import { manualRoll } from '../IncomingHits';

const idOf = (h) => h.id || h.localId;

/**
 * Who is on which Map Tile. Tap a figure, then where it goes. A figure on the edge
 * of a tile can be on two. `only` is the one Hero a player may move on their own phone.
 */
export default function TileMap({ posse, only = null, manual = false }) {
  const { state, updateAdventure } = useAdventure();
  const { battle } = useCombatState();
  const { updateHero, getLatestHero } = usePosse();
  const [dmPick, pick] = useState(null);
  // Switching the active hero on Play must also change whose token moves.
  const picked = only ?? dmPick;
  const [all, showAll] = useState(false);
  const [heard, setHeard] = useState(null);
  const [busy, setBusy] = useState(false);
  const count = tileCount(state);
  if (!count) return <p>Explore a tile first.</p>;
  const heroes = posse.filter((h) => !isDead(h));
  const groups = battle.field.groups.filter((g) => survivors(g).length);
  const holder = lanternHolder(state, heroes);

  const pieces = [...heroes.map((h) => ({ key: idOf(h), id: idOf(h), name: h.name || 'Hero', kind: 'hero', on: placeOf(state, idOf(h)), light: h === holder })),
    ...groups.flatMap((g) => {
      const alone = survivors(g).filter((f) => state[placeKey(g.id, f.index)]);
      const rest = survivors(g).length - alone.length;
      return [...(rest ? [{ key: g.id, id: g.id, group: g, name: `${g.name} ×${rest}`, kind: 'enemy', on: placeOf(state, g.id) }] : []),
        ...alone.map((f) => ({ key: placeKey(g.id, f.index), id: g.id, group: g, figure: f.index, name: `${g.name} #${f.index + 1}`, kind: 'enemy', on: figurePlace(state, g, f.index) }))];
    })];
  const group = groups.find((g) => picked === g.id || String(picked).startsWith(placeKey(g.id) + ':'));
  // A single figure can be picked before it has a place of its own.
  const one = group && picked !== group.id ? Number(String(picked).split(':').at(-1)) : null;
  const active = pieces.find((p) => p.key === picked) || (group && one != null && figures(group)[one]?.alive
    ? { id: group.id, group, figure: one, name: `${group.name} #${one + 1}`, on: figurePlace(state, group, one) }
    : group && { id: group.id, group, name: group.name, on: placeOf(state, group.id) });

  const numbers = Array.from({ length: count }, (_, i) => count - i);
  const busyTiles = new Set([count, ...pieces.flatMap((p) => p.on)]);
  if (active) for (const n of active.on) for (const m of neighbours(state, n)) busyTiles.add(m);
  const shown = all ? numbers : numbers.filter((n) => busyTiles.has(n));

  function go(tile, edge) {
    updateAdventure(movePatch(state, active.id, tile, { edge, group: active.group, figure: active.figure ?? null }));
    if (!only) pick(null);
  }
  const dark = only ? [] : heroes.map((h) => ({ hero: h, voices: voicesFor(state, h, heroes, battle.field.groups) })).filter((x) => x.voices);
  async function voices({ hero, voices: v }, matches) {
    if (busy) return;
    setBusy(true);
    try {
      const now = getLatestHero(idOf(hero)) || hero;
      const used = matches && spendMatches(now);
      const { patch, log } = used ? { patch: used, log: ['Matches discarded: Voices in the Dark ignored.'] }
        : await hearVoices({ hero: now, hits: v.hits, roll: manual ? manualRoll : rollND, confirm: (m) => window.confirm(m) });
      await updateHero({ id: idOf(hero), ...patch });
      setHeard([hero.name, ...log]);
    } catch (e) { setHeard([e.name === 'AbortError' ? 'Cancelled. Nothing changed.' : 'Not saved. Try again.']); } finally { setBusy(false); }
  }

  return <div className="tile-map">
    <p role="status">{active ? <><b>{active.name}</b> is on tile {active.on.join(' and ')}. Tap where to go.</> : 'Tap a Hero or Enemy to move it.'}</p>
    {group && survivors(group).length > 1 && <div className="tile-row" role="group" aria-label="Move the group or one figure">
      <button type="button" className="btn" aria-pressed={one == null} onClick={() => pick(group.id)}>Whole group</button>
      {survivors(group).map((f) => <button key={f.index} type="button" className="btn" aria-pressed={one === f.index} onClick={() => pick(placeKey(group.id, f.index))}>#{f.index + 1}</button>)}
    </div>}
    <ol>{shown.map((n) => {
      const tile = state.mission.tiles[n - 1];
      const here = active?.on.includes(n);
      const edge = active && !here && active.on.some((m) => joined(state, m, n));
      const next = neighbours(state, n);
      return <li key={n} className={here ? 'here' : ''} aria-label={`Tile ${n}, ${tile.name}`}>
        <div className="tile-head"><b>{n}</b><span>{tile.name}{next.length > 0 && <small>Next to {next.join(', ')}</small>}</span></div>
        <div className="tile-row">{pieces.filter((p) => p.on.includes(n)).map((p) => <button key={p.key} type="button" className={'tile-piece ' + p.kind}
          aria-pressed={picked === p.key} disabled={!!only && p.key !== only} onClick={() => pick(picked === p.key && !only ? null : p.key)}>
          {p.name}{p.light && ' · Lantern'}{p.on.length > 1 && ` · edge of ${p.on.join('/')}`}</button>)}</div>
        {active && <div className="tile-row">
          {(!here || active.on.length > 1) && <button type="button" className="btn btn-primary" onClick={() => go(n)}>{here ? `Only on ${n}` : `Move to ${n}`}</button>}
          {edge && <button type="button" className="btn" onClick={() => go(n, true)}>On the edge with {active.on.find((m) => joined(state, m, n))}</button>}
        </div>}
        {!only && !active && <div className="tile-row">
          {heroes.some((h) => { const p = placeOf(state, idOf(h)); return p.length > 1 || p[0] !== n; }) && <button type="button" className="btn" onClick={() => updateAdventure(gatherPatch(state, heroes.map(idOf), n))}>All Heroes here</button>}
          {n > 1 && <details><summary>Joined to</summary><div className="tile-row" role="group" aria-label={`Tiles joined to tile ${n}`}>
            {Array.from({ length: n - 1 }, (_, i) => i + 1).map((m) => { const on = linksOf(state, n).includes(m); return <button key={m} type="button" className="btn" aria-pressed={on}
              onClick={() => updateAdventure({ [linkKey(n)]: on ? linksOf(state, n).filter((x) => x !== m) : [...linksOf(state, n), m] })}>{m}</button>; })}
          </div></details>}
        </div>}
      </li>;
    })}</ol>
    {(all || shown.length < count) && <button type="button" className="btn" onClick={() => showAll(!all)}>{all ? 'Hide empty tiles' : `Show all ${count} tiles`}</button>}
    {dark.map((x) => <div key={idOf(x.hero)} className="tile-dark">
      <p><b>{x.hero.name}</b> is {x.voices.why}. Voices in the Dark: {x.voices.hits} Horror Hits at the start of their turn.</p>
      {!groups.length && <div className="tile-row"><button type="button" className="btn" disabled={busy} onClick={() => voices(x)}>{manual ? 'Enter' : 'Roll'} for {x.hero.name}</button>
        {spendMatches(x.hero) && <button type="button" className="btn" disabled={busy} onClick={() => voices(x, true)}>Use Matches</button>}</div>}
    </div>)}
    {!only && !holder && <p>Nobody has a Light Source equipped, so Voices in the Dark is up to the DM.</p>}
    {heard && <div className="tile-dark" role="status">{heard.map((l, i) => <p key={i}>{l}</p>)}</div>}
  </div>;
}
