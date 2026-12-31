import { NORSE, SPANISH, VALLEY, deckWorlds } from '../utils/themes';
import DeckLoading from '../components/DeckLoading';
import {included} from '../utils/expansions';
import {useSharedDeck} from '../hooks/useSharedDeck';
import {mergePiles} from '../utils/deckMerge';
import {campaignStorage} from '../utils/campaignStorage';
import { DrawPile } from '../utils/drawPile';
import { copiesOf } from '../data/items/itemCopies';
import { worldTag, additionalCards } from '../utils/printedDecks.js';
// src/context/DeckRegistryContext.js
import React, { createContext, useContext, useMemo, useRef, useEffect, useCallback } from "react";
import { gearCards } from "../data/items/gearCards";
import { isHexEnabled } from '../utils/hexContent';
import { mineArtifacts } from "../data/items/mineArtifacts";
import { otherWorldArtifacts } from "../data/items/otherWorldArtifacts";
import { useScannedCards } from "../hooks/useScannedCards";

// Worlds we route OW artifacts by. Must match tags used in otherWorldArtifacts.
const OW_TAGS = new Set([
  "Jargono",
  "Targa",
  "Targa Plateau", // tolerate both
  "Cynder",
  "Trederra",
  "Derelict Ship",
  "Blasted Wastes",
  "The Canyons",
  "Forbidden Fortress",
  "Forest of the Dead",
  "Belly of the Beast",
  VALLEY,
  SPANISH,
]);

const DeckRegistryCtx = createContext(null);

export function DeckRegistryProvider({ children }) {
  // Cloud-scanned additions merged into the draw pools (empty until saved).
  const scannedGear = useScannedCards("gear");
  const scannedArtifacts = useScannedCards("artifact");

  // Build immutable maps of id -> item for each family
  const { maps, sets, idIndex } = useMemo(() => {
    const gearMap = new Map();
    const mineMap = new Map();
    const owMap = new Map(); // id -> item
    const idIndex = new Map(); // id -> { deck: 'GEAR'|'MINE'|'OW', tag?: 'Jargono'|... }

    const ensureId = (it, prefix) =>
      it?.id || `${prefix}_${String(it?.name || "card").replace(/\s+/g, "_").toLowerCase()}`;

    // GEAR (static + scanned)
    [...gearCards, ...additionalCards(gearCards, scannedGear)].forEach((raw) => {
      const it = raw?.id ? raw : { ...raw, id: ensureId(raw, "scangear") };
      if (!it?.id) return;
      gearMap.set(it.id, it);
      idIndex.set(it.id, { deck: "GEAR" });
    });

    // MINE ARTIFACTS
    mineArtifacts.forEach((it) => {
      if (!it?.id) return;
      mineMap.set(it.id, it);
      idIndex.set(it.id, { deck: "MINE" });
    });

    // OTHER WORLD ARTIFACTS
    otherWorldArtifacts.forEach((it) => {
      if (!it?.id) return;
      owMap.set(it.id, it);

      // Try to detect the primary world tag from its tags array
      const tag = Array.isArray(it.tags)
        ? it.tags.find((t) => OW_TAGS.has(t))
        : null;
      idIndex.set(it.id, { deck: "OW", tag: worldTag(tag) || null });
    });

    // SCANNED ARTIFACTS — route to Mine or OtherWorld by their saved _world tag
    const pool = new Map();
    for (const [id, meta] of idIndex) {
      if (meta.deck === 'OW' || meta.deck === 'MINE') {
        const tag = meta.tag || 'Mines';
        if (!pool.has(tag)) pool.set(tag, []);
        pool.get(tag).push(owMap.get(id) || mineMap.get(id));
      }
    }
    scannedArtifacts.forEach((raw) => {
      const it = raw?.id ? raw : { ...raw, id: ensureId(raw, "scanart") };
      if (!it?.id) return;
      const w = worldTag(String(it._world || "").trim());
      const tag = OW_TAGS.has(w) ? w : 'Mines';
      if (!pool.has(tag)) pool.set(tag, []);
      if (!additionalCards(pool.get(tag), [it]).length) return;
      pool.get(tag).push(it);
      if (w && OW_TAGS.has(w)) {
        owMap.set(it.id, it);
        idIndex.set(it.id, { deck: "OW", tag: w });
      } else {
        mineMap.set(it.id, it);
        idIndex.set(it.id, { deck: "MINE" });
      }
    });

    // Availability sets
    const drawable = (map) => new Set([...map].filter(([, it]) => !it.noDraw).map(([id]) => id));
    const gearIds = drawable(gearMap);
    const mineIds = drawable(mineMap);

    // By OW tag (each tag gets its own available-id set)
    const owByTag = new Map();
    for (const [id, meta] of idIndex) {
      if (meta.deck !== "OW" || owMap.get(id)?.noDraw || !included(owMap.get(id)?.world||meta.tag)) continue;
      const tag = meta.tag || "__ANY__";
      if (!owByTag.has(tag)) owByTag.set(tag, new Set());
      owByTag.get(tag).add(id);
    }

    return {
      maps: { gearMap, mineMap, owMap },
      sets: { gearIds, mineIds, owByTag },
      idIndex,
    };
  }, [scannedGear, scannedArtifacts]);

  const packDrawn = useRef(new Set());
  const gearPile = () => new DrawPile(sets.gearIds, id => copiesOf(maps.gearMap.get(id)));
  const minePile = () => new DrawPile(sets.mineIds, id => copiesOf(maps.mineMap.get(id), 'MINE'));
  const owPile = (ids = []) => new DrawPile(ids, id => copiesOf(maps.owMap.get(id), 'OW'));
  // Mutable working copies of availability
  const gearAvailRef = useRef(gearPile());
  const mineAvailRef = useRef(minePile());
  const owAvailRef = useRef(
    new Map([...sets.owByTag.entries()].map(([k, v]) => [k, owPile(v)]))
  );

  // When scanned cards arrive, refresh availability so new cards are drawable.
  function loadPiles(){
    try{return JSON.parse(campaignStorage.getItem('sob:drawPiles'))||{};}catch{return {};}
  }
  const pileState=useRef(null);
  if(!pileState.current)pileState.current=loadPiles();
  function applyPiles(saved){
    pileState.current=saved;
    gearAvailRef.current = gearPile();
    mineAvailRef.current = minePile();
    owAvailRef.current = new Map(
      [...sets.owByTag.entries()].map(([k, v]) => [k, owPile(v)])
    );
    try {
      feudalRef.current=saved.feudal?feudalPile():null;
      spanishRef.current=saved.spanish?spanishPile():null;
      norseRef.current=saved.norse?norsePile():null;
      for (const [name,pile] of piles()) {
        for (const [id,count] of saved[name] || []) {
          if (pile.left.has(id) && Number.isSafeInteger(count) && count>0)
            pile.left.set(id, Math.max(0,pile.copies(id)-count));
        }
      }
      packDrawn.current=new Set(saved.pack || []);
    } catch { /* Ignore invalid device cache. */ }
  }
  useEffect(()=>applyPiles(pileState.current),[sets]);
  const pileSync=useSharedDeck('piles',pileState.current,data=>{
    applyPiles(data);
    try{campaignStorage.setItem('sob:drawPiles',JSON.stringify(data));}catch{}
  },mergePiles);

  // Drawers (remove from availability and return the item)
  // Gear from an optional pack joins the deck only while its mode is on.
  const packsRef = useRef([]);
  const setPacks = useCallback((ids) => { packsRef.current = ids; }, []);
  // The Forbidden Fortress and the Spanish Fort have their own Gear decks: used while they are home. So do the Norse Lands.
  const feudalPile = () => new DrawPile([...maps.gearMap.values()].filter(c => c.feudal).map(c => c.id), id => copiesOf(maps.gearMap.get(id)));
  const feudalRef = useRef(null), gearHome = useRef('Mines');
  const spanishPile = () => new DrawPile([...maps.gearMap.values()].filter(c => c.gearHome === SPANISH).map(c => c.id), id => copiesOf(maps.gearMap.get(id)));
  const spanishRef = useRef(null);
  const norsePile = () => new DrawPile([...maps.gearMap.values()].filter(c => c.gearHome === NORSE).map(c => c.id), id => copiesOf(maps.gearMap.get(id)));
  const norseRef = useRef(null);
  const setGearHome = useCallback((home) => { gearHome.current = home || 'Mines'; }, []);
  /** `home` is a setting. The Village shops pass true for the Fortress deck, false for the Western one. */
  const drawGear = (home = gearHome.current) => {
    if (home === NORSE) {
      let id = (norseRef.current ||= norsePile()).draw();
      if (!id) { norseRef.current = norsePile(); id = norseRef.current.draw(); }
      return maps.gearMap.get(id) || null;
    }
    if (home === SPANISH) {
      let id = (spanishRef.current ||= spanishPile()).draw();
      if (!id) { spanishRef.current = spanishPile(); id = spanishRef.current.draw(); }
      return maps.gearMap.get(id) || null;
    }
    if (home === true || home === 'Forbidden Fortress') {
      let id = (feudalRef.current ||= feudalPile()).draw();
      if (!id) { feudalRef.current = feudalPile(); id = feudalRef.current.draw(); }
      return maps.gearMap.get(id) || null;
    }
    const eligible = gearAvailRef.current.ids(id => isHexEnabled() || maps.gearMap.get(id)?.source !== 'Hexcrawl');
    for (const [id, it] of maps.gearMap) if (packsRef.current.includes(it.packId) && !packDrawn.current.has(id)) eligible.push(id);
    const pickId = eligible[Math.floor(Math.random() * eligible.length)];
    if (!pickId) return null;
    gearAvailRef.current.take(pickId);
    if (maps.gearMap.get(pickId)?.packId) packDrawn.current.add(pickId);
    return maps.gearMap.get(pickId) || null;
  };

  const drawMineArtifact = () => {
    const pickId = mineAvailRef.current.draw();
    if (!pickId) return null;
    return maps.mineMap.get(pickId) || null;
  };

  const drawOtherWorldArtifact = (tag) => {
    const key = worldTag(tag) || "__ANY__";
    if(!included(key))return null;
    // Joined Worlds (see PAIRS in themes.js) are one deck: the bigger pile is the likelier one.
    const joined = deckWorlds(key).map((w) => owAvailRef.current.get(worldTag(w))).filter((q) => q?.size);
    let at = Math.random() * joined.reduce((n, q) => n + q.size, 0);
    let pool = joined.find((q) => (at -= q.size) < 0) || joined[0];

    // strict tag first; then fallback to any OW
    if (!pool || pool.size === 0) {
      pool = owAvailRef.current.get("__ANY__");
    }
    if (!pool || pool.size === 0) return null;

    const pickId = pool.draw();
    if (!pickId) return null;

    return maps.owMap.get(pickId) || null;
  };

  // Take: a card given by name leaves its deck too. False when it was not in one.
  const take = (id) => {
    const meta = idIndex.get(id);
    if (!meta) return false;
    if (meta.deck === "GEAR") {
      if (maps.gearMap.get(id)?.gearHome === NORSE) return (norseRef.current ||= norsePile()).take(id);
      if (maps.gearMap.get(id)?.gearHome === SPANISH) return (spanishRef.current ||= spanishPile()).take(id);
      if (maps.gearMap.get(id)?.feudal) return (feudalRef.current ||= feudalPile()).take(id);
      if (maps.gearMap.get(id)?.packId) {
        if (packDrawn.current.has(id)) return false;
        packDrawn.current.add(id);
        return true;
      }
      return gearAvailRef.current.take(id);
    }
    if (meta.deck === "MINE") return mineAvailRef.current.take(id);
    return !!owAvailRef.current.get(meta.tag || "__ANY__")?.take(id);
  };

  // Release: add back to its original pool
  const release = (id) => {
    const meta = idIndex.get(id);
    if (!meta) return false;

    if (meta.deck === "GEAR") {
      if (maps.gearMap.get(id)?.gearHome === NORSE) (norseRef.current ||= norsePile()).put(id);
      else if (maps.gearMap.get(id)?.gearHome === SPANISH) (spanishRef.current ||= spanishPile()).put(id);
      else if (maps.gearMap.get(id)?.feudal) (feudalRef.current ||= feudalPile()).put(id);
      else if (maps.gearMap.get(id)?.packId) packDrawn.current.delete(id);
      else gearAvailRef.current.put(id);
      return true;
    }

    if (meta.deck === "MINE") {
      mineAvailRef.current.put(id);
      return true;
    }

    if (meta.deck === "OW") {
      const key = meta.tag || "__ANY__";
      if (!owAvailRef.current.has(key)) owAvailRef.current.set(key, owPile());
      owAvailRef.current.get(key).put(id);
      return true;
    }

    return false;
  };

  // You can expose some debug helpers if you want
  // Remember consumed copies by id so newly scanned cards remain available.
  function piles(){
    return [['gear',gearAvailRef.current],['mine',mineAvailRef.current],
      ...(feudalRef.current ? [['feudal',feudalRef.current]] : []),
      ...(spanishRef.current ? [['spanish',spanishRef.current]] : []),
      ...(norseRef.current ? [['norse',norseRef.current]] : []),
      ...Array.from(owAvailRef.current,([key,pile])=>['ow:'+key,pile])];
  }
  const remember=fn=>(...args)=>{
    const result=fn(...args);
    try {
      const saved={pack:[...packDrawn.current]};
      for (const [name,pile] of piles()) {
        saved[name]=Array.from(pile.left,([id,n])=>[id,pile.copies(id)-n]).filter(([,n])=>n>0);
      }
      const before=pileState.current;
      pileState.current=saved;
      if(JSON.stringify(before)!==JSON.stringify(saved))pileSync.save(before,saved);
      campaignStorage.setItem('sob:drawPiles',JSON.stringify(saved));
    } catch { /* Storage unavailable. Keep the active piles in memory. */ }
    return result;
  };
  const value = useMemo(
    () => ({
      drawGear:remember(drawGear),
      setPacks,
      setGearHome,
      drawMineArtifact:remember(drawMineArtifact),
      drawOtherWorldArtifact:remember(drawOtherWorldArtifact),
      take:remember(take),
      release:remember(release),
    }),
    [maps,pileSync.ready]
  );

  return (
    <DeckRegistryCtx.Provider value={value}>
      <DeckLoading sync={pileSync}>{children}</DeckLoading>
    </DeckRegistryCtx.Provider>
  );
}

export function useDeckRegistry() {
  const ctx = useContext(DeckRegistryCtx);
  if (!ctx) {
    throw new Error("useDeckRegistry must be used inside a DeckRegistryProvider");
  }
  return ctx;
}
