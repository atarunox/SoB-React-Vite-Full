// src/components/HeroSelector.jsx
import React, { useEffect, useMemo, useState } from "react";
import { usePosse } from "../context/PosseContext";
const CreateHero=React.lazy(()=>import("./CreateHero"));

export default function HeroSelector({
  // Optional callbacks (both supported)
  onChangeActiveHero,
  setActiveHeroId: legacySetActive,   // legacy prop name
  // Optional controlled value
  activeHeroId,
  placeholder = "Select a hero…",
  autoSelectFirst = true,
  creating,
  onCreatingChange,
  onCreated,
}) {
  const { posse, activeHeroId: ctxActiveId, setActiveHeroId: ctxSetActive } = usePosse();

  // If parent doesn’t control the value, keep our own local selection
  const [localActiveId, setLocalActiveId] = useState("");
  const [localCreate, setLocalCreate] = useState(false);
  const showCreate = creating ?? localCreate;
  const setShowCreate = onCreatingChange ?? setLocalCreate;

  // List of heroes (id + display name)
  const heroes = useMemo(
    () =>
      Array.isArray(posse)
        ? posse
            .map((h) => ({
              id: h.id || h.localId || "",
              name: h.name || "Unknown Hero",
            }))
            .filter((h) => h.id)
        : [],
    [posse]
  );

  // Current selected id in this component
  const currentId = activeHeroId ?? (localActiveId || ctxActiveId || "");

  // Single notifier — writes to context first, then notifies parent/legacy, else local state
  const notifyChange = (id) => {
    if (typeof ctxSetActive === "function") ctxSetActive(id);     // <— always set context
    if (typeof onChangeActiveHero === "function") onChangeActiveHero(id);
    else if (typeof legacySetActive === "function") legacySetActive(id);
    else setLocalActiveId(id);
  };

  // Keep selection valid if heroes list changes
  useEffect(() => {
    if (!heroes.length) {
      if (!activeHeroId) setLocalActiveId("");
      return;
    }
    const stillExists = heroes.some((h) => h.id === currentId);
    if (!stillExists) {
      if (autoSelectFirst) notifyChange(heroes[0].id);
      else if (!activeHeroId) setLocalActiveId("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heroes.map((h) => h.id).join("|")]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {!showCreate && heroes.length>0 && <select aria-label="Choose a hero"
          className="flex-1 min-w-32 max-w-full px-2 py-3 bg-amber-50 border border-amber-900 rounded-lg font-semibold"
          value={currentId || ""}
          onChange={(e) => notifyChange(e.target.value)}
        >
          <option value="">{placeholder}</option>
          {heroes.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name}
            </option>
          ))}
        </select>}

        <button
          className={"btn btn-primary" + (heroes.length ? "" : " w-full")}
          type="button"
          onClick={() => setShowCreate((v) => !v)}
        >
          {showCreate ? "✕ Close" : heroes.length ? "⊕ New Hero" : "Create your first hero"}
        </button>
      </div>

      {showCreate && (
        <div>
          <CreateHero
            onCreate={hero => {
              // CreateHero saves and selects the normalized roster ID.
              const id = String(hero.id || hero.localId).replace(/^hero_/, "");
              onChangeActiveHero?.(id);
              legacySetActive?.(id);
              onCreated?.(hero);
              setShowCreate(false);
            }}
            onCancel={() => setShowCreate(false)}
          />
        </div>
      )}
    </div>
  );
}
