import './TileMap.css';
import React, { useState } from 'react';
import { useAdventure } from '../../context/AdventureContext';
import { useCombatState } from '../../hooks/useCombatState';
import { usePosse } from '../../context/PosseContext';
import { figures, survivors } from '../../utils/battle.mjs';
import { isDead } from '../../utils/heroConditions';
import { rollND } from '../../utils/diceHelpers';
import { checkedMove, figurePlace, gatherPatch, joined, lanternHolder, linkKey, linksOf, movePatch, neighbours, placeKey, placeOf, tileCount, spendMatches, voicesFor } from '../../utils/positions';
import { hearVoices } from '../../utils/voices';
import { manualRoll } from '../IncomingHits';
import { canTurn, deadEnd, doorPatch, fitPatch, layoutTiles, markPatch, nudgePatch, overlaps, passageBefore, scavengePatch, tileImage, turnPatch } from '../../utils/tileLayout';
import { drawCard, journeyChange } from '../../utils/mission.mjs';
import DrawnMapTilesRow from './DrawnMapTilesRow';
import TileBoard from './TileBoard';
import { boardPieces } from '../../utils/boardPieces';
import { eagleEye, scavenged, tileMarks } from '../../utils/tileCards';

// The encounter cards are only loaded when someone reads one.
const TileReminder = React.lazy(() => import('./TileReminder'));
const ScavengeDraw = React.lazy(() => import('./ScavengeDraw'));

const idOf = (h) => h.id || h.localId;

/**
 * Who is on which Map Tile. Tap a figure, then where it goes. A figure on the edge
 * of a tile can be on two. `only` is the one Hero a player may move on their own phone.
 * `locked`: a player only looks, and the DM moves everyone.
 * `track` ({ state, updateAdventure, addPassage }) is a map kept outside the Adventure.
 * `children` go right under the map.
 */
export default function TileMap({ posse, only = null, locked = false, manual = false, track = null, short = false, children = null }) {
  const shared = useAdventure();
  const { state, updateAdventure } = track || shared;
  const edit = recipe => track ? updateAdventure(recipe(state)) : shared.editMap(state, recipe);
  const { battle } = useCombatState();
  const { updateHero, getLatestHero } = usePosse();
  const [dmPick, pick] = useState(null);
  // Switching the active hero on Play must also change whose token moves.
  const picked = locked ? null : only ?? dmPick;
  const [all, showAll] = useState(false);
  const [heard, setHeard] = useState(null);
  const [busy, setBusy] = useState(false);
  const [fitting, fitTile] = useState(null);
  const [doors, editDoors] = useState(false);
  const [reading, read] = useState(null); // The tile whose encounters are shown.
  const [list, showList] = useState(!short);
  const count = tileCount(state);
  if (!count) return <p>Explore a tile first.</p>;
  // Benched Heroes are not on the map, and do not count for Scavenging.
  const party = posse.filter((h) => (h.rosterStatus ?? 'active') === 'active');
  const heroes = party.filter((h) => !isDead(h));
  const groups = battle.field.groups.filter((g) => survivors(g).length);
  const holder = lanternHolder(state, heroes);

  const pieces = boardPieces(state, heroes, groups);
  // Players only see what is in play. The DM also sees what the Map card promises.
  const marksOf = (n) => tileMarks(state, n).filter((m) => !only || m.status === 'play');
  const marks = Object.fromEntries(Array.from({ length: count }, (_, i) => [i + 1, marksOf(i + 1)]).filter(([, m]) => m.length)
    .map(([n, m]) => [n, m.some((x) => x.status === 'play') ? 'play' : m[0].status]));
  const scavs = Object.fromEntries(Array.from({ length: count }, (_, i) => [i + 1, scavenged(state, i + 1, party.length, eagleEye(party))]));
  const anyScav = Object.values(scavs).some((s) => s.done);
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

  const tiles = layoutTiles(state);
  const moving = fitting && fitting <= count ? tiles[fitting - 1] : null;
  const crossing = moving ? overlaps(tiles, moving.n) : [];

  function go(tile, edge) {
    edit(latest => checkedMove(state, latest, s => movePatch(s, active.id, tile,
      { edge, group: active.group, figure: active.figure ?? null }), active.group?.id));
    if (!only) pick(null);
  }
  const save = (changes, patch) => battle.commit((f) => f, [], false, journeyChange({ state, updateAdventure }, changes, patch));
  function addPassage() {
    if (track) return track.addPassage();
    const { tiles: all, depth, patch } = passageBefore(state);
    return save({ tiles: all }, { depth, ...patch });
  }
  // Why an advanced encounter cannot be played right now, or null.
  const waiting = state.mission.pending;
  const wait = (n) => (battle.field.groups.length ? 'Finish the fight first.' : waiting?.card ? 'Resolve the encounter being played first.' : waiting && n !== count ? `Resolve tile ${count} first.` : null);
  function play(n, card) {
    const world = state.mission.tiles[n - 1].world || 'Mines';
    const { entry } = drawCard([card], state.mission.encounters, world);
    read(null);
    return save({ pending: { ...(waiting || { world }), ...(n < count ? { tile: n } : {}), fromMap: true, entry, drawId: globalThis.crypto?.randomUUID?.() || String(Date.now()), card: JSON.stringify(card), rolls: [] } }, markPatch(state, n, null));
  }
  const endEffect = (n, m) => save({ encounters: state.mission.encounters.map((e) => (e.tile === n && e.activeCard && e.name === m.name ? { ...e, activeCard: null } : e)) });
  const dark = only ? [] : heroes.map((h) => ({ hero: h, voices: voicesFor(state, h, heroes, battle.field.groups) })).filter((x) => x.voices);
  async function voices({ hero, voices: v }, matches) {
    if (busy) return;
    setBusy(true);
    try {
      const now = getLatestHero(idOf(hero)) || hero;
      const used = matches && spendMatches(now);
      const { patch, log } = used ? { patch: used, log: ['Matches discarded: Voices in the Dark ignored.'] }
        : await hearVoices({ hero: now, hits: v.hits, roll: manual ? manualRoll : rollND, confirm: (m) => window.confirm(m) });
      const expected = Object.fromEntries(Object.keys(patch).map(key => [key, now[key]]));
      if (!await updateHero(idOf(hero), () => patch, {atomic:true, expected})) {
        setHeard([hero.name,'Not saved. Review the latest hero values before retrying.']);
        return;
      }
      setHeard([hero.name, ...log]);
    } catch (e) { setHeard([e.name === 'AbortError' ? 'Cancelled. Nothing changed.' : 'Not saved. Try again.']); } finally { setBusy(false); }
  }

  // Share only revealed tile faces. Encounter data stays in the DM drawer.
  const cards = track ? [] : state.mission.tiles.map((row, i) => ({
    id: i + 1, name: (i + 1) + ' · ' + row.name, image: tileImage(row),
  })).filter(card => card.image).reverse();

  return <div className={'tile-map' + (short ? ' short' : '')}>
    <TileBoard tiles={tiles} pieces={pieces} active={active} picked={picked} focus={active?.on.at(-1) ?? count} fitting={doors ? null : moving?.n ?? null} doors={!!moving && doors}
      marks={marks} scavs={scavs} onMark={(n) => read(reading === n ? null : n)}
      onDoor={(n, door) => edit(latest => doorPatch(latest, n, door))}
      canPick={(p) => !locked && (!only || p.key === only)} onPick={(key) => pick(picked === key && !only ? null : key)}
      onTile={(n) => (!active.on.includes(n) || active.on.length > 1) && go(n)}
      onExit={(from, exit) => edit(latest => fitPatch(latest, moving.n, from, exit))} />
    {(pieces.some((p) => p.horror) || Object.keys(marks).length > 0 || holder || anyScav) && <p className="board-key">{[holder && 'Gold ring: Lantern', pieces.some((p) => p.horror) && 'F Fear · T Terror · U Unspeakable Terror', Object.keys(marks).length > 0 && '★ encounter, tap to read', anyScav && 'Green: Scavenged'].filter(Boolean).join(' · ')}</p>}
    {reading && marks[reading] && <React.Suspense fallback={<p role="status">Loading…</p>}>{marksOf(reading).map((m) => <TileReminder key={m.name} mark={m} tile={reading} world={state.mission.tiles[reading - 1].world}
      onStatus={only ? null : (adv) => edit(latest => markPatch(latest, reading, adv))} manual={manual} apply={!!track && !only}
      wait={wait(reading)} onPlay={only || track ? null : (card) => play(reading, card)} onEnd={only || track ? null : () => endEffect(reading, m)} close={() => read(null)} />)}</React.Suspense>}
    {children}
    {!only && !moving && !battle.field.groups.length && !waiting?.card && deadEnd(state) && !(state.mission.encounters || []).some((e) => e.tile === count) && <div className="tile-fit"><p>{tiles[count - 1].name} has no way out. If no other Door is open, its card puts a Cross Passage before it.</p>
      <button type="button" className="btn" onClick={addPassage}>Add the Cross Passage</button></div>}
    {moving ? <section className="tile-fit" aria-label={`Place tile ${moving.n}`}>
      <div className="tile-row" role="group" aria-label="What to change">
        <button type="button" className="btn" aria-pressed={!doors} onClick={() => editDoors(false)}>Tiles</button>
        <button type="button" className="btn" aria-pressed={doors} onClick={() => editDoors(true)}>Doors</button>
        <button type="button" className="btn btn-primary" onClick={() => { fitTile(null); editDoors(false); }}>Done</button>
      </div>
      {doors ? <p role="status">Tap a doorway to close it. Tap it again to open it.</p> : <>
      <p role="status"><b>Tile {moving.n} · {moving.name}.</b> {moving.n > 1 && 'Tap the doorway it goes on.'}{crossing.length > 0 && ` It crosses tile ${crossing.join(' and ')}.`}</p>
      {canTurn(moving) && <button type="button" className="btn" onClick={() => edit(latest => turnPatch(latest, moving.n))}>↻ Turn tile {moving.n}</button>}
      {moving.n > 1 && <details><summary>Nudge</summary><div className="tile-row">
        {[['←', 'left', { dx: -0.5 }], ['→', 'right', { dx: 0.5 }], ['↑', 'up', { dy: -0.5 }], ['↓', 'down', { dy: 0.5 }]].map(([sign, name, change]) =>
          <button key={sign} type="button" className="btn" aria-label={`Move ${name}`} onClick={() => edit(latest => nudgePatch(latest, moving.n, change))}>{sign}</button>)}
      </div></details>}
      {count > 1 && <label className="tile-choose">Another tile <select value={moving.n} onChange={(e) => fitTile(Number(e.target.value))}>
        {tiles.map((t) => <option key={t.n} value={t.n}>{t.n} · {t.name}</option>)}</select></label>}
      </>}
    </section> : <>
    {!only && !active && <div className="tile-row">
      {canTurn(tiles[count - 1]) && <button type="button" className="btn" onClick={() => edit(latest => turnPatch(latest, count))}>↻ Turn tile {count}</button>}
      <button type="button" className="btn" onClick={() => fitTile(count)}>Edit tiles &amp; doors</button>
    </div>}
    <p role="status">{active ? <><b>{active.name}</b> is on tile {active.on.join(' and ')}. Tap where to go.</> : locked ? 'The DM moves everyone on this map.' : 'Tap a Hero or Enemy, then a tile.'}</p>
    {group && survivors(group).length > 1 && <div className="tile-row" role="group" aria-label="Move the group or one figure">
      <button type="button" className="btn" aria-pressed={one == null} onClick={() => pick(group.id)}>Whole group</button>
      {survivors(group).map((f) => <button key={f.index} type="button" className="btn" aria-pressed={one === f.index} onClick={() => pick(placeKey(group.id, f.index))}>#{f.index + 1}</button>)}
    </div>}
    {(list || active) && <ol>{shown.map((n) => {
      const tile = state.mission.tiles[n - 1];
      const here = active?.on.includes(n);
      const edge = active && !here && active.on.some((m) => joined(state, m, n));
      const next = neighbours(state, n);
      return <li key={n} className={here ? 'here' : ''} aria-label={`Tile ${n}, ${tile.name}`}>
        <div className="tile-head"><b>{n}</b><span>{tile.name}{next.length > 0 && <small>Next to {next.join(', ')}</small>}</span></div>
        <div className="tile-row">{pieces.filter((p) => p.on.includes(n)).map((p) => <button key={p.key} type="button" className={'tile-piece ' + p.kind}
          aria-pressed={picked === p.key} disabled={locked || (!!only && p.key !== only)} onClick={() => pick(picked === p.key && !only ? null : p.key)}>
          {p.name}{p.light && ' · Lantern'}{p.horror && ` · ${p.horror.name}`}{p.on.length > 1 && ` · edge of ${p.on.join('/')}`}</button>)}</div>
        {!active && marksOf(n).map((m) => <button key={m.name} type="button" className="btn tile-note" onClick={() => read(n)}>★ {m.name}<small>{{ ready: 'Advanced encounter, not played yet', play: 'In play · what it does', done: 'Done' }[m.status]}</small></button>)}
        {(!only || here) && <div className="tile-row">
          {scavs[n].done < scavs[n].max && <button type="button" className="btn" aria-label={`Mark tile ${n} Scavenged`} onClick={() => edit(latest => scavengePatch(latest, n, party.length, 1, eagleEye(party)))}>Mark Scavenged{scavs[n].max > 1 && ` (${scavs[n].done} of ${scavs[n].max})`}</button>}
          {scavs[n].done > 0 && <button type="button" className="btn tile-scav" aria-label={`Undo Scavenged on tile ${n}`} onClick={() => edit(latest => scavengePatch(latest, n, party.length, -1, eagleEye(party)))}>{scavs[n].done >= scavs[n].max && '✓ Scavenged · '}Undo</button>}
          {!only && !active && <React.Suspense fallback={null}><ScavengeDraw /></React.Suspense>}
        </div>}
        {only && !here && scavs[n].done > 0 && <p>Scavenged{scavs[n].max > 1 && ` ${scavs[n].done} of ${scavs[n].max} times`}</p>}
        {active && <div className="tile-row">
          {(!here || active.on.length > 1) && <button type="button" className="btn btn-primary" onClick={() => go(n)}>{here ? `Only on ${n}` : `Move to ${n}`}</button>}
          {edge && <button type="button" className="btn" onClick={() => go(n, true)}>On the edge with {active.on.find((m) => joined(state, m, n))}</button>}
        </div>}
        {!only && !active && <div className="tile-row">
          {heroes.some((h) => { const p = placeOf(state, idOf(h)); return p.length > 1 || p[0] !== n; }) && <button type="button" className="btn" onClick={() => edit(latest => checkedMove(state, latest, s => gatherPatch(s, heroes.map(idOf), n)))}>All Heroes here</button>}
          {n > 1 && <details><summary>Joined to</summary><div className="tile-row" role="group" aria-label={`Tiles joined to tile ${n}`}>
            {Array.from({ length: n - 1 }, (_, i) => i + 1).map((m) => { const on = linksOf(state, n).includes(m); return <button key={m} type="button" className="btn" aria-pressed={on}
              onClick={() => edit(latest => ({ [linkKey(n)]: on ? linksOf(latest, n).filter((x) => x !== m) : [...new Set([...linksOf(latest, n), m])] }))}>{m}</button>; })}
          </div></details>}
        </div>}
      </li>;
    })}</ol>}
    {short && !active && <button type="button" className="btn" aria-expanded={list} onClick={() => showList(!list)}>{list ? 'Hide tile list' : 'Tile list'}</button>}
    </>}
    {!moving && (list || active) && (all || shown.length < count) && <button type="button" className="btn" onClick={() => showAll(!all)}>{all ? 'Hide empty tiles' : `Show all ${count} tiles`}</button>}
    {dark.map((x) => <div key={idOf(x.hero)} className="tile-dark">
      <p><b>{x.hero.name}</b> is {x.voices.why}. Voices in the Dark: {x.voices.hits} Horror Hits at the start of their turn.</p>
      {!groups.length && <div className="tile-row"><button type="button" className="btn" disabled={busy} onClick={() => voices(x)}>{manual ? 'Enter' : 'Roll'} for {x.hero.name}</button>
        {spendMatches(x.hero) && <button type="button" className="btn" disabled={busy} onClick={() => voices(x, true)}>Use Matches</button>}</div>}
    </div>)}
    {!only && !holder && <p>Nobody has a Light Source equipped, so Voices in the Dark is up to the DM.</p>}
    {cards.length > 0 && !short && <DrawnMapTilesRow key={state.mission.id} tiles={cards} compact />}
    {heard && <div className="tile-dark" role="status">{heard.map((l, i) => <p key={i}>{l}</p>)}</div>}
  </div>;
}
