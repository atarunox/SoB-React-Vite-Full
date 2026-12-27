import React from 'react';
import { usePosse } from '../context/PosseContext';
import './ConditionsTab.css';

// A result the DM just sent. It is already on the Hero, so this only announces it.
export default function ChartNews({hero}) {
  const {updateHero} = usePosse();
  const news = Array.isArray(hero?.chartNews) ? hero.chartNews : [];
  if (!news.length) return null;
  const id = hero.id || hero.localId;
  return <section className="condition-news" aria-label="Sent by the DM">
    {news.map(n=><div key={n.id} role="alert">
      <strong>{n.type} from the DM · {n.name}</strong>
      {n.effect && <p>{n.effect}</p>}
      <button onClick={()=>updateHero(id,h=>({chartNews:(h.chartNews || []).filter(x=>x.id!==n.id)}),{atomic:true})}>Got it</button>
    </div>)}
  </section>;
}
