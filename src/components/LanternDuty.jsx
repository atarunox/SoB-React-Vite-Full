import React, { useState } from 'react';
import HeroSheet from './HeroSheet';
import { useAdventure } from '../context/AdventureContext';
import { useCombatState } from '../hooks/useCombatState';
import { holdDue } from '../utils/holdDue';
import { holdTarget } from '../utils/depthTrack';
import { recordOnly } from '../utils/encounterVote';
import { RollResult, useHoldBack } from './DM/HoldBackDarkness';

/** On the phone of the Hero with the Lantern: the roll at the start of each turn. */
export default function LanternDuty({ posse, manual }) {
  const { state } = useAdventure(), { battle: { field } } = useCombatState();
  const { roll, reroll, lanternAbility, usesPerilDie, missionFailed, canReroll } = useHoldBack(posse, manual);
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false);
  const due = holdDue(state, field), own = recordOnly(state);
  if (missionFailed || (own && !due)) return null;
  if (own) return <p className="lantern-duty due" role="status"><strong>New turn.</strong> You have the Lantern: roll to Hold Back the Darkness, {holdTarget(state)}+.</p>;
  const go = async (act) => { setBusy(true); try { await act(); } finally { setBusy(false); } };
  const again = () => due || window.confirm('This turn is already rolled. Roll for another turn?');
  return <>
    <button type="button" className={'lantern-duty' + (due ? ' due' : '')} onClick={() => setOpen(true)}>
      <strong>{due ? 'New turn · Hold Back the Darkness' : 'Hold Back the Darkness'}</strong><span>{due ? 'Roll now' : 'Rolled'} →</span></button>
    {open && <HeroSheet title="Hold Back the Darkness" close={() => setOpen(false)} busy={busy}>
      <p>You have the Lantern. {usesPerilDie ? '2 Peril dice' : '2D6'}, {holdTarget(state)}+ to hold.</p>
      {(!due || state.lastRoll) && <RollResult lastRoll={state.lastRoll} keep />}
      {!due && state.lastRoll && (state.lastRoll.double || state.lastRoll.landedOnGD || state.lastRoll.landedOnBS) && <p>The DM handles {state.lastRoll.double ? 'the Depth Event' : 'the card'}.</p>}
      <button type="button" className={due ? 'btn btn-primary w-full' : 'btn w-full'} disabled={busy} onClick={() => again() && go(roll)}>{manual ? 'Enter the roll' : 'Roll'}</button>
      {canReroll && !due && <button type="button" className="btn w-full" disabled={busy} onClick={() => go(reroll)}>{lanternAbility.label} · Reroll for {lanternAbility.gritCost || 1} Grit</button>}
    </HeroSheet>}
  </>;
}
