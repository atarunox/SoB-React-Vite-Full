import KeywordHelp from '../components/KeywordHelp';
import Campaigns from '../components/Campaigns';
import React, {useRef} from 'react';
import {useUIScale} from '../context/UIScaleContext';

export const phases = {
  Explore:['adventure','map','encounters','darkness','growingDread','depthEvents','hexcrawl'],
  Combat:['battle','initiative','enemies'],
  Rewards:['results','loot','items','trade'],
  Town:['townPhase','upkeep'],
  Tools:['players','itemGen','charts','scan','library','options'],
};
export const phaseFor = id => Object.keys(phases).find(k=>phases[k].includes(id));
export const heroTabs = ['Stats','Upgrade','Conditions'];
export const playerTabs = ['Hero','Gear','Play','Posse','More'];
const paths = {
  Hero:'M2 14q10 5 20 0l-1 3q-9 5-18 0z M5 14l2-9 5 2 5-2 2 9 M6 11h12',
  Gear:'M5 21V9a7 7 0 0 1 14 0v12z M8 21v-8h8v8 M10 9h4 M2 13v5m20-5v5',
  Map:'M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3z M8 3v15M16 6v15',
  Posse:'M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M1 21v-2a7 6 0 0 1 14 0v2z M16 4a4 4 0 0 1 0 7m1 3q6 0 6 7h-5',
  More:'M4 12h1m6 0h1m6 0h1',
  Explore:'M12 2a10 10 0 1 0 .01 0 M16 8l-3 5-5 3 3-5z M12 1v3m0 16v3',
  Combat:'M21 3l-5 1L3 21M4 15l5 5 M3 3l5 1 13 17M15 20l5-5',
  Rewards:'M2 10q0-6 4-6h12q4 0 4 6v10H2z M2 11h20M10 11v4h4v-4M6 5v15m12-15v15',
  Town:'M2 10l3-6h14l3 6q-2 4-5 0-2 4-5 0-2 4-5 0-3 4-5 0 M4 12v9h16v-9M10 21v-6h4v6',
  Tools:'M21 7a6 6 0 0 1-8 6l-8 8-3-3 8-8a6 6 0 0 1 7-8l-4 5 3 3z',
};

// Kabuto helmet and torii gate for the Fortress navigation.
const fortressIcons = {
  Hero:'M5 13a7 7 0 0 1 14 0M3 14q9-3 18 0M12 11Q5 9 3 2q0 9 9 9 9 0 9-9-2 7-9 9M5 14l-2 6 6-2m10-4 2 6-6-2M8 15l1 5 3 2 3-2 1-5',
  Town:'M2 3Q12 6 22 3L20 6Q12 8 4 6ZM3 11h18M7 7l-1 14m11-14 1 14M12 7v4M4 21h4m8 0h4',
};

// `playAs` is what the middle player button opens: 'Map' during an Adventure, 'Town' in between.
export function BottomBar({dm, current, navigate, playAs='Town'}) {
  return <footer className="tracker-footer">
    <nav className="phase-nav" aria-label={dm ? 'DM navigation' : 'Player navigation'}>
      {(dm ? Object.keys(phases) : playerTabs).map(name =>
        <button key={name} aria-current={current===name ? 'page' : undefined} onClick={()=>navigate(name)}>
          <NavIcon name={name==='Play' ? playAs : name}/>
          {name==='Play' ? playAs : name}
        </button>)}
    </nav>
  </footer>;
}

function NavIcon({name}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d={paths[name]} strokeWidth={name==='More'?4:2}/>
    {fortressIcons[name] && <path className="fortress-icon" d={fortressIcons[name]} strokeWidth="1.65"/>}
  </svg>;
}

export function TopBar({children,held,mode, setMode, dm, switchSide, setUndoSlot}) {
  const settings = useRef(null);
  const {fontSize,setFontSize} = useUIScale();
  return <header className="topbar">
    {mode==='Both' && <div className="switch" role="group" aria-label="Switch view">
      <button aria-pressed={!dm} onClick={()=>switchSide(false)}>Hero</button>
      <button aria-pressed={dm} onClick={()=>switchSide(true)}>DM</button>
    </div>}
    <button aria-label="Device settings" aria-haspopup="dialog" onClick={()=>settings.current.showModal()}><span aria-hidden="true">⚙ </span><span className="mode-name">{mode}</span> ▾</button>
    <dialog className="device-settings" ref={settings} aria-label="Device settings">
      <h2>On this device</h2>
      <fieldset>
        <legend>Mode</legend>
        {['Player','DM','Both'].map(m=>
          <button key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{m}</button>)}
      </fieldset>
      <fieldset>
        <legend>Text size</legend>
        {Object.entries({sm:'Small',md:'Normal',lg:'Large'}).map(([size,label])=>
          <button key={size} aria-pressed={fontSize===size} onClick={()=>setFontSize(size)}>{label}</button>)}
      </fieldset>
      <Campaigns held={held} beforeOpen={()=>settings.current.close()}/>
      <button className="btn btn-primary w-full" onClick={()=>settings.current.close()}>Done</button>
    </dialog>
    <KeywordHelp />
    <div className="fortress-landscape" aria-hidden="true"/>
    {children}
    <div className="undo-slot" ref={setUndoSlot}>
      <button className="undo-empty" title="No undo available for this screen" disabled>↶ Undo</button>
    </div>
  </header>;
}
