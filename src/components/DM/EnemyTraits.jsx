import { exploreDice } from './exploreDice';
import React, { useState } from 'react';
import { useAdventure } from '../../context/AdventureContext';
import { addTrait, removeTrait, rollTrait, traitChoices } from '../../utils/enemyTraitCards';
import { traitReward } from '../../data/enemies/traitStats';
import { traitDeckFor } from '../../data/enemies/enemyTraits';
import { challengeOf } from '../../utils/challenge';

const btn = 'btn btn-sm btn-outline min-h-[44px]';

/** The printed Trait and Pack cards for an Enemy group: roll one, or pick the one drawn at the table. */
export default function EnemyTraits({ group, setCombatGroups, manual }) {
  const mission = useAdventure()?.state?.mission;
  const [rolled, setRolled] = useState('');
  const [busy, setBusy] = useState(false);
  const { trait, pack, always, high } = traitDeckFor(group.name);
  const on = (group.traits || []).filter((t) => t?.name);
  const choices = traitChoices(group.name, challengeOf(mission)?.traits);
  async function change(update) {
    if (busy) return;
    setBusy(true);
    try { await setCombatGroups((groups) => groups.map((g) => (g.id === group.id ? update(g) : g))); } finally { setBusy(false); }
  }
  // Roll once out here, so a retried save keeps the same card.
  function roll() {
    const die = always ? 1 : manual ? exploreDice(1, group.name + ' · Trait')?.[0] : 1 + Math.floor(Math.random() * 6);
    if (!die) return;
    const r = rollTrait(group.name, die);
    setRolled((always ? "" : `Rolled ${r.die}. `) + `${r.card ? `${r.deck}: ${r.card.name}.` : 'No Trait.'}`);
    if (r.card) change((g) => addTrait(g, r.card, always ? '' : `Rolled ${r.die}`));
  }
  return <section className="space-y-2 border-t border-leather bg-parchment px-3 py-2 text-sm text-stone-900" aria-label={group.name + ' traits'}>
    {on.map((t) => <div key={t.name} className="flex items-start gap-2">
      <div className="min-w-0 flex-1"><b>{t.name}</b>{t.note && ' · ' + t.note}
        {t.reward && <p>{t.reward}</p>}
        {t.done.length > 0 && <p>Already in the numbers: {t.done.join(', ')}.</p>}
        {t.todo.length > 0 && <p>Add by hand: {t.todo.join(', ')}.</p>}
        <details><summary className="min-h-[44px] cursor-pointer py-2">Read card</summary><p className="whitespace-pre-line">{t.text}</p></details></div>
      <button type="button" className={btn} disabled={busy} aria-label={'Remove ' + t.name} onClick={() => change((g) => removeTrait(g, t.name))}>Remove</button>
    </div>)}
    {(trait || pack) && !on.length && <p>Traits make Enemies harder. The rules say to skip them for a Level 1 Posse.</p>}
    {rolled && <p role="status">{rolled}</p>}
    <div className="flex flex-wrap gap-2">
      {(trait || pack) && !on.some((t) => [...(trait?.cards || []), ...(pack?.cards || [])].some((c) => c.name === t.name)) && <button type="button" className={btn} disabled={busy} onClick={roll}>
        {always ? `Draw ${pack.label}` : `Roll for a Trait${trait && pack ? ' (1-3) or ' + pack.label + ' (4-6)' : trait ? (high ? ' (4+)' : ' (1-3)') : ' (4-6 ' + pack.label + ')'}`}</button>}
      <select className="select select-bordered min-h-[44px] min-w-0 max-w-full flex-1" aria-label={'Pick a Trait card for ' + group.name} value="" disabled={busy}
        onChange={(e) => { const c = choices[Number(e.target.value)]; if (c) change((g) => addTrait(g, c.card)); }}>
        <option value="">Pick a Trait card</option>
        {choices.map(({ card, deck }, i) => <option key={deck + card.name} value={i}>{deck} · {card.name}{traitReward(card) && ' · ' + traitReward(card)}</option>)}
      </select>
    </div>
  </section>;
}
