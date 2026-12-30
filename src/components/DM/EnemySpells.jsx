import React from 'react';
import { useCombatState } from '../../hooks/useCombatState';
import { useAdventure } from '../../context/AdventureContext';
import { journeyChange } from '../../utils/mission.mjs';
import CardActions from './CardActions';
import { drawSpell, spellDecksFor } from '../../data/enemies/spellDecks';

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
  const show = (d,c) => c && save({deck:d.id,card:c.id,id:globalThis.crypto?.randomUUID?.() || String(Date.now())});
  const rules = card && ((deck.mastery && card.masteryRules) || card.rules);
  return <section className="space-y-2 bg-amber-50 p-3 text-sm text-stone-900" aria-label={group.name + ' cards'}>
    {!card && decks.map((d) => <div key={d.id} className="flex flex-wrap gap-2">
      <button type="button" className={btn} onClick={() => show(d, drawSpell(d))}>{d.draw}</button>
      <select className="select select-bordered min-h-[44px] min-w-0 flex-1" aria-label={`Pick the ${d.name} card drawn at the table`} value="" onChange={(e) => show(d, d.cards.find((c) => c.id === e.target.value))}>
        <option value="">Or pick the card</option>{d.cards.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
    </div>)}
    {card && <article className="rounded border border-amber-700 p-2 space-y-2">
      <p><b>{card.name}</b> · {deck.name}{deck.mastery && ' · ' + (deck.word || 'Mastery')}</p>
      {card.text && <p className="whitespace-pre-line">{card.text}</p>}
      {(deck.mastery || deck.word) && card.mastery && <p><b>{deck.word || 'Mastery'}.</b> {card.mastery}</p>}
      {rules && <CardActions key={drawn.id} world={world} manual={manual} card={{ name: card.name, effect: '', rules }}
        applied={drawn.applied} saveCard={result => save({...drawn,applied:result.record},result)} />}
      <button type="button" className={btn} onClick={() => save(null)}>Done</button>
    </article>}
  </section>;
}
