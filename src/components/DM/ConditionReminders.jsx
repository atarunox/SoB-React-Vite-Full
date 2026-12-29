import React from 'react';
import { activeConditions } from '../../utils/heroConditions';

// Chart results the app cannot resolve, because they depend on the board or a choice.
const WHEN = {
  turn: ['Fractured Hip', 'Mangled Hand', 'Cracked Knee', 'Severed Ear', 'Swollen Eye', 'Pulled Muscle', 'Twisted Ankle', 'Photophobia',
    'Breathing Difficulties', 'Broken Teeth', 'Chronic Itching', 'Obsession', 'Claustrophobia', 'Traumatic Memory', 'Monsteromania', 'Monsterophobia', 'Nyctophobia',
    'Cowardice', 'Lecherous', 'Berserker', 'Second Head', 'Slippery Skin', 'Tail with a Mouth', 'Void Plague', 'Fangs', 'Fused with Item', 'Void Speech'],
  loot: ['Hallucinations', 'Kleptomania', 'Traumatic Memory'],
  trade: ['Egomania', 'Schizophrenia', 'Plutomania', 'Fused with Dark Stone'],
  explore: ['Paranoia', 'The Shakes', 'Utter Despair', 'Slashed Face', 'Chest Portal', 'Third Eye', 'Void Infection', 'Glowing Skin', 'Child of the Void'],
};
export default function ConditionReminders({ heroes, when }) {
  const rows = (heroes || []).filter(Boolean).flatMap((h) => activeConditions(h)
    .filter((c) => (c.fromChart && WHEN[when].includes(c.name)) || (when === 'turn' && (c.adventure || c.turned) && c.effectText))
    .map((c) => ({ key: (h.id || h.localId) + c.type + c.name, hero: h.name, c })));
  if (!rows.length) return null;
  return <section className="rounded border border-amber-700 bg-amber-50 p-2 text-sm text-stone-900" aria-label="Condition reminders">
    {rows.map(({ key, hero, c }) => <p key={key} className="break-words"><strong>{hero} · {c.name}</strong> · {c.effectText}</p>)}
  </section>;
}
