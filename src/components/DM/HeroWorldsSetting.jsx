import React from 'react';
import { useAdventure } from '../../context/AdventureContext';
import { usePosse } from '../../context/PosseContext';
import { HERO_WORLDS, crossWorldOn, heroWorldOf, outsideHeroes } from '../../utils/heroWorlds';

/** Allow Western and Forbidden Fortress Heroes in one Posse, or keep to one world. */
export default function HeroWorldsSetting() {
  const { state, updateAdventure } = useAdventure();
  const { posse } = usePosse();
  const on = crossWorldOn(state);
  const outside = outsideHeroes(posse, state);
  return <div className="space-y-1" role="group" aria-label="Cross-world heroes">
    <label className="flex min-h-[44px] items-center gap-2 cursor-pointer">
      <input type="checkbox" className="checkbox checkbox-sm" checked={on}
        onChange={(e) => updateAdventure({ crossWorldHeroes: e.target.checked, heroWorld: heroWorldOf(state) })}/>
      <span className="font-semibold">Allow cross-world heroes</span>
    </label>
    <p className="text-sm">{on ? 'Western and Forbidden Fortress heroes can play together.' : 'New heroes must come from the world you pick.'} Shared with every phone.</p>
    {!on && <div role="radiogroup" aria-label="Hero world">
      {HERO_WORLDS.map((world) => <label key={world} className="flex min-h-[44px] items-center gap-2 cursor-pointer">
        <input type="radio" className="radio radio-sm" name="heroWorld" checked={heroWorldOf(state) === world}
          onChange={() => updateAdventure({ heroWorld: world })}/>
        <span className="text-sm">{world}</span>
      </label>)}
      <p className="text-sm">Adventures heroes, such as Vikings, are always allowed.</p>
    </div>}
    {outside.length > 0 && <p className="text-sm" role="status">From the other world: {outside.map((h) => h.name).join(', ')}. They stay in the Posse.</p>}
  </div>;
}
