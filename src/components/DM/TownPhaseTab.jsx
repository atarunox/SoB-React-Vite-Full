import CardActions from './CardActions';
import React, { useState } from 'react';
import { travelHazardChart } from '../../data/charts/travelHazardChart';
import { wastelandTravelHazardChart } from '../../data/charts/wastelandTravelHazardChart';
import { useWorld } from '../../context/WorldContext';
import { townTraitsChart } from '../../data/charts/townTraitsChart';
import '../TownTab/Town.css';
import './TownPhase.css';
import TownStayManager from './TownStayManager';
import TownTypePanel from './TownTypePanel';

export default function TownPhaseTab({ posse = [], updateHero }) {
  const travel = React.useRef(null);
  const [hazardRolled, setHazardRolled] = useState(null);
  const [traitRolled, setTraitRolled] = useState(null);

  const { world } = useWorld() || {};
  const [picked, setPicked] = useState(null);
  const wastes = picked ?? /wastes|canyons/i.test(world || '');
  const rollHazard = () => {
    const chart = wastes ? wastelandTravelHazardChart : travelHazardChart;
    const card = chart[Math.floor(Math.random() * chart.length)];
    setHazardRolled({ ...card, drawn: Date.now() });
  };
  const rollTrait = () => {
    const idx = Math.floor(Math.random() * townTraitsChart.length);
    setTraitRolled(townTraitsChart[idx]);
  };

  return (
    <div className="dm-town">
      <TownStayManager posse={posse} updateHero={updateHero} travel={travel}>
        <TownTypePanel />
      </TownStayManager>

      <section className="town-box town-travel" ref={travel} tabIndex={-1}>
      <h3>Travel &amp; town traits</h3>
      <div className="flex gap-2 flex-wrap" role="group" aria-label="Travel Hazard chart">
        {[[false, 'Frontier chart'], [true, 'Wasteland chart']].map(([v, label]) => <button key={label} aria-pressed={wastes === v}
          className={'btn min-h-[44px]' + (wastes === v ? ' btn-primary' : '')} onClick={() => setPicked(v)}>{wastes === v ? '✓ ' : ''}{label}</button>)}
      </div>
      {!wastes && <p className="text-sm">The app only has 2 sample Frontier Travel Hazards. Use your printed chart until it is added.</p>}
      <div className="town-pair">
        <button className="btn btn-primary" onClick={rollHazard}>Roll Travel Hazard</button>
        <button className="btn btn-secondary" onClick={rollTrait}>Roll Town Trait</button>
      </div>
      {hazardRolled && (
        <div className="mt-2 p-2 bg-yellow-50 border rounded">
          <strong>Travel Hazard:</strong> {hazardRolled.name} — <span className="italic">{hazardRolled.effect}</span>
          <CardActions key={hazardRolled.name + hazardRolled.drawn} card={hazardRolled} />
        </div>
      )}
      {traitRolled && (
        <div className="mt-2 p-2 bg-blue-50 border rounded">
          <strong>Town Trait:</strong> {traitRolled.name} — <span className="italic">{traitRolled.effect}</span>
          <CardActions key={traitRolled.name} card={traitRolled} />
        </div>
      )}

      </section>
    </div>
  );
}
