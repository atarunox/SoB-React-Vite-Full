import DeckLoading from '../components/DeckLoading';
import {useSharedDeck} from './useSharedDeck';
import {mergeDecks} from '../utils/deckMerge';
import {campaignStorage} from '../utils/campaignStorage.js';
import { useBattlefield } from './useBattlefield';
import React, { useState, createContext, useContext, useEffect } from "react";
import { GROWING_DREAD_CARDS } from "../data/growingDreadCards";
import { DARKNESS_CARDS } from "../data/darknessCards";
import { fullDeck } from "../data/deckCopies";

const CombatContext = createContext();
const LS_KEY = "sob_combat_state_v4";

function shuffle(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function CombatProvider({ children }) {
  // --- Standard state ---
  const battle = useBattlefield();
  const [legacyGroups] = useState(() => {
    try { return JSON.parse(campaignStorage.getItem(LS_KEY))?.combatGroups; }
    catch { return undefined; }
  });
  const { field: { groups:combatGroups }, setCombatGroups } = battle;
  const [darkness, setDarkness] = useState(() => {
    try { const data = campaignStorage.getItem(LS_KEY); return data ? JSON.parse(data).darkness : []; } catch { return []; }
  });
  const [growingDread, setGrowingDread] = useState(() => {
    try { const data = campaignStorage.getItem(LS_KEY); return data ? JSON.parse(data).growingDread : []; } catch { return []; }
  });

  // --- Growing Dread persistent state ---
  const [growingDreadDeck, setGrowingDreadDeck] = useState(() => {
    try {
      const data = campaignStorage.getItem(LS_KEY);
      return data ? JSON.parse(data).growingDreadDeck : shuffle(fullDeck(GROWING_DREAD_CARDS));
    } catch { return shuffle(fullDeck(GROWING_DREAD_CARDS)); }
  });
  const [growingDreadHand, setGrowingDreadHand] = useState(() => {
    try { const data = campaignStorage.getItem(LS_KEY); return data ? JSON.parse(data).growingDreadHand ?? [] : []; } catch { return []; }
  });
  const [growingDreadActive, setGrowingDreadActive] = useState(() => {
    try { const data = campaignStorage.getItem(LS_KEY); return data ? JSON.parse(data).growingDreadActive ?? [] : []; } catch { return []; }
  });

  // --- DM Hand (persistent card tray) ---
  const [dmHand, setDmHand] = useState(() => {
    try { const data = campaignStorage.getItem(LS_KEY); return data ? JSON.parse(data).dmHand ?? [] : []; } catch { return []; }
  });

  // --- Darkness persistent state ---
  const [darknessDeck, setDarknessDeck] = useState(() => {
    try {
      const data = campaignStorage.getItem(LS_KEY);
      return data ? JSON.parse(data).darknessDeck : shuffle(fullDeck(DARKNESS_CARDS));
    } catch { return shuffle(fullDeck(DARKNESS_CARDS)); }
  });
  const [darknessHeld, setDarknessHeld] = useState(() => {
    try { const data = campaignStorage.getItem(LS_KEY); return data ? JSON.parse(data).darknessHeld ?? [] : []; } catch { return []; }
  });
  const [darknessActive, setDarknessActive] = useState(() => {
    try { const data = campaignStorage.getItem(LS_KEY); return data ? JSON.parse(data).darknessActive ?? [] : []; } catch { return []; }
  });

  const [darknessCurrent,setDarknessCurrent]=useState(()=>{try{return JSON.parse(campaignStorage.getItem(LS_KEY))?.darknessCurrent||null;}catch{return null;}});
  const [darknessQueue,setDarknessQueue]=useState(()=>{try{return JSON.parse(campaignStorage.getItem(LS_KEY))?.darknessQueue||[];}catch{return [];}});
  const [drawers,setDrawers]=useState(()=>{try{return JSON.parse(campaignStorage.getItem(LS_KEY))?.drawers||{};}catch{return {};}});
  const cards={drawers,darkness,growingDread,growingDreadDeck,growingDreadHand,growingDreadActive,darknessDeck,darknessHeld,darknessActive,dmHand,darknessCurrent,darknessQueue};
  const previous=React.useRef(cards);
  const hands=useSharedDeck('hands',cards,data=>{
    previous.current=data;
    setDrawers(data.drawers||{});
    setDarkness(data.darkness);setGrowingDread(data.growingDread);
    setGrowingDreadDeck(data.growingDreadDeck);setGrowingDreadHand(data.growingDreadHand);setGrowingDreadActive(data.growingDreadActive);
    setDarknessDeck(data.darknessDeck);setDarknessHeld(data.darknessHeld);setDarknessActive(data.darknessActive);
    setDmHand(data.dmHand);setDarknessCurrent(data.darknessCurrent);setDarknessQueue(data.darknessQueue);
  },mergeDecks);
  const [handError,setHandError]=useState(false);
  // --- Persist all relevant state ---
  useEffect(() => {
    const before=previous.current;
    previous.current=cards;
    if(JSON.stringify(before)!==JSON.stringify(cards))hands.save(before,cards);
    try {
      campaignStorage.setItem(LS_KEY,JSON.stringify({combatGroups:legacyGroups,...cards}));
      setHandError(false);
    } catch { setHandError(true); }
  }, [
    darkness, growingDread,
    growingDreadDeck, growingDreadHand, growingDreadActive,
    darknessDeck, darknessHeld, darknessActive, dmHand, darknessCurrent, darknessQueue, drawers
  ]);

  // --- DM Hand utilities ---
  const addToHand = (card) => setDmHand((prev) => [
    ...prev, { ...card, _handId: Date.now().toString() + Math.random().toString(36).slice(2, 6) }
  ]);
  const removeFromHand = (handId) => setDmHand((prev) => prev.filter((c) => c._handId !== handId));
  const updateHandCard = (handId, updates) => setDmHand((prev) =>
    prev.map((c) => c._handId === handId ? { ...c, ...updates } : c)
  );
  const clearHand = () => setDmHand([]);

  // --- Utilities for groups, modifiers, etc. (as before) ---
  const addGroup = (group) => setCombatGroups((prev) => [
    ...prev, { ...group, id: Date.now().toString(), modifiers: [], manualExtraElite: 0 }
  ]);
  const removeGroup = (id) => setCombatGroups((prev) => prev.filter((g) => g.id !== id));
  const clearCombat = () => setCombatGroups([]);

  return (
    <CombatContext.Provider value={{
      drawers,setDrawers,battle, handError, darknessCurrent,setDarknessCurrent,darknessQueue,setDarknessQueue,
      combatGroups, setCombatGroups, addGroup, removeGroup, clearCombat,
      darkness, setDarkness, growingDread, setGrowingDread,
      // New: Growing Dread full persistent state
      growingDreadDeck, setGrowingDreadDeck,
      growingDreadHand, setGrowingDreadHand,
      growingDreadActive, setGrowingDreadActive,
      // New: Darkness full persistent state
      darknessDeck, setDarknessDeck,
      darknessHeld, setDarknessHeld,
      darknessActive, setDarknessActive,
      // DM Hand
      dmHand, setDmHand, addToHand, removeFromHand, updateHandCard, clearHand,
    }}>
      {handError && <p role="alert">Could not save the DM hand and decks. Free device storage before switching.</p>}
      {battle.error && <div role="alert" className="bg-red-50 text-red-900 p-3">{battle.error}
        <button className="btn ml-2" onClick={battle.dismiss}>Dismiss</button></div>}
      <DeckLoading sync={hands}>{children}</DeckLoading>
    </CombatContext.Provider>
  );
}

export function useCombatState() {
  return useContext(CombatContext);
}

// Persist only after an action. Opening a second screen must never shuffle a saved pile.
export function useDrawer(id,create,inputs){
  const [standalone,update]=useState({});
  const {drawers,setDrawers}=useCombatState()||{drawers:standalone,setDrawers:update};
  const initial=React.useMemo(create,[id,...inputs]);
  const value=drawers[id]||initial;
  function field(key){
    return [value[key],change=>setDrawers(all=>{
      const current=all[id]||initial;
      const next=typeof change==='function'?change(current[key]):change;
      return {...all,[id]:{...current,[key]:next}};
    })];
  }
  return field;
}
