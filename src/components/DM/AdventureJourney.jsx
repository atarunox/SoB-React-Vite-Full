import React, { useState } from 'react';
import { useCombatState } from '../../hooks/useCombatState';
import { emptyField } from '../../hooks/useBattlefield';
import { useScannedCards } from '../../hooks/useScannedCards';
import { useEnemyCards } from '../../hooks/useEnemyCards';
import { mineCards } from '../../data/maps/mineCards';
import { blastedWastesCards } from '../../data/maps/blastedWastesCards';
import { mineEncounters } from '../../data/encounters/mineEncounters';
import { blastedWastesEncounters } from '../../data/encounters/wastesEncounters';
import { canyonEncounters } from '../../data/encounters/canyonEncounters';
import { THREAT_DECKS } from '../../data/enemies/threatDecks';
import { buildThreatGroups } from '../../utils/threatGroups';
import { calculateCurrentStats } from '../../utils/calculateStats';
import { victory } from '../../utils/battle.mjs';
import { drawCard, journeyChange, objectives, progress, rollCheck, skillTest, tableResult } from '../../utils/mission.mjs';
import { EncounterCard } from './DMEncounterDrawer';

const idOf = h => h.id || h.localId;
const decks = { Mines:mineEncounters, 'Blasted Wastes':blastedWastesEncounters, Canyons:canyonEncounters };
const maps = { Mines:mineCards, 'Blasted Wastes':blastedWastesCards };
const button = 'btn btn-sm btn-outline min-h-[44px]';
const primary = 'btn btn-sm btn-primary min-h-[44px]';

export function MissionSetup({ draft, setDraft, previous }) {
  const bind = key => e => setDraft({...draft, [key]:e.target.value});
  return <div className="space-y-2">
    {previous?.arrival && <p className="text-sm">Last expedition · {previous.result} · {previous.tiles.length} tiles · {previous.fights} fights</p>}
    <input className="input input-bordered w-full" placeholder="Mission name (optional)" aria-label="Mission name"
      maxLength={80} value={draft.title || ''} onChange={bind('title')} />
    <div className="flex gap-2">
      <select aria-label="Mission objective" className="select select-bordered flex-1" value={draft.goal || 'free'} onChange={bind('goal')}>
        {Object.entries(objectives).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      {draft.goal && draft.goal !== 'free' && <input aria-label="Objective count" className="input input-bordered w-20"
        type="number" min="1" max="99" value={draft.target ?? 1} onChange={bind('target')} />}
    </div>
  </div>;
}

export default function AdventureJourney({ adventure, posse, world, openDrawer }) {
  const { battle:{field, commit, error} } = useCombatState();
  const { state } = adventure;
  const m = state.mission;
  const p = m.pending;
  const region = p?.world || world || 'Mines';
  const tiles = [...(maps[region] || mineCards), ...useScannedCards('map',region)];
  const encounters = [...(decks[region] || mineEncounters), ...useScannedCards('encounter',region)];
  const enemies = useEnemyCards();
  const [override, setOverride] = useState('');
  const levels = ['low','medium','high','epic'];
  const level = override || levels[Math.min(3,Math.max(0,Math.ceil(posse.length/2)-1))];
  const source = THREAT_DECKS[region]?.[level]?.length && enemies[region] ? region : 'Mines';
  const threat = THREAT_DECKS[source][level];
  const card = p?.card && JSON.parse(p.card);
  const table = p?.die && tableResult(card,p.die);
  const branch = card?.choices?.[p?.choice] || table || card;
  const check = branch && skillTest(branch);
  const inPlay = m.encounters.filter(e => e.activeCard);
  const last = m.tiles.at(-1);
  const fighting = !!field.groups.length;
  const loot = field.loot.some(c => !c.claimedBy);
  const failed = state.darkness <= 0;
  const ready = m.goal === 'free' || progress(m) >= m.target;
  const rolls = p?.rolls || [];
  const attack = rolls.some(r => r.attack) || branch?.effects?.includes('Attack! Draw a Threat card') ||
    table?.effect === 'Attack! Draw a Threat card';
  const [busy,setBusy] = useState(false);

  async function save(changes, track = {}, patches = [], groups = null) {
    setBusy(true);
    const fightId = groups && (globalThis.crypto?.randomUUID?.() || String(Date.now()));
    try {
      const saved = await commit(f => groups
        ? !f.groups.length && {...emptyField(), fightId, loot:f.loot, groups}
        : f, patches, false, journeyChange(adventure, changes, track));
      if (saved && groups) openDrawer('initiative');
      if (saved && track.active === false) openDrawer('townPhase');
    } finally { setBusy(false); }
  }

  function explore() {
    const {card:tile,entry} = drawCard(tiles,m.tiles,region);
    const depth = Math.min(state.depth + 1,state.trackLength);
    const row = {...entry,depth,image:tile.image || '',advanced:tile.advancedEncounter?.name || ''};
    save({tiles:[...m.tiles,row],pending:{world:region}}, {depth});
  }
  function encounter() {
    const {card,entry} = drawCard(encounters,m.encounters,region);
    save({pending:{...p,entry,card:JSON.stringify(card),rolls:[]}});
  }
  function test(hero) {
    const n = Number(calculateCurrentStats(hero).stats[check.stat]);
    if (!Number.isInteger(n) || n < 1) return window.alert('Check this stat on the hero sheet and resolve manually.');
    const dice = Array.from({length:n}, () => 1 + Math.floor(Math.random()*6));
    const roll = {id:idOf(hero),name:hero.name || hero.heroName || 'Hero',...rollCheck(branch,dice)};
    save({pending:{...p, rolls:[...rolls,roll]}});
  }
  function resolve(spawn) {
    const changes = {pending:null};
    const patches = [];
    if (card) {
      changes.encounters = [...m.encounters,{...p.entry,rolls,tile:m.tiles.length,
        activeCard:card.remainsInPlay ? p.card : null, choice:p.choice ?? null, die:p.die ?? null}];
      for (const r of rolls.filter(r => r.xp)) {
        const hero = posse.find(h => idOf(h) === r.id);
        if (!hero) return window.alert('Restore the hero to the active posse before awarding XP.');
        patches.push({id:r.id,xp:Number(hero.xp || 0)+r.xp});
      }
    }
    const drawn = spawn && threat[Math.floor(Math.random()*threat.length)];
    const groups = drawn && buildThreatGroups(drawn,source,enemies,posse);
    const outcome = [card?.name, drawn?.name].filter(Boolean).join(' · ') || 'Clear';
    changes.tiles = [...m.tiles.slice(0,-1),{...last,outcome}];
    save(changes,{},patches,groups);
  }
  function arrive() {
    const result = failed ? 'Darkness prevailed' : ready ? 'Completed' : 'Withdrew';
    if (!window.confirm(result + '. Start a fresh town stay on day 1? This clears previous visits, lodging and town events. Wounds and conditions stay.')) return;
    save({arrival:m.id,result},{active:false},posse.map(h => ({id:idOf(h),lodging:null,chosenLocation:null,isDone:false})));
  }

  return <fieldset disabled={busy} className="min-w-0 rounded-lg border border-amber-700/40 bg-amber-50 text-stone-900 p-3 space-y-3">
    <header>
      <strong>{m.title || objectives[m.goal]}</strong>
      {m.goal !== 'free' && <div>{objectives[m.goal]} · {progress(m)} / {m.target}
        {ready && !p && !fighting && !failed && ' · Objective met'}</div>}
      <p className="text-xs">{m.tiles.length} tiles · {m.encounters.length} encounters · {m.fights} fights · {m.clues} clues</p>
    </header>
    {last && <details>
      <summary className="cursor-pointer font-semibold">Route · {last.name}</summary>
      <ol className="text-sm">{m.tiles.map((t,i) => <li key={i}>{i+1}. {t.world} · {t.name} — {t.outcome || 'Pending'}</li>)}</ol>
      {last.image && <img className="max-h-64 mx-auto" src={last.image} alt={last.name} />}
    </details>}
    {inPlay.map(e => <details key={e.tile}>
      <summary className="cursor-pointer">In play · {e.name} (tile {e.tile})</summary>
      <EncounterCard card={JSON.parse(e.activeCard)} />
      <button className={button} onClick={() => save({encounters:m.encounters.map(c =>
        c === e ? {...c,activeCard:null} : c)})}>Discard effect</button>
    </details>)}
    {error && <p role="alert">{error}</p>}
    {fighting ? <button className={primary} onClick={() => openDrawer(victory(field.groups) ? 'results' : 'initiative')}>
      {victory(field.groups) ? 'Review fight' : 'Resume fight'}
    </button> : loot ? <button className={button} onClick={() => openDrawer('loot')}>Distribute remaining loot</button> :
      p ? <>
        {!card && <div>
          <p className="text-sm">Choose the tabletop exploration result.</p>
          {last.advanced && <p>Advanced encounter · {last.advanced} (resolve manually)</p>}
          <div className="flex gap-2 flex-wrap">
            <button className={button} onClick={() => resolve(false)}>Clear passage</button>
            <button className={primary} onClick={encounter}>Draw encounter{!decks[region] && ' (Mines)'}</button>
          </div>
        </div>}
        {card && <>
          <EncounterCard card={card} />
          {card.choices?.map((c,i) => <button key={i} className={p.choice === i ? primary : button}
            disabled={!!rolls.length} onClick={() => save({pending:{...p,choice:i}})}>{c.label}</button>)}
          {(card.rollTable?.dice === 'D6' || (card.followUp?.roll === 'D6' && card.followUp.table)) &&
            (table ? <p>Rolled {p.die} · {table.name} {table.effect}</p> :
              <button className={button} onClick={() => save({pending:{...p,die:1+Math.floor(Math.random()*6)}})}>Roll encounter D6</button>)}
          {check && <div className="flex gap-2 flex-wrap">
            {posse.map(h => <button key={idOf(h)} className={button} disabled={rolls.some(r => r.id === idOf(h))}
              onClick={() => test(h)}>Test {h.name || h.heroName} · {check.stat}</button>)}
          </div>}
          {rolls.map(r => <p key={r.id} className="text-sm font-semibold">{r.name} [{r.dice.join(', ')}] · {r.successes ? 'Pass' : 'Fail'}
            {r.xp > 0 && ' · +' + r.xp + ' XP pending'}{r.attack && ' · Attack!'} {r.manual.join(' · ')}</p>)}
          <p className="text-xs">Roll once per affected hero or use your tabletop rolls. Apply other effects manually. Only pending XP is added on resolution.</p>
          {attack && <p className="font-semibold">Threat required · Resolve &amp; spawn to start the fight.</p>}
          {!attack && <button className={primary} onClick={() => resolve(false)}>Resolve encounter</button>}
        </>}
        <div className="flex flex-wrap gap-2 items-center">
          <select className="select select-bordered" aria-label="Threat difficulty" value={override} onChange={e => setOverride(e.target.value)}>
            <option value="">Auto · {level}</option>
            {levels.map(l => <option key={l}>{l}</option>)}
          </select>
          <button className={attack ? primary : button} disabled={!threat?.length} onClick={() => resolve(true)}>
            {card ? 'Resolve & spawn' : 'Spawn enemies'} · {source}
          </button>
        </div>
      </> : <>
        <div className="flex flex-wrap gap-2">
          <button className={primary} disabled={failed} onClick={explore}>Explore →</button>
          <button className={button} onClick={() => save({clues:m.clues+1})}>Add clue</button>
          {m.clues > 0 && <button className={button} onClick={() => save({clues:m.clues-1})}>Remove clue</button>}
        </div>
        <p className="text-xs">Map deck · {maps[region] ? region : 'Mines'} · Depth controls below adjust the track only.</p>
        <button className={ready && !failed ? primary : button} onClick={arrive}>
          {failed || !ready ? 'Withdraw to town' : 'Return to town'}
        </button>
      </>}
  </fieldset>;
}
