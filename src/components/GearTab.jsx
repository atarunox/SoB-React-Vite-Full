import {campaignStorage} from '../utils/campaignStorage.js';
// src/components/GearTab.jsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { usePosse } from '../context/PosseContext';
import { flattenTokens } from '../data/SidebagLibrary';
import { personalItems } from '../data/items/personalItems';
import { drawPersonal, personalDeck } from '../data/items/personalDecks';
import { calculateCurrentStats } from '../utils/calculateStats';
import { getConditionRules } from '../utils/conditionRules';
import './GearTab.css';
import CardPicture from './CardPicture';
import { RichText } from '../utils/richText';
import churchBlessedAuras from '../data/townLocations/FrontierTown/Church/churchBlessedAuras.js';
import { cardIdOf, darkStoneCarried, equipItem, fitsSlot, itemDarkStone, separateCopies, newItem } from '../utils/items.js';
import { weaponProfile } from '../utils/attackOptions.js';
import { attachCost, attachUpgrade, canAttach, detachUpgrade, isUpgrade, lighter, looseUpgrades, placesFor, slotsNeeded, slotsOf, slotsRemaining, upgradeText } from '../utils/upgradeSlots.js';
import { grantStartingGear, missingStartingGear, startingGearFor } from '../data/items/startingGear.js';

// --------------------------------- helpers ---------------------------------
const baseGearSlots = [
  'Main Hand', 'Off Hand', 'Head', 'Torso', 'Coat', 'Gloves', 'Hands',
  'Pants', 'Feet', 'Shoulders', 'Face', 'Necklace', 'Belt', 'Ring',
  'Light Source', 'Container', 'Ally', 'Misc', 'Mark', 'Charm',
  'Book', 'Injection', 'Blessing', 'Blessed Aura', 'Ammo', 'Transport', 'Badge', 'Glyph', 'Arrow', 'Extra 1', 'Extra 2',
];

function GearSheet({title, close, children, leave='Cancel'}) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  return <dialog ref={ref} className="gear-sheet" aria-label={title} onCancel={close}>
    <h3>{title}</h3>
    {children}
    <button type="button" onClick={close}>{leave}</button>
  </dialog>;
}

export function GearDetails({item, slot, noUpgrades}) {
  const aura = slot === 'Blessed Aura';
  const text = (aura && churchBlessedAuras.find(a=>a.id===cardIdOf(item))?.effect) || item.description || item.effect;
  const lines = [...new Set([text, ...(!aura && Array.isArray(item.effects) ? item.effects : [])].filter(v=>typeof v==='string' && v.trim()))];
  const mods = Object.entries(aura ? {} : item.mods || {}).filter(([,v]) =>
    (typeof v==='number' && v!==0) || (typeof v==='string' && /^\d+\+$/.test(v.trim())));
  const gold = extractGold(item), weight = getItemWeight(item), stone = extractDarkStone(item);
  const traits = [gold>0 && '$'+gold, weight>0 && 'Weight '+weight,
    stone>0 ? 'Dark Stone '+stone : hasDarkStoneIcon(item) && 'Dark Stone icon',
    typeof item.cost==='string' && item.cost].filter(Boolean);
  return <>
    {lines.map(line=><p key={line}><RichText text={line}/></p>)}
    {!!mods.length && <strong>{mods.map(([k,v])=>statLabel(k)+' '+(typeof v==='number' && v>0?'+':'')+v).join(' · ')}</strong>}
    {!noUpgrades && (item.upgrades || []).map(u=><p key={u.id || u.name} className="gear-upgrade"><b>{u.name}</b>{upgradeText(u) && <> · <RichText text={upgradeText(u)}/></>}</p>)}
    {!!traits.length && <small>{traits.join(' · ')}</small>}
  </>;
}

const statLabel = k => k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, s=>s.toUpperCase());

function WeaponLine({item}) {
  const profile = weaponProfile(item);
  if (!profile) return null;
  const stats = [profile.type==='melee'?'Melee':'Ranged',
    profile.unknown ? 'Check card' : null,
    profile.range && 'Range '+profile.range, profile.shots && 'Shots '+profile.shots,
    profile.damage>0 && 'Damage +'+profile.damage].filter(Boolean);
  return <small className="gear-weapon">{stats.join(' · ')}</small>;
}

function ensureItemId(item) {
  if (!item) return item;
  if (item.id) return item;
  const genId = (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : `${item.name || 'item'}_${Math.random().toString(36).slice(2)}`;
  return { ...item, id: genId };
}

function uid() {
  return (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 10);
}

// Ensure uniqueness by id (first one wins)
function uniqueById(arr = []) {
  const seen = new Set();
  const out = [];
  for (const it of arr) {
    const key = String(it?.id ?? '');
    if (!key) { out.push(it); continue; }
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(it);
  }
  return out;
}

function aggregateGearMods(gearObj = {}) {
  const totals = {};
  const seen = new Set();
  for (const it of Object.values(gearObj)) {
    const key = String(it?.id ?? '');
    if (key && seen.has(key)) continue;
    if (key) seen.add(key);
    if (!it || !it.mods) continue;
    for (const [k, v] of Object.entries(it.mods)) {
      // Handle threshold strings like '5+' (Armor, Spirit Armor, etc.)
      if (typeof v === 'string' && /^\d+\+$/.test(v.trim())) {
        const newThresh = parseInt(v, 10);
        const cur = totals[k];
        if (typeof cur === 'string' && /^\d+\+$/.test(cur)) {
          const curNum = parseInt(cur, 10);
          if (newThresh < curNum) totals[k] = v.trim();
        } else if (cur == null) {
          totals[k] = v.trim();
        }
        continue;
      }
      if (typeof v !== 'number') continue;
      totals[k] = (totals[k] || 0) + v;
    }
  }
  return totals;
}

function toNumberLoose(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (typeof v === 'string') {
    const m = v.replace(/[, ]/g, '').match(/-?\d+(\.\d+)?/);
    return m ? Number(m[0]) : 0;
  }
  if (v && typeof v === 'object') {
    return toNumberLoose(v.amount ?? v.value ?? v.val ?? 0);
  }
  return 0;
}

function extractGold(it = {}) {
  if (it.cost && typeof it.cost === 'object' && Number(it.cost.gold) > 0) {
    return Number(it.cost.gold);
  }
  const cand = [
    it.value?.gold, it.value?.cost, it.value?.price,
    it.gold, it.goldValue, it.costGold,
    it.cost, it.price, it.value, it.buy, it.sell, it.worth,
  ];
  for (const c of cand) {
    const n = toNumberLoose(c);
    if (n > 0) return n;
  }
  return 0;
}

function extractDarkStone(it = {}) {
  if (it.cost && typeof it.cost === 'object' && Number(it.cost.darkStone) > 0) {
    return Number(it.cost.darkStone);
  }
  const cand = [
    it.value?.darkStone, it.value?.darkstone,
    it.darkStone, it.darkstone, it.ds, it.dsValue, it.darkStoneValue, it.darkStoneCost,
  ];
  for (const c of cand) {
    const n = toNumberLoose(c);
    if (n > 0) return n;
  }
  return 0;
}

function getItemWeight(it) {
  if (!it || it.noWeight) return 0;
  if (String(it.name || '').toLowerCase() === 'empty slot') return 0;
  const w = toNumberLoose(
    it.value?.weight ?? it.weightIcons ?? it.weight ?? it.w ?? 0
  );
  return Number.isFinite(w) ? Math.max(0, w - lighter(it)) : 0;
}

const hasDarkStoneIcon = (it) => itemDarkStone(it) > 0;

function hasTag(it, tag) {
  if (!it || !Array.isArray(it.tags)) return false;
  const target = String(tag).toLowerCase();
  return it.tags.map(String).some(t => t.toLowerCase() === target);
}

function totalWeight(heroLike) {
  const equipped = Object.values(heroLike?.gear || {}).filter(Boolean);
  const inv = (heroLike?.inventory || []).filter(i => i && i.name !== 'Empty Slot');

  const uniqById = (arr) => {
    const m = new Map();
    for (const it of arr) {
      const id = String(it?.id ?? `${it?.name}-${Math.random()}`);
      m.set(id, it);
    }
    return [...m.values()];
  };

  const eqUniq = uniqById(equipped);
  const invUniq = uniqById(inv);

  const eqW = eqUniq.reduce((a, it) => a + getItemWeight(it), 0);
  const invW = invUniq.reduce((a, it) => a + getItemWeight(it), 0);

  const dsWeight = 0;
  return { eqW, invW, dsWeight, total: eqW + invW + dsWeight };
}

function carryCapacity(heroLike, rules) {
  const { stats = {} } = calculateCurrentStats(heroLike || {});
  const str = Number(stats['Strength']) || 0;
  const base = str + 5;
  const delta = Number(rules?.carryCapacityDelta || 0);
  return Math.max(0, base + delta);
}

function handsInUse(gearObj = {}) {
  let used = 0;
  const main = gearObj['Main Hand'];
  const off  = gearObj['Off Hand'];
  if (main && off && main?.id === off?.id) return 2;
  if (main && main.name !== 'Empty Slot') used += 1;
  if (off && off.name !== 'Empty Slot')  used += 1;
  return used;
}
function totalHandsAvailable(heroLike, rules) {
  const base = 2;
  return Math.max(0, base + Number(rules?.handsAvailableDelta || 0));
}

// Some guns are saved with the hand they were held in instead of "Gun".
const isGun = (it) => {
  if (!it) return false;
  if (it.slot === 'Gun' || it.type === 'Gun' || it.category === 'Gun') return true;
  const p = weaponProfile(it);
  return p?.type === 'ranged' && !['bow', 'crossbow'].includes(p.kind);
};
const isArtifact = (it) =>
  !!it && (it.isArtifact || it.artifact || it.rarity === 'Artifact' || hasTag(it, 'Artifact'));

// ---------------- Sidebag presets ----------------
const PRESETS_ALL = Array.isArray(flattenTokens?.()) ? flattenTokens() : [];
const TOKEN_DESC_MAP = new Map(PRESETS_ALL.map(t => [t.name.toLowerCase(), t.description]));

const dots = (n, sign) => sign.repeat(Math.max(0, n));
/** The Upgrade Slots on an item: how many are free, and a way in. */
function SlotButton({ item, open, brief, hero }) {
  const total = slotsOf(item, hero), free = slotsRemaining(item, hero), on = item.upgrades || [];
  if (isUpgrade(item) || (!total && !on.length)) return null;
  return <button type="button" className="gear-slots" onClick={() => open(item.id)} aria-label={`Upgrades on ${item.name}: ${free} of ${total} slots free`}>
    <span>Upgrades</span><b aria-hidden="true">{dots(total - free, '●')}{dots(free, '○')}</b>{(!on.length || brief) && <small>{free} free</small>}
    {!brief && on.map((u) => <span key={u.id || u.name} className="gear-upgrade"><b>{u.name}</b> {upgradeText(u)}</span>)}</button>;
}
/** `item`: what gets the Upgrade. `upgrade`: one Upgrade, looking for a place. */
function UpgradeSheet({ hero, item, upgrade, act, close }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), stone = Number(hero.darkStone) || 0;
  const run = async (fn) => { setBusy(true); setError(''); const ok = await act(fn); setBusy(false); if (!ok) setError('Not saved. Check your items and try again.'); return ok; };
  const line = (u) => [slotsNeeded(u) + (slotsNeeded(u) === 1 ? ' slot' : ' slots'), attachCost(u) > 0 && `uses ${attachCost(u)} Dark Stone (you have ${stone})`].filter(Boolean).join(' · ');
  const button = (u, target, label) => <button key={u.id + target.id} type="button" className="gear-choice" disabled={busy || stone < attachCost(u)}
    onClick={async () => { if (await run((h) => attachUpgrade(h, u.id, target.id)) && upgrade) close(); }}><b>{label}</b><small>{upgrade ? `${slotsRemaining(target)} free ${slotsRemaining(target) === 1 ? 'slot' : 'slots'}` : line(u)}</small>{!upgrade && <small>{upgradeText(u)}</small>}</button>;
  if (upgrade) return <GearSheet title={'Attach ' + upgrade.name} close={close}>
    <p>Needs {line(upgrade)}.</p>{error && <p role="alert" className="gear-alert">{error}</p>}
    {placesFor(hero, upgrade).map((i) => button(upgrade, i, i.name))}
    {!placesFor(hero, upgrade).length && <p>Nothing you own has room for it.</p>}</GearSheet>;
  const total = slotsOf(item, hero), free = slotsRemaining(item, hero), loose = looseUpgrades(hero), fits = loose.filter((u) => canAttach(u, item, hero)), rest = loose.length - fits.length;
  return <GearSheet title={'Upgrades on ' + item.name} close={close} leave="Done">
    <p><b>{free} of {total}</b> {total === 1 ? 'slot' : 'slots'} free</p>{error && <p role="alert" className="gear-alert">{error}</p>}
    {(item.upgrades || []).map((u) => <div key={u.id} className="gear-attached"><div><b>{u.name}</b><small>{upgradeText(u)}</small></div>
      <button type="button" disabled={busy} onClick={() => { if (window.confirm(u.forged ? `${u.name} was forged on in Town, so it is there for good. Take it off only to fix a mistake?` : `Take ${u.name} off? It goes to your Inventory.${attachCost(u.card) ? ' The Dark Stone used to attach it is lost.' : ''}`)) run((h) => detachUpgrade(h, item.id, u.id)); }}>Take off</button></div>)}
    {!!fits.length && <h4>Attach</h4>}{fits.map((u) => button(u, item, u.name))}
    {!fits.length && <p>{!free ? 'All slots are full.' : loose.length ? 'None of your Upgrades fit here.' : 'You have no Upgrades to attach. They come from Loot, the Blacksmith and other shops.'}</p>}
    {!!fits.length && rest > 0 && <small>{rest} more {rest === 1 ? 'does' : 'do'} not fit this Item.</small>}
  </GearSheet>;
}

export default function GearTab({ hero: heroProp }) {
  const posseCtx = usePosse();
  const posse = posseCtx.posse || [];


  const heroId = heroProp?.id || heroProp?.localId || null;
  const liveHero = useMemo(() => {
    if (!heroId) return heroProp || null;
    return posse.find(h => (h.id || h.localId) === heroId) || heroProp || null;
  }, [posse, heroId, heroProp]);

  const viewHero = liveHero;

  // Local UI state
  const [extraSlots, setExtraSlots] = useState([]);
  const [activeTab, setActiveTab] = useState('Equipped'); // Equipped | Inventory | Sidebags | Buffs
  const dropping = useRef(false);
  const [dropStatus,setDropStatus] = useState('');
  const [capacityDraft,setCapacityDraft] = useState(null);
  const [sheet,setSheet] = useState(null);
  const [showStatMods, setShowStatMods] = useState(false);

  // Inventory filter
  const [inventoryQuery, setInventoryQuery] = useState('');

  // De-duped Sidebag Presets
  const PRESETS = useMemo(() => {
    const m = new Map();
    for (const p of PRESETS_ALL) {
      const key = String(p?.name || '').toLowerCase();
      if (!key) continue;
      if (!m.has(key)) m.set(key, { name: p.name, description: p.description || '' });
    }
    return Array.from(m.values());
  }, []);

  const [presetQuery, setPresetQuery] = useState('');
  const chosenPreset = useMemo(() => {
    const q = presetQuery.trim().toLowerCase();
    if (!q) return null;
    return (
      PRESETS.find(p => p.name.toLowerCase() === q) ||
      PRESETS.find(p => p.name.toLowerCase().startsWith(q)) ||
      PRESETS.find(p => p.name.toLowerCase().includes(q)) ||
      null
    );
  }, [presetQuery, PRESETS]);
  // Whiskey, Tonic and others are sold in Town but not in this list. Any name can be added.
  const typed = presetQuery.trim();
  const tokenToAdd = chosenPreset || (typed ? { name: typed[0].toUpperCase() + typed.slice(1), description: '' } : null);

  useEffect(() => {
    setExtraSlots(Array.isArray(viewHero?.extraGearSlots) ? viewHero.extraGearSlots : []);
    setCapacityDraft(null);
    setDropStatus('');
    setSheet(null);
  }, [viewHero?.id, viewHero?.localId]);

  // Save only what changed, worked out from the newest hero. Sending the whole hero
  // from this screen could undo Health, gold or loot changed somewhere else.
  const newest = () => posseCtx.getLatestHero?.(heroId) || viewHero;
  const change = (patchOrFn) => {
    const now = newest();
    const patch = typeof patchOrFn === 'function' ? patchOrFn(now) : patchOrFn;
    if (!patch) return;
    // Reject stale equip/attachment decisions instead of putting a traded
    // item back in the old inventory. Unrelated Gold and Health edits are safe.
    const expected = Object.fromEntries(Object.keys(patch).map(k=>[k,now[k]]));
    if (patch.gear) expected.conditions = now.conditions;
    return posseCtx.updateHero(heroId,()=>patch,{atomic:true,expected}).then(saved=>{
      if (!saved) setDropStatus('Gear changed or could not sync. Review the latest items and retry.');
      return saved;
    });
  };
  // After a dialog another device may have saved this hero, so start from the stored one.
  const changeStored = fn => {
    if (!fn(newest())) return Promise.resolve(false);
    return posseCtx.updateHero(heroId,fn,{atomic:true,requirePatch:true});
  };

  // Give copies of the same card their own id, or only one of them shows.
  useEffect(() => {
    if (!(viewHero?.id || viewHero?.localId)) return;
    change(separateCopies);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewHero?.id, viewHero?.localId, viewHero?.inventory, viewHero?.gear]);

  if (!viewHero) return <p className="p-4 text-lg">No hero selected.</p>;

  // Render from optimistic view
  const inventoryRaw = (viewHero.inventory || [])
    .filter(i => i?.name !== 'Empty Slot')
    .map(ensureItemId);

  const inventoryUnique = uniqueById(inventoryRaw);
  const missingStarters = activeTab === 'Inventory' ? missingStartingGear(viewHero) : [];

  // Filtered inventory
  const invFiltered = useMemo(() => {
    const q = inventoryQuery.trim().toLowerCase();
    if (!q) return inventoryUnique;
    return inventoryUnique.filter(i => {
      const name = String(i.name || '').toLowerCase();
      const slot = String(i.slot || '').toLowerCase();
      return name.includes(q) || slot.includes(q);
    });
  }, [inventoryQuery, inventoryUnique]);

  const gear = viewHero.gear || {};
  function ensureSidebags(hero) {
    const sb = hero?.sidebags;
    const base = (sb && typeof sb === 'object') ? sb : { capacity: 6, items: [] };
    const capacity = Number.isFinite(base.capacity) ? base.capacity : 6;
    const items = Array.isArray(base.items)
      ? base.items.map((i,index) => {
          const id = i?.id || 'legacy-token-'+index;
          const name = i?.name || 'Token';
          const qty = Math.max(1, Number(i?.qty) || 1);
          const preset = PRESETS.find(p => p.name.toLowerCase() === String(name).toLowerCase());
          const description = preset?.description || i?.description || '';
          return { ...i, id, name, qty, description };
        })
      : [];

    // Migrate tokens from legacy flat sideBag format (only when items list is empty)
    if (items.length === 0) {
      const legacy = hero?.sideBag || hero?.sideBagTokens;
      if (legacy && typeof legacy === 'object' && !Array.isArray(legacy)) {
        for (const [tokenName, count] of Object.entries(legacy)) {
          const qty = Math.max(0, Number(count) || 0);
          if (qty <= 0 || !tokenName) continue;
          const preset = PRESETS.find(p => p.name.toLowerCase() === tokenName.toLowerCase());
          items.push({ id: "legacy-"+tokenName, name: tokenName, qty, description: preset?.description || '' });
        }
      }
    }

    return { capacity, items };
  }
  const sidebags = ensureSidebags(viewHero);

  const sbUsed = sidebags.items.reduce((a, i) => a + (i.qty ?? 1), 0);
  const sbFree = Math.max(0, sidebags.capacity - sbUsed);

  const condRules = getConditionRules(viewHero);
  // Sets turn into {} in JSON, which hid newly forbidden slots.
  const rulesSig = JSON.stringify(condRules, (_, v) => (v instanceof Set ? [...v].sort() : v));

  const equipGear = useMemo(
    () => equipGearFactory(newest, change, condRules),
    [
      viewHero?.id,
      viewHero?.localId,
      Object.keys(viewHero?.gear || {}).map(s => `${s}:${viewHero?.gear?.[s]?.id ?? ''}`).join('|'),
      (viewHero?.inventory || []).map(i => String(i?.id || '')).sort().join('|'),
      rulesSig,
    ]
  );

  const allSlots = useMemo(() => {
    const extras = [...(extraSlots || [])];
    return [...baseGearSlots, ...extras.filter(s => !baseGearSlots.includes(s))];
  }, [extraSlots]);

  const _gearSig = useMemo(
    () => Object.keys(gear).map(s => `${s}:${gear[s]?.id ?? ''}`).join('|'),
    [gear]
  );
  const _invSig = useMemo(
    () => inventoryUnique.map(i => String(i?.id)).sort().join('|'),
    [inventoryUnique]
  );

  const lastAutoUnequippedRef = useRef(new Set());
  useEffect(() => {
    const newlyIllegal = [];
    for (const slotName of Object.keys(gear)) {
      const eq = gear[slotName];
      if (!eq || eq.name === 'Empty Slot') continue;

      // Only injuries take gear off. An odd slot name on an old save does not.
      let allowed = true;
      if (allowed) {
        if (condRules.forbidSlots.has(slotName)) allowed = false;
        if (allowed && isGun(eq)) {
          if (condRules.noGuns) allowed = false;
          if (condRules.noGunsUnlessArtifact && !(
            eq.isArtifact || eq.artifact || eq.rarity === 'Artifact' || hasTag(eq, 'Artifact')
          )) allowed = false;
        }
      }

      if (!allowed) {
        if (!lastAutoUnequippedRef.current.has(slotName)) {
          newlyIllegal.push(slotName);
        }
      } else {
        lastAutoUnequippedRef.current.delete(slotName);
      }
    }

    if (newlyIllegal.length) {
      let current = newest();
      for (const slotName of newlyIllegal) {
        lastAutoUnequippedRef.current.add(slotName);
        current = {...current,...equipItem(current,slotName,'')};
      }
      change({gear:current.gear,inventory:current.inventory});
    }
  }, [equipGear, _gearSig, _invSig, rulesSig]);

  // Buffs (once-per-adventure) ---------------------------------------------
  const buffsFor = h => (Array.isArray(h.oncePerAdventure) ? h.oncePerAdventure : [])
    .map((b,i)=>({...b, id:b.id || 'legacy-buff-'+i, name:b.name || 'Buff', used:!!b.used, notes:b.notes || ''}));
  const buffs = buffsFor(viewHero);
  const editBuffs = fn => posseCtx.updateHero(heroId,h=>({oncePerAdventure:fn(buffsFor(h))}),{atomic:true});
  const addBuff = (name,notes) => editBuffs(list=>[...list,{id:uid(),name,used:false,notes}]);
  const toggleBuff = id => editBuffs(list=>list.map(b=>b.id===id ? {...b,used:!b.used} : b));
  const removeBuff = id => {
    if (confirm('Remove this buff?')) editBuffs(list=>list.filter(b=>b.id!==id));
  };
  const resetBuffs = () => {
    if (confirm('Reset all buffs to unused?')) editBuffs(list=>list.map(b=>({...b,used:false})));
  };

  const dropItem = async id => {
    if (dropping.current || !window.confirm('Drop this item to the Treasure Pool on this device?')) return;
    const item = (newest().inventory || []).find(i=>String(i.id)===String(id));
    if (!item) return;
    const key = 'sob:treasurePool';
    const readPool = () => JSON.parse(campaignStorage.getItem(key) || '[]');
    const entry = {...item, _droppedBy:viewHero.name || viewHero.heroName || viewHero.heroClass || 'Hero', _droppedAt:Date.now()};
    dropping.current = true;
    setDropStatus('Saving '+item.name+'…');
    try {
      campaignStorage.setItem(key, JSON.stringify([...readPool(),entry]));
      const ok = await changeStored(h=>{
        const inventory = h.inventory || [];
        if (inventory.filter(i=>String(i?.id)===String(id)).length!==1) return null;
        return {inventory:inventory.filter(i=>String(i?.id)!==String(id))};
      });
      if (!ok) throw Error('Hero update failed');
      setDropStatus(item.name+' moved to Posse → Treasure.');
    } catch {
      // Other cards may have reached the pool during the save.
      try {
        const pool = readPool();
        const index = pool.findIndex(i=>i.id===entry.id && i._droppedAt===entry._droppedAt);
        if (index>=0) {
          pool.splice(index,1);
          campaignStorage.setItem(key, JSON.stringify(pool));
        }
        setDropStatus('Drop failed. Check Inventory before trying again.');
      } catch {
        setDropStatus('Could not verify the drop. Check Inventory and Treasure.');
      }
    } finally {
      dropping.current = false;
    }
  };

  const isItemAllowedForSlot = (slot, it) => {
    if (!it) return true;
    if (condRules.forbidSlots.has(slot)) return false;
    if (isGun(it)) {
      if (condRules.noGuns) return false;
      if (condRules.noGunsUnlessArtifact && !isArtifact(it)) return false;
    }
    return true;
  };

  const compatible = (slot) =>
    inventoryUnique.filter(i => {
      if (isUpgrade(i) || !fitsSlot(i, slot) || !isItemAllowedForSlot(slot, i)) return false;

      if (!['Main Hand', 'Off Hand'].includes(slot)) return true;
      // Whatever is in the way goes back to the inventory, so only the total matters.
      const next = equipItem(viewHero, slot, i.id);
      return !!next && handsInUse(next.gear) <= totalHandsAvailable(viewHero, condRules);
    });

  // Build the slot options once per render, even for a long inventory.
  const bySlot = new Map();
  const byItem = new Map();
  if (activeTab==='Equipped' || activeTab==='Inventory') {
    for (const slot of allSlots) {
      const options = compatible(slot);
      bySlot.set(slot,options);
      for (const item of options) {
        if (!byItem.has(item.id)) byItem.set(item.id,[]);
        byItem.get(item.id).push(slot);
      }
    }
  }
  const optionsForSlot = slot => bySlot.get(slot) || [];
  const aggregated = aggregateGearMods(gear);

  const editBag = fn => posseCtx.updateHero(heroId,h=>{
    const bag = ensureSidebags(h);
    const next = fn(bag);
    return next && {sidebags:next, sideBag:null, sideBagTokens:null};
  }, {atomic:true});
  const addPresetToSidebags = preset => {
    if (!preset) return;
    const id = uid();
    editBag(bag=>{
      if (bag.items.reduce((n,i)=>n+i.qty,0)>=bag.capacity) return null;
      const items = [...bag.items];
      const index = items.findIndex(i=>i.name.toLowerCase()===preset.name.toLowerCase());
      if (index<0) items.push({id,name:preset.name,qty:1,description:preset.description || ''});
      else items[index] = {...items[index],qty:items[index].qty+1};
      return {...bag,items};
    });
    setPresetQuery('');
  };
  const changeSidebagQty = (id,delta) => editBag(bag=>{
    if (delta>0 && bag.items.reduce((n,i)=>n+i.qty,0)>=bag.capacity) return null;
    const items = bag.items.map(i=>i.id===id ? {...i,qty:i.qty+delta} : i).filter(i=>i.qty>0);
    return {...bag,items};
  });
  const removeSidebagToken = id => editBag(bag=>({...bag,items:bag.items.filter(i=>i.id!==id)}));
  const saveCapacity = event => {
    const input = event.currentTarget;
    if (input.value!=='' && input.validity.valid) editBag(bag=>({...bag,capacity:Number(input.value)}));
    setCapacityDraft(null);
  };

  const addSlot = name => {
    const next = [...(extraSlots || []), name];
    setExtraSlots(next);
    change({ extraGearSlots: next });
  };

  // ---------- small helpers for UI bits ----------
  const isTwoHandMirrored = (slot, eq) =>
    (slot === 'Main Hand' || slot === 'Off Hand') &&
    eq?.twoHanded === true &&
    gear['Main Hand']?.id === eq?.id &&
    gear['Off Hand']?.id === eq?.id;

  const capacity = carryCapacity(viewHero, condRules);
  const {eqW, invW, total} = totalWeight(viewHero);
  const available = totalHandsAvailable(viewHero, condRules);
  const used = handsInUse(gear);
  const occupied = slot => gear[slot] && gear[slot].name !== 'Empty Slot';
  const hands = ['Main Hand', 'Off Hand'];
  const worn = allSlots.filter(slot=>!hands.includes(slot) && occupied(slot));
  const empty = allSlots.filter(slot=>!hands.includes(slot) && !occupied(slot));
  const fitting = empty.filter(slot=>optionsForSlot(slot).length);
  const remaining = empty.filter(slot=>!fitting.includes(slot));
  const selection = inventoryUnique.find(it=>it.id===sheet?.itemId);
  const close = () => setSheet(null);
  const openUpgrades = itemId => setSheet({kind:'upgrades',itemId});
  const owned = id => [...Object.values(gear),...inventoryUnique].find(i=>i?.id===id);

  function renderSlot(slot) {
    const item = occupied(slot) ? gear[slot] : null;
    const options = optionsForSlot(slot);
    const forbidden = condRules.forbidSlots.has(slot);
    const both = item && isTwoHandMirrored(slot,item);
    const controls = <div className={both?"gear-controls gear-both":"gear-controls"}>
        {(both ? hands : [slot]).map(target=>{
          const choices = target===slot ? options : optionsForSlot(target);
          if (item && !choices.length) return null;
          return <select key={target} aria-label={'Equip '+target} value="" disabled={condRules.forbidSlots.has(target) || !choices.length}
          onChange={e=>{if(e.target.value) {equipGear(target,e.target.value);close();}}}>
          <option value="" disabled>{both ? 'Swap · '+target : choices.length ? (item?'Swap item':'Choose item') : 'Empty'}</option>
          {choices.map(it=><option key={it.id} value={it.id}>
            {it.name}{it.twoHanded?' · Two-handed':''}{slot==='Blessed Aura' && it.description?' · '+it.description:''}
          </option>)}
        </select>;
        })}
        {!item && extraSlots.includes(slot) && !baseGearSlots.includes(slot) && <button onClick={()=>{
          if (confirm('Remove empty slot '+slot+'?')) {
            const next = extraSlots.filter(s=>s!==slot);
            setExtraSlots(next);
            change({extraGearSlots:next});
          }
        }}>Remove slot</button>}
        {item && <button onClick={()=>{equipGear(slot,'');close();}}>Unequip</button>}
      </div>;
    return <article key={slot} className="gear-slot" aria-label={both?"Both hands":slot}>
      <div className="gear-line">
        <b>{both ? "Both hands" : slot}</b>
        {both && <small>Two-handed</small>}
        {forbidden && <small className="gear-alert">Blocked by condition</small>}
      </div>
      {item ? <div className="card-row">
        <CardPicture item={item}><GearDetails item={item} slot={slot}/></CardPicture>
        <div>
          <button type="button" className="gear-manage" aria-haspopup="dialog"
            onClick={()=>setSheet({kind:'manage',slot,itemId:item.id})}>
            <b>{item.name.replace(/\s*\(Spirit \d\+\+?\)$/, '')} <span aria-hidden="true">›</span></b>
            {hands.includes(slot) && <WeaponLine item={item}/>}
          </button>
          <SlotButton item={item} open={openUpgrades} hero={viewHero}/>
        </div>
      </div> : controls}
      {item && sheet?.kind==='manage' && sheet.slot===slot && sheet.itemId===item.id &&
        <GearSheet title={item.name+' · '+(both?'Both hands':slot)} close={close} leave="Done">
          <GearDetails item={item} slot={slot} noUpgrades/>
          <SlotButton item={item} open={openUpgrades} hero={viewHero}/>
          {isUpgrade(item) && <button className="gear-primary" onClick={()=>openUpgrades(item.id)}>Attach to an Item</button>}
          {controls}
        </GearSheet>}
    </article>;
  }

  return (
    <div className="gear-page">
      <nav aria-label="Gear sections">
        {['Equipped','Inventory','Sidebags','Buffs'].map(t=>
          <button key={t} aria-current={activeTab===t?'page':undefined} onClick={()=>setActiveTab(t)}>{t}</button>)}
      </nav>
      <div className="gear-load">
        <div className={total>capacity?'gear-alert':''}>Carry Weight <b>{total} / {capacity}</b></div>
        <div>Hands <b>{used} / {available}</b></div>
        <small>Weight worn {eqW} · in bag {invW}</small>
        <small>Dark Stone carried: <b>{darkStoneCarried(viewHero)}</b></small>
        {total>capacity && <strong className="gear-alert">Over capacity by {total-capacity}</strong>}
      </div>
      {/* Equipped stat mods summary */}
      {(() => {
        const entries = Object.entries(aggregated).filter(([, v]) => v !== 0);
        if (!entries.length) return null;
        return (
          <div className="rounded-xl border bg-white/80 p-2">
            <button
              type="button"
              onClick={() => setShowStatMods((s) => !s)}
              className="flex items-center justify-between w-full text-sm font-semibold text-gray-700"
            >
              <span>Equipped stat mods</span>
              <span className="ml-2 text-sm">
                {showStatMods ? '▲' : '▼'}
              </span>
            </button>
            {showStatMods && (
              <div className="mt-2 text-sm text-gray-700 flex flex-wrap gap-2">
                {entries
                  .sort(([a], [b]) => a.localeCompare(b))
                  .map(([k, v]) => (
                    <span key={k} className="badge badge-ghost">
                      {statLabel(k)} {typeof v === 'string' ? v : (v > 0 ? `+${v}` : v)}
                    </span>
                  ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* Starting gear: offered once, never forced on a Hero already in play */}
      {(() => {
        if (viewHero.startingGearSettled) return null;
        const missing = missingStartingGear(viewHero);
        const { known, complete } = startingGearFor(viewHero);
        if (!missing.length && known) return null;
        const settle = (patch) => change({ ...patch, startingGearSettled: true });
        return (
          <section className="rounded-xl border border-gray-300 bg-white text-gray-900 p-3 space-y-2" aria-label="Starting gear">
            <div className="font-bold">Starting gear</div>
            <p className="text-sm">
              {missing.length > 0 && `Not on this Hero: ${missing.map(c => c.name).join(', ')}. `}
              {!known && 'The app has no printed starting gear for this class yet. Add it from your Hero sheet.'}
              {known && !complete && 'Your Hero sheet may list more.'}
            </p>
            <div className="flex flex-wrap gap-2">
              {missing.length > 0 && (
                <button type="button" className="btn min-h-[44px]" onClick={() => settle(grantStartingGear(viewHero))}>Add starting gear</button>
              )}
              <button type="button" className="btn min-h-[44px]" onClick={() => settle({})}>{missing.length ? 'Not needed' : 'Got it'}</button>
            </div>
          </section>
        );
      })()}

      {activeTab==='Equipped' && <>
        <div className="gear-line"><h3>Hands</h3><span>{Math.max(0,available-used)} free</span></div>
        <div className="gear-grid">{occupied('Main Hand') && isTwoHandMirrored('Main Hand',gear['Main Hand']) ? renderSlot('Main Hand') : hands.map(renderSlot)}</div>
        {!!worn.length && <><h3>Worn &amp; carried</h3><div className="gear-grid">{worn.map(renderSlot)}</div></>}
        {!!fitting.length && <><h3>Ready to equip</h3><div className="gear-grid">{fitting.map(renderSlot)}</div></>}
        {!!remaining.length && <details className="gear-empty">
          <summary>Other slots · {remaining.length}</summary>
          <div className="gear-grid">{remaining.map(renderSlot)}</div>
        </details>}
        <button onClick={()=>setSheet({kind:'slot'})}>Add slot</button>
      </>}
      {/* Inventory */}
      {activeTab === 'Inventory' && (
        <section className="rounded-2xl border bg-white/80 p-3 space-y-3">
          <div className="gear-controls">
            <h3 className="font-bold text-lg">Inventory · {invFiltered.length}</h3>
            <input
              type="search" aria-label="Search inventory"
              className="input input-sm min-w-0 flex-1"
              placeholder="Name or type"
              value={inventoryQuery}
              onChange={(e) => setInventoryQuery(e.target.value)}
            />
            {inventoryQuery && (
              <button className="btn btn-sm btn-ghost" onClick={() => setInventoryQuery('')}>Clear</button>
            )}
          </div>

          {dropStatus && <p role="status">{dropStatus}</p>}
          <details className="gear-add"><summary>Add starting gear or personal item</summary>
          {missingStarters.length > 0 ? <label className="block text-sm font-semibold">
            Missing starting gear · {viewHero.heroClass}
            <select className="mt-1 block min-h-[44px] w-full rounded border bg-white px-2 text-base"
              value="" onChange={e => {
                const id = e.target.value;
                if (!id) return;
                changeStored(h => {
                  const card = missingStartingGear(h).find(c => c.id === id);
                  return card ? { inventory: [...(h.inventory || []), newItem(card)] } : null;
                }).then(saved => { if (!saved) setDropStatus('Check your gear. This item may already be on the Hero.'); });
              }}>
              <option value="">Add a starting item…</option>
              {[...new Map(missingStarters.map(c => [c.id, c])).values()].map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label> : <p>No missing starting gear for this Hero.</p>}
          <label className="block text-sm">
            <span className="font-semibold">Personal Item</span> (new Heroes draw theirs when created)
            <select
              className="mt-1 block min-h-[44px] w-full rounded border bg-white px-2 text-base"
              value=""
              onChange={(e) => {
                const pick = e.target.value === 'random' ? drawPersonal(viewHero.heroClass) : personalItems.find((p) => p.id === e.target.value);
                if (pick) change((h) => ({ inventory: [...(h.inventory || []), newItem(pick)] }));
              }}
            >
              <option value="">Add a Personal Item...</option>
              {!!personalDeck(viewHero.heroClass).cards.length && <option value="random">Draw one at random</option>}
              {personalItems.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>

          </details>
          {!invFiltered.length && <p>{inventoryQuery ? 'No matching items.' : 'Your inventory is empty.'}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {invFiltered.map((item, i) => (
              <div key={`${item.id || item.name || 'inv'}-${i}`} className="rounded-xl border p-3 bg-white">
                <div className="gear-line font-bold">
                  <strong>{item.name}</strong>
                  {item.twoHanded && <span className="badge badge-outline text-sm">2-Handed</span>}
                </div>
                <div className="card-row"><CardPicture item={item}/><div>
                <small>{item.slot}</small>
                <WeaponLine item={item}/>
                <GearDetails item={item}/>
                </div></div>

                <SlotButton item={item} open={openUpgrades} hero={viewHero} brief/>
                {isUpgrade(item) && <button className="gear-primary gear-attach" disabled={!placesFor(viewHero,item).length} onClick={()=>openUpgrades(item.id)}>{placesFor(viewHero,item).length ? 'Attach to an Item' : 'No Item with room for this'}</button>}

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {(() => {
                    const slots = [...(byItem.get(item.id) || [])];
                    if (!slots.length) return null;
                    if (item.twoHanded && slots.includes('Main Hand') && slots.includes('Off Hand')) slots.splice(slots.indexOf('Off Hand'),1);
                    return <button className="gear-primary" onClick={()=>setSheet({kind:'equip',itemId:item.id,slots})}>Equip</button>;
                  })()}
                  <button onClick={()=>dropItem(item.id)} className="gear-remove">
                    Drop to Pool
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sidebags */}
      {activeTab === 'Sidebags' && (
        <section className="rounded-2xl border bg-white/80 p-3 space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="font-bold text-lg">Sidebags</div>
            <div className="text-sm">
              Capacity:&nbsp;
              <input
                type="number"
                aria-label="Sidebag capacity" className="input input-xs w-24"
                value={capacityDraft ?? sidebags.capacity}
                onBlur={saveCapacity}
                onKeyDown={e=>{if(e.key==='Enter') e.currentTarget.blur();}}
                min={0}
                onChange={(e) => setCapacityDraft(e.target.value)}
              />
            </div>
            <div className="text-sm text-gray-600">
              Used {sbUsed}/{sidebags.capacity} · {sbUsed>sidebags.capacity ? 'Over capacity by '+(sbUsed-sidebags.capacity) : sbFree+' free'}
            </div>
          </div>

          {/* Preset picker */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              aria-label="Token name" list="sidebag-presets"
              className="input"
              placeholder="Token name"
              value={presetQuery}
              onChange={(e) => setPresetQuery(e.target.value)}
            />
            <datalist id="sidebag-presets">
              {PRESETS.map((p, i) => (
                <option key={`${p.name}-${i}`} value={p.name}>Preset</option>
              ))}
            </datalist>
            <button
              className="btn"
              disabled={!tokenToAdd || sbFree<=0}
              onClick={() => addPresetToSidebags(tokenToAdd)}
              title={chosenPreset?.description || 'Type a token name'}
            >
              {tokenToAdd ? `Add ${tokenToAdd.name}` : 'Add token'}
            </button>
            {chosenPreset && (
              <span className="text-sm text-gray-600">
                <strong>{chosenPreset.name}</strong> — {chosenPreset.description}
              </span>
            )}
          </div>

          {/* Tokens grid */}
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
            {sidebags.items.length === 0 && (
              <div className="text-sm text-gray-500">No tokens in sidebags.</div>
            )}
            {sidebags.items.map((it) => (
              <div key={it.id} className="border rounded-xl p-2 flex flex-wrap items-start justify-between gap-2 bg-white">
                <div className="pr-2">
                  <div className="font-medium">{it.name}</div>
                  {(TOKEN_DESC_MAP.get((it.name || '').toLowerCase()) || it.description) && (
                    <div className="text-sm text-gray-700 mt-0.5">{TOKEN_DESC_MAP.get((it.name || '').toLowerCase()) || it.description}</div>
                  )}
                  <div className="text-sm text-gray-600 mt-1">Qty: {it.qty ?? 1}</div>
                </div>
                <div className="gear-controls">
                  <button className="btn btn-xs" aria-label={'Use one '+it.name} onClick={() => changeSidebagQty(it.id, -1)}>-</button>
                  <button className="btn btn-xs" aria-label={'Add one '+it.name} onClick={() => changeSidebagQty(it.id, +1)} disabled={sbFree <= 0}>+</button>
                  <button className="gear-remove" onClick={() => removeSidebagToken(it.id)}>Remove</button>
                </div>
              </div>
            ))}
          </div>

          <p className="text-sm text-gray-500">
            Adjust capacity for effects that change how much you can carry.
          </p>
        </section>
      )}

      {/* Buffs (once-per-adventure) */}
      {activeTab === 'Buffs' && (
        <section className="rounded-2xl border bg-white/80 p-3 space-y-3">
          <div className="gear-controls">
            <h3 className="font-bold text-lg">Once-per-adventure buffs</h3>
            <button className="btn btn-sm" onClick={()=>setSheet({kind:'buff'})}>+ Add Buff</button>
            {buffs.length > 0 && (
              <button className="btn btn-sm btn-ghost" onClick={resetBuffs}>Reset All</button>
            )}
          </div>

          {buffs.length === 0 && (
            <div className="text-gray-500 italic">
              No buffs yet. Add entries like “Prophetic Blessing (heal D6 Health/Sanity once)” or item one-shots.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {buffs.map((b) => (
              <div key={b.id} className={`rounded-xl border p-3 ${b.used ? 'bg-gray-100 opacity-80' : 'bg-white'}`}>
                <div className="gear-line">
                  <div className="font-semibold">{b.name}</div>
                  <div className="gear-controls">
                    <label className="flex min-h-[44px] items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={b.used}
                        onChange={() => toggleBuff(b.id)}
                      />
                      Used
                    </label>
                    <button className="btn btn-xs btn-ghost" onClick={() => removeBuff(b.id)}>Remove</button>
                  </div>
                </div>
                {b.notes && <div className="mt-1 text-sm text-gray-700">{b.notes}</div>}
              </div>
            ))}
          </div>

          <p className="text-sm text-gray-500">
            Use Reset All to make every buff available again.
          </p>
        </section>
      )}
      {sheet?.kind==='upgrades' && owned(sheet.itemId) && (isUpgrade(owned(sheet.itemId))
        ? <UpgradeSheet hero={viewHero} upgrade={owned(sheet.itemId)} act={changeStored} close={close}/>
        : <UpgradeSheet hero={viewHero} item={owned(sheet.itemId)} act={changeStored} close={close}/>)}
      {sheet?.kind==='equip' && <GearSheet title={selection?'Equip '+selection.name:'Item no longer available'} close={close}>
        {selection && <>
          <WeaponLine item={selection}/>
          <GearDetails item={selection}/>
          {sheet.slots.filter(slot=>optionsForSlot(slot).some(it=>it.id===selection.id)).map(slot=>{
            const next = equipItem(viewHero,slot,selection.id);
            const returned = next.inventory.filter(i=>!inventoryUnique.some(old=>old.id===i.id));
            return <button className="gear-choice" key={slot} onClick={()=>{equipGear(slot,selection.id);close();}}>
              {selection.twoHanded && hands.includes(slot)?'Both hands':slot}
              <small>{returned.length?'Returns '+returned.map(i=>i.name).join(' and ')+' to Inventory':'Empty'}</small>
            </button>;
          })}
        </>}
      </GearSheet>}
      {['slot','buff'].includes(sheet?.kind) && <GearSheet title={sheet.kind==='slot'?'New slot':'New buff'} close={close}>
        <form onSubmit={e=>{
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const name = data.get('name').trim();
          if (!name) return;
          if (sheet.kind==='slot') {
            if (allSlots.some(s=>s.toLowerCase()===name.toLowerCase())) {
              setSheet({...sheet,error:'That slot already exists.'});
              return;
            }
            addSlot(name);
          } else addBuff(name,data.get('notes').trim());
          close();
        }}>
          <label>Name<input name="name" required pattern=".*\S.*" /></label>
          {sheet.error && <p role="alert">{sheet.error}</p>}
          {sheet.kind==='buff' && <label>Effect or notes<textarea name="notes" rows="3"/></label>}
          <button className="gear-primary">{sheet.kind==='slot'?'Add slot':'Add buff'}</button>
        </form>
      </GearSheet>}
    </div>
  );
}

// ------------------------------ equip logic -------------------------------
function equipGearFactory(newest, change, condRules) {
  return function equipGear(slot, id) {
    const hero = newest();
    if (!id) { change(equipItem(hero, slot, '')); return; }

    const it = (hero.inventory || []).find(i => String(i?.id) === String(id));
    if (!it) return;
    if (condRules.forbidSlots.has(slot)) {
      alert('Cannot equip in this slot due to an active condition.');
      return;
    }
    if (isGun(it) && condRules.noGuns) {
      alert('Cannot equip: Guns are disabled by an active condition.');
      return;
    }
    if (isGun(it) && condRules.noGunsUnlessArtifact && !isArtifact(it)) {
      alert('Cannot equip: Non-Artifact Guns are disabled by an active condition.');
      return;
    }

    // Blessed Auras take the printed bonus so stats update straight away.
    const patch = equipItem(hero, slot, id, item => {
      const aura = slot === 'Blessed Aura' && churchBlessedAuras.find(a => a.id === cardIdOf(item));
      if (!aura) return item;
      const { effects: _drop, ...rest } = item;
      return { ...rest, mods: { ...(aura.mods || {}) }, description: aura.effect || '',
        effect: aura.effect || '', name: aura.name.replace(/\s*\(.*\)$/, '') };
    });
    if (handsInUse(patch.gear) > totalHandsAvailable(hero, condRules)) {
      alert('Cannot equip: not enough free hands (a condition reduces available hands).');
      return;
    }
    change(patch);
  };
}
