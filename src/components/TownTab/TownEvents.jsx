import React from 'react';
import { townDailyEvents } from '../../data/townDailyEvents';
import { villageDailyEvents } from '../../data/townLocations/FeudalVillage/villageDaily';

// Only the names of drawn events are shared. Never list the remaining deck.
export default function TownEvents({ adventure, type, showDaily = true }) {
  const daily = showDaily && [...townDailyEvents, ...villageDailyEvents].find(e=>e.name===adventure?.townDaily?.name);
  const today = adventure?.townToday || [];
  const lasting = adventure?.townLasting || [];
  if (!daily && !today.length && !lasting.length) return null;
  function eventText(name) {
    const event = type?.daily?.find(e=>e.name===name);
    return event?.rules?.map(rule=>typeof rule==='string' ? rule : rule.plain || rule.text).join(' ');
  }
  return <section className="town-box town-events" aria-label="Town events in play">
    {daily && <div><h3>Today · {daily.name}</h3><p>{daily.effect}</p></div>}
    {[[today,'Today'],[lasting,'This stay']].map(([names,scope])=>names.map(name=>
      <details key={scope+name}>
        <summary>{scope} · {name}</summary>
        <p>{eventText(name) || 'See the printed Town chart.'}</p>
      </details>))}
  </section>;
}
