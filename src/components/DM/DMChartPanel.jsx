// src/components/DM/DMChartPanel.jsx
// src/components/DM/DMChartPanel.jsx
import React, { useState } from 'react';
import { usePosse } from '../../context/PosseContext';
import { chartResult, inflictPatch, owedRolls, rollChart } from '../../utils/heroConditions';

const isValidD66 = (n) => {
  if (!Number.isFinite(n)) return false;
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return n >= 11 && n <= 66 && tens >= 1 && tens <= 6 && ones >= 1 && ones <= 6;
};

const toInt = (v) => {
  const n = Number.parseInt(String(v), 10);
  return Number.isFinite(n) ? n : null;
};

// The DM picks a hero. On a hero's own Conditions page, `hero` is already set.
export default function DMChartPanel({ hero: fixedHero }) {
  const { posse, updateHero, getLatestHero } = usePosse();
  const fixedId = fixedHero && (fixedHero.id || fixedHero.localId);

  const [pickedHeroId, setSelectedHeroId] = useState('');
  const selectedHeroId = fixedId || pickedHeroId;
  const [type, setType] = useState(() => owedRolls(fixedHero)[0]?.type || 'Injury');
  const [rolls, setRolls] = useState(['', '']);
  const [showSecond, setShowSecond] = useState(false);
  const [resolved, setResolved] = useState(null);

  const selectedHero = Array.isArray(posse)
    ? posse.find(h => (h.id || h.localId) === selectedHeroId)
    : null;

  const getResult = (roll) => {
    const n = toInt(roll);
    return isValidD66(n) ? chartResult(selectedHero || {}, type, n) : null;
  };
  // Keep showing what was inflicted, not what the same roll would give next.
  const results = resolved?.results ?? [getResult(rolls[0]), getResult(rolls[1])];
  const inflictedIdx = resolved?.idx;
  const owed = (fixedId ? [selectedHero] : posse || []).filter(Boolean)
    .flatMap(h => owedRolls(h).map(o => ({ ...o, id: h.id || h.localId, name: h.name })));

  const handleRollChange = (idx, value) => {
    const sanitized = String(value).replace(/^0+/, '');
    const other = idx === 0 ? 1 : 0;
    if (sanitized && sanitized === rolls[other]) return;
    const next = [...rolls];
    next[idx] = sanitized;
    setRolls(next);
    setResolved(null);
  };

  const reset = () => {
    setRolls(['', '']);
    setShowSecond(false);
    setResolved(null);
  };

  // Auto-roll a D66 into a slot, avoiding a tie with the other slot
  const autoRoll = (idx) => {
    if (resolved) return;
    const other = idx === 0 ? 1 : 0;
    const roll = () => rollChart(selectedHero, type);
    let v = roll();
    let guard = 0;
    while (String(v) === rolls[other] && guard++ < 12) v = roll();
    handleRollChange(idx, String(v));
  };

  const handleInflict = (idx) => {
    const result = results[idx];
    const hero = getLatestHero(selectedHeroId);
    if (!hero || !result || resolved) return;
    setResolved({ idx, results });
    updateHero({ id: selectedHeroId, ...inflictPatch(hero, type, result.entry) });
  };

  const heroes = Array.isArray(posse)
    ? posse
        .map(h => ({ id: h.id || h.localId, name: h.name || h.heroName || h.heroClass || 'Hero' }))
        .filter(h => h.id)
    : [];

  return (
    <div className={fixedId ? 'space-y-4' : 'dm-tool chart-tool'}>
      <h2 className="text-xl font-bold">{fixedId ? 'Roll on a chart' : 'Condition charts'}</h2>

      {owed.length > 0 && (
        <section className="rounded border-2 border-red-300 bg-red-50 p-3 text-stone-900" aria-label="Chart rolls owed">
          <strong>Chart rolls owed</strong>
          <div className="mt-2 flex flex-wrap gap-2">
            {owed.map((o, i) => (
              <button key={i} type="button" className="btn min-h-[44px]"
                onClick={() => { setSelectedHeroId(o.id); setType(o.type); reset(); }}>
                {fixedId ? '' : o.name + ' · '}{o.type} · from {o.source}
              </button>
            ))}
          </div>
        </section>
      )}

      <p className="text-sm">
        These Injury and Madness charts come from the Hexcrawl rules. If your base game chart uses 2D6, use the printed one.
      </p>

      <div className={fixedId ? 'grid grid-cols-1 sm:grid-cols-2 gap-2' : 'tool-box chart-controls'}>
        {!fixedId && <label htmlFor="chart-hero">Hero</label>}
        {!fixedId && <select
          id="chart-hero" aria-label="Hero"
          value={selectedHeroId}
          onChange={e => { setSelectedHeroId(e.target.value); reset(); }}
          className="select select-bordered"
        >
          <option value="">Select Hero</option>
          {heroes.map(h => (
            <option key={h.id} value={h.id}>{h.name}</option>
          ))}
        </select>}

        {!fixedId && <label htmlFor="chart-type">Chart</label>}
        <select id={fixedId ? undefined : 'chart-type'}
          aria-label="Chart"
          value={type}
          onChange={e => { setType(e.target.value); reset(); }}
          className="select select-bordered"
        >
          <option>Injury</option>
          <option>Madness</option>
          <option>Mutation</option>
        </select>

        {!fixedId && <label htmlFor="chart-roll">Enter a D66 or roll here</label>}
        <div className="flex gap-2">
          <input id={fixedId ? undefined : 'chart-roll'} aria-label="First D66"
            type="number"
            min={11}
            max={66}
            value={rolls[0]}
            onChange={e => handleRollChange(0, e.target.value)}
            className="input input-bordered flex-1 min-w-0"
            placeholder="Roll or type (11–66)"
            disabled={!!resolved}
          />
          <button
            type="button"
            onClick={() => autoRoll(0)}
            className="btn btn-accent whitespace-nowrap"
            disabled={!!resolved}
            title="Tens die, then ones die"
          >
            Roll D66
          </button>
        </div>
        {rolls[0] && !isValidD66(toInt(rolls[0])) && <p role="status">Use two digits from 1 to 6.</p>}

        {!showSecond && results[0] && (
          <button
            onClick={() => { setShowSecond(true); autoRoll(1); }}
            className="btn btn-secondary"
            disabled={!!resolved}
            title="For reroll gear/abilities: roll a second result and keep either one"
          >
            Hear 2, Choose 1
          </button>
        )}

        {showSecond && (
          <div className="flex gap-2">
            <input aria-label="Second D66"
              type="number"
              min={11}
              max={66}
              value={rolls[1]}
              onChange={e => handleRollChange(1, e.target.value)}
              className="input input-bordered flex-1 min-w-0"
              placeholder="Second roll (11–66)"
              disabled={!!resolved}
            />
            <button
              type="button"
              onClick={() => autoRoll(1)}
              className="btn btn-accent whitespace-nowrap"
              disabled={!!resolved}
              title="Tens die, then ones die"
            >
              Roll D66
            </button>
          </div>
        )}
      </div>
      {resolved && <button type="button" className="btn min-h-[44px]" onClick={reset}>Roll again</button>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {results.map((result, idx) => {
          const entry = result?.entry;
          return entry && rolls[idx] ? (
            <div
              key={idx}
              className={`p-3 border rounded bg-base-100
              ${resolved && inflictedIdx!==idx ? 'opacity-75' : ''}
                ${inflictedIdx === idx ? 'border-green-600 ring-2 ring-green-400 opacity-100' : ''}`}
            >
              <h3 className="font-bold">{entry.name}</h3>
              {entry.flavor && (
                <p className="text-xs italic text-gray-600">{entry.flavor}</p>
              )}
              <p className="text-sm text-gray-800 whitespace-pre-wrap">
                {entry.effect}
              </p>

              {result.moved && (
                <p className="mt-1 text-sm">Already has {result.moved}, so this uses the next result above it.</p>
              )}
              {result.twice && (
                <p className="mt-1 text-sm font-semibold text-red-700">Already has this Mutation. Rolling it twice means the Hero is Dead.</p>
              )}
              {entry.effects && Object.values(entry.effects).some(Boolean) && (
                <p className="mt-2 text-sm"><strong>Will apply:</strong>{' '}
                  {Object.entries(entry.effects).filter(([, v]) => v).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${v}`).join(', ')}
                </p>
              )}

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleInflict(idx)}
                  className="btn btn-primary"
                  disabled={!!resolved || !selectedHero}
                >
                  {fixedId ? 'Inflict This' : selectedHero ? 'Apply to '+selectedHero.name : 'Choose a hero first'}
                </button>
                <span className="text-xs text-gray-500">Roll: {rolls[idx]}</span>
                {resolved && inflictedIdx === idx && (
                  <span className="text-green-700 font-semibold">Inflicted!</span>
                )}
              </div>
            </div>
          ) : null;
        })}
      </div>
    </div>
  );
}
