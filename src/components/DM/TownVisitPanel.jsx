import CardActions from './CardActions';
import { useAdventure } from '../../context/AdventureContext';
import { dailyRules } from '../../utils/dailyEvents';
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
export default function TownVisitPanel({ posse = [] }) {
  const [locations, setLocations] = useState({});
  const [doneForDay, setDoneForDay] = useState({});
  const [deck, setDeck] = useState(shuffle([...townDailyEvents]));
  // Shared, so every phone in Town uses today's dice and prices.
  const { state, updateAdventure } = useAdventure();
  const currentEvent = townDailyEvents.find(e => e.name === state.townDaily?.name) || null;
  const setCurrentEvent = card => updateAdventure({ townDaily: card ? { name: card.name } : null });
  const [discard, setDiscard] = useState([]);

  // Update selected location for a hero, auto-mark done
  const handleLocationChange = (heroName, location) => {
    setLocations(prev => ({ ...prev, [heroName]: location }));

    // Auto-mark as done
    setDoneForDay(prev => ({ ...prev, [heroName]: true }));
  };

  const toggleDone = heroName => {
    setDoneForDay(prev => ({ ...prev, [heroName]: !prev[heroName] }));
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

  const allDone = posse.length > 0 && posse.every(h => doneForDay[h.name]);

  const startNextDay = () => {
    setLocations({});
    setDoneForDay({});
    setCurrentEvent(null);
    setDiscard([]);
    setDeck(shuffle([...townDailyEvents]));
  };

  return (
    <div className="p-4 bg-white rounded shadow-md space-y-4">
      <h2 className="text-xl font-bold">Town Visit: Assign Locations</h2>
      {posse.map(hero => (
        <div key={hero.name} className="p-2 border rounded bg-gray-50 flex items-center gap-2 flex-wrap">
          <span className="font-semibold">{hero.name}</span>
          <select
            value={locations[hero.name] || ''}
            onChange={e => handleLocationChange(hero.name, e.target.value)}
            className="border p-1 rounded ml-2"
            disabled={doneForDay[hero.name]}
          >
            <option value="">-- Choose Location --</option>
            {TOWN_LOCATIONS.map(loc => (
              <option value={loc} key={loc}>{loc}</option>
            ))}
          </select>
          <button
            className={`btn btn-sm ml-2 ${doneForDay[hero.name] ? 'btn-success' : 'btn-outline'}`}
            onClick={() => toggleDone(hero.name)}
          >
            {doneForDay[hero.name] ? 'Done for Day' : 'Mark Done'}
          </button>
        </div>
      ))}

      <div className="mt-4 flex gap-2">
        <button onClick={drawEvent} className="btn btn-success">Draw Town Daily Event</button>
        <button onClick={reshuffle} className="btn btn-warning">Reshuffle</button>
        {allDone && (
          <button onClick={startNextDay} className="btn btn-primary ml-2">Start Next Day</button>
        )}
      </div>

      {currentEvent && (
        <div className="mt-4 p-2 border rounded bg-gray-100">
          <p><strong>{currentEvent.name}</strong></p>
          <p>{currentEvent.effect}</p>
          {Object.keys(dailyRules(currentEvent)).length > 0 && <p className="text-sm font-semibold">Town dice and prices use this until the next card.</p>}
          <CardActions key={currentEvent.name} card={currentEvent} />
          <button className="btn mt-2 min-h-[44px]" onClick={() => setCurrentEvent(null)}>Day over</button>
        </div>
      )}

      <div className="text-sm text-gray-600">
        Discard pile: {discard.length} cards &nbsp; | &nbsp; Cards remaining: {deck.length}
      </div>
    </div>
  );
}
