import React from 'react';
import { useAdventure } from '../../context/AdventureContext';
import { crossThemesOn } from '../../utils/themes';

/** Keep Western and Forbidden Fortress cards apart, or let World cards cross over. */
export default function ThemeSetting() {
  const { state, updateAdventure } = useAdventure();
  const on = crossThemesOn(state);
  return <div className="space-y-1" role="group" aria-label="Theme crossover">
    <label className="flex min-h-[44px] items-center gap-2 cursor-pointer">
      <input type="checkbox" className="checkbox checkbox-sm" checked={on} onChange={(e) => updateAdventure({ crossThemes: e.target.checked })}/>
      <span className="font-semibold">Allow theme crossover</span>
    </label>
    <p className="text-sm">{on ? 'World cards can lead to any World. In a Western World you draw from the Western decks, and in a Fortress World from the Fortress decks.'
      : 'Fortress Missions only use Forbidden Fortress Worlds and decks. Western Missions only use Western ones.'} Shared with every phone.</p>
  </div>;
}
