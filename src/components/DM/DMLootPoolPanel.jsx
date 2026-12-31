import {lootReceipts} from '../../utils/fightReport';
import {campaignStorage} from '../../utils/campaignStorage.js';
import './Rewards.css';
import { v4 as uuid } from 'uuid';
// src/components/DM/DMLootPoolPanel.jsx
import ConditionReminders from './ConditionReminders';
import React, { useState } from "react";
import { dealer, expandLoot } from "../../utils/drawRewards";
import { homeDeck, lootDeckFor } from "../../utils/homeDecks";
import { ARTIFACT_DECKS } from "../../data/artifactDecks"; // unchanged manual button
import { useDeckRegistry } from "../../context/DeckRegistryContext";
import { useCombatState } from '../../hooks/useCombatState';
import { scoreBattle, victory } from '../../utils/battle.mjs';
import { useAdventure } from '../../context/AdventureContext';
import { ONE_SHOT_LOOT, ONE_SHOT_LISTS } from '../../data/oneShot';
import { bagFull, listFor, oneShotOn } from '../../utils/oneShot';
import { nextSideBag } from '../../utils/sideBag';
import { maxGritOf } from '../../utils/heroConditions';
import { factionOf } from '../../data/factions';
import { useScannedCards } from "../../hooks/useScannedCards";

/* =========================================================
   Helpers: Item details panel
========================================================= */
const isItemCard = (c = {}) =>
  !!(c._isExpanded || c.type === "Gear" || c.type === "Artifact" || c.slot || c.effects);

function ItemDetails({ card }) {
  const isItem =
    !!(card?._isExpanded || card?.type === "Gear" || card?.type === "Artifact" || card?.slot || card?.effects);
  if (!isItem) return null;

  const {
    type,
    slot,
    value,
    twoHanded,
    darkStone,
    upgradeSlots,
    restrictions,
    effects,
    isAttachment,
    weight,
  } = card;

  const effectsList = Array.isArray(effects)
    ? effects
    : effects && typeof effects === "object"
      ? Object.entries(effects).map(([k, v]) => `${v >= 0 ? "+" : ""}${v} ${k}`)
      : effects
        ? [effects]
        : [];

  const metaParts = [
    type || null,
    slot || null,
    twoHanded ? "Two-Handed" : null,
    isAttachment ? "Attachment" : null,
    darkStone ? "Dark Stone" : null,
    Number.isFinite(weight) ? `Wt ${weight}` : null,
    Number.isFinite(upgradeSlots) ? `Upgrades: ${upgradeSlots}` : null,
    Number.isFinite(value) ? `$${value}` : null,
  ].filter(Boolean);

  return (
    <div className="mt-2 rounded-xl border border-base-300 bg-base-100/80 p-3 shadow-sm">
      {metaParts.length > 0 && (
        <div className="text-sm font-medium mb-2 leading-6" style={{ letterSpacing: 0.2 }}>
          {metaParts.join("  ·  ")}
        </div>
      )}

      {restrictions?.length ? (
        <div className="text-xs opacity-80 mb-2">
          <span className="font-semibold">Restrictions:</span>{" "}
          {restrictions.join(", ")}
        </div>
      ) : null}

      {effectsList.length > 0 && (
        <>
          <div className="text-xs uppercase tracking-wider opacity-70 mb-1">Effects</div>
          <ul className="list-disc list-inside space-y-1 text-sm leading-relaxed">
            {effectsList.map((e, i) => (
              <li key={i}>{String(e)}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/* =========================================================
   Dice + resource parsing (normal loot like “Gain 250 Gold”)
========================================================= */
const NUM = String.raw`(\d{1,3}(?:,\d{3})*|\d+)`;
const DIE = String.raw`(\d*)(d\d+|peril die)`;
const MULT = String.raw`[x×]\s*${NUM}`;
const RES = String.raw`(gold|dark\s*stone|darkstone|ds|tech|scrap|\$)`;

const RE_DIE_MULT_RES = new RegExp(`(?:^|[^a-z\\d])${DIE}\\s*(?:${MULT})?\\s*${RES}\\b`, "i");
const RE_NUM_RES = new RegExp(`\\b${NUM}\\s*${RES}\\b`, "i");

const n = (x) => Number(String(x ?? 0).replace(/,/g, "")) || 0;
const resourceField = (tok) => {
  const t = String(tok || "").toLowerCase();
  if (t === "$" || /gold/.test(t)) return "gold";
  if (/dark\s*stone|darkstone|^ds$/.test(t)) return "darkStone";
  if (/tech(?!nique)/.test(t)) return "tech";
  if (/scrap/.test(t)) return "scrap";
  return null;
};
const rollDie = (sides) =>
  Math.floor(Math.random() * Math.max(2, Number(sides) || 6)) + 1;

function resolvePayoutFromName(name = "") {
  if (!name) return null;

  const m1 = name.match(RE_DIE_MULT_RES);
  if (m1) {
    const [, dice, die, multNum, resTok] = m1, count = Number(dice) || 1, peril = /^p/i.test(die), sides = peril ? 'Peril' : die.slice(1);
    const field = resourceField(resTok);
    if (!field) return null;
    const roll = Array.from({ length: count }, () => (peril ? [3, 3, 4, 4, 5, 6][Math.floor(Math.random() * 6)] : rollDie(sides))).reduce((a, b) => a + b, 0);
    const mult = multNum ? n(multNum) : 1;
    const amount = roll * mult;
    return {
      field,
      amount,
      breakdown: `Rolled ${peril ? 'Peril Die' : `${count > 1 ? count : ''}D${sides}`}=${roll}${mult !== 1 ? ` × ${mult} = ${amount}` : ``}`,
      meta: { kind: "dice", sides: Number(sides) || 6, roll, mult },
    };
  }

  const m2 = name.match(RE_NUM_RES);
  if (m2) {
    const [, num, resTok] = m2;
    const field = resourceField(resTok);
    if (!field) return null;
    const amount = n(num);
    return { field, amount, breakdown: `+${amount} ${field}`, meta: { kind: "flat" } };
  }

  return null;
}

function deltaFromResolved(resolved) {
  if (!resolved) return {};
  if ("field" in resolved) return { [resolved.field]: resolved.amount };
  return resolved;
}

/* =========================================================
   Component
========================================================= */
export default function DMLootPoolPanel({ posse = [], world = "Mines", updateHero }) {
  const { battle: {field, commit} } = useCombatState();
  const lootPool = field.loot;
  const [pending, setPending] = useState(false);
  async function setLootPool(update, patches = []) {
    if (pending) return false;
    setPending(true);
    const loot = typeof update === 'function' ? update(lootPool) : update;
    try { return !!await commit(f => ({...f, loot,
      ...(!loot.length && f.groups.length && f.loot.length && f.loot.every(c=>c.claimedBy)
        ? {distributed:[...(f.distributed || []),...lootReceipts(f.loot)]} : {})
    }), patches); }
    finally { setPending(false); }
  }
  async function assign(idx, card, ...patches) {
    if (patches.some(p => !p)) return false;
    return setLootPool(lootPool.map((item, i) => i === idx ? card : item), patches);
  }
  const scannedLoot = useScannedCards("loot", world);
  // A One Shot game has its own Loot deck, and never mixes in the normal cards.
  const adventure = useAdventure(), oneShot = oneShotOn(adventure?.state);
  const lootDeck = oneShot ? ONE_SHOT_LOOT : [...lootDeckFor(world, homeDeck(world, adventure?.state)), ...scannedLoot];
  const [lootHistory, setLootHistory] = useState([]);
  const deck = useDeckRegistry();

  const preExpandCard = (card, drawnFor, worldName) => expandLoot(deck, card, drawnFor, worldName);

  async function drawLoot() {
    const deckDef = lootDeck;
    if (!deckDef.length) return;

    const bonus = victory(field.groups) && !field.bonusDrawn ? scoreBattle(field.groups).awards : {};
    const recipients = posse.flatMap(hero => Array(1 + (bonus[hero.id || hero.localId]?.bonusLoot || 0)).fill(hero));
    // Deal from one shuffled deck, so a card cannot come up more often than it is printed.
    const next = dealer(deckDef);
    const newLoot = recipients.map((hero) => {
      return preExpandCard(next(), hero.name, world);
    });

    setPending(true);
    const saved = await commit(f => ({...f, loot:[...f.loot, ...newLoot],
      bonusDrawn: !!f.bonusDrawn || victory(f.groups)}));
    setPending(false);
    if (!saved) return;
    setLootHistory((prev) => [
      ...prev,
      ...newLoot.map((card) => ({
        action: "draw",
        card,
        from: "pool",
        to: null,
        time: Date.now(),
        note: card._isExpanded ? `Expanded from: ${card._sourceLootName}` : undefined,
      })),
    ]);
  }

  // Manual “Add Artifact to Pool” button — unchanged (still uses ARTIFACT_DECKS)
  function drawArtifactFromDeck(worldName) {
    const deckDef = ARTIFACT_DECKS[worldName] || [];
    if (!deckDef.length) return null;
    return deckDef[Math.floor(Math.random() * deckDef.length)];
  }

  function redrawCard(idx) {
    const old = lootPool[idx];
    if (!old || old.claimedBy) return;
    if (old._isExpanded && old.id) deck.release(old.id);
    const deckDef = lootDeck;
    if (!deckDef.length) return;
    const base = deckDef[Math.floor(Math.random() * deckDef.length)];
    const replacement = preExpandCard(base, old.drawnFor, world);
    setLootPool((prev) => {
      const copy = [...prev];
      copy[idx] = replacement;
      return copy;
    });
    setLootHistory((prev) => [
      ...prev,
      { action: "redraw", card: replacement, from: old.name, to: null, time: Date.now() },
    ]);
  }

  function changeOwner(hero, card, sign) {
    const patch = { id: hero.id || hero.localId };
    // XP printed on the Loot card. It moves with the card.
    if (card.lootXp && !factionOf(hero)?.noLootXp) patch.xp = Math.max(0, n(hero.xp) + sign * n(card.lootXp));
    if (card.token) {
      if (sign > 0 ? bagFull(hero) : !nextSideBag(hero, '', 0).items.some(t => t.name === card.token)) return false;
      patch.sidebags = nextSideBag(hero, card.token, sign);
    } else if (card.resolvedResources) {
      for (const [field, amount] of Object.entries(deltaFromResolved(card.resolvedResources))) {
        patch[field] = n(hero[field]) + sign * amount;
        if (patch[field] < 0) return false;
      }
    } else {
      const items = [...(hero.inventory || [])];
      if (sign > 0) items.push(card);
      else {
        const index = items.findIndex(item => item._instanceId === card._instanceId);
        if (index < 0) return false;
        items.splice(index, 1);
      }
      patch.inventory = items;
      if (card.type === 'Token') {
        const bag = [...(hero.sideBag || [])];
        if (sign > 0) bag.push('Random Token');
        else if (bag.includes('Random Token')) bag.splice(bag.indexOf('Random Token'), 1);
        else return false;
        patch.sideBag = bag;
      }
    }
    return patch;
  }

  /** The card with its Gold, Dark Stone and so on rolled for this Hero. */
  function payout(original, hero, token) {
    // "You may Recover a Grit."
    const grit = original.grit && (Number(hero.currentGrit) || 0) < maxGritOf(hero) ? { currentGrit: 1 } : {};
    const pays = original.pays && { ...original.pays, ...grit };
    return {
      ...original, ...(token ? { token } : {}),
      _instanceId: original._instanceId || uuid(),
      resolvedResources: original._isExpanded || token ? null : original.resolvedResources || pays ||
        resolvePayoutFromName(original.name || original.effect || ''),
    };
  }

  // Each card goes to the Hero it was drawn for. A card with a choice waits for that Hero.
  const ownerOf = (card) => {
    const same = card.claimedBy || card.chooseToken ? [] : posse.filter(h => h.name === card.drawnFor);
    return same.length === 1 ? same[0] : null;
  };
  async function claimAll() {
    const now = new Map(), patches = new Map(), claimed = [];
    const loot = lootPool.map((original) => {
      const owner = ownerOf(original);
      if (!owner) return original;
      const id = owner.id || owner.localId, hero = now.get(id) || owner;
      const card = payout(original, hero), patch = changeOwner(hero, card, 1);
      if (!patch) return original;
      now.set(id, { ...hero, ...patch });
      patches.set(id, { ...patches.get(id), ...patch });
      claimed.push({ action: 'claim', card, from: 'pool', to: id, time: Date.now(),
        note: card._isExpanded ? `Claimed ${card.type}: ${card.name}` : card.resolvedResources?.breakdown || undefined });
      return { ...card, claimedBy: id };
    });
    if (claimed.length && await setLootPool(loot, [...patches.values()])) setLootHistory(prev => [...prev, ...claimed]);
  }

  async function claimLoot(idx, heroId, token) {
    const original = lootPool[idx];
    if (!original || original.claimedBy) return;
    const hero = posse.find(h => (h.id || h.localId) === heroId);
    if (!hero || !updateHero) return;
    if (token && bagFull(hero)) return alert(hero.name + "'s Side Bag is full.");
    const card = payout(original, hero, token);
    if (!await assign(idx, {...card, claimedBy:heroId}, changeOwner(hero, card, 1))) return;
    setLootHistory((prev) => [
      ...prev,
      {
        action: "claim",
        card,
        from: "pool",
        to: heroId,
        time: Date.now(),
        note: card._isExpanded
          ? `Claimed ${card.type}: ${card.name}`
          : (card.resolvedResources?.breakdown || undefined),
      },
    ]);
  }

  async function sendToTreasurePool(idx) {
    const card = lootPool[idx];
    if (!card) return;

    const item = {
      ...card,
      id: card._instanceId || card.id || `loot_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
      _droppedBy: card.drawnFor || 'Loot Pool',
      _droppedAt: Date.now(),
    };
    delete item.claimedBy;
    delete item.resolvedResources;
    delete item.drawnFor;

    if (!await setLootPool(prev => prev.filter((_, i) => i !== idx))) return;
    try {
      const key = 'sob:treasurePool';
      const pool = JSON.parse(campaignStorage.getItem(key) || '[]');
      pool.push(item);
      campaignStorage.setItem(key, JSON.stringify(pool));
    } catch {
      const restored = await commit(f => ({...f, loot:[...f.loot, card]}), [], true);
      alert(restored ? 'Could not save to the Treasure Pool. The card was returned.' :
        'Could not store or restore ' + card.name + '. Record this award manually.');
      return;
    }

    setLootHistory((prev) => [
      ...prev,
      { action: 'treasure', card, from: 'pool', to: 'Treasure Pool', time: Date.now() },
    ]);
  }

  return (
    <fieldset disabled={pending} className="dm-rewards min-w-0">
      {pending && <p role="status">Saving loot…</p>}
      <header className="reward-line">
        <h2>{oneShot ? 'One Shot Loot Pool' : 'Loot Pool'}</h2>
        <span>{posse.length} {posse.length===1?'hero':'heroes'} · {world}</span>
      </header>
      <ConditionReminders heroes={posse} when="loot" />
      {lootPool.length > 0 && <p className="reward-line">
        {lootPool.filter(c => !c.claimedBy).length} unclaimed · {lootPool.filter(c => c.claimedBy).length} distributed
        {lootPool.every(c => c.claimedBy) && <button className="btn ml-2" onClick={() => setLootPool([])}>Finish distribution</button>}
      </p>}

      {lootPool.filter(ownerOf).length > 1 && <button className="btn btn-primary w-full" onClick={claimAll}>Give everyone their own cards</button>}
      <div className="reward-draw">
      <button className={'btn ' + (lootPool.some(c => !c.claimedBy) ? 'btn-outline' : 'btn-primary')} disabled={!posse.length} onClick={drawLoot}>
        Draw Loot for Each Hero
      </button>

      <button
        className="btn btn-secondary"
        onClick={() => {
          const artifact = drawArtifactFromDeck(world);
          if (artifact) {
            setLootPool((prev) => [
              ...prev,
              {
                ...artifact,
                type: "Artifact",
                claimedBy: null,
                drawnFor: "Artifact Draw",
                resolvedResources: null,
              },
            ]);
            setLootHistory((prev) => [
              ...prev,
              {
                action: "draw",
                card: artifact,
                from: "pool",
                to: null,
                time: Date.now(),
              },
            ]);
          }
        }}
      >
        Add Artifact to Pool
      </button>

      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {lootPool.map((card, idx) => (
          <div key={idx} className="reward-hero">
            <div className="reward-line"><strong>{card.name}</strong><small>{card.lootXp ? `${card.lootXp} XP · ` : ''}For {card.drawnFor}</small></div>

            {card._isExpanded && card._sourceLootName && (
              <div className="text-xs mt-1 opacity-70">
                Expanded from: <em>{card._sourceLootName}</em>
              </div>
            )}

            {card.oneShot && !card._isExpanded && <p className="text-sm">One Shot Loot · {card.effect}</p>}
            <ItemDetails card={card} />

            {card.resolvedResources?.breakdown && (
              <div className="text-xs text-emerald-700 mt-0.5">
                {card.resolvedResources.breakdown}
              </div>
            )}

            <div className="reward-claims">
              {card.claimedBy ? (
                <>
                  <span className="badge badge-success">
                    Claimed by{" "}
                    {posse.find((h) => h.id === card.claimedBy)?.name ||
                      posse.find((h) => h.localId === card.claimedBy)?.name ||
                      "?"}
                  </span>

                  {/* Return to pool */}
                  <button
                    className="btn btn-xs btn-warning ml-1"
                    onClick={async () => {
                      const hero =
                        posse.find((h) => h.id === card.claimedBy) ||
                        posse.find((h) => h.localId === card.claimedBy);

                      const patch = hero && changeOwner(hero, card, -1);
                      if (!patch) {
                        alert('The loot is no longer available to return.');
                        return;
                      }
                      if (!await assign(idx, {...card, claimedBy:null}, patch)) return;
                      setLootHistory((prev) => [
                        ...prev,
                        {
                          action: "return",
                          card,
                          from: card.claimedBy,
                          to: "pool",
                          time: Date.now(),
                        },
                      ]);
                    }}
                  >
                    Return to Pool
                  </button>

                  {/* Transfer */}
                  <div className="ml-1">
                    <select
                      className="select select-xs"
                      value=""
                      aria-label={'Transfer ' + card.name}
                      onChange={async (e) => {
                        const newHeroId = e.target.value;
                        if (!newHeroId) return;

                        const oldHero =
                          posse.find((h) => h.id === card.claimedBy) ||
                          posse.find((h) => h.localId === card.claimedBy);
                        const newHero =
                          posse.find((h) => h.id === newHeroId) ||
                          posse.find((h) => h.localId === newHeroId);
                        if (!updateHero || !oldHero || !newHero) return;

                        const debit = changeOwner(oldHero, card, -1);
                        if (!debit) {
                          alert('The loot is no longer available to transfer.');
                          return;
                        }
                        if (!await assign(idx, {...card, claimedBy:newHeroId}, debit, changeOwner(newHero, card, 1))) return;
                        setLootHistory((prev) => [
                          ...prev,
                          {
                            action: "transfer",
                            card,
                            from: card.claimedBy,
                            to: newHeroId,
                            time: Date.now(),
                          },
                        ]);
                      }}
                    >
                      <option value="">Send to...</option>
                      {posse
                        .filter(
                          (h) =>
                            h.id !== card.claimedBy &&
                            h.localId !== card.claimedBy
                        )
                        .map((h) => (
                          <option key={h.id || h.localId} value={h.id || h.localId}>
                            {h.name}
                          </option>
                        ))}
                    </select>
                  </div>
                </>
              ) : (
                <>
                  {card.chooseToken ? posse.map(h => <label key={h.id || h.localId} className="block w-full font-bold">{h.name}
                    <select className="select select-bordered w-full" style={{minHeight:44}} value="" aria-label={'Token for '+h.name}
                      onChange={e => e.target.value && claimLoot(idx, h.id || h.localId, e.target.value)}>
                      <option value="">Claim: choose a Token</option>
                      {(card.tokens || [...new Set([...listFor(h.heroClass).tokens, ...ONE_SHOT_LISTS.flatMap(l => l.tokens)])]).map(t => <option key={t}>{t}</option>)}
                    </select></label>) : posse.map((h) => (
                    <button
                      key={h.id || h.localId}
                      className="btn btn-xs btn-outline"
                      onClick={() => claimLoot(idx, h.id || h.localId)}
                    >
                      Claim as {h.name}
                    </button>
                  ))}
                  <button
                    className="btn btn-xs btn-accent"
                    onClick={() => sendToTreasurePool(idx)}
                  >
                    → Treasure Pool
                  </button>
                  <button
                    className="btn btn-xs btn-warning"
                    onClick={() => redrawCard(idx)}
                  >
                    Redraw
                  </button>
                </>
              )}
            </div>


          </div>
        ))}
      </div>

      {/* Loot History */}
      <div className="mt-6">
        <h3 className="font-bold text-md mb-2">Loot History</h3>
        <ul className="text-xs max-h-40 overflow-y-auto border rounded p-2 bg-gray-50">
          {lootHistory.length === 0 && (
            <li className="italic text-stone-700">No actions yet.</li>
          )}
          {lootHistory.map((entry, i) => (
            <li key={i}>
              <span className="font-bold">{entry.action.toUpperCase()}</span>{" "}
              <span>{entry.card.name}</span>
              {entry.note && (
                <span className="ml-1 text-emerald-700">({entry.note})</span>
              )}
              {entry.from && (
                <>
                  {" "}
                  from{" "}
                  <span className="text-blue-700">
                    {entry.from === "pool"
                      ? "Pool"
                      : posse.find((h) => h.id === entry.from)?.name ||
                        posse.find((h) => h.localId === entry.from)?.name ||
                        entry.from}
                  </span>
                </>
              )}
              {entry.to && (
                <>
                  {" "}
                  to{" "}
                  <span className="text-green-700">
                    {entry.to === "pool"
                      ? "Pool"
                      : posse.find((h) => h.id === entry.to)?.name ||
                        posse.find((h) => h.localId === entry.to)?.name ||
                        entry.to}
                  </span>
                </>
              )}
              <span className="ml-2 text-stone-700">
                {new Date(entry.time).toLocaleTimeString()}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </fieldset>
  );
}
