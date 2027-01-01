import ThreatCards from './ThreatCards';
import { liveStats } from '../../utils/eliteStats';
import {sameSavedValue} from '../../utils/sameSavedValue';
import React,{useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {useCombatState} from '../../hooks/useCombatState';
import {figures,survivors,changeFigure,victory} from '../../utils/battle.mjs';
import {calculateCurrentStats} from '../../utils/calculateStats';
import {sanitizeHero} from '../../utils/sanitizeHero';
import HeroSheet from '../HeroSheet';
import IncomingHits from '../IncomingHits';
import EnemyStrike from './EnemyStrike';
import EnemyAbilities, { AbilitySummary } from './EnemyAbilities';
import EnemySpells from './EnemySpells';
import EnemyRules from './EnemyRules';
import './BattleBoard.css';
import TableHits from './TableHits';
import TileMap from './TileMap';
import LanternMark from '../LanternMark';
import {useAdventure} from '../../context/AdventureContext';
import {lanternHolder,placeOf,figurePlace} from '../../utils/positions';
import {horrorSign,enemyStacks} from '../../utils/boardPieces';

const idOf=h=>h?.id || h?.localId;
const statsFor=liveStats;
const resources=['Health','Sanity','Grit','Corruption'];
export default function BattleBoard({current,turnOrder,undoSlot,round,done,prevTurn,finish,busy,alreadyResolved,
  effectPanel,hasEffects,startCue,needsCheck,tiles,posse,diceMode,changeDice,openDrawer,nextRound}) {
  const {battle:{field,commit}}=useCombatState();
  const {state}=useAdventure();
  const light=lanternHolder(state,posse);
  const groups=field.groups;
  const [wounds,setWounds]=useState(1);
  const [choice,choose]=useState({});
  const [sheet,show]=useState('');
  const [undo,setUndo]=useState(null);
  const [checked,check]=useState('');
  const listRef=useRef(null);
  const startRef=useRef(null);
  const turnRef=useRef(null);
  const turnKey=round+'-'+current?.id;
  const [moveStack,setMoveStack]=useState(null);
  function openMap(stack) {setMoveStack(stack);show('tiles');}
  const location=id=>tiles?' · T'+placeOf(state,id).join('/'):'';
  const acted=field.turn.strikes?.[turnKey] || [];
  const outstanding=!field.rewards || !field.bonusDrawn || field.loot?.some(c=>!c.claimedBy);
  useLayoutEffect(()=>{
    if (listRef.current) listRef.current.scrollTop=0;
    const item=turnRef.current;
    if (item) item.parentElement.scrollLeft=item.offsetLeft-(item.parentElement.clientWidth-item.offsetWidth)/2;
    show('');
    choose(prev=>({...prev,hero:null}));
    check('');
  },[turnKey]);
  const isEnemy=current?.type==='enemy';
  const actor=isEnemy ? current.group : null;
  const hero=posse.find(h=>idOf(h)===choice.hero) || current?.hero || posse[0];
  const attacker=current?.hero || hero;
  const h=hero && sanitizeHero(hero);
  const values=h && calculateCurrentStats(h).stats;
  const acting=attacker && sanitizeHero(attacker);
  const attackStats=acting && calculateCurrentStats(acting).stats;
  const selected=groups.find(g=>g.id===choice.group && survivors(g).some(f=>f.index===choice.figure)) || groups.find(g=>survivors(g).length);
  const target=survivors(selected).find(f=>f.index===choice.figure && selected?.id===choice.group) || survivors(selected)[0];
  const remaining=groups.reduce((n,g)=>n+survivors(g).length,0);
  const won=victory(groups);
  const pending=field.attacks?.[current?.id];
  const start=!!current && !alreadyResolved && (hasEffects || (needsCheck && checked!==turnKey));
  const undoReady=undo && undo.rev===field.rev;
  React.useEffect(()=>setWounds(1),[selected?.id,target?.index,target?.hp,turnKey,field.fightId]);
  async function changeHP(group,index,n) {
    // A Firestore transaction can retry after another device wounds a figure.
    // Only rebase positive damage in the same fight and turn. Undo must use
    // the snapshot from the successful attempt, including the other wound.
    let prior;
    const next=await commit(f=>{
      const latest=f.groups.find(g=>g.id===group.id);
      const figure=figures(latest)[index];
      if (!figure || f.fightId!==field.fightId || f.rewards ||
          (n>0 && (!figure.alive || (n>1 && figure.hp!==figures(group)[index]?.hp) || figure.max!==figures(group)[index]?.max ||
            JSON.stringify(f.turn)!==JSON.stringify(field.turn) ||
            JSON.stringify(f.attacks)!==JSON.stringify(field.attacks)))) {
        throw Error('The target or turn changed. Review the battle and try again.');
      }
      prior=f.groups;
      return {...f,groups:f.groups.map(g=>g!==latest?g:changeFigure(g,index,n,undefined,n>0?idOf(attacker):null))};
    },[],n>0);
    if (next) setUndo({rev:next.rev,groups:prior});
  }
  async function adjust(name,n) {
    const key='current'+name;
    const before=h[key] ?? values['Current'+name] ?? 0;
    const maximum=name==='Corruption'?values['Max Corruption']:values[name];
    const value=Math.min(maximum ?? Infinity,Math.max(0,before+n));
    const patch={id:idOf(hero),[key]:value};
    const revert={id:patch.id,[key]:before};
    if (name==='Corruption' && value>=maximum) {
      patch.currentCorruption=0;
      patch.mutations=[...(hero.mutations || []),{name:'Mutation — Roll Needed'}];
      revert.mutations=hero.mutations || [];
    }
    const next=await commit(f=>f,[patch]);
    if (next) setUndo({rev:next.rev,patch:revert,expected:patch});
  }
  async function undoLast() {
    if (!undoReady) return prevTurn();
    // Hero-only writes do not advance the battlefield revision.
    if (undo.expected) {
      const latest=posse.find(p=>idOf(p)===undo.expected.id);
      if (!latest || Object.keys(undo.expected).some(k=>k!=='id' && !sameSavedValue(undo.expected[k],latest[k]))) {
        setUndo(null);
        window.alert('Undo skipped. The hero changed after this adjustment.');
        return;
      }
    }
    if (await commit(f=>undo.groups?{...f,groups:undo.groups}:f,undo.patch?[undo.patch]:[])) setUndo(null);
  }
  function stripValue(name) {return h['current'+name] ?? values['Current'+name] ?? 0;}
  const enemyStats=actor && statsFor(actor);
  const dice=<select aria-label="Battle dice mode" value={diceMode} onChange={e=>changeDice(e.target.value)}>
    <option value="auto">Auto</option><option value="manual">Manual</option></select>;
  const tileButton=tiles && <button className="battle-tiles" onClick={()=>openMap(null)}>Tiles</button>;
  return <section className="battle-board" aria-label="Battle">
    {undoSlot && createPortal(<button title={undoReady?'Undo last adjustment':'Undo turn advance only'}
      onClick={undoLast} disabled={busy || (!undoReady && !done.length && round===1)}>↶ Undo</button>,undoSlot)}
    <div className="battle-status"><strong>R{round}</strong><b>{won?'Fight won':current?.name || 'Waiting'}</b>
      <span>{remaining} left</span>{tileButton}{dice}</div>
    {!!turnOrder.length && <div className="battle-turns" aria-label="Turn order">
      {turnOrder.map(t=><span key={t.id} ref={current===t?turnRef:null} aria-current={t===current?'step':undefined}
        className={done.includes(t.id)?'acted':''}>{t.initiative} · {t.name}{t.type==='hero' && location(t.id)}{t.type==='hero' && light && t.id===idOf(light) && <LanternMark/>}</span>)}
    </div>}
    {hero && <div className="battle-strip">
      <div className="battle-hero-pick">
      <select aria-label="Hero strip" value={idOf(hero)} onChange={e=>choose({...choice,hero:e.target.value})}>
        {posse.map(p=><option key={idOf(p)} value={idOf(p)}>{p.name}</option>)}
      </select>
      {tiles && <small>Tile {placeOf(state,idOf(hero)).join('/')}</small>}
      </div>
      {resources.map(name=><button key={name} aria-label={name+' '+stripValue(name)} onClick={()=>show(name)}>
        <small>{name==='Corruption'?'Corr.':name}</small><b>{stripValue(name)}</b>
      </button>)}
    </div>}
    <div className="battle-list" ref={listRef}>
      {start && !won && <aside className="battle-start" tabIndex={-1} ref={startRef}>
        <strong>{current.name} · Start of turn</strong>{effectPanel}
        <button className="btn" disabled={busy} onClick={()=>hasEffects?finish(true):check(turnKey)}>
          {hasEffects?'Resolve start effects':tiles?'Done':'Confirm out of range'}
        </button>
      </aside>}
      {alreadyResolved && <details><summary>Start effects resolved</summary>{effectPanel}</details>}
      <ThreatCards groups={groups} compact />
      {actor && <article className="acting-enemy">
        <strong>{actor.name} · Initiative {current.initiative}</strong>
        <p>Hit {enemyStats.melee?.toHit ?? enemyStats.ranged?.toHit ?? '—'} · Combat {enemyStats.combat} · Damage {enemyStats.melee?.damage ?? enemyStats.damage} · Def {enemyStats.defense}</p>
        <EnemyAbilities group={actor} compact/>
        <EnemyRules group={actor}/>
        <EnemySpells key={actor.id+field.turn?.round} group={actor} world={actor.baseStats?.world} manual={diceMode==='manual'}/>
      </article>}
      {!groups.length && <button className="btn" onClick={()=>openDrawer('enemies')}>Add enemies</button>}
      {[...groups].sort((a,b)=>Number(b===actor)-Number(a===actor)).map(g=>{
        const all=figures(g);
        const fallen=all.filter(f=>!f.alive);
        const stacks=tiles ? enemyStacks(state,g) : [{key:g.id,indices:survivors(g).map(f=>f.index)}];
        return <article key={g.id}>
          <div className="battle-heading"><strong>{g.name} ×{survivors(g).length}{horrorSign(g) && <span className="horror-tag">{horrorSign(g).name}</span>}</strong><span>Def {statsFor(g).defense ?? '?'}</span></div>
          {stacks.map(stack=><div key={stack.key}>
          {tiles && <div className="battle-location">
            <div><strong>Tile {stack.on.join('/')} · {stack.on.map(n=>state.mission.tiles[n-1].name).join(' / ')}</strong>
              <small>{posse.filter(p=>placeOf(state,idOf(p)).some(n=>stack.on.includes(n))).map(p=>p.name).join(', ') || 'No heroes here'}</small>
            </div>
            <button onClick={()=>openMap({key:stack.key,indices:stack.indices})} aria-label={'Move '+stack.name+' from tile '+stack.on.join('/')}>Move</button>
          </div>}
          <div className="battle-figures">{stack.indices.map(i=>all[i]).map(f=><button key={f.index}
            aria-pressed={g===selected && target?.index===f.index}
            onClick={()=>choose({...choice,group:g.id,figure:f.index})}>
            <small>#{f.index+1}{g.id===actor?.id && acted.includes(f.index) && <span aria-label="Attacked"> ✓</span>}</small><b>{f.hp ?? '?'}/{f.max ?? '?'}</b>
          </button>)}</div>
          </div>)}
          {!!fallen.length && <details className={outstanding?'battle-fallen':''}><summary>Defeated ({fallen.length})</summary>
            {fallen.map(f=><button key={f.index} disabled={!!field.rewards} onClick={()=>changeHP(g,f.index,-1)}>Revive #{f.index+1}</button>)}
          </details>}
          {actor!==g && survivors(g).length>0 && <AbilitySummary group={g}/>}
        </article>;
      })}
    </div>
    <div className="battle-controls">
      {start && !won ? <button className="btn battle-reminder" onClick={()=>{
        startRef.current?.focus({preventScroll:true});
        startRef.current?.scrollIntoView({block:'nearest'});
      }}>↑ {startCue}
        <span>{isEnemy && hero ? hero.name+' · Def '+values.Defense :
          selected ? selected.name+' #'+(target.index+1)+' · Def '+(statsFor(selected).defense ?? '?') : ''}</span>
      </button> : isEnemy && hero ? <div className="battle-target"><b>{hero.name}{location(idOf(hero))}</b><span>Defense {values.Defense} · Will {values.Willpower}</span></div> : selected && <div className="battle-target"><b>{selected.name} #{target.index+1}{tiles && ' · T'+figurePlace(state,selected,target.index).join('/')}</b><span>Defense {statsFor(selected).defense ?? '?'}</span>
        {!won && !pending && !start && <button type="button" className="btn" disabled={busy} onClick={()=>show('hits')}>Table hits</button>}
        {target.hp>1 && !won && current && <select className="min-h-[44px] min-w-[44px]" aria-label="Wounds to apply" value={wounds} onChange={e=>setWounds(Number(e.target.value))}>
          {Array.from({length:target.hp},(_,i)=><option key={i} value={i+1}>×{i+1}</option>)}
        </select>}</div>}
      <div className="battle-actions">
        {won ? <button className="btn btn-primary" onClick={()=>openDrawer('results')}>Fight results</button> :
          current && remaining>0 ? <>
            {isEnemy ? <button className="btn btn-primary" disabled={!hero || busy || !!start} onClick={()=>show('strike')}>Attack a hero</button> :
              <><IncomingHits key={idOf(acting)} hero={{...acting,currentGrit:attackStats.CurrentGrit}} diceMode={diceMode}
                attackOnly disabled={busy || !!start} stat={key=>attackStats[key]} apply={()=>{}}
                prepareResources={patch=>{
                  if (patch.currentCorruption>=attackStats['Max Corruption']) {
                    const updated=sanitizeHero({...acting,...patch});
                    patch.currentCorruption=updated.currentCorruption;patch.mutations=updated.mutations;
                  }
                  return patch;
                }}/>
              <button className="btn" disabled={!!start || !target?.hp || !!pending} onClick={()=>changeHP(selected,target.index,wounds)}>Wound{wounds>1 && ` ×${wounds}`}</button></>}
            <button className="btn" disabled={busy || !!start || !!pending} onClick={()=>finish()}>End turn</button>
          </> : remaining>0 ? <button className="btn" onClick={nextRound}>Next round</button>:null}
      </div>
    </div>
    {resources.includes(sheet) && hero && <HeroSheet title={hero.name+' · '+sheet} close={()=>show('')}>
      <div className="battle-adjust"><button onClick={()=>adjust(sheet,-1)}>−</button>
        <strong>{stripValue(sheet)}</strong><button onClick={()=>adjust(sheet,1)}>+</button></div>
    </HeroSheet>}
    {sheet==='tiles' && <HeroSheet title="Who is where" close={()=>show('')}><TileMap combat initialPick={moveStack} posse={posse} manual={diceMode==='manual'}/></HeroSheet>}
    {sheet==='hits' && <TableHits groupId={selected?.id} index={target?.index} attacker={current?.hero ? idOf(current.hero) : ''} close={()=>show('')}/>}
    {sheet==='strike' && actor && <EnemyStrike {...{hero,posse,diceMode,commit,state,turnKey,acted}} group={actor} close={()=>show('')}/>}
  </section>;
}
