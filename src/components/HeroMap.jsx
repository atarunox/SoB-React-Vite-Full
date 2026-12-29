import React from 'react';
import { useAdventure } from '../context/AdventureContext';
import { useCombatState } from '../hooks/useCombatState';
import { usePosse } from '../context/PosseContext';
import { survivors } from '../utils/battle.mjs';
import { isDead } from '../utils/heroConditions';
import { boardPieces } from '../utils/boardPieces';
import { placeOf, tileCount, tilesApart } from '../utils/positions';
export default function HeroMap({ heroId, open }) {
  const { state } = useAdventure();
  const { battle } = useCombatState();
  const { posse } = usePosse();
  if (!state.active || !tileCount(state)) return null;
  const party = posse.filter((h) => (h.rosterStatus ?? 'active') === 'active');
  const heroes = party.filter((h) => !isDead(h));
  const pieces = boardPieces(state, heroes, battle.field.groups.filter((g) => survivors(g).length));
  const here = placeOf(state, heroId), light = pieces.find((p) => p.light);
  const far = light && tilesApart(state, here, light.on);
  return <section className="hero-map" aria-label="Map">
    <button type="button" className="btn" onClick={open}>
      Tile {here.join(' and ')} · {here.map(n=>state.mission.tiles[n-1]?.name).filter(Boolean).join(' / ') || 'Map'} →
    </button>
    <p className={!light || far>1 ? 'font-bold text-red-900' : ''}>{!light ? 'Nobody has the Lantern.' : light.key === heroId ? 'You hold the Lantern.' : `${light.name} has the Lantern, ${['on your tile', 'one tile away', 'too far away to light your tile'][far]}.`}</p>
  </section>;
}
