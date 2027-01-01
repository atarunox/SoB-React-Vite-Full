import React, { useState } from 'react';
import { useAdventure } from '../context/AdventureContext';
import { usePosse } from '../context/PosseContext';
import { fewerDice } from '../utils/adventureModes';
import { rollND } from '../utils/diceHelpers';
import { testPool } from '../utils/runPlan';
import { diceFor, randomHero, randomPatch, rollPatch, weightIcons } from '../utils/encounterRolls';
import { DicePad } from './DM/CardActions';

const idOf = (h) => h.id || h.localId;

/** This Hero's dice for the encounter: rolled here, or typed in from the table. The DM sees them at once. */
export default function HeroRoll({ prompt, hero, heroes, leader }) {
  const { state, editMap } = useAdventure(), { updateHero } = usePosse();
  const [typing, setTyping] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const [own, setOwn] = useState({ count: 1, sides: 6 });
  const id = idOf(hero), rolled = diceFor(state, prompt)[id], random = randomHero(state, prompt), name = (x) => heroes.find((h) => idOf(h) === x)?.name || 'Another Hero';
  const save = async (recipe) => {
    setBusy(true); setError('');
    const ok = await editMap(state, recipe);
    setBusy(false);
    if (!ok) setError('Not saved. Check the encounter and try again.');
    return ok;
  };
  if (prompt.retry) return null;
  const test = prompt.spec;
  if (test && prompt.who === 'random' && !random) return <div className="hero-roll">
    <button type="button" className="btn btn-primary" disabled={busy} onClick={() => { const pick = idOf(heroes[Math.floor(Math.random() * heroes.length)]); save((l) => randomPatch(l, prompt, pick)); }}>Pick the Random Hero</button>
    {error && <p role="alert" className="ko-alert">{error}</p>}</div>;
  const turn = !test ? null : prompt.who === 'random' ? random : prompt.who === 'one' && heroes.length > 1 ? leader : id;
  if (test && !rolled && turn !== id) return <p className="hero-roll">{prompt.who === 'random' ? <><b>{name(random)}</b> was picked, and rolls on their own phone.</> : turn ? <><b>{name(turn)}</b> has the most votes, and rolls on their own phone.</> : 'The Hero with the most votes rolls here.'}</p>;

  const pool = test && testPool(hero, test, fewerDice(state.mission));
  const items = !test && prompt.weigh ? weightIcons(hero) : null;
  const count = pool ? pool.count : items ? items.length : own.count, sides = test || items ? 6 : own.sides;
  const keep = (dice, grit = false) => save((l) => rollPatch(l, prompt, id, { dice, sides, ...(pool && { test: true, need: pool.need, label: pool.label, wins: pool.wins(dice) }), ...(items && { items }), ...(grit && { grit: true }), at: Date.now() }, rolled));
  const digital = () => keep(rollND(count, sides));
  const again = async () => {
    const dice = rolled.dice.map((d) => (pool.wins([d]) ? d : rollND(1, 6)[0]));
    setBusy(true);
    const paid = await updateHero(id, (h) => (Number(h.currentGrit) > 0 ? { currentGrit: Number(h.currentGrit) - 1 } : null), { atomic: true, requirePatch: true });
    setBusy(false);
    if (!paid) return setError('Your Grit was not spent, so nothing was re-rolled.');
    if (!await keep(dice, true)) await updateHero(id, (h) => ({ currentGrit: (Number(h.currentGrit) || 0) + 1 }), { atomic: true });
    return undefined;
  };
  if (rolled) {
    const lost = rolled.items?.filter((_, i) => rolled.dice[i] === 1);
    return <div className="hero-roll" role="status">
      <p><b>You rolled {rolled.dice.join(', ') || 'no dice'}</b>{rolled.test && ` · ${rolled.wins ? `${rolled.wins} ${rolled.wins === 1 ? 'success' : 'successes'}` : 'Failed'}`}</p>
      {lost && <p>{lost.length ? `A 1 for: ${lost.join(', ')}.` : 'No 1s.'}</p>}
      {rolled.test && !rolled.grit && rolled.wins < rolled.dice.length && Number(hero.currentGrit) > 0 && <button type="button" className="btn" disabled={busy} onClick={again}>Use 1 Grit: re-roll the failed dice</button>}
      <p>Sent to the DM, who says what happens.</p>
      {error && <p role="alert" className="ko-alert">{error}</p>}
    </div>;
  }
  return <div className="hero-roll">
    {test ? <p>{hero.name} rolls <b>{count} {count === 1 ? 'die' : 'dice'}</b> for {pool.label}.{['some', 'dm'].includes(prompt.who) && ' Only roll if you take part.'}</p>
      : items ? <p>{items.length ? <>Roll a D6 for each Weight icon you carry: <b>{items.length}</b> ({items.join(', ')}).</> : 'You carry no Weight icons, so you do not roll.'}</p>
        : <><p>If the DM asks you to roll, do it here.</p>
          <div className="hero-roll-dice"><label>Dice<input type="number" min="1" max="20" value={own.count} onChange={(e) => setOwn({ ...own, count: Math.max(1, Math.min(20, Math.floor(Number(e.target.value)) || 1)) })} /></label>
            <label>Type<select value={own.sides} onChange={(e) => setOwn({ ...own, sides: Number(e.target.value) })}><option value="6">D6</option><option value="8">D8</option><option value="3">D3</option></select></label></div></>}
    {count > 0 && (typing ? <DicePad key={count + '-' + sides} entry={{ count, sides, label: 'Enter your table dice', min: 1 }} onDone={(dice) => { setTyping(false); keep(dice); }} onCancel={() => setTyping(false)} />
      : <div className="hero-roll-ways"><button type="button" className="btn btn-primary" disabled={busy} onClick={digital}>Roll for me</button>
        <button type="button" className="btn" disabled={busy} onClick={() => setTyping(true)}>I rolled real dice</button></div>)}
    {error && <p role="alert" className="ko-alert">{error}</p>}
  </div>;
}
