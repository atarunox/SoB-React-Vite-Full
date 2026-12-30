// src/screens/HeroScreen.jsx
import OnceTracker from '../components/OnceTracker';
import EncounterPrompt from '../components/EncounterPrompt';
import KnockedOut from '../components/KnockedOut';
import HeroDeck from '../components/HeroDeck';
import HeroFaction from '../components/HeroFaction';
import HeroAllies from '../components/HeroAllies';
import { shortSpace } from '../utils/depthTrack';
import { getAllMarkers } from '../utils/statusMarkers';
import React, { useState, useRef, useLayoutEffect } from 'react';
import { usePosse } from '../context/PosseContext';
import { useHero } from '../context/HeroContext';

import StatsTab from '../components/StatsTab';
import GearTab from '../components/GearTab';
const UpgradeTab = React.lazy(() => import('../components/UpgradeTab'));
const TownTab = React.lazy(() => import('../components/TownTab/index.jsx'));
import ConditionsTab from '../components/ConditionsTab';
const DMTab = React.lazy(() => import('../components/DM/DMTab'));
const MiscTab = React.lazy(() => import('../components/MiscTab'));
import PosseTab from '../components/PosseTab';
import RecoveryPanel from '../components/RecoveryPanel';
import HeroSheet from '../components/HeroSheet';
import CreateHero from '../components/CreateHero';
import HeroSelector from '../components/HeroSelector';
const AdventureTrackView = React.lazy(()=>import('../components/AdventureTrackView'));
import CardCheck from '../components/CardCheck';
import HeroMap from '../components/HeroMap';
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
  try {return localStorage.getItem(key) || fallback;} catch {return fallback;}
}
function remember(key, value) {
  try {localStorage.setItem(key,value);} catch {}
}

export default function HeroScreen({startDM=false}) {
  const {posse,setActiveHeroId,connection:rosterStatus,saveError} = usePosse();
  const {hero:activeHero,updateHero} = useHero();
  const {state,connection:trackStatus} = useAdventure();
  const {battle:{field,connection:battleStatus,mode:battleMode}} = useCombatState();
  const statuses = [trackStatus,rosterStatus,battleStatus];
  const sync = saveError || battleMode==='blocked' ? 'Check sync' :
    battleMode==='local' ? 'Local' :
    ['Check sync','Waiting for server','Connecting','Saving'].find(s=>statuses.includes(s)) || 'Live';
  const {world} = useWorld();
  const {scale,fullWidth} = useUIScale();
  // CSS zoom scales hit areas too. Keep a physical 44px minimum when shrinking.
  const paneStyle = {zoom:scale,'--tap':Math.ceil(44/Math.min(1,scale))+'px'};
  const [diceMode,setDiceMode] = useState(()=>read('sob_rollMode','auto'));
  // Unresolved tabletop hits are transient, independent of synced hero data.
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
    if (dm && won && drawer==='results' && field.loot.some(c=>!c.claimedBy))
      return ['Distribute loot',()=>setDrawer('loot')];
    if (dm && !groups.length && drawer!=='loot' && field.loot.some(c=>!c.claimedBy)) return ['Loot to hand out',()=>setDrawer('loot')];
    if (actor) {
      if (actor.type==='hero' && dm && mode==='Both' && actor.id===resolvedHeroId)
        return [actor.name+' · View hero',()=>{selectTab('Stats');switchSide(false);}];
      if (dm && drawer==='battle') return null;
      if (actor.type==='enemy' && (dm || mode==='Both') && (!dm || drawer!=='enemies'))
        return [actor.name+' · View enemies',()=>{setDrawer('enemies');switchSide(true);}];
      if (dm && drawer!=='initiative') return [actor.name+' · View turn',()=>setDrawer('initiative')];
    }
    if (dm && !groups.length && state.active && drawer!=='adventure' && !(state.mission && ['map','encounters'].includes(drawer)))
      return state.mission?.pending?.card ? ['Resume encounter',()=>setDrawer('encounters')] :
        ['Resume adventure',()=>navigate('Explore')];
    if (dm && !state.active && state.mission?.arrival && drawer!=='townPhase')
      return ['Open Town Phase',()=>setDrawer('townPhase')];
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
    <p className="font-bold mb-4">{posse.length ? 'Choose a hero' : 'Start your posse'}</p>
    <HeroSelector onCreated={created} placeholder="Choose a hero…" creating={creating} onCreatingChange={setCreating} />
    <RecoveryPanel />
    <button className="btn mt-4" onClick={()=>setMode('DM')}>Open DM mode</button>
  </div>;

  return <div className={'tracker'+(fullWidth?' full':'')}>
    <TopBar {...{mode,setMode,dm,switchSide,setUndoSlot}} />
    <div className="status-line" aria-label="Shared status">
      <span className="sync-status" data-sync={sync} aria-live="polite">{sync}</span>
      {!state.active && <span>{world}</span>}
      {state.active ? <><span>Depth {shortSpace(state.depth, state.trackLength)}</span><span>Darkness {shortSpace(state.darkness, state.trackLength)}</span>
        <span>{state.mission?.goal==='clues' ? 'Clues '+state.mission.clues+'/'+state.mission.target : 'Turn '+state.turn}</span></>
        : <span>{state.mission?.arrival ? 'In town' : 'Between adventures'}</span>}
    </div>
    {!dm && mode==='Player' && actor && <button className={'fight-strip'+(actor.id===resolvedHeroId?' mine':'')} aria-live="polite" onClick={()=>selectTab('Stats')}>
      <span>Fight · Round {turn.round}</span>
      <b>{actor.id===resolvedHeroId ? 'Your turn'+(burning ? ' · '+burning+' first' : '') : actor.name+(actor.type==='enemy' ? ' attack' : "'s turn")}</b></button>}
    <EncounterPrompt posse={active} mine={resolvedHeroId} hidden={dm} />
    <KnockedOut posse={active} mine={resolvedHeroId} dm={dm || mode==='Both'} manual={diceMode==='manual'} />
    <div className="tracker-body">
      <main className="tracker-pane" ref={playerPane} aria-hidden={dm} inert={dm?'':undefined}>
        {activeHero && playerVisited && <div style={paneStyle} className={scale<1?'scaled-down':undefined}>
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
        {selectedTab === 'Stats' && activeHero && <HeroFaction key={'faction-'+resolvedHeroId} hero={activeHero} />}
        {selectedTab === 'Stats' && <HeroDeck key={'deck-'+resolvedHeroId} hero={activeHero} diceMode={diceMode} />}
        {selectedTab === 'Stats' && <HeroAllies key={'allies-'+resolvedHeroId} hero={activeHero} diceMode={diceMode} />}
        {selectedTab === 'Stats' && <OnceTracker hero={activeHero} />}

        {selectedTab === 'Gear' && (
          <GearTab
            hero={activeHero}
            updateHero={updateHeroEverywhere}
          />
        )}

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
          <MiscTab onCreated={created} page={morePage} setPage={setMorePage} />
        )}


          </React.Suspense>
        </div>}
      </main>
      {visited && <main className={'tracker-pane'+(drawer==='battle'?' battle-pane':'')} ref={dmPane} aria-hidden={!dm} inert={!dm?'':undefined}>
        <React.Suspense fallback={<p role="status">Loading…</p>}>
          <div style={paneStyle} className={scale<1?'scaled-down':undefined}>
            <DMTab diceMode={diceMode} changeDice={v=>{setDiceMode(v);remember('sob_rollMode',v);}} currentDrawer={drawer} setCurrentDrawer={setDrawer} phase={phase} undoSlot={dm ? undoSlot : null} />
          </div>
        </React.Suspense>
      </main>}
    </div>
    {next && <button className="next-step" onClick={next[1]}>{next[0]} →</button>}
    <BottomBar playAs={state.active ? 'Map' : 'Town'} {...{dm,current,navigate}}/>
  </div>;
}
