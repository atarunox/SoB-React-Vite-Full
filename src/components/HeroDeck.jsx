import React, { useEffect, useState } from 'react';
import HeroSheet from './HeroSheet';
import { manualRoll } from './IncomingHits';
import { useAdventure } from '../context/AdventureContext';
import { usePosse } from '../context/PosseContext';
import { useCombatState } from '../hooks/useCombatState';
import { HERO_DECKS } from '../data/heroDecks';
import { calculateCurrentStats } from '../utils/calculateStats';
import { photoKey, readPhoto, savePhoto, shrinkPhoto } from '../utils/cardPhotos';
import { getConditionRules } from '../utils/conditionRules';
import { rollND } from '../utils/diceHelpers';
import { NEMESIS_FURY } from '../data/legendHeroes';
import { addCard, addFury, countIn, discardGift, finishQuest, furyOwed, markQuest, questNeed, takeStored, ANY, cardUsed, castResult, castXp, enhance, spiritResult, deckClass, deckOf, deckPool, dropCard, editCard, extraDraw, keepDrawn, owedDraws, ownCard, payFor, readyCards, spendMore, startDraw, useStamp } from '../utils/heroDecks';
import { heroPool } from '../utils/heroPools';
import './HeroDeck.css';

const nameOf = (deck) => HERO_DECKS[deck]?.one || '';
function facts(card, token) {
  return [nameOf(card.deck), card.cast != null && (card.cast === '*' ? `Each die of ${card.each}+` : card.sizes ? `Casting ${card.sizes.map(([n, c]) => `${n} ${c}+`).join(', ')}` : `Casting ${card.cast}+`), card.power && `Power Level ${card.power}`, card.upToLevel ? `${token} up to your Level` : card.cost != null && `${card.cost}${card.any ? ' or more' : ''} ${token}`, card.xp && `${card.xp} XP${card.per ? ` for each ${card.per}` : card.first ? ` the first time each ${card.first === 'fight' ? 'Fight' : 'Adventure'}` : ''}`, card.danger && 'Dangerous'].filter(Boolean).join(' · ');
}
function usePhoto(card, version) {
  const key = card.image ? null : photoKey(card), [photo, setPhoto] = useState(null);
  useEffect(() => { let on = true; setPhoto(null); if (key) readPhoto(key).then((p) => on && setPhoto(p || null)); return () => { on = false; }; }, [key, version]);
  return card.image || photo;
}
function Face({ card, token, version, big }) {
  const art = usePhoto(card, version);
  return art ? <img className="deck-art" src={art} alt={`${card.name}. ${facts(card, token)}. ${card.text || ''}`} loading="lazy" />
    : <span className={`deck-blank${big ? ' big' : ''}`}><strong>{card.name}</strong><small>{facts(card, token)}</small></span>;
}

function CardForm({ card, busy, save, cancel }) {
  const [form, setForm] = useState({ name: '', cost: '', cast: '', xp: '', text: '', ...card }), set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  return <form className="deck-form" onSubmit={(e) => { e.preventDefault(); save(ownCard(form)); }}>
    <label>Card name<input value={form.name} maxLength={60} readOnly={!!card?.fixed} onChange={set('name')} /></label>
    <div className="deck-three">
      <label>Cost<input inputMode="numeric" value={form.cost ?? ''} onChange={set('cost')} /></label>
      <label>Casting<input inputMode="numeric" value={form.cast ?? ''} onChange={set('cast')} /></label>
      <label>XP<input inputMode="numeric" value={form.xp ?? ''} onChange={set('xp')} /></label>
    </div>
    <label className="deck-check"><input type="checkbox" checked={!!form.danger} onChange={set('danger')} /> Dangerous (Corruption on doubles)</label>
    <label>What it does<textarea rows={4} maxLength={900} value={form.text ?? ''} onChange={set('text')} /></label>
    <p className="text-sm">Only the name is needed. You can add a photo afterwards.</p>
    <button className="btn" disabled={busy || !form.name.trim()}>Save card</button>
    {cancel && <button type="button" className="btn" onClick={cancel}>Back</button>}
  </form>;
}

function DrawSheet({ hero, want, posse, token, act, busy, close, error }) {
  const warning = error && <p role="alert">Could not save this draw. Check the available cards and your connection, then try again.</p>;
  const draw = hero.deckDraw?.key === want.key ? hero.deckDraw : null;
  const [deck, setDeck] = useState(draw?.deck || (want.from.length === 1 ? want.from[0] : '')), [mode, setMode] = useState(''), [picks, setPicks] = useState([]), [full, setFull] = useState(null);
  const done = async (change) => { if (await act(change)) close(); };
  if (draw) {
    const cards = HERO_DECKS[draw.deck].cards.filter((c) => draw.ids.includes(c.id)), left = draw.keep - picks.length;
    return <HeroSheet title={`Choose ${draw.keep}`} close={close} busy={busy} footer={<button className="btn" disabled={busy || left !== 0} onClick={() => done((h) => keepDrawn(h, picks))}>{left ? `Choose ${left} more` : `Keep ${picks.map((id) => cards.find((c) => c.id === id)?.name).join(' and ')}`}</button>}>
      {warning}<p>The rest go back in the deck.</p>
      <div className="deck-choice">{cards.map((c) => <button key={c.id} type="button" aria-pressed={picks.includes(c.id)} onClick={() => setPicks((p) => (p.includes(c.id) ? p.filter((i) => i !== c.id) : [...p, c.id].slice(-draw.keep)))}><Face card={{ ...c, deck: draw.deck }} token={token} /></button>)}</div>
    </HeroSheet>;
  }
  const pool = deck ? deckPool(deck, posse) : [], scanned = deck && HERO_DECKS[deck].cards.length > 0, shown = full && pool.find((c) => c.id === full);
  return <HeroSheet title={`New ${want.from.length === 1 ? nameOf(want.from[0]) : 'card'}`} close={close} busy={busy}>
    {warning}<p>{want.why}. Draw {want.draw}, keep {want.left}.</p>
    {want.from.length > 1 && <div className="deck-decks">{want.from.map((d) => <button key={d} type="button" aria-pressed={deck === d} onClick={() => { setDeck(d); setMode(''); setFull(null); }}>{nameOf(d)}</button>)}</div>}
    {deck && !mode && <div className="deck-ways">
      {scanned && <button className="btn" disabled={busy || !pool.length} onClick={() => act((h) => startDraw(h, want.key, deck, posse))}>Draw in the app</button>}
      {scanned && <button className="btn" onClick={() => setMode('list')}>I drew the real cards</button>}
      {scanned ? <p className="text-sm">{pool.length} left in this deck. Cards the Posse has are out of it.</p>
        : <><p>This deck is not scanned into the app yet. Draw your real cards, then add the one you keep.</p><CardForm busy={busy} save={(own) => done((h) => addCard(h, want.key, deck, { own }))} /></>}
    </div>}
    {deck && mode === 'list' && <>
      <p>Tap the card you kept.</p>
      <div className="deck-choice">{pool.map((c) => <button key={c.id} type="button" aria-pressed={full === c.id} onClick={() => setFull(c.id)}><Face card={{ ...c, deck }} token={token} /></button>)}</div>
      <div className="deck-ways"><button className="btn" disabled={busy || !shown} onClick={() => done((h) => addCard(h, want.key, deck, { id: full }))}>{shown ? `Add ${shown.name}` : 'Choose a card'}</button>
        <button className="btn" onClick={() => setMode('own')}>It is not here</button></div>
    </>}
    {deck && mode === 'own' && <CardForm busy={busy} cancel={() => setMode('list')} save={(own) => done((h) => addCard(h, want.key, deck, { own }))} />}
  </HeroSheet>;
}

function CardSheet({ hero, card: printed, cls, pool, token, adventure, stamp, act, busy, close, manual, version, photoSaved }) {
  const [size, setSize] = useState(0), card = printed.sizes ? { ...printed, cast: printed.sizes[size][1] } : printed;
  const [spend, setSpend] = useState(card.power ? Math.max(1, Math.min(card.power, pool?.value ?? 0)) : card.upToLevel ? 1 : card.cost ?? 0), [dice, setDice] = useState(null), [add, setAdd] = useState(0), [stage, setStage] = useState(''), [note, setNote] = useState(''), [edit, setEdit] = useState(false);
  const used = cardUsed(hero, card, stamp), rolls = cls.roll && card.cast != null, spirit = !!card.power;
  const [stones, setStones] = useState(0), [times, setTimes] = useState(1), least = spirit || card.upToLevel ? 1 : card.cost ?? 0, most = card.upToLevel ? Math.min(pool?.value ?? 0, Number(hero.level) || 1) : pool?.value ?? 0;
  const result = dice && (spirit ? spiritResult(card, dice) : castResult(card, dice, add));
  const canSpendMore = card.any || cls.roll === 'before' || card.cost == null;
  const beholden = (hero.upgradeTree || []).some((s) => s?.name === 'Beholden to No One'), inSlot = card.deck.startsWith('gift') && !card.out, need = questNeed(hero, card);
  const roll = (n, label) => (manual ? manualRoll(n, 6, label) : rollND(n));
  const corruption = async (hits = 1) => {
    if (getConditionRules(hero).immuneToCorruption) return 'Immune to Corruption.';
    const target = Number(String(calculateCurrentStats(hero).stats?.Willpower ?? '5+').match(/\d+/)?.[0]) || 5, saves = roll(hits, `Willpower ${target}+ against ${hits} Corruption Hit${hits === 1 ? '' : 's'}`), taken = saves.filter((n) => n < target).length, n = saves.join(', ');
    if (!taken) return `Willpower ${n}: Corruption blocked.`;
    await act((h) => ({ currentCorruption: (Number(h.currentCorruption) || 0) + taken }));
    return `Willpower ${n}: ${taken} Corruption taken.`;
  };
  async function play() {
    let rolled = null, hit = null;
    try { if (rolls) rolled = roll(spirit ? spend : 2 + (cls.roll === 'before' ? Math.max(0, spend - (card.cost ?? 0)) : 0), 'Casting roll'); } catch { return; }
    if (!(await act((h) => payFor(h, card, spend, stamp)))) return;
    setStage('played'); setDice(rolled); setAdd(0);
    if (card.corruption) { try { hit = await corruption(); } catch { hit = 'Take 1 Corruption Hit.'; } }
    setNote(hit || '');
  }
  async function finish(worked) {
    let hit = '';
    if (result && card.danger && result.doubles) { try { hit = await corruption(card.doubled ? Math.max(...dice) : 1); } catch { return; } }
    const paid = worked && card.xp && await act((h) => castXp(h, card, times, adventure, stamp));
    setStage('done'); setNote([worked ? `Worked.${paid ? ` +${card.xp * (card.per ? times : 1)} XP.` : card.xp && card.first ? ` XP was already gained this ${card.first === 'fight' ? 'Fight' : 'Adventure'}.` : ''}` : 'Failed.', spirit && result?.surge && 'Darkness Surge: draw a Darkness card.', hit].filter(Boolean).join(' '));
  }
  const photo = async (e) => { const file = e.target.files?.[0]; if (!file) return; try { await savePhoto(photoKey(card), await shrinkPhoto(file)); photoSaved(); } catch { setNote('That photo could not be saved.'); } };
  if (edit) return <HeroSheet title={card.name} close={close} busy={busy}><CardForm card={card} busy={busy} cancel={() => setEdit(false)} save={async (own) => { if (await act((h) => editCard(h, card.uid, own))) setEdit(false); }} /></HeroSheet>;
  const more = result && cls.roll === 'after' && result.short > 0 && pool?.value >= result.short;
  return <HeroSheet title={card.name} close={close} busy={busy} footer={<>
    {stage === '' && printed.sizes && <label>Enemy size <select value={size} onChange={(e) => setSize(Number(e.target.value))}>{printed.sizes.map(([n, c], i) => <option key={n} value={i}>{n} · {c}+</option>)}</select></label>}
    {stage === '' && <>{canSpendMore && !used && !card.passive && !card.stored && !card.out && <span className="deck-spend"><button type="button" aria-label={`Spend less ${token}`} disabled={spend <= least} onClick={() => setSpend(spend - 1)}>−</button>
      <b>{spend} {token}</b><button type="button" aria-label={`Spend more ${token}`} disabled={spend >= most} onClick={() => setSpend(spend + 1)}>+</button></span>}
      {!card.passive && !card.stored && !card.out && <button className="btn" disabled={busy || used || spend > (pool?.value ?? 0)} onClick={play}>{used ? `Used this ${card.scope || 'turn'}` : spend > (pool?.value ?? 0) ? `Needs ${spend} ${token}` : `${rolls ? 'Cast' : 'Use'}${spend ? ` · ${spend} ${token}` : ''}`}</button>}
      {inSlot && (beholden || card.freeDrop || !used) && <button className="btn" disabled={busy || (!beholden && !card.freeDrop && (hero.usedOnce?.['deck:giftdrop'] === stamp || !(pool?.value > 0)))} onClick={async () => { if (await act((h) => discardGift(h, card, stamp, beholden ? Number(calculateCurrentStats(h).stats?.Grit) || 0 : null))) close(); }}>{beholden ? 'Discard it · Recover a Grit' : card.freeDrop ? 'Discard it for free' : 'Discard it · 1 Favor'}</button>}
      {card.quest && <button className="btn" disabled={busy || (card.marks || 0) < need} onClick={async () => { const r = card.quest.reward; if (window.confirm(`Complete ${card.name}? ${r}`) && await act((h) => finishQuest(h, card))) close(); }}>{(card.marks || 0) < need ? `Needs ${need - (card.marks || 0)} more Quest marker${need - (card.marks || 0) === 1 ? '' : 's'}` : 'Complete the Quest'}</button>}</>}
    {stage === 'played' && <>
      {more && <button className="btn" disabled={busy} onClick={async () => { const n = result.short; if (await act((h) => spendMore(h, n))) setAdd(add + n); }}>Add {result.short} {token} to pass</button>}
      {spirit && stones < card.power && Number(hero.darkStone) >= 1 && <button className="btn" disabled={busy} onClick={async () => { let more; try { more = roll(2, 'Dark Stone Enhancement'); } catch { return; } if (await act((h) => enhance(h, card, stones))) { setStones(stones + 1); setDice([...dice, ...more]); } }}>1 Dark Stone · 2 more dice</button>}
      {card.per && result?.passed !== false && <span className="deck-spend"><button type="button" aria-label="One less" disabled={times <= 0} onClick={() => setTimes(times - 1)}>−</button><b>{times} × {card.per}</b><button type="button" aria-label="One more" onClick={() => setTimes(times + 1)}>+</button></span>}
      {result?.passed !== false && <button className="btn" disabled={busy} onClick={() => finish(true)}>It worked{card.xp ? ` · +${card.xp * (card.per ? times : 1)} XP` : ''}</button>}
      {result?.passed !== true && <button className="btn" disabled={busy} onClick={() => finish(false)}>It failed</button>}</>}
    {stage === 'done' && <button className="btn" onClick={close}>Done</button>}
  </>}>
    {result && <div className="deck-roll" role="status">
      <div>{dice.map((n, i) => <button key={i} type="button" disabled={stage === 'done'} aria-label={`Die ${n}. Re-roll it`} onClick={() => { try { const [x] = roll(1, 'Re-roll'); setDice(dice.map((d, j) => (j === i ? x : d))); } catch { /* cancelled */ } }}>{n}</button>)}</div>
      <p><strong>{spirit ? (result.counted == null ? `Best ${result.assigned} dice: ${result.total} against ${card.cast}+: ${result.passed ? 'it works' : 'it fails'}` : `${result.counted} of the best ${result.assigned} dice ${result.counted === 1 ? 'is' : 'are'} ${card.each}+`) : `${result.total}${card.cast != null ? ` against ${card.cast}+: ${result.passed ? 'it works' : 'it fails'}` : ''}`}</strong>{spirit && result.surge ? '. Darkness Surge: draw a Darkness card' : ''}{add ? ` (+${add} ${token})` : ''}{card.danger && result.doubles ? '. Doubles: 1 Corruption Hit' : ''}</p>
      {stage === 'played' && <p className="text-sm">Tap a die to re-roll it with Grit or an ability.</p>}
    </div>}
    {note && <p role="status" className="deck-note">{note}</p>}
    <Face card={card} token={token} version={version} big />
    {card.stored && <div className="deck-roll"><div>{(card.dice || []).map((n, i) => <button key={i} type="button" disabled={busy || used} aria-label={`Use the ${n}`} onClick={() => act((h) => takeStored(h, card, i, stamp)).then((ok) => ok && setNote(`You used the ${n}.`))}>{n}</button>)}</div><p className="text-sm">{used ? 'Used this turn.' : 'Tap a die to use it. Once per turn.'}</p></div>}
    {card.out && <p className="deck-note">In play. Remove it when the Token is discarded.</p>}
    {card.quest && <div className="deck-quest">
      {[['marks', `Quest markers · ${card.marks || 0} of ${need}`], ...(card.quest.count ? [['count', `${card.quest.count} · ${card.count || 0}`]] : [])].map(([field, label]) => <span key={field} className="deck-spend"><button type="button" aria-label={`One less: ${label}`} disabled={busy || !card[field]} onClick={() => act((h) => markQuest(h, card.uid, -1, field))}>−</button><b>{label}</b><button type="button" aria-label={`One more: ${label}`} disabled={busy} onClick={() => act((h) => markQuest(h, card.uid, 1, field))}>+</button></span>)}
      {card.quest.count && <button type="button" className="btn" disabled={busy || !card.count} onClick={() => act((h) => countIn(h, card.uid))}>Adventure over · turn every 5 into a marker</button>}
      <p><b>Reward:</b> {card.quest.reward}{card.quest.pay ? ' The app adds your own part. Tell the other Heroes theirs.' : ''}</p></div>}
    {card.deck === 'nemesis' && (hero.nemesisFury || []).map((n, i) => <p key={i} className="deck-note">{NEMESIS_FURY[n - 1].name}: {NEMESIS_FURY[n - 1].text}</p>)}
    {card.also && <img className="deck-art" src={card.also} alt="" loading="lazy" />}
    <p className="deck-facts">{facts(card, token)}</p>
    {card.text ? <p className="whitespace-pre-line">{card.text}</p> : !card.image && <p>No card text yet.</p>}
    <div className="deck-ways">
      {!card.image && <label className="btn deck-photo">Take or choose a photo<input type="file" accept="image/*" onChange={photo} /></label>}
      {!card.image && <button className="btn" onClick={() => setEdit(true)}>Edit details</button>}
      {!card.fixed && <button className="btn" disabled={busy} onClick={async () => { if (window.confirm(`Take ${card.name} out of your deck?`) && await act((h) => dropCard(h, card.uid))) close(); }}>Remove from deck</button>}
    </div>
    {!card.image && <p className="text-sm">Photos stay on this phone.</p>}
  </HeroSheet>;
}

export default function HeroDeck({ hero, diceMode }) {
  const { posse, updateHero, commitHeroDraw } = usePosse(), { state } = useAdventure(), { battle: { field } } = useCombatState();
  const [open, setOpen] = useState(null), [busy, setBusy] = useState(false), [version, setVersion] = useState(0);
  const [drawError, setDrawError] = useState(false);
  const cls = deckClass(hero);
  if (!cls) return null;
  const id = hero.id || hero.localId, cards = deckOf(hero), pool = heroPool(hero), token = pool?.name || 'tokens', owed = owedDraws(hero);
  const act = async (change) => { if (!change(hero)) return false; setBusy(true); try { return !!(await updateHero(id, change, { atomic: true, requirePatch: true })); } finally { setBusy(false); } };
  const draw = async change => {
    setBusy(true);
    try {
      // Compare the saved fields, before the Hero view adds display defaults.
      const saved = posse.find(h => (h.id || h.localId) === id);
      const ok = saved && await commitHeroDraw(saved, change(hero));
      setDrawError(!ok);
      return ok;
    } finally { setBusy(false); }
  };
  // A draw left unfinished always comes back first, whatever it was for.
  const waiting = hero.deckDraw && (hero.deckDraw.key === ANY ? extraDraw(hero) : owed.find((d) => d.key === hero.deckDraw.key));
  const want = open?.draw && (open.draw === ANY ? extraDraw(hero) : owed.find((d) => d.key === open.draw)), shown = open?.card && cards.find((c) => c.uid === open.card);
  const stampOf = (card) => useStamp(card, { field, adventure: state }), anyUsed = cards.some((c) => cardUsed(hero, c, stampOf(c)));
  return <section className="hero-deck" aria-label={cls.title}>
    <header><h2>{cls.title} · {cards.length}</h2>{pool && <span>{token} {pool.value} / {pool.max}</span>}</header>
    {(waiting ? [waiting] : owed).map((d) => <button key={d.key} className="btn deck-owed" onClick={() => setOpen({ draw: d.key })}>{waiting ? 'Finish choosing' : 'Choose'} {d.left > 1 ? `${d.left} new cards` : `a new ${d.from.length === 1 ? nameOf(d.from[0]) : 'card'}`} <small>{d.why}</small></button>)}
    {furyOwed(hero) > 0 && <button className="btn deck-owed" disabled={busy} onClick={() => { let n; try { [n] = diceMode === 'manual' ? manualRoll(1, 6, 'Divine Nemesis Fury') : rollND(1); } catch { return; } act((h) => addFury(h, n)); }}>Roll Divine Nemesis Fury <small>D6 at Hero Levels 3 and 6. No Grit.</small></button>}
    <div className="deck-cards">{cards.map((c) => { const used = cardUsed(hero, c, stampOf(c)); return <button key={c.uid} type="button" className={used ? 'used' : ''} aria-label={`${c.name}${used ? ', used' : ''}`} onClick={() => setOpen({ card: c.uid })}><Face card={c} token={token} version={version} />{used ? <em>Used</em> : c.quest ? <em>{c.marks || 0} / {questNeed(hero, c)}</em> : c.out ? <em>In play</em> : null}</button>; })}</div>
    <div className="deck-foot">
      <button className="btn" disabled={busy || (!anyUsed && !(pool?.refills && pool.value < pool.max))} onClick={() => act(readyCards)}>New turn{pool?.refills ? ` · refill ${token}` : ' · ready cards'}</button>
      {!waiting && <button className="btn" onClick={() => setOpen({ draw: ANY })}>Add another card</button>}
    </div>
    {want && <DrawSheet key={open.draw} {...{ hero, want, posse, token, act: draw, busy }} error={drawError} close={() => { setDrawError(false); setOpen(null); }} />}
    {shown && <CardSheet key={shown.uid} {...{ hero, cls, pool, token, act, busy, version, adventure: state }} card={shown} stamp={stampOf(shown)} manual={diceMode === 'manual'} photoSaved={() => setVersion((v) => v + 1)} close={() => setOpen(null)} />}
  </section>;
}
