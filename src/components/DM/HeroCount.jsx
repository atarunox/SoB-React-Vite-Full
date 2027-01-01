import React, { useState } from 'react';
import HeroSheet from '../HeroSheet';
import { usePosse } from '../../context/PosseContext';
import { useAdventure } from '../../context/AdventureContext';
import { revivesLeft } from '../../utils/knockedOut';
const CreateHero = React.lazy(() => import('../CreateHero'));

export const MAX_HEROES = 6;
const idOf = (h) => h.id || h.localId, statusOf = (h) => h.rosterStatus || 'active';
const levelOf = (n) => (n <= 2 ? 'Low' : n <= 4 ? 'Medium' : 'High');

/** Who is playing. Threats, enemy numbers and Revive Tokens follow this count. */
export default function HeroCount() {
  const { posse, updateHero } = usePosse(), { state } = useAdventure(), [creating, setCreating] = useState(false);
  const playing = (posse || []).filter((h) => statusOf(h) === 'active'), benched = (posse || []).filter((h) => statusOf(h) === 'benched'), n = playing.length;
  const row = (h, next, label) => <li key={idOf(h)}><span><b>{h.name || 'Unnamed hero'}</b> <small>{h.heroClass || 'Hero'}</small></span>
    <button type="button" className="btn" aria-label={`${label} ${h.name || 'hero'}`} onClick={() => updateHero(idOf(h), { rosterStatus: next })}>{label}</button></li>;
  return <div className="hero-count">
    {n > MAX_HEROES && <p role="alert">{n} heroes are playing, but the game is made for {MAX_HEROES}. Bench {n - MAX_HEROES} of them below.</p>}
    <details>
      <summary><b>{n} of {MAX_HEROES} heroes</b> · add or bench</summary>
      <p>{n ? `${levelOf(n)} Threats. ` : ''}{state.active && state.mission ? `Revive Tokens left: ${revivesLeft(state, n)}. ` : ''}These follow the number of heroes, and change when one joins or leaves.</p>
      <ul>{playing.map((h) => row(h, 'benched', 'Bench'))}</ul>
      {!!benched.length && <><h3>On the bench</h3><ul>{benched.map((h) => row(h, 'active', 'Return'))}</ul></>}
      <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>Create a hero</button>
    </details>
    {creating && <HeroSheet title="Create new hero" close={() => setCreating(false)}><React.Suspense fallback={<p role="status">Loading…</p>}>
      <CreateHero onCreate={() => setCreating(false)} onCancel={() => setCreating(false)} /></React.Suspense></HeroSheet>}
  </div>;
}
