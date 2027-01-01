import React from 'react';
import { useCombatState } from '../../hooks/useCombatState';
import { useAdventure } from '../../context/AdventureContext';
import { journeyChange } from '../../utils/mission.mjs';
import CardActions from './CardActions';
import { castNext, drawSpell, spellDecksFor, spend } from '../../data/enemies/spellDecks';

const btn = 'btn btn-sm btn-outline min-h-[44px]';

/** Spell and Shot decks for Enemies that use them. The deck is shuffled for every draw, as printed. */
export default function EnemySpells({ group, world, manual }) {
  const decks = spellDecksFor(group);
  const {battle:{commit}} = useCombatState();
  const adventure = useAdventure();
  const drawn = group.drawnSpell;
  if (!decks.length) return null;
  const deck = decks.find(d => d.id === drawn?.deck);
  const card = deck?.cards.find(c => c.id === drawn.card);
  function save(next, {patches = [], track = {}, loot = []} = {}) {
    const journey = Object.keys(track).length && adventure.state.active && adventure.state.mission
      ? journeyChange(adventure, {}, track) : null;
    return commit(field => {
      const target = field.groups.find(g => g.id === group.id);
      if (!target || target.drawnSpell?.id !== drawn?.id) return false;
      return {...field, loot:[...field.loot,...loot], groups:field.groups.map(g =>
        g === target ? {...g,drawnSpell:next} : g)};
    },patches,false,journey);
  }
  const show = (d,c,more) => c && save({deck:d.id,card:c.id,id:globalThis.crypto?.randomUUID?.() || String(Date.now()),...more});
  // Dark Sermons: cast until the Unholy Faith of the turn runs out. `picked` is a card drawn at the table.
  const cast = (d,before,picked) => { const next = picked ? spend(picked,before ? before.left : d.points,before?.used) : castNext(d,before); if (next) show(d,{id:next.card},next); };
  const pick = (d,before) => <select className="select select-bordered min-h-[44px] min-w-0 flex-1" aria-label={`Pick the ${d.name} card drawn at the table`} value="" onChange={(e) => { const c = d.cards.find((x) => x.id === e.target.value); if (d.pool) cast(d,before,c); else show(d,c); }}>
    <option value="">Or pick the card</option>{d.cards.filter((c) => !before?.used?.includes(c.id)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>;
  const rules = card && ((deck.mastery && card.masteryRules) || card.rules);
  return <section className="space-y-2 bg-amber-50 p-3 text-sm text-stone-900" aria-label={group.name + ' cards'}>
    {!card && decks.map((d) => <div key={d.id} className="flex flex-wrap gap-2">
      <button type="button" className={btn} onClick={() => d.pool ? cast(d) : show(d, drawSpell(d))}>{d.draw}{d.pool && ` (${d.poolName} ${d.points})`}</button>
      {pick(d)}
    </div>)}
    {card && <article className="rounded border border-amber-700 p-2 space-y-2">
      <p><b>{card.name}</b> · {deck.name}{deck.mastery && ' · ' + (deck.word || 'Mastery')}</p>
      {deck.pool && <p>{drawn.tooMuch != null ? `Costs ${card.cost}, but only ${drawn.tooMuch} ${deck.poolName} is left. It is canceled, and the casting is over for this turn.` : `Costs ${card.cost}. ${deck.poolName} left: ${drawn.left}.`}</p>}
      {card.text && <p className="whitespace-pre-line">{card.text}</p>}
      {(deck.mastery || deck.word) && card.mastery && <p><b>{deck.word || 'Mastery'}.</b> {card.mastery}</p>}
      {rules && drawn.tooMuch == null && <CardActions key={drawn.id} world={world} manual={manual} card={{ name: card.name, effect: '', rules }}
        applied={drawn.applied} saveCard={result => save({...drawn,applied:result.record},result)} />}
      <div className="flex flex-wrap gap-2">
        {deck.pool && drawn.left > 0 && drawn.used.length < deck.cards.length && <><button type="button" className={btn} onClick={() => cast(deck,drawn)}>Next Sermon</button>{pick(deck,drawn)}</>}
        <button type="button" className={btn} onClick={() => save(null)}>Done</button>
      </div>
    </article>}
  </section>;
}
