import React from 'react';
import { attackProfile } from '../../utils/battle.mjs';
import './EnemyCombatStats.css';

function Stat({label, value}) {
  return <div><dt>{label}</dt><dd>{value ?? '—'}</dd></div>;
}

export default function EnemyCombatStats({stats}) {
  const ranged = attackProfile(stats, 'ranged');
  const hasRanged = !!(ranged.toHit || ranged.shots || stats.ranged);
  const dual = stats.melee && hasRanged;
  function row(isRanged) {
    const attack = isRanged ? ranged : attackProfile(stats, 'melee');
    const shots = attack.shots ?? stats.shots;
    const pool = attack.shots ?? attack.combat ?? (isRanged ? stats.shots : stats.combat);
    return <dl className="enemy-combat-stats">
      <Stat label={dual ? (isRanged ? 'Ranged hit' : 'Melee hit') : 'To hit'} value={attack.toHit}/>
      <Stat label={isRanged && shots!=null ? 'Shots' : 'Combat'} value={pool}/>
      <Stat label="Damage" value={attack.damage ?? stats.damage}/>
      <Stat label="Defense" value={stats.defense}/>
    </dl>;
  }
  return <>
    {(stats.melee || !hasRanged) && row(false)}
    {hasRanged && row(true)}
  </>;
}
