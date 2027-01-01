import React from 'react';
import { useAdventure } from '../../context/AdventureContext';
import { PAIRS, crossThemesOn } from '../../utils/themes';
import { RIVAL_LEVELS, rivalLevel } from '../../utils/rivals';

/** Keep the four settings apart, or let World cards cross over. And join the two printings of Jargono and Targa. */
export default function ThemeSetting() {
  const { state, updateAdventure } = useAdventure();
  const on = crossThemesOn(state);
  return <div className="space-y-1" role="group" aria-label="Theme crossover">
    <label className="flex min-h-[44px] items-center gap-2 cursor-pointer">
      <input type="checkbox" className="checkbox checkbox-sm" checked={on} onChange={(e) => updateAdventure({ crossThemes: e.target.checked })}/>
      <span className="font-semibold">Allow theme crossover</span>
    </label>
    <p className="text-sm">{on ? 'World cards can lead to any World. There you draw from the decks of the setting that World belongs to.'
      : 'Western, Forbidden Fortress, Spanish Fort and Norse are four separate settings. A Mission only uses the Worlds and decks of its own.'} Shared with every phone.</p>
    {PAIRS.map(({ key, label, text }) => <div key={key}>
      <label className="flex min-h-[44px] items-center gap-2 cursor-pointer">
        <input type="checkbox" className="checkbox checkbox-sm" checked={state[key] === true} onChange={(e) => updateAdventure({ [key]: e.target.checked })}/>
        <span className="font-semibold">{label}</span>
      </label>
      <p className="text-sm">{state[key] ? 'On: one shuffled deck from ' : 'Off: separate decks for '}{text}.</p>
    </div>)}
    <label className="flex flex-wrap items-center gap-2">
      <span className="font-semibold">Rival Specialty cards</span>
      <select className="select select-bordered min-h-[44px]" value={rivalLevel(state)} onChange={(e) => updateAdventure({ rivalCards: e.target.value })}>
        {RIVAL_LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}: {l.text}</option>)}
      </select>
    </label>
  </div>;
}
