import React, { useState } from 'react';
import { useAdventure } from '../../context/AdventureContext';
import { promptOf } from '../../utils/encounterVote';
import { diceFor, randomHero, rollPatch } from '../../utils/encounterRolls';

const idOf = (h) => h.id || h.localId;

/** For the DM: what the Heroes rolled on their own phones. Apply uses the tests. */
export default function PhoneRolls({ posse }) {
  const { state, editMap } = useAdventure(), [error, setError] = useState('');
  const prompt = promptOf(state), dice = diceFor(state, prompt), rows = posse.filter((h) => dice[idOf(h)]), random = posse.find((h) => idOf(h) === randomHero(state, prompt));
  if (!prompt || (!rows.length && !random)) return null;
  const undo = async (id) => setError(await editMap(state, (l) => rollPatch(l, prompt, id, null)) ? '' : 'Not saved. Try again.');
  return <section className="explore-box" aria-label="Rolled on their phones">
    <strong>Rolled on their phones</strong>
    {random && <p>Random Hero: {random.name}</p>}
    {rows.map((h) => { const r = dice[idOf(h)], lost = r.items?.filter((_, i) => r.dice[i] === 1); return <p key={idOf(h)} className="flex items-center justify-between gap-2">
      <span><b>{h.name}</b> [{r.dice.join(', ')}]{r.sides !== 6 && ` D${r.sides}`}{r.test && ` · ${r.label} · ${r.wins ? 'Passed' : 'Failed'}`}{r.grit && ' · used 1 Grit'}{lost && ` · ${lost.length ? `a 1 for ${lost.join(', ')}` : 'no 1s'}`}</span>
      <button type="button" className="btn" aria-label={`Take back ${h.name}'s roll`} onClick={() => undo(idOf(h))}>Undo</button></p>; })}
    {prompt.spec && rows.length > 0 && <p>Apply uses these. Anyone missing is rolled then.</p>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
