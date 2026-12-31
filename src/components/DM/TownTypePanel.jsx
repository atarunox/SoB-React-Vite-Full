import { changeTown } from '../../utils/overlandTowns';
import React, { useState } from 'react';
import TownEvents from '../TownTab/TownEvents';
import { useTownPrompt } from '../TownTab/TownPrompt';
import CardActions from './CardActions';
import HonorPanel from './HonorPanel';
import { TOWN_TYPES, plagueResult } from '../../data/townTypes';
import { VILLAGE_TYPES } from '../../data/townLocations/FeudalVillage/villageTypes';
import { VILLAGE_SIZES } from '../../data/townLocations/FeudalVillage/expanded';
import { TOWN_KINDS, buildVillage, noTown, rollVillageType, townKind, townRules } from '../../utils/townTypes';
import { FORTRESS, crossThemesOn, otherWorlds } from '../../utils/themes';
import { homeDeck } from '../../utils/homeDecks';
import { useWorld } from '../../context/WorldContext';
import { BLASTED_WASTES_TOWN_IDS, FEUDAL_VILLAGE_IDS, FRONTIER_TOWN_IDS, shopDataById } from '../../data/shopDataByID';
import { useAdventure } from '../../context/AdventureContext';
import { useDeckRegistry } from '../../context/DeckRegistryContext';
import { usePosse } from '../../context/PosseContext';
import { advanceDarkness, loadTownState, patchStayMods, resetDarkness } from '../../utils/townState';
import { sameSavedValue } from '../../utils/sameSavedValue';
import { offerPrice, purchaseOffer, sameTown } from '../../utils/inventoryExchange';
import { newItem } from '../../utils/items';

const idOf = (h) => h.id || h.localId;
const d6 = () => 1 + Math.floor(Math.random() * 6);
const WORLDS = ['Caverns of Cynder', 'Jargono', 'Targa Plateau', 'Derelict Ship', 'Blasted Wastes'];
const btn = 'btn min-h-[44px]';
const label = (id) => shopDataById[id]?.name || id;

/** The Specialty Town in play: its rules, Daily Events, Extra Options and special stock. */
export default function TownTypePanel() {
  const town = useAdventure();
  const { state, updateAdventure, editOverland } = town;
  const { posse, commitInventory, getLatestHero } = usePosse();
  const [ask, sheet] = useTownPrompt(townRules(state).typeId);
  const registry = useDeckRegistry();
  const [event, setEvent] = useState(null);
  const [plague, setPlague] = useState(null);
  const [log, setLog] = useState('');
  const rules = townRules(state);
  const { type } = rules;
  const heroes = (posse || []).filter((h) => (h.rosterStatus ?? 'active') === 'active');
  const offers = state.townOffers || [];
  const { world } = useWorld() || {};
  const kind = townKind(state, world), feudal = kind === 'feudal', home = homeDeck(world, state), TYPES = feudal ? VILLAGE_TYPES : kind === 'wastes' ? {} : TOWN_TYPES;
  const [size, setSize] = useState('medium');
  const standing = { frontier: FRONTIER_TOWN_IDS, wastes: BLASTED_WASTES_TOWN_IDS, feudal: FEUDAL_VILLAGE_IDS }[kind].filter((id) => !rules.closed(id));

  const pick = (id) => { setEvent(null); setPlague(null); setLog(''); updateAdventure({ ...noTown, villageSize: state.villageSize ?? null, villageLocations: null, townDaily: state.townDaily ?? null, townType: id || null });
    if (rules.here) editOverland((now) => changeTown(now, rules.here.n, { type: id || null })); };
  const useKind = (next) => { setEvent(null); setPlague(null); setLog(''); updateAdventure({ ...noTown, townDaily: null, townKind: next || null }); };
  /** Rolls the type (2D6) unless one is given, then fills the Building Slots at random. */
  const build = (given) => {
    const dice = [d6(), d6()], id = given === undefined ? rollVillageType(dice[0] + dice[1]) : given, village = buildVillage(size, id);
    setEvent(null);
    updateAdventure({ ...noTown, townDaily: null, townKind: state.townKind ?? null, townType: id, ...village });
    setLog(`${given === undefined ? `Rolled ${dice.join(' + ')} = ${dice[0] + dice[1]}: ` : ''}${id ? VILLAGE_TYPES[id].name : 'Standard Feudal Village'}, ${VILLAGE_SIZES[village.villageSize].name}.`);
  };
  /** "Roll a D6 for each Location. On 1 or 2 it is Destroyed." */
  const rollEach = (sides) => {
    const rolls = standing.map((id) => [id, 1 + Math.floor(Math.random() * sides)]);
    setDestroyed([...rules.destroyed, ...rolls.filter(([, r]) => r <= 2).map(([id]) => id)], rolls.map(([id, r]) => `${label(id)}: ${r}${r <= 2 ? ' Destroyed' : ''}`).join(' · '));
  };
  const setDestroyed = (ids, text) => { updateAdventure({ townDestroyed: ids }); setLog(text); };
  function destroy(count) {
    const left = [...standing], hit = [];
    for (let i = 0; i < count && left.length; i++) hit.push(...left.splice(Math.floor(Math.random() * left.length), 1));
    setDestroyed([...rules.destroyed, ...hit], hit.length ? `Destroyed: ${hit.map(label).join(', ')}.` : 'Nothing left to destroy.');
  }
  function ruin() {
    const rolls = standing.map((id) => [id, d6()]);
    const hit = rolls.filter(([, r]) => r <= 3).map(([id]) => id);
    setDestroyed([...rules.destroyed, ...hit], rolls.map(([id, r]) => `${label(id)}: ${r}${r <= 3 ? ' Destroyed' : ''}`).join(' · '));
  }
  function rollDaily(n = d6()) {
    const card = type.daily[n - 1];
    setLog('');
    setEvent({ ...card, roll: n, key: Date.now() });
    const key = card.stay ? 'townLasting' : 'townToday';
    updateAdventure({ [key]: [...new Set([...(state[key] || []), card.name])] });
  }
  function rollPlague() {
    const raw = d6(), roll = Math.max(1, raw + rules.plagueDelta);
    setPlague({ ...plagueResult(roll), raw, roll, key: Date.now() });
  }

  // Special stock: Fresh Supplies, Black Market Alley and strange Artifacts.
  const gearOffer = (extra) => { const item = registry.drawGear(feudal || home); return item && { key: Math.random().toString(36).slice(2), item, ...extra }; };
  const away = otherWorlds(feudal ? FORTRESS : home, WORLDS, crossThemesOn(state));
  const artifactOffer = (extra) => { const from = feudal && extra.kind === 'market' ? [FORTRESS, ...away] : away, world = from[Math.floor(Math.random() * from.length)], item = registry.drawOtherWorldArtifact(world); return item && { key: Math.random().toString(36).slice(2), item, world, ...extra }; };
  const worldOffer = (name, extra) => { const item = registry.drawOtherWorldArtifact(name); return item && { key: Math.random().toString(36).slice(2), item, world: name, ...extra }; };
  /** Village stock: a few cards at once, at the price printed on the event. */
  function stock(what) {
    const n = Math.ceil(d6() / 2);
    const made = what === 'moving' ? Array.from({ length: n }, () => gearOffer({ kind: 'moving' }))
      : what === 'port' ? ((w) => Array.from({ length: n }, () => worldOffer(w, { kind: 'port', die: d6() })))(away[Math.floor(Math.random() * away.length)])
        : Array.from({ length: n - 1 }, () => worldOffer('Forbidden Fortress', { kind: 'cursed' }));
    setLog(`${what === 'cursed' ? `D3-1 = ${n - 1}` : `D3 = ${n}`} card${(what === 'cursed' ? n - 1 : n) === 1 ? '' : 's'}.`);
    setOffers([...offers, ...made.filter(Boolean)]);
  }
  async function setOffers(list) {
    const saved = await commitInventory([],(_,latest)=>
      sameTown(state,latest) && sameSavedValue(latest.townOffers || [],offers)
        ? {heroes:[],town:{townOffers:list}} : null,town);
    const [old,next] = saved ? [offers,list] : [list,offers];
    release(old.filter(o=>!next.some(n=>n.key===o.key)));
    if (!saved) setLog('Stock changed or did not sync. Review the latest offers.');
  }
  const priceOf = o => offerPrice(o,rules);
  function release(list) { for (const o of list) registry.release(o.item.id); }
  function supplies() {
    setOffers([...offers.filter((o) => o.kind !== 'supplies'), ...heroes.map((h) => gearOffer({ kind: 'supplies', hero: idOf(h) })).filter(Boolean)]);
  }
  function market() {
    const rolls = [d6(), d6(), d6()];
    setLog(`Black Market Alley rolled ${rolls.join(', ')}.`);
    setOffers([...offers.filter((o) => o.kind !== 'market'), ...rolls.map((r) => (r <= 3 ? gearOffer : artifactOffer)({ kind: 'market', die: d6() })).filter(Boolean)]);
  }
  async function sell(o, id) {
    const buyer = getLatestHero(id), price = priceOf(o);
    if (!buyer || (Number(buyer.gold) || 0) < price) return;
    if (!await ask({title:o.item.name, message:buyer.name+" · $"+buyer.gold+" available", action:"Buy for $"+price})) return;
    const item = newItem(o.item);
    const saved = await commitInventory([id],([hero],latest)=>sameTown(state,latest)
      ? purchaseOffer(hero,latest,id,o,price,item) : null,town);
    setLog(saved ? buyer.name+' bought '+o.item.name+' for $'+price+'.'
      : 'Purchase not saved. Check the stock, price, Gold and connection.');
  }

  const dayCard = type?.day && (rules.corruptionPerDay > 1
    ? { ...type.day, rules: ['Every Hero takes 2 Corruption Hits. Every Hero recovers 1 Grit.'] } : type.day);
  const day = loadTownState().day || 1;

  return <section aria-label="Town type" className="town-box town-kind space-y-2">
    {sheet}
    <h3>Town type</h3>
    <div className="flex flex-wrap gap-2">
      <select aria-label="Which Town" className="min-h-[44px] min-w-0 flex-1 rounded border px-2" value={state.townKind || ''}
        onChange={async (e) => { const id = e.target.value; if ((!type && !rules.village) || await ask({ title: 'Change Town?', message: 'This clears the current Town type, events, destroyed locations and offers.', action: 'Change Town' })) useKind(id); }}>
        <option value="">{TOWN_KINDS[townKind({ ...state, townKind: null }, world)]} (follows the Mission)</option>
        {Object.entries(TOWN_KINDS).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </div>
    {feudal && <div className="rounded border p-2 space-y-2">
      <p className="font-semibold">{rules.village ? `${VILLAGE_SIZES[rules.size].name}: ${rules.village.length} Locations` : 'Build the Village'}</p>
      {rules.village ? <p className="text-sm">{rules.village.map(label).join(' · ')}</p> : <p className="text-sm">Until you build one, all twelve Locations are open.</p>}
      <div className="flex flex-wrap gap-2">
        <select aria-label="Village size" className="min-h-[44px] min-w-0 flex-1 rounded border px-2" value={size} onChange={(e) => setSize(e.target.value)}>
          {Object.entries(VILLAGE_SIZES).map(([id, v]) => <option key={id} value={id}>{v.name} · {v.locations} Locations</option>)}</select>
        <button type="button" className={btn + ' btn-primary'} onClick={async () => { if (!rules.village || await ask({ title: 'Build a new Village?', message: 'This replaces the Village you are in.', action: 'Build' })) build(); }}>Roll type and build</button>
        {type && <button type="button" className={btn} onClick={() => build(rules.typeId)}>Build this type</button>}
      </div>
      <p className="text-sm">Travel to a {VILLAGE_SIZES[size].name}: {VILLAGE_SIZES[size].travel}</p>
    </div>}
    {kind !== 'wastes' && <div className="flex flex-wrap gap-2">
      <select aria-label="Town type" className="min-h-[44px] min-w-0 flex-1 rounded border px-2" value={rules.typeId || ''}
        onChange={async e=>{
          const id = e.target.value;
          if (!type || await ask({title:'Change Town type?',message:'This clears the current Town events, destroyed locations and offers.',action:'Change Town'})) pick(id);
        }}>
        <option value="">{feudal ? 'Standard Feudal Village' : 'Ordinary Frontier Town'}</option>
        {Object.entries(TYPES).map(([id, t]) => <option key={id} value={id}>{t.name}</option>)}
      </select>
      {!type && <button type="button" className={btn} onClick={() => { const ids = Object.keys(TYPES); pick(ids[Math.floor(Math.random() * ids.length)]); }}>Random</button>}
    </div>}
    {type && <>
      <details><summary className="min-h-[44px] cursor-pointer py-2 font-semibold">{type.name}: special rules</summary>
        <p className="italic mb-2">{type.flavor}</p>
        <ul className="list-disc pl-5 space-y-1">{type.special.map((s) => <li key={s}>{s}</li>)}</ul>
      </details>
      {type.name === 'River Town' && <p className="text-sm">Shop prices already include the +$10. Add it yourself for services, and for Gold from gambling or selling.</p>}
      <TownEvents adventure={state} type={type} showDaily={false}/>

      {type.arrive && <div><p className="font-semibold">When you enter Town: {type.arrive.name}</p><CardActions card={type.arrive} /></div>}
      {dayCard && <div><p className="font-semibold">Start of each Day: {dayCard.name}</p><CardActions key={`${day}-${rules.corruptionPerDay}`} card={dayCard} /></div>}

      <div className="town-special-actions">
        <button type="button" className={btn + ' btn-primary'} onClick={() => rollDaily()}>Roll {type.name} event</button>
        <button type="button" className={btn} onClick={async ()=>{
          const index = await ask({title:'Enter event roll',message:type.name+' · D6',options:[1,2,3,4,5,6],faces:true});
          if (index!=null) rollDaily(index+1);
        }}>Enter event roll</button>
        {type.plague && !rules.noPlague && <button type="button" className={btn} onClick={rollPlague}>Rolled a 7: The Plague</button>}
        {type.ruined && !rules.destroyed.length && <button type="button" className={btn} onClick={ruin}>Rubble and Ruin</button>}
        {type.night && <button type="button" className={btn} onClick={() => { const v = type.daily.find((d) => d.night && rules.has(d.name)); setLog(''); setEvent({ ...(v?.night || type.night), roll: 'End of Day', key: Date.now() }); }}>End of Day: {type.night.name}</button>}
        {type.supplies && <button type="button" className={btn} onClick={supplies}>Draw Fresh Supplies</button>}
        {type.blackMarket && <button type="button" className={btn} onClick={market}>Stock the Black Market</button>}
      </div>
      <p className="text-sm">Roll the event chart when a Daily Event card says “If in a Specialty Town”.</p>

      {event && <div className="rounded border p-2 space-y-2">
        <p><strong>{event.roll}. {event.name}</strong></p>
        <CardActions key={event.key} card={event} />
        <div className="flex flex-wrap gap-2">
          {(event.destroy || event.rubble || event.strange) && <button type="button" className={btn} onClick={() => destroy(event.destroy === 'D3' ? Math.ceil(d6() / 2) : 1)}>Destroy {event.destroy === 'D3' ? 'D3 random Buildings' : 'a random Building'}</button>}
          {event.each && <button type="button" className={btn} onClick={() => { rollEach(event.each); setEvent({ ...event, each: 0 }); }}>Roll a D{event.each} for each Location</button>}
          {event.closes && <button type="button" className={btn} onClick={() => { setDestroyed([...new Set([...rules.destroyed, event.closes])], `${label(event.closes)} is closed. Tap it below to open it again.`); setEvent({ ...event, closes: null }); }}>Close the {label(event.closes)}</button>}
          {event.trackReset && <button type="button" className={btn} onClick={() => { resetDarkness(loadTownState()); setLog('Town Event Track is back at the start.'); setEvent({ ...event, trackReset: false }); }}>Reset the Town Event Track</button>}
          {event.moving && <button type="button" className={btn} onClick={() => { stock('moving'); setEvent({ ...event, moving: false }); }}>Draw D3 Gear cards</button>}
          {event.offerings && <button type="button" className={btn} onClick={() => { stock('port'); setEvent({ ...event, offerings: false }); }}>Draw D3 Artifacts</button>}
          {event.strangeFree && <button type="button" className={btn} onClick={() => { const o = artifactOffer({ kind: 'strange' }); if (o) setLog(`${o.item.name} (${o.world}). Give it to the Hero who passes, in Tools, Give Item.`); setEvent({ ...event, strangeFree: false }); }}>Draw the Artifact</button>}
          {event.kraken && <button type="button" className={btn} onClick={() => { const r = d6(); r <= 2 ? setDestroyed([...new Set([...rules.destroyed, 'gamblingHall'])], `Rolled ${r}: the Gambling Hall is Destroyed.`) : setLog(`Rolled ${r}: the Gambling Hall stands.`); }}>Roll for the Gambling Hall</button>}
          {event.strange && <button type="button" className={btn} onClick={() => { const o = artifactOffer({ kind: 'strange' }); if (o) setOffers([...offers, o]); }}>Draw the Artifact</button>}
          {event.track && <button type="button" className={btn} onClick={() => { const n = event.track === 'D3' ? Math.ceil(d6() / 2) : 1; advanceDarkness(loadTownState(), n, type.name); setLog(`Town Event Track moved ${n} forward.`); setEvent({ ...event, track: 0 }); }}>Move the Town Event Track</button>}
          {event.skipEvent && <button type="button" className={btn} onClick={() => { patchStayMods({ skipNextTownEvent: true }); setLog('No Town Event roll at the end of today.'); setEvent({ ...event, skipEvent: false }); }}>Skip today’s Town Event roll</button>}
        </div>
        {event.dishonor && <HonorPanel open />}
        {event.protect && <><p>Tap each Building that burned down:</p><div className="flex flex-wrap gap-2">{standing.map((id) => <button key={id} type="button" className={btn} onClick={() => setDestroyed([...rules.destroyed, id], `${label(id)} burned down.`)}>{label(id)}</button>)}</div></>}
        <button type="button" className={btn} onClick={() => setEvent(null)}>Done</button>
      </div>}
      {plague && <div className="rounded border p-2 space-y-2">
        <p><strong>The Plague {plague.roll}{plague.raw !== plague.roll ? ` (rolled ${plague.raw})` : ''}: {plague.name}</strong></p>
        <CardActions key={plague.key} card={plague} />
        <button type="button" className={btn} onClick={() => setPlague(null)}>Done</button>
      </div>}
      {log && <p role="status" className="rounded border bg-white p-2">{log}</p>}

      {offers.length > 0 && <div className="town-offers"><h3>For sale · {offers.length}</h3>
        {offers.map((o) => {
          const buyers = o.hero ? heroes.filter((h) => idOf(h) === o.hero) : heroes, price = priceOf(o);
          return <div key={o.key} className="town-offer">
            <p><strong>{o.item.name}</strong> · ${price}{o.world ? ` · ${o.world}` : ''}{o.kind === 'market' ? (feudal ? ' · Samurai Lord' : ' · Street Market') : ''}</p>
            <p className="text-sm">{[].concat(o.item.effects || []).filter((t) => typeof t === 'string').join(' ')}</p>
            <div className="town-buyers">{buyers.map((h) => <button key={idOf(h)} type="button" className={btn} disabled={(Number(h.gold) || 0) < price} onClick={() => sell(o, idOf(h))}>{h.name} · ${Number(h.gold)||0}{Number(h.gold||0)<price ? " · Short $"+(price-Number(h.gold||0)) : " · Buy"}</button>)}
              <button type="button" className={btn} onClick={() => { setOffers(offers.filter((x) => x.key !== o.key)); }}>Discard</button></div>
          </div>;
        })}
        {offers.some((o) => o.kind === 'market') && <button type="button" className={btn} onClick={() => setOffers(offers.map((o) => (o.kind === 'market' ? { ...o, die: d6() } : o)))}>New day: re-roll Black Market prices</button>}
      </div>}

      {rules.destroyed.length > 0 && <div><p className="font-semibold">Destroyed Locations</p><p className="text-sm">Tap one when it is rebuilt.</p>
        <div className="flex flex-wrap gap-2">{rules.destroyed.map((id) => <button key={id} type="button" className={btn} onClick={() => setDestroyed(rules.destroyed.filter((x) => x !== id), `${label(id)} is rebuilt.`)}>{label(id)}</button>)}</div></div>}

      {type.options.map((o) => <details key={o.name}><summary className="min-h-[44px] cursor-pointer py-2 font-semibold">{o.name}</summary>
        {o.blockedBy && rules.has(o.blockedBy) ? <p>Not possible: {o.blockedBy}.</p> : <><p>{o.text}</p>{o.cursed && <button type="button" className={btn} onClick={() => stock('cursed')}>Draw D3-1 Fortress Artifacts</button>}<CardActions key={day} card={o} /></>}
      </details>)}
      {type.goods && <p className="text-sm">Special items are sold on each Hero’s Town screen, at the {label(type.goodsAt)}.{type.darkStone ? ` Dark Stone costs $${rules.darkStone} there too.` : ''}</p>}
    </>}
  </section>;
}
