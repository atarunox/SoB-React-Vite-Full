import React, { useEffect, useRef, useState } from 'react';
import HeroSheet from './HeroSheet';
import { useAdventure } from '../context/AdventureContext';
import { useCombatState } from '../hooks/useCombatState';
import { encounterKey } from '../utils/encounterReceipts.mjs';
import { calculateCurrentStats } from '../utils/calculateStats';
import { isDead } from '../utils/heroConditions';
import { ballots, promptOf, recordOnly, tally, votePatch } from '../utils/encounterVote';
import HeroRoll from './HeroRoll';
import { diceFor } from '../utils/encounterRolls';
import './EncounterPrompt.css';

const idOf = (h) => h.id || h.localId;
const votes = (n) => `${n} vote${n === 1 ? '' : 's'}`;
const WHO = { each: 'Every Hero takes this test.', random: 'One random Hero takes this test.', some: 'Decide together who takes part, then tell the DM.', dm: 'The DM says who takes this test.' };

/** On the Heroes' phones: the story and the test, never the results. */
export default function EncounterPrompt({ posse, mine, hidden, buttonRef }) {
  const { state, editMap } = useAdventure();
  const { battle: { field } } = useCombatState();
  const [open, setOpen] = useState(null), asked = useRef(null);
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const applied = state.active && state.mission && field.encounterJournal?.[encounterKey(state.mission)]?.applied;
  const prompt = recordOnly(state) || applied ? null : promptOf(state);
  // A choice made by the DM asks the next question.
  const key = prompt && prompt.key + ':' + (prompt.choice ?? '');
  useEffect(() => {
    if (!key || hidden || asked.current === key) return undefined;
    // Wait for anything else on screen to be closed first. Ask once for each question.
    const timer = setInterval(() => {
      if (document.querySelector('dialog[open]')) return;
      clearInterval(timer);
      if (asked.current !== key) { asked.current = key; setError(''); setOpen(key); }
    }, 300);
    return () => clearInterval(timer);
  }, [key, hidden]);
  if (!prompt || hidden) return null;
  const heroes = posse.filter((h) => !isDead(h)), ids = heroes.map(idOf);
  const { count, cast, leader } = tally(state, prompt, ids), own = ballots(state, prompt)[mine];
  const me = heroes.find((h) => idOf(h) === mine);
  const asks = prompt.choices.length > 0 || (prompt.who === 'one' && heroes.length > 1), can = asks && ids.includes(mine);
  const vote = async (pick) => {
    setBusy(true); setError('');
    const ok = await editMap(state, (latest) => votePatch(latest, prompt, mine, own === pick ? null : pick));
    setBusy(false);
    if (!ok) setError('Your vote was not saved. Try again.');
  };
  const option = (pick, label, note) => <button key={pick} type="button" className="btn encounter-option" aria-pressed={own === pick} disabled={busy || !can} onClick={() => vote(pick)}>
    <span><b>{own === pick && '✓ '}{label}</b>{note && <small>{note}</small>}</span>{count[pick] > 0 && <em>{votes(count[pick])}</em>}</button>;
  return <>
    <button ref={buttonRef} type="button" className="ko-banner encounter-banner" onClick={() => { asked.current = key; setOpen(key); }}>
      <strong>Encounter: {prompt.name}</strong><span>{can && own == null ? 'Vote' : diceFor(state, prompt)[mine] ? 'Rolled' : prompt.choices.length || prompt.retry ? (can ? 'Voted' : 'Read') : 'Read and roll'} →</span></button>
    {open === key && <HeroSheet title={prompt.name} close={() => setOpen(null)}>
      {prompt.flavor && <p className="encounter-story">{prompt.flavor}</p>}
      {prompt.picked && <p>You chose: <b>{prompt.picked}</b></p>}
      {prompt.test && <p className="encounter-test">Test: {prompt.test}</p>}
      {prompt.choices.length > 0 ? <h3>What do you do?</h3> : prompt.who === 'one' ? <h3>{heroes.length > 1 ? 'Who does it?' : `${heroes[0]?.name || 'Your Hero'} does it.`}</h3>
        : <p>{WHO[prompt.who] || (prompt.weigh ? 'Every Hero rolls for this.' : 'The DM tells you what happens.')}</p>}
      {prompt.retry && <p>Repeat until success or knockout. The DM records the result.</p>}
      {asks && <div className="encounter-options" role="group" aria-label="Vote">
        {prompt.choices.length > 0 ? prompt.choices.map((c, i) => option(i, c.label, c.test && 'Test: ' + c.test))
          : heroes.map((h) => { const s = calculateCurrentStats(h).stats; return option(idOf(h), h.name, prompt.stats.map((x) => `${x} ${s[x] ?? '?'}`).join(' · ')); })}
      </div>}
      {asks && <p role="status">{cast} of {heroes.length} voted. Tap to vote, or say it at the table and the DM can vote for you.</p>}
      {!prompt.choices.length && me && <HeroRoll key={key} prompt={prompt} hero={me} heroes={heroes} leader={leader} />}
      {error && <p role="alert" className="ko-alert">{error}</p>}
    </HeroSheet>}
  </>;
}
