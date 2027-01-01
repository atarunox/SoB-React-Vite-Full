import CardActions from './CardActions';
import React, { useState } from 'react';
import { travelHazardChart } from '../../data/charts/travelHazardChart';
import { wastelandTravelHazardChart } from '../../data/charts/wastelandTravelHazardChart';
import { fortressTravelHazardChart } from '../../data/charts/fortressTravelHazardChart';
import { expandedTravelHazardChart } from '../../data/charts/expandedTravelHazardChart';
import { useAdventure } from '../../context/AdventureContext';
import { townKind } from '../../utils/townTypes';
import { useWorld } from '../../context/WorldContext';
import { townTraitsChart } from '../../data/charts/townTraitsChart';
import '../TownTab/Town.css';
import './TownPhase.css';
import TownStayManager from './TownStayManager';
import TownTypePanel from './TownTypePanel';
import PackPages from '../PackPages';
import ExpeditionCamp from '../TownTab/ExpeditionCamp';
import CampPanel from './CampPanel';

export default function TownPhaseTab({ posse = [], updateHero }) {
  const travel = React.useRef(null);
  const [hazardRolled, setHazardRolled] = useState(null);
  const [traitRolled, setTraitRolled] = useState(null);

  const { world } = useWorld() || {};
  const [picked, setPicked] = useState(null);
  const { state } = useAdventure();
  const town = townKind(state, world);
  const kind = picked ?? { wastes: 'wastes', feudal: 'expanded', frontier: 'frontier', camp: 'wastes' }[town];
  const rollHazard = () => {
    const chart = { wastes: wastelandTravelHazardChart, fortress: fortressTravelHazardChart, expanded: expandedTravelHazardChart, frontier: travelHazardChart }[kind];
    const die = () => 1 + Math.floor(Math.random() * 6);
    // The Fortress chart is rolled with 3D6, the others with a D36.
    const card = kind === 'fortress' ? chart[die() + die() + die() - 3] : chart[Math.floor(Math.random() * chart.length)];
    setHazardRolled({ ...card, drawn: Date.now() });
  };
  const rollTrait = () => {
    const idx = Math.floor(Math.random() * townTraitsChart.length);
    setTraitRolled(townTraitsChart[idx]);
  };

  if (town === "viking" || town === "conquistador") return <ExpeditionCamp kind={town} dm />;
  return (
    <div className="dm-town">
      {town === 'camp' ? <><CampPanel /><PackPages group="Trederran Camp"/></> : <TownStayManager posse={posse} updateHero={updateHero} travel={travel}>
        <TownTypePanel />
      </TownStayManager>}

      <section className="town-box town-travel" ref={travel} tabIndex={-1}>
      <h3>Travel &amp; town traits</h3>
      <div className="flex gap-2 flex-wrap" role="group" aria-label="Travel Hazard chart">
        {[['frontier', 'Frontier chart'], ['wastes', 'Wasteland chart'], ['expanded', 'Feudal Village chart'], ['fortress', 'Fortress core chart (3D6)']].map(([v, label]) => <button key={label} aria-pressed={kind === v}
          className={'btn min-h-[44px]' + (kind === v ? ' btn-primary' : '')} onClick={() => setPicked(v)}>{kind === v ? '✓ ' : ''}{label}</button>)}
      </div>
      <div className="town-pair">
        <button className="btn btn-primary" onClick={rollHazard}>Roll Travel Hazard</button>
        <button className="btn btn-secondary" onClick={rollTrait}>Roll Town Trait</button>
      </div>
      {hazardRolled && (
        <div className="mt-2 p-2 bg-yellow-50 border rounded">
          <strong>Travel Hazard:</strong> {hazardRolled.roll} · {hazardRolled.name}
          {hazardRolled.flavor && <p className="italic">{hazardRolled.flavor}</p>}
          <p className="whitespace-pre-line">{hazardRolled.effect}</p>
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
