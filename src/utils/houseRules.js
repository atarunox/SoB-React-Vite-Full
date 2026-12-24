// src/utils/houseRules.js
// DM house-rule settings: persisted locally, read by game logic and the Options
// panel. Non-React helpers (getHouseRules / setHouseRule) for engine modules;
// useHouseRules() hook for components.
import { useEffect, useState } from 'react';

const LS_KEY = 'sob:houseRules';
const EVT = 'sob:houseRulesChanged';

export const DEFAULT_HOUSE_RULES = {
  // Town location events: apply to every hero at that location ('building', RAW)
  // or only the visiting/active hero ('individual', house rule).
  townEventScope: 'building',
  // Grit at the start of a Mission: 1 regardless of max ('one', RAW) or each
  // hero's full max Grit ('max', house rule).
  startingGrit: 'one',

  // Hexcrawl mode (fan-made overland campaign layer). Off by default; when on,
  // the DM gets a Hexcrawl panel. Settings below are customizable.
  hexEnabled: false,
  hexMoveMounted: 6,      // Movement when everyone is mounted
  hexMoveFoot: 5,         // Movement when anyone is on foot
  hexEncMounted: 1,       // d8 <= this triggers a Wilderness Encounter (mounted)
  hexEncFoot: 2,          // d8 <= this triggers a Wilderness Encounter (on foot)
  hexNoFullHeal: true,    // no full heal at end of Adventure under Hexcrawl
  hexAdvEncounters: false, // Advanced Encounters (tile's named encounter, uncancellable)
};

export function getHouseRules() {
  try {
    return { ...DEFAULT_HOUSE_RULES, ...JSON.parse(localStorage.getItem(LS_KEY) || '{}') };
  } catch {
    return { ...DEFAULT_HOUSE_RULES };
  }
}

export function setHouseRule(key, value) {
  const next = { ...getHouseRules(), [key]: value };
  try { localStorage.setItem(LS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  try { window.dispatchEvent(new Event(EVT)); } catch { /* ignore */ }
  return next;
}

export function useHouseRules() {
  const [rules, setRules] = useState(getHouseRules);
  useEffect(() => {
    const refresh = () => setRules(getHouseRules());
    window.addEventListener(EVT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(EVT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return rules;
}
