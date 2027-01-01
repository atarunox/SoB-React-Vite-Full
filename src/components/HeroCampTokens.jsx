import React from 'react';
import { usePosse } from '../context/PosseContext';
import { CAMPS } from '../data/campSets';
import { addCampToken, TRAINING } from '../utils/camp';
import './TownTab/Town.css';
import './TownTab/Camp.css';

const TEXT = Object.fromEntries(Object.values(CAMPS).flatMap((c) => c.entries).filter((e) => e.stash).map((e) => [e.stash.name, e.stash.text]));
TEXT[TRAINING] = 'Spend these at the Trade Cart in the Viking Camp.';

/** Pelts, Dueling Tactics, Specialty Bolts and Battle Training: what a Hero carries that is not in the Side Bag. */
export default function HeroCampTokens({ hero }) {
  const { updateHero, getLatestHero } = usePosse(), id = hero.id || hero.localId, pelts = Number(hero.pelts) || 0, tokens = Object.entries(hero.campTokens || {}).filter(([, n]) => n > 0);
  if (!pelts && !tokens.length && !/^viking/i.test(hero.heroClass || '')) return null;
  const change = (fn) => { const h = getLatestHero(id) || hero; updateHero({ id, ...fn(h) }); };
  const addPelts = (n) => change((h) => ({ pelts: Math.max(0, (Number(h.pelts) || 0) + n) }));
  return <div className="hero-town camp"><section className="town-box" aria-label="Pelts and Camp Tokens">
    <h3>Pelts and Camp Tokens</h3>
    <div className="town-row"><span>Pelts <b>{pelts}</b></span><span className="camp-pair">
      <button type="button" className="btn" aria-label="1 Pelt less" disabled={!pelts} onClick={() => addPelts(-1)}>−</button><button type="button" className="btn" aria-label="1 Pelt more" onClick={() => addPelts(1)}>+</button></span></div>
    <p className="town-hint">Kill a Beast: 1 Pelt for a Small or Medium one, D3 for Large or bigger.</p>
    {tokens.map(([name, n]) => <div key={name} className="camp-entry"><div className="town-row"><h4>{name} x {n}</h4>
      {name !== TRAINING && <button type="button" className="btn" aria-label={`Use 1 ${name}`} onClick={() => change((h) => addCampToken(h, name, -1))}>Use 1</button>}</div><p>{TEXT[name]}</p></div>)}
  </section></div>;
}
