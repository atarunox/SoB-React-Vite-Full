import {campaignStorage} from '../utils/campaignStorage.js';
import './PosseTab.css';
import { getConditionRules } from '../utils/conditionRules';
import { shopDataById } from '../data/shopDataByID';
import { RichText } from '../utils/richText';
import { isDead } from '../utils/heroConditions';
import React, { useMemo, useState, useEffect } from "react";
import { usePosse } from "../context/PosseContext";
import { calculateCurrentStats } from "../utils/calculateStats";
import sanitizeHero from "../utils/sanitizeHero";

function getId(h) {
  return h?.id || h?.localId;
}

// Roster status: active (in the posse) → benched (out this session) → retired (Hall of Fame).
const statusOf = (h) => h?.rosterStatus || "active";
const ROSTER_STATUS_RANK = { active: 0, benched: 1, retired: 2 };

const normalizeKey = (key = "") =>
  key
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/(?:^|\s)\S/g, (a) => a.toUpperCase());

function EntrySheet({ dialog, close }) {
  const ref = React.useRef(null);
  const {title, action, kind, message, save} = dialog;
  const [name, setName] = useState('');
  useEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  function submit(event) {
    event.preventDefault();
    if (kind && !name.trim()) return;
    const data = new FormData(event.currentTarget);
    save({name:name.trim(), notes:data.get('notes')?.trim(), source:data.get('source')?.trim(), qty:Number(data.get('qty'))});
    close();
  }
  return <dialog className="posse-sheet" ref={ref} aria-label={title} onCancel={close}>
    <form onSubmit={submit}>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {kind && <>
        <label>Name<input value={name} onChange={e=>setName(e.target.value)} required /></label>
        {kind==='buff' ? <label>Source<input name="source" placeholder="Town trait, bounty or event" /></label>
          : <label>Quantity<input name="qty" type="number" inputMode="numeric" defaultValue="1" min="1" required /></label>}
        <label>{kind==='buff'?'Effect or notes':'Notes'}<textarea name="notes" rows="3" /></label>
      </>}
      <div className="posse-actions">
        <button type="button" onClick={close}>Cancel</button>
        <button className={kind?'primary':'danger'} disabled={kind && !name.trim()}>{action}</button>
      </div>
    </form>
  </dialog>;
}

function StatCard({label,value}) {
  return <div><dt>{label}</dt><dd>{value}</dd></div>;
}

function fmtRange(cur, max) {
  const a = Number(cur ?? 0);
  const b = Number(max ?? 0);
  return `${a} / ${b}`;
}

// best-effort carry weight calculation across common shapes
function computeCarryNow(hero) {
  if (!hero || typeof hero !== "object") return 0;
  // A two-handed weapon occupies two slots but contributes weight once.
  const slots = hero.gear && Object.keys(hero.gear).length ? hero.gear :
    hero.equippedSlots || hero.slots || hero.equipmentSlots || hero.equipment || hero.equipped || hero.equippedItems;
  function sum(items) {
    const seen = new Set();
    return items.flat().reduce((total,item)=>{
      if (!item || item.noWeight || item.name==='Empty Slot' || seen.has(item.id)) return total;
      if (item.id != null) seen.add(item.id);
      let raw = item.value?.weight ?? item.weightIcons ?? item.weight ?? item.Weight ?? item.w;
      if (raw && typeof raw==='object') raw = raw.amount ?? raw.value ?? raw.val;
      return total + Number(String(raw).replace(/[, ]/g,'').match(/-?\d+(\.\d+)?/)?.[0] || 0);
    },0);
  }
  if (!slots && !hero.inventory) return hero.carryWeight ?? 0;
  return sum(Object.values(slots || {})) + sum(hero.inventory || []);
}

// Human-readable class label appended after the name
function prettyClass(raw) {
  if (!raw) return "Unknown";
  const compact = String(raw).replace(/[\s_]+/g, "");
  const alias =
    { USMarshal: "USMarshall" }[compact] || compact;
  const human = alias.replace(/([a-z])([A-Z])/g, "$1 $2");
  return alias === "USMarshall" ? "US Marshal" : human;
}

const uid = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const POSSE_BUFFS_KEY = "sob:posseBuffs";
const POSSE_ITEMS_KEY = "sob:posseItems";
const TREASURE_POOL_KEY = "sob:treasurePool";

const hasBrowserStorage =
  typeof window !== "undefined" && typeof campaignStorage !== "undefined";

function loadArrayFromStorage(key) {
  if (!hasBrowserStorage) return [];
  try {
    const raw = campaignStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function PosseTab({createHero}) {
  const { posse, activeHeroId, setActiveHeroId, updateHero, removeHero } = usePosse();

  const handleRemoveHero = (id, heroName) => {
    if (!removeHero || id == null) return;
    confirmAction('Delete '+heroName+'?', 'Delete permanently',()=>removeHero(id),
      'This removes the hero from the database and cannot be undone. Bench or retire the hero to keep the character.');
  };

  const setHeroStatus = (id, status) => {
    if (!updateHero || id == null) return;
    updateHero(id, (h) => ({ ...h, rosterStatus: status }));
    if (status !== "active" && id === activeHeroId) setActiveHeroId?.(null);
  };

  const [activeTab, setActiveTab] = useState("Overview");
  const [posseBuffs, setPosseBuffs] = useState(() =>
    loadArrayFromStorage(POSSE_BUFFS_KEY)
  );
  const [posseItems, setPosseItems] = useState(() =>
    loadArrayFromStorage(POSSE_ITEMS_KEY)
  );
  const [treasurePool, setTreasurePool] = useState(() =>
    loadArrayFromStorage(TREASURE_POOL_KEY)
  );

  // Persist buffs/items whenever they change
  useEffect(() => {
    if (!hasBrowserStorage) return;
    try {
      campaignStorage.setItem(POSSE_BUFFS_KEY, JSON.stringify(posseBuffs));
    } catch {}
  }, [posseBuffs]);

  useEffect(() => {
    if (!hasBrowserStorage) return;
    try {
      campaignStorage.setItem(POSSE_ITEMS_KEY, JSON.stringify(posseItems));
    } catch {}
  }, [posseItems]);

  useEffect(() => {
    if (!hasBrowserStorage) return;
    try {
      campaignStorage.setItem(TREASURE_POOL_KEY, JSON.stringify(treasurePool));
    } catch {}
  }, [treasurePool]);

  useEffect(() => {
    if (!hasBrowserStorage) return;
    if (activeTab === "Posse Buffs") {
      setPosseBuffs(loadArrayFromStorage(POSSE_BUFFS_KEY));
    } else if (activeTab === "Posse Items") {
      setPosseItems(loadArrayFromStorage(POSSE_ITEMS_KEY));
    } else if (activeTab === "Treasure Pool") {
      setTreasurePool(loadArrayFromStorage(TREASURE_POOL_KEY));
    }
  }, [activeTab]);

  const sorted = useMemo(() => {
    return [...(posse || [])].sort((a, b) => {
      const ra = ROSTER_STATUS_RANK[statusOf(a)] ?? 0;
      const rb = ROSTER_STATUS_RANK[statusOf(b)] ?? 0;
      if (ra !== rb) return ra - rb; // active → benched → retired
      if (getId(a) === activeHeroId) return -1;
      if (getId(b) === activeHeroId) return 1;
      return 0;
    });
  }, [posse, activeHeroId]);

  const [dialog, setDialog] = useState(null);
  const confirmAction = (title, action, save, message) => setDialog({title,action,save,message});
  const addPosseBuff = () => setDialog({
    kind:'buff', title:'New posse buff', action:'Add buff',
    save:({name,source,notes})=>setPosseBuffs(prev=>[...prev,{id:uid(),name,source,notes,used:false}])
  });
  const addPosseItem = () => setDialog({
    kind:'item', title:'New shared item', action:'Add item',
    save:({name,qty,notes})=>setPosseItems(prev=>[...prev,{id:uid(),name,qty,notes}])
  });

  const togglePosseBuffUsed = (id) => {
    setPosseBuffs((prev) =>
      prev.map((b) => (b.id === id ? { ...b, used: !b.used } : b))
    );
  };

  const changePosseItemQty = (id, delta) => {
    setPosseItems((prev) =>
      prev
        .map((it) =>
          it.id === id
            ? { ...it, qty: Math.max(0, Number(it.qty ?? 1) + delta) }
            : it
        )
        .filter((it) => (it.qty ?? 0) > 0)
    );
  };

  const [claiming, setClaiming] = useState(false);
  const [receipt, setReceipt] = useState('');
  const claimTreasure = async (item, hero) => {
    if (claiming) return;
    const claimed = {...item, _claimedAt:Date.now()};
    setClaiming(true);
    setReceipt('Saving '+item.name+'…');
    try {
      const saved = await updateHero(getId(hero), current => {
        const inventory = Array.isArray(current.inventory) ? current.inventory : [];
        if (inventory.some(it=>it?.id===item.id)) return null;
        return {inventory:[...inventory,claimed], updatedAt:claimed._claimedAt};
      }, {atomic:true});
      if (!saved) {
        setReceipt('Could not give this item. It is still in Treasure.');
        return;
      }
      // A player may leave this page or drop another item during a cloud save.
      const remaining = loadArrayFromStorage(TREASURE_POOL_KEY).filter(it=>it.id!==item.id);
      campaignStorage.setItem(TREASURE_POOL_KEY,JSON.stringify(remaining));
      setTreasurePool(remaining);
      setReceipt(item.name+' given to '+(hero.name || hero.heroName || hero.heroClass || 'hero')+'.');
    } catch {
      setReceipt('Check the hero’s inventory before trying again. The transfer could not be verified.');
    } finally {
      setClaiming(false);
    }
  };

  const counts = sorted.reduce((acc,h)=>{
    const status = statusOf(h);
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  },{});
  const tabs = { Overview:'Roster', 'Treasure Pool':'Treasure', 'Posse Buffs':'Buffs', 'Posse Items':'Items' };
  return (
    <section className="posse-page" aria-label="Posse">
      <div className="posse-head">
        <h2>Posse</h2>
        <span>{counts.active || 0} active{counts.benched ? ' · '+counts.benched+' benched':''}{counts.retired ? ' · '+counts.retired+' retired':''}</span>
      </div>
      <nav aria-label="Posse sections">
        {Object.entries(tabs).map(([tab,label])=>
          <button key={tab} aria-current={activeTab===tab?'page':undefined} onClick={()=>setActiveTab(tab)}>{label}</button>)}
      </nav>
      {activeTab !== 'Overview' && <p className="posse-local">Saved on this device only</p>}
      {activeTab === "Overview" && <div className="posse-roster">
        {createHero && <button style={{gridColumn:'1/-1'}} onClick={createHero}>Create new hero</button>}
        {!sorted.length && <p>Create your first hero to start a posse.</p>}
        {sorted.map((hero) => {
          const id = getId(hero);
          const isActive = id === activeHeroId;

          // Sanitize first so resource pools default like the rest of the app
          // (a raw posse entry may lack maxHealth/currentHealth, which showed as 0/0).
          const h = sanitizeHero(hero) || hero || {};

          // Derived max stats from the same pipeline as StatsTab
          const { stats: ms } = calculateCurrentStats(h);
          const maxHealth = Number(
            ms[normalizeKey("Health")] ??
              h.maxHealth ??
              h.stats?.Health ??
              0
          );
          const maxSanity = Number(
            ms[normalizeKey("Sanity")] ??
              h.maxSanity ??
              h.stats?.Sanity ??
              0
          );
          const maxGrit = Number(
            ms[normalizeKey("Grit")] ??
              h.maxGrit ??
              h.Grit ??
              h.stats?.Grit ??
              0
          );
          const maxCorruption = Number(
            ms[normalizeKey("Max Corruption")] ??
              h.maxCorruption ??
              h.stats?.["Max Corruption"] ??
              5
          );
          const initiative =
            ms[normalizeKey("Initiative")] ??
            h.initiative ??
            h.stats?.Initiative ??
            "—";
          const strength = Number(
            ms[normalizeKey("Strength")] ?? h.stats?.Strength ?? 0
          );
          const maxCarry = Math.max(0, strength + 5 + Number(getConditionRules(h).carryCapacityDelta || 0));
          const carryNow = computeCarryNow(h);

          const currentHealth = Number(
            h.currentHealth ?? h.health ?? 0
          );
          const currentSanity = Number(
            h.currentSanity ?? h.sanity ?? 0
          );
          const currentGrit = Number(ms.CurrentGrit ?? h.currentGrit ?? h.grit ?? 0);
          const currentCorruption = Number(
            h.currentCorruption ?? h.corruption ?? 0
          );

          const name =
            hero.name ||
            hero.heroName ||
            hero.displayName ||
            hero.heroClass ||
            "Unnamed Hero";
          const classDisplay = prettyClass(
            hero.heroClass || hero.classCard?.name
          );
          const level = hero.level ?? hero.stats?.Level ?? 1;
          const status = statusOf(hero);

          return <article key={id} aria-label={name} className={isActive?'selected':''}>
            <details>
              <summary>
                <span className="posse-identity">
                  <strong>{name}</strong>
                  {isDead(h) && <b>Dead</b>}
                  {isActive && <b>Selected</b>}
                  {status !== 'active' && <b>{status==='retired'?'Hall of Fame':'Benched'}</b>}
                  <small>{classDisplay} · Level {level}</small>
                </span>
                <dl className="posse-stats">
                  <StatCard label="Health" value={fmtRange(currentHealth,maxHealth)} />
                  <StatCard label="Sanity" value={fmtRange(currentSanity,maxSanity)} />
                  <StatCard label="Grit" value={fmtRange(currentGrit,maxGrit)} />
                  <StatCard label="Corruption" value={fmtRange(currentCorruption,maxCorruption)} />
                </dl>
              </summary>
              <dl className="posse-stats secondary">
                <StatCard label="Initiative" value={initiative} />
                <StatCard label="Gold" value={'$'+(hero.gold ?? 0)} />
                <StatCard label="Carry" value={fmtRange(carryNow,maxCarry)} />
              </dl>
              {hero.chosenLocation && <p>{shopDataById[hero.chosenLocation]?.name || normalizeKey(String(hero.chosenLocation).replace(/([a-z])([A-Z])/g,'$1 $2'))}{hero.isDone?' · Done for the day':''}</p>}
              <div className="posse-actions">
                {status==='active' && <button onClick={()=>setHeroStatus(id,'benched')}>Bench</button>}
                {status!=='active' && <button className="primary" onClick={()=>setHeroStatus(id,'active')}>{status==='retired'?'Restore':'Return'} to Posse</button>}
                {status!=='retired' && <button onClick={()=>setHeroStatus(id,'retired')}>Retire</button>}
              </div>
              <details className="posse-delete">
                <summary>Remove hero</summary>
                <button className="danger" onClick={()=>handleRemoveHero(id,name)}>Delete permanently</button>
              </details>
            </details>
            {status==='active' && !isActive && <button className="mt-2 w-full" onClick={()=>setActiveHeroId?.(id)}>Select {name}</button>}
          </article>;
        })}
      </div>}
      {activeTab==='Treasure Pool' && <>
        <h3>Treasure Pool · {treasurePool.length}</h3>
        {receipt && <p role="status">{receipt}</p>}
        <fieldset disabled={claiming} className="min-w-0 space-y-3">
        {!treasurePool.length && <p>Drop an item from Gear to give it to another hero here.</p>}
        {treasurePool.map(item=><article key={item.id}>
          <h3>{item.name}</h3>
          <p>{[item.slot,item.value>0 && '$'+item.value,item.weight>0 && 'Weight '+item.weight,
            item._droppedBy && 'From '+item._droppedBy].filter(Boolean).join(' · ')}</p>
          {[...new Set([item.description || item.effect, item.effects].flat().filter(line=>typeof line==='string' && line.trim()))]
            .map(line=><p key={line}><RichText text={line}/></p>)}
          <strong>{Object.entries(item.mods || {}).filter(([,v])=>typeof v==='number' && v)
            .map(([k,v])=>k+' '+(v>0?'+':'')+v).join(' · ')}</strong>
          <details>
            <summary>Give to a hero</summary>
            <div className="posse-actions">
              {sorted.map(h=><button key={getId(h)} onClick={()=>claimTreasure(item,h)}>
                Give to {h.name || h.heroName || h.heroClass || 'Hero'}{statusOf(h)!=='active'?' · '+statusOf(h):''}{isDead(h)?' · Dead':''}
              </button>)}
            </div>
          </details>
          <button className="danger" onClick={()=>confirmAction('Discard '+item.name+'?', 'Discard',()=>setTreasurePool(prev=>prev.filter(it=>it.id!==item.id)))}>Discard</button>
        </article>)}
        {!!treasurePool.length && <button className="danger" onClick={()=>confirmAction('Discard all treasure?', 'Discard all',()=>setTreasurePool([]))}>Discard all</button>}
        </fieldset>
      </>}
      {activeTab==='Posse Buffs' && <>
        <div className="posse-head"><h3>Posse buffs</h3><button className="primary" onClick={addPosseBuff}>Add buff</button></div>
        {!posseBuffs.length && <p>Track bounties, Town traits and effects that apply to the whole posse.</p>}
        {posseBuffs.map(b=><article key={b.id}>
          <h3>{b.name}</h3>
          {b.source && <small>{b.source}</small>}
          {b.notes && <p>{b.notes}</p>}
          <div className="posse-actions">
            <button aria-pressed={!!b.used} onClick={()=>togglePosseBuffUsed(b.id)}>{b.used?'Used · Reactivate':'Active · Mark used'}</button>
            <button className="danger" onClick={()=>confirmAction('Remove '+b.name+'?', 'Remove',()=>setPosseBuffs(prev=>prev.filter(it=>it.id!==b.id)))}>Remove</button>
          </div>
        </article>)}
        {posseBuffs.some(b=>b.used) && <button onClick={()=>confirmAction('Reactivate all buffs?', 'Reset used',()=>setPosseBuffs(prev=>prev.map(b=>({...b,used:false}))))}>Reset used</button>}
      </>}
      {activeTab==='Posse Items' && <>
        <div className="posse-head"><h3>Shared items</h3><button className="primary" onClick={addPosseItem}>Add item</button></div>
        {!posseItems.length && <p>Keep group maps, tokens and supplies here. Use Gear for a hero’s own items.</p>}
        {posseItems.map(it=><article key={it.id}>
          <h3>{it.name}</h3>
          {it.notes && <p>{it.notes}</p>}
          <div className="posse-actions">
            <button aria-label="Decrease quantity" disabled={it.qty<=1} onClick={()=>changePosseItemQty(it.id,-1)}>−</button>
            <strong>Qty {it.qty ?? 1}</strong>
            <button aria-label="Increase quantity" onClick={()=>changePosseItemQty(it.id,1)}>+</button>
            <button className="danger" onClick={()=>confirmAction('Remove '+it.name+'?', 'Remove',()=>setPosseItems(prev=>prev.filter(i=>i.id!==it.id)))}>Remove</button>
          </div>
        </article>)}
        {!!posseItems.length && <button className="danger" onClick={()=>confirmAction('Clear all shared items?', 'Clear all',()=>setPosseItems([]))}>Clear all</button>}
      </>}
      {dialog && <EntrySheet dialog={dialog} close={()=>setDialog(null)} />}
    </section>
  );
}
