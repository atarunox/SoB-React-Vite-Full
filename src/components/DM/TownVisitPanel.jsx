import CardActions from './CardActions';
import { useAdventure } from '../../context/AdventureContext';
import { dailyRules } from '../../utils/dailyEvents';
import { townKind, townRules } from '../../utils/townTypes';
import { usePosse } from '../../context/PosseContext';
import { useWorld } from '../../context/WorldContext';
import { BLASTED_WASTES_TOWN_IDS, FEUDAL_VILLAGE_IDS, shopDataById } from '../../data/shopDataByID';
import { villageDailyEvents } from '../../data/townLocations/FeudalVillage/villageDaily';
import React, { useState } from 'react';
import { townDailyEvents } from '../../data/townDailyEvents';

function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

const TOWN_LOCATIONS = [
  'Blacksmith',
  'Church',
  'Saloon',
  'General Store',
  'Doc’s Office',
  'Sheriff’s Office',
  'Indian Trading Post',
  'Street Market',
  'Smuggler’s Den',
  'Mutant Quarter',
  'Frontier Outpost',
  'Gambling Hall',
  'Other'
];

// Each hero's location event result will be tracked separately
const shopIdOf = (loc) => { const [first, ...rest] = loc.replace(/’/g, '').split(' '); return first.toLowerCase() + rest.join(''); };
const visitId = hero => hero.id || hero.localId || hero.name;

export default function TownVisitPanel({ posse = [], onEndDay }) {
  // Visits are saved with each Hero, so the DM and the players see the same thing.
  const { updateHero } = usePosse();
  // Shared, so every phone in Town uses today's dice and prices.
  const { state, updateAdventure } = useAdventure();
  const { world } = useWorld() || {}, kind = townKind(state, world), feudal = kind === 'feudal';
  const cards = feudal ? villageDailyEvents : townDailyEvents;
  const [deck, setDeck] = useState(() => shuffle([...cards]));
  // The other kind of Town has its own deck.
  React.useEffect(() => { setDeck(shuffle([...cards])); setDiscard([]); }, [feudal]);
  const named = { feudal: [...FEUDAL_VILLAGE_IDS, 'villageCamp'], wastes: BLASTED_WASTES_TOWN_IDS }[kind];
  const places = named ? named.map((id) => ({ id, name: shopDataById[id]?.name || id })) : TOWN_LOCATIONS.map((name) => ({ id: shopIdOf(name), name }));
  const currentEvent = cards.find(e => e.name === state.townDaily?.name) || null;
  const town = townRules(state);
  const setCurrentEvent = card => updateAdventure({ townDaily: card ? { name: card.name } : null });
  const [discard, setDiscard] = useState([]);

  const visit = (hero, chosenLocation) => updateHero(visitId(hero), { chosenLocation, isDone: true });
  const toggleDone = (hero) => updateHero(visitId(hero), hero.isDone ? { chosenLocation: null, isDone: false } : { isDone: true });

  const drawEvent = () => {
    if (deck.length === 0) {
      alert('No more daily events in the deck. Please reshuffle.');
      return;
    }
    const card = deck[0];
    setDeck(deck.slice(1));
    setCurrentEvent(card);
    setDiscard(prev => [...prev, card]);
  };

  const reshuffle = () => {
    setDeck(shuffle([...deck, ...discard]));
    setDiscard([]);
    setCurrentEvent(null);
  };

  const allDone = posse.length > 0 && posse.every(h => h.isDone);
  return (
    <div className="town-visits space-y-2">
      <div className="town-row">
        <h2>Hero visits</h2>
        <strong role="status">{posse.filter(h=>h.isDone).length} / {posse.length} done</strong>
      </div>
      {!posse.length && <p>No heroes in the posse.</p>}
      {!!posse.length && <p className="town-hint">Players choose on their own phones. Or choose here for them.</p>}
      {posse.map(hero => (
        <div key={visitId(hero)} className="town-visit border">
          <span className="font-semibold">{hero.name}</span>
          <select aria-label={'Location for '+hero.name}
            value={hero.chosenLocation || ''}
            onChange={e => visit(hero, e.target.value)}
            className="border p-1 rounded ml-2"
            disabled={hero.isDone}
          >
            <option value="">Choose location</option>
            {places.map(({ id, name }) => (
              <option value={id} key={id} disabled={!!town.closed(id)}>{name}{town.closed(id) ? ' (closed)' : ''}</option>
            ))}
          </select>
          <button
            className={`btn btn-sm ml-2 ${hero.isDone ? 'btn-success' : 'btn-outline'}`}
            aria-label={(hero.isDone ? 'Reopen visit for ' : 'Mark done for ')+hero.name}
            onClick={() => toggleDone(hero)}
          >
            {hero.isDone ? '✓ Reopen' : 'Mark done'}
          </button>
        </div>
      ))}

      <div className="town-daily-actions">
        <button onClick={drawEvent} className="btn btn-success">{feudal ? 'Draw Village Daily Event' : 'Draw Town Daily Event'}</button>
        <button onClick={reshuffle} className="btn btn-warning">Reshuffle</button>
        {allDone && (
          <button onClick={onEndDay} className="btn btn-primary">Choose lodging</button>
        )}
      </div>

      {currentEvent && (
        <div className="town-box">
          <p><strong>{currentEvent.name}</strong></p>
          {currentEvent.flavor && <p className="italic text-stone-800 text-base leading-snug my-2">{currentEvent.flavor}</p>}
          <p>{currentEvent.effect}</p>
          {Object.keys(dailyRules(currentEvent)).length > 0 && <p className="text-sm font-semibold">Town dice and prices use this until the next card.</p>}
          <CardActions key={currentEvent.name} card={currentEvent} />
          <button className="btn mt-2 min-h-[44px]" onClick={() => setCurrentEvent(null)}>Clear daily event</button>
        </div>
      )}

      <div className="text-sm text-gray-600">
        Discard pile: {discard.length} cards &nbsp; | &nbsp; Cards remaining: {deck.length}
      </div>
    </div>
  );
}
