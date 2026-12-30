import { createPortal } from 'react-dom';
import { heroPool } from '../utils/heroPools';
import { deckClass, owedDraws } from '../utils/heroDecks';
// src/components/StatsTab.jsx
import { counterStep } from '../utils/heroCounter';
import React, { useRef, useState, useEffect } from 'react';
import LayoutEditor from './LayoutEditor';
import ChartNews from './ChartNews';
import { canLevelUp, nextLevelXp } from '../utils/progression';
import { isDead } from '../utils/heroConditions';
import { readLayout, movement } from '../utils/dashboardLayout.mjs';
import { ResourceBars, Supplies, HeroNumbers } from './HeroDashboard';
import IncomingHits from './IncomingHits';
import { usePosse } from '../context/PosseContext';
import { localMode } from '../firebase/firebaseConfig';
import { useHero } from '../context/HeroContext';
import HeroKeywordsPanel from './HeroKeywordsPanel';
import { useUIScale } from '../context/UIScaleContext';
import { calculateCurrentStats } from '../utils/calculateStats';

/* ------------------------------- helpers -------------------------------- */

// Title-Case normalizer (matches calculateCurrentStats’ casing tendencies)
const normalizeKey = (key = '') =>
  key
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/(?:^|\s)\S/g, (a) => a.toUpperCase());

// Loose class-name matcher (handles "Wandering Samurai" vs "WanderingSamurai")
const hasClass = (hero, needle) => {
  const cls = String(hero?.heroClass || hero?.class || '')
    .toLowerCase()
    .replace(/\s+/g, '');
  return cls === String(needle).toLowerCase().replace(/\s+/g, '');
};

const DISPLAY_LABELS = {
  Special: (hero) =>
    hasClass(hero, 'Orphan')
      ? 'Mana'
      : 'Special',
};

// Safely turn any stat value into a displayable string
function displayVal(v) {
  if (v == null) return '—';
  if (typeof v === 'object') {
    if ('value' in v && (typeof v.value === 'number' || typeof v.value === 'string')) {
      return String(v.value);
    }
    if ('toHit' in v || 'damage' in v) {
      const th = v.toHit ?? '—';
      const dmg = v.damage ?? '—';
      return `${th}+ / D${dmg}`;
    }
    return Array.isArray(v) ? v.join(', ') : '—';
  }
  return String(v);
}

// Treat empty slots as non-items
const isPlaceholder = (it) =>
  !it || it.name === 'Empty Slot' || /^empty-/i.test(String(it?.id || ''));

// numeric coerce helper
const toNum = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

// ---------- detailed table helpers ----------
const isThreshold = (v) => typeof v === 'string' && /^\d+\+$/.test(v.trim());
const parseThreshold = (v) => (isThreshold(v) ? Number(v.replace('+', '')) : null);
const fmtThreshold = (n) => (Number.isFinite(n) ? `${n}+` : '—');

// compute Total from base/gear/skills/conditions
function totalOf(base, gear, skills, conditions) {
  const g = typeof gear === 'number' ? gear : 0;
  const s = typeof skills === 'number' ? skills : 0;
  const c = typeof conditions === 'number' ? conditions : 0;

  if (isThreshold(base)) {
    const b = parseThreshold(base);
    const improved = Math.max(2, b - (g + s + c)); // lower is better
    return fmtThreshold(improved);
  }
  if (typeof base === 'number') return base + g + s + c;

  // No explicit base: if we only have deltas, show their sum (when non-zero)
  const sum = g + s + c;
  return sum ? sum : '—';
}

function handleCorruptionOverflow(hero, maxCorruption) {
  const max = Math.max(1, Number(maxCorruption) || 5);
  const cur = Number(hero.currentCorruption ?? 0);
  if (cur >= max) {
    const overflowCount = Math.floor(cur / max);
    hero.currentCorruption = cur % max;
    hero.mutations = [...(hero.mutations || [])];
    for (let i = 0; i < overflowCount; i++) {
      hero.mutations.push({ name: 'Mutation — Roll Needed' });
    }
  }
  return hero;
}

/* -------------------------- tolerant key readers -------------------------- */

// variants for a stat key to tolerate casing/spacing/alias shapes
const keyVariants = (k = '') => {
  const alias = k === 'Melee' ? 'Melee To-Hit' : k === 'Ranged' ? 'Ranged To-Hit' : k;
  const t = normalizeKey(alias); // Title Case
  const low = alias.toLowerCase();
  const tlow = t.toLowerCase();
  const nos = alias.replace(/\s+/g, '');
  const tnos = t.replace(/\s+/g, '');
  const lowNos = low.replace(/\s+/g, '');
  const tlNos = tlow.replace(/\s+/g, '');
  return [alias, t, low, tlow, nos, tnos, lowNos, tlNos];
};

// tolerant getter over plain objects
const getProp = (obj, key) => {
  if (!obj) return undefined;
  for (const v of keyVariants(key)) {
    if (obj[v] !== undefined) return obj[v];
  }
  return undefined;
};

// slugger for loose matches
const slug = (s = '') =>
  String(s).toLowerCase().replace(/[^\w+ ]+/g, '').replace(/[_\s\-]+/g, '').trim();

// SUPER tolerant bucket reader (supports {flat, thresholds, adds, mods} or arrays)
const readBucket = (bucket, key) => {
  if (!bucket) return null;

  const candidates = keyVariants(key);

  // 1) direct keys
  for (const c of candidates) if (bucket[c] != null) return bucket[c];

  // 2) nested shapes
  const nested = ['flat', 'thresholds', 'adds', 'mods', 'list', 'entries', 'values'];
  for (const nk of nested) {
    const sub = bucket[nk];
    if (!sub) continue;

    // object map
    if (!Array.isArray(sub) && typeof sub === 'object') {
      for (const c of candidates) if (sub[c] != null) return sub[c];
      const want = slug(candidates[0]);
      for (const [kk, vv] of Object.entries(sub)) {
        if (slug(kk) === want) return vv;
      }
    }

    // array of entries
    if (Array.isArray(sub)) {
      const want = slug(candidates[0]);
      for (const entry of sub) {
        if (!entry) continue;
        const ek = entry.stat ?? entry.key ?? entry.name ?? entry.k ?? entry.id;
        if (ek && slug(ek) === want) {
          return (
            entry.amount ??
            entry.value ??
            entry.delta ??
            entry.improve ?? // threshold steps
            entry
          );
        }
      }
    }
  }

  // 3) last-chance: loose match over top-level keys
  if (typeof bucket === 'object' && !Array.isArray(bucket)) {
    const want = slug(candidates[0]);
    for (const [kk, vv] of Object.entries(bucket)) {
      if (slug(kk) === want) return vv;
    }
  }

  return null;
};

// threshold resolver using tolerant readers
const resolveThresholdFromAnySource = (statKey, merged = {}, brk = {}) => {
  const THRESH = new Set([
    'Melee To-Hit',
    'Ranged To-Hit',
    'Defense',
    'Willpower',
    'Armor',
    'Spirit Armor',
  ]);

  const isThresh = THRESH.has(statKey);

  const normalizeVal = (val) => {
    if (val == null || val === '') return null;
    if (typeof val === 'object') {
      val =
        val.value ??
        val.val ??
        val.threshold ??
        val.text ??
        null;
      if (val == null) return null;
    }
    if (isThresh && typeof val === 'number') {
      return `${val}+`;
    }
    return String(val);
  };

  const vMerged = getProp(merged, statKey);
  const direct = normalizeVal(vMerged);
  if (direct != null) return direct;

  const tryFrom = (b) => {
    const v = readBucket(b, statKey);
    return normalizeVal(v);
  };

  return (
    tryFrom(brk?.base) ??
    tryFrom(brk?.gear) ??
    tryFrom(brk?.skills) ??
    tryFrom(brk?.conditions) ??
    '—'
  );
};

export default function StatsTab({diceMode,undoSlot, detailSlot, levelUp, heldHits,setHeldHits}) {
  const { hero: activeHero, updateHero } = useHero();
  const {posse,getLatestHero} = usePosse();
  const counterQueue = useRef(Promise.resolve());
  const [pendingTaps,setPendingTaps] = useState(0);
  const { statsScale } = useUIScale();

  // ---- Undo / Redo history for stat changes ----
  const MAX_UNDO = 30;
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [historyNotice, setHistoryNotice] = useState('');
  const historyBusy = useRef(false);
  // Reset stacks when switching heroes
  const heroIdRef = useRef(activeHero?.id || activeHero?.localId);
  useEffect(() => {
    const cur = activeHero?.id || activeHero?.localId;
    if (cur !== heroIdRef.current) {
      heroIdRef.current = cur;
      setHistoryNotice('');
      setUndoStack([]);
      setRedoStack([]);
    }
  }, [activeHero?.id, activeHero?.localId]);

  // IMPORTANT: pass the hero through unchanged; let calculateCurrentStats
  // handle bucketed conditions internally.
  const normalizedHero = activeHero || {};

  // signature of only REAL equipped items (placeholders count as empty)
  const gearSig = React.useMemo(
    () =>
      Object.entries(activeHero?.gear || {})
        .map(([slot, it]) => `${slot}:${isPlaceholder(it) ? '' : it?.id || ''}`)
        .sort()
        .join('|'),
    [activeHero?.gear]
  );

  // recompute totals whenever gear signature or hero changes
  const { stats: rawMergedStats = {}, breakdown = {} } = React.useMemo(
    () => calculateCurrentStats(normalizedHero || {}),
    [gearSig, activeHero?.id, activeHero?.localId, normalizedHero]
  );

  // Apply location visit buffs (e.g., Saloon "Aces and Eights" +2 Luck/Cunning)
  const visitBuffs = activeHero?.locationVisitBuffs;
  const mergedStats = React.useMemo(() => {
    if (!visitBuffs || typeof visitBuffs !== 'object') return rawMergedStats;
    const patched = { ...rawMergedStats };
    for (const [stat, val] of Object.entries(visitBuffs)) {
      const buffVal = Number(val ?? 0);
      if (buffVal > 0 && typeof patched[stat] === 'number') {
        patched[stat] = patched[stat] + buffVal;
      }
    }
    return patched;
  }, [rawMergedStats, visitBuffs]);

  const [layout,setLayout]=useState(readLayout);
  // Per-hero persistence for "Detailed Stats"
  const detailsKey =
    activeHero?.id || activeHero?.localId
      ? `sob:stats:details:${activeHero.id || activeHero.localId}`
      : 'sob:stats:details';
  const [showDetails, setShowDetails] = useState(() => {
    try {
      const saved = localStorage.getItem(detailsKey);
      return saved ? saved === '1' : false;
    } catch {
      return false;
    }
  });


  // Persist details toggle per hero
  useEffect(() => {
    try {
      localStorage.setItem(detailsKey, showDetails ? '1' : '0');
    } catch {}
  }, [detailsKey, showDetails]);

  // Update BOTH: Posse (source of truth) and HeroContext (instant UI)
  const applyHeroUpdate = (changes) => {
    if (!activeHero) return;
    const id = activeHero.id || activeHero.localId;
    const payload = { id, ...changes, updatedAt: Date.now() };
    updateHero(payload);
  };

  // Wrapped version that pushes an undo snapshot before applying
  const rememberUndo = (changes) => {
    if (!activeHero) return;
    // Capture the previous values only for the keys being changed
    const snapshot = {};
    for (const key of Object.keys(changes)) {
      if (key === 'id' || key === 'updatedAt') continue;
      if (key === 'mutations') snapshot[key] = activeHero.mutations ?? [];
      else if (key === 'currentGrit') snapshot[key] = curGrit;
      else if (key === pool?.field) snapshot[key] = pool.value;
      else snapshot[key] = activeHero[key] ?? 0;
    }
    const after = Object.fromEntries(Object.keys(snapshot).map(key => [key,changes[key]]));
    recordStep({before:snapshot,after});
  };
  function recordStep(step) {
    setHistoryNotice('');
    setUndoStack((prev) => [...prev.slice(-(MAX_UNDO - 1)), step]);
    setRedoStack([]); // clear redo on new action
  };
  const updateHeroFunc = changes => {
    rememberUndo(changes);
    applyHeroUpdate(changes);
  };
  function adjust(key, value, delta, max, refill = false) {
    const id = activeHero.id || activeHero.localId;
    const original = posse.find(h=>(h.id || h.localId)===id);
    if (!original) return;
    // Serialize bursts of taps on this phone. Firestore serializes other phones.
    setPendingTaps(n=>n+1);
    counterQueue.current = counterQueue.current.then(async () => {
      let step;
      const apply = latest => {
        step = counterStep(latest,key,value,delta,max,refill);
        return step?.after;
      };
      if (localMode) {
        const latest = getLatestHero(id);
        if (!latest) throw Error();
        const patch = apply(latest);
        if (patch) await updateHero({id,...patch});
      } else {
        // The displayed cap depends on the hero's build. Don't use an outdated cap.
        const expected = max == null ? undefined : Object.fromEntries(
          ['gear','skills','levelBonuses','upgradeTree','maxHealth','maxSanity','maxGrit','maxCorruption']
            .map(k=>[k,original[k]]));
        if (!await updateHero(id,apply,{atomic:true,expected})) throw Error();
      }
      if (step && heroIdRef.current===id) recordStep(step);
    }).catch(()=>{
      if (heroIdRef.current===id) setHistoryNotice('Change not applied. Check the latest hero values and connection.');
    }).finally(()=>setPendingTaps(n=>n-1));
  }
  async function saveHealing(patch) {
    if (localMode) { updateHeroFunc(patch); return true; }
    const id=activeHero.id || activeHero.localId;
    const before=posse.find(h=>(h.id || h.localId)===id);
    if (!before) return false;
    // Compare the original stored fields, before HeroContext fills defaults.
    const keys=[...Object.keys(patch),'maxHealth','maxSanity','gear','inventory','skills'];
    const expected=Object.fromEntries(keys.map(k=>[k,before[k]]));
    const saved=await updateHero(id,()=>patch,{atomic:true,expected});
    if (saved && heroIdRef.current===id) rememberUndo(patch);
    return saved;
  }

  async function replay(redo) {
    const step = (redo ? redoStack : undoStack).at(-1);
    if (!step || historyBusy.current || !activeHero) return;
    const id = activeHero.id || activeHero.localId;
    const [expected, patch] = redo ? [step.before,step.after] : [step.after,step.before];
    historyBusy.current = true;
    try {
      // Check just the edited fields, including on a Firestore retry.
      const saved = localMode
        ? Object.keys(expected).every(k => JSON.stringify(activeHero[k]) === JSON.stringify(expected[k]))
        : await updateHero(id, () => patch, {atomic:true, expected});
      if (heroIdRef.current !== id) return;
      if (!saved) {
        setHistoryNotice('Change not applied. Check the latest hero values and connection.');
        return;
      }
      if (localMode) applyHeroUpdate(patch);
      setHistoryNotice('');
      const [take, put] = redo ? [setRedoStack,setUndoStack] : [setUndoStack,setRedoStack];
      take(prev => prev.filter(item => item !== step));
      put(prev => [...prev, step]);
    } finally { historyBusy.current = false; }
  }

  if (!activeHero) return <div>No hero loaded</div>;

  const statOrder = [
    'Agility',
    'Cunning',
    'Spirit',
    'Strength',
    'Lore',
    'Luck',
    'Initiative',
    'Melee',
    'Ranged',
    'Defense',
    'Willpower',
    'Armor',
    'Spirit Armor',
    'Health',
    'Sanity',
    'Grit',
    'Corruption',
    'Special',
    'Move',
    'Combat',
  ];

  // ---- base-from-hero fallback for details table ----
  function baseFromHero(k, hero) {
    switch (k) {
      // Core 6
      case 'Agility':
      case 'Cunning':
      case 'Spirit':
      case 'Strength':
      case 'Lore':
      case 'Luck':
        return hero?.stats?.[k] ?? hero?.stats?.[k.toLowerCase()] ?? null;

      case 'Initiative':
        return hero?.initiative ?? hero?.stats?.Initiative ?? null;
      case 'Move':
        return hero?.move ?? hero?.stats?.Move ?? null;
      case 'Combat':
        return hero?.combat ?? hero?.stats?.Combat ?? null;

      case 'Health':
        return hero?.maxHealth ?? hero?.health ?? hero?.stats?.Health ?? null;
      case 'Sanity':
        return hero?.maxSanity ?? hero?.sanity ?? hero?.stats?.Sanity ?? null;
      case 'Grit':
        return hero?.maxGrit ?? hero?.Grit ?? hero?.stats?.Grit ?? null;

      case 'Melee To-Hit':
        return hero?.toHit?.melee ?? hero?.stats?.melee ?? null;
      case 'Ranged To-Hit':
        return hero?.toHit?.ranged ?? hero?.stats?.ranged ?? null;

      case 'Defense':
      case 'Willpower':
      case 'Armor':
      case 'Spirit Armor':
        return resolveThresholdFromAnySource(k, mergedStats, breakdown) ?? null;

      case 'Corruption': {
        const maxCor =
          getProp(mergedStats, 'Max Corruption') ?? hero?.maxCorruption ?? null;
        return maxCor;
      }

      default:
        return null;
    }
  }

  /* --------------------------- draggable tiles --------------------------- */
  const getStatValue = (label) => {
    const keyForLookup =
      label === 'Melee'
        ? 'Melee To-Hit'
        : label === 'Ranged'
        ? 'Ranged To-Hit'
        : label;

    const fromMerged = getProp(mergedStats, keyForLookup);
    if (fromMerged !== undefined) {
      // Special handling for thresholds: if numeric, show as X+
      if (
        ['Defense', 'Willpower', 'Armor', 'Spirit Armor', 'Melee To-Hit', 'Ranged To-Hit'].includes(
          keyForLookup
        )
      ) {
        if (typeof fromMerged === 'number') return `${fromMerged}+`;
      }
      return fromMerged;
    }

    switch (label) {
      case 'Agility':
      case 'Cunning':
      case 'Spirit':
      case 'Strength':
      case 'Lore':
      case 'Luck': {
        return (
          activeHero.stats?.[label] ??
          activeHero.stats?.[label.toLowerCase()] ??
          '—'
        );
      }
      case 'Health': {
        return activeHero.maxHealth ?? activeHero.health ?? activeHero.stats?.Health ?? 0;
      }
      case 'Sanity': {
        return activeHero.maxSanity ?? activeHero.sanity ?? activeHero.stats?.Sanity ?? 0;
      }
      case 'Grit': {
        return activeHero.maxGrit ?? activeHero.Grit ?? activeHero.stats?.Grit ?? 0;
      }
      case 'Move': {
        return activeHero.move ?? activeHero.stats?.Move ?? 0;
      }
      case 'Combat': {
        return activeHero.combat ?? activeHero.stats?.Combat ?? 0;
      }
      case 'Initiative': {
        return activeHero.initiative ?? activeHero.stats?.Initiative ?? 0;
      }
      case 'Melee': {
        const v =
          getProp(mergedStats, 'Melee To-Hit') ??
          activeHero.toHit?.melee ??
          activeHero.stats?.melee ??
          '—';
        return typeof v === 'number' ? `${v}+` : v;
      }
      case 'Ranged': {
        const v =
          getProp(mergedStats, 'Ranged To-Hit') ??
          activeHero.toHit?.ranged ??
          activeHero.stats?.ranged ??
          '—';
        return typeof v === 'number' ? `${v}+` : v;
      }
      case 'Defense': {
        return resolveThresholdFromAnySource('Defense', mergedStats, breakdown);
      }
      case 'Willpower': {
        return resolveThresholdFromAnySource('Willpower', mergedStats, breakdown);
      }
      case 'Armor': {
        return resolveThresholdFromAnySource('Armor', mergedStats, breakdown);
      }
      case 'Spirit Armor': {
        return resolveThresholdFromAnySource('Spirit Armor', mergedStats, breakdown);
      }
      case 'Corruption': {
        const maxC =
          getProp(mergedStats, 'Max Corruption') ?? activeHero.maxCorruption ?? 5;
        return `${activeHero.currentCorruption ?? 0} / ${maxC}`;
      }
      default:
        return '—';
    }
  };

  /* --------------------------------- render --------------------------------- */

  // Numeric coercions for bottom UI controls (robust fallbacks)
  const maxHealth =
    toNum(
      getProp(mergedStats, 'Health') ??
        activeHero.maxHealth ??
        activeHero.health ??
        activeHero.stats?.Health ??
        0,
      0
    );
  const curHealth = toNum(activeHero.currentHealth ?? 0, 0);

  const maxSanity =
    toNum(
      getProp(mergedStats, 'Sanity') ??
        activeHero.maxSanity ??
        activeHero.sanity ??
        activeHero.stats?.Sanity ??
        0,
      0
    );
  const curSanity = toNum(activeHero.currentSanity ?? 0, 0);

  const maxGrit =
    toNum(
      getProp(mergedStats, 'Grit') ??
        activeHero.maxGrit ??
        activeHero.Grit ??
        activeHero.stats?.Grit ??
        0,
      0
    );
  const curGrit = toNum(
    getProp(mergedStats, 'CurrentGrit') ??
      activeHero.currentGrit ??
      0,
    0
  );

  const maxCor =
    toNum(getProp(mergedStats, 'Max Corruption') ?? activeHero.maxCorruption ?? 5, 5);
  const curCor = toNum(activeHero.currentCorruption ?? 0, 0);

  function prepareResources(patch) {
    if (patch.currentCorruption >= maxCor) {
      const result = handleCorruptionOverflow({ ...activeHero, ...patch }, maxCor);
      patch.currentCorruption = result.currentCorruption;
      patch.mutations = result.mutations;
    }
    return patch;
  }

  const pool = heroPool(activeHero);
  const applyResources = patch => saveHealing(prepareResources(patch));

  const curDS = toNum(activeHero.darkStone ?? 0, 0);
  const curGold = toNum(activeHero.gold ?? 0, 0);
  const curScrap = toNum(activeHero.scrap ?? 0, 0);
  const curTech = toNum(activeHero.tech ?? 0, 0);
  const curXP = toNum(activeHero.xp ?? 0, 0);

  return (
    <div>
      {undoSlot && createPortal(
        <button onClick={()=>replay(false)} disabled={pendingTaps>0 || !undoStack.length} title="Undo last stat change">↶ Undo</button>, undoSlot)}
      {detailSlot && createPortal(
        <button aria-expanded={showDetails} onClick={()=>setShowDetails(v=>!v)}>{showDetails ? 'Hide details' : 'Detailed stats'}</button>, detailSlot)}
      {historyNotice && <p role="alert">{historyNotice}</p>}
      <ChartNews hero={activeHero} />
      {owedDraws(activeHero).length > 0 && <button className="level-ready" onClick={() => document.querySelector('.hero-deck')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>
        Choose your new {deckClass(activeHero)?.title} cards ↓</button>}
      {canLevelUp(activeHero) && !isDead(activeHero) && <button className="level-ready" onClick={levelUp}>
        Ready to level up · {curXP} XP</button>}
      {redoStack.length > 0 && (
        <div className="flex justify-end mb-2 gap-2 flex-wrap">
          <button
            className="btn btn-sm"
            onClick={()=>replay(true)}
            disabled={pendingTaps>0 || redoStack.length === 0}
            title="Redo last undone change"
          >
            Redo
          </button>
        </div>
      )}

      {/* Top panel: Detailed Breakdown (Base / Gear / Skills / Conditions / Total) */}
      {showDetails && (
        <div className="rounded-xl border border-[#8b6b46] bg-[#1e1a14] text-amber-100 p-3 mb-3 shadow-lg">
          <div className="font-bold mb-2 text-amber-200">Detailed Stat Breakdown</div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="sticky top-0 bg-[#2a2218] text-amber-200">
                <tr className="text-left border-b border-[#8b6b46]/40">
                  <th className="py-2 pr-3">Stat</th>
                  <th className="py-2 pr-3 text-right">Base</th>
                  <th className="py-2 pr-3 text-right">Gear</th>
                  <th className="py-2 pr-3 text-right">Skills</th>
                  <th className="py-2 pr-3 text-right">Conditions</th>
                  {visitBuffs && Object.keys(visitBuffs).length > 0 && (
                    <th className="py-2 pr-3 text-right">Buffs</th>
                  )}
                  <th className="py-2 pr-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ...statOrder,
                  // Include other merged stats but skip ones we already show as aliases
                  ...Object.keys(mergedStats)
                    .filter((k) => !statOrder.includes(k))
                    .filter((k) => !['Melee To-Hit', 'Ranged To-Hit'].includes(k))
                    .sort((a, b) => a.localeCompare(b)),
                ].map((rawKey) => {
                  const displayKey = rawKey;
                  const lookupKey =
                    rawKey === 'Melee'
                      ? 'Melee To-Hit'
                      : rawKey === 'Ranged'
                      ? 'Ranged To-Hit'
                      : rawKey;

                  let base = readBucket(breakdown?.base, lookupKey);
                  let gear = readBucket(breakdown?.gear, lookupKey);
                  let skills = readBucket(breakdown?.skills, lookupKey);
                  let conditions = readBucket(breakdown?.conditions, lookupKey);
                  const buffVal = visitBuffs && typeof visitBuffs === 'object'
                    ? Number(visitBuffs[lookupKey] ?? 0) || 0
                    : 0;

                  // fallback base from hero if still null
                  if (base == null) base = baseFromHero(lookupKey, activeHero);

                  const mergedVal = getProp(mergedStats, lookupKey);
                  const hasAny =
                    base != null ||
                    gear != null ||
                    skills != null ||
                    conditions != null ||
                    buffVal > 0 ||
                    mergedVal != null;

                  const isCoreStat = statOrder.includes(rawKey);
                  if (!isCoreStat && !hasAny) return null;

                  const dash = '—';
                  const fmt = (v) => {
                    if (v == null || v === '') return dash;
                    if (typeof v === 'number' || typeof v === 'string') return String(v);
                    if (typeof v === 'object' && 'value' in v) return String(v.value);
                    return Array.isArray(v) ? v.join(', ') : dash;
                  };

                  const mergedTotal = ['Defense', 'Willpower', 'Armor', 'Spirit Armor'].includes(
                    lookupKey
                  )
                    ? mergedVal ?? totalOf(base, gear, skills, conditions)
                    : totalOf(base, gear, skills, conditions);

                  // derive a single delta bucket if none provided
                  if (gear == null && skills == null && conditions == null) {
                    const isThreshRow = [
                      'Defense',
                      'Willpower',
                      'Armor',
                      'Spirit Armor',
                      'Melee To-Hit',
                      'Ranged To-Hit',
                    ].includes(lookupKey);

                    if (!isThreshRow) {
                      const bn = Number(base);
                      const tn = Number(mergedTotal);
                      if (Number.isFinite(bn) && Number.isFinite(tn) && tn !== bn) {
                        gear = tn - bn; // assign diff to Gear as a sensible fallback
                      }
                    } else {
                      const p = (v) =>
                        typeof v === 'string' && /^\d+\+$/.test(v)
                          ? Number(v.replace('+', ''))
                          : null;
                      const b = p(base);
                      const t = p(mergedTotal);
                      if (b != null && t != null && b !== t) {
                        gear = b - t; // + means improved by steps
                      }
                    }
                  }

                  return (
                    <tr
                      key={displayKey}
                      className="border-b border-[#8b6b46]/20 align-top odd:bg-stone-900/20 even:bg-stone-900/40"
                    >
                      <td className="py-1 pr-3 font-medium">{displayKey}</td>
                      <td className="py-1 pr-3 text-right tabular-nums">{fmt(base)}</td>
                      <td className="py-1 pr-3 text-right tabular-nums text-emerald-200">
                        {fmt(gear)}
                      </td>
                      <td className="py-1 pr-3 text-right tabular-nums text-sky-200">
                        {fmt(skills)}
                      </td>
                      <td className="py-1 pr-3 text-right tabular-nums text-rose-200">
                        {fmt(conditions)}
                      </td>
                      {visitBuffs && Object.keys(visitBuffs).length > 0 && (
                        <td className="py-1 pr-3 text-right tabular-nums text-yellow-300">
                          {buffVal > 0 ? `+${buffVal}` : fmt(null)}
                        </td>
                      )}
                      <td className="py-1 pr-3 text-right tabular-nums font-semibold text-amber-200">
                        {fmt(mergedTotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="text-xs text-amber-300/90 mt-2">
            Numeric bonuses add to <span className="font-semibold">Total</span>. For threshold
            stats (like <span className="font-semibold">4+</span>), improvements lower the number
            (e.g., +1 → <span className="font-semibold">3+</span>).
          </div>
        </div>
      )}

      <div className="hero-dashboard">
        <ResourceBars resources={[
          ['Health',curHealth,maxHealth], ['Sanity',curSanity,maxSanity],
          ['Grit',curGrit,maxGrit], ['Corruption',curCor,maxCor],
          ...(pool ? [[pool.name,pool.value,pool.max]] : []),
        ]} change={(name,value,delta,max,refill)=>adjust(name===pool?.name ? pool.field : 'current'+name,value,delta,max,refill)}
          refill={pool?.refills ? pool.name : null} />
        <Supplies supplies={[['Dark Stone',curDS],['Scrap',curScrap],['Tech',curTech]]}
          change={(name,value,delta)=>adjust({'Dark Stone':'darkStone',Scrap:'scrap',Tech:'tech'}[name],value,delta)} />
        <IncomingHits saveHealing={saveHealing} heldHits={heldHits} setHeldHits={setHeldHits} prepareResources={prepareResources} diceMode={diceMode} hero={{...activeHero, currentGrit:curGrit}} stat={getStatValue}
          apply={applyResources} />

        <HeroNumbers layout={layout} read={label=>label==='Move' ? movement(getStatValue(label)) : displayVal(getStatValue(label))}
          scale={statsScale} special={pool ? null : DISPLAY_LABELS.Special(activeHero)} />
        <HeroKeywordsPanel
          hero={activeHero}
          onChange={(keywords) => applyHeroUpdate({ keywords, _classKeywordsFilled: true })}
        />
      </div>
      <div className="mt-4 w-full flex flex-col gap-3">
        {/* Gold & XP */}
        <div className="grid grid-cols-2 gap-3">
          {/* Gold */}
          <div className="flex-1 p-2 sm:p-3 rounded-xl border border-[#bfa439] bg-[#faf1da] shadow-md text-center">
            <div className="font-bold text-[#76500c] text-sm sm:text-base md:text-lg">Gold</div>
            <div className="text-lg sm:text-xl md:text-2xl font-black my-1 sm:my-2 text-[#674100]">{curGold}</div>
            <div className="flex justify-center gap-2">
              <button
                className="btn btn-sm px-2 sm:px-3"
                onClick={() => adjust('gold',curGold,-10)}
                disabled={curGold <= 0}
              >
                -10
              </button>
              <button
                className="btn btn-sm px-2 sm:px-3"
                onClick={() => adjust('gold',curGold,+10)}
              >
                +10
              </button>
            </div>
          </div>

          {/* XP */}
          <div className="flex-1 p-2 sm:p-3 rounded-xl border border-[#8b6b46] bg-[#f5ebd8] shadow-md text-center">
            <div className="font-bold text-[#3b2f1d] text-sm sm:text-base md:text-lg">XP</div>
            <div className="text-lg sm:text-xl md:text-2xl font-black my-1 sm:my-2 text-[#1f1f1f]">{curXP}</div>
            {nextLevelXp(activeHero) != null && <div className="text-sm mb-1">Level {(Number(activeHero.level) || 1) + 1} at {nextLevelXp(activeHero)}</div>}
            <div className="flex justify-center gap-2">
              <button
                className="btn btn-sm px-2 sm:px-3"
                onClick={() => adjust('xp',curXP,-5)}
                disabled={curXP <= 0}
              >
                -5
              </button>
              <button className="btn btn-sm px-2 sm:px-3" onClick={() => adjust('xp',curXP,+5)}>
                +5
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-tools edit-layout"><LayoutEditor onSave={setLayout} /></div>

      {activeHero.mutations?.some((m) => m.name === 'Mutation — Roll Needed') && (
        <div className="mt-6 p-4 rounded-lg bg-red-100 border border-red-500 text-red-800 text-center">
          <strong>Warning:</strong> This hero gained one or more <em>Mutations</em> from
          Corruption overflow.
          <br />
          One roll is owed for each. The DM rolls in Charts, unless players roll their own.
        </div>
      )}
    </div>
  );
}
