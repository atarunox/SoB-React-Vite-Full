// src/components/UpgradeTab.jsx
import React, { useMemo, useCallback, useEffect, useState } from 'react';
import getSkillTree from '../data/getSkillTree';
import getLevelingChart from '../data/getLevelingChart';
import './SkillTree.css';
import LevelRoller from './LevelRoller';
import { usePosse } from '../context/PosseContext';
import { maxGritOf } from '../utils/heroConditions';
import { pendingSkills, rewardText, skillEffects } from '../utils/progression';

// helpers
const norm = (s) => (s || '').trim().toLowerCase();
const skillKeyOf = (skill) => (skill?.id || skill?.name || '').trim();

function EffectsInline({ effects = {} }) {
  const entries = Object.entries(effects);
  if (!entries.length) return null;
  const THRESH_KEYS = new Set(['armor', 'spirit armor', 'defense', 'willpower']);
  const fmt = (k, v) => {
    if (typeof v === 'number') {
      const s = v > 0 ? `+${v}` : `${v}`;
      return THRESH_KEYS.has(norm(k)) ? `${s} (better)` : s;
    }
    return String(v);
  };
  return (
    <div className="text-xs italic text-amber-800 mb-1">
      Effects:{' '}
      {entries.map(([k, v], i) => (
        <span key={k}>
          {k} {fmt(k, v)}
          {i < entries.length - 1 ? ', ' : ''}
        </span>
      ))}
    </div>
  );
}

export default function UpgradeTab({ hero }) {
  const { updateHero: cloudUpdateHero, getLatestHero } = usePosse();

  // Normalize class key to match your get* maps
  const heroId = useMemo(() => hero?.id || hero?.localId, [hero?.id, hero?.localId]);
  const heroClass = useMemo(
    () => (hero?.heroClass || '').replace(/\s+/g, ''),
    [hero?.heroClass]
  );

  const upgradeTree = useMemo(() => getSkillTree(heroClass) || [], [heroClass]);
  const levelChart = useMemo(() => getLevelingChart(heroClass), [heroClass]);
  const heroSkills = useMemo(
    () => (Array.isArray(hero?.skills) ? hero.skills : []),
    [hero?.skills]
  );

  const [longPressedSkill, setLongPressedSkill] = useState(null);

  // ---- selection helpers (support id or name) ----
  const hasSkillIn = useCallback((list, skill) => {
    const key = skillKeyOf(skill);
    const nm = skill?.name || '';
    return (list || []).some((s) => norm(s) === norm(key) || norm(s) === norm(nm));
  }, []);

  const hasSkill = useCallback(
    (skill) => hasSkillIn(heroSkills, skill),
    [heroSkills, hasSkillIn]
  );

  // ---- centralized save: persist + mirror to active hero ----
  const savePatch = useCallback(
    (patch) => {
      if (!heroId) return;
      cloudUpdateHero({ id: heroId, ...patch });
    },
    [heroId, cloudUpdateHero]
  );
  // A level-up heals to the new maximum, so it needs the bonus saved first.
  const applyLevel = ({ leveledTo, ...patch }) => {
    savePatch(leveledTo ? { ...patch, level: Math.max(leveledTo, Number(hero.level) || 1) } : patch);
    const now = leveledTo && getLatestHero(heroId);
    if (now) savePatch({ currentHealth: now.maxHealth, currentSanity: now.maxSanity,
      currentGrit: Math.min(maxGritOf(now), Number(now.currentGrit ?? maxGritOf(now)) + 1) });
  };
  const pending = pendingSkills(hero);
  const settleSkills = (applied) => savePatch({
    upgradeTree: hero.upgradeTree.map((s) => (pending.includes(s) ? { ...s, applied } : s)) });

  // ---- toggle skill (minimal patch to Firestore + active hero) ----
  const toggleSkill = useCallback(
    (pathIndex, skillIndex) => {
      const skill = upgradeTree?.[pathIndex]?.[skillIndex];
      if (!skill || !heroId) return;

      const key = skillKeyOf(skill);
      const nm = skill?.name || '';

      const wasSelected = hasSkill(skill);

      // strip, then add (Set-based)
      const nextSet = new Set(
        (Array.isArray(heroSkills) ? heroSkills : []).filter(
          (s) => !(norm(s) === norm(key) || norm(s) === norm(nm))
        )
      );
      if (!wasSelected) nextSet.add(key);
      const newSkills = Array.from(nextSet);

      // Keep a flattened list of selected skill objects (match on id OR name)
      const selectedUpgrades = (upgradeTree || [])
        .flat()
        .filter(
          (s) =>
            s &&
            newSkills.some(
              (x) => norm(x) === norm(s.id || '') || norm(x) === norm(s.name || '')
            )
        )
        // Earlier choices keep how their numbers were counted. New ones count now.
        .map((s) => (hero.upgradeTree || []).find((x) => skillKeyOf(x) === skillKeyOf(s)) || { ...s, applied: true });

      // minimal patch (matches how GearTab persists)
      savePatch({ skills: newSkills, upgradeTree: selectedUpgrades });
    },
    [heroId, heroSkills, hero?.upgradeTree, upgradeTree, hasSkill, savePatch]
  );

  // ---- Aggregate selected skill effects for a quick summary ----
  const aggregatedEffects = useMemo(() => {
    const list = Array.isArray(hero?.upgradeTree) ? hero.upgradeTree : [];
    const total = {};
    for (const s of list) {
      const eff = skillEffects(s);
      for (const [k, v] of Object.entries(eff)) {
        total[k] = typeof v === 'number' ? (total[k] || 0) + v : v;
      }
    }
    return total;
  }, [hero?.upgradeTree]);

  // ---- Long-press handlers for skill popover ----
  const handlePressStart = (skill, e) => {
    const id = setTimeout(() => setLongPressedSkill(skill), 500);
    e.currentTarget.dataset.pressTimer = String(id);
  };
  const handlePressEnd = (e) => {
    const id = Number(e.currentTarget.dataset.pressTimer);
    if (id) clearTimeout(id);
  };
  useEffect(() => {
    return () => {
      // kill any stray timers on unmount
      const els = document.querySelectorAll('[data-press-timer]');
      els.forEach((el) => {
        const id = Number(el.getAttribute('data-press-timer'));
        if (id) clearTimeout(id);
      });
    };
  }, []);

  return (
    <div className="p-4 space-y-6">
      {/* Selected Skill Bonuses summary */}
      {Object.keys(aggregatedEffects).length > 0 && (
        <div className="rounded-xl border border-amber-700 bg-[#fff7e6] p-3">
          <div className="font-bold mb-1">Selected Skill Bonuses</div>
          <EffectsInline effects={aggregatedEffects} />
        </div>
      )}

      {pending.length > 0 && (
        <section className="rounded border-2 border-amber-600 bg-amber-100 p-3 text-sm text-stone-900" aria-label="Missing Upgrade bonuses">
          <strong>These Upgrades never added their printed bonus</strong>
          <ul className="my-2 list-disc pl-5">{pending.map((s) => <li key={skillKeyOf(s)}>{s.name}: {rewardText(skillEffects(s))}</li>)}</ul>
          <p>If you already changed your stats by hand, adding them again would count them twice.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary min-h-[44px]" onClick={() => settleSkills(true)}>Add them now</button>
            <button type="button" className="btn min-h-[44px]" onClick={() => settleSkills('manual')}>I added them by hand</button>
          </div>
        </section>
      )}

      {/* Skill Tree */}
      <h3 className="text-xl font-bold">Skill Tree</h3>
      {upgradeTree && upgradeTree.length > 0 ? (
        <div className="skill-tree-container">
          {upgradeTree.map((path, pathIndex) => (
            <div key={pathIndex} className="space-y-2">
              {path.map(
                (skill, skillIndex) =>
                  skill && (
                    <button
                      key={skill.id || skill.name}
                      className={`skill-node ${hasSkill(skill) ? 'skill-selected animate-glow' : ''}`}
                      onClick={() => toggleSkill(pathIndex, skillIndex)}
                      onTouchStart={(e) => handlePressStart(skill, e)}
                      onTouchEnd={handlePressEnd}
                      onTouchCancel={handlePressEnd}
                      onMouseDown={(e) => handlePressStart(skill, e)}
                      onMouseUp={handlePressEnd}
                      onMouseLeave={handlePressEnd}
                      onContextMenu={(e) => { e.preventDefault(); setLongPressedSkill(skill); }}
                    >
                      <div className="skill-name">{skill.name}</div>
                      {skill.bonus && <div className="text-sm font-semibold">{skill.bonus}</div>}
                      {!skill.bonus && <EffectsInline effects={skillEffects(skill)} />}
                      <div className="skill-desc">{skill.description || ''}</div>
                    </button>
                  )
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm italic">No skill tree found for this hero class.</p>
      )}

      {/* Level-Up Chart */}
      <h3 className="text-xl font-bold mt-6">Level-Up Chart</h3>

      <LevelRoller key={heroId} levelChart={levelChart} hero={hero} updateHero={applyLevel} />

      {/* Long-press popover */}
      {longPressedSkill && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setLongPressedSkill(null)}
        >
          <div className="bg-[#f9f1df] border-2 border-[#5c3a1e] p-4 rounded-lg max-w-sm text-center shadow-lg">
            <div className="font-bold text-lg mb-2">{longPressedSkill.name}</div>
            {longPressedSkill.effects && (
              <div className="italic text-green-800 mb-2">
                <EffectsInline effects={longPressedSkill.effects} />
              </div>
            )}
            <div className="text-sm">
              {longPressedSkill.description || 'No description available.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
