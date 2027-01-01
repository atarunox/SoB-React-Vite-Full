import { useEffect, useRef, useState } from 'react';
import { planCampAction, withCampBonus } from '../../utils/campAction';
import { useAdventure } from '../../context/AdventureContext';
import { usePosse } from '../../context/PosseContext';
import { useDeckRegistry } from '../../context/DeckRegistryContext';
import { campOf } from '../../utils/camp';
import { setForTown } from '../../data/campSets';
import { townKind } from '../../utils/townTypes';
import { useWorld } from '../../context/WorldContext';
import { offerGritReroll } from '../../utils/diceHelpers';
import { useTownPrompt } from './TownPrompt';

const idOf = (h) => h.id || h.localId;

/** The Camp for one screen: the saved Camp, its prompts, and what campServices.js needs. */
export function useCamp(mode, me = null) {
  const town = useAdventure(), { posse, updateHero, getLatestHero, commitInventory } = usePosse(), registry = useDeckRegistry();
  const [ask, sheet] = useTownPrompt('camp' + (me || ''));
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const { world } = useWorld() || {}, kind = setForTown(townKind(town.state, world))?.id || null;
  const camp = campOf(town.state, kind), live = useRef(camp), running = useRef(false);
  useEffect(() => { live.current = campOf(town.state, kind); }, [town.state.camp, town.state.overland?.camp, kind]);
  const heroes = () => posse.filter((h) => (h.rosterStatus ?? 'active') === 'active').map((h) => getLatestHero(idOf(h)) || h);
  const set = (id, change) => { const h = getLatestHero(id) || {}, patch = typeof change === 'function' ? change(h) : change; if (patch && Object.keys(patch).length) updateHero({ id, ...patch }); };

  /** Saves the Camp, and these Heroes with it, from their latest saved state. recipe(camp, ...heroes) -> { camp, heroes } or null. */
  const save = async (ids, recipe) => {
    let next = null;
    const participants = [...new Set([...ids, ...heroes().map(idOf)])];
    const ok = await commitInventory(participants, (list, latest) => {
      // A prompt can outlive its screen when another phone changes Town or ends the Day.
      if (setForTown(townKind(latest, world))?.id !== kind) return null;
      const saved = campOf(latest, kind);
      if (saved.stay.n !== camp.stay.n || saved.stay.day !== camp.stay.day) return null;
      const out = recipe(saved, ...list.slice(0, ids.length));
      if (!out?.camp || (out.heroes || []).length !== ids.length) return null;
      next = out.camp;
      return { heroes: list.map((h,i) => withCampBonus(h, out.heroes?.[i] ?? null, next)), town: { camp: next } };
    }, town);
    if (!ok) { setError('Not saved. Something changed in Camp, or the connection is down. Check and try again.'); return false; }
    setError(''); live.current = next;
    return true;
  };
  const auto = (n, sides) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * sides));
  const choose = async (title, labels) => { const [head, ...rest] = String(title).split('\n\n'); return (await ask({ title: rest.length ? 'Choose an option' : head, message: rest.length ? title : undefined, options: labels.map((l) => l?.label ?? l) })) ?? -1; };
  const ctx = {
    me, heroes, get: getLatestHero, set, camp: () => live.current, choose, edit: (fn) => save([], (c) => ({ camp: fn(c) })),
    async roll(n, sides, label) { if (mode !== 'manual' || !n) return auto(n, sides); const dice = await ask({ kind: 'dice', title: 'Manual roll', message: label, count: n, sides, action: 'Use dice' }); return Array.isArray(dice) ? dice : auto(n, sides); },
    number: (label, opts) => ask({ kind: 'number', title: label, ...opts }),
    async grit(id, rolls, source = ctx) { return (await offerGritReroll(rolls, source.get(id), { promptChoice: choose, updateHero: source.set, heroId: id })).rolls; },
    async drawArtifact(world) { const found = await registry.drawOtherWorldArtifact(world), artifact = found?.artifact || found; return artifact?.name ? { artifact } : null; },
    async drawGear() { const g = await registry.drawGear(); return g?.name ? g : null; },
  };
  /** One thing at a time: a second tap waits for the first to finish. */
  const act = async (fn) => { if (running.current) return undefined; running.current = true; setBusy(true); try { return await fn(ctx); } catch (e) { console.error(e); setError('That did not finish. Check your Hero and the Camp.'); return undefined; } finally { running.current = false; setBusy(false); } };
  const stage = async action => {
    const plan = await planCampAction(ctx, camp, action);
    return plan && save(plan.ids, plan.recipe);
  };
  const resolve = action => act(() => stage(action));
  return { town, camp, ctx, save, act, resolve, stage, ask, sheet, busy, error };
}
