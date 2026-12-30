import React, { useState } from 'react';
import CardActions from './CardActions';
import { exploreDice } from './exploreDice';
import { usePosse } from '../../context/PosseContext';
import { allyNamed, changeAlly, checkDice, checkRoll, dismiss, scouts, specialtyOf, traitsOf, wear } from '../../utils/allies';
import { ALLIES, checkItOut, fatesFor } from '../../data/charts/henchmanChart';

const btn = 'btn min-h-[44px] w-full';
const die = () => 1 + Math.floor(Math.random() * 6);
const Fate = ({ code, stamp, world, manual, ashigaru }) => { const f = fatesFor(ashigaru)[code];
  return <div className="space-y-2 border-t border-amber-700/40 pt-2"><p><b>{code} · {f.name}</b></p><CardActions key={code + stamp} world={world} manual={manual} card={f} /></div>; };

/** Allies who can "Check it Out!", and what happens to them. */
export default function HenchmanChart({ world, manual, posse = [] }) {
  const { updateHero } = usePosse(), [who, setWho] = useState(''), [out, setOut] = useState(null);
  const men = scouts(posse), man = men.find((m) => m.ally.uid === who) || null;
  const [last, setLast] = useState(null);
  const [fate, setFate] = useState(null);
  const [feudal, setFeudal] = useState(world === 'Forbidden Fortress');
  const ashigaru = man ? ['ashigaru', 'conscript'].includes(man.ally.card) : feudal;
  const two = (label) => (manual ? exploreDice(2, label) : [die(), die()]);
  const save = (change) => updateHero(man.ownerId, change, { atomic: true, requirePatch: true });
  // The chosen Henchman's own bonuses count, and what happens to him is saved.
  async function check(again) {
    const count = man ? checkDice(man.ally) : 2, d = manual ? exploreDice(count, 'Henchman Exploration Chart') : Array.from({ length: count }, die);
    if (!d) return;
    const { total, bonus, dropped } = man ? checkRoll(man.ally, d) : { total: d[0] + d[1], bonus: 0, dropped: 0 }, r2 = checkItOut(total);
    setFate(null); setOut(null); setLast({ roll: total, at: Date.now(), dice: d, bonus, dropped });
    if (man && again === true) await save((h) => changeAlly(h, who, (a) => (a.once?.lucky ? null : { ...a, once: { ...a.once, lucky: true } })));
    if (!man) return;
    if (/D6 (Sanity|Wounds)/.test(r2.text || '')) setOut({ hurt: /Sanity/.test(r2.text) ? 'currentSanity' : 'currentHealth' });
    else if (total === 2) setOut({ leaves: true });
    else if (r2.fate === true) setOut({ dies: true });
  }
  async function settle() {
    const name = allyNamed(man.ally);
    if (out.leaves) return (await save((h) => dismiss(h, who))) && setOut({ said: `${name} is gone.` });
    if (out.dies) return (await save((h) => changeAlly(h, who, (a) => ({ ...a, health: 0, dead: true })))) && setOut({ said: `${name} is killed. Roll for his Gruesome Fate.` });
    const [n] = (manual ? exploreDice(1, 'Damage to ' + name) : [die()]) || [];
    if (!n) return;
    const key = out.hurt, pool = key === 'currentSanity' ? 'sanity' : 'health', left = Math.max(0, (Number(man.ally[pool]) || 0) - n);
    if (await save((h) => changeAlly(h, who, (a) => wear(a, { [key]: Math.max(0, (Number(a[pool]) || 0) - n) })))) setOut({ said: `${name} takes ${n} ${pool === 'sanity' ? 'Sanity Damage' : 'Wounds'}.${left ? '' : ' That kills him. Roll for his Gruesome Fate.'}` });
  }
  const lucky = man && last && !last.used && traitsOf(man.ally).some((t) => t.reroll) && !man.ally.once?.lucky;
  const doom = () => { const d = two('Gruesome Fate: tens, then ones'); if (d) setFate({ code: d[0] * 10 + d[1], at: Date.now() }); };
  const r = last && checkItOut(last.roll);
  return <details className="rounded border border-amber-700 bg-amber-50 text-sm text-stone-900">
    <summary className="flex min-h-[44px] cursor-pointer items-center !px-3 font-bold">Henchmen and Allies</summary>
    <div className="space-y-3 px-3 pb-3">
      <p><b>Check it Out!</b> A Henchman may try to cancel a Depth Event, or a Growing Dread or Darkness card as it is played. No Grit on these rolls.</p>
      {men.length > 0 && <label className="block font-bold">Who goes?<select className="select select-bordered min-h-[44px] w-full" value={man ? who : ''} onChange={(e) => { setWho(e.target.value); setLast(null); setOut(null); }}>
        <option value="">Someone else</option>{men.map(({ ally, owner }) => <option key={ally.uid} value={ally.uid}>{allyNamed(ally)}{specialtyOf(ally) && ' · ' + specialtyOf(ally).name} ({owner.name})</option>)}</select></label>}
      {man && specialtyOf(man.ally)?.id === 'indian_brave' && <p>The Indian Brave may also cancel and re-draw an Encounter card this way.</p>}
      <button type="button" className={btn} onClick={check}>Send a Henchman (2D6)</button>
      {r && <div role="status" className="space-y-2 rounded border-2 border-amber-700 p-2">
        <p><b>Rolled {last.roll} · {r.name}</b></p>
        {(last.bonus > 0 || last.dropped > 0) && <p>Dice {last.dice.join(', ')}{last.dropped > 0 && ', lowest dropped'}{last.bonus > 0 && `, +${last.bonus} Caution`}.</p>}
        {lucky && <button type="button" className={btn} onClick={() => check(true)}>Lucky Bugger: re-roll (once per Adventure)</button>}
        {man && out && (out.said ? <p role="status"><b>{out.said}</b></p> : <button type="button" className={btn} onClick={settle}>{out.leaves ? 'Remove him' : out.dies ? 'Mark him killed' : `Roll D6 ${out.hurt === 'currentSanity' ? 'Sanity Damage' : 'Wounds'} on him`}</button>)}
        <p><b>{r.cancels ? 'Success: the card or event is canceled.' : 'Failure: it is not canceled.'}</b> {r.text}</p>
        {r.rules && <CardActions key={last.at} world={world} manual={manual} card={r} />}
      </div>}
      {man && traitsOf(man.ally).some((t) => t.fateTwice) && <p>“I always knew it would end this way!” Roll his Gruesome Fate twice and choose.</p>}
      {!man && <label className="flex min-h-[44px] items-center gap-2"><input type="checkbox" className="checkbox" checked={feudal} onChange={(e) => { setFeudal(e.target.checked); setFate(null); }} />He is an Ashigaru (own Gruesome Fates)</label>}
      <button type="button" className={btn} onClick={doom}>Gruesome Fate (D36)</button>
      {fate && <Fate code={fate.code} stamp={fate.at} {...{ world, manual, ashigaru }} />}
      {ALLIES.map((a) => <details key={a.name}><summary className="min-h-[44px] cursor-pointer py-2 font-bold">{a.name}</summary>
        <div className="space-y-2"><p>{a.kind} · {a.cost}</p><p>{a.stats}</p>{a.rules.map(([n, t]) => <p key={n}><b>{n}.</b> {t}</p>)}</div></details>)}
    </div>
  </details>;
}
