import {recoverPools,withVitals} from '../../utils/heroVitals';
// src/components/DM/DMUpkeepPanel.jsx
// DM-side upkeep helpers that the app can apply on the DM's say-so:
//  • Dark Stone end-of-adventure Corruption roll (two-stage, with Willpower saves)
//  • Post-KO recovery heal (2D6 pool, DM distributes between Health & Sanity)
//  • Start-of-Mission Grit reset (1 Grit for every active hero)
// Nothing auto-resolves: the DM rolls, sees the breakdown, then chooses to apply.
import React, { useState } from 'react';
import { usePosse } from '../../context/PosseContext';
import { corruptionPatch, isDead, maxGritOf, willpowerOf } from '../../utils/heroConditions';
import { getConditionRules } from '../../utils/conditionRules';
import { calculateCurrentStats } from '../../utils/calculateStats';
import { useHouseRules } from '../../utils/houseRules';

const d6 = () => 1 + Math.floor(Math.random() * 6);

const heroId = (h) => h.id || h.localId;
const isActive = (h) => (h?.rosterStatus ?? 'active') === 'active';

// Willpower target (e.g. "5+" -> 5), mirrors the project's save pattern
const wpTarget = (h) => {
  const wpStr = willpowerOf(h);
  return Number(String(wpStr).match(/\d+/)?.[0]) || 5;
};

function Dice({ rolls, hitUnder, saveAt }) {
  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {rolls.map((n, i) => {
        const hit = hitUnder != null && n <= hitUnder;
        const save = saveAt != null && n >= saveAt;
        const cls = save
          ? 'bg-green-200 border-green-600'
          : hit
          ? 'bg-red-200 border-red-600'
          : 'bg-gray-100 border-gray-400';
        return (
          <span
            key={i}
            className={`inline-flex items-center justify-center w-7 h-7 text-sm font-bold border rounded ${cls}`}
          >
            {n}
          </span>
        );
      })}
    </div>
  );
}

function Section({ title, children, subtitle }) {
  return <section className="town-box space-y-2">
    <h3>{title}</h3>
    {subtitle && <p className="town-hint">{subtitle}</p>}
    {children}
  </section>;
}

export default function DMUpkeepPanel() {
  const { posse, updateHero, commitInventory } = usePosse();
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState('');
  const lock = React.useRef(false);
  async function save(action) {
    if (lock.current) return false;
    lock.current=true;
    setSaving(true);
    setError('');
    try {
      if (await action()) return true;
      setError('Upkeep was not saved. Check the current hero and connection before retrying.');
      return false;
    } finally {lock.current=false;setSaving(false);}
  }
  const houseRules = useHouseRules();
  const heroes = Array.isArray(posse) ? posse.filter(h=>isActive(h) && !isDead(h)) : [];
  const gritToMax = houseRules.startingGrit === 'max';
  const startGritFor = (h) => (gritToMax ? maxGritOf(h) || 1 : 1);

  // --- Dark Stone end-of-adventure --------------------------------------
  const [dsResults, setDsResults] = useState({}); // id -> result

  const rollDarkStone = (h) => {
    const id = heroId(h);
    const ds = Number(h.darkStone ?? 0);
    if (ds <= 0) {
      setDsResults((r) => ({ ...r, [id]: { ds: 0, none: true } }));
      return;
    }
    const dsRolls = Array.from({ length: ds }, d6);     // D6 per Dark Stone
    const hits = dsRolls.filter((n) => n <= 3).length // 1-3 => Corruption Hit
      * (getConditionRules(h).dsCorruptionOn123IsTwoHits ? 2 : 1);  // Dark Temptation
    const target = wpTarget(h);
    const saveRolls = Array.from({ length: hits }, d6); // Willpower save per hit
    const blocks = saveRolls.filter((n) => n >= target).length;
    const unblocked = Math.max(0, hits - blocks);
    const before = Number(h.currentCorruption ?? 0);
    const max = Number(calculateCurrentStats(h).stats['Max Corruption'] ?? 5);
    setDsResults((r) => ({
      ...r,
      [id]: { ds, dsRolls, hits, target, saveRolls, blocks, unblocked, before, max, applied: false },
    }));
  };

  const applyDarkStone = async (h) => {
    const id = heroId(h);
    const res = dsResults[id];
    if (!res || res.applied || res.none) return;
    if (!await save(()=>updateHero(id,latest=>{
      if (Number(latest.darkStone ?? 0)!==res.ds || wpTarget(latest)!==res.target ||
          Number(latest.currentCorruption ?? 0)!==res.before || isDead(latest)) return null;
      return corruptionPatch(latest,res.before+res.unblocked);
    },{atomic:true,requirePatch:true}))) return;
    setDsResults((r) => ({ ...r, [id]: { ...res, applied: true } }));
  };

  // --- Post-KO heal (2D6 pool) ------------------------------------------
  const [koHeroId, setKoHeroId] = useState('');
  const [koKind, setKoKind] = useState('Health'); // which pool hit 0 (for the chart reminder)
  const [koPool, setKoPool] = useState(null);      // { rolls, total, toHealth }
  const koHero = heroes.find((h) => heroId(h) === koHeroId) || null;

  const rollKoHeal = () => {
    const rolls = [d6(), d6()];
    const total = rolls[0] + rolls[1];
    const h=withVitals(koHero);
    const hp=Math.max(0,h.maxHealth-h.currentHealth), sanity=Math.max(0,h.maxSanity-h.currentSanity);
    const usable=Math.min(total,hp+sanity);
    setKoPool({ rolls, total:usable, toHealth:Math.min(hp,usable), min:Math.max(0,usable-sanity), max:Math.min(hp,usable),
      expected:{currentHealth:koHero.currentHealth,currentSanity:koHero.currentSanity,maxHealth:koHero.maxHealth,maxSanity:koHero.maxSanity} });
  };

  const applyKoHeal = async () => {
    if (!koHero || !koPool) return;
    const id = heroId(koHero);
    const toHealth = Math.max(0, Math.min(koPool.total, koPool.toHealth));
    const toSanity = koPool.total - toHealth;
    if (!await save(()=>updateHero(id,latest=>isDead(latest) ? null :
      recoverPools(latest,toHealth,toSanity),{atomic:true,requirePatch:true,expected:koPool.expected}))) return;
    setKoPool(null);
    setKoHeroId('');
  };

  // --- Start-of-Mission Grit reset --------------------------------------
  const [gritDone, setGritDone] = useState(false);
  const resetGrit = async () => {
    if (!await save(()=>commitInventory(heroes.map(heroId),latest=>({
      heroes:latest.map(h=>isActive(h) && !isDead(h) ? {currentGrit:startGritFor(h)} : null)
    })))) return;
    setGritDone(true);
    setTimeout(() => setGritDone(false), 2500);
  };



  return (
    <fieldset disabled={saving} className="dm-town town-upkeep min-w-0">
      <h2>Upkeep</h2>
      {error && <p role="alert">{error}</p>}

      {/* Dark Stone end-of-adventure */}
      <Section
        title="Dark Stone check"
        subtitle="After the adventure, roll a D6 per Dark Stone. Each 1–3 causes a Corruption Hit. Save with Willpower per hit. No Grit rerolls on the D6."
      >
        {heroes.length === 0 && <p className="text-sm text-gray-500">No active heroes.</p>}
        <div className="space-y-2">
          {heroes.map((h) => {
            const id = heroId(h);
            const res = dsResults[id];
            const ds = Number(h.darkStone ?? 0);
            return (
              <div key={id} className="border rounded p-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="font-semibold">
                    {h.name || h.heroClass || 'Hero'}
                    <span className="ml-2 text-xs font-normal text-gray-600">
                      Dark Stone: {ds} · WP {wpTarget(h)}+
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => rollDarkStone(h)}
                  >
                    Roll
                  </button>
                </div>

                {res && res.none && (
                  <p className="text-sm text-gray-500 mt-1">No Dark Stone carried.</p>
                )}

                {res && !res.none && (
                  <div className="mt-2 text-sm">
                    <div>Dark Stone dice (1–3 = Hit):</div>
                    <Dice rolls={res.dsRolls} hitUnder={3} />
                    <div className="mt-1">
                      Corruption Hits: <b>{res.hits}</b>
                    </div>
                    {res.hits > 0 && (
                      <>
                        <div className="mt-1">Willpower saves ({res.target}+ blocks):</div>
                        <Dice rolls={res.saveRolls} saveAt={res.target} />
                        <div className="mt-1">
                          Blocked <b>{res.blocks}</b> · Unblocked <b>{res.unblocked}</b>
                        </div>
                      </>
                    )}
                    <div className="mt-1">
                      Corruption: {res.before} → <b>{res.before + res.unblocked}</b> / {res.max}
                      {res.before + res.unblocked >= res.max && (
                        <span className="text-purple-700 font-semibold">
                          {' '}— threshold reached: draw Mutation in Charts
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm mt-2 ${res.applied ? 'btn-disabled' : 'btn-secondary'}`}
                      disabled={res.applied || res.unblocked === 0}
                      onClick={() => applyDarkStone(h)}
                    >
                      {res.applied
                        ? 'Applied'
                        : res.unblocked === 0
                        ? 'Nothing to apply'
                        : `Apply +${res.unblocked} Corruption`}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Section>

      {/* Post-KO heal */}
      <Section
        title="Post-KO Recovery"
        subtitle="A Hero at 0 Health or Sanity now gets a prompt with every step. Use this only for healing outside of it. After a KO, draw the chart in Charts (Injury if Health hit 0, Madness if Sanity hit 0), then heal 2D6 split as you like."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <select
            className="select select-bordered"
            aria-label="Recovering hero" value={koHeroId}
            onChange={(e) => { setKoHeroId(e.target.value); setKoPool(null); }}
          >
            <option value="">Select Hero</option>
            {heroes.map((h) => (
              <option key={heroId(h)} value={heroId(h)}>
                {h.name || h.heroClass || 'Hero'}
              </option>
            ))}
          </select>
          <select
            className="select select-bordered"
            aria-label="Knockout cause" value={koKind}
            onChange={(e) => setKoKind(e.target.value)}
          >
            <option value="Health">Health hit 0 → Injury</option>
            <option value="Sanity">Sanity hit 0 → Madness</option>
          </select>
        </div>

        {koHero && (
          <div className="mt-2 text-sm">
            <div className="text-xs text-gray-600">
              Reminder: draw {koKind === 'Health' ? 'Injury' : 'Madness'} for {koHero.name} in the Charts panel.
            </div>
            <button type="button" className="btn btn-sm btn-primary mt-2" onClick={rollKoHeal}>
              Roll 2D6 Heal
            </button>

            {koPool && (
              <div className="mt-2">
                <Dice rolls={koPool.rolls} />
                <div className="mt-1">{koPool.total ? <>Assign <b>{koPool.total}</b> usable healing points between Health and Sanity.</> : 'Already at full Health and Sanity.'}</div>
                <div className="flex items-center gap-2 mt-1">
                  <label className="text-xs">To Health</label>
                  <input
                    type="range" aria-label="Healing assigned to Health"
                    min={koPool.min}
                    max={koPool.max}
                    value={koPool.toHealth}
                    onChange={(e) => setKoPool({ ...koPool, toHealth: Number(e.target.value) })}
                    className="flex-1"
                  />
                  <span className="text-sm whitespace-nowrap">
                    +{koPool.toHealth} HP / +{koPool.total - koPool.toHealth} San
                  </span>
                </div>
                <button type="button" className="btn btn-sm btn-secondary mt-2" disabled={!koPool.total} onClick={applyKoHeal}>
                  Apply Heal
                </button>
              </div>
            )}
          </div>
        )}
      </Section>

      {/* Start-of-Mission Grit */}
      <Section
        title="Start of Mission"
        subtitle={gritToMax
          ? 'House rule: each hero begins a Mission at their full max Grit.'
          : 'Each hero begins a Mission with 1 Grit (regardless of max).'}
      >
        <button type="button" className="btn btn-sm btn-primary" onClick={resetGrit}>
          {gritToMax ? 'Set all active heroes to max Grit' : 'Set all active heroes to 1 Grit'}
        </button>
        {gritDone && <span className="ml-2 text-green-700 font-semibold">Done.</span>}
        <p className="mt-1 text-[11px] text-gray-500">Change this in DM → Options → House Rules.</p>
      </Section>
    </fieldset>
  );
}
