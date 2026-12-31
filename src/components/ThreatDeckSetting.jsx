import React from 'react';
import {countsFor,extraEnemies} from '../utils/threatThemes';

export default function ThreatDeckSetting({deck,onChange}) {
  const mode=deck?.mode || 'mixed';
  const add=deck?.add || [];
  const [low,medium,high]=countsFor(deck);
  return <div className="space-y-1">
    <label className="block font-semibold">Mines Threat deck
      <select className="select w-full min-h-[44px]" value={mode} aria-label="Mines Threat deck"
        onChange={e=>onChange({mode:e.target.value,add})}>
        <option value="mixed">Mixed · all Mines cards</option>
        <option value="western">Western · exclude red crosses</option>
        <option value="spanish">Spanish Fort · red crosses</option>
      </select>
    </label>
    <p className="text-sm">Printed copies · Low {low} · Medium {medium} · High {high}</p>
    {mode==='spanish' && <>
      <p className="text-sm">Only Creeping Shadows can spawn from the red-cross cards so far. Shadow Lurkers need an enemy sheet.</p>
      <details>
        <summary className="cursor-pointer py-3">Add other enemies{add.length?' · '+add.length:''}</summary>
        <p className="text-sm">A card joins the deck when every enemy on it is selected. Cards missing stats are skipped.</p>
        <select className="select w-full min-h-[44px]" aria-label="Add an enemy to Spanish Fort" value=""
          onChange={e=>{if(e.target.value)onChange({mode,add:[...add,e.target.value]})}}>
          <option value="">Choose an enemy…</option>
          {extraEnemies.filter(n=>!add.includes(n)).map(n=><option key={n}>{n}</option>)}
        </select>
        {add.map(n=><button className="btn w-full min-h-[44px]" type="button" key={n}
          onClick={()=>onChange({mode,add:add.filter(x=>x!==n)})}>Remove {n}</button>)}
      </details>
    </>}
    <p className="text-sm">Applies to standard Mines draws for this campaign. Epic, Fortress, OtherWorld and mission-specific decks stay separate.</p>
  </div>;
}
