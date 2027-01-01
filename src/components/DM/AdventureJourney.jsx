import ThreatCards from './ThreatCards';
import { passageEncounters } from '../../data/encounters/bellyEncounters.js';
import VotePanel from './VotePanel';
import { promptOf, tally } from '../../utils/encounterVote';
import { isDead } from '../../utils/heroConditions';
import { noTown } from '../../utils/townTypes';
import { withScans } from '../../utils/printedDecks.js';
import { usePosse } from '../../context/PosseContext';
import { encounterKey, planAwards, recordEncounter } from '../../utils/encounterReceipts.mjs';
import { exploreDice, scoreDie, withModeDice } from './exploreDice';
import CardActions from './CardActions';
import ConditionReminders from './ConditionReminders';
import React, { useEffect, useRef, useState } from 'react';
import { useCombatState } from '../../hooks/useCombatState';
import { emptyField } from '../../hooks/useBattlefield';
import { useScannedCards } from '../../hooks/useScannedCards';
import { useEnemyCards } from '../../hooks/useEnemyCards';
import { MAP_DECKS } from '../../data/maps';
import { ENCOUNTER_DECKS } from '../../data/encounters';
import { encounterDeckOf, mapDeckOf } from '../../utils/worldDecks';
import { isBadlands } from '../../data/adventureModes';
import { advancedEncounter } from '../../data/encounters';
import { threatPool } from '../../utils/threatDraw';
import { startThreat } from '../../utils/threatGroups';
import { calculateCurrentStats } from '../../utils/calculateStats';
import { victory } from '../../utils/battle.mjs';
import { drawCard, explored, journeyChange, objectives, progress, rollCheck, skillTest, tableResult } from '../../utils/mission.mjs';
import { startOf } from '../../utils/startMap';
import PhoneRolls from './PhoneRolls';
import { givenDice } from '../../utils/encounterRolls';
import { missionById } from '../../data/missions';
import { endAdventure } from '../../utils/adventureEffects';
import { explorePatch, gatherPatch, lanternHolder, placeKey, placeOf } from '../../utils/positions';
import { darknessWon, moveDarkness, nextDepth } from '../../utils/depthTrack';
import { needsPassage, newTileFit, passageBefore } from '../../utils/tileLayout';
import { drawnTiles, hasNewWay, homeWorld, knownFit, knownRow, knownWays, leaveMine, newWay, openGates, visitResult } from '../../utils/overland';
import { mineOf } from '../../data/hexcrawl/overlandMap';
import { WORLD_CARDS } from '../../data/worldCards';
import { threatLabel } from '../../utils/threatThemes';
import { homeDeck } from '../../utils/homeDecks';
import { crossThemesOn, themeWorlds } from '../../utils/themes';
import { useWorld } from '../../context/WorldContext';
import { MinePicker } from './OverlandMap';
import HenchmanChart from './HenchmanChart';
import ModeCards, { ModePicker, rollComplication } from './ModeCard';
import { addComplication, changeTokens, extraDecks, fewerDice, freshComplication, modesOf } from '../../utils/adventureModes';
import { challengeOf } from '../../utils/challenge';
import MissionCard, { MissionPicker } from './MissionCard';
import AdventureLog from '../AdventureLog';
import { owedRolls } from '../../utils/heroConditions';
import { EncounterCard } from './DMEncounterDrawer';

const idOf = h => h.id || h.localId;
const button = 'btn btn-sm btn-outline min-h-[44px]';
const primary = 'btn btn-sm btn-primary min-h-[44px]';

export function MissionSetup({ draft, setDraft, previous, normalHold, heroes }) {
  const bind = key => e => setDraft({...draft, [key]:e.target.value});
  return <div className="space-y-2">
    {previous?.arrival && <p className="text-sm">Last expedition · {previous.result} · {previous.tiles.length} tiles · {previous.fights} fights</p>}
    <MinePicker {...{draft, setDraft}} />
    <MissionPicker {...{draft, setDraft, normalHold}} />
    <ModePicker {...{draft, setDraft, heroes}} />
    <label htmlFor="expedition-name">Mission name (optional)</label>
    <input id="expedition-name" className="input input-bordered w-full" placeholder="e.g. The Lost Mine" aria-label="Mission name"
      maxLength={80} value={draft.title || ''} onChange={bind('title')} />
    <label htmlFor="expedition-goal">Objective</label>
    <div className="flex gap-2">
      <select id="expedition-goal" aria-label="Mission objective" className="select select-bordered flex-1" value={draft.goal || 'free'} onChange={bind('goal')}>
        {Object.entries(objectives).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      {draft.goal && draft.goal !== 'free' && <input aria-label="Objective count" className="input input-bordered w-20"
        type="number" min="1" max="99" value={draft.target ?? 1} onChange={bind('target')} />}
    </div>
  </div>;
}

/** Map and Adventure share the same draw, pending tile and encounter transactions. */
export default function AdventureJourney({ adventure, posse, world, openDrawer, manual, diceControl, view = 'adventure' }) {
  const mapView = view === 'map';
  const encounterView = view === 'encounters';
  const { battle:{field, commit, error} } = useCombatState();
  const { state } = adventure;
  const { setWorld } = useWorld() || {};
  const m = state.mission;
  const p = m.pending;
  const region = p?.world || world || 'Mines';
  const tiles = withScans(mapDeckOf(region), useScannedCards('map',region));
  const encounters = withScans(encounterDeckOf(region), useScannedCards('encounter',region));
  const enemies = useEnemyCards();
  const {posse:roster} = usePosse();
  const receiptKey = encounterKey(m);
  const receipt = field.encounterJournal?.[receiptKey] || {};
  const override = p?.difficulty || '';
  const levels = ['low','medium','high','epic'];
  const autoLevel = levels[Math.min(3,Math.max(0,Math.ceil(posse.length/2)-1))];
  const level = override || autoLevel;
  const { world:poolWorld, cards:threat } = threatPool(region, level, homeDeck(region,state), state.minesThreats);
  const source = poolWorld==='Mines' && level!=='epic' ? threatLabel(state.minesThreats) : poolWorld;
  const card = p?.card && JSON.parse(p.card);
  const table = p?.die && tableResult(card,p.die);
  const branch = card?.choices?.[p?.choice] || table || card;
  const check = branch && skillTest(branch);
  const inPlay = m.encounters.filter(e => e.activeCard);
  // An advanced encounter can also be played on an earlier tile, from the map.
  const at = p?.tile || m.tiles.length;
  const last = m.tiles[at - 1];
  const advanced = advancedEncounter(last?.advanced, encounters);
  const fighting = !!field.groups.length;
  const unclaimed = field.loot.filter(c => !c.claimedBy).length;
  const failed = darknessWon(state);
  const ready = m.goal === 'free' || progress(m) >= m.target;
  const rolls = p?.rolls || [];
  const applied = receipt.applied;
  const asked = promptOf(state), alive = posse.filter(h => !isDead(h)).map(idOf);
  const voted = asked?.ask ? {ask:asked.ask,...tally(state,asked,alive)} : null;
  const attack = applied?.attack || rolls.some(r => r.attack) || branch?.effects?.includes('Attack! Draw a Threat card') ||
    table?.effect === 'Attack! Draw a Threat card';
  const awards = planAwards(rolls,roster,receipt.paid);
  const [busy,setBusy] = useState(false);
  // An advanced card can be drawn from far down the board. Show its shortcut.
  const cardRef = useRef(null), seen = useRef(p?.drawId);
  useEffect(() => {
    if (p?.fromMap && p.drawId !== seen.current) cardRef.current?.scrollIntoView({block:'start'});
    seen.current = p?.drawId;
  }, [p?.drawId, p?.fromMap]);

  async function save(changes, track = {}, patches = [], groups = null, record = null, drawn = [], key = receiptKey) {
    setBusy(true);
    const fightId = groups && (globalThis.crypto?.randomUUID?.() || String(Date.now()));
    try {
      return await commit(f => {
        if (groups && f.groups.length) return false;
        const next = groups ? {...emptyField(), fightId, loot:f.loot, groups} : drawn.length ? {...f, loot:[...f.loot,...drawn]} : f;
        if (!record) return next;
        return recordEncounter({...next,encounterJournal:f.encounterJournal}, key, record);
      }, patches, false, journeyChange(adventure, changes, track));
    } finally { setBusy(false); }
  }

  // Keep the outcome outside the restorable track, in the same transaction as XP and loot.
  const endKey = JSON.stringify(['mission-end',m.id]);
  const outcome = field.encounterJournal?.[endKey] || {};
  function saveOutcome(end, {patches, track, record, loot:drawn, trigger}) {
    if ((outcome.end && outcome.end !== end) || (trigger == null && outcome.applied)) return false;
    const change = trigger == null ? {applied:record} : {later:{...outcome.later,[trigger]:record}};
    return save({},track,patches,null,{end,...change},drawn,endKey);
  }
  function saveManualOutcome(end,entries,patches,move) {
    if (outcome.end && outcome.end !== end) return false;
    if (outcome.applied && !window.confirm('The Mission result has already been applied. Add this extra effect by hand?')) return false;
    const track = move ? {darkness:moveDarkness(state,move)} : {};
    return save({},track,patches,null,{end,effects:[...(outcome.effects || []),...entries]},[],endKey);
  }
  function saveEffects(entries, patches, move = 0) {
    const effects = [...(receipt.effects || []), ...entries];
    const track = move ? {darkness:moveDarkness(state,move)} : {};
    return save({},track,patches,null,{effects});
  }

  /** Everything one press of "Apply to heroes" worked out, saved as a single change. */
  function saveCard({patches, rolls:made, xp, record, track, loot:drawn = []}) {
    if (applied) return false;
    const known = new Set(rolls.map(r => r.id));
    const added = check ? Object.entries(made).filter(([id,r]) => !known.has(id) && r.raw).map(([id,r]) => {
      const h = posse.find(x => idOf(x) === id);
      return {id,name:h?.name || h?.heroName || 'Hero',...rollCheck(branch,r.raw)};
    }) : [];
    // The card already paid these heroes. Resolving must not pay them again.
    const paid = {...receipt.paid};
    for (const id of [...Object.keys(made),...rolls.map(r => r.id),...Object.keys(xp)]) if (!Object.hasOwn(paid,id)) paid[id] = xp[id] || 0;
    return save({pending:{...p,rolls:[...rolls,...added]}},track,patches,null,{applied:record,paid},drawn);
  }

  // Hexcrawl: tiles of this Mine seen on an earlier visit lie where they were.
  const ways = knownWays(state), gates = openGates(state);
  function revisit({tile,on}) {
    const depth = nextDepth(state), row = knownRow(tile,depth,m.tiles.findLast(t=>t.world===tile.world)?.cycle ?? 0);
    const next = {...state,mission:{...m,tiles:[...m.tiles,row]}};
    if (homeWorld(row.world) !== homeWorld(world)) setWorld?.(row.world);
    save({tiles:next.mission.tiles,pending:{world:row.world}}, {depth,...explorePatch(state,posse),...knownFit(next,tile,on)});
  }
  /** Through a Gate that was noted on tile `on`, into its World. */
  function throughGate({world:to,on}) {
    setWorld?.(to);
    explore(to,on);
  }
  const noteGate = name => save({tiles:m.tiles.map((t,i)=>i === m.tiles.length-1 ? {...t,gate:name || null} : t)});

  function explore(to = region, on = null) {
    const {card:tile,entry} = drawCard(to === region ? tiles : mapDeckOf(to),drawnTiles(state),to);
    const depth = nextDepth(state);
    const row = {...entry,depth,image:tile.image || '',advanced:tile.advancedEncounter?.name || '',...(tile.note ? {note:tile.note} : {})};
    const places = explorePatch(state,posse);
    // Corner Passage: 1-3 goes left, 4-6 goes right.
    const placed = {...state,...places,mission:{...m,tiles:[...m.tiles,row]}}, side = Math.random() < 0.5 ? 0 : 1;
    const fit = (m.mine && newWay(placed,side,on)) || newTileFit(placed,side);
    // Its Gate has now been used.
    if (on) placed.mission.tiles[on-1] = {...placed.mission.tiles[on-1],gate:null};
    const next = {...placed,...fit,depth};
    // Vampire Nest and Altar of the Beast bring a Cross Passage when nothing else is open.
    const extra = needsPassage(next) && passageBefore(next);
    // Every Passage in the Belly of the Beast brings a Passage Encounter.
    const passage = to === 'Belly of the Beast' && / Passage$/.test(tile.name) && {...place(passageEncounters,'Belly Passage'),drawId:newId(),rolls:[]};
    save({tiles:extra ? extra.tiles : next.mission.tiles,pending:{world:to,...passage}}, {depth:extra ? extra.depth : depth, ...places, ...fit, ...(extra && extra.patch)});
  }
  const challenge = challengeOf(m);
  const newId = () => globalThis.crypto?.randomUUID?.() || String(Date.now());
  const place = (deck, name) => { const {card:c,entry} = drawCard(deck,m.encounters,name); return {entry,card:JSON.stringify(c)}; };
  function encounter(deck = encounters) {
    save({pending:{...p,...place(deck,region),drawId:newId(),rolls:[]}});
  }
  /** One draw from the decks: the World's own, the Challenge deck, and one from each optional mode. */
  function drawEncounters({own = true, extra = false} = {}) {
    const extras = withModeDice(manual, roll => extraDecks(m, Math.random, roll));
    if (!extras) return;
    const cards = [...(own ? [place(m.modes?.badlands ? encounters.filter(c => !isBadlands(c)) : encounters,region)] : []), ...(extra ? [place(challenge.encounters,challenge.name)] : []),
      ...extras.map(x => place(x.deck,x.name))];
    save({pending:{...p,...cards[0],also:cards.slice(1),drawId:newId(),rolls:[]}});
  }
  const saveMode = (id, next) => {
    const {[id]:_off,...rest} = m.modes || {};
    return save({modes:next ? {...rest,[id]:next} : rest});
  };
  /** A Clue: with The Next Big Score on, it also brings a Complication. */
  function foundClue() {
    const score = m.modes?.bigScore;
    if (!score) return save({clues:m.clues+1});
    const die = rollComplication(score, manual, freshComplication);
    if (!die) return;
    const {card:c, score:after} = addComplication(score, die, posse);
    const brains = Object.keys(after.picks).find(id => after.picks[id] === 'brains');
    const bonus = brains && scoreDie(manual);
    if (brains && !bonus) return;
    const next = brains ? changeTokens(after, brains, bonus) : after;
    save({clues:m.clues+1, modes:{...m.modes,bigScore:next}, ...(c.id === 'recognized' && last ? {pending:{world:region,drawId:newId(),rolls:[],
      entry:{key:c.id,name:c.name,world:'Complication',cycle:0},
      card:JSON.stringify({name:c.name,tags:['Complication'],effects:['Attack! Draw a Threat card','This is an Ambush Attack in this Room.']})}} : {})});
  }
  function test(hero) {
    const less = fewerDice(m), base = Number(calculateCurrentStats(hero).stats[check.stat]);
    const n = less && base > 1 ? base-less : base;
    if (!Number.isInteger(n) || n < 1) return window.alert('Check this stat on the hero sheet and resolve manually.');
    const dice = manual ? exploreDice(n,hero.name+' · '+check.stat) : Array.from({length:n}, () => 1 + Math.floor(Math.random()*6));
    if (!dice) return;
    const roll = {id:idOf(hero),name:hero.name || hero.heroName || 'Hero',...rollCheck(branch,dice)};
    save({pending:{...p, rolls:[...rolls,roll]}});
  }
  function rollTable() {
    const die = manual ? exploreDice(1,'Encounter')?.[0] : 1+Math.floor(Math.random()*6);
    if (die) save({pending:{...p,die}});
  }
  function resolve(spawn) {
    if (!applied && asked?.retry
        && !window.confirm('This repeat test has not been applied. Did you already resolve all attempts and XP by hand?')) return;
    // Cards drawn together are played one after the other, on the same tile.
    const [following,...also] = p?.also || [];
    const changes = {pending:following ? {world:region,tile:at,...following,also,drawId:newId(),rolls:[]} : null};
    const patches = [];
    if (card) {
      changes.encounters = [...m.encounters,{...p.entry,rolls,tile:at,
        activeCard:card.remainsInPlay ? p.card : null, choice:p.choice ?? null, die:p.die ?? null}];
      if (awards.missing.length) return window.alert('Restore the missing hero before awarding XP.');
      patches.push(...awards.patches);
    }
    const fight = spawn && withModeDice(manual, roll => startThreat(region, level, enemies, posse, m, roll, state.minesThreats));
    if (spawn && fight === undefined) return;
    if (spawn && !fight) return window.alert('No playable Threat with complete enemy stats.');
    const {card:drawn, groups} = fight || {};
    const before = last?.outcome && last.outcome !== 'Clear' ? last.outcome : null;
    const outcome = [before, card?.name, drawn?.name].filter(Boolean).join(' · ') || 'Clear';
    changes.tiles = m.tiles.map((t,i) => i === at-1 ? {...last,outcome} : t);
    // Enemies appear on the tile of the encounter, not on the newest one.
    const where = groups && at < m.tiles.length ? Object.fromEntries(groups.map(g => [placeKey(g.id),[at]])) : {};
    save(changes,where,patches,groups,card && patches.length ? {paid:awards.payments} : null);
  }
  const tokens = Object.values(m.modes?.bigScore?.tokens || {}).reduce((a,b)=>a+b,0);
  const markers = m.modes?.warrants?.markers;
  const reminders = [
    m.card && !outcome.end && 'Check the printed Mission reward or failure.',
    tokens > 0 && `Check Loot for ${tokens} Score Tokens.`,
    markers > 0 && `Check the Warrant payout for ${markers} markers.`,
    field.loot.some(c=>!c.claimedBy) && `Hand out ${field.loot.filter(c=>!c.claimedBy).length} Loot ${field.loot.filter(c=>!c.claimedBy).length===1?'card':'cards'} in Rewards.`,
    ...posse.flatMap(h=>owedRolls(h).map(o=>h.name+' · '+o.type+' roll owed')),
  ].filter(Boolean);
  async function arrive() {
    const result = failed ? 'Darkness prevailed' : ready ? 'Completed' : 'Withdrew';
    if (!window.confirm(result + '. Start a fresh town stay on day 1? This clears previous visits, lodging and town events. Wounds and conditions stay.')) return;
    const saved = await save({arrival:m.id,result},{active:false,...noTown,...(m.mine && {overland:leaveMine(state,visitResult(outcome.end,failed,m.goal !== 'free' && ready))})},posse.map(h => ({id:idOf(h),lodging:null,chosenLocation:null,isDone:false,...endAdventure(h, Math.random, failed ? 'failed' : ready).patch})));
    if (saved) openDrawer(field.loot.some(c => !c.claimedBy) ? 'loot' : 'townPhase');
  }

  const mapLink = <button className="btn route-link" onClick={()=>openDrawer('map')}>
    View Map · {explored(m).length} {explored(m).length===1?'tile':'tiles'} explored →
  </button>;
  return <fieldset disabled={busy} className="explore-journey">
    {error && <p role="alert">{error}</p>}
    {busy && <p role="status">Saving…</p>}
    {view === 'adventure' && <>
      <header>
        <h2>{m.title || objectives[m.goal]}</h2>
        {diceControl}
        {m.goal !== 'free' && <>
          <p className="objective-count">{m.title && objectives[m.goal]+' · '}{progress(m)} / {m.target}
            {ready && !p && !fighting && !failed && ' · Objective met'}</p>
          <progress aria-label="Objective progress" max={m.target} value={progress(m)} />
        </>}
      </header>
      <MissionCard key={m.id} {...{state, world, manual, outcome, saveOutcome, saveManualOutcome}} />
      {mapLink}
      {!p && !fighting && <>
        <div className="flex flex-wrap gap-2">
          <button className={button} onClick={foundClue}>Add clue</button>
          {m.clues > 0 && <button className={button} onClick={() => save({clues:m.clues-1})}>Remove clue</button>}
        </div>
        <p className="text-xs">{m.clues} {m.clues===1?'clue':'clues'} · {m.fights} {m.fights===1?'fight':'fights'} · {(m.encounters || []).length} {(m.encounters || []).length===1?'encounter':'encounters'} · {MAP_DECKS[region] ? region : 'Mines'} deck</p>
        {reminders.length>0 && <details className="explore-box">
          <summary>Before Town · {reminders.length} to review</summary>
          {reminders.map((line,i)=><p key={i}>{line}</p>)}
        </details>}
        <button className={ready && !failed ? primary : button} onClick={arrive}>
          {failed || !ready ? 'Withdraw to town' : 'Return to town'}
        </button>
      </>}
      <ModeCards {...{mission:m, posse, world, manual, save:saveMode}} />
      <HenchmanChart {...{world, manual, posse}} />
      <AdventureLog mission={m} />
    </>}
    {mapView && <>
      {!fighting && unclaimed>0 && <button className="loot-reminder" onClick={()=>openDrawer('loot')}>
        Unclaimed loot · {unclaimed} <span>View rewards →</span>
      </button>}
      {!fighting && !p && !last && !failed && hasNewWay(state) &&
        <p>Choose <b>Draw Map Tile</b> to start the map. Everyone will see the first tile.</p>}
      {last?.start && !p && !fighting && !failed && <p>The Heroes start on {m.tiles.length > 1 ? `${m.tiles[0].name}, which leads straight to ${m.tiles.slice(1).map(t=>t.name).join(' and ')}` : m.tiles[0].name}. Choose <b>Draw Map Tile</b> to explore.</p>}
      {!last && startOf(missionById(m.card)).on === false && <p>This Mission prints its own starting map. Build it on the table, and draw the tiles you want to track here.</p>}
      {last?.note && <p>{last.passage ? 'No other Door was open, so a Cross Passage goes down first, then this tile.' : last.note}</p>}
      {failed && <button className={button} onClick={()=>openDrawer('adventure')}>Darkness won · View Adventure →</button>}
    </>}
    {encounterView && !card && !fighting && <>
      <p>{p ? 'Choose the tile outcome on the Map.' : 'Draw encounters from the Map.'}</p>
      {mapLink}
    </>}
    {fighting && (mapView || encounterView) && <ThreatCards groups={field.groups} />}
    {fighting ? <button className={primary} onClick={() => openDrawer(victory(field.groups) ? 'results' : 'battle')}>
      {victory(field.groups) ? 'Review fight' : 'Resume fight'}
    </button> : mapView && card ?
      <button ref={cardRef} className={primary} onClick={()=>openDrawer('encounters')}>Resume encounter</button> :
      p && (card ? encounterView : mapView) ? <>
        {last && !last.start && !posse.some(h => !isDead(h) && placeOf(state,idOf(h)).includes(at)) && <div className="explore-box">
          <p>Nobody is on tile {at} yet. Each player can move their own Hero on the Map.</p>
          <button className={button} onClick={() => adventure.editMap(state, latest => gatherPatch(latest, alive, at))}>Move everyone to tile {at}</button>
        </div>}
        {!card && <div>

          {last?.advanced && <details key={last.key + m.tiles.length}><summary>Reveal advanced encounter</summary>
            {advanced ? <>
              {(advanced.flavor || advanced.flavorText) && <p className="italic text-base leading-snug my-2">{advanced.flavor || advanced.flavorText}</p>}
              <button className={button} onClick={() => encounter([advanced])}>Play {last.advanced}</button>
            </>
              : <p>{last.advanced} (resolve manually)</p>}
          </details>}
          <div className="flex gap-2 flex-wrap">
            <button className={button} onClick={() => resolve(false)}>Clear passage</button>
            <button className={primary} onClick={() => drawEncounters()}>Draw encounter{!ENCOUNTER_DECKS[region] && ' (Mines)'}</button>
            {challenge?.encounters.length > 0 && <>
              <button className={button} onClick={() => drawEncounters({extra:true})}>Draw encounter + Challenge</button>
              <button className={button} onClick={() => drawEncounters({own:false,extra:true})}>Challenge encounter only</button>
            </>}
          </div>
          {challenge?.encounters.length > 0 && <p>Trail of Gore: a Token with no Clue Icon has 1 extra Challenge encounter.</p>}
          {modesOf(m).filter(x => x.deck).map(x => <p key={x.id}>{x.chance ? `Also rolls a D6: on ${x.from ? x.from + '+' : '1-' + x.chance} it adds` : 'Also draws'} 1 {x.deckName} encounter.</p>)}
        </div>}
        {card && <>
          {p.also?.length > 0 && <p>After this one: {p.also.length} more encounter{p.also.length === 1 ? '' : 's'} ({p.also.map(x => x.entry.world).join(', ')}).</p>}
          <p className="map-playing"><b>Playing on tile {at} · {last?.name || 'Unknown tile'}</b></p>
          <EncounterCard key={'card-'+m.tiles.length} card={card} hideOutcomes />

          <ConditionReminders heroes={posse} when="explore" />
          {!applied && rolls.map(r => <p key={r.id} className="text-sm font-semibold">{r.name} [{r.dice.join(', ')}] · {r.successes ? 'Pass' : 'Fail'}
            {r.xp > 0 && (receipt.paid?.[r.id] ? ' · '+receipt.paid[r.id]+' XP already paid' :
              ' · +'+r.xp+' XP pending'+(posse.some(h=>idOf(h)===r.id)?'':' (benched)'))}{r.attack && ' · Attack!'} {r.manual.join(' · ')}</p>)}
          {receipt.effects?.length > 0 && <section className="explore-box" aria-label="Applied effects">
            <strong>Already applied</strong>
            {receipt.effects.map((r,i)=><p key={i}>{r.name && r.name+' · '}{r.label} × {r.count}</p>)}
          </section>}
          {!applied && !rolls.length && <VotePanel key={'votes-'+p.drawId} posse={posse} />}
          {!applied && <PhoneRolls posse={posse} />}
          <CardActions voted={voted} phoneDice={(id)=>givenDice(state,asked,id)} world={region} key={(card.id || card.name)+'-'+(p.drawId || m.tiles.length)+'-'+(p.choice ?? '')} card={card} choice={p.choice ?? null} onChoose={rolls.length ? undefined : (i) => save({pending:{...p,choice:i}})} die={p.die ?? null}
            given={Object.fromEntries(rolls.map(r => [r.id,r.dice]))} applied={applied} saveCard={saveCard}
            manual={manual} journeyTest={check} journeyRolls={rolls} receipts={receipt.effects || []} saveEffects={saveEffects}>
            {(card.rollTable?.dice === 'D6' || (card.followUp?.roll === 'D6' && card.followUp.table)) &&
              (table ? <p>Rolled {p.die} · {table.name} {table.effect}</p> :
                <button className={button} onClick={rollTable}>{manual?'Enter':'Roll'} encounter D6</button>)}
            {check && <div className="flex gap-2 flex-wrap">
              {posse.map(h => <button key={idOf(h)} className={button} disabled={!!applied || rolls.some(r => r.id === idOf(h))}
                onClick={() => test(h)}>Test {h.name || h.heroName} · {check.stat}</button>)}
            </div>}
            {check && <p>Test each affected hero once. Pending XP is awarded on resolution.</p>}
          </CardActions>
          {attack && <p className="font-semibold">Threat required · Resolve &amp; spawn to start the fight.</p>}
          {!attack && <button className={primary} onClick={() => resolve(false)}>Resolve encounter</button>}
          {p.fromMap && !rolls.length && !applied && !receipt.effects?.length && !p.die &&
            <button className={button} onClick={() => save({pending:last?.outcome ? null : {world:region}})}>Not now</button>}
        </>}
        <div className="flex flex-wrap gap-2 items-center">
          <select className="select select-bordered" aria-label="Threat difficulty" value={override} onChange={e=>save({pending:{...p,difficulty:e.target.value}})}>
            <option value="">Auto · {autoLevel}</option>
            {levels.map(l => <option key={l}>{l}</option>)}
          </select>
          <button className={attack ? primary : button} disabled={!threat?.length} onClick={() => resolve(true)}>
            {card ? 'Resolve & spawn' : 'Spawn enemies'} · {source}
          </button>
        </div>
      </> : mapView && !p && <>
        {!lanternHolder(state,posse) && <p className="strike-warning"><strong>No Lantern bearer.</strong> Equip a Lantern in Gear or assign the bearer under Adventure → Depth track &amp; lantern.</p>}
        <div className="flex flex-wrap gap-2">
          {ways.length > 0 && <section className="explore-box w-full space-y-2" aria-label="Ways you know">
            <p><b>Ways you know in {mineOf(m.mine)?.name}</b></p>
            {ways.map(w => <button key={w.tile.u} className={primary+' w-full'} disabled={failed} onClick={() => revisit(w)}>
              {w.on ? `From tile ${w.on}` : 'First tile'}{w.gate && ` · Gate to ${homeWorld(w.tile.world)}`} · {w.tile.name} →</button>)}
          </section>}
          {gates.map(g => <button key={g.on} className={button+' w-full'} disabled={failed} onClick={() => throughGate(g)}>Go through the Gate to {g.world} · tile {g.on} →</button>)}
          {hasNewWay(state) && <button className={(ways.length ? button : primary)+' w-full'} disabled={failed} onClick={() => explore()}>Draw Map Tile</button>}
        </div>
        {last && !failed && <section className="explore-box" aria-label="More on this tile">
          <p><b>More on tile {m.tiles.length} · {last.name}</b></p>
          <p>For a Token with an Encounter and an Attack, or when a card says so.</p>
          <div className="flex flex-wrap gap-2">
            <button className={button} disabled={!threat?.length} onClick={() => resolve(true)}>Draw a Threat card · {source}</button>
            <button className={button} onClick={() => drawEncounters()}>Draw another encounter</button>
          </div>
        </section>}
        {m.mine && last && <label className="flex flex-wrap items-center gap-2">Gate on tile {m.tiles.length}
          <select className="select select-bordered min-h-[44px] flex-1" value={m.tiles.at(-1).gate || ''} onChange={e=>noteGate(e.target.value)}>
            <option value="">None</option>{themeWorlds(WORLD_CARDS, m.home || 'Mines', crossThemesOn(state)).map(w=><option key={w.name}>{w.name}</option>)}
          </select></label>}
      </>}
    {encounterView && inPlay.map(e => <details key={e.tile+e.name}>
      <summary className="cursor-pointer">In play · {e.name} (tile {e.tile})</summary>
      <EncounterCard card={JSON.parse(e.activeCard)} />
      <CardActions card={JSON.parse(e.activeCard)} choice={e.choice ?? null} manual={manual} inPlay world={region} tile={e.tile} />
      <button className={button} onClick={() => save({encounters:m.encounters.map(c =>
        c === e ? {...c,activeCard:null} : c)})}>Discard effect</button>
    </details>)}
  </fieldset>;
}
