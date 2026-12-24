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
