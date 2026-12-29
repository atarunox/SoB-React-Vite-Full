import React from 'react';
import { useAdventure } from '../../context/AdventureContext';
import { recordOnly } from '../../utils/encounterVote';

/** Do the Heroes play on their phones, or only keep their Hero sheets there? */
export default function PhoneUseSetting() {
  const { state, updateAdventure } = useAdventure();
  return <div role="radiogroup" aria-label="How players use their phones">
    <div className="font-semibold">How players use their phones</div>
    <div className="text-sm text-gray-700 mb-1">Shared with every phone.</div>
    {[[false, 'Play in the app', 'Encounters pop up to read and vote on. Players move their own Hero on the map.'],
      [true, 'Record keeping only', 'Players keep their sheet, cards, Gear and conditions. The DM votes for them, moves them on the map and rolls for the Darkness.']].map(([value, label, help]) =>
      <label key={label} className="flex min-h-[44px] items-start gap-2 py-1 cursor-pointer">
        <input type="radio" className="radio radio-sm mt-0.5" name="recordOnly" checked={recordOnly(state) === value} onChange={() => updateAdventure({ recordOnly: value })} />
        <span className="text-sm"><b>{label}</b><br />{help}</span>
      </label>)}
  </div>;
}
