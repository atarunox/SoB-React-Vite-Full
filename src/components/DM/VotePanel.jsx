import React, { useState } from 'react';
import { useAdventure } from '../../context/AdventureContext';
import { isDead } from '../../utils/heroConditions';
import { ballots, promptOf, recordOnly, tally, votePatch } from '../../utils/encounterVote';

const idOf = (h) => h.id || h.localId;

/** The Heroes' votes for the encounter being played. The DM can set anyone's. */
export default function VotePanel({ posse }) {
  const { state, editMap } = useAdventure();
  const [error, setError] = useState('');
  const prompt = promptOf(state), heroes = posse.filter((h) => !isDead(h)), ids = heroes.map(idOf), records = recordOnly(state);
  if (!prompt || heroes.length < 2 || !(prompt.choices.length || prompt.who === 'one')) return records || !prompt ? null : <p>Every phone shows the story{prompt.test && ' and the test'}, not the results.</p>;
  const options = prompt.choices.length ? prompt.choices.map((c, i) => [String(i), c.label]) : heroes.map((h) => [idOf(h), h.name]);
  const { count, cast, leader } = tally(state, prompt, ids), now = ballots(state, prompt);
  const vote = async (voter, value) => {
    setError('');
    const pick = value === '' ? null : prompt.choices.length ? Number(value) : value;
    if (!await editMap(state, (latest) => votePatch(latest, prompt, voter, pick))) setError('Vote not saved. Try again.');
  };
  const name = (k) => options.find(([id]) => id === k)?.[1];
  return <details className="explore-box" open={records || undefined}>
    <summary><span>Votes · {cast} of {heroes.length}{cast > 0 && <small className="block font-normal">{Object.entries(count).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${name(k)} ${n}`).join(' · ')}{!leader && ' · tied'}</small>}</span></summary>
    <p>{records ? 'Phones only keep records, so vote for everyone here, or skip this and tap your answer below.' : 'Every phone shows the story and the test, not the results. Set a vote here for anyone who says it at the table.'}</p>
    {heroes.map((h) => <label key={idOf(h)} className="flex min-h-[44px] items-center gap-2"><span className="flex-1">{h.name}</span>
      <select className="select select-bordered min-h-[44px] w-1/2" aria-label={`${h.name}'s vote`} value={now[idOf(h)] == null ? '' : String(now[idOf(h)])} onChange={(e) => vote(idOf(h), e.target.value)}>
        <option value="">No vote</option>{options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>)}
    {error && <p role="alert">{error}</p>}
  </details>;
}
