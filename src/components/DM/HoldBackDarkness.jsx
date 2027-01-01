import ArchiveMarkers from './ArchiveMarkers';
import React, { useCallback, useMemo } from 'react';
import { exploreDice } from './exploreDice';
import { maxGritOf } from '../../utils/heroConditions';
import { TrustyLantern } from '../OneShotShop';
import { InnerDarkness } from '../TransformCurse';
import { curseOf } from '../../utils/transformCurses';
import { lanternOf } from '../../utils/positions';
import { missionById } from '../../data/missions';
import { darknessWon, holdTarget } from '../../utils/depthTrack';
import { cardIdOf } from '../../utils/items';
import { holdBackDice } from '../../utils/holdBack';
import { usePosse } from '../../context/PosseContext';
import { useAdventure } from '../../context/AdventureContext';
import DepthEventCard from './DepthEventCard';
import { useCombatState } from '../../hooks/useCombatState';
import { holdDue, turnSeen } from '../../utils/holdDue';

const LANTERN_ABILITIES = {
  mining_lantern: { label: 'Mining Lantern', desc: 'Once/turn: spend 2 Grit to reroll HBtD', reroll: true, gritCost: 2 },
  explorers_lantern: { label: "Explorer's Lantern", desc: 'Once/turn: 1 Grit + D6 Horror to re-draw exploration token', reroll: false },
  lantern_of_shadows: { label: 'Lantern of Shadows', desc: 'Once/adventure: prevent Darkness card draw on failed HBtD; enemies -1 Init on your tile', blockDraw: true },
  mine_void_lantern: { label: 'Void Lantern', desc: 'Use Peril Die for HBtD; doubles = D6 Horror Hits to bearer + 1 to others', perilDie: true },
};

export function RollResult({ lastRoll, openDrawer, keep = false }) {
  if (!lastRoll) return null;
  const age = Date.now() - (lastRoll.timestamp || 0);
  // A card still to draw stays on screen: a player may have rolled while the DM looked away.
  if (!keep && age > 60000 && !lastRoll.landedOnGD && !lastRoll.landedOnBS) return null;

  return (
    <div className={`rounded-lg p-3 text-sm font-medium ${lastRoll.success ? 'bg-green-100 border border-green-300 text-green-800' : 'bg-red-100 border border-red-300 text-red-800'}`}>
      <div className="flex items-center justify-between">
        <span>
          {lastRoll.double ? `Double ${lastRoll.double}s! Depth Event. Darkness does not move.` : lastRoll.success ? 'Darkness held!' : 'Darkness advances!'}
          {' '}Rolled <strong>{lastRoll.roll}</strong> vs {lastRoll.threshold}+
          {lastRoll.diceType === 'peril' && ' (Peril Die)'}
        </span>
        <span className="text-xs opacity-70">by {lastRoll.rolledBy}</span>
      </div>
      {lastRoll.landedOnGD && (
        <div className="mt-1 text-purple-700 font-semibold">Darkness landed on Growing Dread space.
          {openDrawer && <button type="button" className="btn mt-1 min-h-[44px] w-full" onClick={() => openDrawer('growingDread')}>Draw a Growing Dread card →</button>}</div>
      )}
      {lastRoll.landedOnBS && (
        <div className="mt-1 text-red-700 font-semibold">Darkness landed on Blood Spatter space.
          {openDrawer && <button type="button" className="btn mt-1 min-h-[44px] w-full" onClick={() => openDrawer('darkness')}>Draw a Darkness card →</button>}</div>
      )}
    </div>
  );
}

/** Who can carry the light, and who does. */
export function useLanternBearers(posse, state) {
  const lanternBearers = useMemo(() => {
    return posse.map(hero => {
      const lantern = lanternOf(hero);
      return lantern ? { heroId: hero.id || hero.localId, heroName: hero.name, lantern } : null;
    }).filter(Boolean);
  }, [posse]);

  const currentBearer = useMemo(() => {
    if (!state.lanternBearerId) return lanternBearers[0] || null;
    return lanternBearers.find(b => b.heroId === state.lanternBearerId) || lanternBearers[0] || null;
  }, [state.lanternBearerId, lanternBearers]);
  return { lanternBearers, currentBearer };
}

/** The roll itself, for the DM and for the phone of the Hero with the Lantern. */
export function useHoldBack(posse, manual) {
  const adventure = useAdventure();
  const { state } = adventure;
  const { battle: { field } } = useCombatState();
  const { saveAwards } = usePosse();
  const { currentBearer } = useLanternBearers(posse, state);
  const lanternUsedThisTurn = !!state.lastRoll?.rerolled;
  const missionFailed = darknessWon(state) && state.active;
  const lanternAbility = LANTERN_ABILITIES[cardIdOf(currentBearer?.lantern)];
  const usesPerilDie = lanternAbility?.perilDie || false;
  const rollDarkness = useCallback(async (dice, payment = null) => {
    const rolled = dice || await holdBackDice(usesPerilDie);
    return adventure.rollHBtD(rolled, {rolledBy:currentBearer?.heroName || 'DM',peril:usesPerilDie,reroll:!!payment,seen:turnSeen(state,field)},payment,saveAwards);
  }, [adventure, state, field, currentBearer, usesPerilDie, saveAwards]);
  const handleRoll = useCallback(() => {
    const dice = manual && exploreDice(2,'Hold Back the Darkness',usesPerilDie);
    if (manual && !dice) return undefined;
    return rollDarkness(dice);
  }, [rollDarkness, usesPerilDie, manual]);
  const handleRerollHBtD = useCallback(() => {
    if (!currentBearer || !lanternAbility?.reroll) return;
    const heroId = currentBearer.heroId;
    const hero = posse.find(h => (h.id || h.localId) === heroId);
    if (!hero) return;

    const currentGrit = Number(hero.currentGrit ?? hero.Grit ?? 0);
    const gritCost = lanternAbility.gritCost || 1;

    if (currentGrit < gritCost) {
      alert(`Not enough Grit! Need ${gritCost}, have ${currentGrit}.`);
      return;
    }

    const dice = manual && exploreDice(2,'Reroll darkness',usesPerilDie);
    if (manual && !dice) return;
    return rollDarkness(dice, {id:heroId, hero, cost:gritCost});
  }, [currentBearer, lanternAbility, posse, rollDarkness, usesPerilDie, manual]);
  return { roll: handleRoll, reroll: handleRerollHBtD, currentBearer, lanternAbility, usesPerilDie, missionFailed, due: holdDue(state, field),
    canReroll: !!lanternAbility?.reroll && !!state.lastRoll && !lanternUsedThisTurn };
}

/** The roll at the start of each turn, with everything it can set off. Shown on the Adventure and the Map page. */
export default function HoldBackDarkness({ posse, world, manual, openDrawer }) {
  const { state } = useAdventure();
  const lastMission = missionById(state.mission?.card);
  const { roll, reroll, currentBearer, lanternAbility, usesPerilDie, missionFailed, due, canReroll } = useHoldBack(posse, manual);
  return (
      <section className="explore-box">
        {due && <p role="status"><strong>New turn.</strong> {currentBearer ? `${currentBearer.heroName} can also roll this on their own phone.` : 'Nobody carries a Lantern, so the DM rolls.'}</p>}
        <button className={due ? 'btn btn-primary w-full' : 'btn w-full'} onClick={roll} disabled={missionFailed}>
          {manual ? 'Enter' : 'Roll'} Hold Back the Darkness
        </button>
        <p>{currentBearer?.heroName || 'DM'} · {usesPerilDie ? '2 Peril dice' : '2D6'} · Target {holdTarget(state)}+</p>
        <RollResult lastRoll={state.lastRoll} openDrawer={openDrawer} />
        {state.lastRoll?.double && <DepthEventCard world={lastMission?.events || world} number={state.lastRoll.double} stamp={state.lastRoll.timestamp} />}
        <ArchiveMarkers world={world} event={state.lastRoll?.double ? state.lastRoll.timestamp : null} />
        {state.lastRoll?.double && posse.map(h => <InnerDarkness key={(h.id || h.localId)+state.lastRoll.timestamp} hero={h} manual={manual} />)}
        {state.lastRoll && !state.lastRoll.success && posse.filter(h => curseOf(h)?.name === 'Vampire Hero').map(h => <p key={h.id || h.localId}>
          <strong>{h.name} · Life Drain.</strong> Other non-Vampire Heroes on the same Map Tile take 1 Sanity Damage, ignoring Willpower. {h.name} Heals that much Sanity.</p>)}
        {state.lastRoll?.success && <TrustyLantern key={state.lastRoll.timestamp} posse={posse} maxGritOf={maxGritOf} />}
        {lanternAbility && <p>{lanternAbility.desc}</p>}
        {canReroll &&
          <button className="btn w-full" onClick={reroll} disabled={missionFailed}>
            {lanternAbility.label} · Reroll for {lanternAbility.gritCost || 1} Grit
          </button>}
      </section>
  );
}
