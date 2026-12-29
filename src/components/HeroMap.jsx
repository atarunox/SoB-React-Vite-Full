import React from 'react';
import { useAdventure } from '../context/AdventureContext';
import { useCombatState } from '../hooks/useCombatState';
import { usePosse } from '../context/PosseContext';
import { survivors } from '../utils/battle.mjs';
import { isDead } from '../utils/heroConditions';
import { boardPieces } from '../utils/boardPieces';
import { placeOf, tileCount, tilesApart } from '../utils/positions';
import { eagleEye, scavenged } from '../utils/tileCards';
import { layoutTiles } from '../utils/tileLayout';
import TileBoard from './DM/TileBoard';

/** A small map for the Hero page: where everyone is, nothing to press. */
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
    <h2>Map · you are on tile {here.join(' and ')}</h2>
    <TileBoard basic tiles={layoutTiles(state)} pieces={pieces} picked={heroId} canPick={() => false} focus={here.at(-1)}
      scavs={Object.fromEntries(state.mission.tiles.map((_, i) => [i + 1, scavenged(state, i + 1, party.length, eagleEye(party))]))} />
    <p>{!light ? 'Nobody has the Lantern.' : light.key === heroId ? 'You hold the Lantern.' : `${light.name} has the Lantern, ${['on your tile', 'one tile away', 'too far away to light your tile'][far]}.`}</p>
    <button type="button" className="btn" onClick={open}>Open the full map</button>
  </section>;
}
