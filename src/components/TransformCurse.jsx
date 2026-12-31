import React, { useState } from 'react';
import { usePosse } from '../context/PosseContext';
import { useAdventure } from '../context/AdventureContext';
import { exploreDice } from './DM/exploreDice';
import { holdTarget } from '../utils/depthTrack';
import { changeBack, curse, curseOf, CURSES, rage, transform } from '../utils/transformCurses';
import './ConditionsTab.css';

const idOf = (h) => h?.id || h?.localId;
const d6 = () => 1 + Math.floor(Math.random() * 6);

/** Hold Back the Darkness came up doubles: a Hero with Curse of the Werewolf rolls 2D6 too. */
export function InnerDarkness({ hero, manual }) {
  const { updateHero } = usePosse(), state = useAdventure()?.state;
  const [said, setSaid] = useState(''), [busy, setBusy] = useState(false);
  const target = holdTarget(state || {}), mine = curseOf(hero);
  if (mine?.transform !== 'Werewolf' || (mine.turned && !said)) return null;
  async function roll() {
    const dice = manual ? exploreDice(2, hero.name + ' · Hold back the darkness within') : [d6(), d6()];
    if (!dice) return;
    const total = dice[0] + dice[1];
    if (total >= target) return setSaid(`${hero.name} rolled ${total} against ${target}+ and held it back.`);
    setBusy(true);
    const saved = transform(hero) && await updateHero(idOf(hero), transform, { atomic: true, requirePatch: true });
    setBusy(false);
    setSaid(saved ? `${hero.name} rolled ${total} against ${target}+ and is now a Werewolf Hero!` : `Rolled ${total}, but it was not saved. Check the Hero.`);
  }
  return said ? <p role="status" className="condition-warning"><strong>{said}</strong></p>
    : <button type="button" className="btn w-full" disabled={busy} onClick={roll}>{hero.name}: hold back the werewolf · 2D6, {target}+</button>;
}

/** Add a Transformation Curse, or use the one this Hero has. The card itself is in the list below. */
export default function TransformCurse({ hero }) {
  const { updateHero } = usePosse(), state = useAdventure()?.state;
  const [open, setOpen] = useState(false), [said, setSaid] = useState(''), [busy, setBusy] = useState(false);
  const mine = curseOf(hero), wolf = mine?.transform === 'Werewolf';
  async function run(change, done) {
    if (!change(hero)) return setSaid('That is not possible right now.');
    setBusy(true);
    const saved = await updateHero(idOf(hero), change, { atomic: true, requirePatch: true });
    setBusy(false); setOpen(false);
    setSaid(saved ? done : 'Not saved. Check the connection and try again.');
  }
  return <section className="condition-curse" aria-label="Transformation Curse">
    {!mine && <button type="button" className="curse-open" aria-expanded={open} onClick={() => setOpen(!open)}>
      <span>Bitten or cursed?</span><span aria-hidden="true">{open ? '−' : '+'}</span><small>Vampire, Zombie, Werewolf or Pig</small></button>}
    {!mine && open && Object.keys(CURSES).map((name) => {
      const id = crypto.randomUUID?.() ?? String(Date.now());
      return <button key={name} type="button" disabled={busy} onClick={() => run((h) => curse(h, name, id), name + ' added.')}>Add {name}</button>;
    })}
    {mine && !mine.turned && !wolf && <button type="button" disabled={busy} onClick={() => run(transform, 'Transformed.')}>Transform now</button>}
    {wolf && !mine.turned && <>
      <InnerDarkness key={state?.lastRoll?.timestamp} hero={hero} />
      <button type="button" disabled={busy || (Number(hero.currentGrit) || 0) < 2} onClick={() => run(rage, 'You are a Werewolf Hero.')}>Transform in a Fight · 2 Grit</button></>}
    {mine?.transform === 'Pig' && <button type="button" disabled={busy} onClick={() => run(changeBack, 'Back to normal.')}>Curse broken · change back</button>}
    {wolf && mine.turned && <button type="button" disabled={busy} onClick={() => run(changeBack, 'Back to normal. The curse stays.')}>Caught your breath · change back</button>}
    {mine && <small>If you would gain another Transformation Curse, take 3 Corruption Hits instead.</small>}
    {said && <p role="status">{said}</p>}
  </section>;
}
