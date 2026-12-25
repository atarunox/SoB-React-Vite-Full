import React, { useState } from 'react';
import { levelParts, parseReward, rewardText } from '../utils/progression';

const LEVELS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const sides = (amount) => Number(String(amount).slice(1));
const isDie = (amount) => /^D\d+$/.test(amount);
const field = 'border rounded px-2 min-h-[44px] text-sm';

function Amount({ die, value, onChange, label }) {
  return <span className="inline-flex items-center gap-2">
    <input className={field + ' w-20'} type="number" min="1" max={sides(die)} value={value ?? ''} aria-label={label}
      placeholder={die} onChange={(e) => onChange(e.target.value)} />
    <button type="button" className="btn min-h-[44px]" onClick={() => onChange(1 + Math.floor(Math.random() * sides(die)))}>Roll {die}</button>
  </span>;
}

function LevelCard({ level, entry, hero, updateHero }) {
  const done = !!hero.levelTrack?.[level];
  const saved = hero.levelBonuses?.[level];
  const [typed, setTyped] = useState('');
  const [picks, setPicks] = useState({});
  const [rolls, setRolls] = useState({});
  const [healthShare, setHealthShare] = useState({});
  const isNext = level === (Number(hero.level) || 1) + 1;
  const [levelUp, setLevelUp] = useState(isNext);

  const typedParts = entry ? [] : parseReward(typed);
  const parts = entry ? levelParts(entry) : typedParts ?? [];
  const chosen = parts.map((p, i) => (p.mix ? { stat: 'mix', amount: p.mix } : p.options[picks[i] ?? (p.options.length === 1 ? 0 : -1)]));
  const amounts = chosen.map((c, i) => (c && isDie(c.amount) ? Number(rolls[i]) : c?.amount));
  const ready = chosen.every((c, i) => c && (!isDie(c.amount) || (Number.isInteger(amounts[i]) && amounts[i] >= 1 && amounts[i] <= sides(c.amount))))
    && (entry || (typed.trim() && typedParts));
  // Ticked in an older version, which did not add the numbers.
  const missing = done && entry && saved?.v !== 2 && !saved?.manual && !Object.keys(saved || {}).length && parts.length > 0;

  function save(track, bonus, extra = {}) {
    const levelTrack = { ...hero.levelTrack }, levelBonuses = { ...hero.levelBonuses };
    if (track) { levelTrack[level] = true; levelBonuses[level] = bonus; }
    else { delete levelTrack[level]; delete levelBonuses[level]; }
    updateHero({ levelTrack, levelBonuses, ...extra });
  }
  function apply() {
    const effects = {};
    chosen.forEach((c, i) => {
      const add = (stat, n) => { effects[stat] = typeof n === 'string' ? n : (effects[stat] || 0) + n; };
      if (c.stat !== 'mix') return add(c.stat, amounts[i]);
      const toHealth = Math.min(amounts[i], Math.max(0, Number(healthShare[i] ?? amounts[i])));
      if (toHealth) add('Health', toHealth);
      if (amounts[i] - toHealth) add('Sanity', amounts[i] - toHealth);
    });
    save(true, { v: 2, effects, ...(entry ? {} : { text: typed.trim() }) }, levelUp && !done ? { leveledTo: level } : {});
  }
  function undo() {
    if (!window.confirm(`Remove level ${level} and its bonuses?`)) return;
    const extra = {};
    if (saved && saved.v !== 2) { // Older saves added straight to the stats.
      extra.stats = { ...hero.stats };
      for (const [k, v] of Object.entries(saved)) if (typeof v === 'number') {
        const stat = k.replace('Rolled ', '');
        if (typeof extra.stats[stat] === 'number') extra.stats[stat] -= v;
      }
    }
    if (Number(hero.level) === level) extra.level = level - 1;
    save(false, null, extra);
  }

  return <section className={`border p-3 rounded-lg shadow-md text-stone-900 ${done ? 'bg-green-100 border-green-400' : 'bg-yellow-50'}`} aria-label={`Level ${level}`}>
    <div className="flex justify-between items-center gap-2">
      <h4 className="font-bold text-lg">Level {level}</h4>
      {done && <button type="button" className="btn min-h-[44px]" onClick={undo}>Undo</button>}
    </div>
    {entry?.name && <div className="font-bold text-sm mt-1">{entry.name}</div>}
    {entry?.description && <p className="text-sm italic">{entry.description}</p>}
    {entry && (entry.bonus || entry.extra) && <p className="text-sm">{[entry.bonus, entry.extra].filter(Boolean).join(' and ')}</p>}
    {entry?.effects && <p className="text-sm">{rewardText(entry.effects)}</p>}
    {done && saved?.v === 2 && <p className="text-sm font-semibold">{saved.text ? saved.text + ' · ' : ''}Added: {rewardText(saved.effects) || 'text only'}</p>}
    {missing && <div className="mt-2 rounded border border-amber-600 bg-amber-100 p-2 text-sm">
      <p>This level was ticked, but its bonus was never added to your stats.</p>
      <button type="button" className="btn mt-2 min-h-[44px]" onClick={() => save(true, { manual: true })}>I added it by hand</button>
    </div>}
    {(!done || missing) && <div className="mt-2 space-y-2">
      {!entry && <label className="block text-sm">Printed reward
        <input className={field + ' w-full'} value={typed} onChange={(e) => { setTyped(e.target.value); setPicks({}); setRolls({}); }}
          placeholder="+1 Combat, or +D6 Health" />
        {typedParts === null && <span className="text-red-700">Write it like: +1 Strength or +1 Luck and +D6 Sanity</span>}
      </label>}
      {parts.map((p, i) => <div key={i} className="flex flex-wrap items-center gap-2 text-sm">
        {p.options?.length > 1 && p.options.map((o, j) => <button key={j} type="button" aria-pressed={picks[i] === j}
          className={'btn min-h-[44px] ' + (picks[i] === j ? 'btn-primary' : '')} onClick={() => setPicks({ ...picks, [i]: j })}>
          {rewardText({ [o.stat]: o.amount })}</button>)}
        {chosen[i] && isDie(chosen[i].amount) && <>
          <span>{p.mix ? 'Health and Sanity' : chosen[i].stat}</span>
          <Amount die={chosen[i].amount} value={rolls[i]} label={`${p.mix ? 'Health and Sanity' : chosen[i].stat} roll`} onChange={(v) => setRolls({ ...rolls, [i]: v })} />
        </>}
        {p.mix && Number(rolls[i]) > 0 && <label>To Health <input className={field + ' w-16'} type="number" min="0" max={rolls[i]}
          value={healthShare[i] ?? rolls[i]} onChange={(e) => setHealthShare({ ...healthShare, [i]: e.target.value })} />, the rest to Sanity</label>}
      </div>)}
      {!done && <label className="flex min-h-[44px] items-center gap-2 text-sm">
        <input type="checkbox" checked={levelUp} onChange={(e) => setLevelUp(e.target.checked)} />
        Leveling up now: heal fully and Recover 1 Grit
      </label>}
      <button type="button" className="btn btn-primary min-h-[44px]" disabled={!ready} onClick={apply}>{missing ? 'Add the bonus now' : 'Apply'}</button>
    </div>}
  </section>;
}

export default function LevelRoller({ levelChart, hero, updateHero }) {
  const printed = Object.keys(levelChart).length > 0;
  return <>
    {!printed && <p className="mb-3 text-sm">The app does not have this class's printed chart yet. Type each reward from your Hero sheet and the app adds it.</p>}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {LEVELS.map((level) => <LevelCard key={level} level={level} entry={levelChart[level]} hero={hero} updateHero={updateHero} />)}
    </div>
  </>;
}
