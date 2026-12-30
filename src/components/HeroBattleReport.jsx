import './HeroBattleReport.css';
import React from 'react';
import {fightReport} from '../utils/fightReport';

export default function HeroBattleReport({hero,field,actor,won,state,burning}) {
  const id=hero.id || hero.localId;
  const report=field.strikeReports?.[id];
  const damage=report && [
    report.wounds && (report.wounds===1 ? '1 Wound' : report.wounds+' Wounds'),
    report.sanity && report.sanity+' Sanity damage'
  ].filter(Boolean).join(', ');
  const last=field.lastVictory;
  if (!field.groups.length) {
    if (!state.active || !last || last.mission!==state.mission?.id || !last.summaries[id]) return null;
    return <details className="hero-battle-report">
      <summary>Fight {last.number} · Victory</summary>{last.summaries[id]}
    </details>;
  }
  return <section aria-label="Battle update" className="hero-battle-report" aria-live="polite">
    <strong>{won ? 'Victory · Fight '+((state.mission?.fights ?? 0)+1) :
      'Round '+field.turn.round+' · '+(!actor?'Round complete':actor.id===id?'Your turn'+(burning?' · '+burning+' first':''):actor.name+' to act')}</strong>
    {won && <p>{fightReport(field,hero)}</p>}
    {report && <details>
      <summary>Last attack · {report.enemy} · {damage || 'No damage'}</summary>
      <b>Round {report.round}</b>
      {report.lines.map((line,i)=><p key={i}>{line}</p>)}
    </details>}
  </section>;
}
