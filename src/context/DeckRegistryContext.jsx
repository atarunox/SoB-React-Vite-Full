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
]);

// Helper — random element from a Set
function pickRandomFromSet(s) {
  if (!s || s.size === 0) return null;
  const idx = Math.floor(Math.random() * s.size);
  let i = 0;
  for (const v of s) {
    if (i === idx) return v;
    i++;
  }
  return null;
}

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
      if (meta.deck !== "OW" || owMap.get(id)?.noDraw) continue;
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
  // Mutable working copies of availability
  const gearAvailRef = useRef(new Set(sets.gearIds));
  const mineAvailRef = useRef(new Set(sets.mineIds));
  const owAvailRef = useRef(
    new Map([...sets.owByTag.entries()].map(([k, v]) => [k, new Set(v)]))
  );

  // When scanned cards arrive, refresh availability so new cards are drawable.
  useEffect(() => {
    gearAvailRef.current = new Set(sets.gearIds);
    mineAvailRef.current = new Set(sets.mineIds);
    owAvailRef.current = new Map(
      [...sets.owByTag.entries()].map(([k, v]) => [k, new Set(v)])
    );
  }, [sets]);

  // Drawers (remove from availability and return the item)
  // Gear from an optional pack joins the deck only while its mode is on.
  const packsRef = useRef([]);
  const setPacks = useCallback((ids) => { packsRef.current = ids; }, []);
  const drawGear = () => {
    const eligible = new Set([...gearAvailRef.current].filter(id => isHexEnabled() || maps.gearMap.get(id)?.source !== 'Hexcrawl'));
    for (const [id, it] of maps.gearMap) if (packsRef.current.includes(it.packId) && !packDrawn.current.has(id)) eligible.add(id);
    const pickId = pickRandomFromSet(eligible);
    if (!pickId) return null;
    gearAvailRef.current.delete(pickId);
    if (maps.gearMap.get(pickId)?.packId) packDrawn.current.add(pickId);
    return maps.gearMap.get(pickId) || null;
    // Optional: support copies by keeping a counter instead of a Set
  };

  const drawMineArtifact = () => {
    const pickId = pickRandomFromSet(mineAvailRef.current);
    if (!pickId) return null;
    mineAvailRef.current.delete(pickId);
    return maps.mineMap.get(pickId) || null;
  };

  const drawOtherWorldArtifact = (tag) => {
    const key = worldTag(tag) || "__ANY__";
    let pool = owAvailRef.current.get(key);

    // strict tag first; then fallback to any OW
    if (!pool || pool.size === 0) {
      pool = owAvailRef.current.get("__ANY__");
    }
    if (!pool || pool.size === 0) return null;

    const pickId = pickRandomFromSet(pool);
    if (!pickId) return null;

    pool.delete(pickId);
    return maps.owMap.get(pickId) || null;
  };

  // Take: a card given by name leaves its deck too. False when it was not in one.
  const take = (id) => {
    const meta = idIndex.get(id);
    if (!meta) return false;
    if (meta.deck === "GEAR") {
      if (maps.gearMap.get(id)?.packId) {
        if (packDrawn.current.has(id)) return false;
        packDrawn.current.add(id);
        return true;
      }
      return gearAvailRef.current.delete(id);
    }
    if (meta.deck === "MINE") return mineAvailRef.current.delete(id);
    return !!owAvailRef.current.get(meta.tag || "__ANY__")?.delete(id);
  };

  // Release: add back to its original pool
  const release = (id) => {
    const meta = idIndex.get(id);
    if (!meta) return false;

    if (meta.deck === "GEAR") {
      if (maps.gearMap.get(id)?.packId) packDrawn.current.delete(id);
      else gearAvailRef.current.add(id);
      return true;
    }

    if (meta.deck === "MINE") {
      mineAvailRef.current.add(id);
      return true;
    }

    if (meta.deck === "OW") {
      const key = meta.tag || "__ANY__";
      if (!owAvailRef.current.has(key)) owAvailRef.current.set(key, new Set());
      owAvailRef.current.get(key).add(id);
      return true;
    }

    return false;
  };

  // You can expose some debug helpers if you want
  const value = useMemo(
    () => ({
      drawGear,
      setPacks,
      drawMineArtifact,
      drawOtherWorldArtifact,
      take,
      release,
    }),
    [maps]
  );

  return (
    <DeckRegistryCtx.Provider value={value}>
      {children}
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
