import CardActions from './CardActions';
import { useAdventure } from '../../context/AdventureContext';
import { dailyRules } from '../../utils/dailyEvents';
import { townKind, townRules } from '../../utils/townTypes';
import { useWorld } from '../../context/WorldContext';
import { FEUDAL_VILLAGE_IDS, shopDataById } from '../../data/shopDataByID';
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
  const [locations, setLocations] = useState({});
  const [doneForDay, setDoneForDay] = useState({});
  // Shared, so every phone in Town uses today's dice and prices.
  const { state, updateAdventure } = useAdventure();
  const { world } = useWorld() || {}, feudal = townKind(state, world) === 'feudal';
  const cards = feudal ? villageDailyEvents : townDailyEvents;
  const [deck, setDeck] = useState(() => shuffle([...cards]));
  // The other kind of Town has its own deck.
  React.useEffect(() => { setDeck(shuffle([...cards])); setDiscard([]); }, [feudal]);
  const places = feudal ? [...FEUDAL_VILLAGE_IDS, 'villageCamp'].map((id) => ({ id, name: shopDataById[id].name })) : TOWN_LOCATIONS.map((name) => ({ id: shopIdOf(name), name }));
  const currentEvent = cards.find(e => e.name === state.townDaily?.name) || null;
  const town = townRules(state);
  const setCurrentEvent = card => updateAdventure({ townDaily: card ? { name: card.name } : null });
  const [discard, setDiscard] = useState([]);

  // Update selected location for a hero, auto-mark done
  const handleLocationChange = (heroId, location) => {
    setLocations(prev => ({ ...prev, [heroId]: location }));

    // Auto-mark as done
    setDoneForDay(prev => ({ ...prev, [heroId]: true }));
  };

  const toggleDone = heroId => {
    setDoneForDay(prev => ({ ...prev, [heroId]: !prev[heroId] }));
  };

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

  const allDone = posse.length > 0 && posse.every(h => doneForDay[visitId(h)]);
  return (
    <div className="town-visits space-y-2">
      <div className="town-row">
        <h2>Hero visits</h2>
        <strong role="status">{posse.filter(h=>doneForDay[visitId(h)]).length} / {posse.length} done</strong>
      </div>
      {!posse.length && <p>No heroes in the posse.</p>}
      {!!posse.length && <p className="town-hint">Choosing a location marks the visit done on this device.</p>}
      {posse.map(hero => (
        <div key={visitId(hero)} className="town-visit border">
          <span className="font-semibold">{hero.name}</span>
          <select aria-label={'Location for '+hero.name}
            value={locations[visitId(hero)] || ''}
            onChange={e => handleLocationChange(visitId(hero), e.target.value)}
            className="border p-1 rounded ml-2"
            disabled={doneForDay[visitId(hero)]}
          >
            <option value="">Choose location</option>
            {places.map(({ id, name }) => (
              <option value={name} key={id} disabled={!!town.closed(id)}>{name}{town.closed(id) ? ' (closed)' : ''}</option>
            ))}
          </select>
          <button
            className={`btn btn-sm ml-2 ${doneForDay[visitId(hero)] ? 'btn-success' : 'btn-outline'}`}
            aria-label={(doneForDay[visitId(hero)] ? 'Reopen visit for ' : 'Mark done for ')+hero.name}
            onClick={() => toggleDone(visitId(hero))}
          >
            {doneForDay[visitId(hero)] ? '✓ Reopen' : 'Mark done'}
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
