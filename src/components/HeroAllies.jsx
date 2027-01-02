import { PageButton } from './PackPages';
import React, { useState } from 'react';
import HeroSheet from './HeroSheet';
import IncomingHits, { manualRoll } from './IncomingHits';
import { useAdventure } from '../context/AdventureContext';
import { usePosse } from '../context/PosseContext';
import { ALLY_CARDS } from '../data/allies';
import { bagOf } from '../utils/itemCatalog';
import { isRealItem } from '../utils/items';
import { ADVANCED, active, alliesOf, allyNamed, allyNumbers, canCarry, carried, changeAlly, checkDice, dismiss, fighter, fixedToken, fuse, growUp, loadCount, reviveSelf, specialtiesFor, specialtyOf, swapWeapon, startRoll, handItem, handToken, hire, hirePrice, hireProblem, keepOn, keepPrice, levelUp, moveStone, mutate, mutationDue, sideOf, takeItem, takeToken, traitsOf, wear } from '../utils/allies';
import './HeroAllies.css';

const money = (n) => '$' + n;
const Step = ({ label, value, max, less, more, busy }) => <div className="ally-step"><span>{label}<b>{value}{max != null && ` / ${max}`}</b></span>
  <button type="button" aria-label={`${label}: 1 less`} disabled={busy || value <= 0} onClick={less}>−</button>
  <button type="button" aria-label={`${label}: 1 more`} disabled={busy || (max != null && value >= max)} onClick={more}>+</button></div>;

const allyPages = {footman:[73,72],raider:[74,75],trench_mutant:[76,77],trench_soldier:[79,78],viking:[80,81],grenadier:[82,83]};
function AllyPage({card,kind}) {
  const page = allyPages[card]?.[kind === ADVANCED ? 1 : 0];
  return page ? <PageButton number={page}>Open printed Ally card</PageButton> : null;
}
const FIELDS = [['health', 'Health'], ['sanity', 'Sanity'], ['resistance', 'Corruption Resistance'], ['Initiative', 'Initiative'], ['Move', 'Move'], ['Combat', 'Combat'], ['Melee To-Hit', 'Melee To Hit'], ['Ranged To-Hit', 'Range To Hit'], ['Defense', 'Defense'], ['Willpower', 'Willpower']];

function Hire({ reward, hero, posse, busy, act, close }) {
  const [card, setCard] = useState('blacksmith'), [kind, setKind] = useState('basic'), [free, setFree] = useState(reward), [veteran, setVeteran] = useState(false), [paid, setPaid] = useState(''), [special, setSpecial] = useState('');
  const [own, setOwn] = useState({ name: '' }), [text, setText] = useState('');
  const known = ALLY_CARDS[card], kinds = known ? ['basic', ADVANCED].filter((k) => known[k]) : ['basic', ADVANCED], side = kinds.includes(kind) ? kind : kinds[0];
  const number = (k) => Math.max(0, Math.floor(Number(own[k])) || 0);
  const typed = known ? null : { cost: number('cost'), each: side !== ADVANCED, health: number('health'), sanity: number('sanity'), resistance: number('resistance'), rules: text.trim() ? [['Abilities', text.trim().slice(0, 900)]] : [], carry: { weight: 0, darkStone: 0, tokens: 0 },
    stats: Object.fromEntries(FIELDS.slice(3).filter(([k]) => own[k]).map(([k]) => [k, /Hit|Defense|Will/.test(k) ? `${number(k)}+` : number(k)])) };
  const spec = { card: known ? card : null, kind: side, name: known ? '' : own.name, own: typed, free, veteran: veteran && side === ADVANCED, specialty: side === ADVANCED && specialtiesFor(card).some((s) => s.id === special) ? special : null }, extra = specialtyOf(spec), view = sideOf(spec);
  const price = free ? 0 : paid !== '' ? Math.max(0, Math.floor(Number(paid)) || 0) : hirePrice(spec, hero), problem = hireProblem(posse, spec.card, side, { hero, specialty: spec.specialty }), poor = (Number(hero.gold) || 0) < price;
  const ready = known || (own.name.trim() && (side !== ADVANCED || (typed.health && typed.sanity)));
  const senior = Math.min(...posse.map((h) => Number(h.level) || 1)) >= 5;
  return <HeroSheet title={reward?'Ally from a card':'Hire an Ally'} close={close} busy={busy} footer={<button className="btn btn-primary" disabled={busy || !!problem || poor || !ready}
    onClick={async () => { if (await act((h) => hire(h, spec, price, posse))) close(); }}>{problem ? 'Not allowed' : !ready ? 'Fill in the card first' : poor ? `Needs ${money(price)}` : price ? `Hire for ${money(price)}` : 'Add for free'}</button>}>
    <label>Ally<select value={card} onChange={(e) => { setCard(e.target.value); setPaid(''); }}>{Object.entries(ALLY_CARDS).map(([k, a]) => <option key={k} value={k}>{a.name}</option>)}<option value="">Another Ally: type in the card</option></select></label>
    {kinds.length > 1 && <div className="ally-pick">{kinds.map((k) => <button key={k} type="button" aria-pressed={side === k} onClick={() => { setKind(k); setPaid(''); }}>{k === ADVANCED ? 'Advanced' : 'Basic'}</button>)}</div>}
    <p>{side === ADVANCED ? 'A model that moves, fights and can be killed.' : 'A token with an ability. He leaves at the end of the Adventure.'}</p>
    {side === ADVANCED && specialtiesFor(card).length > 0 && <label>Specialty (optional)<select value={spec.specialty || ''} onChange={(e) => { setSpecial(e.target.value); setPaid(''); }}><option value="">None</option>
      {specialtiesFor(card).map((s) => <option key={s.id} value={s.id}>{s.name} · {s.cost < 0 ? '-' : '+'}{money(Math.abs(s.cost))}</option>)}</select></label>}
    {extra && <><img className="ally-card" src={extra.image} alt={`${extra.name} card`} /><Rules side={extra} /></>}
    {problem && <p role="alert" className="ally-alert">{problem}</p>}
    {!known && <><label>Name<input value={own.name} maxLength={40} onChange={(e) => setOwn({ ...own, name: e.target.value })} /></label>
      <div className="ally-form">{[['cost', 'Cost ($)'], ...(side === ADVANCED ? FIELDS : [])].map(([k, label]) => <label key={k}>{label}<input type="number" inputMode="numeric" min="0" value={own[k] ?? ''} onChange={(e) => setOwn({ ...own, [k]: e.target.value })} /></label>)}</div>
      <label>Abilities<textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} /></label></>}
    {!reward && <label className="ally-check"><input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} /> Free, from a card or event. This Adventure only.</label>}
    {side === ADVANCED && senior && <label className="ally-check"><input type="checkbox" checked={veteran} onChange={(e) => { setVeteran(e.target.checked); setPaid(''); }} /> Veteran: double cost, double Health and Sanity</label>}
    {!free && <label>Price<input type="number" inputMode="numeric" min="0" value={paid} placeholder={String(hirePrice(spec, hero))} onChange={(e) => setPaid(e.target.value)} /></label>}
    <AllyPage card={card} kind={side} />
    {view.image && <img className="ally-card" src={view.image} alt={`${known.name}, ${side} side`} />}
    {!view.image && known && <Rules side={view} />}
  </HeroSheet>;
}
const Rules = ({ side }) => side.rules.map(([n, t]) => <p key={n}><b>{n}.</b> {t}</p>);

function Sheet({ hero, ally, posse, busy, act, manual, close, tell }) {
  const { state } = useAdventure(), [hits, setHits] = useState([]), [note, setNote] = useState(''), [item, setItem] = useState(''), [token, setToken] = useState('');
  const id = ally.uid, name = allyNamed(ally), side = sideOf(ally), n = allyNumbers(ally, posse), big = ally.kind === ADVANCED, traits = traitsOf(ally), load = carried(ally), me = big && fighter(ally, posse), out = ally.dead || ally.over;
  const set = (change) => act((h) => changeAlly(h, id, change)), step = (key, by, max) => set((a) => wear(a, { [key]: Math.max(0, Math.min(max ?? 999, (Number(a[{ currentHealth: 'health', currentSanity: 'sanity', currentCorruption: 'corruption', currentGrit: 'grit' }[key]]) || 0) + by)) }));
  const die = (label) => (manual ? manualRoll(1, 6, label)[0] : 1 + Math.floor(Math.random() * 6));
  const extra = specialtyOf(ally);
  async function begin() {
    let d; try { d = die(extra.name + ': starting roll'); } catch { return; }
    const next = startRoll(ally, d);
    if (next && await set((a) => startRoll(a, d))) { const got = traitsOf(next).filter((t) => !traits.some((x) => x.name === t.name && x.from === t.from)); setNote(`Rolled ${d}: ${got.map((t) => t.name + '. ' + t.text).join(' ')}`); }
  }
  async function fuseLoad() {
    const count = loadCount(ally); let dice;
    try { dice = manual ? manualRoll(count, 6, 'Fused with Load: Items first, then Tokens, then Dark Stone') : Array.from({ length: count }, () => 1 + Math.floor(Math.random() * 6)); } catch { return; }
    if (await set((a) => fuse(a, dice))) setNote(`Rolled ${dice.join(', ')}. ${dice.filter((d) => d < 3).length} lost.`);
  }
  function kick() {
    try {
      if (n.lazy) { const d = die('Old Donkey: kicks on 4+'); if (d < n.lazy) return setNote(`Rolled ${d}: ${name} will not kick this time.`); }
      const hits = Array.from({ length: n.kicks }, () => (n.kick === 3 ? Math.ceil(die('Kick: D3 (enter a D6)') / 2) : die('Kick')));
      setNote(`Kick: ${hits.map((h) => `${h} Wound${h === 1 ? '' : 's'}`).join(', then ')}, ignoring Defense${n.kicks > 1 ? ', to different adjacent Enemies' : ''}. The DM marks it. The Enemy may be moved up to 2 spaces, unless it is Large or bigger.`);
    } catch { /* cancelled */ }
  }
  async function send(what) {
    let d, fate; try { d = what === 'skill' ? 0 : die('Check it Out!'); fate = what === 'darkness' && d < 4; } catch { return; }
    const text = { skill: 'Add 2 dice to that Skill test.', damage: `Add ${Math.ceil(d / 2)} Damage to one Hit.`, prevent: `Prevent ${d} Wounds or ${d} Sanity Damage to one Hero, from a single source.`, darkness: `The Darkness card is canceled. Rolled ${d}: ${fate ? 'the DM also rolls once for his Gruesome Fate. He counts as being in your space.' : 'he gets away.'}` }[what];
    if (window.confirm(`Discard ${name} for this?`) && await act((h) => dismiss(h, id))) { tell(`${name}: ${text}`); close(); }
  }
  const change = (patch) => act((h) => changeAlly(h, id, (a) => wear(a, patch)));
  async function mutation() {
    let d; try { d = die('Mutation'); } catch { return; }
    const again = (ally.mutations || []).includes(d);
    if (await set((a) => (mutationDue(a, n) ? mutate(a, d) : null))) setNote(again ? `Rolled ${d}: the same Mutation again. ${name} is turned into a pile of goo.` : side.warps ? `Rolled ${d}: ${side.warps.chart[d - 1].name}.` : `Rolled ${d}. Look it up on his card.`);
  }
  async function upgrade() {
    let d; try { do d = die('Upgrade. Duplicates are rolled again'); while ((ally.upgrades || []).includes(d)); } catch { return; }
    if (await set((a) => levelUp(a, d))) setNote(`Rolled ${d}: ${side.chart.chart[d - 1].name}.${side.chart.health ? ` +${side.chart.health} Health, +${side.chart.sanity} Sanity.` : ''}`);
  }
  async function cancel(target) {
    let d; try { d = die('Cancel a Growing Dread card'); } catch { return; }
    if (await set((a) => (a.used ? null : { ...a, used: true }))) setNote(`Rolled ${d}: ${d >= target ? 'the Growing Dread card is canceled.' : 'it is not canceled.'}`);
  }
  const steel = traits.find((t) => t.cancel), price = keepPrice(ally, hero), room = (hero.inventory || []).filter((i) => isRealItem(i) && canCarry(ally, n, i)), bag = bagOf(hero).items;
  return <HeroSheet title={name} close={close} busy={busy}>
    <p className="ally-type">{side.type} · {big ? 'Advanced' : 'Basic'}{ally.veteran ? ' · Veteran' : ''}{ally.free ? ' · Free this Adventure' : ''}</p>
    {note && <p role="status" className="ally-note">{note}</p>}
    {out && <section className="ally-way"><h3>{ally.dead ? 'Killed' : 'The Adventure is over'}</h3>
      <p>{ally.dead ? 'Allies are not knocked out and cannot use Revive Tokens. Between Adventures you can bring him back for his price, plus $200 for each Upgrade. He keeps his Upgrades and Mutations.' : 'Pay to keep him for the next one, or let him go.'}</p>
      <button className="btn" disabled={busy || (ally.dead && state.active) || (Number(hero.gold) || 0) < price} onClick={() => act((h) => keepOn(h, id, posse))}>{ally.dead && state.active ? 'Bring him back in Town' : (Number(hero.gold) || 0) < price ? `Needs ${money(price)}` : `${ally.dead ? 'Bring him back' : 'Keep him'} for ${money(price)}`}</button>
      {ally.dead && <button className="btn" disabled={busy} onClick={() => set((a) => { const { dead, ...rest } = a; return { ...rest, health: Math.max(1, a.health), sanity: Math.max(1, a.sanity) }; })}>Not dead: that was a mistake</button>}</section>}
    {!big && side.uses && !out && <section className="ally-way"><h3>Check it Out!</h3><p>Discard {name} to do one of these.</p>
      {[['skill', '+2 dice on a Skill test'], ['damage', '+D3 Damage to one Hit'], ['prevent', 'Prevent D6 Wounds or Sanity Damage'], ['darkness', 'Cancel a Darkness card']].filter(([k]) => side.uses.includes(k)).map(([k, label]) => <button key={k} className="btn" disabled={busy} onClick={() => send(k)}>{label}</button>)}</section>}
    {!big && side.discard && !out && <section className="ally-way"><h3>Use {name}</h3><p>He is discarded for one of these.</p>
      {side.discard.map(([label, text]) => <button key={label} className="btn" disabled={busy} onClick={async () => { if (window.confirm(`Discard ${name}? ${text}`) && await act((h) => dismiss(h, id))) { tell(`${name}: ${text}`); close(); } }}>{label}</button>)}</section>}
    {extra?.start && !ally.started && !ally.dead && <button className="btn btn-primary ally-wide" disabled={busy} onClick={begin}>Roll his starting {extra.start === 'mutation' ? 'Mutation (D6-2)' : 'Upgrade (D6+2)'}</button>}
    {ally.dead && traits.some((t) => t.sidekick) && !ally.once?.sidekick && <button className="btn btn-primary ally-wide" disabled={busy} onClick={() => set(reviveSelf)}>Sidekick: use his Revive Token</button>}
    {ally.dead && extra?.gritRevive && <p className="ally-note">{extra.name}: the Heroes may pay {extra.gritRevive} Grit together to Revive it. Take the Grit off, then tap “Not dead” above.</p>}
    {ally.dead && extra?.id === 'stray_dog' && <p className="ally-note">Unknown Past: roll a D6 now. {extra.rules[1][1]}</p>}
    {ally.dead && extra?.id === 'loco' && (ally.tokens || []).includes('Dynamite') && <p className="ally-note">Roll a D6 for each Dynamite he still has. On 4+ it explodes in his space.</p>}
    {big && !out && side.swap && !extra?.weapons && <button className="btn ally-wide" disabled={busy} onClick={() => set(swapWeapon)}>{ally.swapped ? 'Rifle · change back to the Spear' : 'Spear · take the Rifle instead'} (start of the Adventure)</button>}
    {big && mutationDue(ally, n) && <button className="btn btn-primary ally-wide" disabled={busy} onClick={mutation}>Corruption is at {n.resistance}. Roll a Mutation</button>}
    {big && !out && n.kick > 0 && <button className="btn ally-wide" onClick={kick}>Kick · D{n.kick} Wounds{n.kicks > 1 ? ' to each of 2 Enemies' : ''}</button>}
    {big && !out && n.checks && <p>Check it Out! The DM rolls this on Explore, under Henchmen and Allies{checkDice(ally) > 2 ? ' (3 dice, drop the lowest)' : ''}.</p>}
    {big && !out && <div className="ally-fight"><IncomingHits hero={me.hero} stat={(k) => me.stats[{ Melee: 'Melee To-Hit', Ranged: 'Ranged To-Hit' }[k] || k]} diceMode={manual ? 'manual' : 'auto'} heldHits={hits} setHeldHits={setHits}
      apply={change} savePatch={(_, patch) => ({ id: hero.id || hero.localId, ...changeAlly(hero, id, (a) => wear(a, patch)) })} /></div>}
    {big && <>
      <div className="ally-steps">
        <Step label="Health" value={ally.health} max={n.health} busy={busy} less={() => step('currentHealth', -1)} more={() => step('currentHealth', 1, n.health)} />
        {!side.noSanity && <Step label="Sanity" value={ally.sanity} max={n.sanity} busy={busy} less={() => step('currentSanity', -1)} more={() => step('currentSanity', 1, n.sanity)} />}
        <Step label="Corruption" value={ally.corruption || 0} max={n.resistance || undefined} busy={busy} less={() => step('currentCorruption', -1)} more={() => step('currentCorruption', 1)} />
        {n.grit > 0 && <Step label="Grit" value={ally.grit || 0} max={n.grit} busy={busy} less={() => step('currentGrit', -1)} more={() => step('currentGrit', 1, n.grit)} />}
        <Step label="Ally XP" value={ally.xp || 0} busy={busy} less={() => set((a) => ({ ...a, xp: a.xp - 1 }))} more={() => set((a) => ({ ...a, xp: (a.xp || 0) + 1 }))} />
      </div>
      <dl className="ally-stats">{['Initiative', 'Move', 'Combat', 'Melee To-Hit', 'Ranged To-Hit', 'Defense', 'Willpower', 'Armor'].filter((k) => me.stats[k] != null && me.stats[k] !== '—' && me.stats[k] !== '').map((k) => <div key={k}><dt>{{ 'Melee To-Hit': 'Melee', 'Ranged To-Hit': 'Range' }[k] || k}</dt><dd>{String(me.stats[k])}</dd></div>)}</dl>
      {ally.markers && <p>Markers: {Object.entries(ally.markers).filter(([, v]) => v).map(([k, v]) => `${k} ${v === true ? '' : v}`).join(', ')} <button type="button" className="btn" onClick={() => set((a) => ({ ...a, markers: null }))}>Clear markers</button></p>}
      {side.chart && !ally.dead && <button className="btn ally-wide" disabled={busy || (ally.xp || 0) < side.chart.xp || ally.upgrades.length >= 6} onClick={upgrade}>Level up · {side.chart.xp} Ally XP</button>}
      {extra?.grows && !ally.dead && <button className="btn ally-wide" disabled={busy || (ally.xp || 0) < extra.grows} onClick={() => set(growUp)}>Become a normal {ALLY_CARDS[ally.card].name} · {extra.grows} Ally XP</button>}
      {side.warps?.chart.some((c, i) => c.fuse && (ally.mutations || []).includes(i + 1)) && loadCount(ally) > 0 && !ally.dead && <button className="btn ally-wide" disabled={busy} onClick={fuseLoad}>Fused with Load: roll for what it carries</button>}
      {steel && !out && <button className="btn ally-wide" disabled={busy || ally.used} onClick={() => cancel(steel.cancel)}>{ally.used ? 'Steel Will: used this Adventure' : `Steel Will: cancel a Growing Dread card on ${steel.cancel}+`}</button>}
      {traits.map((t) => <p key={t.from + t.name}><b>{t.name}</b> ({t.from}). {t.text}</p>)}
    </>}
    <>
      {(n.carry.weight > 0 || n.carry.darkStone > 0 || n.carry.tokens > 0 || load.weight + load.darkStone + load.tokens > 0) && <details className="ally-pack"><summary>Carries · {n.carry.one ? 'one Item or Token' : `Weight ${load.weight}/${n.carry.weight}`}{n.carry.darkStone > 0 && ` · Dark Stone ${load.darkStone}${n.carry.darkStone > 900 ? '' : '/' + n.carry.darkStone}`}{n.carry.tokens > 0 && ` · Tokens ${load.tokens}/${n.carry.tokens}`}</summary>
        <p>{side.onlyCarries ? 'Carries it, but does not use it.' : 'He uses what he carries.'} {hero.name || 'The Hero'} hands it over here.</p>
        {(ally.items || []).map((i) => <div key={i.id} className="ally-line"><b>{i.name}</b><button className="btn" disabled={busy} onClick={() => act((h) => takeItem(h, id, i.id))}>Take back</button></div>)}
        {(ally.tokens || []).map((t, at) => <div key={t + at} className="ally-line"><b>{t}</b><button className="btn" disabled={busy} onClick={() => act((h) => takeToken(h, id, at, true))}>Used</button>{!fixedToken(ally, t) && <button className="btn" disabled={busy} onClick={() => act((h) => takeToken(h, id, at))}>Take back</button>}</div>)}
        {!ally.dead && n.carry.weight > 0 && <div className="ally-line"><select aria-label="Item to hand over" value={item} onChange={(e) => setItem(e.target.value)}><option value="">{room.length ? 'Choose an Item' : 'No Item he can carry'}</option>{room.map((i) => <option key={i.id} value={i.id}>{i.name} · Weight {Number(i.weight) || 0}</option>)}</select>
          <button className="btn" disabled={busy || !room.some((i) => i.id === item)} onClick={async () => { if (await act((h) => handItem(h, id, item))) setItem(''); }}>Hand over</button></div>}
        {!ally.dead && n.carry.tokens > load.tokens && <div className="ally-line"><select aria-label="Token to hand over" value={token} onChange={(e) => setToken(e.target.value)}><option value="">{bag.length ? 'Choose a Token' : 'No Tokens in the Side Bag'}</option>{bag.map((t) => <option key={t.name} value={t.name}>{t.name}</option>)}</select>
          <button className="btn" disabled={busy || !bag.some((t) => t.name === token)} onClick={() => act((h) => handToken(h, id, token))}>Hand over</button></div>}
        {(n.carry.darkStone > 0 || load.darkStone > 0) && <Step label="Dark Stone" value={load.darkStone} max={ally.dead ? load.darkStone : Math.min(n.carry.darkStone, load.darkStone + (Number(hero.darkStone) || 0))} busy={busy} less={() => act((h) => moveStone(h, id, -1))} more={() => act((h) => moveStone(h, id, 1))} />}
      </details>}
      {big && <p className="ally-fine">{side.noAttack ? 'Draws no Loot, and does not Explore or take Skill tests.' : 'Fights like a Hero, but gets no Critical Hits unless its card says so, draws no Loot, and does not Explore or take Skill tests.'}</p>}</>
    <AllyPage card={ally.card} kind={ally.kind} />
    {side.image ? <img className="ally-card" src={side.image} alt={`${name} card`} /> : <Rules side={side} />}
    {extra && <details><summary>Specialty card</summary><img className="ally-card" src={extra.image} alt={extra.name} loading="lazy" /></details>}
    {big && side.chart && <details><summary>Upgrade and Mutation cards</summary><img className="ally-card" src={side.chart.image} alt="Upgrades" loading="lazy" /><img className="ally-card" src={side.warps.image} alt="Mutations" loading="lazy" /></details>}
    <button className="btn ally-wide" disabled={busy} onClick={async () => { if (window.confirm(`${name} leaves the Posse. What he carries goes back to ${hero.name || 'the Hero'}.`) && await act((h) => dismiss(h, id))) close(); }}>Let him go</button>
  </HeroSheet>;
}

/** The Allies a Hero hired. */
export default function HeroAllies({ hero, diceMode, source }) {
  const { posse, updateHero } = usePosse(), [open, setOpen] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState(''), [told, setTold] = useState('');
  const team = active(posse), mine = alliesOf(hero), shown = mine.find((a) => a.uid === open);
  const act = async (change) => {
    if (!change(hero)) return false;
    setBusy(true); setError('');
    let ok = false;
    try { ok = !!(await updateHero(hero.id || hero.localId, change, { atomic: true, requirePatch: true })); } finally { setBusy(false); }
    if (!ok) setError('Not saved. Check the connection and try again.');
    return ok;
  };
  if (!source && !mine.length) return null;
  return <section className="hero-allies" aria-label="Allies">
    {error && <p role="alert" className="ally-alert">{error}</p>}
    {told && <p role="status" className="ally-note">{told}</p>}
    {!source && mine.map((a) => { const n = allyNumbers(a, team), side = sideOf(a), big = a.kind === ADVANCED; return <button key={a.uid} type="button" className="ally-row" onClick={() => setOpen(a.uid)}>
      {side.image && <img src={side.image} alt="" loading="lazy" />}<span><strong>{allyNamed(a)}{specialtyOf(a) && ` · ${specialtyOf(a).name}`}</strong>
        <small>{a.dead ? 'Killed' : a.over ? 'Keep him or let him go' : big ? `Health ${a.health}/${n.health}${side.noSanity ? '' : ' · Sanity '+a.sanity+'/'+n.sanity}` : 'Basic Ally'}</small>
        {big && mutationDue(a, n) && <small className="ally-alert">Mutation roll owed</small>}{big && !a.dead && side.chart && a.xp >= side.chart.xp && <small>Ready to level up</small>}</span></button>; })}
    {source && <button type="button" className="btn ally-wide" onClick={() => setOpen('hire')}>{source==='town'?'Hire an Ally':'Add Ally from a card'}</button>}
    {open === 'hire' && <Hire reward={source==='card'} {...{ hero, busy, act }} posse={team} close={() => setOpen(null)} />}
    {shown && <Sheet key={shown.uid} {...{ hero, busy, act }} ally={shown} posse={team} manual={diceMode === 'manual'} tell={setTold} close={() => setOpen(null)} />}
  </section>;
}
