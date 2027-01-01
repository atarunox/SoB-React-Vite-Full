import './TileMap.css';
import './OverlandMap.css';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { useAdventure } from '../../context/AdventureContext';
import { useHouseRules } from '../../utils/houseRules';
import { WORLD_CARDS } from '../../data/worldCards';
import { MINES, OVERLAND, TOWNS, mineOf } from '../../data/hexcrawl/overlandMap';
import { MARKS, RESULTS, STATUSES, asAdventure, changeMine, closed, gatesOf, hexAt, hexCenter, hexDistance, homeWorld, mineMark, mineState, minesByDistance, notesAt, overlandOf, placeKey, placeOf, siteAt, worldsFound } from '../../utils/overland';
import { layoutTiles } from '../../utils/tileLayout';
import { BuildsDue, PlaceNotes, TownSheet } from './OverlandTown';
import TileBoard from './TileBoard';

const SIGN = { new: '', done: '✓', failed: '✕', left: '…', sealed: 'S', destroyed: 'D', overrun: 'O' };
const { w: W, h: H, hexW } = OVERLAND;
const hexes = (n) => `${n} ${n === 1 ? 'hex' : 'hexes'}`;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const outline = (hex) => { const [x, y] = hexCenter(hex), a = hexW / 2, s = hexW / Math.sqrt(3); return [[0, -s], [a, -s / 2], [a, s / 2], [0, s], [-a, s / 2], [-a, -s / 2]].map(([dx, dy]) => `${x + dx},${y + dy}`).join(' '); };

/** The picture with the Posse and every Mine's mark. Drag to look around, tap a hex. */
function Board({ ov, picked, onPick }) {
  const ref = useRef(null), drag = useRef(null);
  const [size, setSize] = useState([340, 340]);
  const [zoom, setZoom] = useState(0.62);
  const [center, setCenter] = useState(null);
  useLayoutEffect(() => {
    const el = ref.current, measure = () => el.clientWidth && setSize([el.clientWidth, el.clientHeight]);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  // A Mine picked from the list, or a Posse that moved, comes into view.
  const home = (picked || ov.party || []).join();
  const [seen, setSeen] = useState(home);
  if (seen !== home) { setSeen(home); if (center?.at !== home) setCenter(null); }
  const small = Math.min(size[0] / W, size[1] / H), scale = Math.max(small, zoom);
  const w = size[0] / scale, h = size[1] / scale, px = (n) => n / scale;
  const hold = (v, view, all) => (view >= all ? all / 2 : Math.min(all - view / 2, Math.max(view / 2, v)));
  const want = center?.p || (picked || ov.party ? hexCenter(picked || ov.party) : [W / 2, H / 2]);
  const mid = [hold(want[0], w, W), hold(want[1], h, H)];
  const change = (by) => { setCenter({ p: mid, at: home }); setZoom(Math.min(2, Math.max(small, scale * by))); };

  const start = (e) => { drag.current = { x: e.clientX, y: e.clientY, mid, moved: false }; };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 8) return;
    if (!d.moved) { d.moved = true; e.currentTarget.setPointerCapture?.(e.pointerId); }
    setCenter({ p: [d.mid[0] - dx / scale, d.mid[1] - dy / scale], at: home });
  };
  const stop = () => { if (drag.current?.moved) setTimeout(() => { drag.current = null; }); else drag.current = null; };
  function tap(e) {
    if (drag.current?.moved) return;
    const box = ref.current.getBoundingClientRect();
    const x = mid[0] + (e.clientX - box.left - box.width / 2) / scale, y = mid[1] + (e.clientY - box.top - box.height / 2) / scale;
    // A Mine or Town within a finger's width is what was meant.
    const near = [...MINES, ...TOWNS].map((s) => ({ s, d: Math.hypot(s.x - x, s.y - y) })).sort((a, b) => a.d - b.d)[0];
    const hex = near.d < px(22) ? [near.s.c, near.s.r] : hexAt(x, y);
    setCenter({ p: mid, at: hex.join() });
    onPick(hex);
  }
  const r = Math.max(20, px(13)), party = ov.party && hexCenter(ov.party);
  return <div className="tile-board overland-board">
    <svg ref={ref} viewBox={`${mid[0] - w / 2} ${mid[1] - h / 2} ${w} ${h}`} role="img" aria-label="Overland Map" style={{ touchAction: scale > small ? 'none' : 'auto' }}
      onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onClick={tap}>
      <image href={OVERLAND.image} width={W} height={H} />
      {party && <polygon className="over-here" points={outline(ov.party)} strokeWidth={px(4)} />}
      {picked && <polygon className="over-picked" points={outline(picked)} strokeWidth={px(3)} />}
      {TOWNS.filter((t) => ov.towns[t.n]?.destroyed).map((t) => <g key={t.n} className="over-town"><circle cx={t.x} cy={t.y} r={r * 0.8} strokeWidth={px(2)} /><text x={t.x} y={t.y} fontSize={r * 1.1}>✕</text></g>)}
      {MINES.map((m) => { const mark = mineMark(ov, m.n), gates = gatesOf(mineState(ov, m.n)).length;
        return <g key={m.n} className={'over-mine ' + mark}>
          <circle cx={m.x} cy={m.y} r={r} strokeWidth={px(3)} /><text x={m.x} y={m.y} fontSize={r}>{m.n}</text>
          {SIGN[mark] && <g className="sign"><circle cx={m.x + r} cy={m.y - r * 0.8} r={r * 0.62} strokeWidth={px(1.5)} /><text x={m.x + r} y={m.y - r * 0.8} fontSize={r * 0.85}>{SIGN[mark]}</text></g>}
          {gates > 0 && <g className="gate"><circle cx={m.x + r} cy={m.y + r * 0.8} r={r * 0.62} strokeWidth={px(1.5)} /><text x={m.x + r} y={m.y + r * 0.8} fontSize={r * 0.8}>G</text></g>}
        </g>; })}
      {Object.keys(ov.notes || {}).map((key) => { const [x, y] = hexCenter(placeOf(key).hex);
        return <g key={key} className="over-note"><circle cx={x - r} cy={y + r * 0.8} r={r * 0.62} strokeWidth={px(1.5)} /><text x={x - r} y={y + r * 0.8} fontSize={r * 0.8}>N</text></g>; })}
      {party && <g className="over-party">
        <path d={`M${party[0] - r * 1.15} ${party[1] + r * 0.2} v${-r * 2.4}`} strokeWidth={px(3)} /><path className="flag" d={`M${party[0] - r * 1.15} ${party[1] - r * 2.2} l${-r * 1.7} ${r * 0.65} l${r * 1.7} ${r * 0.65} z`} strokeWidth={px(1.5)} /></g>}
    </svg>
    <div className="board-zoom"><button type="button" className="btn" aria-label="Zoom out" onClick={() => change(1 / 1.5)}>−</button>
      <button type="button" className="btn" aria-label="Zoom in" onClick={() => change(1.5)}>+</button>
      {ov.party && <button type="button" className="btn" onClick={() => { setCenter({ p: hexCenter(ov.party), at: home }); }}>Posse</button>}</div>
  </div>;
}

const gateText = (g) => `${g.world}${g.tiles ? `, on tile ${g.tiles} of the way in` : ''}`;

function MineSheet({ ov, n, edit, readOnly }) {
  const mine = mineState(ov, n), m = mineOf(n), gates = gatesOf(mine);
  const saved = mine.layout.length ? asAdventure(mine.layout) : null, tiles = saved && layoutTiles(saved);
  const set = (patch) => edit((now) => changeMine(now, n, patch(mineState(now, n))));
  return <>
    {readOnly ? <p>{STATUSES[mine.status]}</p> : <label className="over-row">Status <select value={mine.status} onChange={(e) => { const status = e.target.value; set(() => ({ status })); }}>
      {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>}
    <h4>Visits</h4>
    {!mine.visits.length && <p>Not visited yet.</p>}
    {[...mine.visits].reverse().map((v) => <div key={v.id} className="over-visit">
      <span><b>{v.title}</b><small>Day {v.day} · {plural(v.tiles, 'tile')}</small></span>
      {readOnly ? <span>{RESULTS[v.result]}</span> : <select aria-label={`Result of ${v.title}, day ${v.day}`} value={v.result} onChange={(e) => { const result = e.target.value; set((now) => ({ visits: now.visits.map((x) => (x.id === v.id ? { ...x, result } : x)) })); }}>
        {Object.entries(RESULTS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>}
    </div>)}
    <h4>Gates to Other Worlds</h4>
    {gates.length ? <ul>{gates.map((g, i) => <li key={i}>{gateText(g)}</li>)}</ul> : <p>None found yet.</p>}
    {!readOnly && <label className="over-row">Add one <select value="" onChange={(e) => { const world = homeWorld(e.target.value); if (world) set((now) => ({ gates: [...new Set([...now.gates, world])] })); }}>
      <option value="">Choose a World</option>{WORLD_CARDS.map((x) => <option key={x.name}>{x.name}</option>)}</select></label>}
    {!readOnly && mine.gates.length > 0 && <button type="button" className="btn" onClick={() => set(() => ({ gates: [] }))}>Clear Gates added by hand</button>}
    <h4>Map of {m.name}</h4>
    {tiles ? <><TileBoard tiles={tiles} pieces={[]} canPick={() => false} focus={1} />
      <p>{plural(tiles.filter((t) => !t.start).length, 'tile')} saved. They come back in the same places on the next visit.</p>
      {!readOnly && <button type="button" className="btn" onClick={() => window.confirm(`Forget the saved map of ${m.name}? The next visit starts a new one.`) && set(() => ({ layout: [] }))}>Forget this map</button>}
    </> : <p>Nothing explored yet. Tiles are saved when an Adventure here ends.</p>}
  </>;
}

/** The Overland Map with the Posse, every Mine and what happened there. */
export default function OverlandMap({ readOnly = false, openDrawer, hero = null }) {
  const { state, editOverland } = useAdventure();
  const ov = overlandOf(state);
  const [picked, pick] = useState(null);
  const [all, showAll] = useState(false);
  const hex = picked || ov.party, site = siteAt(hex), here = !!hex && ov.party?.join() === hex.join();
  const mines = minesByDistance(ov), visited = MINES.filter((m) => mineState(ov, m.n).visits.length).length;
  const ended = MINES.filter((m) => ['sealed', 'destroyed'].includes(mineState(ov, m.n).status)).length;
  const go = (to) => editOverland((now) => ({ ...now, party: to }));
  const worlds = worldsFound(ov), noted = Object.keys(ov.notes || {});
  const inside = state.active && state.mission?.mine;
  async function enter() { if ((here || await go(hex)) && openDrawer) openDrawer('adventure'); }
  return <section className="overland tile-map" aria-label="Overland Map">
    <p><b>{visited} of {MINES.length}</b> Mines visited · <b>{ended}</b> Sealed or Destroyed{inside ? ` · In ${mineOf(inside)?.name} now` : ''}</p>
    <Board ov={ov} picked={picked} onPick={pick} />
    <p className="board-key">Flag: Posse · ✓ Completed · ✕ Failed · … Not finished · S Sealed · D Destroyed · O Overrun · G Gate found · N Notes</p>
    <BuildsDue ov={ov} readOnly={readOnly} />
    {!ov.party && !readOnly && !picked && <p role="status">Tap the hex the Posse is on.</p>}
    {hex && <div className="over-site" aria-label="Chosen hex" role="group">
      <h3>{site ? `${site.kind === 'mine' ? 'Mine ' : ''}${String(site.n).padStart(2, '0')} · ${site.name}` : 'Open country'}</h3>
      <p>{here ? 'The Posse is here.' : ov.party ? `${hexes(hexDistance(ov.party, hex))} from the Posse` : 'The Posse is not on the map yet.'}</p>
      {!readOnly && !here && !inside && <button type="button" className="btn btn-primary" onClick={() => go(hex)}>Move the Posse here</button>}
      {site?.kind === 'mine' && !readOnly && !state.active && openDrawer && (closed(ov, site.n) ? <p>{STATUSES[mineState(ov, site.n).status]}: the Heroes cannot go in.</p>
        : <button type="button" className="btn" onClick={enter}>Set up an Adventure here</button>)}
      {site?.kind === 'town' && <TownSheet key={'town' + site.n} {...{ ov, n: site.n, hero, readOnly }} />}
      {site?.kind === 'mine' && <MineSheet key={site.n} {...{ ov, n: site.n, readOnly }} edit={editOverland} />}
      <PlaceNotes key={placeKey(hex)} ov={ov} place={placeKey(hex)} by={hero?.name || (readOnly ? 'Posse' : 'DM')} />
    </div>}
    <h3>Other Worlds found</h3>
    {!worlds.length && <p>None yet. A Gate is saved with its Mine when the Adventure ends.</p>}
    <div className="over-list">{worlds.flatMap(({ world, mines: at }) => at.map((m, i) => { const site = mineOf(m.n);
      return <button key={world + m.n + i} type="button" className="btn" onClick={() => pick([site.c, site.r])}><span><b>{world}</b><small>{m.name}{m.tiles ? `, Gate on tile ${m.tiles}` : ''}</small></span></button>; }))}</div>
    {noted.length > 0 && <details className="over-fold"><summary>Places with notes · {noted.length}</summary><div className="over-list">{noted.map((key) => { const at = placeOf(key), list = notesAt(ov, key);
      return <button key={key} type="button" className="btn" onClick={() => pick(at.hex)}><span><b>{at.name}</b><small>{list.at(-1).text}</small></span><span>{list.length}</span></button>; })}</div></details>}
    <h3>{ov.party ? 'Nearest Mines' : 'Mines'}</h3>
    <div className="over-list">{(all ? mines : mines.slice(0, 5)).map((m) => { const mark = mineMark(ov, m.n), gates = gatesOf(mineState(ov, m.n));
      return <button key={m.n} type="button" className="btn" aria-pressed={!!site && site.kind === 'mine' && site.n === m.n} onClick={() => pick([m.c, m.r])}>
        <span><b>{String(m.n).padStart(2, '0')} · {m.name}</b><small>{MARKS[mark]}{gates.length ? ` · ${[...new Set(gates.map((g) => g.world))].join(', ')}` : ''}</small></span>
        {m.away != null && <span>{m.away ? hexes(m.away) : 'Here'}</span>}</button>; })}</div>
    <button type="button" className="btn" onClick={() => showAll(!all)}>{all ? 'Show the nearest 5' : `Show all ${MINES.length} Mines`}</button>
  </section>;
}

/** Setup: which Mine this Adventure is in. */
export function MinePicker({ draft, setDraft }) {
  const { hexEnabled } = useHouseRules();
  const { state } = useAdventure() || {};
  if (!hexEnabled) return null;
  const ov = overlandOf(state), at = siteAt(ov.party);
  const n = draft.mine ?? (at?.kind === 'mine' && !closed(ov, at.n) ? at.n : '');
  const mine = n && mineState(ov, n), gates = mine ? gatesOf(mine) : [];
  return <div className="space-y-2">
    <label htmlFor="overland-mine">Mine on the Overland Map</label>
    <select id="overland-mine" className="select select-bordered min-h-[44px] w-full" value={n} onChange={(e) => setDraft({ ...draft, mine: e.target.value ? Number(e.target.value) : '' })}>
      <option value="">None</option>
      {MINES.map((m) => <option key={m.n} value={m.n} disabled={closed(ov, m.n)}>{String(m.n).padStart(2, '0')} · {m.name} · {MARKS[mineMark(ov, m.n)]}</option>)}
    </select>
    {mine && mine.status === 'sealed' && <p>This Mine is Sealed. Going in makes it Active again.</p>}
    {mine && mine.layout.length > 0 && <label className="flex min-h-[44px] items-center gap-3"><input type="checkbox" className="h-6 w-6 shrink-0" checked={draft.saved !== false} onChange={(e) => setDraft({ ...draft, saved: e.target.checked })} />
      <span>Use its saved map ({plural(mine.layout.length, 'tile')}{gates.length ? `, Gate to ${[...new Set(gates.map((g) => g.world))].join(' and ')}` : ''})</span></label>}
  </div>;
}
