import React, { useEffect, useMemo, useState } from 'react';
import { LIBRARY_ENTRIES } from '../data/LibraryFormattedData.jsx';

function ReferenceLibrary() {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState({});
  // The card decks are a separate download, so the Hero screen stays light.
  const [decks, setDecks] = useState([]);
  useEffect(() => {
    let on = true;
    Promise.all([import('../data/referenceDecks.js'), import('../data/printedHeroReference.js')])
      .then(([base, printed]) => on && setDecks([...base.REFERENCE_DECKS, ...printed.printedReference]), () => {});
    return () => { on = false; };
  }, []);

  const q = query.trim().toLowerCase();
  const groups = useMemo(() => [...LIBRARY_ENTRIES, ...decks].map(({ category, entries }) => ({
    category,
    entries: category.toLowerCase().includes(q) ? entries
      : entries.filter((e) => [e.item, e.description, e.source].some((t) => String(t || '').toLowerCase().includes(q))),
  })).filter((g) => g.entries.length), [q, decks]);

  return (
    <div className="space-y-2 p-2">
      <input
        type="text"
        aria-label="Search the Reference Library"
        placeholder="Search a card, enemy or effect"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="min-h-[44px] w-full rounded border border-[#8b6d3c] bg-[#fffaf0] px-3 text-base text-stone-900"
      />
      {!groups.length && <p className="text-sm">Nothing found.</p>}
      {groups.map(({ category, entries }) => (
        <div key={category} className="rounded border border-[#c1a76e] text-stone-900">
          <button
            type="button"
            aria-expanded={!!expanded[category]}
            onClick={() => setExpanded((prev) => ({ ...prev, [category]: !prev[category] }))}
            className="flex min-h-[44px] w-full items-center justify-between gap-2 bg-[#f2e4ba] px-3 text-left text-base font-bold text-[#4a3b28]"
          >
            <span>{expanded[category] ? '▼' : '▶'} {category}</span>
            <span className="text-sm font-normal">{entries.length}</span>
          </button>
          {expanded[category] && entries.map((e, i) => (
            <div key={i} className="border-t border-[#e6dab0] bg-[#fdfbf3] px-3 py-2">
              <div className="font-bold">{e.item}</div>
              <div className="whitespace-pre-line break-words text-sm">{e.description}</div>
              {e.source && e.source !== '—' && <div className="mt-1 text-sm italic text-stone-600">{e.source}</div>}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default ReferenceLibrary;
