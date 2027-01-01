import React, { useLayoutEffect, useRef, useState } from 'react';
import { figureSpots, mapBox } from '../../utils/tileLayout';
import { pieceImage } from '../../utils/tileCards';

const press = (act) => ({ role: 'button', tabIndex: 0, onClick: (e) => { e.stopPropagation(); act(); },
  onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); act(); } } });
const short = (p) => (p.kind === 'hero' ? p.name.slice(0, 3) : p.name.replace(/ [×#].*/, '').split(/\s+/).filter((w) => w !== 'The').map((w) => w[0]).join('').slice(0, 3) + (p.name.match(/ #(\d+)$/)?.[1] || '')); // HD is the group, HD2 is its figure #2.

/**
 * The explored tiles fitted together, with the figures on them.
 * onTile(n): tap a tile. onExit(from, exit): tap a free doorway while `fitting` a tile.
 * marks: { tile: 'ready' | 'play' | 'done' } for encounters, onMark(n): tap one.
 * scavs: { tile: { done, max } } for Scavenged markers.
 * basic: a small picture without zoom buttons.
 * onDoor(n, door): tap a doorway to close or open it, while `doors` is on.
 */
export default function TileBoard({ actingId, tiles, pieces, active, picked, canPick, onPick, onTile, fitting = null, onExit, doors = false, onDoor, focus, marks = null, onMark, scavs = null, basic = false }) {
  const ref = useRef(null), drag = useRef(null);
  const [size, setSize] = useState([340, 300]);
  const [zoom, setZoom] = useState(null); // null shows as much as stays readable.
  const [center, setCenter] = useState(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const measure = () => el.clientWidth && setSize([el.clientWidth, el.clientHeight]);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const box = mapBox(tiles);
  const fit = Math.min(size[0] / box.w, size[1] / box.h, 34);
  const scale = zoom ?? Math.max(fit, basic ? 6 : 13); // Pixels for one square.
  const w = size[0] / scale, h = size[1] / scale;
  const whole = w >= box.w - 0.01 && h >= box.h - 0.01;
  const look = tiles[(fitting ?? focus) - 1] || tiles.at(-1);
  const want = whole ? [box.x + box.w / 2, box.y + box.h / 2] : center || look.spot;
  const hold = (v, start, length, view) => (view >= length ? start + length / 2 : Math.min(start + length - view / 2, Math.max(start + view / 2, v)));
  const mid = [hold(want[0], box.x, box.w, w), hold(want[1], box.y, box.h, h)];
  const px = (n) => n / scale; // A size in screen pixels, whatever the zoom.
  const r = Math.max(0.5, px(15));
  const change = (by) => { setCenter(mid); setZoom(Math.min(60, Math.max(fit * 0.9, scale * by))); };

  const start = (e) => { if (!whole) drag.current = { x: e.clientX, y: e.clientY, mid, moved: false }; };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 8) return;
    if (!d.moved) { d.moved = true; e.currentTarget.setPointerCapture?.(e.pointerId); }
    setCenter([d.mid[0] - dx / scale, d.mid[1] - dy / scale]);
  };
  const stop = () => { if (drag.current?.moved) setTimeout(() => { drag.current = null; }); else drag.current = null; };
  const steady = (act) => () => { if (!drag.current?.moved) act(); };

  const figures = fitting || doors ? [] : figureSpots(tiles, pieces, r * 2);
  const top = (t) => Math.min(t.spot[1], ...figures.filter((f) => f.piece.on.length === 1 && f.piece.on[0] === t.n).map((f) => f.y));
  return <div className={'tile-board' + (basic ? ' basic' : '')}>
    <svg ref={ref} viewBox={`${mid[0] - w / 2} ${mid[1] - h / 2} ${w} ${h}`} role="group" aria-label={`Map of ${tiles.length} ${tiles.length === 1 ? 'tile' : 'tiles'}`}
      style={{ touchAction: whole ? 'auto' : 'none' }} onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}>
      {tiles.map((t) => {
        const { piece } = t, on = active?.on.includes(t.n), act = onTile && active && !fitting && !doors;
        return <g key={t.n} className={'board-tile' + (act ? ' go' : '') + (on || fitting === t.n ? ' on' : '')}
          {...(act ? { ...press(steady(() => onTile(t.n))), 'aria-label': `Move ${active.name} to tile ${t.n}, ${t.name}` } : {})}>
          <g transform={`translate(${t.origin[0]} ${t.origin[1]}) rotate(${t.quarter * 90}) translate(${-t.pivot[0]} ${-t.pivot[1]})`}>
            {t.id ? <image href={pieceImage(t.id)} width={piece.w} height={piece.h} />
              : <rect className="plain" x=".1" y=".1" width={piece.w - 0.2} height={piece.h - 0.2} rx=".3" />}
            {!t.id && /Entrance$/.test(t.name) && <text className="entrance" x={piece.w / 2} y={piece.h - 0.5} fontSize=".62">Entrance</text>}
            {(on || fitting === t.n) && <rect className="mark" x="0" y="0" width={piece.w} height={piece.h} rx=".4" strokeWidth={px(3)} />}
          </g>
        </g>;
      })}
      {tiles.flatMap((t) => t.exits.filter((e) => e.shut).map((e) => <rect key={t.n + '-' + e.index} className="board-shut" x="-1.1" y={-Math.max(0.3, px(4))} width="2.2" height={2 * Math.max(0.3, px(4))} rx=".15" strokeWidth={px(1.5)}
        pointerEvents="none" transform={`translate(${e.at[0]} ${e.at[1]}) rotate(${e.quarter * 90})`} />))}
      {tiles.map((t) => { const y = top(t) - r - px(12); return <g key={t.n} className="board-number" pointerEvents="none">
        <circle cx={t.spot[0]} cy={y} r={px(11)} /><text x={t.spot[0]} y={y} fontSize={px(14)}>{t.n}</text></g>; })}
      {!fitting && !doors && tiles.filter((t) => scavs?.[t.n]?.done).map((t) => { const y = top(t) - r - px(12), x = t.spot[0] - px(25), s = scavs[t.n], left = s.max > s.done; return <g key={t.n} className={'board-scav' + (left ? ' left' : '')} pointerEvents="none"
        role="img" aria-label={`Tile ${t.n} Scavenged${s.max > 1 ? ` ${s.done} of ${s.max} times` : ''}`}>
        <circle cx={x} cy={y} r={px(11)} strokeWidth={px(2)} /><text x={x} y={y} fontSize={px(s.max > 1 ? 11 : 14)}>{s.max > 1 ? `${s.done}/${s.max}` : 'S'}</text></g>; })}
      {!fitting && !doors && tiles.filter((t) => marks?.[t.n]).map((t) => { const y = top(t) - r - px(12), x = t.spot[0] + px(25), s = marks[t.n]; return <g key={t.n} className={'board-mark ' + s}
        {...(onMark ? { ...press(steady(() => onMark(t.n))), 'aria-label': `Encounter on tile ${t.n}: ${{ ready: 'not played yet', play: 'in play', done: 'done' }[s]}` } : {})}>
        <circle className="reach" cx={x + px(9)} cy={y - px(5)} r={px(22)} /><circle cx={x} cy={y} r={px(11)} strokeWidth={px(2)} /><text x={x} y={y} fontSize={px(14)}>{s === 'done' ? '✓' : '★'}</text></g>; })}
      {figures.map(({ piece: p, x, y }) => <g key={p.key} className={'board-figure ' + p.kind + (p.light ? ' light' : '') + (picked === p.key ? ' picked' : '')}
        {...(canPick(p) ? { ...press(steady(() => onPick(p.key))), 'aria-label': `${p.name}, tile ${p.on.join(' and ')}${p.horror ? ', ' + p.horror.name : ''}${p.light ? ', has the Lantern' : ''}`, 'aria-pressed': picked === p.key } : {})}>
        {actingId===p.id && <circle className="acting-ring" cx={x} cy={y} r={r+px(3)} strokeWidth={px(3)} />}
        <circle cx={x} cy={y} r={r} strokeWidth={px(p.light || picked === p.key ? 4 : 2)} />
        <text x={x} y={y} fontSize={px(14)}>{short(p)}</text>
        {p.horror && <g className="board-horror"><circle cx={x + r * 0.8} cy={y - r * 0.8} r={px(8)} strokeWidth={px(1.5)} /><text x={x + r * 0.8} y={y - r * 0.8} fontSize={px(11)}>{p.horror.letter}</text></g>}
      </g>)}
      {fitting && tiles.filter((t) => t.n < fitting).flatMap((t) => t.exits.filter((e) => (!e.used && !e.shut) || e.to === fitting).map((e) => <g key={t.n + '-' + e.index} className={'board-exit' + (e.used ? ' used' : '')}
        {...press(steady(() => onExit(t.n, e.index)))} aria-label={`Attach to tile ${t.n}, doorway ${e.roll || e.index + 1}`}>
        <circle cx={e.at[0]} cy={e.at[1]} r={px(22)} /><text x={e.at[0]} y={e.at[1]} fontSize={px(14)}>{e.roll || '+'}</text></g>))}
      {doors && tiles.flatMap((t) => t.exits.filter((e) => !e.used).map((e) => <g key={t.n + '-' + e.index} className={'board-exit' + (e.shut ? ' shut' : '')}
        {...press(steady(() => onDoor(t.n, e.index)))} aria-pressed={e.shut} aria-label={`Doorway ${e.roll || e.index + 1} of tile ${t.n}, ${e.shut ? 'closed' : 'open'}`}>
        <circle cx={e.at[0]} cy={e.at[1]} r={px(22)} /><text x={e.at[0]} y={e.at[1]} fontSize={px(13)}>{e.shut ? 'Shut' : 'Open'}</text></g>))}
    </svg>
    {!basic && <div className="board-zoom"><button type="button" className="btn" aria-label="Zoom out" onClick={() => change(1 / 1.5)}>−</button>
      <button type="button" className="btn" aria-label="Zoom in" onClick={() => change(1.5)}>+</button>
      {(zoom || center) && <button type="button" className="btn" onClick={() => { setZoom(null); setCenter(null); }}>Reset</button>}</div>}
  </div>;
}
