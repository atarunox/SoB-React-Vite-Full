import HeroBattleReport from '../components/HeroBattleReport';
import Campaigns from '../components/Campaigns';
import {choosingHero} from '../utils/joinLink';
import LanternDuty from '../components/LanternDuty';
import {campaignStorage,named,campaign} from '../utils/campaignStorage.js';
// src/screens/HeroScreen.jsx
const OnceTracker=React.lazy(()=>import('../components/OnceTracker'));
import SyncIndicator from '../components/SyncIndicator';
import PendingActions from '../components/PendingActions';
import EncounterPrompt from '../components/EncounterPrompt';
import KnockedOut from '../components/KnockedOut';
const HeroDeck=React.lazy(()=>import('../components/HeroDeck'));
import {packName,campClass,setupFor} from '../data/packPages';
import PackPages from '../components/PackPages';
const HeroFaction=React.lazy(()=>import('../components/HeroFaction'));
const HeroCampTokens=React.lazy(()=>import('../components/HeroCampTokens'));
const PlayerSearch=React.lazy(()=>import('../components/PlayerSearch'));
const TurnControl=React.lazy(()=>import('../components/DM/DMTurnTracker'));
const HeroAllies=React.lazy(()=>import('../components/HeroAllies'));
import { exploreStep } from '../utils/tableGuidance';
import { shortSpace } from '../utils/depthTrack';
import { getAllMarkers } from '../utils/statusMarkers';
import React, { useState, useRef, useLayoutEffect } from 'react';
import { usePosse } from '../context/PosseContext';
import { useHero } from '../context/HeroContext';

const StatsTab=React.lazy(()=>import('../components/StatsTab'));
const GearTab=React.lazy(()=>import('../components/GearTab'));
const UpgradeTab = React.lazy(() => import('../components/UpgradeTab'));
const TownTab = React.lazy(() => import('../components/TownTab/index.jsx'));
const ConditionsTab=React.lazy(()=>import('../components/ConditionsTab'));
const DMTab = React.lazy(() => import('../components/DM/DMTab'));
const MiscTab = React.lazy(() => import('../components/MiscTab'));
const PosseTab=React.lazy(()=>import('../components/PosseTab'));
import RecoveryPanel from '../components/RecoveryPanel';
import HeroSheet from '../components/HeroSheet';
const CreateHero=React.lazy(()=>import('../components/CreateHero'));
const HeroSelector=React.lazy(()=>import('../components/HeroSelector'));
const AdventureTrackView = React.lazy(()=>import('../components/AdventureTrackView'));
const CardCheck=React.lazy(()=>import('../components/CardCheck'));
const HeroMap=React.lazy(()=>import('../components/HeroMap'));
import LanternMark from '../components/LanternMark';
import {lanternHolder} from '../utils/positions';

import {useAdventure} from '../context/AdventureContext';
import {useCombatState} from '../hooks/useCombatState';
import {useUIScale} from '../context/UIScaleContext';
import {useWorld} from '../context/WorldContext';
import {buildTurnOrder} from '../utils/turnOrder';
import {victory} from '../utils/battle.mjs';
import {TopBar,BottomBar,phases,phaseFor,heroTabs} from './Navigation';
import './navigation.css';

function read(key, fallback) {
  try {return campaignStorage.getItem(key) || fallback;} catch {return fallback;}
}
function remember(key, value) {
  try {campaignStorage.setItem(key,value);} catch {}
}

export default function HeroScreen({startDM=false}) {
  const {posse,setActiveHeroId,connection:rosterStatus,saveError} = usePosse();
  const {hero:activeHero,updateHero} = useHero();
  const {state,connection:trackStatus} = useAdventure();
  const {battle:{field,error:battleError,connection:battleStatus,mode:battleMode}} = useCombatState();
  const {world} = useWorld();
  const {scale,fullWidth} = useUIScale();
  // CSS zoom scales hit areas too. Keep a physical 44px minimum when shrinking.
  const paneStyle = {zoom:scale,'--tap':Math.ceil(44/Math.min(1,scale))+'px'};
  const [diceMode,setDiceMode] = useState(()=>read('sob_rollMode','auto'));
  // Unresolved tabletop hits are transient, independent of synced hero data.
  const voteButton = useRef(null);
  const [heldHits,setHeldHits] = useState([]);
  const [undoSlot,setUndoSlot] = useState(null);
  const [detailSlot,setDetailSlot] = useState(null);
  const [levelChart,setLevelChart] = useState(false);
  const [mode,changeMode] = useState(()=>startDM ? 'DM' : read('sob:deviceMode','Both'));
  const [dm,setDM] = useState(()=>mode==='DM' || (mode==='Both' && read('sob:side','Hero')==='DM'));
  const [visited,setVisited] = useState(dm);
  const [playerVisited,setPlayerVisited] = useState(!dm);
  const [drawer,setDrawer] = useState(()=>read('dm_current_drawer','adventure'));
  const phase = phaseFor(drawer) || 'Explore';
  const playerPane = useRef(null);
  const dmPane = useRef(null);
  const resolvedHeroId = activeHero?.id || activeHero?.localId;
  const tabKey = 'sob:playerTab:' + resolvedHeroId;
  const [tabs,setTabs] = useState({});
  const selectedTab = tabs[tabKey] || read(tabKey,'Stats');
  const heroPage = heroTabs.includes(selectedTab);
  const playPage = ['Town','Adventure'].includes(selectedTab);
  const current = dm ? phase : heroPage ? 'Hero' : playPage ? 'Play' : selectedTab;
  const playNotice = playPage && (selectedTab==='Adventure') !== state.active;
  const [picker,setPicker] = useState('');
  const [saved,setSaved] = useState(null);
  const [morePage,setMorePage] = useState('');
  function selectTab(tab) {
    setSaved(null);
    setLevelChart(false);
    if (tab!=='More') setMorePage('');
    if (tab==='Stats') setDiceMode(read('sob_rollMode','auto'));
    setTabs(prev=>({...prev,[tabKey]:tab}));
    remember(tabKey,tab);
  }
  function switchSide(next) {
    setSaved(null);
    if (next) setVisited(true);
    else setPlayerVisited(true);
    setDM(next);
    remember('sob:side',next?'DM':'Hero');
  }
  function setMode(value) {
    changeMode(value);
    remember('sob:deviceMode',value);
    if (startDM) window.history.replaceState(window.history.state,'','/');
    switchSide(value==='Both' ? dm : value==='DM');
  }
  function navigate(name) {
    if (dm) {
      if (name==='Explore') setDrawer(state.active && state.mission ? 'map' : 'adventure');
      else if (phase!==name) setDrawer(phases[name][0]);
    } else if (name==='Play') {
      selectTab(state.active ? 'Adventure' : 'Town');
    } else selectTab(name==='Hero' ? 'Stats' : name);
  }
  // Only store destinations. Back must never replay a roll or restore a save.
  const route = JSON.stringify([dm,dm?drawer:selectedTab,!dm && selectedTab==='More'?morePage:'']);
  const lastScope = useRef('');
  const scope = mode+'-'+resolvedHeroId;
  useLayoutEffect(()=>{
    const state = window.history.state;
    if (lastScope.current!==scope) {
      window.history.replaceState({...state,sobView:route},'');
      lastScope.current=scope;
    } else if (state?.sobView!==route) {
      window.history.pushState({...state,sobView:route},'');
    }
  },[route,scope]);
  useLayoutEffect(()=>{
    function back(event) {
      const entry=event.state?.sobView;
      if (!entry) return;
      const modal=Array.from(document.querySelectorAll('dialog[open]')).at(-1);
      if (modal) {
        // Desktop Back may bypass the native mobile dialog close request.
        window.history.pushState({...event.state,sobView:route},'');
        if (modal.requestClose) modal.requestClose();
        else if (modal.dispatchEvent(new Event('cancel',{cancelable:true}))) modal.close();
        return;
      }
      const [toDM,destination,section]=JSON.parse(entry);
      if (mode!=='Both' && toDM!==dm) return;
      if (toDM) setDrawer(destination);
      else {
        selectTab(destination);
        setMorePage(section);
      }
      if (dm!==toDM) switchSide(toDM);
    }
    window.addEventListener('popstate',back);
    return ()=>window.removeEventListener('popstate',back);
  });
  useLayoutEffect(()=>{playerPane.current?.scrollTo(0,0);},[tabKey,selectedTab,morePage]);
  useLayoutEffect(()=>{dmPane.current?.scrollTo(0,0);},[drawer]);


  const updateHeroEverywhere = changes => updateHero(resolvedHeroId,changes);
  const {groups,turn} = field;
  const won = victory(groups);
  const active = posse.filter(h=>(h.rosterStatus || 'active')==='active');
  const actor = groups.length && !won ? buildTurnOrder(active,groups,turn.excluded || {},turn.round)
    .find(entry=>!turn.done.includes(entry.id)) : null;
  // Markers that hurt at the start of an Activation come before anything else. The DM resolves them.
  const burning = actor?.type==='hero' && !turn.resolved?.[field.fightId+':'+turn.round+':'+actor.id] &&
    getAllMarkers(actor.hero).filter(m=>m.definition.applyAtActivation).map(m=>m.definition.name).join(', ');
  function suggest() {
    if (!dm && playNotice) return [state.active?'Adventure started · Open the map':'Open town',()=>navigate('Play')];
    if (dm && won && !['results','loot','battle'].includes(drawer)) return ['Victory · Review rewards',()=>setDrawer('results')];
    if (dm && won && drawer==='results' && field.rewards && field.loot.some(c=>!c.claimedBy))
      return ['Distribute loot',()=>setDrawer('loot')];
    if (dm && won && drawer==='loot' && !field.rewards)
      return ['Review fight rewards',()=>setDrawer('results')];
    if (dm && !groups.length && !state.active && state.mission?.arrival && drawer!=='loot' && field.loot.some(c=>!c.claimedBy)) return ['Loot to hand out',()=>setDrawer('loot')];
    if (actor) {
      if (dm && field.attacks?.[actor.id] && drawer!=='battle')
        return [actor.name+' · Roll damage',()=>setDrawer('battle')];
      if (actor.type==='hero' && dm && mode==='Both' && actor.id===resolvedHeroId)
        return [actor.name+' · View hero',()=>{selectTab('Stats');switchSide(false);}];
      if (dm && drawer==='battle') return null;
      if (actor.type==='enemy' && (dm || mode==='Both') && (!dm || drawer!=='enemies'))
        return [actor.name+' · View combat',()=>{setDrawer('battle');switchSide(true);}];
      if (dm && drawer!=='initiative') return [actor.name+' · View turn',()=>setDrawer('battle')];
    }
    if (dm && groups.length && !won && !actor && drawer!=='battle')
      return ['Review turn order',()=>setDrawer('battle')];
    if (dm && !groups.length) {
      const step = exploreStep(state,drawer);
      if (step) return [step[0],()=>setDrawer(step[1])];
    }
    return null;
  }
  const next = suggest();
  const light = lanternHolder(state,active);
  const holdsLantern = !!light && (light.id || light.localId)===resolvedHeroId;

  // A first hero arriving from another device must not unmount an open draft.
  const [creating, setCreating] = useState(false);
  function created(hero) {
    setPicker('');
    setSaved({id:hero.id,name:hero.name});
  }
  const heroName = <button className="hero-picker" aria-haspopup="dialog" onClick={()=>setPicker('list')}>
    {activeHero?.name || 'Unnamed hero'} <span aria-hidden="true">▾</span>
    {selectedTab==='Stats' && <small>{(activeHero?.heroClass || 'Hero')
      .replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^USMarshal$/,'US Marshal')}</small>}
  </button>;
  if ((!activeHero || creating) && !dm) return <div className="max-w-lg mx-auto bg-amber-50 p-6 text-center">
    {!creating && named && <div className="campaign-landscape">{campaign.name}</div>}
    <p className="font-bold mb-4">{posse.length ? 'Choose a hero' : 'Start your posse'}</p>
    <HeroSelector autoSelectFirst={!choosingHero()} onCreated={created} placeholder="Choose a hero…" creating={creating} onCreatingChange={setCreating} />
    {!creating && <Campaigns held={!!heldHits.length}/>}
    <RecoveryPanel />
    <button className="btn mt-4" onClick={()=>setMode('DM')}>Open DM mode</button>
  </div>;

  return <div className={'tracker'+(fullWidth?' full':'')}>
    <TopBar held={!!heldHits.length} {...{mode,setMode,dm,switchSide,setUndoSlot}}>
      {(actor || state.active) && <div className="turn-slot">
        {(dm ? actor?.type==='enemy' : actor?.type==='hero' && actor.id===resolvedHeroId)
          ? <React.Suspense fallback="Your turn"><TurnControl headerActor={actor} posse={active} combatGroups={groups} diceMode={diceMode}/></React.Suspense>
          : <span title={actor?.name}>{actor?.name || 'Turn '+state.turn}</span>}
      </div>}
    </TopBar>
    <div className="status-line" aria-label="Shared status">
      <SyncIndicator roster={rosterStatus} track={trackStatus} battle={battleStatus} mode={battleMode}
        saveError={saveError} battleError={battleMode==='blocked'||battleError?.startsWith('Battlefield save failed')?battleError:''}/>
      {!state.active && (named?<Campaigns compact held={!!heldHits.length}/>:<span>{world}</span>)}
      {state.active ? <><span>Depth {shortSpace(state.depth, state.trackLength)}</span><span>Darkness {shortSpace(state.darkness, state.trackLength)}</span>
        <span>{state.mission?.goal==='clues' ? 'Clues '+state.mission.clues+'/'+state.mission.target : 'Turn '+state.turn}</span></>
        : <span>{state.mission?.arrival ? 'In town' : 'Between adventures'}</span>}
      <PendingActions {...{dm,active,state,field,heldHits}} hero={activeHero} go={target=>{
        if (target==='vote') voteButton.current?.click();
        else if (dm) setDrawer(target);
        else selectTab(target);
      }}/>
    </div>
    <EncounterPrompt buttonRef={voteButton} posse={active} mine={resolvedHeroId} hidden={dm} />
    <KnockedOut posse={active} mine={resolvedHeroId} dm={dm || mode==='Both'} manual={diceMode==='manual'} />
    {state.active && holdsLantern && !dm && <LanternDuty posse={active} manual={diceMode==='manual'} />}
    <div className="tracker-body">
      <main className="tracker-pane" ref={playerPane} aria-hidden={dm} inert={dm?'':undefined}>
        {activeHero && playerVisited && <div style={paneStyle} className={scale<1?'scaled-down':undefined}>
          <HeroBattleReport hero={activeHero} {...{field,actor,won,state,burning}}/>
          {selectedTab==='Stats' ? <div className="hero-heading">
            <h1>{heroName}
              {state.active && holdsLantern && <LanternMark/>}</h1>
            <span className="hero-detail" ref={setDetailSlot}/>
            <select aria-label="Hero dice mode" value={diceMode} onChange={event=>{
              setDiceMode(event.target.value);
              remember('sob_rollMode',event.target.value);
            }}>
              <option value="auto">Dice: Auto</option>
              <option value="manual">Dice: Manual</option>
            </select>
          </div> : <h1 className="hero-name">{heroName}</h1>}
          {picker && <HeroSheet key={picker} title={picker==='list'?'Choose a hero':'Create new hero'} close={()=>setPicker('')}>
            {picker==='create' ? <CreateHero onCreate={created} onCancel={()=>setPicker('')}/> :
              <div className="hero-choices">
                {active.map(h=>{
                  const id=h.id || h.localId;
                  return <button key={id} aria-pressed={id===resolvedHeroId} onClick={()=>{
                    setActiveHeroId(id);
                    setPicker('');
                    setSaved(null);
                  }}>{id===resolvedHeroId && '✓ '}{h.name || 'Unnamed hero'} · {h.heroClass || 'Hero'}</button>;
                })}
                <button className="btn btn-primary" onClick={()=>setPicker('create')}>Create new hero</button>
                <button onClick={()=>{setPicker('');selectTab('Posse');}}>Manage posse</button>
              </div>}
          </HeroSheet>}
          {saved && saved.id===resolvedHeroId && <div className="hero-saved" role="status">
            <strong>{saved.name} saved</strong>
            {selectedTab!=='Stats' && <button className="btn" onClick={()=>selectTab('Stats')}>View {saved.name}</button>}
            <button aria-label="Dismiss confirmation" onClick={()=>setSaved(null)}>×</button>
          </div>}
          {heroPage && <nav className="subnav" aria-label="Hero sections">{heroTabs.map(t=>
            <button key={t} aria-current={selectedTab===t?'page':undefined} onClick={()=>selectTab(t)}>{t}</button>)}</nav>}
          <React.Suspense fallback={<p role="status">Loading…</p>}>
          {selectedTab==='Adventure' && (state.active ? <AdventureTrackView /> : <p>The Adventure is over. Tap Town below.</p>)}
          {selectedTab==='Town' && !state.active && state.overland?.party && <AdventureTrackView />}
        {state.active && active.some(h=>(h.id || h.localId)===resolvedHeroId) && ['Stats','Adventure'].includes(selectedTab) &&
          <PlayerSearch key={state.mission?.id+':'+resolvedHeroId} hero={activeHero} party={active} fighting={!!groups.length && !won} manual={diceMode==='manual'}/>}
        {selectedTab === 'Stats' && activeHero && <CardCheck key={'card-'+resolvedHeroId} hero={activeHero} />}
        {selectedTab === 'Stats' && (
          <StatsTab key={resolvedHeroId} diceMode={diceMode}
            undoSlot={!dm ? undoSlot : null} detailSlot={detailSlot}
            levelUp={()=>{selectTab('Upgrade');setLevelChart(true);}}
            heldHits={heldHits.filter(hit=>hit.heroId===resolvedHeroId)}
            setHeldHits={setHeldHits}
          />
        )}
        {selectedTab === 'Stats' && <HeroMap heroId={resolvedHeroId} open={()=>selectTab('Adventure')} />}
        {selectedTab === 'Stats' && setupFor(activeHero?.heroClass) && <PackPages group={packName(activeHero.heroClass)}/>}
        {selectedTab === 'Stats' && campClass(activeHero?.heroClass) && <PackPages group="Trederran Strike Team"/>}
        {selectedTab === 'Stats' && activeHero && <HeroFaction key={'faction-'+resolvedHeroId} hero={activeHero} />}
        {selectedTab === 'Stats' && <HeroDeck key={'deck-'+resolvedHeroId} hero={activeHero} diceMode={diceMode} />}
        {selectedTab === 'Stats' && <HeroAllies key={'allies-'+resolvedHeroId} hero={activeHero} diceMode={diceMode} />}
        {selectedTab === 'Stats' && activeHero && <HeroCampTokens key={'tokens-'+resolvedHeroId} hero={activeHero} />}
        {selectedTab === 'Stats' && <OnceTracker hero={activeHero} />}

        {selectedTab === 'Gear' && (
          <GearTab
            hero={activeHero}
            updateHero={updateHeroEverywhere}
          />
        )}

        {selectedTab==='Town' && !state.active && <HeroAllies key={resolvedHeroId} hero={activeHero} source="town"/>}
        {selectedTab==='More' && !morePage && <HeroAllies key={resolvedHeroId} hero={activeHero} source="card"/>}
        {selectedTab === 'Town' && (
          <TownTab heroId={resolvedHeroId} diceMode={diceMode}
            changeDice={v=>{setDiceMode(v);remember('sob_rollMode',v);}} />
        )}

        {selectedTab === 'Upgrade' && (
          <UpgradeTab showChart={levelChart} hero={activeHero} updateHero={updateHeroEverywhere} />
        )}

        {selectedTab === 'Conditions' && (
          <ConditionsTab hero={activeHero} />
        )}

        {selectedTab === 'Posse' && <PosseTab createHero={()=>setPicker('create')} />}

        {selectedTab === 'More' && (
          <MiscTab held={!!heldHits.length} onCreated={created} page={morePage} setPage={setMorePage} />
        )}


          </React.Suspense>
        </div>}
      </main>
      {visited && <main className={'tracker-pane'+(drawer==='battle'?' battle-pane':'')} ref={dmPane} aria-hidden={!dm} inert={!dm?'':undefined}>
        <React.Suspense fallback={<p role="status">Loading…</p>}>
          <div style={paneStyle} className={scale<1?'scaled-down':undefined}>
            <DMTab held={!!heldHits.length} diceMode={diceMode} changeDice={v=>{setDiceMode(v);remember('sob_rollMode',v);}} currentDrawer={drawer} setCurrentDrawer={setDrawer} phase={phase} undoSlot={dm ? undoSlot : null} />
          </div>
        </React.Suspense>
      </main>}
    </div>
    {next && <button className="next-step" onClick={next[1]}>{next[0]} →</button>}
    <BottomBar playAs={state.active ? 'Map' : 'Town'} {...{dm,current,navigate}}/>
  </div>;
}
