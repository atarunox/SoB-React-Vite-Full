import React from 'react';
import { MAX_SKILL } from '../utils/skillCap';

export default function SkillSwap({over, swaps, change}) {
  return over.map(({stat,extra,options})=><div className="upgrade-review" key={stat}>
    <strong>{stat} is already at {MAX_SKILL}, the most it can be.</strong>
    {options.length ? <>
      <p>Choose another Skill to gain +{extra}.</p>
      <div className="upgrade-actions" role="group" aria-label={'Instead of '+stat}>
        {options.map(o=><button key={o} aria-pressed={swaps[stat]===o} onClick={()=>change({...swaps,[stat]:o})}>+{extra} {o}</button>)}
      </div>
    </> : <p>No other Skill has room, so nothing more is gained.</p>}
  </div>);
}
